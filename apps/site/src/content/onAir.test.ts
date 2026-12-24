import { describe, expect, it, vi } from 'vitest';
import { findOnAir, formatHost, stationClock } from './onAir';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

describe('formatHost', () => {
  it.each([
    ['Morning Show', 'Josh', '<i>Morning Show</i> w/ Josh'],
    ['', 'Josh', 'Josh'],
    ['Indie Hour w/ Guest DJ', '', '<i>Indie Hour</i> w/ Guest DJ'],
    ['A W/ B w/ C', '', '<i>A</i> w/ B w/ C'],
    ['<b>Special</b>', '', '<b>Special</b>'],
    ['Plain', '', 'Plain'],
    ['', '', ''],
  ])('(%j, %j) → %j', (show, host, expected) => {
    expect(formatHost(show, host)).toBe(expected);
  });
});

describe('findOnAir', () => {
  const shows = [
    { startTime: '11:00', endTime: '13:00', name: 'Lunch', host: { displayName: 'Josh' } },
    {
      startTime: '13:00',
      endTime: '17:00',
      host: { displayName: 'A Very Long Display Name For A DJ Slot' },
    },
  ];

  it('picks the slot containing the station time and strips italics', () => {
    expect(findOnAir(shows, '12:30:00')).toBe('Lunch w/ Josh');
  });

  it('treats the end time as exclusive and truncates to 35 characters', () => {
    expect(findOnAir(shows, '13:00:00')).toBe('A Very Long Display Name For A DJ S');
  });

  it('returns nothing outside every slot', () => {
    expect(findOnAir(shows, '18:00:00')).toBe('');
  });
});

describe('stationClock', () => {
  it('formats Eastern time as HH:MM:SS', () => {
    expect(stationClock(new Date('2027-07-01T16:05:09Z'))).toBe('12:05:09');
    expect(stationClock(new Date('2027-07-01T04:05:09Z'))).toBe('00:05:09');
  });
});
