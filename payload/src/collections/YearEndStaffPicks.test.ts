import { describe, expect, it } from 'vitest';
import { YearEndStaffPicks } from './YearEndStaffPicks';
import { flattenRowFields } from './testUtils';

describe('YearEndStaffPicks', () => {
  const fields = flattenRowFields(YearEndStaffPicks.fields);
  const field = (name: string) => fields.find((f) => f.name === name);

  it('has the correct slug, group and sort', () => {
    expect(YearEndStaffPicks.slug).toBe('year-end-staff-picks');
    expect(YearEndStaffPicks.admin?.group).toBe('Polls & Contests');
    expect(YearEndStaffPicks.orderable).toBe(true);
    expect(field('sortOrder')).toBeUndefined();
  });

  it('lists by drag order so rows can be reordered', () => {
    expect(YearEndStaffPicks.defaultSort).toBe('_order');
  });

  it('keeps picks as drafts until published', () => {
    expect(YearEndStaffPicks.versions).toEqual({ drafts: true });
  });

  it("lists this year's picks unless the editor filters by year", () => {
    const baseFilter = YearEndStaffPicks.admin?.baseFilter as (args: unknown) => unknown;
    const thisYear = { year: { equals: new Date().getFullYear() } };
    expect(baseFilter({ req: { query: {} } })).toEqual(thisYear);
    expect(baseFilter({ req: { query: { where: { name: { like: 'Josh' } } } } })).toEqual(thisYear);
    expect(
      baseFilter({ req: { query: { where: { or: [{ and: [{ year: { equals: '2025' } }] }] } } } }),
    ).toBeNull();
  });

  it('requires a year and a name', () => {
    expect(field('year')?.required).toBe(true);
    expect(field('name')?.required).toBe(true);
  });

  it('stores songs and albums as ranked artist/title lists', () => {
    ['songs', 'albums'].forEach((name) => {
      expect(field(name)?.type).toBe('array');
      expect(field(`${name}Paste`)?.virtual).toBe(true);
      expect(field(`${name}Paste`)?.admin?.readOnly).toBe(false);
      expect(field(`${name}Paste`)?.admin?.components?.Field).toBe(
        '/payload/src/components/fields/NomineeImportField#NomineeImportField',
      );
    });
  });

  it('links optionally to a DJ', () => {
    expect(field('dj')?.relationTo).toBe('djs');
    expect(field('dj')?.required).toBeFalsy();
  });

  it('is publicly readable but only editable by editors and admins', () => {
    const read = YearEndStaffPicks.access?.read as (args: unknown) => boolean;
    const update = YearEndStaffPicks.access?.update as (args: unknown) => boolean;
    expect(read({ req: { user: null } })).toBe(true);
    expect(update({ req: { user: null } })).toBe(false);
    expect(update({ req: { user: { role: 'editor' } } })).toBe(true);
  });
});
