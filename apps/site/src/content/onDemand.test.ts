import { beforeEach, describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { getEpisode, getEpisodeList, getEpisodes, toEpisode } from './onDemand';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

const doc = {
  id: 7,
  date: '2026-10-30T12:00:00.000Z',
  headline: 'The Beths',
  audioUrl: '248106254_aQ0GF',
  songs: [{ title: 'Metal' }, 12, { title: 'Expert In A Dying Field' }],
  description: {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [
            {
              type: 'link',
              fields: { url: 'https://band.example', newTab: false },
              children: [{ type: 'text', text: 'Band', format: 0 }],
            },
          ],
        },
      ],
    },
  } as never,
};

describe('toEpisode', () => {
  it('joins the songs and opens links in the note in a new tab', () => {
    expect(toEpisode(doc)).toEqual({
      id: 7,
      headline: 'The Beths',
      date: '10/30/26',
      imageUrl: '',
      noteHtml:
        '<p><a href="https://band.example" rel="noopener noreferrer" target="_blank">Band</a></p>',
      songs: 'Metal / Expert In A Dying Field',
      playerUrl: 'https://www.opendrive.com/player/248106254_aQ0GF',
    });
  });

  it('has no player without an OpenDrive ID', () => {
    const audioUrl = 'http://www.4shared.com/embed/613992507/42046fe3';
    expect(toEpisode({ ...doc, audioUrl }).playerUrl).toBe('');
    expect(toEpisode({ ...doc, audioUrl: null }).playerUrl).toBe('');
  });
});

describe('queries', () => {
  const find = vi.fn();

  beforeEach(() => {
    find.mockReset().mockResolvedValue({ docs: [], totalPages: 0 });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
  });

  it('only asks for published episodes', async () => {
    await getEpisodes('date', 2);
    await getEpisodeList();
    await getEpisode(7);
    expect(find.mock.calls.map(([args]) => args.where)).toEqual([
      { _status: { equals: 'published' } },
      { _status: { equals: 'published' } },
      { _status: { equals: 'published' }, id: { equals: 7 } },
    ]);
  });

  it('pages five at a time', async () => {
    find.mockResolvedValue({ docs: [doc], totalPages: 106 });
    const { episodes, lastPage } = await getEpisodes('artist', 2);
    expect(find.mock.calls[0][0]).toMatchObject({
      limit: 5,
      page: 2,
      sort: ['headline', '-id'],
    });
    expect(episodes).toHaveLength(1);
    expect(lastPage).toBe(106);
  });

  it('returns null for an unknown episode', async () => {
    await expect(getEpisode(1)).resolves.toBeNull();
  });
});
