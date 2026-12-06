import { PRIVATE_APP_ID, type AppConfig, type AppId } from '@/config/schema';
import { t } from '@/i18n';

/** Display name for an app id (falls back to the id). */
export function appName(config: AppConfig, id: AppId): string {
  return config.apps.find((a) => a.id === id)?.displayName ?? id;
}

/**
 * Short label for a set of apps: "Instagram", "Instagram and TikTok",
 * "Instagram, TikTok and YouTube", "Instagram, TikTok and 3 more".
 */
export function appsLabel(names: string[], max = 3): string {
  if (names.length === 0) return t('apps.yours');
  if (names.length === 1) return names[0]!;
  if (names.length <= max) return t('common.listAnd', { list: names.slice(0, -1).join(', '), last: names[names.length - 1]! });
  return t('apps.andMore', { list: names.slice(0, max - 1).join(', '), count: names.length - (max - 1) });
}

/** Id used on the server and in analytics: the app's own id, or "other" when its minutes stay private. */
export function serverAppId(config: AppConfig, id: AppId): string {
  return config.apps.find((a) => a.id === id)?.shareDetail ? id : PRIVATE_APP_ID;
}

/** Sums minutes per server id, so private apps only ever appear as one "other" total. */
export function serverUsage(config: AppConfig, used: Record<string, number | undefined>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, minutes] of Object.entries(used)) {
    const key = serverAppId(config, id);
    out[key] = (out[key] ?? 0) + (minutes ?? 0);
  }
  return out;
}
