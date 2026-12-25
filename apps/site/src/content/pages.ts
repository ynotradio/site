import { cloudinaryUrl } from '../lib/cloudinary';
import { payloadClient } from './client';
import { richTextToHtml, type RichText } from './richText';

export type Page = {
  slug: string;
  title: string;
  bannerUrl: string;
  centerTitle: boolean;
  bodyHtml: string;
};

type PageDoc = {
  slug?: string | null;
  title: string;
  headerImage?: { filename?: string | null } | number | null;
  centerTitle?: boolean | null;
  contentType?: 'html' | 'richText' | null;
  contentHtml?: string | null;
  content?: RichText;
};

/** Port of PostgresCustomText::slugify(). Old links use forms like `y100:-20-years-gone`. */
export const slugify = (permalink: string): string =>
  permalink
    .toLowerCase()
    .replace(/[^\w\s-]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

/** HTML pages are printed exactly as written, as on PHP, so only trusted editors may write them. */
export const toPage = (doc: PageDoc): Page => ({
  slug: doc.slug ?? '',
  title: doc.title,
  bannerUrl: cloudinaryUrl(doc.headerImage),
  centerTitle: Boolean(doc.centerTitle),
  bodyHtml: doc.contentType === 'richText' ? richTextToHtml(doc.content) : (doc.contentHtml ?? ''),
});

/** Mirrors PostgresCustomText::findByPermalink(). An exact match wins over a slugified one. */
export const getPage = async (permalink: string): Promise<Page | null> => {
  // Postgres reports an error for text that contains \0.
  if (!permalink || permalink.includes('\0')) return null;
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'pages',
    where: {
      _status: { equals: 'published' },
      slug: { in: [permalink, slugify(permalink)] },
    },
    limit: 2,
    depth: 1,
    select: {
      slug: true,
      title: true,
      headerImage: true,
      centerTitle: true,
      contentType: true,
      contentHtml: true,
      content: true,
    },
    populate: { media: { filename: true } },
  });
  const pages = docs as unknown as PageDoc[];
  const page = pages.find(({ slug }) => slug === permalink) ?? pages[0];
  return page ? toPage(page) : null;
};
