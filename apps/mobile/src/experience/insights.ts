import type { AppId } from '@/config/schema';
import { addDays, dateRange, daysBetween, startOfMonth, startOfWeek, type ISODate } from './dates';

/**
 * Screen-time cards: today, this week, this month, with a per-app breakdown
 * and a comparison against the user's normal week ("time reclaimed").
 */
/** Minutes per app on one day (any app id). */
export type DayUsage = { [appId: AppId]: number | undefined };
export type UsageLookup = (date: ISODate) => DayUsage | undefined;

export type Card = {
  id: 'today' | 'week' | 'month';
  title: string;
  total: number;
  perApp: { appId: AppId; minutes: number }[];
  /** A usual day (today card) or the usual total for the completed days in range. */
  baseline: number;
  /**
   * Time saved on completed days (today is still running, so it doesn't
   * count yet): usual minus actual for those days, never negative.
   */
  reclaimed: number;
  /** Completed days in range (excludes today). */
  days: number;
};

const dayTotal = (u: DayUsage | undefined) => Object.values(u ?? {}).reduce<number>((s, m) => s + (m ?? 0), 0);

/**
 * Average daily minutes in the `days` days before `startedAt`. Falls back to
 * config when there's no history (iOS can't read usage from before install).
 */
export function baselineDaily(lookup: UsageLookup, startedAt: ISODate, days: number, fallback: number): number {
  const dates = dateRange(addDays(startedAt, -days), addDays(startedAt, -1));
  const known = dates.map(lookup).filter((u): u is DayUsage => !!u);
  if (known.length === 0) return fallback;
  return Math.round(known.reduce((s, u) => s + dayTotal(u), 0) / known.length);
}

function summarize(id: Card['id'], title: string, from: ISODate, today: ISODate, lookup: UsageLookup, appIds: AppId[], baseline: number): Card {
  const dates = dateRange(from, today);
  const perAppMap = new Map<AppId, number>(appIds.map((a) => [a, 0]));
  for (const date of dates) {
    for (const [appId, minutes] of Object.entries(lookup(date) ?? {}) as [AppId, number][]) {
      perAppMap.set(appId, (perAppMap.get(appId) ?? 0) + minutes);
    }
  }
  const perApp = [...perAppMap.entries()].map(([appId, minutes]) => ({ appId, minutes })).sort((a, b) => b.minutes - a.minutes);
  const total = perApp.reduce((s, a) => s + a.minutes, 0);
  const completed = dates.filter((d) => d < today);
  if (completed.length === 0) return { id, title, total, perApp, baseline, reclaimed: 0, days: 0 };
  const completedTotal = completed.reduce((s, d) => s + dayTotal(lookup(d)), 0);
  const base = baseline * completed.length;
  return { id, title, total, perApp, baseline: base, reclaimed: Math.max(0, base - completedTotal), days: completed.length };
}

/** Cards only count days since the user started, so the comparison is fair. */
export function buildCards(lookup: UsageLookup, today: ISODate, startedAt: ISODate, appIds: AppId[], baseline: number): Card[] {
  const clamp = (d: ISODate) => (d < startedAt ? startedAt : d);
  return [
    summarize('today', 'Today', today, today, lookup, appIds, baseline),
    summarize('week', 'This week', clamp(startOfWeek(today)), today, lookup, appIds, baseline),
    summarize('month', 'This month', clamp(startOfMonth(today)), today, lookup, appIds, baseline),
  ];
}

/** Potential time reclaimed per week if the user keeps to their limits. */
export function potentialWeeklyReclaim(baselineDailyMinutes: number, dailyAllowance: number): number {
  return Math.max(0, (baselineDailyMinutes - dailyAllowance) * 7);
}

export const daysSince = (from: ISODate, to: ISODate) => Math.max(0, daysBetween(from, to));

export type ChartDay = { date: ISODate; total: number | null; perApp: { appId: AppId; minutes: number }[] };

/** The last `n` days ending today, oldest first. `total` is null where there's no data (before install). */
export function lastDays(lookup: UsageLookup, today: ISODate, appIds: AppId[], n = 7): ChartDay[] {
  return dateRange(addDays(today, -(n - 1)), today).map((date) => {
    const u = lookup(date);
    if (!u) return { date, total: null, perApp: [] };
    return { date, total: dayTotal(u), perApp: appIds.map((appId) => ({ appId, minutes: u[appId] ?? 0 })) };
  });
}
