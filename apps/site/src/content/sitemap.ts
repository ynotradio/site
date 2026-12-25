import { customPagePath, PORTED_ROUTES } from '../lib/site';
import { payloadClient } from './client';

/** Every page worth finding in a search: fixed routes, custom pages and CD reviews. */
export const getSitemapPaths = async (): Promise<string[]> => {
  const payload = await payloadClient();
  const published = {
    where: { _status: { equals: 'published' } },
    pagination: false,
    depth: 0,
  } as const;
  const [pages, reviews] = await Promise.all([
    payload.find({ collection: 'pages', ...published, select: { slug: true }, sort: 'slug' }),
    payload.find({
      collection: 'cdoftheweek',
      ...published,
      select: { date: true },
      sort: ['-date', '-id'],
    }),
  ]);
  const fixed = [...PORTED_ROUTES].filter((route) => route !== '/pages');
  const custom = pages.docs.flatMap(({ slug }) =>
    typeof slug === 'string' ? [customPagePath(slug)] : [],
  );
  const cds = reviews.docs.map(({ id }) => `/cdoftheweek?id=${id}`);
  return [...new Set([...fixed, ...custom, ...cds])];
};
