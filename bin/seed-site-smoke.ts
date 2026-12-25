/* eslint-disable no-console */
import config from '@payload-config';
import { getPayload } from 'payload';

/**
 * Adds the pages and CD review that bin/seed-payload.ts doesn't create.
 * apps/site/smoke/run.sh runs it on a throwaway database.
 */

const PAGES = {
  contests: 'Win tickets',
  donate: 'Every donation counts',
  'rodney-anonymous': 'Rodney speaks',
  shows: 'Britspotting',
  'y100-rocks': 'Twenty years gone',
};

const REVIEW = {
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: [
      {
        type: 'paragraph',
        version: 1,
        children: [{ type: 'text', version: 1, text: 'Play it loud' }],
      },
    ],
  },
};

const seed = async () => {
  const { hostname } = new URL(process.env.DATABASE_URI ?? '');
  if (!['localhost', '127.0.0.1'].includes(hostname)) {
    throw new Error(`Refusing to seed ${hostname}. Smoke tests only run on a local database.`);
  }
  const payload = await getPayload({ config });

  const createPage = async (slug: string, text: string, status: 'published' | 'draft') => {
    await payload.create({
      collection: 'pages',
      data: {
        title: `Smoke ${slug}`,
        slug,
        contentType: 'html',
        contentHtml: `<p>${text}</p>`,
        _status: status,
      },
    });
  };
  await Promise.all(
    Object.entries(PAGES).map(([slug, text]) => createPage(slug, text, 'published')),
  );
  await createPage('unfinished', 'Not ready', 'draft');

  // The sample concerts are drafts, and in the evening the sample stories start tomorrow.
  await payload.update({
    collection: 'concerts',
    where: { id: { exists: true } },
    data: { _status: 'published' },
  });
  await payload.update({
    collection: 'posts',
    where: { showOnFrontPage: { equals: true } },
    data: { startDate: '2026-01-01T12:00:00.000Z' },
  });

  const [records, people] = await Promise.all([
    payload.find({ collection: 'records', limit: 1 }),
    payload.find({ collection: 'people', limit: 1 }),
  ]);
  await payload.create({
    collection: 'cdoftheweek',
    data: {
      record: records.docs[0].id,
      reviewer: people.docs[0].id,
      date: '2026-01-05T12:00:00.000Z',
      review: REVIEW,
      _status: 'published',
    },
  });
};

seed().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
