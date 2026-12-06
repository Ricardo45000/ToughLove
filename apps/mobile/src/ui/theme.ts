import { useColorScheme } from 'react-native';
import { oklch } from './color';

/**
 * Quiet palette: warm neutrals, one calm accent, no alarm red, no badges.
 * Destructive actions use ink + an explicit confirmation, not colour.
 *
 * Visual rules (see docs/ux-principles.md → "Visual rules"):
 * - Colours are authored in OKLCH so equal L looks equally light.
 * - Borders are translucent (`line`), so they blend into any surface.
 * - Elevation: in dark mode, depth = lighter surfaces (bg < surface < raised),
 *   because shadows barely show up on dark backgrounds. Light mode adds a
 *   soft shadow to `raised` instead.
 */
const light = {
  bg: oklch(0.96, 0.007, 80),
  /** `bg` at zero alpha: the far end of edge fades (no grey fringe from "transparent"). */
  bgClear: oklch(0.96, 0.007, 80, 0),
  surface: oklch(0.985, 0.004, 90),
  raised: oklch(0.995, 0.003, 90),
  ink: oklch(0.23, 0.006, 70),
  muted: oklch(0.5, 0.013, 75),
  line: oklch(0, 0, 0, 0.12),
  accent: oklch(0.38, 0.045, 155),
  accentInk: oklch(0.96, 0.007, 80),
  /** Progress and reclaimed time. Same green as the accent in this palette. */
  calm: oklch(0.38, 0.045, 155),
  scrim: oklch(0.23, 0.006, 70, 0.45),
  raisedShadow: `0px 8px 24px ${oklch(0, 0, 0, 0.1)}` as string | undefined,
};

const dark: typeof light = {
  bg: oklch(0.17, 0.004, 70),
  bgClear: oklch(0.17, 0.004, 70, 0),
  surface: oklch(0.215, 0.005, 70),
  raised: oklch(0.26, 0.006, 70),
  ink: oklch(0.93, 0.008, 80),
  muted: oklch(0.68, 0.012, 75),
  line: oklch(1, 0, 0, 0.14),
  accent: oklch(0.79, 0.045, 155),
  accentInk: oklch(0.17, 0.004, 70),
  calm: oklch(0.79, 0.045, 155),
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

/**
 * Headings use Fraunces SemiBold: a soft, warm serif that gives ToughLove a
 * voice (calm, adult, a little wry). Body text stays the system font for
 * legibility and Dynamic Type. The weight lives in the font file, so these
 * styles set no fontWeight (it would make iOS fall back to the system font).
 */
export const fonts = { display: 'Fraunces_600SemiBold' } as const;

export const type = {
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.2 },
  heading: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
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
export function iconStroke(text: { fontSize: number; fontWeight?: string; fontFamily?: string }, iconSize: number, viewBox = iconSize): number {
  // Custom fonts carry their weight in the name (e.g. Fraunces_600SemiBold).
  const weight = text.fontWeight ?? text.fontFamily?.match(/_(\d{3})/)?.[1] ?? '400';
  const stemPx = text.fontSize * (STEM_EM[weight] ?? STEM_EM['400']!);
  return +((stemPx * viewBox) / iconSize).toFixed(2);
}

/** Fitts's law: primary targets are big and live in the thumb zone. */
export const hit = { primaryHeight: 56, minTarget: 48 } as const;
/** Motion budget. Frequent actions get `instant`; rare, meaningful moments get more. */
export const motion = { instant: 0, quick: 140, calm: 240, confirm: 420 } as const;

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}
