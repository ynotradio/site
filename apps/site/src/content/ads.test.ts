import { describe, expect, it, vi } from 'vitest';
import { getCurrentAds, toAd } from './ads';
import { payloadClient } from './client';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

describe('toAd', () => {
  it('prefers the Cloudinary upload over the legacy URL', () => {
    const doc = { name: 'X', image: { filename: 'ad.jpg' }, imageUrl: 'http://old' };
    expect(toAd(doc, 'cloud').picUrl).toBe(
      'https://res.cloudinary.com/cloud/image/upload/c_limit,w_600,q_auto,f_auto/ad.jpg',
    );
    expect(toAd({ ...doc, image: null }, 'cloud').picUrl).toBe('http://old');
  });
});

describe('getCurrentAds', () => {
  it('asks only for published ads running now', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
    await getCurrentAds(new Date('2027-01-02T03:04:05Z'));
    expect(find.mock.calls[0][0].where).toEqual({
      _status: { equals: 'published' },
      startDate: { less_than_equal: '2027-01-02T03:04:05.000Z' },
      endDate: { greater_than_equal: '2027-01-02T03:04:05.000Z' },
    });
  });
});
