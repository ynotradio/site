import { defineMiddleware } from 'astro:middleware';
import { cacheHeaders } from './lib/caching';
import { hasPreviewAccess, isSiteLive } from './lib/previewGate';
import { redirectFor } from './lib/site';

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const respond = async () => {
    // PHP receives the forms. Showing a page here instead would look as if the message was sent.
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response('Sorry, something is wrong on our end. Nothing was sent.', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }
    const location = redirectFor(url);
    // If LEGACY_SITE_URL is this site's own address, redirecting to it would never end.
    const isOwnAddress = location?.startsWith('http') && new URL(location).host === url.host;
    if (!location || isOwnAddress) return next();
    // Pages left on PHP will move, so browsers shouldn't remember those redirects.
    const status = location.startsWith('/') ? 301 : 302;
    return new Response(null, { status, headers: { Location: location } });
  };
  if (isSiteLive()) {
    const response = await respond();
    Object.entries(cacheHeaders(url.pathname, response.status)).forEach(([name, value]) => {
      response.headers.set(name, value);
    });
    return response;
  }

  const allowed =
    import.meta.env.DEV ||
    hasPreviewAccess(request.headers.get('authorization'), process.env.PREVIEW_PASSWORD);
  if (!allowed) {
    return new Response('Preview password required', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Y-Not Radio preview"',
        'Cache-Control': 'no-store',
      },
    });
  }

  const response = await respond();
  // A shared copy would let people past the password.
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
});
