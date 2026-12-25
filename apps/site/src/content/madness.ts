import { STATION_TIME_ZONE } from '@repo/payload/src/utils/stationDate';
import { cloudinaryUrl } from '../lib/cloudinary';
import { payloadClient } from './client';

export type Band = {
  name: string;
  /** Short name for the bracket. */
  abbr: string;
  seed: string;
  imageUrl: string;
  sponsor: string;
};
export type Match = {
  number: number;
  round: number;
  region: number;
  bands: [Band, Band];
  /** Each band's share of the vote. Null until an editor shows the score, or anyone votes. */
  score: [number, number] | null;
  showScore: boolean;
  winner: 1 | 2 | null;
  status: 'early' | 'running' | 'over';
  startTime: string;
  endTime: string;
  sponsor: string;
  sponsorMessage: string;
};
export type TimelineDates = {
  first: [string, string];
  second: [string, string];
  swell16: string;
  elusive8: string;
  fantastic4: string;
  champion: string;
};
export type Madness = {
  year: string;
  started: boolean;
  bannerUrl: string;
  bracketPdfUrl: string;
  matches: Match[];
  dates: TimelineDates;
  current: Match | null;
  /** "Tomorrow at 10:00 AM EDT" */
  next: { match: Match; when: string } | null;
  champion: Band | null;
  waitingForChampion: boolean;
};

type MediaDoc = { filename?: string | null; legacyUrl?: string | null } | number | null;
export type TournamentDoc = {
  id: number;
  startDate: string;
  bracketPdfUrl?: string | null;
  bannerImage?: MediaDoc;
};
export type GroupDoc = {
  id: number;
  name?: string | null;
  abbreviation?: string | null;
  seed?: number | null;
  sponsor?: string | null;
  image?: MediaDoc;
  artists?: ({ name?: string | null; photo?: MediaDoc } | number)[] | null;
};
export type MatchDoc = {
  matchNumber: number;
  round: string;
  region?: number | null;
  band1?: number | null;
  band2?: number | null;
  band1Votes?: number | null;
  band2Votes?: number | null;
  startTime: string;
  endTime: string;
  winner?: number | null;
  showScore?: boolean | null;
  sponsor?: string | null;
  sponsorMessage?: string | null;
};

const CHAMPIONSHIP = 63;
const UNDECIDED: Band = { name: 'TBD', abbr: 'TBD', seed: '', imageUrl: '', sponsor: '' };

const imageUrl = (media: MediaDoc | undefined): string =>
  (typeof media === 'object' && media?.legacyUrl) || cloudinaryUrl(media);

const toBand = (doc: GroupDoc): Band => {
  const artist = typeof doc.artists?.[0] === 'object' ? doc.artists[0] : null;
  return {
    name: doc.name || artist?.name || '',
    abbr: doc.abbreviation ?? '',
    seed: String(doc.seed ?? ''),
    imageUrl: imageUrl(doc.image) || imageUrl(artist?.photo),
    sponsor: doc.sponsor ?? '',
  };
};

const toScore = (votes1: number, votes2: number): [number, number] | null => {
  const total = votes1 + votes2;
  if (!total) return null;
  return [Math.round((votes1 / total) * 100), Math.round((votes2 / total) * 100)];
};

const toStatus = (doc: MatchDoc, now: Date): Match['status'] => {
  if (now < new Date(doc.startTime)) return 'early';
  return now < new Date(doc.endTime) ? 'running' : 'over';
};

const toWinner = ({ winner, band1, band2 }: MatchDoc): Match['winner'] => {
  if (!winner) return null;
  if (winner === band1) return 1;
  return winner === band2 ? 2 : null;
};

