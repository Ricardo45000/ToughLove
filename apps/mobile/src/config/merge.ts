import { AppConfigSchema, type AppConfig } from './schema';

type Plain = Record<string, unknown>;
const isPlain = (v: unknown): v is Plain => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Deep-merges objects. Arrays are replaced wholesale (not merged by index):
 * a remote override of `onboarding.questions` must provide the full list.
 */
export function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlain(base) || !isPlain(override)) {
    return (override === undefined ? base : override) as T;
  }
  const out: Plain = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue;
    out[key] = isPlain(value) && isPlain(out[key]) ? deepMerge(out[key], value) : value;
  }
  return out as T;
}

export type ResolveResult = { config: AppConfig; source: 'remote' | 'defaults'; error?: string };

/** Cross-field checks that zod's shape validation can't express on its own. */
function integrityErrors(c: AppConfig): string[] {
  const errors: string[] = [];
  const ids = new Set(c.onboarding.questions.map((q) => q.id));
  for (const id of c.onboarding.questionOrder) if (!ids.has(id)) errors.push(`questionOrder references unknown question "${id}"`);
  for (const q of c.onboarding.questions) {
    if ((q.kind === 'single' || q.kind === 'multi' || q.kind === 'yes_no') && q.options.length < 2) {
      errors.push(`question "${q.id}" needs at least 2 options`);
    }
  }
  if (c.limits.defaultDailyLimitMinutes % c.limits.stepMinutes !== 0) errors.push('defaultDailyLimitMinutes must be a multiple of stepMinutes');
  if (c.limits.minMinutes > c.limits.maxMinutes) errors.push('minMinutes > maxMinutes');
  return errors;
}

/**
 * Applies a remote override on top of defaults. Any invalid result falls back
 * to defaults so a bad remote edit can never brick the app.
 */
export function resolveConfig(defaults: AppConfig, override: unknown): ResolveResult {
  if (override == null || (isPlain(override) && Object.keys(override).length === 0)) {
    return { config: defaults, source: 'defaults' };
  }
  const parsed = AppConfigSchema.safeParse(deepMerge(defaults, override));
  if (!parsed.success) return { config: defaults, source: 'defaults', error: parsed.error.message };
  const errors = integrityErrors(parsed.data);
  if (errors.length) return { config: defaults, source: 'defaults', error: errors.join('; ') };
  return { config: parsed.data, source: 'remote' };
}
