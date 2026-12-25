import { beforeEach, describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { formatNextTime, getMadness, toMadness, type GroupDoc, type MatchDoc } from './madness';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

const tournament = { id: 1, startDate: '2026-03-23T12:00:00.000Z' };
const groups: GroupDoc[] = [
  { id: 10, name: 'Wet Leg', abbreviation: 'WetLeg', seed: 1 },
  { id: 11, abbreviation: 'Ratboys', seed: 16, artists: [{ name: 'Ratboys' }] },
];
const match = (fields: Partial<MatchDoc>): MatchDoc => ({
  matchNumber: 1,
  round: '1',
  region: 1,
  band1: 10,
  band2: 11,
  startTime: '2026-03-23T14:00:00.000Z',
  endTime: '2026-03-23T14:30:00.000Z',
  ...fields,
});
const during = new Date('2026-03-23T14:10:00Z');
const after = new Date('2026-04-10T00:00:00Z');

describe('toMadness', () => {
  it('names bands from the group, or else the artist, and TBD before they are known', () => {
    const { matches } = toMadness(
      tournament,
      groups,
      [match({}), match({ matchNumber: 2, band1: null })],
      during,
    );
    expect(matches[0].bands.map(({ name }) => name)).toEqual(['Wet Leg', 'Ratboys']);
    expect(matches[1].bands[0]).toMatchObject({ name: 'TBD', seed: '' });
  });

  it('hides the score until an editor shows it', () => {
    const votes = { band1Votes: 2, band2Votes: 1 };
    const scores = [match(votes), match({ ...votes, showScore: true }), match({ showScore: true })];
    const { matches } = toMadness(tournament, groups, scores, during);
    expect(matches.map(({ score }) => score)).toEqual([null, [67, 33], null]);
  });

  it('finds the match being played and the next one', () => {
    const madness = toMadness(
      tournament,
      groups,
      [
        match({}),
        match({
          matchNumber: 2,
          startTime: '2026-03-24T15:00:00.000Z',
          endTime: '2026-03-24T15:30:00.000Z',
        }),
        match({
          matchNumber: 3,
          startTime: '2026-03-23T15:00:00.000Z',
          endTime: '2026-03-23T15:30:00.000Z',
        }),
      ],
      during,
    );
    expect(madness.current?.number).toBe(1);
    expect(madness.next).toMatchObject({ match: { number: 3 }, when: '11:00 AM EDT' });
  });

  it('names the champion once the final has a winner', () => {
    const final = match({ matchNumber: 63, round: '6', region: 5 });
    const waiting = toMadness(tournament, groups, [final], after);
    expect(waiting).toMatchObject({ champion: null, waitingForChampion: true });
    const over = toMadness(tournament, groups, [{ ...final, winner: 11 }], after);
    expect(over).toMatchObject({ champion: { name: 'Ratboys' }, waitingForChampion: false });
  });

  it('dates each round, by side for the first two', () => {
    const at = (round: string, region: number, day: string) =>
      match({ round, region, startTime: `${day}T14:00:00.000Z` });
    const { dates } = toMadness(
      tournament,
      groups,
      [
        at('1', 1, '2026-03-23'),
        at('1', 2, '2026-03-24'),
        at('1', 3, '2026-03-25'),
        at('2', 1, '2026-03-30'),
        at('2', 2, '2026-03-31'),
        at('3', 4, '2026-04-01'),
      ],
      after,
    );
    expect(dates).toMatchObject({
      first: ['March 23', 'March 25'],
      second: ['March 30-31', ''],
      swell16: 'April 1',
      champion: '',
    });
  });
});

describe('formatNextTime', () => {
  const now = new Date('2026-03-24T01:00:00Z'); // March 23, 9 PM at the station

  it.each([
    ['2026-03-24T02:00:00Z', '10:00 PM EDT'],
    ['2026-03-24T14:00:00Z', 'Tomorrow at 10:00 AM EDT'],
    ['2026-03-25T14:00:00Z', '3/25 10:00 AM EDT'],
  ])('%s is "%s"', (time, expected) => {
    expect(formatNextTime(time, now)).toBe(expected);
  });
});

describe('getMadness', () => {
  const find = vi.fn();

  beforeEach(() => {
    find.mockReset().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
  });

  it('is null without a tournament and never asks for drafts', async () => {
    await expect(getMadness()).resolves.toBeNull();
    expect(find).toHaveBeenCalledTimes(1);
    // "active" sorts before "complete".
    expect(find.mock.calls[0][0]).toMatchObject({
      where: { status: { in: ['active', 'complete'] } },
      sort: ['status', '-startDate'],
    });
  });

  it("reads only that tournament's bands and matches", async () => {
    find.mockResolvedValueOnce({ docs: [tournament] });
    await getMadness();
    const where = { tournament: { equals: 1 } };
    expect(find.mock.calls.slice(1).map(([query]) => query.where)).toEqual([where, where]);
  });
});
