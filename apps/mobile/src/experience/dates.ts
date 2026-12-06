/** Device-local calendar dates as 'YYYY-MM-DD' strings (no time zones in storage). */
export type ISODate = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function localDate(d: Date = new Date()): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Noon avoids DST edge cases when adding days. */
export function parseDate(date: ISODate): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12);
}

export function addDays(date: ISODate, days: number): ISODate {
  const d = parseDate(date);
  d.setDate(d.getDate() + days);
  return localDate(d);
}

export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86_400_000);
}

/** Inclusive list of dates. */
export function dateRange(from: ISODate, to: ISODate): ISODate[] {
  const out: ISODate[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Monday-based week start. */
export function startOfWeek(date: ISODate): ISODate {
  const day = parseDate(date).getDay(); // 0 = Sunday
  return addDays(date, -((day + 6) % 7));
}

export function startOfMonth(date: ISODate): ISODate {
  return `${date.slice(0, 8)}01`;
}

export function startOfPeriod(date: ISODate, period: 'day' | 'week' | 'month'): ISODate {
  return period === 'day' ? date : period === 'week' ? startOfWeek(date) : startOfMonth(date);
}

/** First day of the next day/week/month (when a used-up reset comes back). */
export function nextPeriodStart(date: ISODate, period: 'day' | 'week' | 'month'): ISODate {
  if (period === 'day') return addDays(date, 1);
  if (period === 'week') return addDays(startOfWeek(date), 7);
  const d = parseDate(startOfMonth(date));
  d.setMonth(d.getMonth() + 1);
  return localDate(d);
}
