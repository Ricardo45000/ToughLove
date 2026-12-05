import type { AppConfig } from '@/config/schema';
import { supabase } from '@/lib/supabase';
import type { ISODate } from './dates';
import type { LimitSettings } from './limits';
import { GROUP_KEY, targetsFor } from './limits';
import type { Answers } from './onboarding';

/**
 * Best-effort sync of local state to Supabase. The device is the source of
 * truth (offline-tolerant); failures are ignored and retried on the next
 * change. Never called in demo mode.
 *
 * Typed text (free-text answers, the "other" goal) never leaves the phone:
 * only choices, limits and minutes per app per day are synced.
 */
const quiet = async (p: PromiseLike<{ error: unknown }>) => {
  try {
    await p;
  } catch {
    /* offline: next change retries */
  }
};

export async function syncOnboarding(userId: string, answers: Answers, status: 'in_progress' | 'not_ready' | 'completed', variant: string) {
  const rows = Object.entries(answers).flatMap(([question_id, a]) =>
    a.kind === 'text' ? [] : [{ user_id: userId, question_id, answer: a.ids, is_free_text: false, config_variant: variant }],
  );
  // Remove typed answers synced by earlier versions.
  await quiet(supabase.from('onboarding_answers').delete().eq('user_id', userId).eq('is_free_text', true));
  if (rows.length) await quiet(supabase.from('onboarding_answers').upsert(rows, { onConflict: 'user_id,question_id' }));
  await quiet(supabase.from('users').update({ onboarding_status: status }).eq('id', userId));
}

export async function syncCheckBack(userId: string, consent: boolean, afterDays: number) {
  const at = consent ? new Date(Date.now() + afterDays * 86_400_000).toISOString() : null;
  await quiet(supabase.from('profiles').update({ contact_consent: consent, check_back_at: at }).eq('user_id', userId));
}

/** Goal categories only; the typed "other" goal stays on the phone. */
export async function syncGoals(userId: string, categories: string[]) {
  await quiet(supabase.from('goals').delete().eq('user_id', userId));
  const rows = categories.map((category, i) => ({ user_id: userId, category: category as 'sleep', priority: i + 1, free_text: null }));
  if (rows.length) await quiet(supabase.from('goals').insert(rows));
}

export async function syncLimits(userId: string, settings: LimitSettings, config: AppConfig) {
  const rows = targetsFor(settings).flatMap((t) =>
    t.appIds.map((app_id) => ({
      user_id: userId,
      app_id,
      daily_limit_minutes: t.limit,
      group_key: t.key === GROUP_KEY ? GROUP_KEY : null,
      reset_policy: config.limits.resetPolicy,
    })),
  );
  await quiet(supabase.from('app_limits').delete().eq('user_id', userId).not('app_id', 'in', `(${settings.appIds.join(',') || 'none'})`));
  if (rows.length) await quiet(supabase.from('app_limits').upsert(rows, { onConflict: 'user_id,app_id' }));
}

export async function syncUsage(userId: string, date: ISODate, used: Record<string, number | undefined>) {
  const rows = Object.entries(used).map(([app_id, minutes]) => ({ user_id: userId, app_id, date, minutes_used: Math.min(1440, Math.round(minutes ?? 0)) }));
  if (rows.length) await quiet(supabase.from('usage_events').upsert(rows, { onConflict: 'user_id,app_id,date' }));
}
