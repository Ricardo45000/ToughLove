# ToughLove

A deliberately simple screen-time app for adults (18+) who want to spend less
time in Instagram and TikTok, or any other apps they choose. Users
set a daily limit and get locked out when they reach it. Extra time costs a
small payment.

> **Status: Milestone 1 of 8.** This milestone adds the repo, the Expo app
> shell, the Supabase schema with RLS, auth (email code, Apple and Google), the
> 18+ gate, and the remote config and flags layer. The Screen Time native
> modules come in M2 and M3. Until then the app uses a mock `ScreenTime`
> implementation.

## Repo layout

```
apps/mobile/          Expo (SDK 58) + Expo Router + TypeScript
  src/app/            routes (age gate → sign-in → app, via Stack.Protected guards)
  src/config/         config schema (zod), bundled defaults, remote merge, provider
  src/auth/           auth state, sign-in methods, age gate
  src/screentime/     platform-agnostic ScreenTime interface (+ mock until M2/M3)
  src/lib/            supabase client, env, analytics (PostHog), storage
  src/ui/             quiet UI primitives (Button, Dialog, WheelPicker, …)
supabase/
  migrations/         schema + RLS
  functions/          Edge Functions (delete-account; RevenueCat webhook in M7)
  tests/              RLS assertions, run against plain Postgres in CI
apps/web/             Astro static site: landing page, privacy, terms, support
docs/                 decisions, Apple entitlement request, Android permissions, UX
.github/workflows/    CI: typecheck, lint, unit tests, Metro bundle, DB tests
```

## Prerequisites

