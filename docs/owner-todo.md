# Owner to-do list

Things only you (and your business partner) can do: accounts, money, legal,
and decisions. Tick them off here; the code side is tracked in README.md
milestones. Never paste passwords or API keys into chat: put them in the
place each item names.

Rough order: the company comes first, because both stores want the legal
entity's name on the developer account.

## 0. Automatic test updates (5 minutes, do first)
Every push to GitHub then publishes the app by itself
(`.github/workflows/eas-update.yml`). Nobody runs a command.
- [ ] expo.dev > Account settings > **Access tokens** > create one called
      "GitHub". Copy it.
- [ ] GitHub > the ToughLove repository > Settings > Secrets and variables >
      Actions > **New repository secret**: name `EXPO_TOKEN`, paste the token.
      Don't paste it anywhere else, including chat.
- [ ] expo.dev > the toughlove project > **Environment variables**, environment
      **preview**: add `EXPO_PUBLIC_SUPABASE_URL` and
      `EXPO_PUBLIC_SUPABASE_ANON_KEY` (the values from your `.env`). Without
      them the published app can't sign in. Only public values here: never
      the Supabase `service_role` key, and never a secret under an
      `EXPO_PUBLIC_` name (those end up inside the app).
- [ ] Tell me when it's done: I'll push, check that the first update arrives,
      and send you the link to open.
- [ ] Each phone (you, your partner): install **Expo Go**, open this page on a
      computer and scan the QR code once (iPhone: Camera app; Android: the
      "Scan QR code" button inside Expo Go):
      https://qr.expo.dev/eas-update?slug=exp&projectId=bef1dcbb-3539-466f-bb31-557725db1ce6&runtimeVersion=exposdk:58.0.0&channel=expo-go
      After that, open ToughLove from Expo Go's "Recently opened" list; it
      loads the newest version (a new version can need one close and reopen).

### When you're ready (not now)
- [ ] **Android app with its own icon** instead of Expo Go: run
      `eas build --profile preview --platform android` once and install the
      APK (you and your partner). It then updates itself from the same
      workflow. Needed for the real lock (M3).
- [ ] **iPhone app** instead of Expo Go: needs the Apple Developer account
      (section 2), then a TestFlight build. Needed for the real lock (M2).

## 0b. Website waitlist (before sharing the site)
- [x] Supabase: first waitlist SQL applied (9 Dec).
- [x] Supabase secrets `RESEND_API_KEY` and `SITE_URL` set; Cloudflare
      variables set (Dec).
- [x] Waitlist SQL and edge function live, in no-domain mode: sign-ups are
      added directly, no confirmation email (11 Dec).
- [ ] Test a sign-up on the live site: it should say "You're on the list".
      Then tell Claude, who applies `20261212000000_waitlist_drop_v1.sql`.
- [ ] Launch email without a domain (fine under ~300 sign-ups): make a
      separate Gmail for ToughLove, export the `waitlist` table as CSV from
      Supabase (Table editor), and send from that Gmail with every address in
      **Bcc**, never To or Cc. Say in it why they're getting it and that a
      reply with "remove" deletes them. Then ask Claude to mark the rows as
      notified so they're deleted 30 days later.
- [ ] Later, optional: buy a domain (Cloudflare Registrar), verify it in
      Resend and add the secret `WAITLIST_FROM` to switch on confirmation
      emails.
- [ ] Resend > Settings: set a usage/spend alert.
- [ ] Launch email via Resend, if a domain is set up by then: send only to confirmed rows, with one-click
      unsubscribe (RFC 8058), and set `notified_at` on each row sent. Rows are
      deleted 30 days later automatically.
- [ ] When both stores have 15 February set as the release date, ask Claude to
      switch the site to the day count.
- [ ] Optional, if spam sign-ups appear: Cloudflare Turnstile on the form.

## 1. Company and legal (now)
- [ ] Register the Irish LTD with the CRO (with your partner as director or
      shareholder). Note the legal name, the registered address and the
      company number.
- [ ] Get a **D-U-N-S number** for the company (free from Dun & Bradstreet;
      Apple needs it for an organisation account; it can take 1–2 weeks).
- [ ] Open a business bank account (store payouts go to the company).
- [ ] Register for Irish tax (Revenue: Corporation Tax; VAT later if needed;
      the stores handle VAT on sales to EU consumers).
- [ ] Buy the **domain** (e.g. toughlove.app if free) and tell me, so I can
      update `legal.*Url`, the website and decision #8.
- [ ] A real **support email** on that domain (replaces the placeholder
      `support@toughlove.app`).
- [ ] Send me the company legal name and address for the privacy policy,
      terms and support pages (needed by GDPR and the EU DSA).

## 2. Store accounts
- [ ] **Apple Developer Program**, organisation account, $99/year, using the
      D-U-N-S number.
- [x] **Google Play Console** account "Anesthr" created; Android device
      verification done (11 Dec).
- [ ] Play Console: clear any remaining item under "finish setting up your
      developer account" (identity, contact details). Check whether the
      account is **personal or organisation**: personal accounts need the
      closed test below, organisation accounts don't.
- [ ] Both stores: the **EU Digital Services Act trader declaration** (you
      are a trader: company name, address, email, phone are shown publicly).
- [ ] Apple: sign the Paid Apps agreement, add bank and tax details.
- [ ] Google: set up the payments profile.
- [ ] Apple: request the **Family Controls (Distribution) entitlement** for
      the app and the 3 extensions, using
      `docs/apple-family-controls-entitlement.md`. This can take weeks:
      ask as soon as the account exists.
