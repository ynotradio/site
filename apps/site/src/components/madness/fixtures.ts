import type { Band, Match, TimelineDates } from '../../content/madness';

const band = (seed: number, name: string, abbr = name): Band => ({
  name,
  abbr,
  seed: String(seed),
  imageUrl: '',
  sponsor: '',
});

export const wetLeg = { ...band(1, 'Wet Leg', 'WetLeg'), sponsor: 'Example Records' };
export const ratboys = band(16, 'Ratboys');

export const match: Match = {
  number: 1,
  round: 1,
  region: 1,
  bands: [wetLeg, ratboys],
  score: [92, 8],
  showScore: true,
  winner: 1,
  status: 'over',
  startTime: '2026-03-23T14:00:00.000Z',
  endTime: '2026-03-23T14:30:00.000Z',
  sponsor: '',
  sponsorMessage: '',
};

export const liveMatch: Match = {
  ...match,
  winner: null,
  status: 'running',
  endTime: '2126-03-23T14:30:00.000Z',
  sponsor: 'Example Brewing',
  sponsorMessage: 'Proud to support local radio',
};

/** All 63 matches, in the order the station numbers them. */
export const bracket: Match[] = [
  ...[1, 2, 3, 4].flatMap((region) => Array<[number, number]>(8).fill([1, region])),
  ...[1, 2, 3, 4].flatMap((region) => Array<[number, number]>(4).fill([2, region])),
  ...[1, 2, 3, 4].flatMap((region) => Array<[number, number]>(2).fill([3, region])),
  ...[1, 2, 3, 4].map((region): [number, number] => [4, region]),
  ...[5, 5, 6].map((round): [number, number] => [round, 5]),
].map(([round, region], i) => ({ ...match, number: i + 1, round, region }));

export const dates: TimelineDates = {
  first: ['March 23', 'March 25'],
  second: ['March 30', 'March 31'],
  swell16: 'April 1',
  elusive8: 'April 2',
  fantastic4: 'April 2',
  champion: 'April 3',
};
