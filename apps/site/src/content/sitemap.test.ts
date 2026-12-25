import { expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { getSitemapPaths } from './sitemap';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

it('lists published content once, at its main address', async () => {
  const docs = {
    pages: [{ slug: 'donate' }, { slug: 'top225of2025' }, { slug: null }],
    cdoftheweek: [{ id: 7 }],
  };
  const find = vi.fn(async ({ collection }: { collection: keyof typeof docs }) => ({
    docs: docs[collection],
  }));
  vi.mocked(payloadClient).mockResolvedValue({ find } as never);

  const paths = await getSitemapPaths();
  expect(paths).toEqual(
    expect.arrayContaining(['/', '/concerts', '/pages?page=top225of2025', '/cdoftheweek?id=7']),
  );
  expect(paths).not.toContain('/pages');
  expect(paths.filter((path) => path === '/donate')).toHaveLength(1);
  find.mock.calls.forEach(([query]) => {
    expect(query).toMatchObject({ where: { _status: { equals: 'published' } } });
  });
});
