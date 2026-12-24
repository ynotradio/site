import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mergeEntities, type Queryable } from './mergeEntities';

type Row = Record<string, unknown>;
type Result = { rows: Row[]; rowCount: number | null };

/** A scripted database: each handler claims the queries whose text matches. */
const scripted = (handlers: Array<[RegExp, (params: unknown[]) => Partial<Result>]>) => {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const db: Queryable = {
    query: vi.fn(async (sql: string, params: unknown[] = []) => {
      calls.push({ sql, params });
      const handler = handlers.find(([pattern]) => pattern.test(sql));
      if (!handler) throw new Error(`unscripted query: ${sql}`);
      const result = handler[1](params);
      return { rows: result.rows ?? [], rowCount: result.rowCount ?? 0 };
    }),
  };
  return { db, calls };
};

const song = (id: number, extra: Row = {}) => ({
  id, display_name: 'Beck - Run Away', slug: 'beck--run-away', musicbrainz_id: null, ...extra,
});

describe('mergeEntities', () => {
  const references = [
    { tbl: 'concerts_rels', col: 'songs_id' },
    { tbl: 'top11_contests_entries', col: 'song_id' },
    { tbl: 'top11_votes', col: 'song_id' },
    { tbl: 'payload_locked_documents_rels', col: 'songs_id' },
    { tbl: 'songs_rels', col: 'parent_id' },
  ];
  let moves: string[];
  let rowsFound: Row[];
  let fields: string[];
  let bothInOneList: number;

  const database = () => scripted([
    [/FROM songs WHERE id IN/, () => ({ rows: rowsFound })],
    [/FROM pg_constraint/, () => ({ rows: references })],
    [/attrelid = \$1::regclass/, (params) => ({
      rows: (params[0] === 'songs' ? fields : {
        concerts_rels: ['id', 'parent_id', 'path', 'songs_id'],
        top11_contests_entries: ['id', '_parent_id', 'song_id'],
        top11_votes: ['id', 'contest_id', 'song_id'],
      }[String(params[0])] ?? []).map((attname) => ({ attname })),
    })],
    [/DELETE FROM payload_locked_documents_rels/, () => ({ rowCount: 1 })],
    [/DELETE FROM concerts_rels d/, () => ({ rowCount: 1 })],
    [/count\(\*\)::int AS n/, () => ({ rows: [{ n: bothInOneList }] })],
    [/^UPDATE (\S+) SET "(\w+)" = \$1 WHERE/, () => ({ rowCount: 4 })],
    [/DROP TABLE|CREATE TEMP TABLE merge_drop_row/, () => ({})],
    [/DELETE FROM songs/, () => ({ rowCount: 1 })],
    [/FROM merge_drop_row/, () => ({ rowCount: 1 })],
    [/UPDATE songs SET slug/, () => ({ rowCount: 1 })],
  ]);

  beforeEach(() => {
    moves = [];
    rowsFound = [song(6484, { slug: 'beck--run-away-2', musicbrainz_id: 'mb-1' }), song(6478)];
    fields = ['id', 'display_name', 'slug', 'musicbrainz_id', 'stream_url'];
    bothInOneList = 0;
  });

  it('points every reference at the survivor, then deletes the duplicate', async () => {
    const { db, calls } = database();
    const report = await mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 });

    expect(report.moved).toEqual({
      'concerts_rels.songs_id': 4,
      'top11_contests_entries.song_id': 4,
      'top11_votes.song_id': 4,
    });
    moves = calls.filter(({ sql }) => sql.startsWith('UPDATE') && sql.includes('WHERE "')).map(({ params }) => String(params));
    expect(moves).toEqual(['6484,6478', '6484,6478', '6484,6478']);
    const deleteIndex = calls.findIndex(({ sql }) => sql.startsWith('DELETE FROM songs'));
    expect(calls[deleteIndex].params).toEqual([6478]);
    expect(calls.slice(deleteIndex + 1).some(({ sql }) => /^UPDATE \S+ SET "/.test(sql))).toBe(false);
  });

  it("clears the duplicate's lock rows and leaves its own child rows to cascade", async () => {
    const { db, calls } = database();
    await mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 });

    expect(calls.some(({ sql }) => sql.startsWith('DELETE FROM payload_locked_documents_rels'))).toBe(true);
    expect(calls.some(({ sql }) => sql.includes('songs_rels'))).toBe(false);
  });

  it('drops a relation the survivor is already on instead of listing it twice', async () => {
    const { db } = database();
    const report = await mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 });

    expect(report.alreadyThere).toEqual({ 'concerts_rels.songs_id': 1 });
  });

  it('fills empty survivor fields from the duplicate, but never a slug or name', async () => {
    rowsFound = [song(6484, { slug: 'beck--run-away-2' }), song(6478, { musicbrainz_id: 'mb-2', stream_url: 'https://x' })];
    const { db } = database();
    const report = await mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 });

    expect(report.filled).toEqual(['musicbrainz_id', 'stream_url']);
  });

  it('deletes the duplicate before filling, since a MusicBrainz id is unique', async () => {
    rowsFound = [song(6484, { slug: 'beck--run-away-2' }), song(6478, { musicbrainz_id: 'mb-2' })];
    const { db, calls } = database();
    await mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 });

    const at = (pattern: RegExp) => calls.findIndex(({ sql }) => pattern.test(sql));
    expect(at(/CREATE TEMP TABLE merge_drop_row AS SELECT \* FROM songs WHERE id = 6478/)).toBeGreaterThan(-1);
    expect(at(/^DELETE FROM songs/)).toBeGreaterThan(at(/CREATE TEMP TABLE merge_drop_row/));
    expect(at(/SELECT "musicbrainz_id" FROM merge_drop_row/)).toBeGreaterThan(at(/^DELETE FROM songs/));
  });

  it('takes over the duplicate\'s slug when the survivor only got a numbered one', async () => {
    const { db, calls } = database();
    const report = await mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 });

    expect(report.slug).toBe('beck--run-away');
    const slugCall = calls.find(({ sql }) => sql.startsWith('UPDATE songs SET slug'));
    expect(slugCall?.params).toEqual(['beck--run-away', 6484]);
    expect(calls.indexOf(slugCall!)).toBeGreaterThan(calls.findIndex(({ sql }) => sql.startsWith('DELETE FROM songs')));
  });

  it('leaves the survivor\'s slug alone when it is not a numbered copy', async () => {
    rowsFound = [song(6484, { slug: 'something-else' }), song(6478)];
    const { db } = database();

    expect((await mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 })).slug).toBeUndefined();
  });

  it('refuses when both are already in one list', async () => {
    bothInOneList = 1;
    const { db, calls } = database();

    await expect(mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 }))
      .rejects.toThrow(/top11_contests_entries has 1 list\(s\) containing both 6484 and 6478/);
    expect(calls.some(({ sql }) => sql.startsWith('DELETE FROM songs'))).toBe(false);
  });

  it('refuses when the names differ', async () => {
    rowsFound = [song(6484), song(6478, { display_name: 'Beck - Loser' })];
    const { db, calls } = database();

    await expect(mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 })).rejects.toThrow(/different names/);
    expect(calls).toHaveLength(1);
  });

  it('ignores case and spacing when comparing names', async () => {
    rowsFound = [song(6484), song(6478, { display_name: 'beck  - run away' })];
    const { db } = database();

    await expect(mergeEntities(db, { kind: 'song', keep: 6484, drop: 6478 })).resolves.toBeDefined();
  });

  it('refuses a missing row or the same id twice', async () => {
    rowsFound = [song(6484)];
    await expect(mergeEntities(database().db, { kind: 'song', keep: 6484, drop: 6478 })).rejects.toThrow(/6478 does not exist/);
    await expect(mergeEntities(database().db, { kind: 'song', keep: 6484, drop: 6484 })).rejects.toThrow(/same id/);
  });
});
