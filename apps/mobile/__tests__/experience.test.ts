import { describe, expect, it } from '@jest/globals';
import { DEFAULT_CONFIG } from '../src/config/defaults';
import { addDays, startOfWeek } from '../src/experience/dates';
import { formatMinutes, nextRenewal, pickSuggestion, planCharge } from '../src/experience/format';
import { baselineDaily, buildCards, lastDays, potentialWeeklyReclaim } from '../src/experience/insights';
import { clampToAllowance, emptyDay, extraPurchasesLeft, isLoosening, resetsRemaining, targetsFor, targetStatus, type LimitSettings } from '../src/experience/limits';
import { answeredPath, nextQuestionId, outcome, remainingSteps, toggleOption, type Answers } from '../src/experience/onboarding';
import { sampleHistory } from '../src/experience/simulator';

const ob = DEFAULT_CONFIG.onboarding;
const opt = (...ids: string[]) => ({ kind: 'options' as const, ids });

describe('onboarding decision tree', () => {
  it('skips "what broke" when nothing was tried', () => {
    expect(nextQuestionId(ob, 'prior_attempts', opt('nothing'))).toBe('pay_to_pause');
    expect(nextQuestionId(ob, 'prior_attempts', opt('builtin'))).toBe('what_broke');
    expect(nextQuestionId(ob, 'anything_else', undefined)).toBeNull();
  });

  it('scores only the path actually taken', () => {
    const answers: Answers = {
      prior_attempts: opt('nothing'),
      what_broke: opt('ignored'), // stale answer from going back: not on the path
      pay_to_pause: opt('pay_yes'),
      lockout_feel: opt('need_it'),
      hope_to_change: opt('sleep'),
      anything_else: { kind: 'text', text: '' },
    };
    expect(answeredPath(ob, answers)).toEqual(['prior_attempts', 'pay_to_pause', 'lockout_feel', 'hope_to_change', 'anything_else']);
    expect(outcome(ob, answers)).toEqual({ result: 'ready', score: 4 });
  });

  it('routes reluctant answers to "not yet"', () => {
    const answers: Answers = { prior_attempts: opt('builtin'), what_broke: opt('faded'), pay_to_pause: opt('pay_no'), lockout_feel: opt('flexible') };
    expect(outcome(ob, answers).result).toBe('not_ready');
  });

  it('follows a shortened question order from remote config', () => {
    const short = { ...ob, questionOrder: ['prior_attempts', 'pay_to_pause', 'lockout_feel'] };
    expect(nextQuestionId(short, 'prior_attempts', opt('builtin'))).toBe('pay_to_pause');
    expect(remainingSteps(short, 'prior_attempts')).toBe(3);
  });

  it('makes "Nothing yet" exclusive', () => {
    const q = ob.questions[0]!;
    expect(toggleOption(q, ['builtin', 'deleted'], 'nothing')).toEqual(['nothing']);
    expect(toggleOption(q, ['nothing'], 'builtin')).toEqual(['builtin']);
  });
});

describe('limits', () => {
  const group: LimitSettings = { mode: 'group', appIds: ['instagram', 'tiktok'], groupMinutes: 30, perApp: {} };
  const target = targetsFor(group)[0]!;

  it('warns 5 minutes before and blocks at the limit', () => {
    const day = emptyDay('2026-12-03');
    expect(targetStatus(target, { ...day, used: { instagram: 10, tiktok: 10 } }, 5).state).toBe('ok');
    expect(targetStatus(target, { ...day, used: { instagram: 15, tiktok: 11 } }, 5).state).toBe('warning');
    expect(targetStatus(target, { ...day, used: { instagram: 20, tiktok: 10 } }, 5).state).toBe('blocked');
  });

  it('extra time and resets lift the block', () => {
    const day = { ...emptyDay('2026-12-03'), used: { instagram: 30 } };
    expect(targetStatus(target, { ...day, extra: { group: 15 } }, 5)).toMatchObject({ state: 'ok', remaining: 15 });
    expect(targetStatus(target, { ...day, unlocked: ['group'] }, 5).state).toBe('unlocked');
  });

  it('allows one reset per calendar month by default', () => {
    const policy = DEFAULT_CONFIG.limits.resetPolicy;
    expect(resetsRemaining(policy, [], '2026-12-03')).toBe(1);
    expect(resetsRemaining(policy, ['2026-12-01'], '2026-12-03')).toBe(0);
    expect(resetsRemaining(policy, ['2026-11-30'], '2026-12-03')).toBe(1);
  });

  it('stops usage at the allowance (the lock would), counting extra time', () => {
    const day = { ...emptyDay('2026-12-03'), used: { instagram: 20, tiktok: 25 } };
    expect(clampToAllowance(target, day, 'tiktok').used).toEqual({ instagram: 20, tiktok: 10 });
    const paid = { ...day, extra: { group: 15 } };
    expect(clampToAllowance(target, paid, 'tiktok').used.tiktok).toBe(25);
    const under = { ...day, used: { instagram: 10 } };
    expect(clampToAllowance(target, under, 'instagram')).toBe(under);
  });

  it('caps extra-time purchases per day', () => {
    const day = emptyDay('2026-12-03');
    expect(extraPurchasesLeft(day, 2)).toBe(2);
    expect(extraPurchasesLeft({ ...day, extraPurchases: 2 }, 2)).toBe(0);
    expect(extraPurchasesLeft({ ...day, extraPurchases: 3 }, 2)).toBe(0);
    expect(extraPurchasesLeft(day, 0)).toBe(0);
  });

  it('treats a higher limit or a removed app as loosening', () => {
    expect(isLoosening(group, { ...group, groupMinutes: 25 })).toBe(false);
    expect(isLoosening(group, { ...group, groupMinutes: 45 })).toBe(true);
    expect(isLoosening(group, { ...group, appIds: ['instagram'] })).toBe(true);
    expect(isLoosening(group, { mode: 'per_app', appIds: ['instagram', 'tiktok'], groupMinutes: 30, perApp: { instagram: 30, tiktok: 30 } })).toBe(true);
    expect(isLoosening(group, { mode: 'per_app', appIds: ['instagram', 'tiktok'], groupMinutes: 30, perApp: { instagram: 15, tiktok: 15 } })).toBe(false);
  });
});

