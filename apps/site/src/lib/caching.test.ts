import { describe, expect, it } from 'vitest';
import { cacheHeaders } from './caching';

const shared = (pathname: string, status = 200) =>
  cacheHeaders(pathname, status)['Netlify-CDN-Cache-Control'];

describe('cacheHeaders', () => {
  it('shares pages for a minute, and what is playing for less', () => {
    expect(shared('/')).toContain('max-age=60');
    expect(shared('/concerts')).toContain('max-age=60');
    expect(shared('/partials/now-playing')).toContain('max-age=15');
  });

  it.each(['/contact', '/contact/', '/madness', '/partials/madness'])(
    'never shares %s',
    (pathname) => {
      expect(shared(pathname)).toBeUndefined();
      expect(cacheHeaders(pathname, 200)['Cache-Control']).toBe('private, no-store');
    },
  );

  it.each([302, 404, 500])('never shares a %i', (status) => {
    expect(shared('/concerts', status)).toBeUndefined();
  });
});
