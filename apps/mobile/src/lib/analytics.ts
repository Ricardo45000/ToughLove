import PostHog from 'posthog-react-native';
import { env } from './env';
import { keys, readJson, writeJson } from './storage';

/**
 * Typed analytics events. Keep this list short and product-focused: onboarding
 * drop-off, limit setting, paywall, purchases. No ad SDKs, no PII in properties
 * (never send email or free-text answers here).
 *
 * Consent first (GDPR): PostHog starts opted out and sends nothing until the
 * user turns on "Share anonymous usage" (asked once in onboarding, and in
 * Settings). Events before that are dropped, not queued.
 */
export type AnalyticsEvent =
  | { name: 'onboarding_step_viewed'; props: { step: string; index: number; total: number } }
  | { name: 'onboarding_completed'; props: { outcome: 'ready' | 'not_ready'; score: number } }
  | { name: 'not_ready_done'; props: { check_back: boolean } }
  | { name: 'not_ready_continued'; props: { from: 'alternatives' | 'closed' } }
  | { name: 'not_ready_check_back'; props: { on: boolean } }
  | { name: 'age_gate_result'; props: { passed: boolean } }
  | { name: 'sign_in_started'; props: { method: AuthMethod } }
  | { name: 'sign_in_succeeded'; props: { method: AuthMethod } }
  | { name: 'sign_in_failed'; props: { method: AuthMethod; code: string } }
  | { name: 'permission_result'; props: { kind: 'screen_time' | 'usage_stats' | 'accessibility' | 'notifications'; granted: boolean } }
  | { name: 'limit_set'; props: { app_id: string; minutes: number; mode: 'per_app' | 'group' } }
  | { name: 'limit_reached'; props: { app_id: string } }
  | { name: 'paywall_viewed'; props: { source: string } }
  | { name: 'purchase_started'; props: { product_id: string; kind: 'subscription' | 'lifetime' | 'extra_time' } }
  | { name: 'purchase_completed'; props: { product_id: string; kind: 'subscription' | 'lifetime' | 'extra_time' } }
  | { name: 'purchase_failed'; props: { product_id: string; code: string } }
  | { name: 'extra_time_purchased'; props: { app_id: string; minutes: number } }
  | { name: 'bedtime_changed'; props: { enabled: boolean } }
  | { name: 'mindful_pause_result'; props: { app_id: string; opened: boolean } }
  | { name: 'review_prompt_shown'; props: Record<string, never> }
  | { name: 'reclaimed_card_shared'; props: { period: 'week' | 'month' } }
  | { name: 'config_resolved'; props: { source: 'remote' | 'defaults'; variant: string; error?: string } };

export type AuthMethod = 'email' | 'apple' | 'google' | 'password';

export const posthog: PostHog | null = env.posthogKey
  ? new PostHog(env.posthogKey, {
      host: env.posthogHost,
      captureAppLifecycleEvents: false,
      enableSessionReplay: false,
      personProfiles: 'identified_only',
      disableGeoip: true,
      defaultOptIn: false,
    })
  : null;

type Consent = { share: boolean; at: string };

/** Null until the user has answered. */
export async function getAnalyticsConsent(): Promise<boolean | null> {
  return (await readJson<Consent>(keys.analyticsConsent))?.share ?? null;
}

export async function setAnalyticsConsent(share: boolean): Promise<void> {
  await writeJson(keys.analyticsConsent, { share, at: new Date().toISOString() } satisfies Consent);
  if (share) await posthog?.optIn();
  else await posthog?.optOut();
}

// Restore an earlier "yes" on launch; otherwise stay opted out.
void getAnalyticsConsent().then((share) => (share ? posthog?.optIn() : posthog?.optOut()));

export function track<E extends AnalyticsEvent>(name: E['name'], props: Extract<AnalyticsEvent, { name: E['name'] }>['props']): void {
  posthog?.capture(name, props as Record<string, string | number | boolean>);
}

/** Identify by opaque Supabase user id only — never email. */
export function identify(userId: string): void {
  posthog?.identify(userId);
}

export function resetAnalytics(): void {
  posthog?.reset();
}

export const FLAG_CONFIG_VARIANT = 'config-variant';

/** Reads the remote-config variant assigned by PostHog (string flag); 'default' otherwise. */
export async function getConfigVariant(timeoutMs = 1500): Promise<string> {
  if (!posthog) return 'default';
  const cached = posthog.getFeatureFlag(FLAG_CONFIG_VARIANT);
  if (typeof cached === 'string') return cached;
  try {
    const flags = await Promise.race([
      posthog.reloadFeatureFlagsAsync(),
      new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), timeoutMs)),
    ]);
    const v = flags?.[FLAG_CONFIG_VARIANT];
    return typeof v === 'string' ? v : 'default';
  } catch {
    return 'default';
  }
}
