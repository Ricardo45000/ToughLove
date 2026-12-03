import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getConfigVariant, track } from '@/lib/analytics';
import { DEFAULT_CONFIG } from './defaults';
import { resolveConfig } from './merge';
import { fetchOverride, readCachedOverride } from './remote';
import type { AppConfig } from './schema';

type ConfigState = {
  config: AppConfig;
  variant: string;
  source: 'remote' | 'defaults';
  /** True once cache has been read — the UI can render with no network wait. */
  ready: boolean;
  refresh: () => Promise<void>;
};

const ConfigContext = createContext<ConfigState | null>(null);

/**
 * Startup order (Doherty threshold: never block first paint on the network):
 *  1. Render with bundled defaults immediately.
 *  2. Apply the cached remote override from the last session (fast, offline).
 *  3. Fetch the PostHog-assigned variant + fresh override in the background.
 */
export function ConfigProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<ConfigState, 'refresh'>>({
    config: DEFAULT_CONFIG,
    variant: 'default',
    source: 'defaults',
    ready: false,
  });

  const apply = (variant: string, overrides: unknown, report: boolean) => {
    const result = resolveConfig(DEFAULT_CONFIG, overrides);
    if (report) track('config_resolved', { source: result.source, variant, ...(result.error ? { error: result.error.slice(0, 200) } : {}) });
    setState({ config: result.config, variant, source: result.source, ready: true });
  };

  const refresh = async () => {
    const variant = await getConfigVariant();
    const fresh = await fetchOverride(variant);
    if (fresh) apply(fresh.variant, fresh.overrides, true);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = await readCachedOverride();
      if (cancelled) return;
      if (cached && cached.schemaVersion === DEFAULT_CONFIG.schemaVersion) apply(cached.variant, cached.overrides, false);
      else setState((s) => ({ ...s, ready: true }));
      await refresh().catch(() => undefined);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(() => ({ ...state, refresh }), [state]); // eslint-disable-line react-hooks/exhaustive-deps
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig(): ConfigState {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig must be used inside <ConfigProvider>');
  return ctx;
}
