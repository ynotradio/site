import { cloudinaryUrl } from '../lib/cloudinary';
import { payloadClient } from './client';
import { richTextToHtml, type RichText } from './richText';

const PHOTO_TRANSFORM = 'c_fill,w_150,h_150,g_face,q_auto,f_auto';

export type Dj = {
  name: string;
  photoUrl: string;
  showsHtml: string;
  email: string;
  link: { text: string; url: string } | null;
};

type DjDoc = {
  displayName?: string | null;
  person?: ({ name?: string | null } | number | string)[] | null;
  description?: RichText;
  email?: string | null;
  externalConnectText?: string | null;
  externalConnectUrl?: string | null;
  photo?: { filename?: string | null } | number | string | null;
};

export const toDj = (doc: DjDoc): Dj => ({
  name:
    doc.displayName ||
    (doc.person ?? [])
      .map((person) => (typeof person === 'object' ? person.name : ''))
      .filter(Boolean)
      .join(' & '),
  photoUrl: cloudinaryUrl(doc.photo, PHOTO_TRANSFORM),
  showsHtml: richTextToHtml(doc.description),
  email: doc.email ?? '',
  link:
    doc.externalConnectText && /^https?:\/\//i.test(doc.externalConnectUrl ?? '')
      ? { text: doc.externalConnectText, url: doc.externalConnectUrl! }
      : null,
});

/** Mirrors PostgresDeejay::getAll(). An unset onAir counts as on air. */
export const getOnAirDjs = async (): Promise<Dj[]> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'djs',
    where: { _status: { equals: 'published' }, onAir: { not_equals: false } },
    sort: 'sortOrder',
    limit: 64,
    depth: 1,
    select: {
      displayName: true,
      person: true,
      description: true,
      email: true,
      externalConnectText: true,
      externalConnectUrl: true,
      photo: true,
    },
    populate: { people: { name: true }, media: { filename: true } },
  });
  return (docs as unknown as DjDoc[]).map(toDj);
};
