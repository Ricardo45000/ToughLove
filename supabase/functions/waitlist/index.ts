// Website waitlist with double opt-in.
//   POST { action: 'join', email, lang, consent: true }  -> emails a confirmation link
//   POST { action: 'confirm', token }                     -> confirms the sign-up
//   POST { action: 'remove', token }                      -> deletes it
// The website calls this with the public (publishable) key, so verify_jwt is off
// (supabase/config.toml) and the function trusts nothing in the body: the
// database functions it calls are service-role only and do the checks.
// Secrets (Edge Functions > Secrets): RESEND_API_KEY, WAITLIST_FROM, SITE_URL.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };

const SITE = (Deno.env.get('SITE_URL') ?? 'https://toughlove.ric4rdo-da-silva.workers.dev').replace(/\/$/, '');
// A sender on a domain verified in Resend. Without one, Resend can't email
// strangers, so sign-ups are added without a confirmation email until it's set.
const FROM = Deno.env.get('WAITLIST_FROM') ?? '';
const CONFIRM_BY_EMAIL = FROM !== '' && Boolean(Deno.env.get('RESEND_API_KEY'));
const LANGS = ['en', 'fr', 'de', 'es', 'pt', 'pl'] as const;
type Lang = (typeof LANGS)[number];

// Local testing only: set WAITLIST_ALLOW_LOCALHOST=true in a dev project.
const ALLOW_LOCALHOST = Deno.env.get('WAITLIST_ALLOW_LOCALHOST') === 'true';
const cors = (origin: string | null) => ({
  // Only our own site may call this from a browser.
  'Access-Control-Allow-Origin': origin === SITE || (ALLOW_LOCALHOST && origin?.startsWith('http://localhost:')) ? origin : SITE,
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
});

