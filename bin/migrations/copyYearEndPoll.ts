#!/usr/bin/env tsx
/* eslint-disable no-await-in-loop */
/**
 * Copy one year's Year End Poll (poll, categories, nominees, banner) and that
 * year's staff picks from another Payload database, e.g. a Netlify preview
 * where an editor built the poll ahead of launch.
 *
 * Usage:
 *   yarn copy:yep --year 2026 --source-uri-file tmp/preview-db-uri.txt
 *     [--to local-postgres|dev-neon|prod-neon] [--dry-run]
 *
 * The source is read with plain SQL; the target is written through Payload so
 * its hooks run. Votes, write-ins and prize entrants are not copied, and vote
 * counts start at 0. Linked nominees keep their link only when the target row
 * with the same id has the same name. Re-runnable: an existing poll with the
 * same slug is left alone, and staff picks already in the target are skipped.
 */
import { readFileSync } from 'fs';
import pg from 'pg';
import { getPayloadClient } from './shared/payloadClient';
import type { PostgresTarget } from './shared/payloadClient';
import { createLogger } from './shared/logger';
import {
  LINK_FIELDS, toTargetNominee, type LinkField, type SourceNominee,
} from './shared/yearEndPollCopy';

const logger = createLogger('YearEndPollCopy');

const TARGET_NAME = {
  song: { collection: 'songs', nameField: 'displayName' },
  record: { collection: 'records', nameField: 'displayName' },
  artist: { collection: 'artists', nameField: 'name' },
  concert: { collection: 'concerts', nameField: 'titlePlain' },
} as const;

function parseArgs(args: string[]) {
  const value = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const to = (value('--to') ?? 'local-postgres') as PostgresTarget;
  const year = Number(value('--year'));
  const sourceUriFile = value('--source-uri-file');
  if (!['local-postgres', 'dev-neon', 'prod-neon'].includes(to)) {
    throw new Error('--to must be local-postgres, dev-neon or prod-neon');
  }
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new Error('--year YYYY is required');
  if (!sourceUriFile) throw new Error('--source-uri-file is required');
  return {
    to, year, sourceUriFile, dryRun: args.includes('--dry-run'),
  };
}

async function readSource(uri: string, year: number) {
  const db = new pg.Client({ connectionString: uri, ssl: { rejectUnauthorized: false } });
  await db.connect();
  try {
    const poll = (await db.query('SELECT * FROM year_end_polls WHERE year = $1 ORDER BY id DESC LIMIT 1', [year])).rows[0];
    if (!poll) throw new Error(`No ${year} poll in the source`);
    const banner = poll.banner_image_id
      ? (await db.query('SELECT * FROM media WHERE id = $1', [poll.banner_image_id])).rows[0]
      : null;
    const categories = (await db.query('SELECT * FROM year_end_poll_categories WHERE poll_id = $1 ORDER BY id', [poll.id])).rows;
    const nominees = (await db.query(`
      SELECT n._parent_id AS category_id, n.song_id, n.record_id, n.artist_id, n.concert_id,
             COALESCE(s.display_name, r.display_name, a.name, c.title_plain, n.custom_label) AS label
      FROM year_end_poll_categories_nominees n
      LEFT JOIN songs s ON s.id = n.song_id
      LEFT JOIN records r ON r.id = n.record_id
      LEFT JOIN artists a ON a.id = n.artist_id
      LEFT JOIN concerts c ON c.id = n.concert_id
      WHERE n._parent_id = ANY($1)
      ORDER BY n._parent_id, n._order`, [categories.map((category) => category.id)])).rows;
    const picks = (await db.query(`
      SELECT p.*, d.display_name AS dj_name
      FROM year_end_staff_picks p LEFT JOIN djs d ON d.id = p.dj_id
      WHERE p.year = $1 ORDER BY p._order, p.id`, [year])).rows;
    const lists = async (table: string) => (await db.query(
      `SELECT _parent_id AS parent_id, artist, title FROM ${table} WHERE _parent_id = ANY($1) ORDER BY _parent_id, _order`,
      [picks.map((pick) => pick.id)],
    )).rows;
    return {
      poll, banner, categories, nominees, picks, songs: await lists('year_end_staff_picks_songs'), albums: await lists('year_end_staff_picks_albums'),
    };
  } finally {
    await db.end();
  }
}

