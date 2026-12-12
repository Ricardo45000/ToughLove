import AsyncStorage from '@react-native-async-storage/async-storage';

/** Typed, failure-tolerant wrapper around AsyncStorage for small JSON blobs. */
export const keys = {
  remoteConfig: 'tl.remoteConfig.v1',
  ageGate: 'tl.ageGate.v1',
  demo: 'tl.demo.v1',
  /** Per device: did the user agree to anonymous usage analytics? */
  analyticsConsent: 'tl.analyticsConsent.v1',
  /** Per device: the language chosen in Settings ('system' or a locale). */
  language: 'tl.language.v1',
  /** Per device: the week (its Monday) whose time reclaimed was last revealed. */
  reclaimedReveal: 'tl.reclaimedReveal.v1',
  /** Per account (or 'demo'): onboarding, limits, today's usage, simulated purchases. */
  experience: (owner: string) => `tl.experience.v1.${owner}`,
} as const;

export async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: caching is best-effort.
  }
}

export async function remove(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
