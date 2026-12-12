# Assumptions and open decisions

These assumptions were made during Milestone 1. Items marked **DECIDE** need
the product owner. Everything else is a default that can be changed in config
or code.

## Decided
- **Blocking is whole-app only** (decided 2026-11-30). At the limit, the
  entire app (Instagram, TikTok, later YouTube) is shielded or blocked. We
  won't block only parts of an app, such as Reels or Shorts, on any platform.
  This keeps iOS and Android behaving the same, since iOS Screen Time can only
  block whole apps anyway.
- **Phone apps only: no browser or desktop coverage** (decided 2026-11-30). We
  won't build browser extensions, desktop apps or website blocking, even though
  instagram.com and tiktok.com in a browser stay open. The web dashboard was
  already out of scope.
- **One warning shortly before the limit** (decided 2026-11-30). A single
  local notification, "5 minutes of Instagram + TikTok left today", sent once
  per limit per day. It is the only notification besides the optional morning
  and weekly summaries. It's on by default, can be turned off in Settings, and
  the timing is remote-configurable (`notifications.limitWarning`). If
  notification permission was refused, there is no warning, and the limit
  still applies. Implementation (M4):
  - iOS: a second `DeviceActivityEvent` threshold at limit − 5 min, posted from
    the DeviceActivityMonitor extension.
  - Android: from the usage poller.
  - Limits of 5 minutes or less get no warning.

- **Bedtime lock** (decided Dec 2026). Off by default; Settings > Evenings,
  22:30–07:00 by default, 15-minute steps (`limits.bedtime` in remote config).
  During bedtime the limited apps stay locked whatever is left of the daily
  limit, with no extra time and no reset, and the window can't be changed
  from inside it. Simulator now; native in M2 (iOS `DeviceActivitySchedule`)
  and M3 (Android blocker). Add it to the Android Accessibility disclosure,
  the Play declaration and its video when it ships.
- **Mindful pause before opening** (decided Dec 2026). On by default, 5 s
  (`limits.mindfulPauseSeconds`, 0 turns it off; users can switch it off in
  Settings). "Not now" is the primary button. Only "opened or not" is
  counted, with analytics consent. Simulator now; on a phone it needs the
  shield/overlay (M2/M3).
- **Trial-ending reminder** (decided Dec 2026). One local notification at
  18:00, 2 days before a free trial converts. Notification permission is
  asked on the paywall, right after starting the trial, with the reminder as
  the reason. Cancelled on lifetime upgrade or Start over. With real billing
  (M7), schedule it from the store's expiry date and cancel it if the user
  cancels.
- **Rating prompt** (decided Dec 2026). The system prompt only
  (`expo-store-review`), requested once ever: subscribed, 7+ days in, time
  reclaimed this week, nothing locked/warned/unlocked and no extra time bought
  today. Never a custom "Do you like us?" screen first.
