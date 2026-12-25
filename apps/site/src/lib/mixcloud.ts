import { escapeHtml } from './escapeHtml';

const PLAYER =
  /<iframe\b[^>]*?\bsrc="((?:https?:)?\/\/(?:www|player-widget)\.mixcloud\.com\/widget\/iframe\/[^"]*)"[^>]*>\s*<\/iframe>/gi;
const DEFAULT_HEIGHT = 120;

/** "/ynotradio/passport-approved-12426/" → "Passport approved 12426", until the page loads its name. */
const showName = (feed: string): string => {
  const words = (feed.split('/').filter(Boolean).pop() ?? '').replace(/-+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const playerLink = (iframe: string, src: string): string => {
  const url = new URL(src.replace(/&amp;/g, '&').replace(/^\/\//, 'https://'));
  const feed = url.searchParams.get('feed');
  if (!feed) return iframe;

  const show = new URL(feed, 'https://www.mixcloud.com');
  if (!/^https?:$/.test(show.protocol)) return iframe;

  const ownTitle = /\btitle="([^"]*)"/i.exec(iframe)?.[1];
  const hasOwnTitle = ownTitle && ownTitle !== 'Audio player';
  const title = hasOwnTitle ? ownTitle : escapeHtml(showName(show.pathname));
  const nameUrl = hasOwnTitle
    ? ''
    : ` data-name-url="${escapeHtml(`https://api.mixcloud.com${show.pathname}`)}"`;
  const height = Number(/\bheight="(\d+)"/i.exec(iframe)?.[1]) || DEFAULT_HEIGHT;
  url.searchParams.set('autoplay', '1');
  return `<a class="mixcloud-player" href="${escapeHtml(show.href)}" data-player="${escapeHtml(url.href)}"${nameUrl} style="height: ${height}px"><span aria-hidden="true">&#9654;</span> <span class="mixcloud-player__name">${title}</span></a>`;
};

/**
 * Mixcloud players download megabytes of audio before anyone presses play, and some pages have
 * more than thirty. This swaps each for a link that scripts/mixcloudPlayers.ts turns into the player.
 */
export const deferMixcloudPlayers = (html: string): string => html.replace(PLAYER, playerLink);
