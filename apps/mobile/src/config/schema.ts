import { z } from 'zod';

/**
 * Single source of truth for everything that must be changeable without a
 * rebuild: prices, plan names, onboarding questions, limit defaults, reset
 * policy, notification copy. Bundled defaults (defaults.ts) are deep-merged
 * with remote overrides (Supabase `app_config`) and validated here. If the
 * merged result fails validation, the app falls back to bundled defaults.
 */

/**
 * Any app the user chooses. Same shape as the database check on app_id.
 * On a real phone the list comes from the system picker (iOS
 * FamilyActivityPicker, opaque tokens) or the installed apps (Android).
 */
export const AppIdSchema = z.string().regex(/^[a-z0-9_]{1,32}$/);
export type AppId = z.infer<typeof AppIdSchema>;
/** Server-side id that stands for every app whose minutes stay private. */
export const PRIVATE_APP_ID = 'other';

export const TrackedAppSchema = z.object({
  id: AppIdSchema,
  displayName: z.string(),
  /** Offered in the app picker. */
  enabled: z.boolean(),
  /** Ticked by default in onboarding. */
  preselected: z.boolean().default(false),
  /**
   * Per-app minutes may go to the server and analytics under this id. False:
   * they are summed into "other", so nothing reveals which app it was (a
   * dating, health or betting app is nobody's business).
   */
  shareDetail: z.boolean().default(false),
  /** Android package name used by UsageStatsManager / AccessibilityService. */
  androidPackage: z.string(),
  /** iOS bundle ID — informational only; Screen Time uses opaque tokens chosen in FamilyActivityPicker. */
  iosBundleId: z.string(),
});

export const ResetPolicySchema = z.object({
  /** Number of free limit resets allowed per period. 0 disables resets. */
  maxResets: z.number().int().min(0),
  period: z.enum(['day', 'week', 'month']),
});
export type ResetPolicy = z.infer<typeof ResetPolicySchema>;

export const LimitsSchema = z.object({
  /** Stepper increment in minutes (5, 10 or 15). */
  stepMinutes: z.union([z.literal(5), z.literal(10), z.literal(15)]),
  minMinutes: z.number().int().min(0),
  maxMinutes: z.number().int().positive(),
  defaultDailyLimitMinutes: z.number().int().positive(),
  defaultMode: z.enum(['per_app', 'group']),
  resetPolicy: ResetPolicySchema,
  /**
   * Bedtime lock: the limited apps stay locked overnight, whatever is left of
   * the daily limit. No extra time or reset during it. Times are minutes after
   * midnight; a window that ends before it starts crosses midnight.
   */
  bedtime: z
    .object({
      enabledByDefault: z.boolean(),
      startMinutes: z.number().int().min(0).max(1439),
      endMinutes: z.number().int().min(0).max(1439),
    })
    .default({ enabledByDefault: false, startMinutes: 22 * 60 + 30, endMinutes: 7 * 60 }),
  /** Mindful open: seconds of breathing before a limited app opens. 0 turns the feature off. */
  mindfulPauseSeconds: z.number().int().min(0).max(30).default(5),
});

const MoneySchema = z.object({
  amount: z.number().nonnegative(),
  currency: z.string().length(3),
});

export const PlanSchema = z.object({
  id: z.enum(['days90', 'annual', 'lifetime']),
  /** Shown to users, e.g. "3 months": must match the store billing period. */
  label: z.string(),
  /** RevenueCat package identifier inside the current offering. */
  revenueCatPackageId: z.string(),
  /** Fallback/marketing price. The store's localized price always wins when available. */
  displayPrice: MoneySchema,
  /** How the price is phrased: per month equivalent or one-off. */
  priceUnit: z.enum(['per_month', 'one_time']),
  hasTrial: z.boolean(),
  highlighted: z.boolean().default(false),
});
export type Plan = z.infer<typeof PlanSchema>;

export const ExtraTimeProductSchema = z.object({
  minutes: z.number().int().positive(),
  /** Store product ID of the consumable. */
  productId: z.string(),
  displayPrice: MoneySchema,
});

export const PricingSchema = z.object({
  revenueCatOfferingId: z.string(),
  entitlementId: z.string(),
  trialDays: z.number().int().min(0),
  plans: z.array(PlanSchema).min(1).max(3),
  lifetimeUpgradeForAnnual: z.object({
    enabled: z.boolean(),
    productId: z.string(),
    displayPrice: MoneySchema,
  }),
  extraTime: z.array(ExtraTimeProductSchema).min(1).max(3),
  /**
   * Tough-love cap on extra-time purchases per day (0 = extra time off).
   * Stops regret purchases; after the first one the app also pauses briefly.
   */
  maxExtraTimePurchasesPerDay: z.number().int().min(0).max(10),
});
export type Pricing = z.infer<typeof PricingSchema>;