const sourceNominee = (row: Record<string, unknown>): SourceNominee => {
  const field = LINK_FIELDS.find((name) => row[`${name}_id`] != null) ?? null;
  return { field, id: field ? Number(row[`${field}_id`]) : null, label: String(row.label ?? '') };
};

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  logger.info(`Year End Poll ${options.year}: copy -> ${options.dryRun ? 'dry run' : options.to}`);

  const source = await readSource(readFileSync(options.sourceUriFile, 'utf8').trim(), options.year);
  const nomineesByCategory = new Map<number, SourceNominee[]>();
  source.nominees.forEach((row) => {
    const list = nomineesByCategory.get(row.category_id) ?? [];
    list.push(sourceNominee(row));
    nomineesByCategory.set(row.category_id, list);
  });
  logger.info(`Poll ${source.poll.slug} (${source.poll.status}), banner: ${source.banner ? source.banner.url : 'none'}`);
  source.categories.forEach((category) => {
    const list = nomineesByCategory.get(category.id) ?? [];
    logger.info(`  ${category.slug}: ${list.length} nominees, ${list.filter((n) => n.field).length} linked`);
  });
  logger.info(`Staff picks: ${source.picks.map((pick) => pick.name).join(', ') || 'none'}`);
  if (options.dryRun) return;

  const payload = await getPayloadClient(options.to);

  const existing = await payload.find({
    collection: 'year-end-polls', where: { slug: { equals: source.poll.slug } }, limit: 1, depth: 0,
  });
  if (existing.docs[0]) {
    logger.info(`Poll ${source.poll.slug} already exists (id ${existing.docs[0].id}); poll not copied`);
  } else {
    const targetNames = new Map<string, string>();
    const linked = [...nomineesByCategory.values()].flat();
    for (const field of LINK_FIELDS) {
      const ids = [...new Set(linked.filter((n) => n.field === field).map((n) => n.id))];
      if (ids.length) {
        const { collection, nameField } = TARGET_NAME[field as LinkField];
        const { docs } = await payload.find({
          collection, where: { id: { in: ids } }, pagination: false, depth: 0,
        });
        docs.forEach((doc) => {
          const name = (doc as unknown as Record<string, unknown>)[nameField];
          targetNames.set(`${field}:${doc.id}`, String(name ?? ''));
        });
      }
    }

    let bannerImage: number | null = null;
    if (source.banner) {
      // The file already lives in Cloudinary, so copy the media row rather
      // than re-uploading (which also needs Cloudinary credentials).
      const columns = Object.keys(source.banner).filter((column) => column !== 'id');
      const { pool } = payload.db as unknown as { pool: pg.Pool };
      const { rows } = await pool.query(
        `INSERT INTO media (${columns.map((column) => `"${column}"`).join(', ')})
         VALUES (${columns.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`,
        columns.map((column) => source.banner[column]),
      );
      bannerImage = rows[0].id;
      logger.info(`Banner copied as media ${bannerImage} (${source.banner.url})`);
    }

    const poll = await payload.create({
      collection: 'year-end-polls',
      data: {
        name: source.poll.name,
        year: options.year,
        slug: source.poll.slug,
        status: source.poll.status,
        votingOpensAt: source.poll.voting_opens_at?.toISOString() ?? null,
        votingClosesAt: source.poll.voting_closes_at?.toISOString() ?? null,
        bannerImage,
        introHtml: source.poll.intro_html,
        closedHtml: source.poll.closed_html,
      },
    });
    for (const category of source.categories) {
      const mapped = (nomineesByCategory.get(category.id) ?? [])
        .map((n) => toTargetNominee(n, targetNames));
      const unlinked = mapped.filter((m) => m.unlinked).length;
      await payload.create({
        collection: 'year-end-poll-categories',
        data: {
          poll: poll.id,
          slug: category.slug,
          displayName: category.display_name,
          categoryType: category.category_type,
          maxPicks: Number(category.max_picks),
          requiredForContest: category.required_for_contest,
          nominees: mapped.map((m) => m.row),
        },
      });
      logger.info(`  ${category.slug}: ${mapped.length} nominees${unlinked ? `  ⚠ ${unlinked} copied as text (no matching target row)` : ''}`);
    }
    logger.info(`Poll ${source.poll.slug} created (id ${poll.id}) with ${source.categories.length} categories`);
  }

  let created = 0;
  for (const pick of source.picks) {
    const already = await payload.find({
      collection: 'year-end-staff-picks',
      where: { and: [{ year: { equals: options.year } }, { name: { equals: pick.name } }] },
      limit: 1,
      depth: 0,
    });
    if (already.docs[0]) {
      logger.info(`  staff pick ${pick.name}: already there, skipped`);
    } else {
      const dj = pick.dj_id
        ? await payload.findByID({
          collection: 'djs', id: pick.dj_id, depth: 0, disableErrors: true,
        })
        : null;
      const djMatches = dj && dj.displayName === pick.dj_name;
      if (pick.dj_id && !djMatches) logger.warn(`  staff pick ${pick.name}: DJ ${pick.dj_name} not found in target, left unlinked`);
      const list = (rows: { parent_id: number; artist: string; title: string }[]) => rows
        .filter((row) => row.parent_id === pick.id)
        .map(({ artist, title }) => ({ artist, title }));
      await payload.create({
        collection: 'year-end-staff-picks',
        data: {
          year: options.year,
          name: pick.name,
          dj: djMatches ? pick.dj_id : null,
          showName: pick.show_name,
          details: pick.details,
          mixcloudUrls: pick.mixcloud_urls,
          songs: list(source.songs),
          albums: list(source.albums),
          _status: pick._status === 'published' ? 'published' : 'draft',
        },
      });
      created += 1;
    }
  }
  logger.info(`Done: ${created} staff picks created`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error((err as Error).message);
    process.exit(1);
  });
