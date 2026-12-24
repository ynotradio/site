import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchNowPlaying, getNowPlaying, trackLabel } from './nowPlaying';

const stubFetch = (impl: () => Promise<unknown>) => {
  const mock = vi.fn(impl);
  vi.stubGlobal('fetch', mock);
  return mock;
};
const ok = (body: unknown) => async () => ({ ok: true, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe('fetchNowPlaying', () => {
  it('maps the Live365 response and keeps four recent tracks', async () => {
    stubFetch(
      ok({
        'current-track': { artist: 'Band', title: 'Song', art: 'https://art/1.jpg' },
        'last-played': Array.from({ length: 8 }, (_, i) => ({ artist: `A${i}`, title: 'B' })),
      }),
    );
    const result = await fetchNowPlaying();
    expect(result.available).toBe(true);
    expect(result.current).toEqual({ artist: 'Band', title: 'Song', art: 'https://art/1.jpg' });
    expect(result.recent.map((t) => t.artist)).toEqual(['A0', 'A1', 'A2', 'A3']);
  });

  it.each([
    ['a network error', () => Promise.reject(new Error('down'))],
    ['an error status', async () => ({ ok: false })],
  ])('falls back on %s', async (_label, impl) => {
    stubFetch(impl);
    await expect(fetchNowPlaying()).resolves.toMatchObject({
      available: false,
      current: { title: 'Y-Not Radio' },
    });
  });
});

describe('getNowPlaying', () => {
  it('asks Live365 at most once per 30 seconds', async () => {
    const mock = stubFetch(ok({}));
    await Promise.all([getNowPlaying(1_000_000), getNowPlaying(1_029_999)]);
    expect(mock).toHaveBeenCalledTimes(1);
    await getNowPlaying(1_030_000);
    expect(mock).toHaveBeenCalledTimes(2);
  });
});

describe('trackLabel', () => {
  it('omits the dash when a part is missing', () => {
    expect(trackLabel({ artist: 'Band', title: 'Song', art: '' })).toBe('Band – Song');
    expect(trackLabel({ artist: '', title: 'Song', art: '' })).toBe('Song');
  });
});
