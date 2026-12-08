import { describe, expect, it, jest } from '@jest/globals';

jest.mock('expo-linking', () => ({ createURL: (p: string) => `toughlove://${p}` }));

import { authRedirectUrl, buildAuthRedirect, parseAuthCallback } from '../src/auth/callback';

describe('email link callback', () => {
  it('builds the redirect URL', () => {
    expect(authRedirectUrl()).toBe('https://toughlove.ric4rdo-da-silva.workers.dev/auth/callback?to=toughlove%3A%2F%2Fauth%2Fcallback');
    expect(buildAuthRedirect('https://x.dev/cb?a=1', 'exp://1.2.3.4:8081/--/auth/callback')).toBe(
      'https://x.dev/cb?a=1&to=exp%3A%2F%2F1.2.3.4%3A8081%2F--%2Fauth%2Fcallback',
    );
  });

  it('reads the PKCE code from the query or route params', () => {
    expect(parseAuthCallback('toughlove://auth/callback?code=abc-123')).toEqual({ kind: 'code', code: 'abc-123' });
    expect(parseAuthCallback(null, { code: ['xyz'] })).toEqual({ kind: 'code', code: 'xyz' });
    expect(parseAuthCallback('exp://192.168.1.5:8081/--/auth/callback?code=e1')).toEqual({ kind: 'code', code: 'e1' });
  });

  it('turns Supabase errors (query or #fragment) into friendly messages', () => {
    expect(parseAuthCallback('toughlove://auth/callback#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid')).toEqual({
      kind: 'error',
      message: 'That link has expired. Ask for a new one.',
    });
    expect(parseAuthCallback('toughlove://auth/callback?error=server_error&error_description=Boom')).toEqual({ kind: 'error', message: 'Sign-in failed. Please try again.' });
  });

  it('reads an implicit-flow session from the #fragment (Expo Go)', () => {
    const link = 'exp://u.expo.dev/p/--/auth/callback#access_token=at&expires_in=3600&refresh_token=rt&token_type=bearer&type=magiclink';
    expect(parseAuthCallback(link, {}, 'implicit')).toEqual({
      kind: 'tokens',
      accessToken: 'at',
      refreshToken: 'rt',
    });
    // Expo Go drops the #fragment, so the website moves the session into the query.
    expect(parseAuthCallback('exp://u.expo.dev/p/--/auth/callback?access_token=at&refresh_token=rt', {}, 'implicit')).toEqual({
      kind: 'tokens',
      accessToken: 'at',
      refreshToken: 'rt',
    });
    expect(parseAuthCallback('exp://u.expo.dev/p/--/auth/callback#access_token=at', {}, 'implicit')).toEqual({ kind: 'none' });
  });

  it('ignores session tokens in store builds (PKCE), so a crafted link cannot swap accounts', () => {
    expect(parseAuthCallback('toughlove://auth/callback#access_token=at&refresh_token=rt', {}, 'pkce')).toEqual({ kind: 'none' });
    expect(parseAuthCallback('toughlove://auth/callback#access_token=at&refresh_token=rt')).toEqual({ kind: 'none' });
  });

  it('falls back across URL sources and query/#fragment', () => {
    // The live link event came empty, the launch URL had the session.
    expect(parseAuthCallback(['exp://u.expo.dev/p/--/auth/callback', 'exp://u.expo.dev/p/--/auth/callback#access_token=at&refresh_token=rt'], {}, 'implicit')).toEqual({
      kind: 'tokens',
      accessToken: 'at',
      refreshToken: 'rt',
    });
    // Code in one place, nothing elsewhere; empty router params don't hide it.
    expect(parseAuthCallback([null, 'toughlove://auth/callback#code=c1'], { code: '' })).toEqual({ kind: 'code', code: 'c1' });
    // Same value in both parts (the website mirrors them): read once.
    expect(parseAuthCallback('toughlove://auth/callback?code=c2#code=c2')).toEqual({ kind: 'code', code: 'c2' });
  });

  it('uses one link whole: a stale launch URL never overrides or mixes with the live one', () => {
    const live = 'toughlove://auth/callback?code=fresh';
    const stale = 'toughlove://auth/callback#error=access_denied&error_code=otp_expired';
    expect(parseAuthCallback([live, stale])).toEqual({ kind: 'code', code: 'fresh' });
    // Tokens split across two links are not combined.
    expect(parseAuthCallback(['exp://x/--/auth/callback?access_token=a', 'exp://x/--/auth/callback?refresh_token=r'], {}, 'implicit')).toEqual({ kind: 'none' });
  });

  it('reports a link with nothing in it', () => {
    expect(parseAuthCallback('toughlove://auth/callback')).toEqual({ kind: 'none' });
  });
});
