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

/** Custom pages with an address of their own. */
const CUSTOM_PAGE_ROUTES = new Map([
  ['contests', '/contests'],
  ['donate', '/donate'],
  ['rodney-anonymous', '/rodney'],
  ['shows', '/shows'],
  ['y100-rocks', '/y100rocks'],
]);

export const customPagePath = (slug: string): string =>
  CUSTOM_PAGE_ROUTES.get(slug) ?? `/pages?page=${encodeURIComponent(slug)}`;

const toRoute = (phpFile: string) =>
  phpFile === 'index.php' ? '/' : `/${phpFile.replace(/\.php$/, '')}`;

/** `concerts.php` → `/concerts` here if ported, else the PHP URL. */
export const siteHref = (phpFile: string): string => {
  const route = toRoute(phpFile);
  return PORTED_ROUTES.has(route) ? route : `${LEGACY_SITE_URL}/${phpFile}`;
};

/** PHP pages with no version here. They also answer without `.php`. */
const LEGACY_ROUTES = new Set([
  '/auth_login',
  '/auth_logout',
  '/callback',
  '/madness_sandbox',
  '/madness_view',
]);

/**
 * Where an old address now lives, or null. Content and bookmarks still use `.php` links, and some
 * have capital letters or a trailing slash.
 */
export const redirectFor = ({ pathname, search }: Pick<URL, 'pathname' | 'search'>) => {
  if (/^\/(images|imgs)\//.test(pathname)) return LEGACY_SITE_URL + pathname;

  const [, name, extension] = /^\/([\w-]+)(\.php)?\/?$/i.exec(pathname) ?? [];
  if (!name) return null;
  const route = toRoute(`${name.toLowerCase()}.php`);
  const shortcut = SHORTCUTS.get(route);
  if (shortcut) return shortcut;
  if (PORTED_ROUTES.has(route)) return route === pathname ? null : route + search;
  return extension || LEGACY_ROUTES.has(route) ? `${LEGACY_SITE_URL}${route}.php${search}` : null;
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
