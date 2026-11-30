import { describe, expect, it, vi } from 'vitest';
import { preventDuplicateSong } from './songDedup';

const mockReq = (existing: Array<{ id: number; displayName: string }>) => ({
  payload: { find: vi.fn().mockResolvedValue({ docs: existing }) },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const call = (args: Record<string, unknown>) => preventDuplicateSong(args as any);

describe('preventDuplicateSong', () => {
  it('blocks a new song with the same artist and title, ignoring case and spacing', async () => {
    const req = mockReq([{ id: 6478, displayName: 'Beck - Run Away' }]);
    await expect(
      call({ data: { displayName: 'beck  -  run away' }, req, operation: 'create' }),
    ).rejects.toThrow(/"Beck - Run Away" is already in Songs/);
  });

  it('allows a different version of the song', async () => {
    const req = mockReq([{ id: 6478, displayName: 'Beck - Run Away' }]);
    const data = { displayName: 'Beck - Run Away (Live)' };
    await expect(call({ data, req, operation: 'create' })).resolves.toEqual(data);
  });

  it('allows a new song', async () => {
    const req = mockReq([]);
    const data = { displayName: 'Beck - Loser' };
    await expect(call({ data, req, operation: 'create' })).resolves.toEqual(data);
  });

  it('blocks a rename onto another song', async () => {
    const req = mockReq([{ id: 1, displayName: 'Beck - Loser' }]);
    await expect(call({
      data: { displayName: 'Beck - Loser' },
      req,
      operation: 'update',
      originalDoc: { id: 2, displayName: 'Beck - Looser' },
    })).rejects.toThrow(/already in Songs/);
  });

  it('does not look at all when an update leaves the name unchanged', async () => {
    const req = mockReq([{ id: 1, displayName: 'Beck - Run Away' }]);
    await call({
      data: { displayName: 'Beck - Run Away', featureOnNewMusic: true },
      req,
      operation: 'update',
      originalDoc: { id: 2, displayName: 'Beck - Run Away' },
    });
    expect(req.payload.find).not.toHaveBeenCalled();
  });

  it('does not collide with itself when the casing changes', async () => {
    const req = mockReq([{ id: 2, displayName: 'Beck - Run Away' }]);
    const data = { displayName: 'BECK - RUN AWAY' };
    await expect(call({
      data, req, operation: 'update', originalDoc: { id: 2, displayName: 'Beck - Run Away' },
    })).resolves.toEqual(data);
  });

  it('skips the placeholder name and empty names', async () => {
    const req = mockReq([{ id: 1, displayName: 'Song #New' }]);
    await call({ data: { displayName: 'Song #New' }, req, operation: 'create' });
    await call({ data: {}, req, operation: 'create' });
    expect(req.payload.find).not.toHaveBeenCalled();
  });
});
