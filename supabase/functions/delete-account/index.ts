// Deletes the calling user's account and all their data (FK cascades from
// auth.users). Required by App Store guideline 5.1.1(v) for apps with sign-up.
// Store subscriptions cannot be cancelled server-side; the app tells the user
// to cancel in their store settings before deleting.
//
// Also, best effort (never blocks the deletion):
// - Sign in with Apple: revokes the user's Apple token, as Apple requires, when
//   the app sends a fresh authorization code and the APPLE_* secrets are set.
// - PostHog: deletes the person and their events when the POSTHOG_* secrets
//   are set. Secrets live in the function environment only (see .env.example).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { importPKCS8, SignJWT } from 'npm:jose@5';
import { corsHeaders, json } from '../_shared/cors.ts';

const env = (name: string) => Deno.env.get(name) ?? '';

async function revokeApple(authorizationCode: string): Promise<void> {
  const teamId = env('APPLE_TEAM_ID');
  const keyId = env('APPLE_KEY_ID');
  const clientId = env('APPLE_CLIENT_ID'); // the app's bundle ID
  const privateKey = env('APPLE_PRIVATE_KEY').replace(/\\n/g, '\n'); // contents of the .p8 file
  if (!teamId || !keyId || !clientId || !privateKey) return;

  const key = await importPKCS8(privateKey, 'ES256');
  const clientSecret = await new SignJWT({})
    .setProtectedHeader({ alg: 'ES256', kid: keyId })
    .setIssuer(teamId)
    .setIssuedAt()
    .setExpirationTime('5m')
    .setAudience('https://appleid.apple.com')
    .setSubject(clientId)
    .sign(key);

  const form = (fields: Record<string, string>) => ({
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, ...fields }),
  });
  const tokenRes = await fetch('https://appleid.apple.com/auth/token', form({ grant_type: 'authorization_code', code: authorizationCode }));
  if (!tokenRes.ok) return;
  const { refresh_token: refreshToken } = (await tokenRes.json()) as { refresh_token?: string };
  if (!refreshToken) return;
  await fetch('https://appleid.apple.com/auth/revoke', form({ token: refreshToken, token_type_hint: 'refresh_token' }));
}

async function deletePostHogPerson(distinctId: string): Promise<void> {
  const apiKey = env('POSTHOG_PERSONAL_API_KEY');
  const projectId = env('POSTHOG_PROJECT_ID');
  const host = env('POSTHOG_API_HOST') || 'https://eu.posthog.com';
  if (!apiKey || !projectId) return;
  const headers = { Authorization: `Bearer ${apiKey}` };
  const res = await fetch(`${host}/api/projects/${encodeURIComponent(projectId)}/persons/?distinct_id=${encodeURIComponent(distinctId)}`, { headers });
  if (!res.ok) return;
  const { results } = (await res.json()) as { results?: { id: string }[] };
  for (const person of results ?? []) {
    await fetch(`${host}/api/projects/${encodeURIComponent(projectId)}/persons/${encodeURIComponent(person.id)}/?delete_events=true`, {
      method: 'DELETE',
      headers,
    });
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return json({ error: 'unauthorized' }, 401);

  const url = env('SUPABASE_URL');
  const anonKey = env('SUPABASE_ANON_KEY');
  const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY');

  // Resolve the caller from their JWT — never trust a user id from the body.
  const asUser = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data, error } = await asUser.auth.getUser();
  if (error || !data.user) return json({ error: 'unauthorized' }, 401);
  const userId = data.user.id;

  let appleCode = '';
  try {
    const body = (await req.json()) as { appleAuthorizationCode?: unknown };
    if (typeof body.appleAuthorizationCode === 'string' && body.appleAuthorizationCode.length < 4096) appleCode = body.appleAuthorizationCode;
  } catch {
    // No body: nothing to revoke.
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { error: delError } = await admin.auth.admin.deleteUser(userId);
  if (delError) return json({ error: 'delete_failed' }, 500);

  // Best effort, after the account is gone. Failures are not reported to the client.
  await Promise.allSettled([appleCode ? revokeApple(appleCode) : Promise.resolve(), deletePostHogPerson(userId)]);

  return json({ ok: true });
});