const format = (date: Date, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('en-US', { timeZone: STATION_TIME_ZONE, ...options }).format(date);

const formatDay = (date: Date) => format(date, { month: 'long', day: 'numeric' });

export const formatNextTime = (iso: string, now: Date): string => {
  const start = new Date(iso);
  const time = format(start, { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  const day = (date: Date) => format(date, { dateStyle: 'short' });
  if (day(start) === day(now)) return time;
  // Noon plus a day can't skip or repeat a date when the clocks change.
  const tomorrow = new Date(`${format(now, { dateStyle: 'medium' })} 12:00 UTC`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  if (day(start) === day(tomorrow)) return `Tomorrow at ${time}`;
  return `${format(start, { month: 'numeric', day: 'numeric' })} ${time}`;
};

const toDates = (matches: Match[]): TimelineDates => {
  const days = (round: number, regions = [1, 2, 3, 4, 5]) =>
    matches
      .filter((match) => match.round === round && regions.includes(match.region))
      .map((match) => match.startTime)
      .sort()
      .map((time) => formatDay(new Date(time)));
  const firstDay = (list: string[]) => list[0] ?? '';
  const range = (list: string[]) => {
    const last = list.at(-1) ?? '';
    return firstDay(list) === last ? last : `${firstDay(list)}-${last.split(' ')[1]}`;
  };
  return {
    first: [firstDay(days(1, [1, 2])), firstDay(days(1, [3, 4]))],
    second: [range(days(2, [1, 2])), range(days(2, [3, 4]))],
    swell16: range(days(3)),
    elusive8: range(days(4)),
    fantastic4: range(days(5)),
    champion: range(days(6)),
  };
};

export const toMadness = (
  tournament: TournamentDoc,
  groups: GroupDoc[],
  matchDocs: MatchDoc[],
  now = new Date(),
): Madness => {
  const bands = new Map(groups.map((group) => [group.id, toBand(group)]));
  const band = (id: number | null | undefined) => (id ? bands.get(id) : undefined) ?? UNDECIDED;
  const matches = matchDocs
    .map((doc): Match => ({
      number: Number(doc.matchNumber),
      round: Number(doc.round),
      region: Number(doc.region),
      bands: [band(doc.band1), band(doc.band2)],
      score: doc.showScore ? toScore(doc.band1Votes ?? 0, doc.band2Votes ?? 0) : null,
      showScore: Boolean(doc.showScore),
      winner: toWinner(doc),
      status: toStatus(doc, now),
      startTime: doc.startTime,
      endTime: doc.endTime,
      sponsor: doc.sponsor ?? '',
      sponsorMessage: doc.sponsorMessage ?? '',
    }))
    .sort((a, b) => a.number - b.number);

  const final = matches.find(({ number }) => number === CHAMPIONSHIP);
  const [next] = matches
    .filter(({ status }) => status === 'early')
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  return {
    year: tournament.startDate.slice(0, 4),
    started: new Date(tournament.startDate) <= now,
    bannerUrl: imageUrl(tournament.bannerImage),
    bracketPdfUrl: tournament.bracketPdfUrl ?? '',
    matches,
    dates: toDates(matches),
    current: matches.find(({ status }) => status === 'running') ?? null,
    next: next ? { match: next, when: formatNextTime(next.startTime, now) } : null,
    champion: final?.winner ? final.bands[final.winner - 1] : null,
    waitingForChampion: final?.status === 'over' && !final.winner,
  };
};

/** Mirrors PostgresModernRockMadness: the active tournament, or else the last complete one. */
export const getMadness = async (): Promise<Madness | null> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'modern-rock-madness-tournaments',
    where: { status: { in: ['active', 'complete'] } },
    sort: ['status', '-startDate'],
    limit: 1,
    depth: 1,
    select: { startDate: true, bracketPdfUrl: true, bannerImage: true },
    populate: { media: { filename: true, legacyUrl: true } },
  });
  const [tournament] = docs as unknown as TournamentDoc[];
  if (!tournament) return null;

  const where = { tournament: { equals: tournament.id } };
  const [groups, matches] = await Promise.all([
    payload.find({
      collection: 'modern-rock-madness-groups',
      where,
      pagination: false,
      depth: 2,
      select: {
        name: true,
        abbreviation: true,
        seed: true,
        sponsor: true,
        image: true,
        artists: true,
      },
      populate: {
        artists: { name: true, photo: true },
        media: { filename: true, legacyUrl: true },
      },
    }),
    payload.find({
      collection: 'modern-rock-madness-matches',
      where,
      pagination: false,
      depth: 0,
    }),
  ]);
  return toMadness(
    tournament,
    groups.docs as unknown as GroupDoc[],
    matches.docs as unknown as MatchDoc[],
  );
};
