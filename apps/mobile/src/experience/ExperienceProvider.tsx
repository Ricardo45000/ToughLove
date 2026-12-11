import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, View } from 'react-native';
import { useAuth } from '@/auth/AuthProvider';
import { useConfig } from '@/config/ConfigProvider';
import type { AppConfig, AppId, Plan } from '@/config/schema';
import { track } from '@/lib/analytics';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cancelTrialReminder, notifyNow, scheduleTrialReminder } from '@/lib/notifications';
import { keys, readJson, writeJson } from '@/lib/storage';
import { ScreenTime } from '@/screentime';
import { usePalette } from '@/ui/theme';
import { addDays, localDate, type ISODate } from './dates';
import { planCharge } from './format';
import { baselineDaily, type DayUsage } from './insights';
import {
  clampToAllowance,
  emptyDay,
  extraPurchasesLeft,
  bedtimeActive,
  isLoosening,
  resetsRemaining,
  targetForApp,
  targetsFor,
  targetStatus,
  type BedtimeWindow,
  type DayState,
  type LimitSettings,
  type Target,
  type TargetStatus,
} from './limits';
import type { Answers } from './onboarding';
import { sampleHistory } from './simulator';
import { appName, appsLabel, serverAppId, serverUsage } from './apps';
import { syncCheckBack, syncGoals, syncLimits, syncOnboarding, syncUsage } from './sync';
import { t } from '@/i18n';

/**
 * Local-first app state for the core experience: onboarding, limits, today's
 * usage, extra time, resets, and (simulated until M7) the subscription.
 * Persisted per account on the device and synced to Supabase when possible.
 */
export type ExperienceState = {
  version: 1;
  onboarding: {
    status: 'not_started' | 'not_ready' | 'completed';
    answers: Answers;
    score: number;
    checkBack: boolean;
    /** Tapped Done on "maybe not yet": the app shows the closing screen from then on. */
    closed?: boolean;
    /** The email-consent choice hasn't reached the server yet (retried on launch and foreground). */
    consentPending?: boolean;
    /** Bumped on every consent change, so a finished write only clears its own choice. */
    consentSeq?: number;
  };
  permissionGranted: boolean;
  goals: { categories: string[]; freeText: string; saved: boolean };
  limits: LimitSettings | null;
  /** A looser limit waits until this date (see isLoosening). */
  pendingLimits: { settings: LimitSettings; from: ISODate } | null;
  subscription: { planId: Plan['id']; startedAt: string; trialEndsAt: string | null } | null;
  /** First day with limits; comparisons start here. */
  startedAt: ISODate | null;
  sampleData: boolean;
  today: DayState;
  history: Record<ISODate, DayUsage>;
  resets: ISODate[];
  purchases: { productId: string; kind: 'subscription' | 'lifetime' | 'extra_time'; at: string; minutes?: number }[];
  settings: {
    limitWarning: boolean;
    /** Bedtime lock window (minutes after midnight). */
    bedtime: BedtimeWindow;
    /** Breathe for a few seconds before a limited app opens. */
    mindfulOpen: boolean;
    /** When the system rating prompt was requested (once, ever). */
    reviewAskedAt: string | null;
  };
  /** Simulator only: days the clock has been moved forward. */
  clockOffsetDays: number;
};

type Seed = { warn: boolean; bedtime: BedtimeWindow };
const seedFrom = (config: AppConfig): Seed => ({
  warn: config.notifications.limitWarning.enabledByDefault,
  bedtime: {
    enabled: config.limits.bedtime.enabledByDefault,
    start: config.limits.bedtime.startMinutes,
    end: config.limits.bedtime.endMinutes,
  },
});

const initialState = ({ warn, bedtime }: Seed): ExperienceState => ({
  version: 1,
  onboarding: { status: 'not_started', answers: {}, score: 0, checkBack: false },
  permissionGranted: false,
  goals: { categories: [], freeText: '', saved: false },
  limits: null,
  pendingLimits: null,
  subscription: null,
  startedAt: null,
  sampleData: false,
  today: emptyDay(localDate()),
  history: {},
  resets: [],
  purchases: [],
  settings: { limitWarning: warn, bedtime, mindfulOpen: true, reviewAskedAt: null },
  clockOffsetDays: 0,
});

/** The simulator can move the clock forward to show day rollovers. */
const todayFor = (s: ExperienceState) => addDays(localDate(), s.clockOffsetDays);

