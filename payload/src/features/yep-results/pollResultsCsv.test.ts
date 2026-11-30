import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PayloadRequest } from 'payload';
import { pollResultsCsv } from './pollResultsCsv';

describe('pollResultsCsv', () => {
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
      docs:
        collection === 'year-end-poll-categories'
          ? [
            {
              id: 16,
              displayName: 'Concerts of the Year',
              nominees: [{ customLabel: 'Geese @ The Fillmore', voteCount: 5 }],
            },
          ]
          : [{ category: 16, writeIn: 'Wet Leg @ Union Transfer' }],
    }));
  });

  it("downloads the poll's results as a CSV named after the poll", async () => {
    const res = await pollResultsCsv(request('editor'));

    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(res.headers.get('Content-Disposition')).toBe(
      'attachment; filename="yep-2026-results.csv"',
    );
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder().decode(bytes)).toBe(
      [
        'Category,Type,Rank,Name,Votes',
        'Concerts of the Year,Nominee,1,Geese @ The Fillmore,5',
        'Concerts of the Year,Write-in,1,Wet Leg @ Union Transfer,1',
      ].join('\r\n'),
    );
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'year-end-poll-categories',
        where: { poll: { equals: 2 } },
        pagination: false,
        depth: 1,
      }),
    );
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'year-end-poll-write-ins',
        where: { poll: { equals: 2 } },
        pagination: false,
      }),
    );
  });

  it.each([null, 'dj'])('refuses a %s user', async (role) => {
    const res = await pollResultsCsv(request(role));

    expect(res.status).toBe(403);
    expect(find).not.toHaveBeenCalled();
  });

  it('rejects a non-numeric id', async () => {
    expect((await pollResultsCsv(request('admin', 'abc'))).status).toBe(400);
  });

  it('returns 404 for a missing poll', async () => {
    findByID.mockResolvedValue(null);

    expect((await pollResultsCsv(request('admin'))).status).toBe(404);
  });
});
