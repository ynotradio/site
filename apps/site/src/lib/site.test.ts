import { describe, expect, it } from 'vitest';
import { contentUrl, customPagePath, PORTED_ROUTES, redirectFor, siteHref } from './site';

describe('siteHref', () => {
  it.each([
    ['index.php', '/'],
    ['concerts.php', '/concerts'],
    ['auth_login.php', 'https://www.ynotradio.net/auth_login.php'],
  ])('%s → %s', (file, href) => {
    expect(siteHref(file)).toBe(href);
  });
});

describe('redirectFor', () => {
  it.each([
    ['/index.php', '/'],
    ['/pages.php?page=top225of2025', '/pages?page=top225of2025'],
    ['/nerds', '/pages?page=words-with-nerds'],
    ['/nerds.php', '/pages?page=words-with-nerds'],
    ['/auth_login.php?id=2', 'https://www.ynotradio.net/auth_login.php?id=2'],
    ['/images/joey3d.jpg', 'https://www.ynotradio.net/images/joey3d.jpg'],
    ['/DeeJays.php', '/deejays'],
    ['/Concerts', '/concerts'],
    ['/ondemand/?sort=date', '/ondemand?sort=date'],
    ['/index', '/'],
    ['/index.php/', '/'],
    ['/madness_view', 'https://www.ynotradio.net/madness_view.php'],
    ['/unknown/', null],
    ['/partials/now-playing', null],
    ['/pages?page=top225of2025', null],
    ['/', null],
    ['//evil.example/x.php', null],
  ])('%s → %s', (from, to) => {
    const [pathname, query] = from.split('?');
    expect(redirectFor({ pathname, search: query ? `?${query}` : '' })).toBe(to);
  });
});

describe('customPagePath', () => {
  it.each([
    ['rodney-anonymous', '/rodney'],
    ['top225of2025', '/pages?page=top225of2025'],
  ])('%s → %s', (slug, path) => {
    expect(customPagePath(slug)).toBe(path);
    expect(PORTED_ROUTES).toContain(path.split('?')[0]);
  });
});

describe('contentUrl', () => {
  it.each([
    ['donate.php', '/donate'],
    ['pages.php?page=shows', '/pages?page=shows'],
    ['nerds.php', '/pages?page=words-with-nerds'],
    ['images/rodney.png', 'https://www.ynotradio.net/images/rodney.png'],
    ['/concerts', '/concerts'],
    ['https://www.mixcloud.com/a?b=1', 'https://www.mixcloud.com/a?b=1'],
    ['javascript:alert(1)', ''],
    ['//evil.example', ''],
    ['', ''],
    [null, ''],
  ])('%s → %s', (value, url) => {
    expect(contentUrl(value)).toBe(url);
  });
});
