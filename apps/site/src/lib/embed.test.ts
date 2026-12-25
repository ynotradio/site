import { describe, expect, it } from 'vitest';
import { embedHtml } from './embed';

describe('embedHtml', () => {
  it.each([
    ['https://www.mixcloud.com/ynotradio/a-show/', 'embed--mixcloud', 120],
    ['https://www.opendrive.com/player/248106254_aQ0GF', 'embed--opendrive', 60],
    ['https://docs.google.com/forms/d/1/viewform', 'embed--generic', 152],
  ])('sizes the player for %s', (url, className, height) => {
    const html = embedHtml({ url });
    expect(html).toContain(`class="embed ${className}"`);
    expect(html).toContain(`height="${height}"`);
  });

  it('shrinks the mini player', () => {
    const url = 'https://www.mixcloud.com/ynotradio/a-show/';
    expect(embedHtml({ url, miniPlayer: true })).toContain('height="60"');
  });

  it('wraps videos so they keep their shape', () => {
    const html = embedHtml({ url: 'https://youtu.be/dQw4w9WgXcQ' });
    expect(html).toMatch(/^<div class="embed embed--video">/);
    expect(html).toContain('src="https://www.youtube.com/embed/dQw4w9WgXcQ"');
  });

  it('follows the editor’s layout and height', () => {
    const url = 'https://example.com/widget';
    expect(embedHtml({ url, layoutOverride: 'video' })).toContain('embed--video');
    expect(embedHtml({ url, layoutOverride: 'audio', heightOverride: 300 })).toContain(
      'height="300"',
    );
  });

  it('escapes the address and caption', () => {
    const html = embedHtml({ url: 'https://example.com/?a="><script>', caption: '<b>"Hi"' });
    expect(html).not.toMatch(/<script|<b>/);
    expect(html).toContain('<p class="embed-caption">&lt;b&gt;&quot;Hi&quot;</p>');
  });

  it.each(['', null, 'javascript:alert(1)', 'https://'])('ignores %s', (url) => {
    expect(embedHtml({ url })).toBe('');
  });
});
