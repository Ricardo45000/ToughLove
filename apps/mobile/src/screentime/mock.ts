import type { AppId } from '@/config/schema';
import type { DailyUsage, LimitSpec, PermissionKind, PermissionStatus, ScreenTimeModule, ShieldState } from './types';

/**
 * In-memory implementation for Expo Go, simulators and tests. Deterministic
 * fake usage so cards and comparisons can be developed before native modules.
 */
export function createMockScreenTime(): ScreenTimeModule {
  const permissions = new Map<PermissionKind, PermissionStatus>();
  const shields = new Map<AppId, ShieldState>();
  let limit: LimitSpec | null = null;

  const seeded = (date: string, appId: AppId) => {
    let h = 0;
    for (const c of date + appId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return 10 + (h % 70);
  };

  return {
    platform: 'mock',
    requiredPermissions: () => ['screen_time'],
    getPermissionStatus: async (kind) => permissions.get(kind) ?? 'not_determined',
    requestPermission: async (kind) => {
      permissions.set(kind, 'granted');
      return 'granted';
    },
    selectApps: async (appIds) => ({ selected: appIds }),
    setLimit: async (spec) => {
      limit = spec;
    },
    clearLimits: async () => {
      limit = null;
      shields.clear();
    },
    getUsage: async (from, to) => {
      const out: DailyUsage[] = [];
      const appIds: AppId[] = limit?.mode === 'group' ? limit.appIds : limit?.limits.map((l) => l.appId) ?? ['instagram', 'tiktok'];
      for (let d = new Date(`${from}T12:00:00`); d <= new Date(`${to}T12:00:00`); d.setDate(d.getDate() + 1)) {
        const date = d.toISOString().slice(0, 10);
        out.push({ date, apps: appIds.map((appId) => ({ appId, minutes: seeded(date, appId) })) });
      }
      return out;
    },
    shieldApp: async (appId) => {
      shields.set(appId, { appId, shielded: true, reason: 'manual', extraMinutesRemaining: 0 });
    },
    unshieldApp: async (appId) => {
      shields.delete(appId);
    },
    grantExtraTime: async (appId, minutes) => {
      shields.set(appId, { appId, shielded: false, reason: null, extraMinutesRemaining: minutes });
    },
    getShieldState: async () => [...shields.values()],
  };
}
