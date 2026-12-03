import { describe, expect, it } from '@jest/globals';

import { ageInYears, meetsMinimumAge } from '../src/auth/ageGate';

const now = new Date(2026, 10, 30); // 30 Nov 2026

describe('age gate', () => {
  it('computes age from month + year conservatively', () => {
    expect(ageInYears(2008, 10, now)).toBe(18);
    expect(ageInYears(2008, 11, now)).toBe(17); // birth month: assume birthday not yet
    expect(ageInYears(2008, 12, now)).toBe(17);
  });

  it('enforces the minimum age', () => {
    expect(meetsMinimumAge(2008, 10, 18, now)).toBe(true);
    expect(meetsMinimumAge(2008, 11, 18, now)).toBe(false);
    expect(meetsMinimumAge(1990, 1, 18, now)).toBe(true);
  });

  it('rejects impossible input', () => {
    expect(meetsMinimumAge(2030, 1, 18, now)).toBe(false);
    expect(meetsMinimumAge(1800, 1, 18, now)).toBe(false);
    expect(meetsMinimumAge(1990, 13, 18, now)).toBe(false);
    expect(meetsMinimumAge(1990.5, 1, 18, now)).toBe(false);
  });
});
