import type { AppId } from '@/config/schema';
import { addDays, dateRange, type ISODate } from './dates';
import type { DayUsage } from './insights';

/**
 * Sample usage for the simulator (Expo Go / before native modules). Values are
 * deterministic per date and app so screens look the same on every run.
 */
function seeded(key: string): number {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return (h % 1000) / 1000;
}

/** A "normal" day before ToughLove: 35–75 min per app. */
export function baselineDay(date: ISODate, appIds: AppId[]): DayUsage {
  return Object.fromEntries(appIds.map((id) => [id, 35 + Math.round(seeded(`${date}:${id}:b`) * 40)]));
}

/** A day with limits: usually at or a bit under the limit. */
export function limitedDay(date: ISODate, budgets: Partial<Record<AppId, number>>): DayUsage {
  return Object.fromEntries(
    Object.entries(budgets).map(([id, budget]) => [id, Math.round((budget ?? 0) * (0.6 + seeded(`${date}:${id}:l`) * 0.4))]),
  );
}

/**
 * Two weeks of sample history ending yesterday, plus the week before as the
 * baseline. Returns the start date to use for comparisons.
 */
export function sampleHistory(
  today: ISODate,
  appIds: AppId[],
  budgets: Partial<Record<AppId, number>>,
  limitedDays = 14,
  baselineDays = 7,
): { startedAt: ISODate; history: Record<ISODate, DayUsage> } {
  const startedAt = addDays(today, -limitedDays);
  const history: Record<ISODate, DayUsage> = {};
  for (const d of dateRange(addDays(startedAt, -baselineDays), addDays(startedAt, -1))) history[d] = baselineDay(d, appIds);
  for (const d of dateRange(startedAt, addDays(today, -1))) history[d] = limitedDay(d, budgets);
  return { startedAt, history };
}
