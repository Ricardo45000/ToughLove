# Apple Family Controls entitlement — blocking dependency

ToughLove needs `com.apple.developer.family-controls` to use FamilyControls,
DeviceActivity and ManagedSettings in a **distribution** build. Development
builds on your own device work once the capability is added in Xcode/EAS, but
TestFlight and App Store builds need Apple's approval. **Request it in week 1**;
approval has historically taken from days to several weeks.

## How to request
1. Enrol in the Apple Developer Program ($99/year).
2. Sign in as the Account Holder and open
   <https://developer.apple.com/contact/request/family-controls-distribution>.
3. Request it for **each bundle ID** that needs the entitlement. The app and
   every extension need their own approval:
   - `app.toughlove.mobile` (app)
   - `app.toughlove.mobile.DeviceActivityMonitor`
   - `app.toughlove.mobile.ShieldConfiguration`
   - `app.toughlove.mobile.ShieldAction`
4. Paste the text below, adjusted to match the final product.

## Request text (draft)

> **App name:** ToughLove
>
> **What the app does:** ToughLove helps adults (18+) cut down the time they
> spend in social-media apps they choose themselves, such as Instagram and
> TikTok. The user picks the apps with FamilyActivityPicker and sets a daily
> time limit. When the limit is reached, ToughLove uses ManagedSettings to
> shield those apps until the next day. The user can add a short amount of
> extra time through an in-app purchase, or use one free reset a month.
>
> **Why Family Controls is needed:** The app is built on the Screen Time
> APIs. DeviceActivityMonitor detects when the user's own limit is reached,
> ManagedSettings applies the shield, and ShieldConfiguration/ShieldAction
> extensions show a calm, branded shield that explains how to get more time.
> We use individual authorization (`AuthorizationCenter.requestAuthorization(for: .individual)`)
> on the user's own device. We do not use parental or child management.
>
> **Data handling:** Application tokens never leave the device. We only sync
> per-day minute totals for the apps the user chose (for example "Instagram:
> 34 minutes on 2026-11-30") to the user's own account, so they can see weekly
> comparisons. We do not collect browsing history, app content, location or
> advertising identifiers, and we have no ad SDKs.
>
> **Audience:** Adults only (age rating 18+, with an age gate at sign-up).

## Implementation constraints to know before approval
- **Usage numbers:** The main app cannot read per-app minutes directly. Apple
  only shows exact usage inside a sandboxed `DeviceActivityReport` extension
  that cannot export data. ToughLove registers `DeviceActivityEvent` thresholds
  at 5-minute steps and records each threshold crossing in the App Group, so
  synced numbers are accurate to about 5 minutes. Cards inside the app can use
  the report extension for exact display.
- **App identity:** Tokens are opaque. The user chooses "Instagram" in the
  picker once, and we store the token-to-app mapping on the device.
- **Shield button:** A ShieldAction extension cannot open the host app. Tapping
  "Get more time" posts a local notification. Tapping that notification opens
  the app straight to the extra-time sheet, so it is two taps on iOS.
