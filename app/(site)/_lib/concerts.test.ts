import { describe, expect, it, vi } from 'vitest';
import type { Payload } from 'payload';
import { formatConcertDate, getUpcomingConcerts, toConcertRow } from './concerts';

const titleState = (text: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: null,
    format: '',
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: null,
        format: '',
        indent: 0,
        textFormat: 0,
        children: [
          { type: 'text', version: 1, text, format: 0, mode: 'normal', style: '', detail: 0 },
        ],
      },
    ],
  },
});

describe('formatConcertDate', () => {
  it('matches PHP date("D m/d") for a noon-UTC date', () => {
    expect(formatConcertDate('2027-01-02T12:00:00.000Z')).toBe('Sat 01/02');
  });
});

describe('toConcertRow', () => {
  const base = { id: 1, date: '2027-01-02T12:00:00.000Z' };

  it('joins artist names in order and reads the venue name', () => {
    const row = toConcertRow({
      ...base,
      artists: [{ name: 'A' }, { name: 'B' }],
      venue: { name: 'Union Transfer' },
    });
    expect(row.artists).toBe('A, B');
    expect(row.venue).toBe('Union Transfer');
    expect(row.titleHtml).toBe('');
  });

  it('renders the Lexical title once-escaped', () => {
    const row = toConcertRow({ ...base, title: titleState('Tom & Jerry') as never });
    expect(row.titleHtml).toBe('Tom &amp; Jerry');
  });

  it('drops ticket URLs that are not http(s)', () => {
    expect(toConcertRow({ ...base, ticketUrl: 'data:text/html,x' }).ticketUrl).toBe('');
    expect(toConcertRow({ ...base, ticketUrl: ' https://t.example/1 ' }).ticketUrl).toBe(
      'https://t.example/1',
    );
  });

  it('flags SOLD OUT', () => {
    expect(toConcertRow({ ...base, ticketInfo: 'SOLD OUT' }).soldOut).toBe(true);
  });
});

describe('getUpcomingConcerts', () => {
  it('queries published concerts from the station day onward, in PHP order', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] });
    await getUpcomingConcerts({ find } as unknown as Payload, new Date('2027-01-03T02:00:00Z'));
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'concerts',
        where: {
          _status: { equals: 'published' },
          date: { greater_than_equal: '2027-01-02T12:00:00.000Z' },
        },
        sort: ['date', 'legacyId', 'id'],
        limit: 500,
      }),
    );
  });
});
