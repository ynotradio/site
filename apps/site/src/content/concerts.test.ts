import { describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { formatConcertDate, getUpcomingConcerts, toConcert } from './concerts';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

const title = (text: string) => ({
  root: {
    type: 'root',
    children: [{ type: 'paragraph', children: [{ type: 'text', text, format: 0 }] }],
  },
});

describe('formatConcertDate', () => {
  it('matches PHP date("D m/d")', () => {
    expect(formatConcertDate('2027-01-02T12:00:00.000Z')).toBe('Sat 01/02');
  });
});

describe('toConcert', () => {
  const base = { date: '2027-01-02T12:00:00.000Z' };

  it('uses the title when there is one, escaped once', () => {
    const doc = { ...base, title: title('Tom & Jerry') as never, artists: [{ name: 'A' }] };
    expect(toConcert(doc).titleHtml).toBe('Tom &amp; Jerry');
  });

  it('otherwise joins the artist names, escaped', () => {
    const doc = { ...base, artists: [{ name: 'A & B' }, { name: '<C>' }], venue: { name: 'UT' } };
    expect(toConcert(doc)).toMatchObject({ titleHtml: 'A &amp; B, &lt;C&gt;', venue: 'UT' });
  });

  it('keeps line breaks in ticket info', () => {
    expect(toConcert({ ...base, ticketInfo: 'SOLD OUT<br>2nd show' })).toMatchObject({
      ticketHtml: 'SOLD OUT<br>2nd show',
      soldOut: false,
    });
  });

  it('drops ticket URLs that are not http(s)', () => {
    expect(toConcert({ ...base, ticketUrl: 'javascript:alert(1)' }).ticketUrl).toBe('');
    expect(toConcert({ ...base, ticketUrl: ' https://t.example/1 ' }).ticketUrl).toBe(
      'https://t.example/1',
    );
  });
});

describe('getUpcomingConcerts', () => {
  it('asks for published concerts from the station day onward, in PHP order', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
    await getUpcomingConcerts(new Date('2027-01-03T02:00:00Z'));
    expect(find.mock.calls[0][0]).toMatchObject({
      where: {
        _status: { equals: 'published' },
        date: { greater_than_equal: '2027-01-02T12:00:00.000Z' },
      },
      sort: ['date', 'legacyId', 'id'],
      limit: 500,
    });
  });
});
