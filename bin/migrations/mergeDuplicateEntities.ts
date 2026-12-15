#!/usr/bin/env tsx
/* eslint-disable no-await-in-loop */
/**
 * Merge duplicate songs, albums or artists: everything that points at the
 * duplicate is pointed at the survivor, then the duplicate is deleted.
 *
 * Usage:
 *   yarn merge:entities --kind song --pair 6484:6478 --pair 6486:6477
 *     [--to local-postgres|dev-neon|prod-neon] [--dry-run]
 *
 * Each --pair is SURVIVOR:DUPLICATE. All pairs run in one transaction, and
 * --dry-run rolls it back after printing what would change, so run that first.
 * A pair whose names differ, or whose rows both sit in one list (a Top 11
 * week, a poll category), is refused with a message instead of guessed at.
 * Prod needs YES_I_MEAN_PROD=true. Snapshot first, and for Top 11 run it
 * between voting weeks because it moves votes.
 */
import pg from 'pg';
import { assertProdWriteAllowed, getDatabaseUri } from './shared/payloadClient';
import type { PostgresTarget } from './shared/payloadClient';
import { createLogger } from './shared/logger';
import { mergeEntities, type EntityKind } from './shared/mergeEntities';

const logger = createLogger('MergeDuplicateEntities');

function parseArgs(args: string[]) {
  const values = (flag: string) => args.flatMap((arg, i) => (arg === flag ? [args[i + 1]] : []));
  const kind = values('--kind')[0] as EntityKind | undefined;
  const to = (values('--to')[0] ?? 'local-postgres') as PostgresTarget;
  if (!kind || !['song', 'record', 'artist'].includes(kind)) {
    throw new Error('--kind must be song, record or artist');
  }
  if (!['local-postgres', 'dev-neon', 'prod-neon'].includes(to)) {
    throw new Error('--to must be local-postgres, dev-neon or prod-neon');
  }
  const pairs = values('--pair').map((pair) => {
    const [keep, drop] = String(pair).split(':').map(Number);
    if (!Number.isInteger(keep) || !Number.isInteger(drop)) {
      throw new Error(`--pair must look like SURVIVOR:DUPLICATE, got "${pair}"`);
    }
    return { keep, drop };
  });
  if (pairs.length === 0) throw new Error('at least one --pair is required');
  return {
    kind, to, pairs, dryRun: args.includes('--dry-run'),
  };
}

async function main() {
  const {
    kind, to, pairs, dryRun,
  } = parseArgs(process.argv.slice(2));
  assertProdWriteAllowed(to);

  const uri = getDatabaseUri(to);
  const db = new pg.Client({
    connectionString: uri,
    ssl: /@(localhost|127\.0\.0\.1|postgres)[:/]/.test(uri) ? undefined : { rejectUnauthorized: false },
  });
  await db.connect();
  try {
    await db.query('BEGIN');
    for (const { keep, drop } of pairs) {
      const report = await mergeEntities(db, { kind, keep, drop });
      logger.info(`${kind} ${drop} -> ${keep}`);
      logger.info(`  moved: ${JSON.stringify(report.moved)}`);
      if (Object.keys(report.alreadyThere).length) logger.info(`  already on the same list: ${JSON.stringify(report.alreadyThere)}`);
      if (report.filled.length) logger.info(`  filled from the duplicate: ${report.filled.join(', ')}`);
      if (report.slug) logger.info(`  slug is now ${report.slug}`);
    }
    await db.query(dryRun ? 'ROLLBACK' : 'COMMIT');
    logger.info(dryRun ? 'Dry run: rolled back, nothing changed.' : `Merged ${pairs.length} pair(s).`);
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    await db.end();
  }
}

main().catch((error) => {
  logger.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
