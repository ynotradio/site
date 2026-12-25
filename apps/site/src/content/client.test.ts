import { getPayload, type SanitizedConfig } from 'payload';
import { describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';

const { init } = vi.hoisted(() => ({ init: vi.fn() }));

vi.mock('@payload-config', () => ({ default: Promise.resolve({ db: { init } }) }));
vi.mock('payload', () => ({ getPayload: vi.fn() }));

describe('payloadClient', () => {
  it('survives the connection failure that Payload leaves unhandled', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    const adapter = { initializing: Promise.reject(new Error('no database')) };
    init.mockReturnValue(adapter);

    await payloadClient();
    const config = (await vi.mocked(getPayload).mock.calls[0][0].config) as SanitizedConfig;
    expect(config.db.init({} as never)).toBe(adapter);

    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
    process.off('unhandledRejection', unhandled);
    expect(unhandled).not.toHaveBeenCalled();
  });
});
