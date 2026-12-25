import config from '@payload-config';
import { getPayload, type SanitizedConfig } from 'payload';

/**
 * Payload's Postgres adapter also rejects an `initializing` promise when it can't connect. Nothing
 * listens to it, so Node would stop the whole server. getPayload() still reports the error.
 */
const surviveFailedConnection = (resolved: SanitizedConfig): SanitizedConfig => ({
  ...resolved,
  db: {
    ...resolved.db,
    init: (args) => {
      const adapter = resolved.db.init(args);
      const { initializing } = adapter as { initializing?: Promise<void> };
      initializing?.catch(() => {});
      return adapter;
    },
  },
});

const safeConfig = Promise.resolve(config).then(surviveFailedConnection);

/** Payload's Local API. It skips access control, so every query must filter to published content. */
export const payloadClient = () => getPayload({ config: safeConfig });
