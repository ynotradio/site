import { createHmac } from 'crypto';
import type { GeneratePreviewURL } from 'payload';
import { hasRole } from '../../utils/auth';

const LINK_LIFETIME_SECONDS = 2 * 60 * 60;

/** Must match YNotRadio\Lib\YearEndPollPreview::sign on the PHP site. */
export const signYepPreview = (expires: number, secret: string): string => `${expires}.${createHmac('sha256', secret).update(`yep-preview:${expires}`).digest('hex')}`;

/**
 * Payload's Preview button for the Year End Poll pages on the PHP site. The
 * signed link lets the PHP site show drafts to an editor, since Payload's
 * login cookie isn't sent to the site's domain. No secret, no button.
 */
type PathFor = (doc: Record<string, unknown>) => string;

export const yepPreviewUrl = (pathFor: PathFor): GeneratePreviewURL => (doc, { req }) => {
  const secret = process.env.YEP_PREVIEW_SECRET;
  if (!secret || !hasRole(req.user, ['admin', 'editor'])) return null;
  const expires = Math.floor(Date.now() / 1000) + LINK_LIFETIME_SECONDS;
  const site = process.env.LEGACY_SITE_URL || 'https://www.ynotradio.net';
  const url = new URL(pathFor(doc), site);
  url.searchParams.set('preview', signYepPreview(expires, secret));
  return url.toString();
};
