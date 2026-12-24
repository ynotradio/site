import { describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { getOnAirDjs, toDj } from './djs';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

describe('toDj', () => {
  it('falls back to the names of the people', () => {
    const person = [{ name: 'Josh' }, 7, { name: 'Joey' }];
    expect(toDj({ person }).name).toBe('Josh & Joey');
    expect(toDj({ person, displayName: 'The Morning Show' }).name).toBe('The Morning Show');
  });

  it('only links to http(s) URLs that have text', () => {
    const url = 'https://social.example/josh';
    expect(toDj({ externalConnectText: 'Follow', externalConnectUrl: url }).link).toEqual({
      text: 'Follow',
      url,
    });
    expect(toDj({ externalConnectUrl: url }).link).toBeNull();
    expect(
      toDj({ externalConnectText: 'Follow', externalConnectUrl: 'javascript:alert(1)' }).link,
    ).toBeNull();
  });
});

describe('getOnAirDjs', () => {
  it('asks for published DJs who are not off air, in the order editors set', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
    await getOnAirDjs();
    expect(find.mock.calls[0][0]).toMatchObject({
      where: { _status: { equals: 'published' }, onAir: { not_equals: false } },
      sort: 'sortOrder',
    });
  });
});
