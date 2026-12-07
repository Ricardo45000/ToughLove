import { DEFAULT_CONFIG } from '../../../mobile/src/config/defaults';
import { INTL, localePath, strings, type Ctx, type Locale } from '../i18n';

/**
 * The website reads plans, prices and legal links from the app's bundled
 * config (apps/mobile/src/config/defaults.ts), the single source of truth.
 * Everything here is formatted for one language.
 */
export const config = DEFAULT_CONFIG;
export const legal = config.legal;
export const reset = config.limits.resetPolicy;
export const trackedApps = config.apps.filter((a) => a.enabled).map((a) => a.displayName);
const optionalApps = config.apps.filter((a) => !a.enabled).map((a) => a.displayName);

const PERIOD_MONTHS: Record<string, number> = { days90: 3, annual: 12 };

export function site(lang: Locale) {
  const s = strings(lang);
  const money = (amount: number, currency: string) =>
    new Intl.NumberFormat(INTL[lang], { style: 'currency', currency, minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);

  const extraTime = config.pricing.extraTime.map((e) => ({ minutes: e.minutes, price: money(e.displayPrice.amount, e.displayPrice.currency) }));

  const plans = config.pricing.plans.map((p) => {
    const months = PERIOD_MONTHS[p.id];
    const billed = p.priceUnit === 'per_month' && months ? money(+(p.displayPrice.amount * months).toFixed(2), p.displayPrice.currency) : null;
    return {
      id: p.id,
      // Stores bill this plan every 3 months, so it's called "3 months" everywhere (docs/decisions.md #1).
      label: s.plans[p.id as 'days90' | 'annual' | 'lifetime'] ?? p.label,
      price: money(p.displayPrice.amount, p.displayPrice.currency),
      unit: p.priceUnit === 'per_month' ? s.units.perMonth : s.units.once,
      note: billed ? (months === 12 ? s.plans.billedYear(billed) : s.plans.billedEvery3(billed)) : s.plans.payOnce,
      trial: p.hasTrial ? s.plans.trial(config.pricing.trialDays) : null,
      highlighted: p.highlighted,
    };
  });

  const ctx: Ctx = {
    apps: s.listAnd(trackedApps),
    appNames: trackedApps,
    firstApp: trackedApps[0]!,
    appsPlus: trackedApps.join(' + '),
    optional: optionalApps.length ? s.listAnd(optionalApps) : null,
    optionalNames: optionalApps,
    age: legal.minimumAge,
    trialDays: config.pricing.trialDays,
    extraFrom: extraTime[0]!.price,
    maxResets: reset.maxResets,
    period: reset.period as Ctx['period'],
    email: legal.supportEmail,
    mailto: (subject) => `mailto:${legal.supportEmail}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`,
    privacyHref: localePath(lang, '/privacy'),
    supportDeleteHref: `${localePath(lang, '/support')}#delete`,
    limitMinutes: config.limits.defaultDailyLimitMinutes,
    stepMinutes: config.limits.stepMinutes,
  };

  const date = (iso: string) => new Intl.DateTimeFormat(INTL[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

  return {
    s,
    ctx,
    plans,
    extraTime,
    goals: config.onboarding.goals.categories.map((g) => ({ id: g.id, label: s.goals[g.id as keyof typeof s.goals] ?? g.label })),
    // English comes straight from the app's config; translations are bundled per language.
    freeAlternatives: lang === 'en' ? config.onboarding.notReady.freeAlternatives.map(({ title, body }) => ({ title, body })) : s.alternatives,
    date,
    path: (p: string) => localePath(lang, p),
  };
}
