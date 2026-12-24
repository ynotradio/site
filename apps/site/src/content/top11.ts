import type { Where } from 'payload';
import { payloadClient } from './client';
import { richTextToHtml, type RichText } from './richText';

export type ChartEntry = { place: string; artist: string; title: string; noteHtml: string };
export type Top11 = {
  messageHtml: string;
  /** "December 10, 2026" */
  weekOf: string;
  entries: ChartEntry[];
  votingOpen: boolean;
};

type SongDoc = { title?: string | null; artist?: { name?: string | null } | number | null };
type ContestDoc = {
  id: number;
  weekOf: string;
  resultsWeekOf?: string | null;
  status: string;
  messageSnapshot?: { body?: RichText } | null;
  entries?:
    | { tiedWithAbove?: boolean | null; song?: SongDoc | number | null; weeklyNote?: RichText }[]
    | null;
};

const formatWeek = (iso: string): string =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'long' }).format(new Date(iso));

/**
 * Songs that share a place are marked "T-". The stored place is a hidden field, so this counts
 * the same way as the hook in Top11Contests that sets it.
 */
export const toEntries = (docs: ContestDoc['entries']): ChartEntry[] => {
  const places: number[] = [];
  (docs ?? []).forEach(({ tiedWithAbove }, i) => {
    places.push(tiedWithAbove && i > 0 ? places[i - 1] : i + 1);
  });
  return (docs ?? []).map(({ song, weeklyNote }, i) => {
    const tied = places.filter((place) => place === places[i]).length > 1;
    const { title, artist } = typeof song === 'object' && song ? song : {};
    return {
      place: `${tied ? 'T-' : ''}${places[i]}`,
      artist: (typeof artist === 'object' && artist?.name) || '',
      title: title ?? '',
      noteHtml: richTextToHtml(weeklyNote),
    };
  });
};

const findContest = async (where: Where): Promise<ContestDoc | undefined> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'top11-contests',
    where,
    sort: '-weekOf',
    limit: 1,
    depth: 2,
    select: {
      weekOf: true,
      resultsWeekOf: true,
      status: true,
      messageSnapshot: true,
      entries: true,
    },
    populate: {
      songs: { title: true, artist: true },
      artists: { name: true },
      media: { filename: true, alt: true },
    },
  });
  return (docs as unknown as ContestDoc[])[0];
};

/** Mirrors PostgresTop11: the open contest, or else the newest one that isn't a draft. */
export const getTop11 = async (): Promise<Top11 | null> => {
  const contest =
    (await findContest({ status: { equals: 'open' } })) ??
    (await findContest({ status: { not_equals: 'draft' } }));
  if (!contest) return null;

  // The chart shows the results of the week before, unless an editor set another week.
  const previous = contest.resultsWeekOf
    ? undefined
    : await findContest({
        status: { not_equals: 'draft' },
        weekOf: { less_than: contest.weekOf },
        id: { not_equals: contest.id },
      });
  return {
    messageHtml: richTextToHtml(contest.messageSnapshot?.body),
    weekOf: formatWeek(contest.resultsWeekOf ?? previous?.weekOf ?? contest.weekOf),
    entries: toEntries(contest.entries),
    votingOpen: contest.status === 'open',
  };
};