/** Where an unfinished onboarding should resume. */
export function onboardingStep(s: ExperienceState): 'questions' | 'not-ready' | 'permission' | 'limits' | 'goals' | 'paywall' | 'done' {
  if (s.onboarding.status === 'not_started') return 'questions';
  if (s.onboarding.status === 'not_ready') return 'not-ready';
  if (!s.permissionGranted) return 'permission';
  if (!s.limits) return 'limits';
  if (!s.goals.saved) return 'goals';
  if (!s.subscription) return 'paywall';
  return 'done';
}

export type UsageEvent = { warned: Target | null; blocked: Target | null };

type Ctx = {
  state: ExperienceState;
  simulated: boolean;
  today: ISODate;
  targets: Target[];
  statusOf: (target: Target) => TargetStatus;
  resetsLeft: number;
  isSubscribed: boolean;
  /** Minutes per app on a date (today = live). */
  usageOn: (date: ISODate) => DayUsage | undefined;
  /** The user's normal daily minutes before limits (or the config fallback). */
  baseline: number;
  answer: (answers: Answers) => void;
  finishQuestions: (answers: Answers, result: 'ready' | 'not_ready', score: number) => void;
  continueAnyway: () => void;
  closeNotReady: () => void;
  setCheckBack: (consent: boolean) => void;
  grantPermission: () => Promise<boolean>;
  saveLimits: (settings: LimitSettings) => { appliesFrom: 'now' | 'tomorrow' };
  saveGoals: (categories: string[], freeText: string) => void;
  /** Returns when the free trial ends, if the plan has one. */
  startPlan: (plan: Plan) => string | null;
  upgradeToLifetime: (productId: string) => void;
  addUsage: (appId: AppId, minutes: number) => UsageEvent;
  /** False when today's purchase cap is reached. */
  buyExtraTime: (targetKey: string, minutes: number, productId: string) => boolean;
  /** Extra-time purchases still allowed today. */
  extraPurchasesLeft: number;
  applyReset: (targetKey: string) => boolean;
  setLimitWarning: (on: boolean) => void;
  /** Inside the bedtime window right now (re-evaluated on every state change and app foreground). */
  bedtimeNow: boolean;
  /** False while bedtime is on: it can't be loosened from inside the window. */
  setBedtime: (next: Partial<BedtimeWindow>) => boolean;
  setMindfulOpen: (on: boolean) => void;
  markReviewAsked: () => void;
  simulateNextDay: () => void;
  resetEverything: () => void;
};

const ExperienceContext = createContext<Ctx | null>(null);

/** State is stored per account; switching account remounts with that account's data. */
export function ExperienceProvider({ children }: { children: ReactNode }) {
  const { session, demo } = useAuth();
  const userId = session?.user.id ?? null;
  const owner = userId ?? (demo ? 'demo' : 'signed-out');
  return (
    <ExperienceStore key={owner} owner={owner} userId={userId}>
      {children}
    </ExperienceStore>
  );
}

