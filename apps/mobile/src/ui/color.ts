/**
 * OKLCH colour helpers. React Native can't parse `oklch()`, so palettes are
 * *authored* in OKLCH (perceptually uniform: equal L looks equally light) and
 * converted to sRGB strings here, once, at module load.
 *
 * Gradients: RN gradients interpolate in sRGB, which goes grey in the middle.
 * `oklchGradient` pre-computes intermediate stops in OKLCH, the native-app
 * equivalent of CSS `linear-gradient(90deg in oklch, …)`.
 */
export type Oklch = { l: number; c: number; h: number; alpha?: number };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function oklchToLinearSrgb({ l, c, h }: Oklch): [number, number, number] {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  // OKLab → LMS (cube) → linear sRGB (Björn Ottosson's reference matrices)
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const inGamut = (rgb: number[]) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);
const gamma = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

/** Converts to 0–255 sRGB, reducing chroma (keeping L and H) if out of gamut. */
export function oklchToRgb(color: Oklch): [number, number, number] {
  let rgb = oklchToLinearSrgb(color);
  if (!inGamut(rgb)) {
    let lo = 0;
    let hi = color.c;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinearSrgb({ ...color, c: mid }))) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinearSrgb({ ...color, c: lo });
  }
  return rgb.map((v) => Math.round(clamp01(gamma(clamp01(v))) * 255)) as [number, number, number];
}

/** `oklch(L C H / A)` → an RN colour string. L in 0–1, C ≈ 0–0.37, H in degrees. */
export function oklch(l: number, c: number, h: number, alpha = 1): string {
  const [r, g, b] = oklchToRgb({ l, c, h });
  return alpha >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${+alpha.toFixed(3)})`;
}

/** `oklch()` → `#rrggbb`, for native config that only takes hex (splash screen, icons). */
export function oklchHex(l: number, c: number, h: number): string {
  return `#${oklchToRgb({ l, c, h })
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Interpolates in OKLCH, taking the shorter way round the hue wheel. */
export function mixOklch(from: Oklch, to: Oklch, t: number): Oklch {
  let dh = to.h - from.h;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  return {
    l: from.l + (to.l - from.l) * t,
    c: from.c + (to.c - from.c) * t,
    h: (from.h + dh * t + 360) % 360,
    alpha: (from.alpha ?? 1) + ((to.alpha ?? 1) - (from.alpha ?? 1)) * t,
  };
}

/**
 * Builds a CSS gradient string for RN's `experimental_backgroundImage`, with
 * stops pre-interpolated in OKLCH so the midpoint stays vivid.
 */
export function oklchGradient(angleDeg: number, from: Oklch, to: Oklch, steps = 8): string {
  const stops = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const c = mixOklch(from, to, t);
    return `${oklch(c.l, c.c, c.h, c.alpha)} ${Math.round(t * 100)}%`;
  });
  return `linear-gradient(${angleDeg}deg, ${stops.join(', ')})`;
}