- [ ] Google Play new personal/organisation rules: you may need a closed test
      with **12+ testers for 14 days** before production. Start collecting
      testers (friends, family) now.

## 3. Supabase (before inviting real users)
- [ ] Dashboard > Authentication > **Confirm email: on** (matches
      `supabase/config.toml`).
- [ ] Authentication > URL configuration: the app always sends the email
      link through the website, so the only Redirect URL needed is the
      website's `/auth/callback`. **Remove `exp://**`, the specific `exp://…`
      entry and `toughlove://**`** (worth doing now: with `exp://**` allowed,
      anyone can ask for a sign-in link that delivers a tester's session to
      their own Expo Go project). Then sign in once in Expo Go to check it
      still works.
- [ ] Deploy the `delete-account` function and set its secrets (Dashboard >
      Edge Functions > Secrets, never in the repo): `APPLE_TEAM_ID`,
      `APPLE_KEY_ID`, `APPLE_CLIENT_ID`, `APPLE_PRIVATE_KEY`,
      `POSTHOG_PERSONAL_API_KEY`, `POSTHOG_PROJECT_ID` (see
      `supabase/functions/.env.example`).
- [ ] **Custom SMTP** for sign-in emails (e.g. Resend with your domain); the
      built-in sender is rate-limited and lands in spam.
- [ ] Create the **App Review account** (email + password) and add its email
      to `auth.reviewEmails` in remote config. Give the password to Apple
      and Google in the review notes only.
- [ ] Apply the new database migration
      `supabase/migrations/20261207000000_contact_consent.sql` (server-stamped
      consent time, clamped check-in date) to the live project: `supabase db
      push`, or tell me and I'll apply it through the Supabase connector.
- [ ] Before anyone can tick "Check back with me": the **check-in email**
      sender (e.g. a scheduled Supabase function or your email tool) only
      writes to people with `contact_consent = true` whose `check_back_at` has
      passed, sends **one** email, and includes an unsubscribe link that sets
      `contact_consent` to false. I can build the function once SMTP is set
      up; tell me.
- [ ] Privacy policy on the website: mention the optional check-in email
      (what, when, how to unsubscribe) and the onboarding answers. I can
      draft the text; tell me.
- [ ] Free tier pauses after ~7 idle days: upgrade to Pro ($25/month) before
      launch (decision #9).

## 4. Analytics and monitoring
- [ ] PostHog: create an **EU** project, sign the DPA, and put the key in EAS
      env vars (`EXPO_PUBLIC_POSTHOG_KEY`, `EXPO_PUBLIC_POSTHOG_HOST`).
- [ ] Optional: a Sentry account for crash reports (tell me and I'll wire it
      in, with consent like analytics).

## 5. Builds
- [ ] EAS: set the env vars for the production environment too
      (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, PostHog).
      Dashboard > Project > Environment variables.
- [ ] Cloudflare (website): `PUBLIC_ALLOW_EXPO_LINKS=true` only while testing
      in Expo Go; **remove it before launch**.

## 6. Store listing
- [ ] Read `docs/store-listing.md` and pick the options (name A is
      recommended). Copy is reviewed but **not submittable** until the real
      lock and purchases are built.
- [ ] Screenshots and the 25 s preview video, on a real phone, once M2/M3 are
      in (see the storyboard in the listing file).
- [ ] App Store Connect and Play Console: age rating 18+, review notes,
      privacy label and Data safety form, Play declarations (see
      "Submission checklist" at the end of `docs/store-listing.md`; the review
      notes text is there ready to paste, also into Play > App access).
- [ ] Create the products in both stores with the same IDs as
      `src/config/defaults.ts` (3 months €29.97, 1 year €59.88, lifetime €99,
      extra time €0.99 / €1.99), then RevenueCat (M7).

- [ ] **Translations review** before release: a native speaker reads each
      language in the app (Settings > Language and privacy switches it
      instantly) and sends corrections. French, German, Spanish (Spain),
      Portuguese (Portugal), Polish. Files: `apps/mobile/src/i18n/fr.ts`, `de.ts`,
      `es.ts`, `pt.ts`, `pl.ts` (only the text in quotes changes; keep `{words}`
      like `{time}` as they are; `docs/translation-guide.md` explains the
      deliberate choices). Want Brazilian Portuguese too? Tell me.
- [ ] **Website translations review**, same reviewers: the site has a
      language menu (top right). Copy is in `apps/web/src/i18n/*.ts`. The
      privacy policy and terms are translated too (each says the English
      version applies); have a lawyer glance at those before launch.

## 7. Decisions waiting for you (docs/decisions.md)
- [ ] #2 price phrasing (€29.97 every 3 months shown as €9.99/month).
- [ ] #3 lifetime upgrade for annual subscribers.
- [ ] #4 extra time for trial and lapsed users?
- [ ] #5 meaning of "reset".
- [ ] #6 what happens when a subscription lapses.
- [ ] #7 who sends the "check back later" email.
- [ ] #10 data region (EU, Frankfurt assumed).

## Later (needs native work first, tracked in README milestones)
- Real lock, heads-up, bedtime lock and mindful pause on phones (M2 iOS,
  M3 Android). Everything is in the simulator today.
- Home-screen widget ("1 h 12 min left").
- Show last week's real Screen Time during onboarding.
- Accountability partner (needs a privacy decision first).
- End-to-end tests on real devices.
