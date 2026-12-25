import { describe, expect, it } from 'vitest';
import { checkLaunch } from './launchCheck';

describe('checkLaunch', () => {
  it.each([
    {},
    { LEGACY_SITE_URL: 'https://www.ynotradio.net' },
    { PUBLIC_SITE_LIVE: 'true', LEGACY_SITE_URL: 'https://php.ynotradio.net' },
  ])('allows %o', (env) => {
    expect(() => checkLaunch(env)).not.toThrow();
  });

  it.each([undefined, '', 'https://www.ynotradio.net/', 'https://ynotradio.net'])(
    'refuses to go live while PHP is at %s',
    (LEGACY_SITE_URL) => {
      expect(() => checkLaunch({ PUBLIC_SITE_LIVE: 'true', LEGACY_SITE_URL })).toThrow(
        'LEGACY_SITE_URL',
      );
    },
  );
});
