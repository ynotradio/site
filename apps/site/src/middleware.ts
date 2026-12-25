import { defineMiddleware } from 'astro:middleware';
import { cacheHeaders } from './lib/caching';
import { hasPreviewAccess, isSiteLive } from './lib/previewGate';
import { redirectFor } from './lib/site';

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const respond = async () => {
    const location = redirectFor(url);
    if (!location) return next();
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
