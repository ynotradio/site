import { EventEmitter } from 'node:events';
import { getPayload, type SanitizedConfig } from 'payload';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';

const { init } = vi.hoisted(() => ({ init: vi.fn() }));

vi.mock('@payload-config', () => ({ default: Promise.resolve({ db: { init } }) }));
vi.mock('payload', () => ({ getPayload: vi.fn() }));

describe('payloadClient', () => {
  beforeEach(() => {
    vi.mocked(getPayload)
      .mockReset()
      .mockResolvedValue({ db: {} } as never);
  });

  const initAdapter = async (adapter: object) => {
    init.mockReturnValue(adapter);
    await payloadClient();
    const config = (await vi.mocked(getPayload).mock.calls[0][0].config) as SanitizedConfig;
    expect(config.db.init({} as never)).toBe(adapter);
  };

  it('survives the connection failure that Payload leaves unhandled', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    await initAdapter({ initializing: Promise.reject(new Error('no database')) });

    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
    process.off('unhandledRejection', unhandled);
    expect(unhandled).not.toHaveBeenCalled();
  });

  it('gives up on a database that stops answering', async () => {
    const adapter = { poolOptions: { connectionString: 'postgres://db' } };
    await initAdapter(adapter);
    expect(adapter.poolOptions).toEqual({
      connectionString: 'postgres://db',
      connectionTimeoutMillis: 8_000,
      query_timeout: 8_000,
    });
  });

  it('survives losing a connection, and listens only once', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const pool = new EventEmitter();
    vi.mocked(getPayload).mockResolvedValue({ db: { pool } } as never);
    await payloadClient();
    await payloadClient();

    expect(pool.listenerCount('error')).toBe(1);
    expect(() => pool.emit('error', new Error('terminated'))).not.toThrow();
    expect(log).toHaveBeenCalledWith('Lost a database connection:', 'terminated');
    log.mockRestore();
  });

  describe('find', () => {
    const find = vi.fn();
    const collections = {
      pages: { config: { versions: { drafts: { autosave: false } } } },
      shows: { config: {} },
    };

    beforeEach(() => {
      vi.mocked(getPayload).mockResolvedValue({ db: {}, collections, find } as never);
    });

    it('hides drafts, whatever else the query asks for', async () => {
      const payload = await payloadClient();
      await payload.find({ collection: 'pages', limit: 2 });
      await payload.find({ collection: 'pages', where: { or: [{ slug: { equals: 'donate' } }] } });

      const published = { _status: { equals: 'published' } };
      expect(find.mock.calls.map(([query]) => query)).toEqual([
        { collection: 'pages', limit: 2, where: published },
        {
          collection: 'pages',
          where: { and: [{ or: [{ slug: { equals: 'donate' } }] }, published] },
        },
      ]);
    });

    it('leaves collections without drafts alone', async () => {
      const query = { collection: 'shows', where: { name: { equals: 'Y-Not' } } } as const;
      await (await payloadClient()).find(query);
      expect(find).toHaveBeenLastCalledWith(query);
    });

    it('is all that queries can do', async () => {
      expect(Object.keys(await payloadClient())).toEqual(['find']);
    });
  });
});
