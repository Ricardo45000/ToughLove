import { useColorScheme } from 'react-native';
import { oklch } from './color';

/**
 * Brand palette: earthy wood tones with a burgundy accent, authored in OKLCH.
 *   Chocolate Brown #362017 = oklch(0.269 0.038 43): ink (light), raised surface (dark)
 *   Forest Elf      #1a2d19 = oklch(0.274 0.044 143): `calm` (progress, time reclaimed)
 *   Pantone 202 C   #862633 = oklch(0.422 0.13 17): `accent`, ONLY for primary
 *                   actions and selected states. Never for locks, limits or
 *                   errors: next to a lock, burgundy reads as alarm.
 * Deep brand colours fail contrast on dark surfaces (burgundy on chocolate is
 * 1.7:1), so dark mode uses lightened versions at the same hue.
 * Contrast (WCAG): ink/surface 14.6:1 light, 16:1 dark; muted ≥ 6.3:1;
 * accentInk on accent 7.9:1 light, 5.7:1 dark.
 *
 * Visual rules (see docs/ux-principles.md → "Visual rules"):
 * - Colours are authored in OKLCH so equal L looks equally light.
 * - Borders are translucent (`line`), so they blend into any surface.
 * - Elevation: in dark mode, depth = lighter surfaces (bg < surface < raised),
 *   because shadows barely show up on dark backgrounds. Light mode adds a
 *   soft shadow to `raised` instead.
 */
const light = {
  bg: oklch(0.954, 0.014, 78), // ivory #F5EFE6
  /** `bg` at zero alpha: the far end of edge fades (no grey fringe from "transparent"). */
  bgClear: oklch(0.954, 0.014, 78, 0),
  surface: oklch(0.985, 0.008, 78),
  raised: oklch(0.995, 0.004, 80),
  ink: oklch(0.269, 0.038, 43), // Chocolate Brown
  muted: oklch(0.48, 0.03, 43),
  line: oklch(0, 0, 0, 0.12),
  accent: oklch(0.422, 0.13, 17), // Pantone 202 C
  accentInk: oklch(0.954, 0.014, 78),
  calm: oklch(0.274, 0.044, 143), // Forest Elf
  scrim: oklch(0.269, 0.038, 43, 0.45),
  raisedShadow: `0px 8px 24px ${oklch(0.269, 0.038, 43, 0.12)}` as string | undefined,
};

const dark: typeof light = {
  bg: oklch(0.19, 0.025, 43),
  bgClear: oklch(0.19, 0.025, 43, 0),
  surface: oklch(0.235, 0.03, 43),
  raised: oklch(0.269, 0.038, 43), // Chocolate Brown
  ink: oklch(0.954, 0.014, 78),
  muted: oklch(0.72, 0.02, 70),
  line: oklch(1, 0, 0, 0.14),
  accent: oklch(0.66, 0.12, 17), // burgundy, lightened for dark surfaces
  accentInk: oklch(0.19, 0.025, 43),
  calm: oklch(0.72, 0.07, 143), // forest, lightened
  scrim: oklch(0, 0, 0, 0.6),
  raisedShadow: undefined,
};

export type Palette = typeof light;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

/**
 * Nested rounded corners: inner radius = outer radius − padding. Use
 * `innerRadius` for anything rounded inside a rounded container, or
 * `outerRadius` to size a container around a known inner radius.
 */
export const innerRadius = (outer: number, padding: number) => Math.max(0, outer - padding);
export const outerRadius = (inner: number, padding: number) => inner + padding;

const controlRadius = 14;
export const radius = {
  sm: 8,
  /** Buttons, inputs, pickers. */
  md: controlRadius,
  /** Content cards (no rounded children). */
  lg: 22,
  /** Dialog card, padded with space.md around controls: concentric with them. */
  dialog: outerRadius(controlRadius, space.md),
} as const;

export const type = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '600' as const, letterSpacing: -0.3 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' as const },
  body: { fontSize: 17, lineHeight: 24, fontWeight: '400' as const },
  small: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
};

/** Approximate stem thickness per font weight, as a fraction of font size. */
const STEM_EM: Record<string, number> = { '300': 0.065, '400': 0.08, '500': 0.095, '600': 0.11, '700': 0.125, '800': 0.14 };

/**
 * Icon stroke that matches the weight of the adjacent text. Returns the
 * stroke in the icon's viewBox units, so it renders at the text's stem
 * thickness whatever size the icon is drawn at.
 */
export function iconStroke(text: { fontSize: number; fontWeight?: string }, iconSize: number, viewBox = iconSize): number {
  const stemPx = text.fontSize * (STEM_EM[text.fontWeight ?? '400'] ?? STEM_EM['400']!);
  return +((stemPx * viewBox) / iconSize).toFixed(2);
}

/** Fitts's law: primary targets are big and live in the thumb zone. */
export const hit = { primaryHeight: 56, minTarget: 48 } as const;
/** Motion budget. Frequent actions get `instant`; rare, meaningful moments get more. */
export const motion = { instant: 0, quick: 140, calm: 240, confirm: 420 } as const;

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}
