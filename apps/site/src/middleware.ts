import { defineMiddleware } from 'astro:middleware';
import { hasPreviewAccess, isSiteLive } from './lib/previewGate';
import { redirectFor } from './lib/site';

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const respond = async () => {
    const location = redirectFor(url);
    return location ? new Response(null, { status: 302, headers: { Location: location } }) : next();
  };
  if (isSiteLive()) return respond();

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
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
});
