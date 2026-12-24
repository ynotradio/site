export const LEGACY_SITE_URL = (process.env.LEGACY_SITE_URL ?? 'https://www.ynotradio.net').replace(
  /\/$/,
  '',
);

/** Routes this app serves. Everything else links to the PHP site until it is ported. */
export const PORTED_ROUTES = new Set([
  '/aboutus',
  '/cdoftheweek',
  '/concerts',
  '/deejays',
  '/mobile',
  '/schedule',
  '/ymail',
]);

const toRoute = (phpFile: string) => `/${phpFile.replace(/\.php$/, '')}`;

/** `concerts.php` → `/concerts` here if ported, else the PHP URL. */
export const siteHref = (phpFile: string): string => {
  const route = toRoute(phpFile);
  return PORTED_ROUTES.has(route) ? route : `${LEGACY_SITE_URL}/${phpFile}`;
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
