import Constants, { ExecutionEnvironment } from 'expo-constants';

/**
 * Store builds use PKCE: the email link brings back ?code=…, which only works
 * with the one-time key this app saved when it asked for the email.
 * Expo Go (testing only) uses the implicit flow: the link carries the session
 * itself (#access_token=…). Expo Go can open a link in a fresh copy of the app
 * that never saw that key ("code verifier missing"), so PKCE fails there.
 */
export function emailLinkFlow(env: string = Constants.executionEnvironment): 'pkce' | 'implicit' {
  return env === ExecutionEnvironment.StoreClient ? 'implicit' : 'pkce';
}
