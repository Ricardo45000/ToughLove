import { z } from 'zod';

/**
 * Public runtime env. EXPO_PUBLIC_* must be referenced statically so Metro can
 * inline them at build time.
 */
const DEFAULT_AUTH_LINK_URL = 'https://toughlove.ric4rdo-da-silva.workers.dev/auth/callback';

const EnvSchema = z.object({
  supabaseUrl: z.string().url(),
  supabaseAnonKey: z.string().min(1),
  posthogKey: z.string().optional(),
  posthogHost: z.string().url().default('https://eu.i.posthog.com'),
  googleWebClientId: z.string().optional(),
  googleIosClientId: z.string().optional(),
  /** Web page that email sign-in links land on; it forwards the user into the app. */
  authLinkUrl: z.string().url().default(DEFAULT_AUTH_LINK_URL),
});

const raw = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  posthogKey: process.env.EXPO_PUBLIC_POSTHOG_KEY || undefined,
  posthogHost: process.env.EXPO_PUBLIC_POSTHOG_HOST || undefined,
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
  authLinkUrl: process.env.EXPO_PUBLIC_AUTH_LINK_URL || undefined,
};

const parsed = EnvSchema.safeParse(raw);

/** Non-null when required env is missing; the root layout renders a setup screen instead of crashing. */
export const envError: string | null = parsed.success
  ? null
  : `Missing or invalid env: ${parsed.error.issues.map((i) => i.path.join('.')).join(', ')}. Copy apps/mobile/.env.example to .env.`;

export const env = parsed.success
  ? parsed.data
  : { ...raw, supabaseUrl: 'https://invalid.local', supabaseAnonKey: 'invalid', posthogHost: 'https://eu.i.posthog.com', authLinkUrl: raw.authLinkUrl ?? DEFAULT_AUTH_LINK_URL };