- **Sharing** (decided Dec 2026). "Share this month" shares one plain-text
  line ("2 h 10 min back from Instagram and TikTok this month, with
  ToughLove."). No image, no referral link, no tracking beyond a consented
  `reclaimed_card_shared` event.
- **Motion** (decided Dec 2026). The lock screen breathes (5 s in, 5 s out),
  numbers roll, chart bars grow once. All static with Reduce Motion. The lock
  screen shows when it unlocks ("in 3 h 12 min"), refreshed each minute; no
  ticking seconds.

- **Any app can be limited** (decided Dec 2026). Instagram and TikTok stay
  the main promise and are ticked by default; people can add others. The
  simulator offers YouTube, Snapchat, X, Facebook, Reddit, Threads and
  Pinterest (`apps` in remote config). On phones: Apple's FamilyActivityPicker
  (any app or category, opaque tokens; Apple draws the names and icons) in M2,
  installed apps with their system icons in M3. Privacy: only apps with
  `shareDetail` (Instagram, TikTok, YouTube) are named on the server and in
  analytics; every other app is summed into one `other` row, so the server
  never learns which app it was. ToughLove never bundles other companies'
  logos: real icons come from the phone itself.

- **Languages** (decided Dec 2026, owner: "Phone + Settings"; "I draft,
  natives check"). English, French, German, Spanish (Spain, "tú"),
  Portuguese (Portugal) and Polish (informal "ty", added Dec 2026). The app follows the phone's language (English when
  it isn't one of these) and Settings > Language and privacy can override it,
  per device. Tone: informal "du"/"tú" in German and Spanish; "vous" in
  French; "você"-free third person in Portuguese. Catalogs live in
  `apps/mobile/src/i18n/`; a test checks that every language has every key
  with the same placeholders. Onboarding copy in remote config is translated
  by key and falls back to the remote English text, so a new question added
  remotely shows in English until it's translated. Drafted by Claude; a
  native speaker reviews each language before the store release
  (docs/owner-todo.md). Store listings per language come later, with
  `marketing-strategist` and `store-compliance-auditor`.

- **"Maybe not yet" is a closed loop** (decided Dec 2026, product review of
  7 Dec). Done is the one suggested action; the check-in email stays an
  unticked opt-in (GDPR: "unsubscribe anytime" alone isn't consent). Done
  leads to a short closing screen that asks nothing more and is shown again
  on reopen. "Continue anyway" stays on both screens as a small quiet link:
  selective, never a dead end, and the way store reviewers get through (the
  review account gets no special path: a reviewer-only bypass would look like
  hiding something from App Review). Sign out and Delete account sit at the
  bottom of both screens, since people who stop here never reach Settings
  (Apple 5.1.1(v), Play). The closing screen offers "Don't email me" while the
  check-in is on. Each platform only names its own built-in tool (Screen Time
  on iOS, Digital Wellbeing on Android). The app doesn't quit
  itself: iOS forbids it, so the loop ends on a finished screen on both
  platforms. Tone stays calm ("Maybe not yet, and that's fine"); the edge
  belongs in marketing, not on the rejection screen. Analytics (opt-in
  only): `not_ready_done`, `not_ready_continued`, `not_ready_check_back`.
- **Email links in Expo Go use the implicit flow** (Dec 2026). Store builds
  keep PKCE. Supabase logs showed the link verified but no code exchange:
  Expo Go opened it in a copy of the app without the saved PKCE key
  ("code verifier missing"). In Expo Go only, the link now carries the session
  in the #fragment (never sent to a server; the website page forwards it and
  clears it from history), and the app checks it with `setSession`.
- **Ideas from the 7 Dec review, not decided:** limits on how often an app
  is opened (Android can count opens; iOS Screen Time only reports time, so
  iOS would rely on the mindful pause); showing what extra time has cost
  this month next to the user's goals (factual, never shaming); real
  penalties or deposits ("money at stake") need a store-compliance check
  first, since iOS charges must go through in-app purchase; a trusted person
  holding the unlock feeds the accountability-partner design; the logo
  reads wrong to at least one tester, so alternatives come before the store
  icon is final.
- **Logo (9 Dec):** "Way out", a ring with an opening and a dot that has
  stepped out through it (`apps/mobile/assets/brand/mark.js`; render the
  assets with `node render.cjs` in that folder). Chosen over a padlock because
  ToughLove promotes freedom, not something being locked. Same mark on the
  website (favicon and header).

- **The website speaks the app's six languages** (decided Dec 2026, owner:
  "get the language switch on the website"). English at `/`, the others at
  `/fr`, `/de`, `/es`, `/pt`, `/pl`, with hreflang links for search engines.
  A language menu in the header keeps you on the same page. First visit to an
  English page: the browser's first language is followed if we have it; a
  choice in the menu is remembered in localStorage (on the device only,
  stated in the privacy policy; no cookie). Explicit language URLs and
  sign-in links are never redirected; the sign-in page follows the phone's
  language. Legal pages are translated too, with a note that the English
  version applies; natives (and ideally a lawyer, for privacy and terms)
  check them before launch. Copy: `apps/web/src/i18n/*.ts`.

## Open decisions (DECIDE)
0. ~~**Bedtime lock.**~~ Decided (Dec 2026, owner: "apply everything"). See
   Decided below.
1. ~~**"90 days" store duration.**~~ Decided (Dec 2026): the plan is called
   **"3 months"** everywhere, matching what the stores bill and show on
   receipts (App Store 2.3 accuracy). The internal id stays `days90`.
2. **90-day price phrasing.** "€9.99/month" for 90 days means one charge of
   **€29.97 every 3 months**. Stores charge per period, so the product is
   priced at €29.97 and shown as "€9.99/mo". Confirm. The same applies to
   annual: €4.99/mo = **€59.88/year**.
3. **Lifetime upgrade for annual subscribers (€49).** Stores can't discount a
   lifetime purchase based on an active subscription. Plan: a separate
   non-consumable, `toughlove_lifetime_upgrade` at €49, shown only to people
   with an active annual plan. **Apps cannot cancel a subscription.** After the
   upgrade, we must ask the user to cancel their annual plan in store settings,
   or they keep being billed. Accept this friction?
4. **Extra-time pricing.** Not specified. Defaults: **+15 min for €0.99** and
   **+30 min for €1.99** (consumables). Is extra time available to trial users
   and lapsed users, or only to subscribers?
5. **Meaning of "reset".** Assumed: one free unlock that clears today's shield
   for the rest of the day, at most once per calendar month (configurable).
   Confirm.
6. **Lapsed subscription behaviour.** When the trial or subscription ends, do
   limits stop being enforced (recommended for App Review) or keep running?
7. **"Check back later" contact.** GDPR needs explicit consent. Not-ready users
   get an unticked opt-in, stored as `profiles.contact_consent`. Who sends the
   check-in email, and with which tool? (Out of scope for the MVP code.)
8. **Domain and brand.** Placeholders: `toughlove.app`, bundle ID
   `app.toughlove.mobile`, `support@toughlove.app`. Please provide the real ones.
9. **Supabase free tier pauses** a project after about 7 days without activity.
   That's fine for development, but move to Pro (about $25/month) before public
   launch. Is that budget OK?
10. **Data region.** EU (Frankfurt) is assumed for Supabase and PostHog
    (`eu.i.posthog.com`), since prices are in EUR.

## Assumptions
- **Milestones 4–6 come before 2–3** (owner's call, Dec 2026): limits,
  the lock screen, extra time, onboarding, goals, paywall UI and cards run
  on a simulator so they can be tried in Expo Go before Apple approves the
  Family Controls entitlement.
- **Raising a limit applies from tomorrow; lowering it applies now.**
  Otherwise editing the limit would be a free way around today's lock.
- **"Time reclaimed" counts completed days only.** Today is still running,
  so the Today card shows a usual day for reference instead of a saving.
- **The baseline** is the average day in the week before the first limit.
  iOS can't read usage from before ToughLove was installed, so until there
  is history the config fallback (`baseline.fallbackDailyMinutes`) is used.
- **Onboarding order:** fit check → permission → limits → goals → paywall.
  Limits come before goals so the goals screen can show the weekly time
  the chosen limit would free up. Not-ready users can still continue.
- **The paywall is required** to finish onboarding (7-day free trial).
- **Extra time is capped at 2 purchases a day** (`pricing.maxExtraTimePurchasesPerDay`,
  remote-configurable, and 0 turns extra time off). From the second purchase there
  is a 5-second pause that shows the user's goals. This came from the
  Dec 2026 audit, where 3 purchases took about 35 seconds.
- **Paywall prices lead with the amount billed** ("3 months · €29.97"), with
  the monthly equivalent as secondary text (App Store guideline 3.1.2).
  Terms and Privacy links sit under the purchase button.
- **Store reviewers sign in with a password.** They can't open our sign-in
  emails, so addresses in `auth.reviewEmails` get a password field instead.
- **Notification permission is asked right after the first limit is set.**
  The limits screen says why first. Refusing is fine: there's no warning, and
  the limit still applies. Settings shows a quiet "Open phone settings" link
  if the heads-up is on but notifications are off. The simulator sends the
  warning as a real local notification. On a real phone, M2/M3 send it from
  the native side.
- **The lock screen suggests one thing to do instead.** It picks from the
  user's goals, rotating daily (`onboarding.goals.categories[].suggestion`,
  remote-configurable), and also gives one soft haptic tap.
- **Settings shows the plan, its renewal date and a "Manage or cancel
  subscription" link** to the App Store or Google Play page. Apps can't
  cancel store subscriptions themselves.
- **One progress bar across all of onboarding** (questions, then permission,
  limits, goals and paywall). The optional free-text question shows "Skip".
- **Typed text stays on the phone** (owner, Dec 2026). Free-text answers and
  the "other" goal are never synced; earlier synced answers are deleted on the
  next sync.
- **Analytics are opt-in** (owner, Dec 2026, GDPR). There's one switch on the
  onboarding welcome screen and one in Settings, both off by default. Nothing
  is sent about people who fail the age gate.
- **Security hardening after the Dec 2026 audit:**
  - email confirmation is on, so nobody can pre-claim someone else's email
    with a password;
  - sign-in links open only `toughlove://` (Expo Go links are for testing,
    behind a website flag);
  - the session is kept in secure storage;
  - error text from links is never displayed.
- **Extra time is only sold if it fits before midnight.**
- **The age picker starts at the current year**, so nobody passes by default.
- **No production builds while the simulator ships.** `app.config.ts` throws
  for `EAS_BUILD_PROFILE=production` until M2/M3 and M7 land.
- **Native modules are built with the Expo Modules API** (Swift/Kotlin). This
  is still custom Swift and Kotlin bridged into React Native, but with less
  boilerplate than raw TurboModules, and it works with prebuild. iOS app
  extensions are generated in prebuild by a config plugin
  (`@bacons/apple-targets`), so `ios/` is never committed.
- **Email sign-in uses a link (for now).** Supabase's free plan won't let you
  edit email templates without custom SMTP, so the default email only has a
  link. The app uses the PKCE flow: the link opens the website's
  `/auth/callback` page, which forwards `?code=…` to
  `toughlove://auth/callback` (or the Expo Go address), and the app exchanges
  the code. The link must be opened on the same phone. **Before launch:** set
  up custom SMTP (e.g. Resend with our domain), apply
  `supabase/templates/magic_link.html`, and bring back the code field
  (`verifyEmailCode` is kept for that).
- **The age gate comes before account creation.** It asks for month and year,
  using wheel pickers rather than typed input. Only pass/fail is stored (on the
  device, then copied to `profiles.age_verified`, stamped by the server). It is
  a self-declaration, not ID verification. A failed result sticks on that
  install.
- **Remote config = overrides deep-merged over bundled defaults.** Arrays
  replace wholesale. An override that fails validation is ignored, so a bad
  edit can't break the app. The PostHog string flag `config-variant` chooses
  which `app_config` row applies, which gives A/B tests of onboarding length
  and wording.
- **Store-localised prices always win** over config prices. Apple requires the
  real localised price on the paywall. Config prices are only fallbacks and
  marketing copy.
- **`public.users`** mirrors `auth.users` (filled by a trigger), because custom
  columns can't be added to `auth.users`.
- **Free-text answers** are stored verbatim and never sent to analytics or any
  AI.
- **Account deletion** is built in M1, since App Store guideline 5.1.1(v)
  requires it.
- **Android blocking is strong friction, not a guarantee.** Users can always
  turn the Accessibility service off. The iOS ManagedSettings shield is
  stronger, but Screen Time access can also be revoked in Settings.
- **iOS usage is accurate to about 5 minutes.** See
  `apple-family-controls-entitlement.md`.
- **The iOS shield's "buy extra time" takes two taps:** shield button →
  notification → in-app purchase sheet. A ShieldAction extension can't open the
  app.

- **Syncing iOS per-app minutes** (store-compliance review, Dec 2026, medium
  confidence). Allowed if the minutes come from our own `DeviceActivityMonitor`
  thresholds (not `DeviceActivityReport`, whose data can't leave its
  sandbox), are visible only to the user's account, are never used for
  analytics, ads or profiling, and are declared in the privacy label as
  approximate (5-minute steps). Safer fallback if Apple pushes back: sync
  daily totals only, or make syncing opt-in.

## Pre-launch plan and waitlist on the website (9 Dec)
- **Decision:** the bottom of the home page has a three-question plan (apps, minutes a day, goals) that shows the time won back each week, next to a waitlist form. The app keeps its own onboarding: permissions, app picking and the paywall must happen in the app.
- **Launch line:** "Opens 15 February 2027". The day count ("Opens in 12 days") turns on only when both stores have that release date set (`apps/web/src/lib/launch.ts`, `storeDateSet`). Never a countdown to the second: it adds pressure, which the product is meant to remove, and breaks trust if review runs late.
- **Privacy:** answers stay in the browser. The waitlist stores only the email, its language and the consent time, through `join_waitlist()` (table unreadable through the API). Deleted within 30 days of the launch email. Explicit consent box; double opt-in comes with the email service.
- **Double opt-in (10 Dec):** sign-ups go through the `waitlist` edge function, which emails a confirmation link through Resend. Only confirmed addresses get the launch email; unconfirmed ones are deleted after 7 days. The `/waitlist` page confirms or removes only on a tap, so mail scanners can't confirm anyone. The database functions are service-role only.
- **Waitlist abuse limits (10 Dec):** at most 5 attempts an hour per (hashed) IP, 3 confirmation emails per address ever, one per 10 minutes, 300 new sign-ups an hour site-wide. The reply goes out before the email is sent, so response time reveals nothing. Every link sent stays valid for "remove". The launch email itself will need RFC 8058 one-click unsubscribe.
- **No sending domain yet (11 Dec):** until `WAITLIST_FROM` (a sender on a domain verified in Resend) is set, the edge function adds sign-ups directly through `waitlist_add()` with the same consent and abuse limits, and the page says "You're on the list". Setting the secret switches double opt-in on with no redeploy. Before the launch email, a domain is required anyway, and addresses added without confirmation are asked to confirm first; only confirmed ones get the launch email.
