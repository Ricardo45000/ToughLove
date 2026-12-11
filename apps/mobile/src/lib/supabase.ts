import 'react-native-url-polyfill/auto';
import './cryptoPolyfill';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import { emailLinkFlow } from './emailLinkFlow';
import { env } from './env';
import { secureSessionStorage } from './secureSessionStorage';
import type { Database } from './database.types';

export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    storage: secureSessionStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: emailLinkFlow(),
  },
});

// Only refresh tokens while foregrounded (Supabase's recommended RN setup).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
