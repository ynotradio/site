import { defineMiddleware } from 'astro:middleware';
import { hasPreviewAccess, isSiteLive } from './lib/previewGate';

export const onRequest = defineMiddleware(async ({ request }, next) => {
  if (isSiteLive()) return next();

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

  const response = await next();
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
});
