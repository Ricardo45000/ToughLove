# Android permissions

| Permission | Why | How it's granted | Required? |
|---|---|---|---|
| `PACKAGE_USAGE_STATS` | Read per-app foreground time (UsageStatsManager) | Special access. Onboarding opens `Settings.ACTION_USAGE_ACCESS_SETTINGS` and the user toggles ToughLove on | Yes |
| `BIND_ACCESSIBILITY_SERVICE` (our AccessibilityService) | Detect when a limited app comes to the foreground and show the block screen | Onboarding opens `Settings.ACTION_ACCESSIBILITY_SETTINGS`. The user enables "ToughLove". Android 13+ may first require "Allow restricted settings" for sideloaded builds | Yes, for blocking |
| `POST_NOTIFICATIONS` (Android 13+) | Optional morning and weekly summaries | Runtime prompt, only if the user turns summaries on | No |
| `SYSTEM_ALERT_WINDOW` | Not used in the MVP. The block screen is our own full-screen Activity launched by the AccessibilityService. Only reconsider if an OEM blocks that launch | — | No |
| `FOREGROUND_SERVICE` / `RECEIVE_BOOT_COMPLETED` | Re-arm limits after reboot (Milestone 3, if testing shows it's needed) | Install-time | TBD |

## Google Play policy (important)
- **Accessibility API:** Play only allows non-accessibility uses with a
  *prominent in-app disclosure* shown before the user is sent to Settings, plus
  an Accessibility declaration in Play Console. Digital-wellbeing blocking is a
  recognised use. Onboarding shows the disclosure screen (Milestone 3/5), and
  the service config sets `isAccessibilityTool="false"`.
- **Usage access:** Must be justified in the Play Console "Permissions
  declaration" and the Data safety form.
- Users must be able to turn blocking off. Removing accessibility access in
  Settings always works, so ToughLove's lock is *strong friction*, not
  unbreakable. That is the honest limit of any Android app without device-owner
  rights.

## Onboarding order (Android)
1. Explain what will be measured and blocked (disclosure).
2. Usage access → return to the app → verify with `AppOpsManager`.
3. Accessibility → return → verify that the service is enabled.
4. Notifications, only if summaries are turned on.