function ExperienceStore({ children, owner, userId }: { children: ReactNode; owner: string; userId: string | null }) {
  const { config, variant } = useConfig();
  const p = usePalette();
  const storageKey = keys.experience(owner);
  const [state, setState] = useState<ExperienceState | null>(null);

  const simulated = ScreenTime.platform === 'mock';
  const warnMinutes = config.notifications.limitWarning.minutesBefore;

  /** New day: archive yesterday, apply limits that were waiting, clear extra time. */
  const rollOver = useCallback((s: ExperienceState): ExperienceState => {
    const today = todayFor(s);
    if (s.today.date === today) return s;
    const history = { ...s.history, [s.today.date]: s.today.used };
    const cutoff = addDays(today, -70);
    for (const d of Object.keys(history)) if (d < cutoff) delete history[d];
    const pendingApplies = s.pendingLimits && s.pendingLimits.from <= today;
    return {
      ...s,
      history,
      today: emptyDay(today),
      limits: pendingApplies ? s.pendingLimits!.settings : s.limits,
      pendingLimits: pendingApplies ? null : s.pendingLimits,
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    readJson<ExperienceState>(storageKey).then((saved) => {
      if (cancelled) return;
      const fresh = initialState(seedFrom(config));
      // Settings added after a state was saved get their defaults.
      const base = saved?.version === 1 ? { ...saved, settings: { ...fresh.settings, ...saved.settings } } : fresh;
      setState(rollOver(base));
    });
    return () => {
      cancelled = true;
    };
    // Config only seeds a brand-new state; don't reload when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, rollOver]);

  useEffect(() => {
    if (state) void writeJson(storageKey, state);
  }, [state, storageKey]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setState((cur) => (cur ? rollOver(cur) : cur));
    });
    return () => sub.remove();
  }, [rollOver]);

  // Re-checked every 30 s; the tree only re-renders when bedtime starts or ends.
  const window = state?.settings.bedtime;
  const [bedtimeNow, setBedtimeNow] = useState(false);
  useEffect(() => {
    if (!window) return;
    const check = () => setBedtimeNow(bedtimeActive(window, new Date()));
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [window]);

  // The trial reminder's words are fixed when it's scheduled: re-word it in
  // the new language when the language changes (same time, same plan).
  const { locale } = useLanguage();
  const lastLocale = useRef(locale);
  const trialEndsAt = state?.subscription?.trialEndsAt;
  const trialPlanId = state?.subscription?.planId;
  useEffect(() => {
    if (locale === lastLocale.current) return;
    lastLocale.current = locale;
    const plan = config.pricing.plans.find((x) => x.id === trialPlanId);
    if (!trialEndsAt || !plan) return;
    const charge = planCharge(plan);
    void scheduleTrialReminder(trialEndsAt, `${charge.price} ${charge.cadence}`);
  }, [locale, trialEndsAt, trialPlanId, config]);

  const update = useCallback((fn: (s: ExperienceState) => ExperienceState) => {
    setState((cur) => (cur ? fn(rollOver(cur)) : cur));
  }, [rollOver]);

  // Email consent (given or withdrawn) is retried until the server has it.
  // One write at a time, always the latest choice, so an older write can never
  // land after a newer one; the flag clears only for the choice that landed.
  const consentDays = config.onboarding.notReady.checkBackAfterDays;
  const consentQueue = useRef<{ running: boolean; want: { consent: boolean; seq: number } | null }>({ running: false, want: null });
  const pushConsent = useCallback(
    (consent: boolean, seq: number) => {
      if (!userId) return;
      const q = consentQueue.current;
      q.want = { consent, seq };
      if (q.running) return;
      q.running = true;
      void (async () => {
        let sent: { consent: boolean; seq: number } | null = null;
        let ok = false;
        while (q.want && q.want !== sent) {
          sent = q.want;
          ok = await syncCheckBack(userId, sent.consent, consentDays);
          if (!ok) break;
        }
        q.running = false;
        const done = ok ? sent : null;
        if (done) update((s) => (s.onboarding.consentSeq === done.seq ? { ...s, onboarding: { ...s.onboarding, consentPending: false } } : s));
      })();
    },
    [userId, consentDays, update],
  );
  const pendingConsent = state?.onboarding.consentPending ? state.onboarding.checkBack : null;
  const consentSeq = state?.onboarding.consentSeq ?? 0;
  useEffect(() => {
    if (pendingConsent === null) return;
    pushConsent(pendingConsent, consentSeq);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') pushConsent(pendingConsent, consentSeq);
    });
    return () => sub.remove();
  }, [pendingConsent, consentSeq, pushConsent]);

  const value = useMemo<Ctx | null>(() => {
    if (!state) return null;
    const today = todayFor(state);
    const targets = state.limits ? targetsFor(state.limits) : [];
    const warn = state.settings.limitWarning ? warnMinutes : null;
    const statusOf = (t: Target) => targetStatus(t, state.today, warn);
    const usageOn = (date: ISODate) => (date === state.today.date ? state.today.used : state.history[date]);
    const baseline = baselineDaily(usageOn, state.startedAt ?? today, config.baseline.baselineDays, config.baseline.fallbackDailyMinutes);
    const sync = <A extends unknown[]>(fn: (uid: string, ...a: A) => Promise<void>, ...args: A) => {
      if (userId) void fn(userId, ...args);
    };

    return {
      state,
      simulated,
      today,
      targets,
      statusOf,
      resetsLeft: resetsRemaining(config.limits.resetPolicy, state.resets, today),
      isSubscribed: !!state.subscription,
      usageOn,
      baseline,

      answer: (answers) => update((s) => ({ ...s, onboarding: { ...s.onboarding, answers } })),

      finishQuestions: (answers, result, score) => {
        update((s) => ({ ...s, onboarding: { ...s.onboarding, answers, score, status: result === 'ready' ? 'completed' : 'not_ready' } }));
        track('onboarding_completed', { outcome: result, score });
        sync(syncOnboarding, answers, result === 'ready' ? 'in_progress' : 'not_ready', variant);
      },

      continueAnyway: () => {
        update((s) => ({ ...s, onboarding: { ...s.onboarding, status: 'completed', closed: false } }));
        sync(syncOnboarding, {}, 'in_progress', variant);
      },

      closeNotReady: () => {
        update((s) => ({ ...s, onboarding: { ...s.onboarding, closed: true } }));
        track('not_ready_done', { check_back: state.onboarding.checkBack });
      },

      setCheckBack: (consent) => {
        // Marked pending; the effect above sends it and retries until it lands.
        update((s) => ({
          ...s,
          onboarding: { ...s.onboarding, checkBack: consent, consentPending: !!userId, consentSeq: (s.onboarding.consentSeq ?? 0) + 1 },
        }));
        track('not_ready_check_back', { on: consent });
      },

      grantPermission: async () => {
        let granted = true;
        for (const kind of ScreenTime.requiredPermissions()) {
          const status = await ScreenTime.requestPermission(kind);
          track('permission_result', { kind, granted: status === 'granted' });
          granted &&= status === 'granted';
        }
        if (granted) update((s) => ({ ...s, permissionGranted: true }));
        return granted;
      },

      saveLimits: (settings) => {
        const current = state.limits;
        const loosening = !!current && !!state.subscription && isLoosening(current, settings);
        for (const t of targetsFor(settings)) for (const id of t.appIds) track('limit_set', { app_id: serverAppId(config, id), minutes: t.limit, mode: settings.mode });
        if (loosening) {
          update((s) => ({ ...s, pendingLimits: { settings, from: addDays(todayFor(s), 1) } }));
          return { appliesFrom: 'tomorrow' };
        }
        update((s) => ({ ...s, limits: settings, pendingLimits: null }));
        void ScreenTime.setLimit(
          settings.mode === 'group'
            ? { mode: 'group', appIds: settings.appIds, minutes: settings.groupMinutes }
            : { mode: 'per_app', limits: settings.appIds.map((appId) => ({ appId, minutes: settings.perApp[appId] ?? settings.groupMinutes })) },
        );
        sync(syncLimits, settings, config);
        return { appliesFrom: 'now' };
      },

      saveGoals: (categories, freeText) => {
        update((s) => ({ ...s, goals: { categories, freeText, saved: true } }));
        sync(syncGoals, categories); // typed text stays on the phone
      },

      startPlan: (plan) => {
        const now = new Date();
        const trialEndsAt = plan.hasTrial && config.pricing.trialDays > 0 ? new Date(now.getTime() + config.pricing.trialDays * 86_400_000).toISOString() : null;
        const kind = plan.id === 'lifetime' ? 'lifetime' : 'subscription';
        track('purchase_completed', { product_id: plan.revenueCatPackageId, kind });
        update((s) => {
          let next: ExperienceState = {
            ...s,
            subscription: { planId: plan.id, startedAt: now.toISOString(), trialEndsAt },
            purchases: [...s.purchases, { productId: plan.revenueCatPackageId, kind, at: now.toISOString() }],
            startedAt: s.startedAt ?? todayFor(s),
          };
          // Simulator: fill two weeks of sample history so the cards have something to compare.
          if (simulated && next.limits && Object.keys(s.history).length === 0) {
            const budgets: Partial<Record<AppId, number>> = {};
            for (const t of targetsFor(next.limits)) for (const id of t.appIds) budgets[id] = Math.round(t.limit / t.appIds.length);
            const sample = sampleHistory(todayFor(s), next.limits.appIds, budgets, 14, config.baseline.baselineDays);
            next = { ...next, history: sample.history, startedAt: sample.startedAt, sampleData: true };
          }
          return next;
        });
        sync(syncOnboarding, {}, 'completed', variant);
        return trialEndsAt;
      },

      upgradeToLifetime: (productId) => {
        track('purchase_completed', { product_id: productId, kind: 'lifetime' });
        void cancelTrialReminder();
        update((s) => ({
          ...s,
          subscription: { planId: 'lifetime', startedAt: new Date().toISOString(), trialEndsAt: null },
          purchases: [...s.purchases, { productId, kind: 'lifetime', at: new Date().toISOString() }],
        }));
      },

      addUsage: (appId, minutes) => {
        const s = rollOver(state);
        const target = s.limits ? targetForApp(s.limits, appId) : null;
        const before = target ? targetStatus(target, s.today, warn) : null;
        const used = { ...s.today.used, [appId]: (s.today.used[appId] ?? 0) + minutes };
        let day: DayState = { ...s.today, used };
        if (target) day = clampToAllowance(target, day, appId);
        const after = target ? targetStatus(target, day, warn) : null;
        const result: UsageEvent = { warned: null, blocked: null };
        if (target && after) {
          if (after.state === 'warning' && !day.warned.includes(target.key)) {
            day = { ...day, warned: [...day.warned, target.key] };
            result.warned = target;
            // Simulator stand-in for the DeviceActivity / usage-poller warning (M2/M3).
            const names = appsLabel(target.appIds.map((id) => appName(config, id)));
            void notifyNow(t('notif.warnTitle', { count: after.remaining }), t('notif.warnBody', { count: after.remaining, apps: names }));
          }
          if (after.state === 'blocked' && before?.state !== 'blocked') {
            result.blocked = target;
            track('limit_reached', { app_id: serverAppId(config, appId) });
            for (const id of target.appIds) void ScreenTime.shieldApp(id);
          }
        }
        setState({ ...s, today: day });
        sync(syncUsage, day.date, serverUsage(config, day.used));
        return result;
      },

      extraPurchasesLeft: extraPurchasesLeft(state.today, config.pricing.maxExtraTimePurchasesPerDay),

      buyExtraTime: (targetKey, minutes, productId) => {
        if (extraPurchasesLeft(state.today, config.pricing.maxExtraTimePurchasesPerDay) <= 0) return false;
        track('purchase_completed', { product_id: productId, kind: 'extra_time' });
        update((s) => ({
          ...s,
          today: {
            ...s.today,
            extra: { ...s.today.extra, [targetKey]: (s.today.extra[targetKey] ?? 0) + minutes },
            warned: s.today.warned.filter((k) => k !== targetKey),
            extraPurchases: (s.today.extraPurchases ?? 0) + 1,
          },
          purchases: [...s.purchases, { productId, kind: 'extra_time', at: new Date().toISOString(), minutes }],
        }));
        const t = targets.find((x) => x.key === targetKey);
        for (const id of t?.appIds ?? []) {
          track('extra_time_purchased', { app_id: serverAppId(config, id), minutes });
          void ScreenTime.grantExtraTime(id, minutes);
        }
        return true;
      },

      applyReset: (targetKey) => {
        if (resetsRemaining(config.limits.resetPolicy, state.resets, today) <= 0) return false;
        update((s) => ({ ...s, resets: [...s.resets, todayFor(s)], today: { ...s.today, unlocked: [...s.today.unlocked, targetKey] } }));
        for (const id of targets.find((x) => x.key === targetKey)?.appIds ?? []) void ScreenTime.unshieldApp(id);
        return true;
      },

      setLimitWarning: (on) => update((s) => ({ ...s, settings: { ...s.settings, limitWarning: on } })),

      simulateNextDay: () => update((s) => ({ ...s, clockOffsetDays: s.clockOffsetDays + 1 })),

      bedtimeNow,

      setBedtime: (next) => {
        if (bedtimeActive(state.settings.bedtime, new Date())) return false;
        const since = next.enabled === false ? state.settings.bedtime.since : new Date().toISOString();
        update((s) => ({ ...s, settings: { ...s.settings, bedtime: { ...s.settings.bedtime, ...next, since } } }));
        track('bedtime_changed', { enabled: next.enabled ?? state.settings.bedtime.enabled });
        return true;
      },

      markReviewAsked: () => update((s) => ({ ...s, settings: { ...s.settings, reviewAskedAt: new Date().toISOString() } })),

      setMindfulOpen: (on) => update((s) => ({ ...s, settings: { ...s.settings, mindfulOpen: on } })),

      resetEverything: () => {
        void cancelTrialReminder();
        setState(initialState(seedFrom(config)));
      },
    };
  }, [state, config, variant, userId, simulated, warnMinutes, update, rollOver, bedtimeNow]);

  if (!value) return <View style={{ flex: 1, backgroundColor: p.bg }} />;
  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience(): Ctx {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error('useExperience must be used inside <ExperienceProvider>');
  return ctx;
}
