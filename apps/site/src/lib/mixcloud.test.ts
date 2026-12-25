import { describe, expect, it } from 'vitest';
import { deferMixcloudPlayers } from './mixcloud';

const player = (src: string, attributes = '') =>
  `<iframe width="100%" ${attributes} src="${src}" frameborder="0" ></iframe>`;

describe('deferMixcloudPlayers', () => {
  it('links to the show, and keeps the height and options', () => {
    const src =
      'https://www.mixcloud.com/widget/iframe/?hide_cover=1&mini=1&feed=%2Fynotradio%2Fpassport-approved-12426%2F';
    expect(deferMixcloudPlayers(`<p>New</p>${player(src, 'height="60"')}<p>Old</p>`)).toBe(
      '<p>New</p><a class="mixcloud-player" href="https://www.mixcloud.com/ynotradio/passport-approved-12426/" data-player="https://www.mixcloud.com/widget/iframe/?hide_cover=1&amp;mini=1&amp;feed=%2Fynotradio%2Fpassport-approved-12426%2F&amp;autoplay=1" data-name-url="https://api.mixcloud.com/ynotradio/passport-approved-12426/" style="height: 60px"><span aria-hidden="true">&#9654;</span> <span class="mixcloud-player__name">Passport approved 12426</span></a><p>Old</p>',
    );
  });

  it('accepts a full show address, escaped ampersands and no height', () => {
    const src =
      'https://player-widget.mixcloud.com/widget/iframe/?mini=1&amp;feed=https%3A%2F%2Fwww.mixcloud.com%2Fynotradio%2Fa-b%2F';
    const html = deferMixcloudPlayers(player(src));
    expect(html).toContain('href="https://www.mixcloud.com/ynotradio/a-b/"');
    expect(html).toContain('mini=1&amp;feed=');
    expect(html).toContain('height: 120px');
  });

  it('prefers the title the player already has', () => {
    const src = 'https://www.mixcloud.com/widget/iframe/?feed=%2Fa%2Fb%2F';
    const titled = deferMixcloudPlayers(player(src, 'title="Joey&#39;s picks"'));
    expect(titled).toContain('>Joey&#39;s picks</span></a>');
    expect(titled).not.toContain('data-name-url');
    expect(deferMixcloudPlayers(player(src, 'title="Audio player"'))).toContain('>B</span></a>');
  });

  it.each([
    'https://www.youtube.com/embed/abc',
    'https://www.mixcloud.com/widget/follow/?u=%2Fynotradio%2F',
    'https://www.mixcloud.com/widget/iframe/?hide_cover=1',
    'https://www.mixcloud.com/widget/iframe/?feed=javascript:alert(1)',
  ])('leaves %s alone', (src) => {
    expect(deferMixcloudPlayers(player(src))).toBe(player(src));
  });
});
