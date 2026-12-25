import type { APIRoute } from 'astro';
import { getSitemapPaths } from '../content/sitemap';
import { escapeHtml } from '../lib/escapeHtml';

export const GET: APIRoute = async () => {
  const urls = (await getSitemapPaths()).map(
    (path) => `<url><loc>${escapeHtml(`https://www.ynotradio.net${path}`)}</loc></url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
