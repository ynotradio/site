import { describe, expect, it, vi } from 'vitest';
import { findOnAir, formatLegacyHost, getNowPlaying, stationClock, toAd } from './shell';

describe('formatLegacyHost', () => {
  it.each([
    ['Morning Show', 'Josh', '<i>Morning Show</i> w/ Josh'],
    ['', 'Josh', 'Josh'],
    ['Indie Hour w/ Guest DJ', '', '<i>Indie Hour</i> w/ Guest DJ'],
    ['A W/ B w/ C', '', '<i>A</i> w/ B w/ C'],
    ['<b>Special</b>', '', '<b>Special</b>'],
    ['Plain', '', 'Plain'],
    ['', '', ''],
  ])('(%j, %j) → %j', (show, host, expected) => {
    expect(formatLegacyHost(show, host)).toBe(expected);
  });
});

describe('findOnAir', () => {
  const shows = [
    { startTime: '11:00', endTime: '13:00', name: 'Lunch', host: { displayName: 'Josh' } },
    {
      startTime: '13:00',
      endTime: '17:00',
      name: '',
      host: { displayName: 'A Very Long Display Name For A DJ Slot' },
    },
  ];

  it('picks the slot containing the station time and strips italics', () => {
    expect(findOnAir(shows, '12:30:00')).toBe('Lunch w/ Josh');
  });

  it('treats the end time as exclusive and truncates to 35 chars', () => {
    expect(findOnAir(shows, '13:00:00')).toBe('A Very Long Display Name For A DJ S');
  });

  it('returns empty outside every slot', () => {
    expect(findOnAir(shows, '18:00:00')).toBe('');
  });
});

describe('stationClock', () => {
  it('formats Eastern time as HH:MM:SS', () => {
    expect(stationClock(new Date('2027-07-01T16:05:09Z'))).toBe('12:05:09');
  });
});

describe('toAd', () => {
  it('prefers the Cloudinary upload over the legacy URL', () => {
    expect(
      toAd({ id: 1, name: 'X', image: { filename: 'ad.jpg' }, imageUrl: 'http://old' }, 'cloud')
        .picUrl,
    ).toBe('https://res.cloudinary.com/cloud/image/upload/c_limit,w_600,q_auto,f_auto/ad.jpg');
    expect(toAd({ id: 1, name: 'X', image: null, imageUrl: 'http://old' }, 'cloud').picUrl).toBe(
      'http://old',
    );
  });
});

describe('getNowPlaying', () => {
  it('maps the Live365 payload', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        'current-track': { artist: 'Band', title: 'Song' },
        'last-played': [{ artist: 'A', title: 'B' }],
      }),
    });
    await expect(getNowPlaying(fetchImpl as unknown as typeof fetch)).resolves.toEqual({
      available: true,
      current: { artist: 'Band', title: 'Song' },
      recent: [{ artist: 'A', title: 'B' }],
    });
  });

  it('falls back when Live365 fails', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error('down'));
    const result = await getNowPlaying(fetchImpl as unknown as typeof fetch);
    expect(result.available).toBe(false);
    expect(result.current.title).toBe('Y-Not Radio');
  });
});
