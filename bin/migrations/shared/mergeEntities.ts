/**
 * Merge one duplicate catalog entry (song, album or artist) into another:
 * every row that points at the duplicate is pointed at the survivor, empty
 * fields on the survivor are filled from the duplicate, and the duplicate is
 * deleted. Payload has no merge, so this works in SQL. The caller owns the
 * transaction, which is what makes `--dry-run` a rollback.
 */

export type EntityKind = 'song' | 'record' | 'artist';

const KINDS: Record<EntityKind, { table: string; nameColumn: string }> = {
  song: { table: 'songs', nameColumn: 'display_name' },
  record: { table: 'records', nameColumn: 'display_name' },
  artist: { table: 'artists', nameColumn: 'name' },
};

type QueryResult = { rows: Record<string, unknown>[]; rowCount: number | null };

export interface Queryable {
  query: (sql: string, params?: unknown[]) => Promise<QueryResult>;
}

export interface MergeReport {
  kind: EntityKind;
  keep: number;
  drop: number;
  /** Rows re-pointed, by `table.column`. */
  moved: Record<string, number>;
  /** Relations dropped because the survivor was already on the same list. */
  alreadyThere: Record<string, number>;
  /** Survivor fields that were empty and now hold the duplicate's value. */
  filled: string[];
  /** Set when the survivor took over the duplicate's cleaner slug. */
  slug?: string;
}

const quote = (identifier: string) => `"${identifier.replace(/"/g, '""')}"`;

const comparable = (value: unknown) => String(value ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

// Never copied from the duplicate: identity, bookkeeping, and fields that are
// derived from other fields.
const NOT_FILLED = new Set([
  'id', 'created_at', 'updated_at', 'migrated_at', 'slug', 'generate_slug', 'display_name', 'name', 'legacy_id',
]);

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function mergeEntities(
  db: Queryable,
  { kind, keep, drop }: { kind: EntityKind; keep: number; drop: number },
): Promise<MergeReport> {
  const { table, nameColumn } = KINDS[kind];
  if (keep === drop) throw new Error('keep and drop are the same id');

  const found = await db.query(
    `SELECT * FROM ${table} WHERE id IN ($1, $2) ORDER BY id FOR UPDATE`,
    [keep, drop],
  );
  const keepRow = found.rows.find((row) => row.id === keep);
  const dropRow = found.rows.find((row) => row.id === drop);
  if (!keepRow || !dropRow) throw new Error(`${kind} ${!keepRow ? keep : drop} does not exist`);
  if (comparable(keepRow[nameColumn]) !== comparable(dropRow[nameColumn])) {
    throw new Error(
      `${kind} ${keep} ("${keepRow[nameColumn]}") and ${drop} ("${dropRow[nameColumn]}") have different names. `
      + 'They may not be duplicates; rename one first if they are.',
    );
  }

  const report: MergeReport = {
    kind, keep, drop, moved: {}, alreadyThere: {}, filled: [],
  };

  const references = (await db.query(
    `SELECT c.conrelid::regclass::text AS tbl, a.attname AS col
     FROM pg_constraint c
     JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
     WHERE c.contype = 'f' AND c.confrelid = to_regclass($1) AND cardinality(c.conkey) = 1
     ORDER BY 1, 2`,
    [table],
  )).rows as Array<{ tbl: string; col: string }>;

  // The duplicate's own child rows (e.g. artists_rels.parent_id) go with it.
  const pointers = references.filter(({ col }) => col !== 'parent_id' && col !== '_parent_id');
  const isLock = ({ tbl }: { tbl: string }) => tbl === 'payload_locked_documents_rels';

  for (const { tbl, col } of pointers.filter(isLock)) {
    await db.query(`DELETE FROM ${tbl} WHERE ${quote(col)} = $1`, [drop]);
  }

  for (const { tbl, col } of pointers.filter((pointer) => !isLock(pointer))) {
    const column = quote(col);
    const columns = (await db.query(
      'SELECT attname FROM pg_attribute WHERE attrelid = $1::regclass AND attnum > 0 AND NOT attisdropped',
      [tbl],
    )).rows.map((row) => String(row.attname));

    if (columns.includes('parent_id') && columns.includes('path')) {
      const removed = await db.query(
        `DELETE FROM ${tbl} d
         WHERE d.${column} = $1
           AND EXISTS (SELECT 1 FROM ${tbl} k WHERE k.parent_id = d.parent_id AND k.path = d.path AND k.${column} = $2)`,
        [drop, keep],
      );
      if (removed.rowCount) report.alreadyThere[`${tbl}.${col}`] = removed.rowCount;
    } else if (columns.includes('_parent_id')) {
      const both = await db.query(
        `SELECT count(*)::int AS n FROM ${tbl} d JOIN ${tbl} k ON k._parent_id = d._parent_id
         WHERE d.${column} = $1 AND k.${column} = $2`,
        [drop, keep],
      );
      if (Number(both.rows[0]?.n) > 0) {
        throw new Error(
          `${tbl} has ${both.rows[0].n} list(s) containing both ${keep} and ${drop}. `
          + 'Remove one of them by hand first, since merging would list the same entry twice.',
        );
      }
    }

    const moved = await db.query(`UPDATE ${tbl} SET ${column} = $1 WHERE ${column} = $2`, [keep, drop]);
    if (moved.rowCount) report.moved[`${tbl}.${col}`] = moved.rowCount;
  }

  const fields = (await db.query(
    'SELECT attname FROM pg_attribute WHERE attrelid = $1::regclass AND attnum > 0 AND NOT attisdropped',
    [table],
  )).rows.map((row) => String(row.attname));
  const toFill = fields.filter(
    (field) => !NOT_FILLED.has(field) && keepRow[field] == null && dropRow[field] != null,
  );

  // The duplicate goes first: values like a MusicBrainz id are unique, so the
  // survivor can't take one while the duplicate still holds it. A temp copy
  // keeps the exact column types. `drop` is an integer, checked above.
  await db.query('DROP TABLE IF EXISTS merge_drop_row');
  await db.query(`CREATE TEMP TABLE merge_drop_row AS SELECT * FROM ${table} WHERE id = ${Number(drop)}`);
  await db.query(`DELETE FROM ${table} WHERE id = $1`, [drop]);
  for (const field of toFill) {
    await db.query(
      `UPDATE ${table} SET ${quote(field)} = (SELECT ${quote(field)} FROM merge_drop_row) WHERE id = $1`,
      [keep],
    );
    report.filled.push(field);
  }
  await db.query('DROP TABLE merge_drop_row');

  // "beck--run-away-2" was only suffixed because "beck--run-away" was taken.
  const dropSlug = dropRow.slug == null ? null : String(dropRow.slug);
  if (dropSlug && new RegExp(`^${escapeRegExp(dropSlug)}-\\d+$`).test(String(keepRow.slug ?? ''))) {
    await db.query(`UPDATE ${table} SET slug = $1 WHERE id = $2`, [dropSlug, keep]);
    report.slug = dropSlug;
  }

  return report;
}
