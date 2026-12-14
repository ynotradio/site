import { describe, expect, it, vi } from 'vitest';

import {
  formatConcertDate,
  getUpcomingConcerts,
  sanitizeTitleHtml,
  stationMidnightUtc,
  toConcertRow,
} from './concerts.mjs';

describe('formatConcertDate', () => {
  it('matches PHP date("D m/d") on the UTC calendar date', () => {
    expect(formatConcertDate('2027-01-02T12:00:00.000Z')).toBe('Sat 01/02');
    expect(formatConcertDate('2027-02-01T12:00:00.000Z')).toBe('Mon 02/01');
  });
});

describe('stationMidnightUtc', () => {
  it('handles standard and daylight time in New York', () => {
    expect(stationMidnightUtc('2027-01-15').toISOString()).toBe('2027-01-15T05:00:00.000Z');
    expect(stationMidnightUtc('2027-07-15').toISOString()).toBe('2027-07-15T04:00:00.000Z');
  });
});

describe('sanitizeTitleHtml', () => {
  it('escapes plain text', () => {
    expect(sanitizeTitleHtml('Tom & Jerry')).toBe('Tom &amp; Jerry');
  });

  it('keeps the inline allowlist and strips everything else', () => {
    expect(sanitizeTitleHtml('<b>Band</b><script>x()</script><br>')).toBe('<b>Band</b>x()<br>');
  });

  it('drops event handlers and neutralises unsafe links', () => {
    expect(sanitizeTitleHtml('<a href="javascript:alert(1)" onclick="x()">Go</a>')).toBe(
      '<a href="#">Go</a>',
    );
    expect(sanitizeTitleHtml('<a href="https://band.example">Go</a>')).toBe(
      '<a href="https://band.example">Go</a>',
    );
  });
});

describe('toConcertRow', () => {
  it('joins artist names when there is no title HTML', () => {
    const row = toConcertRow({
      id: 3,
      date: '2027-02-01T12:00:00.000Z',
      titleHtml: '',
      artists: [{ name: 'Sample Band' }, { name: 'Test & Group' }],
      venue: { name: 'World Cafe Live' },
      ticketInfo: 'SOLD OUT',
      ticketUrl: 'https://tickets.example',
    });

    expect(row).toEqual({
      id: 3,
      date: 'Mon 02/01',
      artistHtml: 'Sample Band, Test &amp; Group',
      venue: 'World Cafe Live',
      ticketInfo: 'SOLD OUT',
      ticketUrl: 'https://tickets.example',
      soldOut: true,
    });
  });
});

describe('getUpcomingConcerts', () => {
  it('asks Payload for published concerts from station midnight, oldest first', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ docs: [] }) });

    await getUpcomingConcerts({
      payloadUrl: 'http://payload.test',
      now: new Date('2027-01-15T03:00:00Z'), // still Jan 14 in New York
      fetchImpl,
    });

    const url = new URL(fetchImpl.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe('http://payload.test/api/concerts');
    expect(url.searchParams.get('sort')).toBe('date');
    expect(url.searchParams.get('where[_status][equals]')).toBe('published');
    expect(url.searchParams.get('where[date][greater_than_equal]')).toBe(
      '2027-01-14T05:00:00.000Z',
    );
  });

  it('throws when Payload fails so the PHP shell falls back', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(getUpcomingConcerts({ fetchImpl })).rejects.toThrow('503');
  });
});
