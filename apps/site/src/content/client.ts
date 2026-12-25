import config from '@payload-config';
import { getPayload, type SanitizedConfig } from 'payload';

/** The parts of Payload's Postgres adapter that its types leave out. */
type PostgresAdapter = {
  initializing?: Promise<void>;
  poolOptions?: object;
  pool?: {
    listenerCount: (event: 'error') => number;
    on: (event: 'error', listener: (error: Error) => void) => void;
  };
};

/** Without these, a database that stops answering keeps every visitor waiting. */
const TIMEOUTS = { connectionTimeoutMillis: 8_000, query_timeout: 8_000 };

/**
 * The adapter also rejects an `initializing` promise when it can't connect. Nothing listens to it,
 * so Node would stop the whole server. getPayload() still reports the error.
 */
const surviveFailedConnection = (resolved: SanitizedConfig): SanitizedConfig => ({
  ...resolved,
  db: {
    ...resolved.db,
    init: (args) => {
      const adapter = resolved.db.init(args);
      const postgres = adapter as PostgresAdapter;
      postgres.initializing?.catch(() => {});
      postgres.poolOptions = { ...postgres.poolOptions, ...TIMEOUTS };
      return adapter;
    },
  },
});

const safeConfig = Promise.resolve(config).then(surviveFailedConnection);

/** Payload's Local API. It skips access control, so every query must filter to published content. */
export const payloadClient = async () => {
  const payload = await getPayload({ config: safeConfig });
  // Losing an unused connection would also stop the server. The pool opens a new one by itself.
  const { pool } = payload.db as PostgresAdapter;
  if (pool?.listenerCount('error') === 0) {
    pool.on('error', (error) => console.error('Lost a database connection:', error.message));
  }
  return payload;
};