/* ---------- Onboarding decision tree ---------- */

export const OptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  /** Readiness score contribution; summed and compared to thresholds. */
  score: z.number().default(0),
  /** Optional explicit jump target (question id or terminal node). */
  next: z.string().optional(),
  /** Multi-select: choosing this clears the others (e.g. "Nothing yet"). */
  exclusive: z.boolean().optional(),
});

export const QuestionSchema = z.object({
  id: z.string(),
  kind: z.enum(['single', 'multi', 'yes_no', 'free_text']),
  prompt: z.string(),
  helper: z.string().optional(),
  /** Hick's law: keep choices short. Enforced at max 5. */
  options: z.array(OptionSchema).max(5).default([]),
  maxSelections: z.number().int().positive().optional(),
  optional: z.boolean().default(false),
  /** Default next node when no option specifies one. */
  next: z.string().optional(),
});
export type Question = z.infer<typeof QuestionSchema>;

export const OnboardingSchema = z.object({
  /** Ordered question ids actually shown — trims or extends the flow without a rebuild. */
  questionOrder: z.array(z.string()).min(1),
  questions: z.array(QuestionSchema).min(1),
  /** Total score below this routes to the gentle "maybe not yet" screen. */
  notReadyBelowScore: z.number(),
  /** Any of these option ids forces the not-ready route regardless of score. */
  hardNotReadyOptionIds: z.array(z.string()).default([]),
  welcome: z.object({ title: z.string(), body: z.string() }),
  notReady: z.object({
    title: z.string(),
    body: z.string(),
    // `ios` / `android` replace `body` on that platform, so each store only sees its own OS named.
    freeAlternatives: z.array(z.object({ title: z.string(), body: z.string(), ios: z.string().optional(), android: z.string().optional() })).max(3),
    checkBackLabel: z.string(),
    checkBackAfterDays: z.number().int().positive(),
  }),
  goals: z.object({
    maxSelections: z.number().int().min(1).max(3),
    categories: z.array(
      z.object({
        id: z.enum(['sleep', 'fitness', 'family', 'hobbies', 'reading']),
        label: z.string(),
        /** Shown on the lock screen: one small thing to do instead. */
        suggestion: z.string().optional(),
      }),
    ),
    freeTextPrompt: z.string(),
  }),
});
export type OnboardingConfig = z.infer<typeof OnboardingSchema>;

export const NotificationsSchema = z.object({
  /** One heads-up shortly before a limit is reached (functional, not engagement). */
  limitWarning: z.object({ enabledByDefault: z.boolean(), minutesBefore: z.number().int().min(1).max(30) }),
  morningSummary: z.object({ enabledByDefault: z.boolean(), hour: z.number().int().min(0).max(23), minute: z.number().int().min(0).max(59) }),
  weeklySummary: z.object({
    enabledByDefault: z.boolean(),
    weekday: z.number().int().min(1).max(7),
    hour: z.number().int().min(0).max(23),
    minute: z.number().int().min(0).max(59),
  }),
});

export const LegalSchema = z.object({
  minimumAge: z.number().int().min(18),
  // https only: these open in the browser, and remote config must not be able to point them at other schemes.
  privacyUrl: z.string().url().startsWith('https://'),
  termsUrl: z.string().url().startsWith('https://'),
  supportUrl: z.string().url().startsWith('https://'),
  supportEmail: z.string().email(),
});

export const AuthSchema = z.object({
  /**
   * Accounts that sign in with a password instead of an email link: App Store
   * and Google Play reviewers can't open our emails. Create each in Supabase
   * (Auth > Users > Add user, auto-confirm) and give the password to the store
   * only. Not secret: the password is never in config.
   */
  // Lowercased: sign-in compares lowercased input.
  reviewEmails: z.array(z.string().email().transform((s) => s.toLowerCase())),
});

export const AppConfigSchema = z.object({
  /** Bumped whenever the shape changes; remote overrides for other versions are ignored. */
  schemaVersion: z.literal(1),
  apps: z.array(TrackedAppSchema).min(1),
  limits: LimitsSchema,
  pricing: PricingSchema,
  onboarding: OnboardingSchema,
  notifications: NotificationsSchema,
  legal: LegalSchema,
  auth: AuthSchema,
  /** Baseline used for "time reclaimed" until the user has a real baseline week. */
  baseline: z.object({ fallbackDailyMinutes: z.number().int().positive(), baselineDays: z.number().int().positive() }),
});
export type AppConfig = z.infer<typeof AppConfigSchema>;