- Node 22+, npm 10+
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`npx supabase`) and Docker, for the local stack
- For device builds: an [Expo account](https://expo.dev) plus `npx eas-cli@latest`.
  You don't need a local Xcode or Android Studio when you use EAS.
- Apple Developer Program and Google Play Console accounts (see costs below)

## Setup

### 1. Install

```bash
cd apps/mobile && npm install
```

### 2. Supabase

Local:

```bash
npx supabase start
```

`supabase start` applies `supabase/migrations` and `supabase/seed.sql` and
prints the local API URL and anon key.

Hosted (free tier; choose the EU Frankfurt region):

```bash
npx supabase link --project-ref YOUR_REF
```

```bash
npx supabase db push
```

```bash
npx supabase functions deploy delete-account
```

Then run `supabase/seed.sql` once in the SQL editor.

In the dashboard, set up the following:

- **Auth → URL Configuration:**
  - **Site URL:** `https://<your site>/auth/callback` (today
    `https://toughlove.ric4rdo-da-silva.workers.dev/auth/callback`). The
    default, `http://localhost:3000`, is where links go when nothing else
    matches.
  - **Redirect URLs:** add `https://<your site>/**`, `toughlove://**` and
    `exp://**`. Email links open the site's `/auth/callback` page, which
    forwards the user into the app (dev build or Expo Go).
- **Auth → Email:** leave the default templates. Their sign-in link works:
  open it on the phone and the app finishes sign-in. To send a 6-digit code
  instead (`supabase/templates/magic_link.html`), Supabase requires
  custom SMTP first. Plan that before launch, since the built-in sender also
  allows only a few emails per hour.
- **Auth → Providers → Apple:** add your bundle ID (`app.toughlove.mobile`) as
  an authorized client ID. Native sign-in needs no secret.
- **Auth → Providers → Google:** add the **web** client ID and secret, and
  enable "Skip nonce check" for iOS native sign-in.

### 3. Environment

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. PostHog
and Google are optional, and their features switch off when the keys are empty.
Edge Function secrets go in `supabase/functions/.env` (template:
`supabase/functions/.env.example`). **Never commit `.env` files.** They are
already in `.gitignore`.

### 4. Run

The app uses native modules (Apple and Google sign-in, and Screen Time from
M2), so it needs a **development build**. Expo Go won't work.

Build the dev client once per native change:

```bash
cd apps/mobile && npx eas-cli@latest build --profile development --platform ios
```

```bash
cd apps/mobile && npx eas-cli@latest build --profile development --platform android
```

Then start Metro:

```bash
cd apps/mobile && npm start
```

To build locally instead, run `npm run ios` or `npm run android` (needs Xcode
or Android Studio).

### 5. Checks

```bash
npm run check
```

That runs typecheck, lint and unit tests.

```bash
DATABASE_URL="$YOUR_ADMIN_POSTGRES_URL" npm run test:db
```

That runs the migrations and RLS assertions against any Postgres. Use the DB
URL printed by `npx supabase status` for the local stack. Keep credentials in
your shell environment, not in files.

## Updates without reinstalling (EAS Update)

Builds from `eas build` listen on a channel named after their profile
(`preview` for the Android APK we share internally). To ship a JS or design
change to everyone on that build, from `apps/mobile`:

```bash
eas update --channel preview --environment preview --message "What changed"
```

The phone downloads it in the background on launch and runs it from the next
launch (close the app fully and reopen). Changes to native code (a new native
library, permissions, icon, splash, `app.config.ts` plugins) change the
runtime fingerprint: those need a new `eas build`, and old builds simply don't
receive the update.

## Website

`apps/web` is a static Astro site: the landing page (with interactive,
HTML-rendered app screens), plus the privacy, terms and support pages the
stores require. It loads no cookies, third-party scripts or web fonts. Plans,
prices, legal links and fit-check copy are imported from the app's config
(`apps/mobile/src/config/defaults.ts`), so the site and app can't disagree.

```bash
cd apps/web && npm install && npm run dev
```

```bash
cd apps/web && npm run build
```

`npm run build` writes the site to `apps/web/dist`.

**Deploy on Cloudflare (free).** Workers Builds (`npx wrangler deploy`) reads `apps/web/wrangler.jsonc` and serves `dist` as static assets. Pages works too, with the same settings below.

**Settings:**
- Connect the GitHub repo and set the root directory to `apps/web`.
- Build command: `cd ../mobile && npm ci && cd ../web && npm ci && npm run build`. The mobile install is needed because the site imports the app's config, and compiling that file uses the mobile app's `tsconfig.json`, which extends Expo's.
- Output directory: `dist`.
- Set `SITE_URL` to the real domain.
- `public/_headers` sets a strict Content-Security-Policy and other security headers.

## Configuration without a rebuild

Prices, plan names, onboarding questions and flow length, limit defaults and
step size, the reset policy, notification times and legal URLs all live in
`apps/mobile/src/config/defaults.ts`. They can be **overridden remotely** in
the `app_config` table:

```sql
update app_config
set overrides = '{"limits":{"defaultDailyLimitMinutes":20},"onboarding":{"questionOrder":["prior_attempts","pay_to_pause","lockout_feel"]}}'
where variant = 'default' and schema_version = 1;
```

- Overrides are deep-merged over the defaults. Arrays replace wholesale.
- A merged config that fails validation is ignored, and the app keeps its
  defaults.
- The PostHog string flag **`config-variant`** picks which row a user gets,
  which allows A/B testing of onboarding wording and length.
- The app starts on cached config immediately and refreshes in the background.

## Apple entitlement (blocking)

Distribution builds need Apple's **Family Controls** entitlement, approved
separately for the app and each extension. Request it in week 1. The full
steps and a ready-to-paste request are in
[`docs/apple-family-controls-entitlement.md`](docs/apple-family-controls-entitlement.md).

## Store review account

Reviewers can't open our sign-in emails, so they get a password sign-in:

1. In Supabase, go to **Authentication → Users → Add user**. Enter a
   dedicated address (e.g. `review@<your domain>`) and a strong password, and
   tick **Auto confirm user**.
2. Add the address, **not the password**, to `auth.reviewEmails` in the
   `app_config` row. The app reads it without a rebuild.
3. Put the address and password in App Store Connect (App Review
   Information → Sign-in required) and in Play Console (App access). Nowhere
   else.

When the sign-in screen sees that address, it shows a password field instead
of sending a link.

## Android permissions

Android needs Usage Access (`PACKAGE_USAGE_STATS`) and an Accessibility Service
for blocking. Google Play requires a prominent disclosure for both. See
[`docs/android-permissions.md`](docs/android-permissions.md).

## Cost breakdown

Prices are approximate as of late 2026 and subject to change. Check each
vendor.

| Item | Cost | Notes |
|---|---|---|
| Apple Developer Program | **$99 / year** | Required |
| Google Play Console | **$25 one-time** | Required |
| Supabase | $0 (Free) | Free projects pause after about 1 week idle. Budget **about $25/month (Pro)** from launch |
| RevenueCat | $0 until about $2.5k monthly tracked revenue | Then a % of revenue |
| PostHog Cloud | $0 up to about 1M events/month | EU host |
| EAS Build | $0 (Free plan, limited monthly builds, slower queue) | Paid plan only if the build queue becomes a bottleneck |
| GitHub Actions | $0 for public repos, or included minutes for private | |
| Cloudflare Pages / Vercel | $0 | Website (M8) |
| Domain | about $10–20 / year | Optional, but needed for privacy-policy URLs |
| Store commission | 15% (small-business programs) | On subscriptions and extra-time purchases |

**Minimum to launch: $124 in year one** (+ domain). Add about $25/month for
Supabase Pro once real users depend on it.

## Privacy

- We collect only the minimum: email, the age-gate pass result, onboarding
  choices, goal categories, limits, daily minute totals for the chosen apps,
  and purchase records. **Typed text (free-text answers, the "other" goal)
  never leaves the phone.**
- Analytics are **opt-in** ("Share anonymous usage" in onboarding and
  Settings). PostHog starts opted out and sends nothing until then.
- The session is stored in the Keychain / Keystore (`secureSessionStorage.ts`),
  not plain storage.
- Account deletion removes the account and all rows, this phone's local
  data, the PostHog person (when `POSTHOG_*` function secrets are set) and
  revokes Sign in with Apple (when `APPLE_*` secrets are set). See
  `supabase/functions/.env.example`.
- There are no ad SDKs and no ad identifiers. PostHog runs with GeoIP turned
  off, with person profiles only for identified users, and identifies users by
  their opaque user ID only (never email).
- Every table has RLS. Entitlements and purchases can only be written by the
  server.

## Milestones

1. ✅ Repo, Expo shell, Supabase, auth, config/flags
2. iOS Screen Time module (FamilyControls, DeviceActivity, ManagedSettings, shield extensions) + test screen
3. Android module (UsageStatsManager + AccessibilityService) + test screen
4. ✅ Limits, enforcement, "buy extra time" shield flow (on the simulator)
5. ✅ Onboarding decision tree + goals
6. ✅ Screen-time cards + weekly comparison
7. RevenueCat paywall, trial, plans, restore, extra-time consumable (the paywall UI exists; purchases are simulated)
8. Notifications, website, EAS production config, store checklist

Milestones 4–6 were built before 2–3, on the product owner's request, so
the whole experience can be tried in Expo Go now. They run against the
**simulator** (`src/screentime/mock.ts` + `src/experience/simulator.ts`):
usage, the lock screen and purchases are simulated, and the Today screen
shows simulator controls ("+5 min", "Jump to tomorrow"). M2/M3 replace the
simulator with the native modules behind the same `ScreenTime` interface,
and M7 replaces simulated purchases with RevenueCat; the screens stay.

**Production builds are blocked** (`app.config.ts` throws for
`EAS_BUILD_PROFILE=production`) until the simulator is gone. Remove the
guard in the milestone that lands the last of M2, M3 and M7.

**Trying it without an account (development only):** the sign-in screen
has "Look around without an account (dev)". It keeps everything on the
device and sends nothing to Supabase. It doesn't exist in release builds.

See [`docs/decisions.md`](docs/decisions.md) for assumptions and open
decisions, and [`docs/ux-principles.md`](docs/ux-principles.md) for interaction
rules.
Tasks only the owner can do (company, store accounts, Supabase settings,
secrets) are in [`docs/owner-todo.md`](docs/owner-todo.md).