describe('cards and reclaimed time', () => {
  it('compares against the baseline week before the start date', () => {
    const today = '2026-12-03';
    const { startedAt, history } = sampleHistory(today, ['instagram', 'tiktok'], { instagram: 15, tiktok: 15 }, 14, 7);
    const lookup = (d: string) => (d === today ? { instagram: 10 } : history[d]);
    const base = baselineDaily(lookup, startedAt, 7, 90);
    expect(base).toBeGreaterThanOrEqual(70);
    const cards = buildCards(lookup, today, startedAt, ['instagram', 'tiktok'], base);
    expect(cards.map((c) => c.id)).toEqual(['today', 'week', 'month']);
    const week = cards[1]!;
    expect(week.days).toBe(3); // Mon 30 Nov .. Wed 2 Dec completed; today still running
    expect(cards[0]!.reclaimed).toBe(0); // today never claims savings before it ends
    expect(startOfWeek(today)).toBe('2026-11-30');
    expect(week.reclaimed).toBeGreaterThan(0);
    expect(cards[2]!.days).toBe(2); // 1..2 Dec
    expect(addDays(startedAt, 14)).toBe(today);
  });

  it('estimates weekly reclaimed time from the limit', () => {
    expect(potentialWeeklyReclaim(90, 30)).toBe(420);
    expect(formatMinutes(420)).toBe('7\u00a0h');
    expect(formatMinutes(65)).toBe('1\u00a0h 5\u00a0min');
  });

  it('phrases what the store will charge', () => {
    const [days90, annual, lifetime] = DEFAULT_CONFIG.pricing.plans;
    expect(planCharge(days90!).cadence).toBe('every 3 months');
    expect(planCharge(annual!).price).toContain('59.88');
    expect(planCharge(lifetime!).cadence).toBe('once');
  });
});

describe('settings, lock screen and chart helpers', () => {
  it('renews after the trial, then every billing period; lifetime never', () => {
    const sub = { startedAt: '2026-12-01T10:00:00.000Z', trialEndsAt: '2026-12-08T10:00:00.000Z' };
    expect(nextRenewal(sub, { id: 'annual' }, new Date('2026-12-05T00:00:00Z'))?.toISOString()).toBe('2026-12-08T10:00:00.000Z');
    expect(nextRenewal(sub, { id: 'annual' }, new Date('2027-01-01T00:00:00Z'))?.toISOString().slice(0, 10)).toBe('2027-12-08');
    expect(nextRenewal(sub, { id: 'days90' }, new Date('2027-01-01T00:00:00Z'))?.toISOString().slice(0, 10)).toBe('2027-03-08');
    expect(nextRenewal(sub, { id: 'lifetime' })).toBeNull();
  });

  it('rotates lock-screen suggestions by day', () => {
    expect(pickSuggestion([], '2026-12-05')).toBeNull();
    const a = pickSuggestion(['a', 'b'], '2026-12-05');
    const b = pickSuggestion(['a', 'b'], '2026-12-06');
    expect(new Set([a, b])).toEqual(new Set(['a', 'b']));
  });

  it('lists the last 7 days oldest first, with gaps for missing data', () => {
    const data: Record<string, { instagram: number }> = { '2026-12-05': { instagram: 20 }, '2026-12-03': { instagram: 5 } };
    const days = lastDays((d) => data[d], '2026-12-05', ['instagram']);
    expect(days.map((d) => d.date)).toEqual(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']);
    expect(days[6]).toEqual({ date: '2026-12-05', total: 20, perApp: [{ appId: 'instagram', minutes: 20 }] });
    expect(days[0]!.total).toBeNull();
  });
});
