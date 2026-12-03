import type { Plan } from '@/config/schema';

type Money = { amount: number; currency: string };

export function formatMoney({ amount, currency }: Money): string {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, minimumFractionDigits: amount % 1 === 0 ? 0 : 2 }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/** "45 min", "1 h", "2 h 5 min". */
export function formatMinutes(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} h ${rest} min` : `${h} h`;
}

/** Months covered by one store charge. "90 days" is a 3-month store product (docs/decisions.md #1). */
export function billingMonths(plan: Pick<Plan, 'id'>): number | null {
  return plan.id === 'days90' ? 3 : plan.id === 'annual' ? 12 : null;
}

/** What the store will actually charge, and how often. */
export function planCharge(plan: Plan): { price: string; cadence: string } {
  const months = billingMonths(plan);
  if (plan.priceUnit === 'one_time' || months === null) {
    return { price: formatMoney(plan.displayPrice), cadence: 'once' };
  }
  const total = Math.round(plan.displayPrice.amount * months * 100) / 100;
  return {
    price: formatMoney({ amount: total, currency: plan.displayPrice.currency }),
    cadence: plan.id === 'annual' ? 'per year' : `every ${plan.label}`,
  };
}

export function planHeadline(plan: Plan): string {
  return plan.priceUnit === 'per_month' ? `${formatMoney(plan.displayPrice)}/mo` : formatMoney(plan.displayPrice);
}
