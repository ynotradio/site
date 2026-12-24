import { cloudinaryUrl } from '../lib/cloudinary';
import { payloadClient } from './client';
import { richTextToHtml, type RichText } from './richText';

const COVER_OPTIONS = 'dpr_auto,q_auto:good,f_auto';

export type Album = { artist: string; title: string; label: string; coverUrl: string };
export type PastReview = { id: number; date: string; album: Album };
export type CdReview = {
  album: Album;
  artistUrl: string;
  reviewHtml: string;
  reviewer: string;
};

type AlbumDoc = {
  title?: string | null;
  label?: string | null;
  artist?: { name?: string | null; website?: string | null } | number | null;
  coverImage?: { filename?: string | null } | number | null;
};

type ReviewDoc = {
  id: number;
  date: string;
  record?: AlbumDoc | number | null;
  artistUrl?: string | null;
  review?: RichText;
  reviewer?: { name?: string | null } | number | null;
};

const related = <T>(relation: T | number | null | undefined): T | undefined =>
  typeof relation === 'object' ? (relation ?? undefined) : undefined;

const toAlbum = (doc: ReviewDoc, coverSize: number): Album => {
  const record = related(doc.record);
  return {
    artist: related(record?.artist)?.name ?? '',
    title: record?.title ?? '',
    label: record?.label ?? '',
    coverUrl: cloudinaryUrl(
      record?.coverImage,
      `c_fill,w_${coverSize},h_${coverSize},${COVER_OPTIONS}`,
    ),
  };
};

/** Some review dates are stored at midnight UTC and some at noon, so only the day is reliable. */
export const toPastReview = (doc: ReviewDoc): PastReview => ({
  id: doc.id,
  date: doc.date.slice(0, 10),
  album: toAlbum(doc, 100),
});

export const toCdReview = (doc: ReviewDoc): CdReview => {
  const artistUrl = doc.artistUrl || related(related(doc.record)?.artist)?.website || '';
  return {
    album: toAlbum(doc, 200),
    artistUrl: /^https?:\/\//i.test(artistUrl) ? artistUrl : '',
    reviewHtml: richTextToHtml(doc.review),
    reviewer: related(doc.reviewer)?.name ?? '',
  };
};

/** "2027-01-04" → "1/4/27" */
export const formatWeek = (date: string): string => {
  const [year, month, day] = date.split('-').map(Number);
  return `${month}/${day}/${String(year % 100).padStart(2, '0')}`;
};

/** The newest day's reviews. Two albums sometimes share a week. */
export const latestIds = (reviews: PastReview[]): number[] =>
  reviews.filter(({ date }) => date === reviews[0].date).map(({ id }) => id);

const populate = {
  records: { title: true, label: true, artist: true, coverImage: true },
  artists: { name: true, website: true },
  media: { filename: true },
  people: { name: true },
} as const;

/** Mirrors PostgresCdOfTheWeek::getAll(), newest first. */
export const getPastReviews = async (): Promise<PastReview[]> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'cdoftheweek',
    where: { _status: { equals: 'published' } },
    sort: ['-date', '-id'],
    limit: 64,
    depth: 2,
    select: { date: true, record: true },
    populate,
  });
  return (docs as unknown as ReviewDoc[]).map(toPastReview);
};

/** Unlike PostgresCdOfTheWeek::getById(), this never returns drafts. */
export const getCdReviews = async (ids: number[]): Promise<CdReview[]> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'cdoftheweek',
    where: { _status: { equals: 'published' }, id: { in: ids } },
    sort: ['-date', '-id'],
    limit: ids.length,
    depth: 2,
    select: { date: true, record: true, artistUrl: true, review: true, reviewer: true },
    populate,
  });
  return (docs as unknown as ReviewDoc[]).map(toCdReview);
};
