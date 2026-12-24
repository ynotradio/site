import { describe, expect, it } from 'vitest';
import { PORTED_ROUTES, redirectFor, siteHref } from './site';

describe('redirectFor', () => {
  it.each([
    ['/pages.php?page=top225of2025', '/pages?page=top225of2025'],
    ['/nerds', '/pages?page=words-with-nerds'],
    ['/nerds.php', '/pages?page=words-with-nerds'],
    ['/madness.php?id=2', 'https://www.ynotradio.net/madness.php?id=2'],
    ['/images/joey3d.jpg', 'https://www.ynotradio.net/images/joey3d.jpg'],
    ['/pages?page=top225of2025', null],
    ['/', null],
    ['//evil.example/x.php', null],
  ])('%s → %s', (from, to) => {
    const [pathname, query] = from.split('?');
    expect(redirectFor({ pathname, search: query ? `?${query}` : '' })).toBe(to);
  });
});

describe('siteHref', () => {
  it('sends unported pages to the PHP site', () => {
    expect(siteHref('index.php')).toBe('https://www.ynotradio.net/index.php');
  });

  it('keeps ported pages on this app', () => {
    PORTED_ROUTES.add('/example');
    expect(siteHref('example.php')).toBe('/example');
    PORTED_ROUTES.delete('/example');
  });
});
