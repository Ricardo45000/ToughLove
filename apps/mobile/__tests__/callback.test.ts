import { describe, expect, it, jest } from '@jest/globals';

jest.mock('expo-linking', () => ({ createURL: (p: string) => `toughlove://${p}` }));

import { authRedirectUrl, parseAuthCallback } from '../src/auth/callback';

describe('email link callback', () => {
  it('builds the redirect URL', () => {
    expect(authRedirectUrl()).toBe('toughlove://auth/callback');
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
    expect(parseAuthCallback('toughlove://auth/callback?error=server_error&error_description=Boom')).toEqual({ kind: 'error', message: 'Boom' });
  });

  it('reports a link with nothing in it', () => {
    expect(parseAuthCallback('toughlove://auth/callback')).toEqual({ kind: 'none' });
  });
});
