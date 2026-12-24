import { describe, expect, it } from 'vitest';
import { NAV, siteHref } from './site';

describe('siteHref', () => {
  it('keeps ported routes on this app', () => {
    expect(siteHref('concerts.php')).toBe('/concerts');
  });

  it('sends everything else to the PHP site', () => {
    expect(siteHref('top11.php')).toBe('https://www.ynotradio.net/top11.php');
  });

  it('builds the PHP nav in order', () => {
    expect(NAV.map((n) => n.title)).toEqual([
      'Home',
      'Concerts',
      'Top 11 @ 11',
      'New Music',
      'Schedule',
      'Dee Jays',
      'On Demand',
      'CD of The Week',
      'Y-Mail',
      'Donate',
    ]);
  });
});
