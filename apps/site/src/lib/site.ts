export const LEGACY_SITE_URL = (process.env.LEGACY_SITE_URL ?? 'https://www.ynotradio.net').replace(
  /\/$/,
  '',
);

/** Routes this app serves. Everything else links to the PHP site until it is ported. */
export const PORTED_ROUTES = new Set([
  '/',
  '/aboutus',
  '/cdoftheweek',
  '/concerts',
  '/contact',
  '/contests',
  '/deejays',
  '/donate',
  '/madness',
  '/mobile',
  '/music',
  '/ondemand',
  '/pages',
  '/rodney',
  '/schedule',
  '/shows',
  '/top11',
  '/y100rocks',
  '/yearendpoll',
  '/yearendstaffpicks',
  '/ymail',
]);

/** Short addresses for custom pages. */
const SHORTCUTS = new Map([
  ['/nerds', '/pages?page=words-with-nerds'],
  ['/quarantine', '/pages?page=quarantine-takeovers'],
  ['/recordstoreday', '/pages?page=record-store-day-download'],
  ['/top1000', '/pages?page=top1000'],
  ['/y100', '/pages?page=y100-20-years-gone'],
]);

const toRoute = (phpFile: string) =>
  phpFile === 'index.php' ? '/' : `/${phpFile.replace(/\.php$/, '')}`;

/** `concerts.php` → `/concerts` here if ported, else the PHP URL. */
export const siteHref = (phpFile: string): string => {
  const route = toRoute(phpFile);
  return PORTED_ROUTES.has(route) ? route : `${LEGACY_SITE_URL}/${phpFile}`;
};

/** Where an old address now lives, or null. Content and bookmarks still use `.php` links. */
export const redirectFor = ({ pathname, search }: Pick<URL, 'pathname' | 'search'>) => {
  const shortcut = SHORTCUTS.get(pathname.replace(/\.php$/, ''));
  if (shortcut) return shortcut;
  if (/^\/[\w-]+\.php$/.test(pathname)) return siteHref(pathname.slice(1)) + search;
  if (/^\/(images|imgs)\//.test(pathname)) return LEGACY_SITE_URL + pathname;
  return null;
};

/** An address an editor typed, such as `donate.php`. Empty if it isn't a web address. */
export const contentUrl = (value: string | null | undefined): string => {
  if (!value || !URL.canParse(value, LEGACY_SITE_URL)) return '';
  if (/^https?:\/\//i.test(value)) return value;
  const url = new URL(value, LEGACY_SITE_URL);
  if (url.origin !== new URL(LEGACY_SITE_URL).origin) return '';
  return redirectFor(url) ?? url.pathname + url.search + url.hash;
};

export const NAV = [
  ['index.php', 'Home'],
  ['concerts.php', 'Concerts'],
  ['top11.php', 'Top 11 @ 11'],
  ['music.php', 'New Music'],
  ['schedule.php', 'Schedule'],
  ['deejays.php', 'Dee Jays'],
  ['ondemand.php', 'On Demand'],
  ['cdoftheweek.php', 'CD of The Week'],
  ['ymail.php', 'Y-Mail'],
  ['donate.php', 'Donate'],
].map(([file, title]) => ({ href: siteHref(file), route: toRoute(file), title }));
