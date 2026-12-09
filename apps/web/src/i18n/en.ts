/**
 * English website copy, the source for every other language. Strings that
 * hold HTML (links, <strong>) are rendered with set:html: they're our own
 * static text, never user input. Functions take the values that come from
 * the app's config, so prices and limits can never disagree with the app.
 */
export type Ctx = {
  /** "Instagram and TikTok", already joined for this language. */
  apps: string;
  /** The same apps, unjoined, for languages that need articles or cases. */
  appNames: string[];
  optionalNames: string[];
  firstApp: string;
  appsPlus: string;
  optional: string | null;
  age: number;
  trialDays: number;
  extraFrom: string;
  maxResets: number;
  period: 'day' | 'week' | 'month';
  email: string;
  mailto: (subject?: string) => string;
  privacyHref: string;
  supportDeleteHref: string;
  limitMinutes: number;
  stepMinutes: number;
};

export const en = {
  meta: {
    homeTitle: 'ToughLove · Firm limits for Instagram and TikTok',
    homeDescription: (c: Ctx) => `ToughLove locks ${c.apps} when your daily limit is up. More time costs a little, on purpose.`,
    suffix: 'ToughLove',
  },
  nav: { skip: 'Skip to content', home: 'ToughLove home', main: 'Main', how: 'How it works', pricing: 'Pricing', privacy: 'Privacy' },
  lang: { label: 'Language', current: 'English' },
  footer: {
    adults: (c: Ctx) => `ToughLove is for adults (${c.age}+). No ads, no ad tracking.`,
    legal: 'Legal',
    privacy: 'Privacy',
    terms: 'Terms',
    support: 'Support',
  },
  units: { min: 'min', perMonth: '/ month', once: 'once' },
  plans: {
    days90: '3 months',
    annual: '1 year',
    lifetime: 'Lifetime',
    billedEvery3: (price: string) => `Billed ${price} every 3 months`,
    billedYear: (price: string) => `Billed ${price} per year`,
    payOnce: 'Pay once, keep it',
    trial: (days: number) => `${days}-day free trial`,
    noSub: 'No subscription',
    best: 'Best value',
  },
  goals: { sleep: 'Sleep', fitness: 'Fitness', family: 'Family', hobbies: 'Hobbies', reading: 'Reading' },
  alternatives: [
    { title: 'Grayscale', body: 'Turn your screen grey in accessibility settings. Feeds lose a lot of their pull.' },
    { title: 'Built-in timers', body: 'Screen Time (iPhone) or Digital Wellbeing (Android) can set soft daily limits.' },
    { title: 'Move the apps', body: 'Put them in a folder off your home screen to add a moment of friction.' },
  ],
  resetPer: (c: Ctx) => `${c.maxResets} free reset per ${c.period}`,
  home: {
    eyebrow: 'Screen time, without the loopholes',
    h1: 'Less scrolling.<br />Firmer limits.',
    lede: (c: Ctx) => `ToughLove locks ${c.apps} when your daily limit is up. Want more time? It costs a little. That pause is the point.`,
    notify: 'Tell me at launch',
    notifySubject: 'Tell me when ToughLove launches',
    seeApp: 'See the app',
    note: (c: Ctx) => `Coming to iPhone and Android · ${c.trialDays}-day free trial · ${c.age}+`,
    tryIt: 'Try it: tap the button on the block screen.',
    appEyebrow: 'The app',
    appTitle: 'Quiet by design',
    appLede: 'No streaks, no badges, no red alerts. Set it once, then get on with your day.',
    carousel: 'App screens, scroll sideways',
    captions: {
      limit: 'A shared daily limit, set in 5-minute steps.',
      today: 'Today at a glance, and the time you’ve won back.',
      shield: 'At the limit, the app is locked. Not dismissible.',
      fit: 'A short fit check, because it isn’t for everyone.',
      goals: 'Up to three goals for the time you reclaim.',
      paywall: 'Simple plans. Store prices apply.',
    },
    howEyebrow: 'How it works',
    howTitle: 'Three steps. Then it’s on autopilot.',
    step1: 'Pick your apps',
    step1Body: (c: Ctx) => `Choose ${c.apps}. ToughLove measures only those, using your phone’s own Screen Time tools.`,
    step2: 'Set one limit',
    step2Body: 'Use a simple stepper, no typing. One shared limit or one per app: your call.',
    step3: 'Hit it, and stop',
    step3Body: (c: Ctx, reset: string) => `The app locks until midnight. Extra time costs from ${c.extraFrom}. You get ${reset} for real emergencies.`,
    fitEyebrow: 'Honest fit check',
    fitTitle: 'ToughLove isn’t for everyone',
    fitLede: 'If a strict lock sounds like too much right now, that’s fine. Before you pay anything, a short fit check suggests gentler, free options instead:',
    pricingEyebrow: 'Pricing',
    pricingTitle: (c: Ctx) => `Start with ${c.trialDays} days free`,
    pricingLede: 'No charge until your trial ends. Cancel any time in your App Store or Google Play settings.',
    extra: (items: string) => `Extra time after your limit: ${items}. Launch prices; your store shows the final local price.`,
    extraItem: (minutes: number, price: string) => `+${minutes} min for ${price}`,
    privacyEyebrow: 'Privacy',
    privacyTitle: 'We count minutes. That’s it.',
    privacyLede: 'ToughLove never sees what you watch or post. There are no ads and no ad tracking, and your data stays in the EU.',
    privacyLink: 'Read exactly what we collect',
    facts: [
      'Daily minutes for the apps you chose',
      'Your email, for your account',
      'Your limits and goals',
      'Never: content, messages, location, contacts',
      'Never: ad SDKs or ad identifiers',
    ],
    faqTitle: 'Questions',
    faqs: (c: Ctx) => [
      {
        q: 'Can’t I just turn it off?',
        a: 'On iPhone you’d have to revoke Screen Time access in Settings; on Android, switch off the accessibility service. That’s deliberate friction, not a cage. ToughLove works because getting around it takes more effort than putting the phone down.',
      },
      {
        q: 'Why pay for extra time?',
        a: `Because a free “ignore limit” button is what made the built-in tools fail. A small fee (from ${c.extraFrom}) is enough to make you ask whether those minutes are worth it.`,
      },
      {
        q: 'Which apps does it work with?',
        a: `${c.apps} at launch${c.optional ? `, with ${c.optional} coming as an option` : ''}. You choose which ones to limit.`,
      },
      {
        q: 'What do you see of my phone?',
        a: 'Only daily minute totals for the apps you chose. Never what you watch, post or read, and no location or contacts. No ads and no ad tracking.',
      },
      {
        q: 'Who is it for?',
        a: `Adults (${c.age}+) who have tried softer tools and want something firmer. If that’s not you yet, the fit check will point you to free options instead.`,
      },
    ],
    closingTitle: 'Get your evenings back',
    closingLede: 'We’ll send one email when ToughLove launches. Nothing else.',
    writeUs: (c: Ctx) => `Or write to us at ${c.email}`,
    resetTitle: 'Use your free reset?',
    resetBody: (c: Ctx, reset: string) => `You get ${reset}. Using it unlocks ${c.firstApp} for the rest of today.`,
    useReset: 'Use reset',
    keepLocked: 'Keep it locked',
    added: 'Added',
    moreMinutes: (m: string) => `${m} more minutes`,
    moreBody: 'Make them count. The lock returns when they’re up.',
    unlockedTitle: 'Unlocked for today',
    unlockedBody: 'Reset used. Your next one is available next month.',
  },
  /** Pre-launch plan quiz and waitlist at the bottom of the home page. Strings with {placeholders} are filled in the browser. */
  plan: {
    eyebrow: 'Before it opens',
    title: 'Try your plan now',
    lede: 'Three quick questions, about a minute. Your answers stay in this browser.',
    opens: (date: string) => `Opens ${date}`,
    /** {when} is “in 12 days”, “tomorrow”, “today”, in the page’s language. */
    opensIn: 'Opens {when}',
    platforms: 'iPhone and Android',
    hourUnit: 'h',
    step: 'Step {n} of 4',
    q1: 'Which apps take your time?',
    q1Hint: 'Pick any.',
    q2: 'About how long a day, all together?',
    q2Hint: 'A guess is fine. Screen Time (iPhone) or Digital Wellbeing (Android) shows it.',
    q2Aria: 'Minutes a day',
    q3: 'What’s the time for?',
    q3Hint: 'Pick up to three. The lock screen will remind you.',
    next: 'Next',
    back: 'Back',
    seePlan: 'See my plan',
    again: 'Change answers',
    resultTitle: 'Your plan',
    backEachWeek: 'back each week',
    forGoals: 'for {goals}',
    limitOn: 'Limit {limit} a day on {apps}',
    limitLabel: 'Daily limit',
    kept: 'Within your limit',
    timeBack: 'Time back',
    weekAria: 'Your week: about {before} a day now, {limit} with ToughLove',
    joinTitle: 'Get one email when it opens',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    consent: 'I’d like one email from ToughLove when the app opens. I can unsubscribe any time.',
    privacy: 'We keep only your email, its language and when you agreed, and delete them within 30 days of the launch email.',
    privacyLink: 'Privacy policy',
    join: 'Join the list',
    joining: 'Joining…',
    badEmail: 'That email doesn’t look right.',
    needConsent: 'Tick the box so we can email you once.',
    failed: 'That didn’t go through. Check your connection and try again.',
    doneTitle: 'Check your inbox',
    doneBody: 'We sent you a link to confirm. Until you tap it, you’re not on the list. Nothing there? Check spam, or write to us.',
    listedTitle: 'You’re on the list',
    listedBody: 'We’ll write once, when ToughLove opens. To be taken off the list, write to us.',
    noScript: 'This part needs JavaScript. To hear when ToughLove opens, write to us:',
  },
  waitlist: {
    title: 'Waitlist',
    description: 'Confirm or remove your place on the ToughLove waitlist.',
    confirmTitle: 'Confirm your place',
    confirmBody: 'One email when ToughLove opens on {date}. Nothing else.',
    confirm: 'Confirm',
    confirming: 'Confirming…',
    confirmedTitle: 'You’re on the list',
    confirmedBody: 'We’ll write once, on {date}. To be taken off the list, use the link in the email.',
    expiredTitle: 'This link has expired',
    expiredBody: 'Join again at the bottom of the home page and we’ll send a new one.',
    removeTitle: 'Remove your email?',
    removeBody: 'Your address will be deleted from the waitlist. We won’t write.',
    remove: 'Remove me',
    removing: 'Removing…',
    removedTitle: 'Removed',
    removedBody: 'Your email is off the list.',
    removeGoneTitle: 'Nothing to remove',
    removeGoneBody: 'This address is no longer on the list.',
    failed: 'That didn’t go through. Check your connection and try again.',
    missingTitle: 'Nothing to confirm',
    missingBody: 'Open this page from the link in your email.',
    home: 'Back to the home page',
  },
  screens: {
    fitProgress: 'Question 3 of 6',
    fitStep: 'Fit check · 3 of 6',
    fitQuestion: 'Would paying for extra time make you stop and think?',
    fitHelper: 'ToughLove charges a small fee to unlock more time once you hit your limit.',
    yes: 'Yes',
    no: 'No',
    continue: 'Continue',
    goalsTitle: 'What will you do with it?',
    goalsPick: 'Pick up to three.',
    goalsAbout: 'At your new limit, that’s about',
    goalsWeek: '5\u00a0h a week',
    goalsFor: 'back for sleep, family and reading.',
    limitTitle: 'Daily limit',
    limitShared: (c: Ctx) => `One shared limit for ${c.apps}.`,
    limitStepper: (c: Ctx) => `Stepper set to ${c.limitMinutes} minutes`,
    limitSteps: (c: Ctx) => `Adjusts in ${c.stepMinutes}-minute steps. No typing.`,
    limitBoth: 'Both apps together',
    limitPerApp: 'A limit per app',
    limitSave: 'Save limit',
    paywallTitle: (c: Ctx) => `Start with ${c.trialDays} days free`,
    paywallCancel: 'Cancel any time in your store settings.',
    startTrial: 'Start free trial',
    restore: 'Restore purchases',
    resting: (app: string) => `${app} is resting`,
    used: 'You’ve used today’s 30 minutes. It opens again at midnight.',
    useReset: (c: Ctx) => `Use free reset (${c.maxResets} left ${c.period === 'month' ? 'this month' : c.period === 'week' ? 'this week' : 'today'})`,
    today: 'Today',
    dailyLimit: 'Daily limit',
    of30: 'of 30 min',
    usedAria: '22 of 30 minutes used',
    reclaimed: 'Time reclaimed this week',
    reclaimedValue: '3\u00a0h 40\u00a0min',
    reclaimedAria: 'Reclaimed time compared with a normal week',
    reclaimedNote: 'vs. your normal week · enough for two evenings of reading',
  },
  legal: {
    updated: (date: string) => `Last updated ${date}`,
    translationNote: '',
  },
  support: {
    title: 'Support',
    description: 'Help with ToughLove: permissions, limits, purchases and your account.',
    body: (c: Ctx) => `
<p>Write to <a href="${c.mailto()}">${c.email}</a>. A person reads every message.</p>
<h2>Setting up permissions</h2>
<ul>
  <li><strong>iPhone:</strong> ToughLove asks for Screen Time access during setup. If you declined, go to Settings → Screen Time → Apps with Screen Time Access and switch ToughLove on.</li>
  <li><strong>Android:</strong> enable Usage access (Settings → Apps → Special app access → Usage access) and the ToughLove accessibility service (Settings → Accessibility).</li>
</ul>
<h2>Limits</h2>
<ul>
  <li>Limits reset at midnight, local time.</li>
  <li>You get ${c.maxResets} free reset per ${c.period}, which unlocks for the rest of the day.</li>
  <li>Extra time can be bought from the block screen. On iPhone, tap “Get more time”, then the notification that appears.</li>
</ul>
<h2>Purchases</h2>
<ul>
  <li>Moved to a new phone? Use “Restore purchases” in Settings or on the plans screen.</li>
  <li>To cancel, go to your App Store or Google Play subscriptions. Deleting the app or your account doesn’t cancel billing.</li>
</ul>
<h2 id="delete">Delete your account</h2>
<p><strong>In the app:</strong> Settings → Delete account. It happens immediately.</p>
<p><strong>Without the app:</strong> email <a href="${c.mailto('Delete my ToughLove account')}">${c.email}</a> from the address you sign in with, with the subject “Delete my ToughLove account”. We confirm and delete it within 30 days.</p>
<p>Deleted: your account and email, fit-check choices, goals, limits, daily minutes, purchase records we hold, and your analytics profile if you shared analytics. Kept: nothing by us. Apple, Google and RevenueCat keep their own purchase records as the law requires. Deleting your account doesn’t cancel a subscription: do that in your App Store or Google Play settings.</p>`,
  },
  terms: {
    title: 'Terms of use',
    description: 'The terms for using ToughLove.',
    body: (c: Ctx) => `
<h2>Who can use ToughLove</h2>
<p>You must be ${c.age} or older. By creating an account you confirm that you are.</p>
<h2>What ToughLove does, and doesn’t</h2>
<p>ToughLove uses your phone’s screen-time features to limit apps you choose. It adds friction; it can’t make an app impossible to open. You can always remove its permissions in your phone’s settings. ToughLove isn’t a medical or therapeutic service.</p>
<h2>Subscriptions and trial</h2>
<ul>
  <li>New subscribers get a ${c.trialDays}-day free trial. You’re charged when it ends unless you cancel at least 24 hours before.</li>
  <li>Subscriptions renew automatically. Manage or cancel them in your App Store or Google Play account settings.</li>
  <li>Prices are shown in the app before you buy, in your local currency.</li>
  <li>Refunds are handled by Apple or Google under their policies.</li>
</ul>
<h2>Extra time</h2>
<p>Extra-time purchases are one-off and used immediately. They unlock the chosen app for the stated number of minutes on the day you buy them.</p>
<h2>Your account</h2>
<p>You can delete your account at any time in the app. See the <a href="${c.privacyHref}">privacy policy</a> for what that removes.</p>
<h2>Contact</h2>
<p><a href="${c.mailto()}">${c.email}</a></p>`,
  },
  privacy: {
    title: 'Privacy policy',
    description: 'Exactly what ToughLove collects, why, and who processes it.',
    body: (c: Ctx) => `
<p>ToughLove is built to collect as little as possible. This page lists every piece of data the app stores, why we need it, and who processes it for us. We don’t sell data, show ads, or use advertising identifiers.</p>
<h2>Who is responsible</h2>
<p>The data controller is the publisher of ToughLove. For anything about your data, write to <a href="${c.mailto()}">${c.email}</a>.</p>
<h2>What we collect, why, and on what legal basis</h2>
<div class="table-scroll">
<table>
<thead><tr><th>Data</th><th>Why</th><th>Legal basis (GDPR)</th></tr></thead>
<tbody>
<tr><td>Email address</td><td>To create and sign in to your account (email link, Apple or Google sign-in)</td><td>Contract</td></tr>
<tr><td>Age confirmation (${c.age}+)</td><td>To keep the app adults-only. We store only “confirmed”, never your birth date</td><td>Legal obligation, contract</td></tr>
<tr><td>Fit-check choices</td><td>To tailor setup. Anything you <em>type</em> in the fit check stays on your phone and is never sent to us</td><td>Contract</td></tr>
<tr><td>Goal categories (up to three)</td><td>To show the time you could reclaim. A goal you type yourself stays on your phone</td><td>Contract</td></tr>
<tr><td>Your limits and reset use</td><td>To enforce the limits you set</td><td>Contract</td></tr>
<tr><td>Daily minutes per chosen app</td><td>For your daily, weekly and monthly summaries, kept with your account so history survives a new phone. Only totals such as “Instagram, 34 min, 30 Nov”</td><td>Contract</td></tr>
<tr><td>Purchases (product, date, store transaction reference)</td><td>To unlock your plan and extra time, and for accounting</td><td>Contract, legal obligation</td></tr>
<tr><td>Product analytics events (e.g. “limit set”, “paywall viewed”, “bedtime lock turned on”), <strong>only if you turn on “Share anonymous usage”</strong></td><td>To improve onboarding and pricing. Tied to a random account ID, never your email. No location (GeoIP is disabled). Off by default; you can turn it off any time in Settings</td><td>Consent</td></tr>
<tr><td>A check-back email, only if you ask for one</td><td>See “Contact about later check-ins” below</td><td>Consent</td></tr>
<tr><td>Waitlist email and language (website), only if you join</td><td>To send one email when ToughLove opens. Stored with the time you agreed and deleted within 30 days of that email. If we send you a confirmation link and you don’t confirm within 7 days, your sign-up is deleted. To stop abuse of the form, a hashed form of your IP address is kept for 24 hours</td><td>Consent</td></tr>
</tbody>
</table>
</div>
<h2>What we never collect</h2>
<ul>
  <li>What you watch, post, read or type in any app</li>
  <li>Browsing history, messages, contacts, photos or precise location</li>
  <li>Advertising identifiers (IDFA / Android Advertising ID). There are no ad SDKs in the app</li>
</ul>
<p>On iPhone, Apple’s Screen Time framework gives ToughLove opaque tokens for the apps you pick. Those tokens never leave your device.</p>
<h2>Who processes data for us</h2>
<ul>
  <li><strong>Supabase</strong>: account, database and authentication, hosted in the EU</li>
  <li><strong>Resend</strong>: sends the waitlist confirmation and launch emails. It may process data in the United States, under the EU–US Data Privacy Framework or standard contractual clauses</li>
  <li><strong>PostHog</strong>: product analytics (only with your consent), EU cloud</li>
  <li><strong>RevenueCat</strong>, <strong>Apple</strong> and <strong>Google</strong>: purchases and subscriptions</li>
  <li><strong>Apple</strong> / <strong>Google</strong>: optional sign-in</li>
</ul>
<p>RevenueCat, Apple and Google may process data in the United States. Those transfers rely on the EU–US Data Privacy Framework or the European Commission’s standard contractual clauses.</p>
<p>Notifications (the heads-up a few minutes before your limit, the reminder two days before a free trial ends, and the optional morning and weekly summaries) are scheduled on your phone. Their content doesn’t pass through our servers.</p>
<h2>Contact about later check-ins</h2>
<p>If the fit check suggests ToughLove isn’t right for you yet, we may offer to check back in a few weeks. We only email you if you tick that box, and you can withdraw at any time.</p>
<h2>Your rights</h2>
<p>You can delete your account at any time in the app (Settings → Delete account), or without the app by following the steps on the <a href="${c.supportDeleteHref}">support page</a>. Deletion removes your account, everything listed above, the data on that phone and, if you shared analytics, your analytics profile. Deleting your account doesn’t cancel a store subscription; do that in your App Store or Google Play settings.</p>
<p>Under the GDPR you can also ask for a copy of your data, have it corrected, object to or restrict its use, and withdraw consent at any time (for analytics: Settings → Share anonymous usage). Email <a href="${c.mailto()}">${c.email}</a>. You also have the right to complain to a data protection authority: in Ireland, the Data Protection Commission (dataprotection.ie), or the authority where you live in the EU.</p>
<h2>Retention</h2>
<p>We keep your data while your account exists and delete it when you delete your account. Purchase records that the law requires for accounting are kept by Apple, Google and RevenueCat under their own policies.</p>
<h2>Age</h2>
<p>ToughLove is only for people aged ${c.age} and over. If you are under ${c.age}, we don’t create an account.</p>
<h2>This website</h2>
<p>This site sets no cookies, loads no third-party scripts or fonts, and runs no analytics. It remembers the language you pick in your browser’s local storage, which never leaves your device. The plan on the home page is worked out in your browser: your answers are never sent. If you join the waitlist, only your email, its language and the time you agreed are stored (with Supabase, in the EU). To be taken off the list, write to <a href="${c.mailto()}">${c.email}</a>.</p>`,
  },
  notFound: {
    title: 'Not found',
    description: 'This page doesn’t exist.',
    h1: 'Nothing to scroll here',
    lede: 'This page doesn’t exist. Maybe that’s for the best.',
    back: 'Back home',
  },
  callback: {
    title: 'Signing in',
    description: 'Returning you to the ToughLove app.',
    opening: 'Opening ToughLove…',
    hint: 'If nothing happens, tap the button below. Open this link on the phone where you asked for it.',
    open: 'Open ToughLove',
    nothingTitle: 'Nothing to open',
    nothingBody: 'This page finishes sign-in from an email link. Ask the app for a new link.',
    testAppTitle: 'Open this link in the test app',
    testAppBody: 'This sign-in link is for Expo Go, and this website isn’t set up to forward test-app links. Sign in again once that’s switched on, or use the installed app.',
  },
  listAnd: (items: string[]) => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`),
};

/** Function values may be redeclared with the same signature; strings stay strings. */
export type Strings = typeof en;
