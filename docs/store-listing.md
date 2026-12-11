# Store listing draft: App Store and Google Play (English, EU first)

> **Compliance review (store-compliance-auditor, Dec 2026): Conditional on both
> stores.** Copy fixes F3–F8 are applied below. Still blocking: don't submit
> until M2/M3/M7 ship what the description and screenshots show (F2), and use
> legal URLs that are live on submission day in the paywall, EULA and Privacy
> fields (F1; switch to the custom domain once it exists). When the bedtime
> lock ships, add it to the Android Accessibility disclosure, declaration and
> video (F9).

Status: **draft for launch**. Real blocking (M2/M3) and real purchases (M7) aren't built yet. Every claim that relies on unbuilt work is listed in [Claims and dependencies](#claims-and-dependencies). Re-run `store-compliance-auditor` after any copy change.

Character counts are by hand. Paste each field into the console to confirm before submitting.

Sources for facts: `apps/mobile/src/config/defaults.ts` (prices, limits, reset, trial, goals), `docs/decisions.md`, README "Privacy", the paywall (`onboarding/paywall.tsx`) and the lock screen (`blocked.tsx`).

---

## 1. Name and subtitle (Apple 30 + 30; Play title 30)

| # | Name | Chars | Subtitle | Chars |
|---|---|---|---|---|
| **A (recommended)** | `ToughLove: Social Media Limits` | 30 | `A daily limit with a hard lock` | 30 |
| B (don't use) | `ToughLove: Screen Time Limits` | 29 | `Hit your limit. It stays shut.` | 30 |
| C | `ToughLove` | 9 | `Scroll less. Mean it.` | 21 |

**Why A:** "social media" plus "limits" is the phrase people actually search for, and it says what the app does without naming Instagram or TikTok in the title. B borrows "Screen Time", which is Apple's own feature name. In a title that reads as though Apple were involved, and the auditor may object. C has the most voice and the least reach. Keep it in mind for later, once the brand has search volume of its own.
Play title: use A as well (30).

## 2. Apple keywords (100)

```
screen,time,scrolling,doomscroll,blocker,focus,detox,phone,usage,timer,habit,control,unplug,offline
```
**99 chars.** No spaces, no plurals of words already used, and no repeats of words from name A or subtitle A (Apple already indexes those). No competitor names and no "Instagram"/"TikTok". I left out "addiction" so nothing reads as a medical claim.

## 3. Promotional text (Apple, 170)

| # | Text | Chars |
|---|---|---|
| **1 (recommended)** | Set one daily limit for Instagram and TikTok. When it's used up, both lock until midnight. More time costs a little, on purpose. Your written answers stay private. | 161 (recount in console) |
| 2 | A daily limit that holds. At the limit the apps lock until midnight; one free reset a month, and extra time costs a little. That pause is the point. | 148 |

**Why 1:** it describes the mechanism and states a privacy fact that is true today. Neither option mentions the trial or a price. Promo text can't carry the full billing terms, so naming the trial there would put trial terms ahead of the billed amount.

## 4. Descriptions

### Play short description (80)

| # | Text | Chars |
|---|---|---|
| **1 (recommended)** | A daily limit for social apps, with a lock that holds until midnight. | 69 |
| 2 | Daily limits for Instagram and TikTok, with a lock that holds until midnight. | 77 |

**Why 1:** Play reviews other brands' names in the short description more strictly. The long description names both apps factually, and Play indexes it.

### Apple description (also the base for Play's long description)

```
ToughLove helps you spend less time on Instagram and TikTok. You pick a daily limit. When it's used up, the apps lock until midnight. If you really need more, you can buy 15 or 30 minutes. It costs a little, on purpose. That pause is the point.

It's strict, and it isn't for everyone. A short fit check at the start tells us both whether it suits you. If it doesn't, we'll point you to gentler, free options.

HOW IT WORKS
• Set a daily limit, from 5 minutes to 4 hours.
• Get one heads-up, 5 minutes before the limit. No nagging.
• At the limit, the apps lock until midnight.
• Need more? Buy 15 or 30 extra minutes, at most twice a day. "Not now" is always the bigger button.
• One free reset a month, for the day that genuinely needs it.
• Raising your limit starts tomorrow. Lowering it starts now. No bargaining with yourself at 11 pm.

WHAT YOU SEE
• Today: how much time is left.
• Your last 7 days, next to your usual day.
• Time reclaimed this week and this month.
• At the lock: one small thing to do instead, from the goals you chose (sleep, fitness, family, hobbies, reading).

QUIET BY DESIGN
No streaks, no badges, no alarm red, no "come back" notifications. Warm neutrals, one calm green, and Reduce Motion respected.

PRIVACY
• Of your usage, we sync only minutes per app per day.
• Your written answers stay on your phone.
• Analytics are off unless you switch them on.
• No ads and no ad trackers. Your account data is stored in the EU.
• Delete your account and its data from Settings at any time.

THE HONEST SMALL PRINT
• Phone apps only. Instagram and TikTok in a web browser aren't covered.
• On iPhone, ToughLove uses Apple's Screen Time. You can switch that off in Settings, and we'd rather say so.
• For adults 18 and over.
• ToughLove is not affiliated with or endorsed by Instagram or TikTok.

PLANS
• 3 months: €29.97 every 3 months after a 7-day free trial (€9.99/month equivalent)
• 1 year: €59.88 a year after a 7-day free trial (€4.99/month equivalent). Best value.
• Lifetime: €99, paid once
If you don't cancel, the trial turns into a paid subscription. Subscriptions renew automatically unless you cancel at least 24 hours before the trial or the current period ends. Cancel any time in your App Store settings. Extra time is a separate purchase, charged only when you choose it. Prices are shown in euro; the App Store shows your local price.

Terms of Use: https://toughlove.ric4rdo-da-silva.workers.dev/terms
Privacy Policy: https://toughlove.ric4rdo-da-silva.workers.dev/privacy
```
About 2,250 chars (limit 4,000).

### Play long description: changes from the Apple text
- Replace "App Store settings" with "Google Play settings", and "the App Store shows" with "Google Play shows".
- Replace the iPhone small-print bullet with: "On Android, ToughLove needs Usage Access to count minutes and an Accessibility service to lock the apps you chose. It uses Accessibility only to notice when a limited app opens. It doesn't read your screen or what you type. You can turn either off in your phone's settings." This must match `docs/android-permissions.md` and the M3 implementation word for word in meaning.
- No other changes. Don't add keyword lists or repeat app names (Play metadata policy).

## 5. Screenshot captions (6)

Take every frame from a **real build**, not the simulator. Hide the "Simulator" panel, "+5 min" and "Jump to tomorrow", and don't use `sampleData`. Use the in-app lock screen (`blocked.tsx`), not the iOS system shield, because the shield can show the blocked app's icon. No Instagram or TikTok logos or UI anywhere. If a person appears, they're clearly an adult. Use light mode with warm neutral backgrounds.

| # | Caption | Chars | Screen to show | Depends on |
|---|---|---|---|---|
| 1 | **A daily limit that holds.** | 25 | Onboarding limits: wheel picker at 30 min (`onboarding/limits.tsx`) | M2/M3 for "holds" |
| 2 | **Limit reached. Locked till midnight.** | 37 | Lock screen, locked state: "You used your 30 min. It unlocks at midnight." No accent colour | M2/M3 |
| 3 | **More time costs a little. On purpose.** | 38 | Extra-time dialog with "Not now" as the primary button. Crop the price out in every storefront. Don't show the "Pay in 5 s" wait | M7, decision 4 |
| 4 | **One small thing to do instead.** | 31 | Lock screen with a goal suggestion ("Read ten pages. That's all.") | M2/M3 |
| 5 | **See the time you got back.** | 27 | Today: the time-reclaimed tiles (week/month) and the 7-day chart, with a tester's real week | M2/M3 for real data |
| 6 | **Private by default.** | 20 | Settings: "Share anonymous usage" off, and privacy text visible | Built |

Alternative hero captions for frame 1: "Scroll less. Mean it." (21) or "That pause is the point." (24). **I recommend "A daily limit that holds."** because it tells a browsing stranger what the app does. Keep the wry line for frame 3.

## 6. App preview video (25 s, captured on device)

Apple requires footage captured from the app. Text overlays are allowed. The same cut can serve as the Play promo video on YouTube. Captions are burned in for sound-off viewing, with a quiet piano bed or silence and no voice-over. Don't show any countdown, the "Pay in 5 s" button, prices or the trial.

| Time | On screen (captured) | Overlay |
|---|---|---|
| 0–3 s | Today screen, limit card | "A daily limit for your feeds." |
| 3–7 s | Limits wheel scrolls to 30 min, Save, check mark pulses | "You pick the number." |
| 7–10 s | Real local notification: "5 minutes of Instagram + TikTok left today" | "One heads-up. No nagging." |
| 10–14 s | Lock screen: "It unlocks at midnight." | "Then it locks. Till midnight." |
| 14–19 s | Tap "+15 min", the dialog opens, the thumb goes to "Not now" | "More time costs a little. That pause is the point." |
| 19–23 s | Today: the reclaimed tile reveals through its mask | "See what you got back." |
| 23–25 s | End card: wordmark on warm neutral, one green accent | "ToughLove. For adults, 18+." |

Depends on: M2/M3 (real lock and notification), M7 (real purchase dialog).

## 7. Review prompts and in-app events

### Review prompt timing
Use the system APIs only (`expo-store-review` → SKStoreReviewController / Play In-App Review). No "Enjoying ToughLove?" pre-question that steers unhappy users elsewhere: Apple 5.6.1 and Play policy both forbid gating.

- **When:** on opening Today, right after the first weekly time-reclaimed reveal that shows **more than 0 minutes**, and at least 7 days after the first limit was set.
- **Never:** during onboarding or on the paywall, lock screen or extra-time dialog. Never within 48 h of an extra-time purchase or a reset, or in a session opened from the limit warning.
- **Cap:** our own cap of one request per 120 days (Apple also caps at 3 a year; Play's quota isn't published).
- **Measure:** new PostHog event `review_prompt_requested` `{ trigger: 'weekly_reveal' }`. The APIs don't say whether the prompt actually appeared, so read the result in the store consoles.

### In-app events (Apple In-App Events; Play promotional content)
Apple rejects events that are just marketing, so each one needs a real, time-bound thing in the app: a deep link to a card or a suggested limit. **That's not built yet** (it needs an event card plus a deep link, remote-configurable).

| Event name (≤30) | Type | When | Short description (≤50) | Depends on |
|---|---|---|---|---|
| A Quieter January (17) | Challenge | 1–31 Jan | Set a limit today. See what's back by the 31st. (47) | Event card, M2/M3/M7. Jan 2027 is probably too soon, so aim for Jan 2028 |
| Clocks Go Back (14) | Special event | 24–31 Oct 2027 (EU clocks change 31 Oct) | An extra hour on Sunday. Keep it off the feed. (46) | Event card |
| Ten Pages Instead (17) | Challenge | One week in April | Swap one scroll a day for ten pages. (36) | Reading goal (built), event card |
| ToughLove, now in 5 languages (29) | Major update | FR/DE/ES/PT release | Now in French, German, Spanish and Portuguese. (45) | Localisation |
| Bedtime Lock (12) | Major update | When shipped | Lock the feeds overnight, whatever your limit. (46) | **Decision 0, not approved** |

I renamed "Phone-free January" to **"A Quieter January"**. ToughLove limits two apps, not the phone, so "phone-free" would be inaccurate metadata (2.3). None of the events uses "only this week" wording or a countdown.

---

## Claims and dependencies

| Claim (where used) | Depends on |
|---|---|
| Apps lock at the limit until midnight (subtitle A, promo, description, shots 1–2, 4, video) | **M2 (iOS), M3 (Android)**. Today it's the simulator only |
| 5-minute heads-up (description, video) | M2/M3 native threshold. Simulated today |
| Buy 15/30 min, max twice a day (promo, description, shot 3, video) | **M7**, plus **decision 4** (can trial or lapsed users buy?) |
| One free reset a month (promo 2, description) | **Decision 5** (meaning of reset) |
| Plans, prices, 7-day trial, "best value" (description) | **M7** store products at exactly €29.97 / €59.88 / €99. **Decision 2** is still open in `decisions.md`. Confirm it and mark it decided |
| Time reclaimed and 7-day comparison (description, shot 5, video) | Built (M6). Real numbers need M2/M3 |
| Data stored in the EU (description) | **Decision 10** (Frankfurt assumed) |
| Android Accessibility "only notices when a limited app opens" (Play) | **M3** implementation and `docs/android-permissions.md` |
| Terms/Privacy URLs (description) | **Decision 8** (domain). Until then use the live workers.dev URLs from `defaults.ts` |
| Typed text stays on phone, analytics opt-in, no ads, delete account, 18+ gate, quiet UI | Built |
| **Omitted on purpose:** widgets, mindful open, bedtime lock, YouTube, the €49 lifetime upgrade | Not built or not decided |

## Console settings to match
- **Category:** Productivity (primary), Lifestyle (secondary). Avoid Health & Fitness, which invites health-claim scrutiny.
- **Age:** Apple, set the age rating to 18+ to match the gate. Play, set the target audience to 18+ only.
- **Privacy labels / Data safety:** email, usage data (minutes per app per day), purchases, and analytics only when opted in. Typed text: not collected.
- **Localisation (FR/DE/ES/PT):** write the keywords for each locale, not as translations. Keep "ToughLove" untranslated. Recount every field, because German runs about 30% longer.

## Submission checklist

From the store-compliance review (Dec 2026).

- **App Review notes:** the password demo account; Family Controls is
  requested for the individual (not parental) case; the 18+ gate; extra time
  is a consumable in-app purchase with "Not now" as the primary button; where
  Restore and the manage-subscription link are (Settings > Plan). Add this
  paragraph, and paste the same text into Play Console > App access:
  > Sign in with the password account below. The first screens ask a few
  > questions; if the result is "Maybe not yet", tap "Continue anyway" at the
  > bottom of that screen (and on the "Thank you" screen) to reach the full
  > setup. Sign out and Delete account are at the bottom of both screens.
  > Subscribe with a sandbox account to reach Today and Settings, which hold
  > Restore, Manage subscription and Delete account.
- **Entitlement:** Family Controls approved for the app and all 3 extensions
  before the first TestFlight build.
- **Apple privacy label:** Email (linked); Purchases; Other Usage Data (app
  minutes, linked, App Functionality only); Product Interaction (analytics,
  opt-in, not used for tracking); Other Data (onboarding answers as option
  ids, linked, App Functionality). Email is used for App Functionality **and**
  Developer's Advertising or Marketing (the opt-in check-in email). Tracking:
  No.
- **Play Data safety:** email (purposes: Account management **and**
  Developer communications, for the opt-in check-in email); purchase history;
  app activity (and installed apps if package names are sent; onboarding
  answers under "Other actions"); analytics optional. Encrypted in transit;
  deletion on request; the account deletion web URL
  (`/support#delete` on the website).
- **Play declarations:** Accessibility (`isAccessibilityTool=false`, video of
  the disclosure, Agree / Decline, the Settings toggle and the lock, plus the
  bedtime lock once shipped); Usage Access (`PACKAGE_USAGE_STATS`); target
  audience 18+, not designed for children; current target API level.
- **Age rating:** 18+ on both stores.