const COPY: Record<Lang, { subject: string; intro: string; button: string; notYou: string; remove: string; sign: string }> = {
  en: {
    subject: 'Confirm your place on the ToughLove list',
    intro: 'Tap below to confirm you’d like one email when ToughLove opens on 15 February 2027. Nothing else.',
    button: 'Confirm',
    notYou: 'Didn’t sign up? Ignore this email and your address is deleted within 7 days.',
    remove: 'Remove it now',
    sign: 'ToughLove',
  },
  fr: {
    subject: 'Confirmez votre inscription à ToughLove',
    intro: 'Touchez ci-dessous pour confirmer que vous souhaitez un seul e-mail à l’ouverture de ToughLove, le 15 février 2027. Rien d’autre.',
    button: 'Confirmer',
    notYou: 'Vous ne vous êtes pas inscrit\u00a0? Ignorez cet e-mail\u00a0: votre adresse sera supprimée sous 7 jours.',
    remove: 'La supprimer maintenant',
    sign: 'ToughLove',
  },
  de: {
    subject: 'Bestätige deinen Platz auf der ToughLove-Liste',
    intro: 'Tippe unten, um zu bestätigen, dass du eine einzige E-Mail zum Start von ToughLove am 15. Februar 2027 möchtest. Sonst nichts.',
    button: 'Bestätigen',
    notYou: 'Du hast dich nicht eingetragen? Ignoriere diese E-Mail, dann wird deine Adresse innerhalb von 7 Tagen gelöscht.',
    remove: 'Jetzt löschen',
    sign: 'ToughLove',
  },
  es: {
    subject: 'Confirma tu plaza en la lista de ToughLove',
    intro: 'Toca abajo para confirmar que quieres un solo correo cuando ToughLove esté disponible, el 15 de febrero de 2027. Nada más.',
    button: 'Confirmar',
    notYou: '¿No te has apuntado? Ignora este correo y borraremos tu dirección en 7 días.',
    remove: 'Borrarla ahora',
    sign: 'ToughLove',
  },
  pt: {
    subject: 'Confirme o seu lugar na lista do ToughLove',
    intro: 'Toque abaixo para confirmar que quer um só e-mail quando o ToughLove estiver disponível, a 15 de fevereiro de 2027. Mais nada.',
    button: 'Confirmar',
    notYou: 'Não se inscreveu? Ignore este e-mail e o seu endereço é apagado em 7 dias.',
    remove: 'Apagar agora',
    sign: 'ToughLove',
  },
  pl: {
    subject: 'Potwierdź swoje miejsce na liście ToughLove',
    intro: 'Kliknij poniżej, aby potwierdzić, że chcesz dostać jeden e-mail w\u00a0dniu premiery ToughLove, 15 lutego 2027. Nic więcej.',
    button: 'Potwierdź',
    notYou: 'To nie ty się zapisałeś? Zignoruj tę wiadomość, a\u00a0twój adres zostanie usunięty w\u00a0ciągu 7 dni.',
    remove: 'Usuń go teraz',
    sign: 'ToughLove',
  },
};

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function email(lang: Lang, token: string) {
  const c = COPY[lang];
  const base = `${SITE}${lang === 'en' ? '' : `/${lang}`}/waitlist?token=${token}`;
  const confirm = base;
  const remove = `${base}&remove=1`;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;padding:32px 16px;background:#f4f1ec;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#2b2925">
<div style="max-width:480px;margin:0 auto;background:#fdfcfa;border:1px solid rgba(0,0,0,.12);border-radius:22px;padding:28px">
<p style="margin:0 0 20px;font-size:17px;line-height:1.5">${c.intro}</p>
<p style="margin:0 0 24px"><a href="${confirm}" style="display:inline-block;background:#2f4a3a;color:#f4f1ec;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:14px">${c.button}</a></p>
<p style="margin:0;font-size:14px;line-height:1.5;color:#6f685f">${c.notYou} <a href="${remove}" style="color:#6f685f">${c.remove}</a></p>
<p style="margin:24px 0 0;font-size:14px;color:#6f685f">${c.sign}</p>
</div></body></html>`;
  const text = `${c.intro}\n\n${c.button}: ${confirm}\n\n${c.notYou}\n${c.remove}: ${remove}\n\n${c.sign}`;
  return { subject: c.subject, html, text, remove };
}

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get('Origin')), 'Content-Type': 'application/json' };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  if (req.method !== 'POST') return reply({ error: 'method_not_allowed' }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply({ error: 'bad_request' }, 400);
  }
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  if (body.action === 'confirm' || body.action === 'remove') {
    const token = typeof body.token === 'string' ? body.token : '';
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return reply({ ok: false });
    const fn = body.action === 'confirm' ? 'waitlist_confirm' : 'waitlist_remove';
    const { data, error } = await db.rpc(fn, { p_token_hash: await sha256(token) });
    if (error) return reply({ error: 'failed' }, 500);
    return reply({ ok: data === true });
  }

  if (body.action !== 'join') return reply({ error: 'bad_request' }, 400);
  const address = typeof body.email === 'string' ? body.email.trim() : '';
  const lang: Lang = LANGS.includes(body.lang as Lang) ? (body.lang as Lang) : 'en';
  if (body.consent !== true) return reply({ error: 'consent_required' }, 400);
  if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return reply({ error: 'bad_email' }, 400);

  // The client can set X-Forwarded-For; only the last entry (added by the
  // platform's proxy) or cf-connecting-ip can be trusted for the rate limit.
  const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ?? 'unknown';
  if (!CONFIRM_BY_EMAIL) {
    const { error } = await db.rpc('waitlist_add', { p_email: address, p_lang: lang, p_consent: true, p_ip_hash: await sha256(`waitlist-ip:${ip}`) });
    if (error) return reply({ error: error.code === '54000' ? 'busy' : 'failed' }, error.code === '54000' ? 429 : 500);
    return reply({ ok: true, confirm: false });
  }

  const token = randomToken();
  const hash = await sha256(token);
  const { data: send, error } = await db.rpc('waitlist_join', {
    p_email: address,
    p_lang: lang,
    p_consent: true,
    p_token_hash: hash,
    p_ip_hash: await sha256(`waitlist-ip:${ip}`),
  });
  if (error) return reply({ error: error.code === '54000' ? 'busy' : 'failed' }, error.code === '54000' ? 429 : 500);
  // Same answer, at the same speed, whether the address was new, pending or
  // confirmed: the email goes out after the reply, so timing reveals nothing.
  if (send) EdgeRuntime.waitUntil(sendConfirmation(db, address, lang, token, hash));
  return reply({ ok: true, confirm: true });
});

async function sendConfirmation(db: SupabaseClient, address: string, lang: Lang, token: string, hash: string) {
  const mail = email(lang, token);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY') ?? ''}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [address.toLowerCase()],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        headers: { 'List-Unsubscribe': `<${mail.remove}>` },
      }),
    });
    if (res.ok) return;
    console.error('resend failed', res.status);
  } catch (e) {
    console.error('resend failed', e instanceof Error ? e.message : 'unknown');
  }
  // The email never left: forget that link (the address stays) and allow a retry.
  await db.rpc('waitlist_send_failed', { p_token_hash: hash });
}
