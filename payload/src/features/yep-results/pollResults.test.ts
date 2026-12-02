import { describe, expect, it } from 'vitest';
import { buildCategorySummaries, buildPollResults, toResultsCsv } from './pollResults';

const songs = {
  id: 13,
  displayName: 'Songs of the Year',
  nominees: [
    { song: { displayName: 'Wishy - Sick Sense' }, voteCount: 4 },
    { customLabel: 'Sweet Pill - Starchild', voteCount: 9 },
    { record: { displayName: 'ignored' }, customLabel: '  Geese - Taxes  ', voteCount: 4 },
    { artist: 42, voteCount: null },
    { concert: { titlePlain: 'Yard Act @ Underground Arts' }, voteCount: 1 },
  ],
};

describe('buildPollResults', () => {
  it('ranks nominees by votes, with ties sharing a rank', () => {
    const rows = buildPollResults([songs], []);

    expect(rows.map(({ rank, name, votes }) => [rank, name, votes])).toEqual([
      [1, 'Sweet Pill - Starchild', 9],
      [2, 'Geese - Taxes', 4],
      [2, 'Wishy - Sick Sense', 4],
      [4, 'Yard Act @ Underground Arts', 1],
      [5, '(unnamed nominee)', 0],
    ]);
    expect(
      rows.every((row) => row.category === 'Songs of the Year' && row.type === 'Nominee'),
    ).toBe(true);
  });

  it("groups each category's write-ins by name, ignoring case and spacing", () => {
    const rows = buildPollResults(
      [
        { id: 13, displayName: 'Songs', nominees: [] },
        { id: 14, displayName: 'Albums', nominees: [] },
      ],
      [
        { category: 13, writeIn: 'Wet Leg - CPR' },
        { category: { id: 13 }, writeIn: ' wet leg -  cpr' },
        { category: 13, writeIn: 'Turnstile - Seein Stars' },
        { category: 14, writeIn: 'Wet Leg - CPR' },
      ],
    );

    expect(
      rows.map(({ category, type, rank, name, votes }) => [category, type, rank, name, votes]),
    ).toEqual([
      ['Songs', 'Write-in', 1, 'Wet Leg - CPR', 2],
      ['Songs', 'Write-in', 2, 'Turnstile - Seein Stars', 1],
      ['Albums', 'Write-in', 1, 'Wet Leg - CPR', 1],
    ]);
  });

  it('keeps categories in the order given, nominees before write-ins', () => {
    const rows = buildPollResults(
      [
        { id: 1, displayName: 'First', nominees: [{ customLabel: 'A', voteCount: 1 }] },
        { id: 2, displayName: 'Second', nominees: [{ customLabel: 'B', voteCount: 1 }] },
      ],
      [{ category: 1, writeIn: 'C' }],
    );

    expect(rows.map((row) => `${row.category}/${row.type}/${row.name}`)).toEqual([
      'First/Nominee/A',
      'First/Write-in/C',
      'Second/Nominee/B',
    ]);
  });
});

describe('buildCategorySummaries', () => {
  it('ranks nominees and write-ins per category with its ballot count', () => {
    const [summary, empty] = buildCategorySummaries(
      [
        {
          id: 13,
          displayName: 'Songs of the Year',
          nominees: [
            { customLabel: 'B', voteCount: 2 },
            { customLabel: 'A', voteCount: 5 },
            { customLabel: 'C', voteCount: 2 },
          ],
        },
        { id: 14, displayName: 'Albums', nominees: [] },
      ],
      [
        { category: 13, writeIn: 'Wet Leg' },
        { category: 13, writeIn: 'wet leg ' },
        { category: 14, writeIn: 'Fat Dog' },
      ],
      new Map([['13', 7]]),
    );

    expect(summary).toEqual({
      id: '13',
      name: 'Songs of the Year',
      ballots: 7,
      nominees: [
        { rank: 1, name: 'A', votes: 5 },
        { rank: 2, name: 'B', votes: 2 },
        { rank: 2, name: 'C', votes: 2 },
      ],
      writeIns: [{ rank: 1, name: 'Wet Leg', votes: 2 }],
    });
    expect(empty).toMatchObject({
      ballots: 0,
      nominees: [],
      writeIns: [{ name: 'Fat Dog', votes: 1 }],
    });
  });
});

describe('toResultsCsv', () => {
  it('writes a header and quotes cells with commas, quotes or newlines', () => {
    const csv = toResultsCsv([
      { category: 'Songs', type: 'Nominee', rank: 1, name: 'Crosby, Stills & "Nash"', votes: 3 },
    ]);

    expect(csv).toBe(
      'Category,Type,Rank,Name,Votes\r\nSongs,Nominee,1,"Crosby, Stills & ""Nash""",3',
    );
  });

  it('defuses write-ins a spreadsheet would run as formulas', () => {
    const csv = toResultsCsv([
      { category: 'Songs', type: 'Write-in', rank: 1, name: '=HYPERLINK("x")', votes: 1 },
      { category: 'Songs', type: 'Write-in', rank: 2, name: '+1', votes: 1 },
      { category: 'Songs', type: 'Write-in', rank: 2, name: '@me', votes: 1 },
    ]);

    expect(csv.split('\r\n').slice(1)).toEqual([
      'Songs,Write-in,1,"\'=HYPERLINK(""x"")",1',
      "Songs,Write-in,2,'+1,1",
      "Songs,Write-in,2,'@me,1",
    ]);
  });
});
