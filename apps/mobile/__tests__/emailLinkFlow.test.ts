import { describe, expect, it, jest } from '@jest/globals';

jest.mock('expo-constants', () => ({ __esModule: true, default: { executionEnvironment: 'bare' }, ExecutionEnvironment: { Bare: 'bare', Standalone: 'standalone', StoreClient: 'storeClient' } }));

import { emailLinkFlow } from '../src/lib/emailLinkFlow';

describe('email link flow', () => {
  it('uses PKCE in real builds and the implicit flow only in Expo Go', () => {
    expect(emailLinkFlow('standalone')).toBe('pkce');
    expect(emailLinkFlow('bare')).toBe('pkce');
    expect(emailLinkFlow('storeClient')).toBe('implicit');
  });
});
