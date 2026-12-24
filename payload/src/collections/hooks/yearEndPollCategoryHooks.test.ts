import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  appendBulkNominees,
  keepVoteCounts,
  UPDATING_VOTE_COUNT,
  validateNominees,
} from './yearEndPollCategoryHooks';

type HookArgs = Parameters<typeof validateNominees>[0];

describe('appendBulkNominees', () => {
  const find = vi.fn();
  const run = async (data: Record<string, unknown>, originalDoc?: Record<string, unknown>) => (await appendBulkNominees({
    data,
    originalDoc,
    req: { user: null, payload: { find } } as unknown as HookArgs['req'],
    operation: 'update',
    collection: {} as any,
  } as HookArgs)) as Record<string, unknown>;

  beforeEach(() => {
    find.mockReset().mockResolvedValue({ docs: [] });
  });

  it('links a line that matches exactly one song and keeps the rest as labels', async () => {
    find.mockImplementation(async ({ where }) => ({
      docs: /cpr/i.test(where.displayName.like)
        ? [
          { id: 5, displayName: 'Wet Leg - CPR' },
          { id: 6, displayName: 'Wet Leg - CPR (Live)' },
        ]
        : [],
    }));
    const result = await run({
      categoryType: 'songs',
      nominees: [],
      bulkNominees: 'wet leg – CPR\nWet Leg - CPR\nBeck - Run Away',
    });
    expect(find.mock.calls[0][0].collection).toBe('songs');
    expect(result.nominees).toEqual([{ song: 5 }, { customLabel: 'Beck - Run Away' }]);
  });

  it('does not link when more than one document has the same name', async () => {
    find.mockResolvedValue({
      docs: [
        { id: 1, name: 'Metric' },
        { id: 2, name: 'metric' },
      ],
    });
    const result = await run({ categoryType: 'artists', nominees: [], bulkNominees: 'Metric' });
    expect(result.nominees).toEqual([{ customLabel: 'Metric' }]);
  });

  it('links an exact match and skips it when already linked', async () => {
    find.mockResolvedValue({ docs: [{ id: 9, name: 'Metric' }] });
    const result = await run({
      categoryType: 'artists',
      nominees: [{ artist: 9 }],
      bulkNominees: 'Metric\nMetric',
    });
    expect(result.nominees).toEqual([{ artist: 9 }]);
    const fresh = await run({ categoryType: 'artists', nominees: [], bulkNominees: 'Metric' });
    expect(fresh.nominees).toEqual([{ artist: 9 }]);
  });

  it('links an exact name even when many others contain it', async () => {
    const similar = Array.from({ length: 12 }, (_, i) => ({ id: 100 + i, name: `Rocket ${i}` }));
    find.mockImplementation(async ({ where }) => ({
      docs: where.name.equals ? [{ id: 3, name: 'Rocket' }] : similar,
    }));
    const result = await run({ categoryType: 'artists', nominees: [], bulkNominees: 'Rocket' });
    expect(result.nominees).toEqual([{ artist: 3 }]);
    expect(find.mock.calls[0][0]).not.toHaveProperty('limit');
  });

  it('falls back to a case-insensitive match when the case differs', async () => {
    find.mockImplementation(async ({ where }) => ({
      docs: where.name.like
        ? [
          { id: 8, name: 'HAIM' },
          { id: 9, name: 'Haim Brothers' },
        ]
        : [],
    }));
    const result = await run({ categoryType: 'artists', nominees: [], bulkNominees: 'haim' });
    expect(result.nominees).toEqual([{ artist: 8 }]);
  });

  describe('in a concerts category', () => {
    const findByID = vi.fn();
    const concertRun = async (bulkNominees: string, originalDoc?: Record<string, unknown>) => {
      const data: Record<string, unknown> = { categoryType: 'concerts', poll: 2, bulkNominees };
      if (!originalDoc) data.nominees = [];
      return (await appendBulkNominees({
        data,
        originalDoc,
        req: { user: null, payload: { find, findByID } } as unknown as HookArgs['req'],
        operation: 'update',
        collection: {} as any,
      } as HookArgs)) as Record<string, unknown>;
    };
    const concert = (id: number, artistsText: string) => ({ id, artistsText });

    beforeEach(() => {
      findByID.mockReset().mockResolvedValue({ id: 2, year: 2026 });
    });

    it("links the one published concert at that venue in the poll's year and keeps the line as its label", async () => {
      find.mockResolvedValue({ docs: [concert(4497, 'Beck')] });
      const result = await concertRun('Beck @ The Met');
      expect(result.nominees).toEqual([{ concert: 4497, customLabel: 'Beck @ The Met' }]);
      expect(find).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: 'concerts',
          pagination: false,
          where: {
            and: [
              { 'venue.name': { in: ['The Met'] } },
              { artistsText: { like: 'Beck' } },
              { date: { greater_than_equal: '2026-01-01', less_than: '2027-01-01' } },
              { _status: { equals: 'published' } },
            ],
          },
        }),
      );
    });

    it('matches the headliner of a bill and either venue of an "or" line', async () => {
      find.mockResolvedValue({ docs: [concert(4410, 'Sugar, Wishy')] });
      const result = await concertRun('Sugar w/ Wishy @ Union Transfer or The Fillmore');
      expect(result.nominees).toEqual([
        { concert: 4410, customLabel: 'Sugar w/ Wishy @ Union Transfer or The Fillmore' },
      ]);
      expect(find.mock.calls[0][0].where.and[0]).toEqual({
        'venue.name': { in: ['Union Transfer', 'The Fillmore'] },
      });
      expect(find.mock.calls[0][0].where.and[1]).toEqual({ artistsText: { like: 'Sugar' } });
    });

    it('links an act whose name contains "&" and ignores a parenthetical on the concert', async () => {
      find.mockResolvedValueOnce({ docs: [concert(4300, 'Peter Hook & The Light')] });
      find.mockResolvedValueOnce({
        docs: [concert(4388, 'Band of Horses (Celebrating 20 years of Everything All The Time')],
      });
      const result = await concertRun(
        'Peter Hook & The Light @ Union Transfer\nBand of Horses @ The Fillmore',
      );
      expect(result.nominees).toEqual([
        { concert: 4300, customLabel: 'Peter Hook & The Light @ Union Transfer' },
        { concert: 4388, customLabel: 'Band of Horses @ The Fillmore' },
      ]);
      expect(find.mock.calls[0][0].where.and[1]).toEqual({ artistsText: { like: 'Peter Hook' } });
    });

    it('leaves a line as a label when the concert is at both of its "or" venues', async () => {
      find.mockResolvedValue({
        docs: [concert(4361, 'Lily Allen'), concert(4469, 'Lily Allen')],
      });
      const result = await concertRun('Lily Allen @ The Met or Mann Center');
      expect(result.nominees).toEqual([{ customLabel: 'Lily Allen @ The Met or Mann Center' }]);
    });

    it('leaves a multi-night run as a label', async () => {
      find.mockResolvedValue({
        docs: [concert(4500, 'Geese'), concert(4499, 'Geese')],
      });
      const result = await concertRun('Geese @ The Fillmore');
      expect(result.nominees).toEqual([{ customLabel: 'Geese @ The Fillmore' }]);
    });

    it('does not link an act whose name only contains the artist', async () => {
      find.mockResolvedValue({ docs: [concert(7, 'Alex Gaskarth')] });
      const result = await concertRun('Alex G @ The Fillmore');
      expect(result.nominees).toEqual([{ customLabel: 'Alex G @ The Fillmore' }]);
    });

    it('leaves a line without a venue as a label without looking it up', async () => {
      const result = await concertRun('Sing Us Home Festival');
      expect(result.nominees).toEqual([{ customLabel: 'Sing Us Home Festival' }]);
      expect(find).not.toHaveBeenCalled();
    });

    it('leaves lines as labels when the poll has no year to search', async () => {
      findByID.mockResolvedValue({ id: 2 });
      const result = await concertRun('Beck @ The Met');
      expect(result.nominees).toEqual([{ customLabel: 'Beck @ The Met' }]);
      expect(find).not.toHaveBeenCalled();
    });

    it('skips a line already on the list, even if its concert has since been added', async () => {
      find.mockResolvedValue({ docs: [concert(4497, 'Beck')] });
      const result = await concertRun('Beck @ The Met', {
        nominees: [{ customLabel: 'beck @ the met' }],
      });
      expect(result.nominees).toEqual([{ customLabel: 'beck @ the met' }]);
      expect(find).not.toHaveBeenCalled();
    });
  });

  it('never looks anything up for a custom category', async () => {
    await run({ categoryType: 'custom', nominees: [], bulkNominees: 'The Studio' });
    expect(find).not.toHaveBeenCalled();
  });

  it('reads an artist/title CSV', async () => {
    const result = await run({
      categoryType: 'custom',
      nominees: [],
      bulkNominees: 'Artist,Title\nWet Leg,CPR\n"Beck, Jr.",Run Away',
    });
    expect(result.nominees).toEqual([
      { customLabel: 'Wet Leg - CPR' },
      { customLabel: 'Beck, Jr. - Run Away' },
    ]);
  });

  it('appends one custom-label nominee per non-blank line', async () => {
    const result = await run({
      nominees: [{ song: 1 }],
      bulkNominees: 'Beck - Run Away\n\n  Blondshell - Violins \r\n',
    });
    expect(result.nominees).toEqual([
      { song: 1 },
      { customLabel: 'Beck - Run Away' },
      { customLabel: 'Blondshell - Violins' },
    ]);
    expect(result).not.toHaveProperty('bulkNominees');
  });

  it('skips lines already on the list or repeated, ignoring case', async () => {
    const result = await run({
      nominees: [{ customLabel: 'Beck - Run Away' }],
      bulkNominees: 'beck - run away\nKurt Vile - Zoom 97\nKURT VILE - ZOOM 97',
    });
    expect(result.nominees).toEqual([
      { customLabel: 'Beck - Run Away' },
      { customLabel: 'Kurt Vile - Zoom 97' },
    ]);
  });

  it('appends to the saved nominees when the update omits them', async () => {
    const result = await run(
      { bulkNominees: 'Caroline Rose - Chow Mein' },
      { nominees: [{ song: 7 }] },
    );
    expect(result.nominees).toEqual([{ song: 7 }, { customLabel: 'Caroline Rose - Chow Mein' }]);
  });

  it('leaves data untouched when nothing was pasted', async () => {
    expect(await run({ nominees: [{ song: 1 }], bulkNominees: '  ' })).toEqual({
      nominees: [{ song: 1 }],
    });
  });
});

