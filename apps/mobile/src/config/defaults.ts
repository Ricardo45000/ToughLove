import type { AppConfig } from './schema';

/**
 * Bundled defaults. Every value here can be overridden remotely via the
 * Supabase `app_config` table (see supabase/seed.sql) without a rebuild.
 * Prices are working defaults, not final decisions — see docs/decisions.md.
 */
export const DEFAULT_CONFIG: AppConfig = {
  schemaVersion: 1,
  apps: [
    // Instagram and TikTok first and ticked: the main promise. People can add any of the rest.
    { id: 'instagram', displayName: 'Instagram', enabled: true, preselected: true, shareDetail: true, androidPackage: 'com.instagram.android', iosBundleId: 'com.burbn.instagram' },
    { id: 'tiktok', displayName: 'TikTok', enabled: true, preselected: true, shareDetail: true, androidPackage: 'com.zhiliaoapp.musically', iosBundleId: 'com.zhiliaoapp.musically' },
    { id: 'youtube', displayName: 'YouTube', enabled: true, preselected: false, shareDetail: true, androidPackage: 'com.google.android.youtube', iosBundleId: 'com.google.ios.youtube' },
    { id: 'snapchat', displayName: 'Snapchat', enabled: true, preselected: false, shareDetail: false, androidPackage: 'com.snapchat.android', iosBundleId: 'com.toyopagroup.picaboo' },
    { id: 'x', displayName: 'X', enabled: true, preselected: false, shareDetail: false, androidPackage: 'com.twitter.android', iosBundleId: 'com.atebits.Tweetie2' },
    { id: 'facebook', displayName: 'Facebook', enabled: true, preselected: false, shareDetail: false, androidPackage: 'com.facebook.katana', iosBundleId: 'com.facebook.Facebook' },
    { id: 'reddit', displayName: 'Reddit', enabled: true, preselected: false, shareDetail: false, androidPackage: 'com.reddit.frontpage', iosBundleId: 'com.reddit.Reddit' },
    { id: 'threads', displayName: 'Threads', enabled: true, preselected: false, shareDetail: false, androidPackage: 'com.instagram.barcelona', iosBundleId: 'com.burbn.barcelona' },
    { id: 'pinterest', displayName: 'Pinterest', enabled: true, preselected: false, shareDetail: false, androidPackage: 'com.pinterest', iosBundleId: 'pinterest' },
  ],
  limits: {
    stepMinutes: 5,
    minMinutes: 5,
    maxMinutes: 240,
    defaultDailyLimitMinutes: 30,
    defaultMode: 'group',
    resetPolicy: { maxResets: 1, period: 'month' },
    bedtime: { enabledByDefault: false, startMinutes: 22 * 60 + 30, endMinutes: 7 * 60 },
    mindfulPauseSeconds: 5,
  },
  pricing: {
    revenueCatOfferingId: 'default',
    entitlementId: 'pro',
    trialDays: 7,
    plans: [
      { id: 'days90', label: '3 months', revenueCatPackageId: '$rc_three_month', displayPrice: { amount: 9.99, currency: 'EUR' }, priceUnit: 'per_month', hasTrial: true, highlighted: false },
      { id: 'annual', label: '1 year', revenueCatPackageId: '$rc_annual', displayPrice: { amount: 4.99, currency: 'EUR' }, priceUnit: 'per_month', hasTrial: true, highlighted: true },
      { id: 'lifetime', label: 'Lifetime', revenueCatPackageId: '$rc_lifetime', displayPrice: { amount: 99, currency: 'EUR' }, priceUnit: 'one_time', hasTrial: false, highlighted: false },
    ],
    lifetimeUpgradeForAnnual: { enabled: true, productId: 'toughlove_lifetime_upgrade', displayPrice: { amount: 49, currency: 'EUR' } },
    extraTime: [
      { minutes: 15, productId: 'toughlove_extra_15', displayPrice: { amount: 0.99, currency: 'EUR' } },
      { minutes: 30, productId: 'toughlove_extra_30', displayPrice: { amount: 1.99, currency: 'EUR' } },
    ],
    maxExtraTimePurchasesPerDay: 2,
  },
  onboarding: {
    questionOrder: ['prior_attempts', 'what_broke', 'pay_to_pause', 'lockout_feel', 'hope_to_change', 'anything_else'],
    questions: [
      {
        id: 'prior_attempts',
        kind: 'multi',
        prompt: 'What have you already tried?',
        helper: 'Pick any that apply.',
        maxSelections: 4,
        optional: false,
        options: [
          { id: 'builtin', label: 'Screen Time or Digital Wellbeing', score: 1 },
          { id: 'other_app', label: 'Another app (e.g. Be Present)', score: 1 },
          { id: 'deleted', label: 'Deleting the app', score: 1 },
          { id: 'nothing', label: 'Nothing yet', score: 0, next: 'pay_to_pause', exclusive: true },
        ],
      },
      {
        id: 'what_broke',
        kind: 'single',
        prompt: 'What usually happened?',
        optional: false,
        options: [
          { id: 'ignored', label: 'I tapped “ignore limit”', score: 2 },
          { id: 'turned_off', label: 'I turned it off', score: 2 },
          { id: 'faded', label: 'It worked, then faded', score: 1 },
        ],
      },
      {
        id: 'pay_to_pause',
        kind: 'yes_no',
        prompt: 'Would paying for extra time make you stop and think?',
        helper: 'ToughLove charges a small fee to unlock more time once you hit your limit.',
        optional: false,
        options: [
          { id: 'pay_yes', label: 'Yes', score: 2 },
          { id: 'pay_no', label: 'No', score: -3 },
        ],
      },
      {
        id: 'lockout_feel',
        kind: 'single',
        prompt: 'At your limit, the app stays locked until tomorrow. How does that sound?',
        optional: false,
        options: [
          { id: 'need_it', label: 'That’s what I need', score: 2 },
          { id: 'nervous', label: 'Nervous, but ready', score: 1 },
          { id: 'flexible', label: 'I’d rather keep it flexible', score: -3 },
        ],
      },
      {
        id: 'hope_to_change',
        kind: 'single',
        prompt: 'What do you most hope changes?',
        optional: false,
        options: [
          { id: 'sleep', label: 'Sleep better', score: 0 },
          { id: 'present', label: 'Be more present', score: 0 },
          { id: 'focus', label: 'Focus on what matters', score: 0 },
        ],
      },
      {
        id: 'anything_else',
        kind: 'free_text',
        prompt: 'Anything else you want us to know?',
        helper: 'Optional. Stays on your phone: it’s for you, not for us.',
        optional: true,
        options: [],
      },
    ],
    notReadyBelowScore: 2,
    hardNotReadyOptionIds: [],
    welcome: {
      title: 'A quick fit check',
      body: 'ToughLove is strict on purpose, and it isn’t for everyone. A few short questions will tell us both whether it suits you.',
    },
    notReady: {
      title: 'Maybe not yet, and that’s fine',
      body: 'From your answers, a strict lock might feel like too much right now. These free options are a gentler start.',
      freeAlternatives: [
        { title: 'Grayscale', body: 'Turn your screen grey in accessibility settings. Feeds lose a lot of their pull.' },
        {
          title: 'Built-in timers',
          body: 'Screen Time (iPhone) or Digital Wellbeing (Android) can set soft daily limits.',
          ios: 'Screen Time, in Settings, can set soft daily limits.',
          android: 'Digital Wellbeing, in Settings, can set soft daily limits.',
        },
        { title: 'Move the apps', body: 'Put them in a folder off your home screen to add a moment of friction.' },
      ],
      checkBackLabel: 'Check back with me in a few weeks',
      checkBackAfterDays: 21,
    },
    goals: {
      maxSelections: 3,
      categories: [
        { id: 'sleep', label: 'Sleep', suggestion: 'Put the phone on its charger, away from the bed.' },
        { id: 'fitness', label: 'Fitness', suggestion: 'A ten-minute walk. Shoes on, phone in your pocket.' },
        { id: 'family', label: 'Family', suggestion: 'Message or call someone you’ve been meaning to.' },
        { id: 'hobbies', label: 'Hobbies', suggestion: 'Pick up the thing you put down last time.' },
        { id: 'reading', label: 'Reading', suggestion: 'Read ten pages. That’s all.' },
      ],
      freeTextPrompt: 'Anything else you’d do with the time?',
    },
  },
  notifications: {
    limitWarning: { enabledByDefault: true, minutesBefore: 5 },
    morningSummary: { enabledByDefault: false, hour: 8, minute: 0 },
    weeklySummary: { enabledByDefault: false, weekday: 1, hour: 9, minute: 0 },
  },
  legal: {
    minimumAge: 18,
    // Live pages on the website. Switch to the custom domain once it exists (remote config, no rebuild).
    privacyUrl: 'https://toughlove.ric4rdo-da-silva.workers.dev/privacy',
    termsUrl: 'https://toughlove.ric4rdo-da-silva.workers.dev/terms',
    supportUrl: 'https://toughlove.ric4rdo-da-silva.workers.dev/support',
    supportEmail: 'support@toughlove.app',
  },
  auth: { reviewEmails: [] },
  baseline: { fallbackDailyMinutes: 90, baselineDays: 7 },
};
