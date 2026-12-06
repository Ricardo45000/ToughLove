import { describe, expect, it } from '@jest/globals';
import { oklchHex } from '../src/ui/color';

describe('brand colours', () => {
  // app.config.ts hardcodes these splash hex values (it can't import TS).
  // If theme.ts `bg` changes, update SPLASH_LIGHT / SPLASH_DARK there too.
  it('splash backgrounds are the theme background', () => {
    expect(oklchHex(0.96, 0.007, 80)).toBe('#f4f1ed');
    expect(oklchHex(0.17, 0.004, 70)).toBe('#110f0e');
  });
});
