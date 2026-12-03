import { supabase } from '@/lib/supabase';
import { keys, readJson, writeJson } from '@/lib/storage';
import { DEFAULT_CONFIG } from './defaults';

export type CachedOverride = { variant: string; schemaVersion: number; overrides: unknown; fetchedAt: string };

/** Last successfully fetched override, for instant (offline) startup. */
export function readCachedOverride(): Promise<CachedOverride | null> {
  return readJson<CachedOverride>(keys.remoteConfig);
}

/**
 * Fetches the override for `variant`, falling back to the 'default' variant.
 * Returns null on network failure so callers keep the cached/bundled config.
 */
export async function fetchOverride(variant: string): Promise<CachedOverride | null> {
  const wanted = variant === 'default' ? ['default'] : [variant, 'default'];
  const { data, error } = await supabase
    .from('app_config')
    .select('variant, schema_version, overrides')
    .eq('schema_version', DEFAULT_CONFIG.schemaVersion)
    .eq('is_active', true)
    .in('variant', wanted);
  if (error || !data) return null;
  const row = data.find((r) => r.variant === variant) ?? data.find((r) => r.variant === 'default');
  const result: CachedOverride = {
    variant: row?.variant ?? 'default',
    schemaVersion: DEFAULT_CONFIG.schemaVersion,
    overrides: row?.overrides ?? {},
    fetchedAt: new Date().toISOString(),
  };
  await writeJson(keys.remoteConfig, result);
  return result;
}
