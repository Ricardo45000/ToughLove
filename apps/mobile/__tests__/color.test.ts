import { describe, expect, it } from '@jest/globals';
import { mixOklch, oklch, oklchGradient, oklchToRgb } from '../src/ui/color';

describe('oklch', () => {
  it('matches reference conversions', () => {
    expect(oklchToRgb({ l: 1, c: 0, h: 0 })).toEqual([255, 255, 255]);
    expect(oklchToRgb({ l: 0, c: 0, h: 0 })).toEqual([0, 0, 0]);
    // CSS oklch(62.8% 0.2577 29.23) is sRGB red
    expect(oklchToRgb({ l: 0.628, c: 0.2577, h: 29.23 })).toEqual([255, 0, 0]);
  });

  it('gamut-maps out-of-range chroma instead of clipping channels', () => {
    const [r, g, b] = oklchToRgb({ l: 0.7, c: 0.4, h: 150 });
    for (const v of [r, g, b]) expect(v).toBeGreaterThanOrEqual(0);
    expect(g).toBeGreaterThan(r);
  });

  it('formats alpha', () => {
    expect(oklch(0, 0, 0, 0.12)).toBe('rgba(0, 0, 0, 0.12)');
  });

  it('interpolates hue the short way and keeps chroma mid-gradient', () => {
    expect(mixOklch({ l: 0.5, c: 0.1, h: 350 }, { l: 0.5, c: 0.1, h: 10 }, 0.5).h).toBeCloseTo(0);
    const mid = mixOklch({ l: 0.55, c: 0.2, h: 260 }, { l: 0.75, c: 0.17, h: 60 }, 0.5);
    expect(mid.c).toBeGreaterThan(0.15); // blue→orange doesn't pass through grey
    expect(oklchGradient(90, { l: 0.5, c: 0.1, h: 260 }, { l: 0.7, c: 0.1, h: 60 }, 4)).toMatch(/^linear-gradient\(90deg, rgb.* 0%, .* 100%\)$/);
  });
});
