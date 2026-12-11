import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';
import { resetAnalytics, track } from '@/lib/analytics';
import { env } from '@/lib/env';
import { keys, remove } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import { authRedirectUrl } from './callback';
import { t } from '@/i18n';

/** Discriminated result so screens never need try/catch. */
export type AuthResult = { ok: true } | { ok: false; cancelled: boolean; message: string };

const fail = (message: string, cancelled = false): AuthResult => ({ ok: false, cancelled, message });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isValidEmail = (email: string) => EMAIL_RE.test(email.trim());

/**
 * Step 1 of email sign-in. The email contains a sign-in link (default
 * Supabase template) and, once custom SMTP + our template are set up, a
 * 6-digit code as well. Either one completes sign-in.
 */
export async function sendEmailCode(email: string): Promise<AuthResult> {
  const clean = email.trim().toLowerCase();
  if (!isValidEmail(clean)) return fail(t('auth.badEmail'));
  track('sign_in_started', { method: 'email' });
  const { error } = await supabase.auth.signInWithOtp({ email: clean, options: { shouldCreateUser: true, emailRedirectTo: authRedirectUrl() } });
  if (error) {
    track('sign_in_failed', { method: 'email', code: error.code ?? 'unknown' });
    if (error.code === 'over_email_send_rate_limit') {
      // Project-wide cap on Supabase's built-in email sender (a few per hour), not this user's fault.
      return fail(t('auth.emailLimit'));
    }
    return fail(error.status === 429 ? t('auth.tooMany') : t('auth.sendFailed'));
  }
  return { ok: true };
}

/** Password sign-in, only for store review accounts listed in config (auth.reviewEmails). */
export async function signInWithPassword(email: string, password: string): Promise<AuthResult> {
  track('sign_in_started', { method: 'password' });
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) {
    track('sign_in_failed', { method: 'password', code: error.code ?? 'unknown' });
    return fail(error.status === 400 ? t('auth.badPassword') : t('auth.signInFailed'));
  }
  track('sign_in_succeeded', { method: 'password' });
  return { ok: true };
}

/** Completes sign-in from the email link (PKCE code from the callback URL). */
export async function completeEmailLink(code: string): Promise<AuthResult> {
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    track('sign_in_failed', { method: 'email', code: error.code ?? 'unknown' });
    return fail(t('auth.linkFailed'));
  }
  track('sign_in_succeeded', { method: 'email' });
  return { ok: true };
}

/**
 * Completes sign-in from an implicit-flow email link (Expo Go only; the callback
 * parser rejects tokens in store builds). setSession checks the tokens are real,
 * not whose account they belong to, so never call it while signed in.
 */
export async function completeEmailLinkTokens(accessToken: string, refreshToken: string): Promise<AuthResult> {
  const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  if (error) {
    track('sign_in_failed', { method: 'email', code: error.code ?? 'unknown' });
    return fail(t('auth.linkFailed'));
  }
  track('sign_in_succeeded', { method: 'email' });
  return { ok: true };
}

/** Step 2 of email sign-in, when the email shows a 6-digit code. */
export async function verifyEmailCode(email: string, code: string): Promise<AuthResult> {
  const token = code.replace(/\D/g, '');
  if (token.length !== 6) return fail(t('auth.codeLength'));
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token, type: 'email' });
  if (error) {
    track('sign_in_failed', { method: 'email', code: error.code ?? 'unknown' });
    return fail(t('auth.codeFailed'));
  }
  track('sign_in_succeeded', { method: 'email' });
  return { ok: true };
}

export async function isAppleSignInAvailable(): Promise<boolean> {
  return Platform.OS === 'ios' && (await AppleAuthentication.isAvailableAsync());
}

/** Native Sign in with Apple → Supabase ID-token exchange with a hashed nonce. */
export async function signInWithApple(): Promise<AuthResult> {
  track('sign_in_started', { method: 'apple' });
  try {
    const rawNonce = Crypto.randomUUID();
    const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashedNonce,
    });
    if (!credential.identityToken) return fail(t('auth.appleNoToken'));
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken, nonce: rawNonce });
    if (error) {
      track('sign_in_failed', { method: 'apple', code: error.code ?? 'unknown' });
      return fail(t('auth.appleFailed'));
    }
    track('sign_in_succeeded', { method: 'apple' });
    return { ok: true };
  } catch (e) {
    const code = (e as { code?: string }).code ?? 'unknown';
    if (code === 'ERR_REQUEST_CANCELED') return fail('', true);
    track('sign_in_failed', { method: 'apple', code });
    return fail(t('auth.appleFailed'));
  }
}

let googleConfigured = false;

/** Native Google Sign-In → Supabase ID-token exchange. Lazy-loaded so Expo Go/web don't crash. */
export async function signInWithGoogle(): Promise<AuthResult> {
  if (!env.googleWebClientId) return fail(t('auth.googleMissing'));
  track('sign_in_started', { method: 'google' });
  try {
    const { GoogleSignin, isErrorWithCode, statusCodes } = await import('@react-native-google-signin/google-signin');
    if (!googleConfigured) {
      GoogleSignin.configure({ webClientId: env.googleWebClientId, iosClientId: env.googleIosClientId, scopes: ['email'] });
      googleConfigured = true;
    }
    try {
      if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      if (response.type !== 'success') return fail('', true);
      const idToken = response.data.idToken;
      if (!idToken) return fail(t('auth.googleNoToken'));
      const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: idToken });
      if (error) {
        track('sign_in_failed', { method: 'google', code: error.code ?? 'unknown' });
        return fail(t('auth.googleFailed'));
      }
      track('sign_in_succeeded', { method: 'google' });
      return { ok: true };
    } catch (e) {
      if (isErrorWithCode(e) && e.code === statusCodes.SIGN_IN_CANCELLED) return fail('', true);
      throw e;
    }
  } catch (e) {
    track('sign_in_failed', { method: 'google', code: (e as { code?: string }).code ?? 'unknown' });
    return fail(t('auth.googleFailed'));
  }
}

/**
 * For Sign in with Apple accounts, Apple requires revoking the user's token on
 * deletion. That needs a fresh authorization code, so Apple asks once more.
 * Cancelling doesn't stop the deletion.
 */
async function appleAuthorizationCode(): Promise<string | undefined> {
  if (Platform.OS !== 'ios') return undefined;
  const { data } = await supabase.auth.getUser();
  if (!data.user?.identities?.some((i) => i.provider === 'apple')) return undefined;
  try {
    const credential = await AppleAuthentication.signInAsync({ requestedScopes: [] });
    return credential.authorizationCode ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * Calls the delete-account Edge Function (account, all rows, Apple token,
 * analytics profile), then removes everything this account left on the phone.
 */
export async function deleteAccount(): Promise<AuthResult> {
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  const appleCode = await appleAuthorizationCode();
  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST', body: appleCode ? { appleAuthorizationCode: appleCode } : {} });
  if (error) return fail(t('auth.deleteFailed'));
  // Sign out first, so this account's store unmounts and can't write its data
  // back after the removal.
  resetAnalytics();
  await supabase.auth.signOut({ scope: 'local' });
  if (userId) await remove(keys.experience(userId));
  return { ok: true };
}
