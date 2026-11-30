import { keys, readJson, remove, writeJson } from '@/lib/storage';

/**
 * Self-declared age gate shown *before* account creation so we never create
 * an account (or collect an email) for someone under the minimum age.
 * We store only the pass/fail outcome — never the birth date.
 */
export type AgeGateRecord = { passed: boolean; minimumAge: number; at: string };

/**
 * Full years from a birth year + month (1-12). We only ask for month and year,
 * so during the birth month itself we conservatively assume the birthday has
 * not happened yet.
 */
export function ageInYears(birthYear: number, birthMonth: number, now: Date = new Date()): number {
  let age = now.getFullYear() - birthYear;
  if (now.getMonth() + 1 <= birthMonth) age -= 1;
  return age;
}

export function meetsMinimumAge(birthYear: number, birthMonth: number, minimumAge: number, now: Date = new Date()): boolean {
  if (!Number.isInteger(birthYear) || !Number.isInteger(birthMonth) || birthMonth < 1 || birthMonth > 12) return false;
  if (birthYear > now.getFullYear() || birthYear < now.getFullYear() - 120) return false;
  return ageInYears(birthYear, birthMonth, now) >= minimumAge;
}

export const readAgeGate = () => readJson<AgeGateRecord>(keys.ageGate);
export const writeAgeGate = (record: AgeGateRecord) => writeJson(keys.ageGate, record);
export const clearAgeGate = () => remove(keys.ageGate);
