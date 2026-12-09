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
0. **Bedtime lock** (owner to review). Lock the limited apps overnight (e.g.
   22:30–07:00) regardless of the daily limit, tied to the Sleep goal. This is
   cheap on both platforms: iOS `DeviceActivitySchedule` and the Android
   blocker. Not in the MVP unless approved.
1. **"90 days" store duration.** Neither store offers a 90-day subscription.
   The closest is **3 months** (about 89–92 days). We label it "90 days" in the
   app as asked, but store listings and receipts will say 3 months. Is that
   acceptable?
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

## Pre-launch plan and waitlist on the website (9 Dec)
- **Decision:** the bottom of the home page has a three-question plan (apps, minutes a day, goals) that shows the time won back each week, next to a waitlist form. The app keeps its own onboarding: permissions, app picking and the paywall must happen in the app.
- **Launch line:** "Opens 15 February 2027". The day count ("Opens in 12 days") turns on only when both stores have that release date set (`apps/web/src/lib/launch.ts`, `storeDateSet`). Never a countdown to the second: it adds pressure, which the product is meant to remove, and breaks trust if review runs late.
- **Privacy:** answers stay in the browser. The waitlist stores only the email, its language and the consent time, through `join_waitlist()` (table unreadable through the API). Deleted within 30 days of the launch email. Explicit consent box; double opt-in comes with the email service.
- **Double opt-in (10 Dec):** sign-ups go through the `waitlist` edge function, which emails a confirmation link through Resend. Only confirmed addresses get the launch email; unconfirmed ones are deleted after 7 days. The `/waitlist` page confirms or removes only on a tap, so mail scanners can't confirm anyone. The database functions are service-role only.
- **Waitlist abuse limits (10 Dec):** at most 5 attempts an hour per (hashed) IP, 3 confirmation emails per address ever, one per 10 minutes, 300 new sign-ups an hour site-wide. The reply goes out before the email is sent, so response time reveals nothing. Every link sent stays valid for "remove". The launch email itself will need RFC 8058 one-click unsubscribe.
- **No sending domain yet (11 Dec):** until `WAITLIST_FROM` (a sender on a domain verified in Resend) is set, the edge function adds sign-ups directly through `waitlist_add()` with the same consent and abuse limits, and the page says "You're on the list". Setting the secret switches double opt-in on with no redeploy. Before the launch email, a domain is required anyway, and addresses added without confirmation are asked to confirm first; only confirmed ones get the launch email.