describe('keepVoteCounts', () => {
  const findByID = vi.fn();
  const run = (
    data: Record<string, unknown>,
    originalDoc: Record<string, unknown> | undefined,
    {
      operation = 'update',
      context = {},
    }: { operation?: string; context?: Record<string, unknown> } = {},
  ) => keepVoteCounts({
    data,
    originalDoc,
    operation,
    req: { context, payload: { findByID } } as unknown as HookArgs['req'],
    collection: {} as any,
  } as HookArgs) as Promise<Record<string, unknown>>;

  const loaded = {
    id: 9,
    nominees: [
      { id: 'a', voteCount: 50 },
      { id: 'b', voteCount: 7 },
    ],
  };

  beforeEach(() => {
    findByID.mockReset();
    findByID.mockResolvedValue({
      nominees: [
        { id: 'a', voteCount: 53 },
        { id: 'b', voteCount: 7 },
      ],
    });
  });

  it('keeps the latest stored counts when the admin form sends stale ones', async () => {
    const result = await run(
      { nominees: [{ id: 'a', voteCount: 10 }, { id: 'b', voteCount: 7 }, { customLabel: 'New' }] },
      loaded,
    );
    expect(findByID).toHaveBeenCalledWith(expect.objectContaining({ id: 9 }));
    expect(result.nominees).toEqual([
      { id: 'a', voteCount: 53 },
      { id: 'b', voteCount: 7 },
      { customLabel: 'New' },
    ]);
  });

  it('lets the vote tally change counts', async () => {
    const data = { nominees: [{ id: 'a', voteCount: 51 }] };
    expect(await run(data, loaded, { context: { [UPDATING_VOTE_COUNT]: true } })).toBe(data);
    expect(findByID).not.toHaveBeenCalled();
  });

  it('leaves creates alone so imports can set counts', async () => {
    const data = { nominees: [{ customLabel: 'Wet Leg', voteCount: 42 }] };
    expect(await run(data, undefined, { operation: 'create' })).toBe(data);
  });
});

