import { describe, expect, it, vi } from 'vitest';
import { hasPreviewAccess, isSiteLive } from './previewGate';

const basic = (credentials: string) => `Basic ${Buffer.from(credentials).toString('base64')}`;

describe('hasPreviewAccess', () => {
  it('accepts the password with any username, including passwords with colons', () => {
    expect(hasPreviewAccess(basic('anyone:se:cret'), 'se:cret')).toBe(true);
  });

  it.each([
    ['no header', null],
    ['a wrong password', basic('anyone:nope')],
    ['no password', basic('anyone')],
    ['another scheme', 'Bearer secret'],
  ])('rejects %s', (_label, header) => {
    expect(hasPreviewAccess(header, 'secret')).toBe(false);
  });

  it('stays closed when no password is configured', () => {
    expect(hasPreviewAccess(basic('anyone:'), undefined)).toBe(false);
    expect(hasPreviewAccess(basic('anyone:'), '')).toBe(false);
  });
});

describe('isSiteLive', () => {
  it('needs an explicit "true"', () => {
    vi.stubEnv('PUBLIC_SITE_LIVE', '1');
    expect(isSiteLive()).toBe(false);
    vi.stubEnv('PUBLIC_SITE_LIVE', 'true');
    expect(isSiteLive()).toBe(true);
  });
});
