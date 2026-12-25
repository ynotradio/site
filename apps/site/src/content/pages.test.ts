import { beforeEach, describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { getPage, slugify, toPage } from './pages';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

describe('slugify', () => {
  it.each([
    ['y100:-20-years-gone', 'y100-20-years-gone'],
    ['Record Store Day', 'record-store-day'],
    ['donate', 'donate'],
  ])('%s → %s', (permalink, slug) => {
    expect(slugify(permalink)).toBe(slug);
  });
});

describe('toPage', () => {
  it('prints HTML pages exactly as written', () => {
    const contentHtml = '<center><iframe src="https://forms.example"></iframe></center>';
    const doc = { slug: 'contests', title: 'Contests', contentType: 'html', contentHtml } as const;
    expect(toPage(doc)).toEqual({
      slug: 'contests',
      title: 'Contests',
      bannerUrl: '',
      centerTitle: false,
      bodyHtml: contentHtml,
    });
  });

  it('converts rich text pages and ignores their unused HTML', () => {
    const content = {
      root: {
        type: 'root',
        children: [{ type: 'paragraph', children: [{ type: 'text', text: 'A & B', format: 0 }] }],
      },
    } as never;
    expect(
      toPage({ title: 'T', contentType: 'richText', content, contentHtml: 'old' }).bodyHtml,
    ).toBe('<p>A &amp; B</p>');
  });
});

describe('getPage', () => {
  const find = vi.fn();

  beforeEach(() => {
    find.mockReset().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
  });

  it('only asks for published pages', async () => {
    await expect(getPage('y100:-20-years-gone')).resolves.toBeNull();
    expect(find.mock.calls[0][0].where).toEqual({
      _status: { equals: 'published' },
      slug: { in: ['y100:-20-years-gone', 'y100-20-years-gone'] },
    });
  });

  it('prefers the exact address', async () => {
    find.mockResolvedValue({
      docs: [
        { slug: 'a-b', title: 'Slugified' },
        { slug: 'a--b', title: 'Exact' },
      ],
    });
    expect((await getPage('a--b'))?.title).toBe('Exact');
  });

  it('skips the query without an address', async () => {
    await expect(getPage('')).resolves.toBeNull();
    expect(find).not.toHaveBeenCalled();
  });
});
