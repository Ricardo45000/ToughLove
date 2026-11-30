# UX principles

ToughLove's interface should stay quiet and secondary to the limits. We apply
ten motion and interaction heuristics, but only where they make things
*calmer*, never to drive engagement.

| # | Principle | Where it applies in ToughLove | Status |
|---|---|---|---|
| 1 | **Pulse to confirm** — draw the check, then pulse | `Button` `confirmLabel` (saving a limit, refreshing config, completed purchase) | M1 ✅ (`src/ui/Button.tsx`) |
| 2 | **Expand the same element** (shared layout) | Tapping a screen-time card expands it into the per-app breakdown instead of pushing a new screen | M6 |
| 3 | **Crossfade icons with blur** | App lock/unlock state icon on limit rows | M4 |
| 4 | **Rubber-band past the edge** | All scroll views keep native overscroll (`Screen` sets `bounces`). Swipeable cards spring back at the ends | M1 ✅ / M6 |
| 5 | **Reveal with masks** | "Time reclaimed" figure revealed through a mask once per week, a rare and meaningful moment | M6 |
| 6 | **Stage the focus** — dim behind dialogs | `Dialog` dims the background with a scrim (delete account, buy extra time, reset) | M1 ✅ (`src/ui/Dialog.tsx`) |
| 7 | **Frequency of use → less animation** | Button press feedback is instant, with no animation. Settings and the stepper are instant. Only rare moments (confirm, weekly reveal) animate | M1 ✅ (`theme.motion`) |
| 8 | **Fitts's law** | Primary actions are full-width, 56 pt tall and pinned to the bottom thumb zone (`Screen footer`). No tiny corner × buttons: dialogs use full-width buttons | M1 ✅ |
| 9 | **Hick's law** | Max 5 options per onboarding question (enforced in the config schema), 3 sign-in methods, 3 plans, up to 3 goals | M1 ✅ (schema) |
| 10 | **Doherty threshold (<400 ms)** | Config renders from defaults or cache with no network wait. Async buttons show a spinner the moment they are tapped. Writes are optimistic and synced later (offline-tolerant) | M1 ✅ |

Additional rules: no red badges, no streaks, no alarm colours, and Reduce
Motion is respected everywhere (`useReducedMotion`).
