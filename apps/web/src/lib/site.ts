import { DEFAULT_CONFIG } from '../../../mobile/src/config/defaults';

/**
 * The website reads plans, prices and legal links from the app's bundled
 * config (apps/mobile/src/config/defaults.ts), the single source of truth.
 */
export const config = DEFAULT_CONFIG;

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency, minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);

const PERIOD_MONTHS: Record<string, number> = { days90: 3, annual: 12 };
const PERIOD_LABEL: Record<string, string> = { days90: 'every 90 days', annual: 'per year' };

export const plans = config.pricing.plans.map((p) => {
  const months = PERIOD_MONTHS[p.id];
  const billed = p.priceUnit === 'per_month' && months ? money(+(p.displayPrice.amount * months).toFixed(2), p.displayPrice.currency) : null;
  return {
    id: p.id,
    label: p.label,
    price: money(p.displayPrice.amount, p.displayPrice.currency),
    unit: p.priceUnit === 'per_month' ? '/ month' : 'once',
    note: billed ? `Billed ${billed} ${PERIOD_LABEL[p.id]}` : 'Pay once, keep it',
    trial: p.hasTrial ? `${config.pricing.trialDays}-day free trial` : null,
    highlighted: p.highlighted,
  };
});

export const extraTime = config.pricing.extraTime.map((e) => ({
  minutes: e.minutes,
  price: money(e.displayPrice.amount, e.displayPrice.currency),
}));

export const trackedApps = config.apps.filter((a) => a.enabled).map((a) => a.displayName);
export const optionalApps = config.apps.filter((a) => !a.enabled).map((a) => a.displayName);
export const reset = config.limits.resetPolicy;
export const legal = config.legal;
export const freeAlternatives = config.onboarding.notReady.freeAlternatives;
export const goals = config.onboarding.goals.categories;