const makeArgs = (nominees: unknown[]): HookArgs => ({
  data: { nominees },
  req: { user: null, payload: {} } as HookArgs['req'],
  operation: 'create',
  collection: {} as any,
}) as HookArgs;

describe('validateNominees', () => {
  it('passes when all nominees have a song', () => {
    expect(() => validateNominees(makeArgs([{ song: 1 }, { song: 2 }]))).not.toThrow();
  });

  it('passes when nominees have varied typed fields', () => {
    expect(() => validateNominees(
      makeArgs([
        { song: 1 },
        { record: 2 },
        { artist: 3 },
        { concert: 4 },
        { customLabel: 'Movie' },
      ]),
    )).not.toThrow();
  });

  it('throws when a nominee row has no populated field', () => {
    expect(() => validateNominees(makeArgs([{ song: 1 }, {}]))).toThrow('position 2');
  });

  it('throws when customLabel is an empty string', () => {
    expect(() => validateNominees(makeArgs([{ customLabel: '   ' }]))).toThrow('position 1');
  });

  it('passes when nominees array is empty', () => {
    expect(() => validateNominees(makeArgs([]))).not.toThrow();
  });

  it('passes when data.nominees is undefined', () => {
    const args = makeArgs([]);
    (args as any).data = {};
    expect(() => validateNominees(args)).not.toThrow();
  });
});
