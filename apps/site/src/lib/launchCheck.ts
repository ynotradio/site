const PUBLIC_HOSTS = ['www.ynotradio.net', 'ynotradio.net'];

/**
 * Stops a launch that would cut off PHP. Voting, the contact form and old images link to
 * LEGACY_SITE_URL, which can't be the address this site takes over.
 */
export const checkLaunch = ({
  PUBLIC_SITE_LIVE,
  LEGACY_SITE_URL,
}: Record<string, string | undefined>): void => {
  if (PUBLIC_SITE_LIVE !== 'true') return;
  if (LEGACY_SITE_URL && !PUBLIC_HOSTS.includes(new URL(LEGACY_SITE_URL).hostname)) return;
  throw new Error(
    "PUBLIC_SITE_LIVE needs LEGACY_SITE_URL to be the PHP site's own address, not www. See docs/payload-migration/21-public-site-plan.md.",
  );
};
