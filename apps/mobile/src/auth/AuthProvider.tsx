import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { identify, resetAnalytics } from '@/lib/analytics';
import { keys, readJson, remove, writeJson } from '@/lib/storage';
import type { Database } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { readAgeGate, type AgeGateRecord } from './ageGate';

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type UserRow = Database['public']['Tables']['users']['Row'];

type AuthState = {
  loading: boolean;
  session: Session | null;
  user: UserRow | null;
  profile: Profile | null;
  ageGate: AgeGateRecord | null;
  setAgeGate: (record: AgeGateRecord | null) => void;
  reloadProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  /**
   * Development-only "look around without an account" mode: everything runs
   * locally (simulator + device storage), nothing is sent to Supabase.
   */
  demo: boolean;
  startDemo: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<UserRow | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ageGate, setAgeGate] = useState<AgeGateRecord | null>(null);
  const [demo, setDemo] = useState(false);

  const loadProfile = useCallback(async (userId: string, gate: AgeGateRecord | null) => {
    const [{ data: u }, { data: p }] = await Promise.all([
      supabase.from('users').select('*').eq('id', userId).maybeSingle(),
      supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
    ]);
    // Persist the pre-signup age declaration to the profile once we have an account.
    if (p && !p.age_verified && gate?.passed) {
      const { data: updated } = await supabase
        .from('profiles')
        .update({ age_verified: true })
        .eq('user_id', userId)
        .select('*')
        .maybeSingle();
      setProfile(updated ?? p);
    } else {
      setProfile(p ?? null);
    }
    setUser(u ?? null);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const gate = await readAgeGate();
      const { data } = await supabase.auth.getSession();
      const demoOn = __DEV__ && (await readJson<boolean>(keys.demo)) === true;
      if (!mounted) return;
      setAgeGate(gate);
      setDemo(demoOn && !data.session);
      setSession(data.session);
      if (data.session) {
        identify(data.session.user.id);
        await loadProfile(data.session.user.id, gate).catch(() => undefined);
      }
      if (mounted) setLoading(false);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (next) {
        setDemo(false);
        void remove(keys.demo);
      }
      if (event === 'SIGNED_IN' && next) {
        identify(next.user.id);
        readAgeGate().then((gate) => loadProfile(next.user.id, gate)).catch(() => undefined);
      }
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        resetAnalytics();
      }
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const reloadProfile = useCallback(async () => {
    if (session) await loadProfile(session.user.id, ageGate);
  }, [session, ageGate, loadProfile]);

  const signOut = useCallback(async () => {
    setDemo(false);
    await remove(keys.demo);
    await supabase.auth.signOut();
  }, []);

  const startDemo = useCallback(async () => {
    if (!__DEV__) return;
    await writeJson(keys.demo, true);
    setDemo(true);
  }, []);

  const value = useMemo(
    () => ({ loading, session, user, profile, ageGate, setAgeGate, reloadProfile, signOut, demo, startDemo }),
    [loading, session, user, profile, ageGate, reloadProfile, signOut, demo, startDemo],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
