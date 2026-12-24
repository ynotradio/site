import { describe, expect, it } from 'vitest';
import { cleanLegacyMarkup } from './legacyMarkup';

describe('cleanLegacyMarkup', () => {
  it.each([
    ['&amp;ldquo;Spooky&amp;nbsp;Action&amp;#8221;', '&ldquo;Spooky Action&#8221;'],
    ['&lt;strong&gt;Newman&lt;/strong&gt;&lt;br&gt;', '<strong>Newman</strong><br />'],
    ['<strong>Maynard</strong>),&lt;/a&gt; semi', '<strong>Maynard</strong>), semi'],
    ['&lt;font size=&quot;1&quot;&gt;Ed. note&lt;/font&gt;', 'Ed. note'],
    ['<p>&lt;em&gt;One</p><p>Two&lt;/em&gt;</p>', '<p>One</p><p>Two</p>'],
    ['Replay&lt;!--ft. &lt;b&gt;X&lt;/b&gt;--&gt;', 'Replay'],
  ])('cleans %s', (input, expected) => {
    expect(cleanLegacyMarkup(input)).toBe(expected);
  });

  it.each(['I &lt;3 this', '&lt;script&gt;x&lt;/script&gt;', '&amp;lt;script&amp;gt;'])(
    'never creates markup from %s',
    (input) => {
      expect(cleanLegacyMarkup(input)).not.toMatch(/</);
    },
  );
});
