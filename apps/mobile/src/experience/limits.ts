import type { AppId, ResetPolicy } from '@/config/schema';
import { startOfPeriod, type ISODate } from './dates';

/**
 * Limits and enforcement, platform-blind. The native modules (M2/M3) only
 * measure minutes and raise/lower shields; these rules decide when.
 */
export type LimitSettings = {
  mode: 'group' | 'per_app';
  appIds: AppId[];
  /** Group mode: one shared daily budget. */
  groupMinutes: number;
  /** Per-app mode: a budget per app. */
  perApp: Partial<Record<AppId, number>>;
};

export type Target = { key: string; appIds: AppId[]; limit: number };

export const GROUP_KEY = 'group';

export function targetsFor(settings: LimitSettings): Target[] {
  if (settings.appIds.length === 0) return [];
  if (settings.mode === 'group') return [{ key: GROUP_KEY, appIds: settings.appIds, limit: settings.groupMinutes }];
  return settings.appIds.map((id) => ({ key: id, appIds: [id], limit: settings.perApp[id] ?? settings.groupMinutes }));
}

export function targetForApp(settings: LimitSettings, appId: AppId): Target | null {
  return targetsFor(settings).find((t) => t.appIds.includes(appId)) ?? null;
}

/** Total daily allowance across all targets (used for "time reclaimed" estimates). */
export function dailyAllowance(settings: LimitSettings): number {
  return targetsFor(settings).reduce((sum, t) => sum + t.limit, 0);
}

export type DayState = {
  date: ISODate;
  used: Partial<Record<AppId, number>>;
  /** Paid extra minutes per target key. */
  extra: Record<string, number>;
  /** Targets unlocked for the rest of the day by a free reset. */
  unlocked: string[];
  /** Targets that already got their pre-limit warning today. */
  warned: string[];
  /** Extra-time purchases made today (capped by config). Optional: older saved days lack it. */
  extraPurchases?: number;
};

export const emptyDay = (date: ISODate): DayState => ({ date, used: {}, extra: {}, unlocked: [], warned: [] });

export type TargetStatus = {
  used: number;
  allowance: number;
  remaining: number;
  state: 'ok' | 'warning' | 'blocked' | 'unlocked';
};

/** Extra-time purchases still allowed today. */
export function extraPurchasesLeft(day: DayState, maxPerDay: number): number {
  return Math.max(0, maxPerDay - (day.extraPurchases ?? 0));
}

/**
 * Usage can't run past the allowance: on a phone the lock stops it at the
 * limit. Clamps a simulated jump (e.g. +15 with 5 min left) to the allowance.
 */
export function clampToAllowance(target: Target, day: DayState, appId: AppId): DayState {
  const allowance = target.limit + (day.extra[target.key] ?? 0);
  const used = target.appIds.reduce((sum, id) => sum + (day.used[id] ?? 0), 0);
  const over = used - allowance;
  if (over <= 0 || day.unlocked.includes(target.key)) return day;
  return { ...day, used: { ...day.used, [appId]: Math.max(0, (day.used[appId] ?? 0) - over) } };
}

export function targetStatus(target: Target, day: DayState, warnMinutesBefore: number | null): TargetStatus {
  const used = target.appIds.reduce((sum, id) => sum + (day.used[id] ?? 0), 0);
  const allowance = target.limit + (day.extra[target.key] ?? 0);
  const remaining = Math.max(0, allowance - used);
  if (day.unlocked.includes(target.key)) return { used, allowance, remaining, state: 'unlocked' };
  if (used >= allowance) return { used, allowance, remaining: 0, state: 'blocked' };
  // No warning when the whole limit is shorter than the warning window (docs/decisions.md).
  const warn = warnMinutesBefore !== null && target.limit > warnMinutesBefore && remaining <= warnMinutesBefore;
  return { used, allowance, remaining, state: warn ? 'warning' : 'ok' };
}

export type BedtimeWindow = {
  enabled: boolean;
  start: number;
  end: number;
  /** When it was last turned on or moved (ISO). Changes apply from the next bedtime, never the one under way. */
  since?: string | null;
};

/** Minutes after local midnight. */
export function minuteOfDay(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

/** Whether `minute` (after midnight) falls inside the bedtime window. Start inclusive, end exclusive. */
export function inBedtime(w: BedtimeWindow, minute: number): boolean {
  if (!w.enabled || w.start === w.end) return false;
  return w.start < w.end ? minute >= w.start && minute < w.end : minute >= w.start || minute < w.end;
}

/** Bedtime is on now: inside the window, and that night's window started after the last change. */
export function bedtimeActive(w: BedtimeWindow, now: Date): boolean {
  const minute = minuteOfDay(now);
  if (!inBedtime(w, minute)) return false;
  if (!w.since) return true;
  const started = new Date(now);
  started.setHours(Math.floor(w.start / 60), w.start % 60, 0, 0);
  if (minute < w.start) started.setDate(started.getDate() - 1); // after midnight: the window began yesterday evening
  return started.getTime() >= new Date(w.since).getTime();
}

/** Free resets left in the current period (default: 1 per calendar month). */
export function resetsRemaining(policy: ResetPolicy, resetDates: ISODate[], today: ISODate): number {
  const from = startOfPeriod(today, policy.period);
  const used = resetDates.filter((d) => d >= from && d <= today).length;
  return Math.max(0, policy.maxResets - used);
}

/**
 * Tough-love rule: making limits stricter applies now; loosening them (a
 * higher limit, or removing an app) only applies from tomorrow, so editing
 * settings can't be used to dodge today's block.
 */
export function isLoosening(current: LimitSettings, next: LimitSettings): boolean {
  if (current.appIds.some((id) => !next.appIds.includes(id))) return true;
  for (const id of current.appIds) {
    const before = targetForApp(current, id);
    const after = targetForApp(next, id);
    if (!before || !after) continue;
    // Compare the budget this app competes for; a switch to per-app with the same number is looser.
    const beforeShare = before.limit;
    const afterShare = next.mode === 'group' ? after.limit : after.limit * (current.mode === 'group' ? current.appIds.length : 1);
    if (afterShare > beforeShare) return true;
  }
  return false;
}
