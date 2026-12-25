import { detectEmbedType } from '@repo/payload/src/features/embed/utils';
import { cloudinaryUrl } from '../lib/cloudinary';
import { payloadClient } from './client';

export type Pick = { artist: string; title: string };
export type StaffPick = {
  name: string;
  showName: string;
  details: string[];
  songs: Pick[];
  albums: Pick[];
  playerUrls: string[];
};
export type StaffPicksYear = {
  year: number;
  banner: { url: string; alt: string } | null;
  picks: StaffPick[];
};

type PickDoc = { artist?: string | null; title?: string | null };
type StaffPickDoc = {
  name: string;
  showName?: string | null;
  details?: string | null;
  mixcloudUrls?: string | null;
  songs?: PickDoc[] | null;
  albums?: PickDoc[] | null;
};
type PollDoc = {
  bannerImage?: { filename?: string | null; alt?: string | null } | number | null;
};

const lines = (text: string | null | undefined): string[] =>
  (text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const toPicks = (docs: PickDoc[] | null | undefined): Pick[] =>
  (docs ?? []).map(({ artist, title }) => ({ artist: artist ?? '', title: title ?? '' }));

export const toStaffPick = (doc: StaffPickDoc): StaffPick => ({
  name: doc.name,
  showName: doc.showName ?? '',
  details: lines(doc.details),
  songs: toPicks(doc.songs),
  albums: toPicks(doc.albums),
  playerUrls: lines(doc.mixcloudUrls)
    .filter((url) => /^https?:\/\//i.test(url))
    .map((url) => detectEmbedType(url, { miniPlayer: true }))
    .filter(({ type }) => type === 'mixcloud')
    .map(({ embedUrl }) => embedUrl),
});

const getBanner = async (year: number): Promise<StaffPicksYear['banner']> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'year-end-polls',
    where: { year: { equals: year }, status: { not_equals: 'draft' } },
    sort: '-id',
    limit: 1,
    depth: 1,
    select: { bannerImage: true },
    populate: { media: { filename: true, alt: true } },
  });
  const image = (docs as unknown as PollDoc[])[0]?.bannerImage;
  const url = cloudinaryUrl(image);
  return url ? { url, alt: (typeof image === 'object' && image?.alt) || '' } : null;
};

/**
 * Mirrors PostgresYearEndStaffPick. Picks can be published while that year's poll is a draft;
 * until it opens, visitors see the year before.
 */
export const getStaffPicks = async (): Promise<StaffPicksYear | null> => {
  const payload = await payloadClient();
  const drafts = await payload.find({
    collection: 'year-end-polls',
    where: { status: { equals: 'draft' } },
    pagination: false,
    depth: 0,
    select: { year: true },
  });
  const latest = await payload.find({
    collection: 'year-end-staff-picks',
    where: {
      and: [
        { _status: { equals: 'published' } },
        ...drafts.docs.map(({ year }) => ({ year: { not_equals: year } })),
      ],
    },
    sort: '-year',
    limit: 1,
    depth: 0,
    select: { year: true },
  });
  if (!latest.docs.length) return null;
  const [{ year }] = latest.docs as unknown as { year: number }[];

  const [banner, { docs }] = await Promise.all([
    getBanner(year),
    payload.find({
      collection: 'year-end-staff-picks',
      where: { _status: { equals: 'published' }, year: { equals: year } },
      sort: ['_order', 'name'],
      pagination: false,
      depth: 0,
      select: {
        name: true,
        showName: true,
        details: true,
        mixcloudUrls: true,
        songs: true,
        albums: true,
      },
    }),
  ]);
  return { year, banner, picks: (docs as unknown as StaffPickDoc[]).map(toStaffPick) };
};
