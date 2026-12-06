import { describe, expect, it } from '@jest/globals';
import { bedtimeActive, inBedtime } from '../src/experience/limits';

const w = { enabled: true, start: 22 * 60 + 30, end: 7 * 60 };

describe('inBedtime', () => {
  it('covers a window that crosses midnight', () => {
    expect(inBedtime(w, 22 * 60 + 30)).toBe(true);
    expect(inBedtime(w, 23 * 60 + 59)).toBe(true);
    expect(inBedtime(w, 0)).toBe(true);
    expect(inBedtime(w, 6 * 60 + 59)).toBe(true);
    expect(inBedtime(w, 7 * 60)).toBe(false);
    expect(inBedtime(w, 12 * 60)).toBe(false);
    expect(inBedtime(w, 22 * 60 + 29)).toBe(false);
  });
  it('covers a same-day window', () => {
    const day = { enabled: true, start: 60, end: 300 };
    expect(inBedtime(day, 60)).toBe(true);
    expect(inBedtime(day, 299)).toBe(true);
    expect(inBedtime(day, 300)).toBe(false);
    expect(inBedtime(day, 30)).toBe(false);
  });
  it('is off when disabled or empty', () => {
    expect(inBedtime({ ...w, enabled: false }, 0)).toBe(false);
    expect(inBedtime({ enabled: true, start: 600, end: 600 }, 600)).toBe(false);
  });
});

describe('bedtimeActive', () => {
  const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m);
  it('applies from the next bedtime when turned on inside the window', () => {
    const on = { ...w, since: at(6, 1).toISOString() }; // turned on at 01:00 on the 6th
    expect(bedtimeActive(on, at(6, 1, 30))).toBe(false); // same night: no
    expect(bedtimeActive(on, at(6, 23))).toBe(true); // next evening: yes
    expect(bedtimeActive(on, at(7, 2))).toBe(true); // after midnight of that night
  });
  it('is on when turned on before the window starts', () => {
    const on = { ...w, since: at(6, 20).toISOString() };
    expect(bedtimeActive(on, at(6, 22, 30))).toBe(true);
    expect(bedtimeActive(on, at(7, 6))).toBe(true);
    expect(bedtimeActive(on, at(7, 8))).toBe(false);
  });
});
