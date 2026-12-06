import { describe, expect, it } from '@jest/globals';
import { DEFAULT_CONFIG } from '../src/config/defaults';
import { appsLabel, serverAppId, serverUsage } from '../src/experience/apps';

describe('apps', () => {
  it('labels short and long app lists', () => {
    expect(appsLabel(['Instagram'])).toBe('Instagram');
    expect(appsLabel(['Instagram', 'TikTok'])).toBe('Instagram and TikTok');
    expect(appsLabel(['Instagram', 'TikTok', 'YouTube'])).toBe('Instagram, TikTok and YouTube');
    expect(appsLabel(['Instagram', 'TikTok', 'YouTube', 'X', 'Reddit'])).toBe('Instagram, TikTok and 3 more');
  });
  it('keeps private apps out of the server data', () => {
    expect(serverAppId(DEFAULT_CONFIG, 'instagram')).toBe('instagram');
    expect(serverAppId(DEFAULT_CONFIG, 'reddit')).toBe('other');
    expect(serverAppId(DEFAULT_CONFIG, 'unknown_app')).toBe('other');
    expect(serverUsage(DEFAULT_CONFIG, { instagram: 10, reddit: 5, snapchat: 7 })).toEqual({ instagram: 10, other: 12 });
  });
});
