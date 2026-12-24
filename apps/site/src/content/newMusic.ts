import { stationTodayNoonUTCPlusMonths } from '@repo/payload/src/utils/stationDate';
import { payloadClient } from './client';

export type NewSong = { artist: string; title: string; url: string };
export type NewMusicWeek = { label: string; songs: NewSong[] };

type SongDoc = {
  title: string;
  artist?: { name?: string | null } | number | null;
  streamUrl?: string | null;
  releaseDate?: string | null;
};

const suffix = (day: number): string => {
  if (day >= 11 && day <= 13) return 'th';
  return ['th', 'st', 'nd', 'rd'][day % 10] ?? 'th';
};

/** "2026-04-20" → "April 20th, 2026" */
export const formatRelease = (date: string): string => {
  const day = new Date(`${date}T12:00:00Z`);
  const month = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long' }).format(day);
  return `${month} ${day.getUTCDate()}${suffix(day.getUTCDate())}, ${day.getUTCFullYear()}`;
};

const sortKey = ({ artist, title }: NewSong) => [
  artist.replace(/^(The|A|An)\s+/i, '').toLowerCase(),
  title.toLowerCase(),
];

/** Port of MusicSortUtils::sortEntries(): by artist without "The", then by title. */
const bySortKey = (a: NewSong, b: NewSong): number => {
  const [artistA, titleA] = sortKey(a);
  const [artistB, titleB] = sortKey(b);
  if (artistA !== artistB) return artistA < artistB ? -1 : 1;
  if (titleA === titleB) return 0;
  return titleA < titleB ? -1 : 1;
};

const toSong = (doc: SongDoc): NewSong => ({
  artist: (typeof doc.artist === 'object' && doc.artist?.name) || '',
  title: doc.title,
  url: /^https?:\/\//i.test(doc.streamUrl ?? '') ? doc.streamUrl! : '',
});

/** Release times vary, so only the day counts. Expects the newest first. */
export const groupByRelease = (docs: SongDoc[]): NewMusicWeek[] => {
  const weeks = new Map<string, NewSong[]>();
  docs.forEach((doc) => {
    const date = (doc.releaseDate ?? '').slice(0, 10);
    weeks.set(date, [...(weeks.get(date) ?? []), toSong(doc)]);
  });
  return Array.from(weeks, ([date, songs]) => ({
    label: formatRelease(date),
    songs: songs.sort(bySortKey),
  }));
};

/** Mirrors PostgresMusic::getAllGroupedByDate(). Songs have no drafts, only this flag. */
export const getNewMusic = async (now = new Date()): Promise<NewMusicWeek[]> => {
  const dayAfterCutoff = stationTodayNoonUTCPlusMonths(-6, now);
  dayAfterCutoff.setUTCDate(dayAfterCutoff.getUTCDate() + 1);
  dayAfterCutoff.setUTCHours(0);
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'songs',
    where: {
      featureOnNewMusic: { equals: true },
      releaseDate: { greater_than_equal: dayAfterCutoff.toISOString() },
    },
    sort: '-releaseDate',
    pagination: false,
    depth: 1,
    select: { title: true, artist: true, streamUrl: true, releaseDate: true },
    populate: { artists: { name: true } },
  });
  return groupByRelease(docs as unknown as SongDoc[]);
};
