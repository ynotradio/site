import { payloadClient } from './client';

const IMAGE_TRANSFORM = 'c_limit,w_600,q_auto,f_auto';

export type Ad = { name: string; picUrl: string; webUrl: string };

type AdDoc = {
  name?: string | null;
  image?: { filename?: string | null } | number | string | null;
  imageUrl?: string | null;
  webUrl?: string | null;
};

export const toAd = (doc: AdDoc, cloudName = process.env.CLOUDINARY_CLOUD_NAME): Ad => {
  const filename = typeof doc.image === 'object' ? doc.image?.filename : '';
  return {
    name: doc.name ?? '',
    picUrl:
      filename && cloudName
        ? `https://res.cloudinary.com/${cloudName}/image/upload/${IMAGE_TRANSFORM}/${filename}`
        : (doc.imageUrl ?? ''),
    webUrl: doc.webUrl ?? '',
  };
};

/** Mirrors PostgresAd::getCurrent(). */
export const getCurrentAds = async (now = new Date()): Promise<Ad[]> => {
  const payload = await payloadClient();
  const iso = now.toISOString();
  const { docs } = await payload.find({
    collection: 'ads',
    where: {
      _status: { equals: 'published' },
      startDate: { less_than_equal: iso },
      endDate: { greater_than_equal: iso },
    },
    sort: 'priority',
    limit: 50,
    depth: 1,
    select: { name: true, image: true, imageUrl: true, webUrl: true },
    populate: { media: { filename: true } },
  });
  return (docs as unknown as AdDoc[]).map((doc) => toAd(doc));
};
