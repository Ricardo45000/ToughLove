import type { AppId } from '@/config/schema';

/**
 * Platform-agnostic Screen Time contract. iOS (FamilyControls / DeviceActivity /
 * ManagedSettings) lands in Milestone 2, Android (UsageStatsManager +
 * AccessibilityService) in Milestone 3. Everything above this interface is
 * platform-blind.
 *
 * iOS caveat: Apple hands apps opaque tokens chosen in FamilyActivityPicker,
 * so "which app is Instagram" is a mapping the user makes once in the picker
 * (see `selectApps`), not something we can detect.
 */
export type PermissionKind = 'screen_time' | 'usage_stats' | 'accessibility';
export type PermissionStatus = 'granted' | 'denied' | 'not_determined' | 'unsupported';

export type AppUsage = { appId: AppId; minutes: number };
export type DailyUsage = { date: string /* YYYY-MM-DD, device-local */; apps: AppUsage[] };

export type LimitSpec =
  | { mode: 'per_app'; limits: { appId: AppId; minutes: number }[] }
  | { mode: 'group'; appIds: AppId[]; minutes: number };

export type ShieldState = { appId: AppId; shielded: boolean; reason: 'limit' | 'manual' | null; extraMinutesRemaining: number };

export interface ScreenTimeModule {
  readonly platform: 'ios' | 'android' | 'mock';
  /** Which permissions this platform needs, in the order onboarding should ask. */
  requiredPermissions(): PermissionKind[];
  getPermissionStatus(kind: PermissionKind): Promise<PermissionStatus>;
  /** Shows the system prompt (iOS) or opens the relevant Settings page (Android). */
  requestPermission(kind: PermissionKind): Promise<PermissionStatus>;
  /** iOS: presents FamilyActivityPicker for the given app. Android: no-op (package names are known). */
  selectApps(appIds: AppId[]): Promise<{ selected: AppId[] }>;
  setLimit(spec: LimitSpec): Promise<void>;
  clearLimits(): Promise<void>;
  /** Usage for an inclusive date range. iOS resolution is threshold-based (≈5-minute buckets). */
  getUsage(from: string, to: string): Promise<DailyUsage[]>;
  shieldApp(appId: AppId): Promise<void>;
  unshieldApp(appId: AppId): Promise<void>;
  /** Lifts the shield for `minutes`, then re-applies it. Used after an extra-time purchase or a reset. */
  grantExtraTime(appId: AppId, minutes: number): Promise<void>;
  getShieldState(): Promise<ShieldState[]>;
}
