import { describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { getStories, toStory } from './stories';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

describe('toStory', () => {
  it('falls back to the typed image address', () => {
    expect(
      toStory({ headline: 'Rodney', imageUrl: 'images/rodney.png', linkUrl: 'rodney.php' }),
    ).toEqual({
      headline: 'Rodney',
      imageUrl: 'https://www.ynotradio.net/images/rodney.png',
      linkUrl: '/rodney',
      bodyHtml: '',
    });
  });
});

describe('getStories', () => {
  it('asks for published front page stories running today at the station', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
    await getStories(new Date('2026-12-25T02:00:00Z'));
    expect(find.mock.calls[0][0]).toMatchObject({
      where: {
        _status: { equals: 'published' },
        showOnFrontPage: { equals: true },
        startDate: { less_than_equal: '2026-12-24T23:59:59.999Z' },
        endDate: { greater_than_equal: '2026-12-24T00:00:00.000Z' },
      },
      sort: ['priority', 'id'],
    });
  });
});
