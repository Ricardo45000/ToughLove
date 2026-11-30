import { useColorScheme } from 'react-native';

/**
 * Quiet palette: warm neutrals, one calm accent, no alarm red, no badges.
 * Destructive actions use ink + an explicit confirmation, not colour.
 */
const light = {
  bg: '#F4F1EC',
  surface: '#FBFAF7',
  ink: '#1F1D1A',
  muted: '#6B665E',
  line: '#E2DDD4',
  accent: '#2F4A3A',
  accentInk: '#F4F1EC',
  scrim: 'rgba(31,29,26,0.45)',
};

const dark: typeof light = {
  bg: '#151413',
  surface: '#1E1C1A',
  ink: '#ECE8E1',
  muted: '#9C968C',
  line: '#2E2B28',
  accent: '#A9C2B0',
  accentInk: '#151413',
  scrim: 'rgba(0,0,0,0.6)',
};

export type Palette = typeof light;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radius = { sm: 8, md: 14, lg: 22 } as const;
export const type = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '600' as const, letterSpacing: -0.3 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' as const },
  body: { fontSize: 17, lineHeight: 24, fontWeight: '400' as const },
  small: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
};
/** Fitts's law: primary targets are big and live in the thumb zone. */
export const hit = { primaryHeight: 56, minTarget: 48 } as const;
/** Motion budget. Frequent actions get `instant`; rare, meaningful moments get more. */
export const motion = { instant: 0, quick: 140, calm: 240, confirm: 420 } as const;

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}
