import { cloudinaryUrl } from '../lib/cloudinary';
import { payloadClient } from './client';
import { richTextToHtml, type RichText } from './richText';

const PER_PAGE = 5;

export type EpisodeSort = 'date' | 'artist';
export type EpisodeLink = { id: number; headline: string; date: string };
export type Episode = EpisodeLink & {
  imageUrl: string;
  noteHtml: string;
  songs: string;
  playerUrl: string;
};

type EpisodeDoc = {
  id: number;
  date: string;
  headline?: string | null;
  description?: RichText;
  image?: { filename?: string | null } | number | null;
  songs?: ({ title?: string | null } | number)[] | null;
  audioUrl?: string | null;
};

const published = { _status: { equals: 'published' } } as const;

const options = {
  collection: 'ondemand',
  depth: 1,
  select: {
    date: true,
    headline: true,
    description: true,
    image: true,
    songs: true,
    audioUrl: true,
  },
  populate: { media: { filename: true }, songs: { title: true } },
} as const;

/** "2026-10-30T12:00:00.000Z" → "10/30/26" */
const formatDate = (date: string): string => {
  const [year, month, day] = date.slice(0, 10).split('-');
  return `${month}/${day}/${year.slice(2)}`;
};

const toEpisodeLink = ({ id, headline, date }: EpisodeDoc): EpisodeLink => ({
  id,
  headline: headline ?? '',
  date: formatDate(date),
});

export const toEpisode = (doc: EpisodeDoc): Episode => ({
  ...toEpisodeLink(doc),
  imageUrl: cloudinaryUrl(doc.image),
  noteHtml: richTextToHtml(doc.description, { linksInNewTab: true }),
  songs: (doc.songs ?? [])
    .map((song) => (typeof song === 'object' ? song.title : ''))
    .filter(Boolean)
    .join(' / '),
  // A few old episodes have the address of a service that is gone where the ID should be.
  playerUrl: /^[\w-]+$/.test(doc.audioUrl ?? '')
    ? `https://www.opendrive.com/player/${doc.audioUrl}`
    : '',
});

/** Mirrors PostgresOnDemand::getAll(). */
export const getEpisodes = async (
  sort: EpisodeSort,
  page: number,
): Promise<{ episodes: Episode[]; lastPage: number }> => {
  const payload = await payloadClient();
  const { docs, totalPages } = await payload.find({
    ...options,
    where: published,
    sort: sort === 'date' ? ['-date', '-id'] : ['headline', '-id'],
    limit: PER_PAGE,
    page,
  });
  return { episodes: (docs as unknown as EpisodeDoc[]).map(toEpisode), lastPage: totalPages };
};

/** Mirrors PostgresOnDemand::getAllTextList(). */
export const getEpisodeList = async (): Promise<EpisodeLink[]> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'ondemand',
    where: published,
    sort: ['headline', '-date'],
    pagination: false,
    depth: 0,
    select: { headline: true, date: true },
  });
  return (docs as unknown as EpisodeDoc[]).map(toEpisodeLink);
};

export const getEpisode = async (id: number): Promise<Episode | null> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    ...options,
    where: { ...published, id: { equals: id } },
    limit: 1,
  });
  const [doc] = docs as unknown as EpisodeDoc[];
  return doc ? toEpisode(doc) : null;
};
