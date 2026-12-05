import PostHog from 'posthog-react-native';
import { env } from './env';

/**
 * Typed analytics events. Keep this list short and product-focused: onboarding
 * drop-off, limit setting, paywall, purchases. No ad SDKs, no PII in properties
 * (never send email or free-text answers here).
 */
export type AnalyticsEvent =
  | { name: 'onboarding_step_viewed'; props: { step: string; index: number; total: number } }
  | { name: 'onboarding_completed'; props: { outcome: 'ready' | 'not_ready'; score: number } }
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
  | { name: 'config_resolved'; props: { source: 'remote' | 'defaults'; variant: string; error?: string } };

export type AuthMethod = 'email' | 'apple' | 'google' | 'password';

export const posthog: PostHog | null = env.posthogKey
  ? new PostHog(env.posthogKey, {
      host: env.posthogHost,
      captureAppLifecycleEvents: false,
      enableSessionReplay: false,
      personProfiles: 'identified_only',
      disableGeoip: true,
    })
  : null;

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
