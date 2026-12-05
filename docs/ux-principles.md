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

Notifications: at most three kinds — the pre-limit warning (on by default),
and the morning and weekly summaries (opt-in). No re-engagement pushes.

Additional rules: no red badges, no streaks, no alarm colours, and Reduce
Motion is respected everywhere (`useReducedMotion`).

**Brand palette.** The palette is chocolate brown `#362017` (ink, dark-mode
raised surface), forest `#1a2d19` (`calm`: progress, reclaimed time) and
burgundy `#862633` (`accent`), on ivory `#F5EFE6`. Burgundy is the one
red-family colour and is allowed only for primary buttons and selected
states. It never marks a lock, a limit or an error, and the lock screen
doesn't use it at all. In dark mode the accent is lightened to
`oklch(0.66 0.12 17)`, because `#862633` on chocolate is only 1.7:1. Ivory on
burgundy is 7.9:1, and the muted text is at least 6.3:1 in both modes.

**Extra time is deliberately harder than staying locked.** In the purchase
dialog, "Not now" is the primary button and Pay is the quiet one. There are
at most `pricing.maxExtraTimePurchasesPerDay` purchases a day (2 by default).
From the second purchase, Pay waits 5 seconds and the dialog shows the
user's goals.

## Visual rules

These apply to everything we build: the app now, and the website in M8. Where
React Native can't express the CSS directly, the native equivalent is listed.

| Rule | Web (M8 site) | App (React Native) |
|---|---|---|
| **Nested rounded corners:** inner radius = outer radius − padding | `border-radius: calc(var(--outer) - var(--pad))` | `innerRadius()` / `outerRadius()` in `theme.ts`. `radius.dialog` = button radius + padding. The WheelPicker band uses `innerRadius(radius.md, inset)` |
| **Alpha borders**, not solid hex | `border-color: rgb(0 0 0 / 0.12)` (dark: `rgb(255 255 255 / 0.14)`) | `palette.line` is translucent. All borders use it, at 1pt (a hairline at 12% is invisible) |
| **Palettes in OKLCH**, not HSL | Define tokens with `oklch()` | RN can't parse `oklch()`, so `theme.ts` authors every colour with `oklch(l, c, h, a)` from `src/ui/color.ts`, converted to sRGB once with gamut mapping |
| **Gradients `in oklch`** | `linear-gradient(90deg in oklch, …)` | `oklchGradient()` pre-computes stops in OKLCH for `experimental_backgroundImage`, so blue→orange doesn't go grey in the middle |
| **Icon stroke = adjacent text weight** | Set `stroke-width` per text weight | `iconStroke(textStyle, iconSize, viewBox)`. The Button check mark matches its Semibold 17 label |
| **Carousels fade at the edges** | `mask: linear-gradient(90deg, transparent, black 15% 85%, transparent)` | `<EdgeFade>`: gradient overlays in the page colour (bg → bg at 0 alpha) over the outer 15% on each side. On a solid background this matches the mask, without relying on MaskedView. |
| **Icon swaps blur the outgoing icon** | `filter: blur(4px)` on the leaving icon, plus fade | `<IconSwap>`: crossfade + scale. The outgoing icon goes to `blur(4)`, the incoming one from it (RN 0.88 `filter` works on iOS and Android) |
| **Dark mode depth = lighter surfaces** | Raise `L` per elevation level, no reliance on shadows | `bg < surface < raised` get lighter in dark mode. `raisedShadow` applies only in light mode (Dialog uses `raised`) |
| **Full-height sections use `100dvh`** | `min-height: 100dvh` (never `100vh`, which breaks in Safari) | N/A: RN layouts use `flex: 1` with safe-area insets |
| **Product shots on white: `mix-blend-mode: multiply`** | `mix-blend-mode: multiply` on `<img>` | `mixBlendMode: 'multiply'` on the image's View (RN 0.77+) |
