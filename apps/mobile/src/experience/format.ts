import type { Plan } from '@/config/schema';
import { intlLocale, t, tc } from '@/i18n';

type Money = { amount: number; currency: string };

export function formatMoney({ amount, currency }: Money): string {
  try {
    return new Intl.NumberFormat(intlLocale(), { style: 'currency', currency, minimumFractionDigits: amount % 1 === 0 ? 0 : 2 }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/** "45 min", "1 h", "2 h 5 min". */
export function formatMinutes(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return t('time.min', { m });
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? t('time.hMin', { h, m: rest }) : t('time.h', { h });
}

/** Minutes after midnight as a local clock time, e.g. 1350 → "22:30" (or "10:30 PM"). */
export function formatClock(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const d = new Date(2000, 0, 1, Math.floor(m / 60), m % 60);
  return d.toLocaleTimeString(intlLocale(), { hour: 'numeric', minute: '2-digit' });
}

/** Months covered by one store charge. `days90` is the 3-month plan (docs/decisions.md #1). */
export function billingMonths(plan: Pick<Plan, 'id'>): number | null {
  return plan.id === 'days90' ? 3 : plan.id === 'annual' ? 12 : null;
}

/** What the store will actually charge, and how often. */
export function planCharge(plan: Plan): { price: string; cadence: string } {
  const months = billingMonths(plan);
  if (plan.priceUnit === 'one_time' || months === null) {
    return { price: formatMoney(plan.displayPrice), cadence: t('plan.once') };
  }
  const total = Math.round(plan.displayPrice.amount * months * 100) / 100;
  return {
    price: formatMoney({ amount: total, currency: plan.displayPrice.currency }),
    cadence: plan.id === 'annual' ? t('plan.perYear') : t('plan.everyMonths', { count: months }),
  };
}

/** A plan's name in the current language (config label as the English fallback). */
export function planLabel(plan: Pick<Plan, 'id' | 'label'>): string {
  return tc(`plan.${plan.id}`, plan.label);
}

export function planHeadline(plan: Plan): string {
  return plan.priceUnit === 'per_month' ? t('plan.perMonthShort', { price: formatMoney(plan.displayPrice) }) : formatMoney(plan.displayPrice);
}

/**
 * Next store charge for a subscription: billing starts when the trial ends
 * (or at purchase), then repeats every billing period. Null for lifetime.
 */
export function nextRenewal(
  sub: { startedAt: string; trialEndsAt: string | null },
  plan: Pick<Plan, 'id'>,
  now: Date = new Date(),
): Date | null {
  const months = billingMonths(plan);
  if (months === null) return null;
  const first = new Date(sub.trialEndsAt ?? sub.startedAt);
  const next = new Date(first);
  for (let i = 1; next <= now && i < 1200; i++) {
    next.setTime(first.getTime());
    next.setMonth(first.getMonth() + months * i);
  }
  return next;
}

/** One suggestion for the lock screen, rotating daily through the user's goals. */
export function pickSuggestion(suggestions: string[], date: string): string | null {
  if (!suggestions.length) return null;
  const day = Math.floor(Date.parse(`${date}T12:00:00Z`) / 86_400_000);
  return suggestions[((day % suggestions.length) + suggestions.length) % suggestions.length] ?? null;
}
