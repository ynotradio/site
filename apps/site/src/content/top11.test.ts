import { beforeEach, describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { getTop11, toEntries } from './top11';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

const song = (title: string) => ({ title, artist: { name: 'Metric' } });

describe('toEntries', () => {
  it('marks ties and skips ahead after them', () => {
    const entries = toEntries([
      { tiedWithAbove: true, song: song('A') },
      { song: song('B') },
      { tiedWithAbove: true, song: song('C') },
      { tiedWithAbove: true, song: 12 },
      { song: song('D') },
    ]);
    expect(entries.map(({ place, artist, title }) => [place, artist, title])).toEqual([
      ['1', 'Metric', 'A'],
      ['T-2', 'Metric', 'B'],
      ['T-2', 'Metric', 'C'],
      ['T-2', '', ''],
      ['5', 'Metric', 'D'],
    ]);
  });
});

describe('getTop11', () => {
  const find = vi.fn();
  const contest = { id: 22, weekOf: '2026-12-24T12:00:00.000Z', status: 'published' };

  beforeEach(() => {
    find.mockReset().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
  });

  it('prefers the open contest', async () => {
    find.mockResolvedValueOnce({ docs: [{ ...contest, status: 'open' }] });
    await expect(getTop11()).resolves.toMatchObject({
      votingOpen: true,
      weekOf: 'December 24, 2026',
    });
    expect(find.mock.calls[0][0].where).toEqual({ status: { equals: 'open' } });
  });

  it('otherwise shows the newest contest, with the week before in the title', async () => {
    find
      .mockResolvedValueOnce({ docs: [] })
      .mockResolvedValueOnce({ docs: [contest] })
      .mockResolvedValueOnce({ docs: [{ ...contest, weekOf: '2026-12-10T12:00:00.000Z' }] });
    await expect(getTop11()).resolves.toMatchObject({
      votingOpen: false,
      weekOf: 'December 10, 2026',
    });
    expect(find.mock.calls[1][0].where).toEqual({ status: { not_equals: 'draft' } });
    expect(find.mock.calls[2][0].where.status).toEqual({ not_equals: 'draft' });
  });

  it('uses the week an editor chose', async () => {
    const resultsWeekOf = '2026-12-03T12:00:00.000Z';
    find.mockResolvedValueOnce({ docs: [{ ...contest, resultsWeekOf }] });
    expect((await getTop11())?.weekOf).toBe('December 3, 2026');
    expect(find).toHaveBeenCalledTimes(1);
  });

  it('is null without a contest', async () => {
    await expect(getTop11()).resolves.toBeNull();
  });
});
