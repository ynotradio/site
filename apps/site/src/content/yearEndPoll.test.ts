import { describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { getYearEndPoll, toYearEndPoll } from './yearEndPoll';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

const poll = {
  name: 'Year End Poll 2026',
  status: 'open',
  votingOpensAt: '2026-12-01T03:00:00.000Z',
  votingClosesAt: '2026-12-24T04:59:00.000Z',
};

describe('toYearEndPoll', () => {
  it.each([
    ['2026-11-30T00:00:00Z', 'upcoming'],
    ['2026-12-10T00:00:00Z', 'open'],
    ['2026-12-24T05:00:00Z', 'closed'],
  ])('on %s voting is %s', (now, voting) => {
    expect(toYearEndPoll(poll, new Date(now)).voting).toBe(voting);
  });

  it('is closed whatever the dates say once an editor closes it', () => {
    const now = new Date('2026-12-10T00:00:00Z');
    expect(toYearEndPoll({ ...poll, status: 'closed' }, now).voting).toBe('closed');
  });

  it('gives the opening day at the station', () => {
    expect(toYearEndPoll(poll).opensOn).toBe('Monday, November 30');
  });
});

describe('getYearEndPoll', () => {
  const answer = (docs: unknown[]) => {
    const find = vi.fn().mockResolvedValue({ docs });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
    return find;
  };

  it('prefers the open poll and never asks for drafts', async () => {
    const find = answer([{ name: '2027', status: 'closed' }, poll]);
    expect((await getYearEndPoll())?.name).toBe('Year End Poll 2026');
    expect(find.mock.calls[0][0].where).toEqual({ status: { in: ['open', 'closed'] } });
  });

  it('is null without a poll', async () => {
    answer([]);
    await expect(getYearEndPoll()).resolves.toBeNull();
  });
});
