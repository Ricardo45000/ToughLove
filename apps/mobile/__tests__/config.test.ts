import { describe, expect, it } from '@jest/globals';
import { DEFAULT_CONFIG } from '../src/config/defaults';
import { deepMerge, resolveConfig } from '../src/config/merge';
import { AppConfigSchema } from '../src/config/schema';

describe('config', () => {
  it('bundled defaults are valid', () => {
    expect(AppConfigSchema.safeParse(DEFAULT_CONFIG).success).toBe(true);
    expect(resolveConfig(DEFAULT_CONFIG, {}).source).toBe('defaults');
  });

  it('defaults match the product brief', () => {
    expect(DEFAULT_CONFIG.pricing.trialDays).toBe(7);
    expect(DEFAULT_CONFIG.pricing.plans.map((p) => p.label)).toEqual(['3 months', '1 year', 'Lifetime']);
    expect(DEFAULT_CONFIG.limits.resetPolicy).toEqual({ maxResets: 1, period: 'month' });
    // Any app can be chosen; Instagram and TikTok are ticked by default (decided Dec 2026).
    expect(DEFAULT_CONFIG.apps.filter((a) => a.preselected).map((a) => a.id)).toEqual(['instagram', 'tiktok']);
    expect(DEFAULT_CONFIG.onboarding.goals.maxSelections).toBe(3);
    expect(DEFAULT_CONFIG.notifications.limitWarning).toEqual({ enabledByDefault: true, minutesBefore: 5 });
  });

  it('deep-merges objects and replaces arrays', () => {
    const merged = deepMerge({ a: { b: 1, c: 2 }, list: [1, 2, 3] }, { a: { c: 5 }, list: [9] });
    expect(merged).toEqual({ a: { b: 1, c: 5 }, list: [9] });
  });

  it('applies a valid remote override (price change without a rebuild)', () => {
    const override = {
      pricing: {
        plans: DEFAULT_CONFIG.pricing.plans.map((p) => (p.id === 'lifetime' ? { ...p, displayPrice: { amount: 79, currency: 'EUR' } } : p)),
      },
      limits: { defaultDailyLimitMinutes: 20 },
    };
    const res = resolveConfig(DEFAULT_CONFIG, override);
    expect(res.source).toBe('remote');
    expect(res.config.limits.defaultDailyLimitMinutes).toBe(20);
    expect(res.config.pricing.plans.find((p) => p.id === 'lifetime')?.displayPrice.amount).toBe(79);
    expect(res.config.pricing.trialDays).toBe(7);
  });

  it('can shorten the onboarding flow remotely', () => {
    const res = resolveConfig(DEFAULT_CONFIG, { onboarding: { questionOrder: ['pay_to_pause', 'lockout_feel'] } });
    expect(res.source).toBe('remote');
    expect(res.config.onboarding.questionOrder).toHaveLength(2);
  });

  it('falls back to defaults on a malformed override', () => {
    const res = resolveConfig(DEFAULT_CONFIG, { limits: { stepMinutes: 7 } });
    expect(res.source).toBe('defaults');
    expect(res.error).toBeDefined();
    expect(res.config).toBe(DEFAULT_CONFIG);
  });

  it('rejects overrides that break cross-field integrity', () => {
    expect(resolveConfig(DEFAULT_CONFIG, { onboarding: { questionOrder: ['nope'] } }).source).toBe('defaults');
    expect(resolveConfig(DEFAULT_CONFIG, { limits: { defaultDailyLimitMinutes: 22 } }).source).toBe('defaults');
  });

  it('caps choices per question (Hick’s law)', () => {
    const q = DEFAULT_CONFIG.onboarding.questions[0]!;
    const tooMany = { ...q, options: Array.from({ length: 6 }, (_, i) => ({ id: `o${i}`, label: `O${i}`, score: 0 })) };
    const res = resolveConfig(DEFAULT_CONFIG, { onboarding: { questions: [tooMany, ...DEFAULT_CONFIG.onboarding.questions.slice(1)] } });
    expect(res.source).toBe('defaults');
  });
});
