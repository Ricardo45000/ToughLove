import type { AppConfig } from '@/config/schema';
import { serverAppId } from './apps';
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
 * only choices, limits and minutes per app per day are synced. Apps without
 * `shareDetail` (anything beyond Instagram, TikTok and YouTube) are summed
 * into one "other" row, so the server never learns which apps they are.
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

/**
 * Email consent must reach the server (GDPR: a withdrawal has to count), so
 * unlike the rest this reports success and the caller retries until it does.
 */
export async function syncCheckBack(userId: string, consent: boolean, afterDays: number): Promise<boolean> {
  const at = consent ? new Date(Date.now() + afterDays * 86_400_000).toISOString() : null;
  try {
    // RLS turns a write without (or with another) session into "0 rows, no
    // error", so success means exactly our row changed.
    const { data: auth } = await supabase.auth.getSession();
    if (auth.session?.user.id !== userId) return false;
    const { data, error } = await supabase
      .from('profiles')
      .update({ contact_consent: consent, check_back_at: at })
      .eq('user_id', userId)
      .select('user_id');
    return !error && data?.length === 1;
  } catch {
    return false;
  }
}

/** Goal categories only; the typed "other" goal stays on the phone. */
export async function syncGoals(userId: string, categories: string[]) {
  await quiet(supabase.from('goals').delete().eq('user_id', userId));
  const rows = categories.map((category, i) => ({ user_id: userId, category: category as 'sleep', priority: i + 1, free_text: null }));
  if (rows.length) await quiet(supabase.from('goals').insert(rows));
}

/** Apps whose details stay private are stored as one "other" row (the highest of their limits). */
export async function syncLimits(userId: string, settings: LimitSettings, config: AppConfig) {
  const byId = new Map<string, { user_id: string; app_id: string; daily_limit_minutes: number; group_key: string | null; reset_policy: AppConfig['limits']['resetPolicy'] }>();
  for (const t of targetsFor(settings)) {
    for (const id of t.appIds) {
      const app_id = serverAppId(config, id);
      const prev = byId.get(app_id);
      if (prev && prev.daily_limit_minutes >= t.limit) continue;
      byId.set(app_id, { user_id: userId, app_id, daily_limit_minutes: t.limit, group_key: t.key === GROUP_KEY ? GROUP_KEY : null, reset_policy: config.limits.resetPolicy });
    }
  }
  const rows = [...byId.values()];
  await quiet(supabase.from('app_limits').delete().eq('user_id', userId).not('app_id', 'in', `(${[...byId.keys()].join(',') || 'none'})`));
  if (rows.length) await quiet(supabase.from('app_limits').upsert(rows, { onConflict: 'user_id,app_id' }));
}

/** `used` must already be summed per server id (see serverUsage): private apps only as "other". */
export async function syncUsage(userId: string, date: ISODate, used: Record<string, number | undefined>) {
  const rows = Object.entries(used).map(([app_id, minutes]) => ({ user_id: userId, app_id, date, minutes_used: Math.min(1440, Math.round(minutes ?? 0)) }));
  if (rows.length) await quiet(supabase.from('usage_events').upsert(rows, { onConflict: 'user_id,app_id,date' }));
}
