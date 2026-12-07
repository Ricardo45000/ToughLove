# ToughLove — working notes for Claude

- Product brief and milestone order: README.md. Open product decisions: docs/decisions.md. The owner's own tasks (accounts, legal, money): docs/owner-todo.md; add to it when work needs something only they can do.
- Mobile app: `apps/mobile` (Expo SDK 58, Expo Router, TypeScript). Install with `EXPO_OFFLINE=1 npx expo install …` when api.expo.dev is unreachable.
- Before calling work done: `npm run check` (typecheck, lint, jest) and, for DB changes, `scripts/test-db.sh`.
- Never commit secrets or literal credentials, including throwaway CI passwords. Use env vars.
- One milestone = one branch + PR.
- No hard-coded UI text: use `t('key')` from `src/i18n` and add the key to `en.ts` and every other catalog (`__tests__/i18n.test.ts` enforces it). Remote-config copy goes through `tc()`.

## Side agents (`.claude/agents/`)
- `prompt-coach`: before starting a vague, broad, risky or decision-conflicting request, run it and put its questions to the owner (with a recommended default) instead of guessing.
- `security-auditor`: before merging changes to auth, Supabase, payments, native modules, config, analytics or CI.
- `store-compliance-auditor`: before any store/TestFlight build, and for changes to the paywall, onboarding, permissions, sign-in or store metadata.
- `marketing-strategist`: store listings, website and in-app copy, launch plans. Store-facing copy goes past `store-compliance-auditor`.

## UI rules (always follow; details in docs/ux-principles.md)
- Quiet UI: no alarm red, no badges, no streaks. Respect Reduce Motion.
- Palette (`src/ui/theme.ts`): warm neutrals and one calm green accent. The lock screen uses no accent colour.
- Nested rounded corners: inner radius = outer radius − padding (`innerRadius`/`outerRadius` in `src/ui/theme.ts`).
- Borders: translucent alpha colours (`palette.line`, e.g. rgb(0 0 0 / 0.12)), never solid hex.
- Colours: author in OKLCH (`oklch()` from `src/ui/color.ts`; CSS `oklch()` on the web), not HSL/hex.
- Gradients: interpolate in OKLCH (`oklchGradient()` in the app; `linear-gradient(90deg in oklch, …)` on the web).
- Icons: stroke width matches the weight of adjacent text (`iconStroke()`).
- Carousels: fade the edges (`<EdgeFade>`; web `mask: linear-gradient(90deg, transparent, black 15% 85%, transparent)`).
- Icon swaps: crossfade, blurring the outgoing icon by 4px (`<IconSwap>`; web `filter: blur(4px)`).
- Dark mode: show depth with lighter surfaces (`bg < surface < raised`), not shadows.
- Web full-height sections: `100dvh`, never `100vh`.
- Product shots on white backgrounds: `mix-blend-mode: multiply` (RN `mixBlendMode: 'multiply'`).
- Motion and interaction heuristics (Fitts, Hick, Doherty, pulse-to-confirm, staged focus): see docs/ux-principles.md.
