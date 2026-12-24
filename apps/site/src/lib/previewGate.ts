import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value: string) => createHash('sha256').update(value).digest();

export const isSiteLive = (): boolean => process.env.PUBLIC_SITE_LIVE === 'true';

/** Basic auth check. Any username works. With no password configured, nobody gets in. */
export const hasPreviewAccess = (
  authorization: string | null,
  password: string | undefined,
): boolean => {
  const [scheme, encoded = ''] = (authorization ?? '').split(' ');
  if (!password || scheme.toLowerCase() !== 'basic') return false;
  const given = Buffer.from(encoded, 'base64').toString().split(':').slice(1).join(':');
  return timingSafeEqual(digest(given), digest(password));
};
