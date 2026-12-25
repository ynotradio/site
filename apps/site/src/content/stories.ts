import { stationCalendarDate } from '@repo/payload/src/utils/stationDate';
import { cloudinaryUrl } from '../lib/cloudinary';
import { contentUrl } from '../lib/site';
import { payloadClient } from './client';
import { richTextToHtml, type RichText } from './richText';

/** Stories show pictures 100px tall, and phones have up to three pixels in each. GIFs stay animated. */
const IMAGE_TRANSFORM = 'c_limit,h_300,q_auto:good,f_auto';

export type FrontPageStory = {
  headline: string;
  imageUrl: string;
  linkUrl: string;
  bodyHtml: string;
};

type PostDoc = {
  headline: string;
  image?: { filename?: string | null } | number | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
  content?: RichText;
};

export const toStory = (doc: PostDoc): FrontPageStory => ({
  headline: doc.headline,
  imageUrl: cloudinaryUrl(doc.image, IMAGE_TRANSFORM) || contentUrl(doc.imageUrl),
  linkUrl: contentUrl(doc.linkUrl),
  bodyHtml: richTextToHtml(doc.content),
});

/**
 * Mirrors PostgresStory::getAll(). Stories start and end on whole days, by the station's
 * calendar. PHP goes by UTC, so its stories change over in the evening.
 */
export const getStories = async (now = new Date()): Promise<FrontPageStory[]> => {
  const today = stationCalendarDate(now);
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'posts',
    where: {
      _status: { equals: 'published' },
      showOnFrontPage: { equals: true },
      startDate: { less_than_equal: `${today}T23:59:59.999Z` },
      endDate: { greater_than_equal: `${today}T00:00:00.000Z` },
    },
    sort: ['priority', 'id'],
    pagination: false,
    depth: 1,
    select: { headline: true, image: true, imageUrl: true, linkUrl: true, content: true },
    populate: { media: { filename: true, alt: true } },
  });
  return (docs as unknown as PostDoc[]).map(toStory);
};
