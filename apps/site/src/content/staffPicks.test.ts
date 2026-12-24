import { beforeEach, describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { getStaffPicks, toStaffPick } from './staffPicks';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

describe('toStaffPick', () => {
  it('splits lines and turns Mixcloud shows into mini players', () => {
    expect(
      toStaffPick({
        name: 'Josh',
        details: 'Program Director\r\n\n Weekdays ',
        mixcloudUrls:
          'https://www.mixcloud.com/ynotradio/best-of/\nhttps://example.com/x\njavascript:mixcloud.com',
        songs: [{ artist: 'The Beths', title: 'Metal' }, { title: 'Untitled' }],
      }),
    ).toEqual({
      name: 'Josh',
      showName: '',
      details: ['Program Director', 'Weekdays'],
      songs: [
        { artist: 'The Beths', title: 'Metal' },
        { artist: '', title: 'Untitled' },
      ],
      albums: [],
      playerUrls: [
        'https://player-widget.mixcloud.com/widget/iframe/?mini=1&hide_artwork=1&hide_cover=1&feed=%2Fynotradio%2Fbest-of%2F',
      ],
    });
  });
});

describe('getStaffPicks', () => {
  const find = vi.fn();

  beforeEach(() => {
    find.mockReset();
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
  });

  it('skips years whose poll is still a draft', async () => {
    find
      .mockResolvedValueOnce({ docs: [{ year: 2027 }] })
      .mockResolvedValueOnce({ docs: [{ year: 2026 }] })
      .mockResolvedValue({ docs: [] });
    await expect(getStaffPicks()).resolves.toEqual({ year: 2026, banner: null, picks: [] });
    expect(find.mock.calls[1][0].where).toEqual({
      and: [{ _status: { equals: 'published' } }, { year: { not_equals: 2027 } }],
    });
  });

  it('only asks for published picks and polls that have opened', async () => {
    find
      .mockResolvedValueOnce({ docs: [] })
      .mockResolvedValueOnce({ docs: [{ year: 2026 }] })
      .mockResolvedValue({ docs: [] });
    await getStaffPicks();
    const queries = find.mock.calls.slice(2).map(([args]) => [args.collection, args.where]);
    expect(Object.fromEntries(queries)).toEqual({
      'year-end-polls': { year: { equals: 2026 }, status: { not_equals: 'draft' } },
      'year-end-staff-picks': { _status: { equals: 'published' }, year: { equals: 2026 } },
    });
  });

  it('is null before any picks are published', async () => {
    find.mockResolvedValue({ docs: [] });
    await expect(getStaffPicks()).resolves.toBeNull();
  });
});
