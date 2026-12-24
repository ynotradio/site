export const LEGACY_SITE_URL = (process.env.LEGACY_SITE_URL ?? 'https://www.ynotradio.net').replace(
  /\/$/,
  '',
);

/** Routes this app serves. Everything else links to the PHP site until it is ported. */
export const PORTED_ROUTES = new Set<string>();

/** `concerts.php` → `/concerts` here if ported, else the PHP URL. */
export const siteHref = (phpFile: string): string => {
  const route = `/${phpFile.replace(/\.php$/, '')}`;
  return PORTED_ROUTES.has(route) ? route : `${LEGACY_SITE_URL}/${phpFile}`;
};
