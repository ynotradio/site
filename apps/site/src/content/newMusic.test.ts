import { describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { formatRelease, getNewMusic, groupByRelease } from './newMusic';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

describe('formatRelease', () => {
  it.each([
    ['2026-04-01', 'April 1st, 2026'],
    ['2026-04-02', 'April 2nd, 2026'],
    ['2026-04-03', 'April 3rd, 2026'],
    ['2026-04-12', 'April 12th, 2026'],
    ['2026-04-20', 'April 20th, 2026'],
    ['2026-04-23', 'April 23rd, 2026'],
  ])('%s → %s', (date, expected) => {
    expect(formatRelease(date)).toBe(expected);
  });
});

describe('groupByRelease', () => {
  it('groups by day and sorts by artist without "The", then by title', () => {
    const song = (artist: string, title: string, releaseDate: string, streamUrl?: string) => ({
      artist: { name: artist },
      title,
      releaseDate,
      streamUrl,
    });
    expect(
      groupByRelease([
        song('Wednesday', 'B', '2026-12-14T12:00:00.000Z'),
        song('The Beths', 'Z', '2026-12-14T00:00:00.000Z', 'https://songs.example/1'),
        song('Wednesday', 'A', '2026-12-14T00:00:00.000Z', 'javascript:alert(1)'),
        song('Alvvays', 'C', '2026-12-07T00:00:00.000Z'),
      ]),
    ).toEqual([
      {
        label: 'December 14th, 2026',
        songs: [
          { artist: 'The Beths', title: 'Z', url: 'https://songs.example/1' },
          { artist: 'Wednesday', title: 'A', url: '' },
          { artist: 'Wednesday', title: 'B', url: '' },
        ],
      },
      { label: 'December 7th, 2026', songs: [{ artist: 'Alvvays', title: 'C', url: '' }] },
    ]);
  });
});

describe('getNewMusic', () => {
  it('asks for featured songs from the last six months', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
    await getNewMusic(new Date('2026-12-25T02:00:00Z'));
    expect(find.mock.calls[0][0].where).toEqual({
      featureOnNewMusic: { equals: true },
      releaseDate: { greater_than_equal: '2026-06-25T00:00:00.000Z' },
    });
  });
});
