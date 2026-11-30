import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PayloadRequest } from 'payload';
import { pollResultsData } from './pollResultsData';
import { pollEntrants } from './pollEntrants';

const categories = [
  {
    id: 13,
    displayName: 'Songs of the Year',
    nominees: [
      { id: 'a1', customLabel: 'Wishy - Sick Sense', voteCount: 2 },
      { id: 'a2', customLabel: 'Geese - Taxes', voteCount: 1 },
    ],
  },
];

describe('results endpoints', () => {
  const findByID = vi.fn();
  const find = vi.fn();
  const request = (role: string | null, id = '2') => ({
    user: role ? { role } : null,
    routeParams: { id },
    payload: { findByID, find },
  }) as unknown as PayloadRequest;

  beforeEach(() => {
    findByID.mockReset().mockResolvedValue({ id: 2, slug: 'yep-2026' });
    find.mockReset().mockImplementation(async ({ collection }) => ({
      docs: {
        'year-end-poll-categories': categories,
        'year-end-poll-write-ins': [{ category: 13, writeIn: 'Wet Leg', userId: 'auth0|pat' }],
        'year-end-poll-votes': [
          { category: 13, nomineeId: 'a1', userId: 'auth0|pat' },
          { category: 13, nomineeId: 'a1', userId: 'auth0|sam' },
          { category: 13, nomineeId: 'a2', userId: 'auth0|pat' },
        ],
        'year-end-poll-contestants': [
          { id: 9, name: 'Pat Q', email: 'pat@example.com', userId: 'auth0|pat' },
        ],
      }[collection as string],
    }));
  });

  describe('pollResultsData', () => {
    it('ranks each category and counts the voters', async () => {
      const res = await pollResultsData(request('editor'));
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
      expect(body.voters).toBe(2);
      expect(body.categories).toEqual([
        {
          id: '13',
          name: 'Songs of the Year',
          ballots: 2,
          nominees: [
            { rank: 1, name: 'Wishy - Sick Sense', votes: 2 },
            { rank: 2, name: 'Geese - Taxes', votes: 1 },
          ],
          writeIns: [{ rank: 1, name: 'Wet Leg', votes: 1 }],
        },
      ]);
      expect(find).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: 'year-end-poll-votes',
          where: { poll: { equals: 2 } },
          select: { category: true, userId: true },
          pagination: false,
        }),
      );
    });

    it.each([null, 'dj'])('refuses a %s user', async (role) => {
      expect((await pollResultsData(request(role))).status).toBe(403);
      expect(find).not.toHaveBeenCalled();
    });

    it('rejects a bad id and an unknown poll', async () => {
      expect((await pollResultsData(request('admin', 'abc'))).status).toBe(400);
      findByID.mockResolvedValue(null);
      expect((await pollResultsData(request('admin'))).status).toBe(404);
    });
  });

  describe('pollEntrants', () => {
    it("returns the prize entrants with each one's picks", async () => {
      const res = await pollEntrants(request('admin'));
      const { entrants } = await res.json();

      expect(res.status).toBe(200);
      expect(entrants).toEqual([
        expect.objectContaining({
          name: 'Pat Q',
          voted: 1,
          ballot: [
            {
              category: 'Songs of the Year',
              picks: ['Geese - Taxes', 'Wishy - Sick Sense'],
              writeIn: 'Wet Leg',
            },
          ],
        }),
      ]);
      expect(find).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: 'year-end-poll-votes',
          select: { category: true, nomineeId: true, userId: true },
        }),
      );
    });

    it.each([null, 'dj'])('refuses a %s user', async (role) => {
      expect((await pollEntrants(request(role))).status).toBe(403);
      expect(find).not.toHaveBeenCalled();
    });
  });
});
