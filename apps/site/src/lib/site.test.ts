import { describe, expect, it } from 'vitest';
import { PORTED_ROUTES, siteHref } from './site';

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
