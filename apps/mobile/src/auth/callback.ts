import * as Linking from 'expo-linking';
import { env } from '@/lib/env';
import { t, type TKey } from '@/i18n';
import { emailLinkFlow } from '@/lib/emailLinkFlow';

/**
 * Email sign-in link support. Supabase's free plan won't let us edit email
 * templates without custom SMTP, so its default email carries a sign-in link
 * (not a 6-digit code). With the PKCE flow, that link redirects to
 * `toughlove://auth/callback?code=…` (or `exp://…/--/auth/callback` in Expo Go),
 * and the app exchanges the code for a session. The code verifier lives in
 * this app's storage, so the link must be opened on the same phone.
 *
 * The email link goes through a small https page on our website first
 * (`/auth/callback?to=<deep link>`). Mail apps open https links reliably, and
 * the page then hands the code to the app. That also means Supabase only has
 * to allow one https URL, not every Expo Go address.
 */
export const AUTH_CALLBACK_PATH = 'auth/callback';

/** Where Supabase should send the user after they tap the email link. */
export function authRedirectUrl(): string {
  return buildAuthRedirect(env.authLinkUrl, Linking.createURL(AUTH_CALLBACK_PATH));
}

/** `https://site/auth/callback?to=<deep link>` */
export function buildAuthRedirect(pageUrl: string, deepLink: string): string {
  return `${pageUrl}${pageUrl.includes('?') ? '&' : '?'}to=${encodeURIComponent(deepLink)}`;
}

export type CallbackResult =
  | { kind: 'code'; code: string }
  /** Implicit flow (Expo Go only): the link carries the session itself. */
  | { kind: 'tokens'; accessToken: string; refreshToken: string }
  | { kind: 'error'; message: string }
  | { kind: 'none' };

const FRIENDLY: Record<string, TKey> = {
  otp_expired: 'auth.linkExpired',
  access_denied: 'auth.linkInvalid',
};

/**
 * Reads `code` or an error from the query string and/or the #fragment of the callback URL.
 * Session tokens in a link are only accepted when this build uses the implicit flow
 * (Expo Go). Store builds use PKCE, so tokens there can only come from a crafted
 * link that would sign the phone into someone else's account.
 */
export function parseAuthCallback(
  url: string | null | undefined | readonly (string | null | undefined)[],
  routeParams: Record<string, string | string[] | undefined> = {},
  flow: 'pkce' | 'implicit' = emailLinkFlow(),
): CallbackResult {
  // Fallbacks: the same link can reach us several ways (a live link event, the
  // URL the app was launched with, router params), and a value may sit in the
  // query or the #fragment, since some openers (Expo Go) drop the fragment.
  // Sources are tried in that order and the first one that holds a result is
  // used whole: values from two different links are never mixed, so a stale
  // launch URL can't override or block a fresh link.
  const urls = (Array.isArray(url) ? url : [url]).filter((u): u is string => typeof u === 'string' && u.length > 0);
  const sources = urls.map(paramsFromUrl);
  const route = new URLSearchParams();
  for (const [k, v] of Object.entries(routeParams)) {
    const value = Array.isArray(v) ? v[0] : v;
    if (typeof value === 'string' && value) route.set(k, value);
  }
  sources.splice(Math.min(1, sources.length), 0, route); // live URL, router params, then the rest
  for (const params of sources) {
    const result = resultFrom(params, flow);
    if (result.kind !== 'none') return result;
  }
  return { kind: 'none' };
}

/** Query and #fragment of one URL; the query wins when both hold a key. */
function paramsFromUrl(u: string): URLSearchParams {
  const params = new URLSearchParams();
  const [beforeHash, hash] = u.split('#', 2);
  const query = beforeHash?.includes('?') ? beforeHash.slice(beforeHash.indexOf('?') + 1) : '';
  for (const part of [query, hash ?? '']) new URLSearchParams(part).forEach((v, k) => {
    if (!params.has(k)) params.set(k, v);
  });
  return params;
}

function resultFrom(params: URLSearchParams, flow: 'pkce' | 'implicit'): CallbackResult {
  const errorCode = params.get('error_code') ?? params.get('error');
  if (errorCode) {
    // Never show text taken from the link itself: anyone can craft one.
    return { kind: 'error', message: t(FRIENDLY[errorCode] ?? 'auth.failed') };
  }
  const code = params.get('code');
  if (code) return { kind: 'code', code };
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (flow === 'implicit' && accessToken && refreshToken) return { kind: 'tokens', accessToken, refreshToken };
  return { kind: 'none' };
}
