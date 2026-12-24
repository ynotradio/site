import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  formatWeek,
  getCdReviews,
  getPastReviews,
  latestIds,
  toCdReview,
  toPastReview,
} from './cdOfTheWeek';
import { payloadClient } from './client';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

const artist = { name: 'Noun', website: 'https://noun.example' };
const doc = {
  id: 7,
  date: '2027-01-04T00:00:00.000Z',
  record: { title: 'Holy Hell', label: 'Don Giovanni', artist },
  reviewer: { name: 'Joey O.' },
};

describe('toCdReview', () => {
  it('prefers the review’s own artist URL over the artist’s website', () => {
    expect(toCdReview(doc)).toMatchObject({
      album: { artist: 'Noun', title: 'Holy Hell', label: 'Don Giovanni' },
      artistUrl: 'https://noun.example',
      reviewer: 'Joey O.',
    });
    expect(toCdReview({ ...doc, artistUrl: 'https://other.example' }).artistUrl).toBe(
      'https://other.example',
    );
    expect(toCdReview({ ...doc, artistUrl: 'javascript:alert(1)' }).artistUrl).toBe('');
  });

  it('copes with a missing record', () => {
    expect(toCdReview({ id: 7, date: doc.date, record: 12 }).album.artist).toBe('');
  });
});

describe('latestIds', () => {
  it('returns every review from the newest day, whatever time is stored', () => {
    const reviews = [
      { ...doc, id: 9, date: '2027-01-04T12:00:00.000Z' },
      doc,
      { ...doc, id: 5, date: '2026-12-28T00:00:00.000Z' },
    ].map(toPastReview);
    expect(latestIds(reviews)).toEqual([9, 7]);
    expect(latestIds([])).toEqual([]);
  });
});

describe('formatWeek', () => {
  it('matches PHP date("n/j/y")', () => {
    expect(formatWeek('2027-01-04')).toBe('1/4/27');
    expect(formatWeek('2009-11-23')).toBe('11/23/09');
  });
});

describe('queries', () => {
  const find = vi.fn().mockResolvedValue({ docs: [] });

  beforeEach(() => {
    find.mockClear();
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
  });

  it('only ever ask for published reviews', async () => {
    await getPastReviews();
    await getCdReviews([7]);
    expect(find.mock.calls.map(([args]) => args.where)).toEqual([
      { _status: { equals: 'published' } },
      { _status: { equals: 'published' }, id: { in: [7] } },
    ]);
  });
});
