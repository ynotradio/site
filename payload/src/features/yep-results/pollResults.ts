type Linked = { displayName?: string | null; titlePlain?: string | null; name?: string | null };
type Relation = Linked | number | string | null | undefined;

export interface ResultsNominee {
  customLabel?: string | null;
  song?: Relation;
  record?: Relation;
  artist?: Relation;
  concert?: Relation;
  voteCount?: number | null;
}

export interface ResultsCategory {
  id: number | string;
  displayName: string;
  nominees?: ResultsNominee[] | null;
}

export interface ResultsWriteIn {
  category: number | string | { id: number | string } | null;
  writeIn: string;
}

export interface ResultRow {
  category: string;
  type: 'Nominee' | 'Write-in';
  rank: number;
  name: string;
  votes: number;
}

const nomineeName = (nominee: ResultsNominee): string => {
  const linked = [nominee.song, nominee.record, nominee.artist, nominee.concert].find(
    (value): value is Linked => typeof value === 'object' && value !== null,
  );
  return (
    nominee.customLabel?.trim()
    || linked?.displayName
    || linked?.titlePlain
    || linked?.name
    || '(unnamed nominee)'
  );
};

/** Most votes first; ties share a rank and the next rank skips (1, 2, 2, 4). */
const ranked = (
  category: string,
  type: ResultRow['type'],
  items: Array<{ name: string; votes: number }>,
): ResultRow[] => {
  const sorted = [...items].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  return sorted.map((item) => ({
    category,
    type,
    rank: sorted.findIndex((other) => other.votes === item.votes) + 1,
    ...item,
  }));
};

const categoryId = ({ category }: ResultsWriteIn): string => String(typeof category === 'object' ? category?.id : category);

/** Write-ins that differ only in case or spacing count as one. */
const groupWriteIns = (writeIns: ResultsWriteIn[]): Array<{ name: string; votes: number }> => {
  const groups = new Map<string, { name: string; votes: number }>();
  writeIns.forEach(({ writeIn }) => {
    const name = writeIn.trim().replace(/\s+/g, ' ');
    const key = name.toLowerCase();
    const group = groups.get(key) ?? { name, votes: 0 };
    group.votes += 1;
    groups.set(key, group);
  });
  return [...groups.values()];
};

export const buildPollResults = (
  categories: ResultsCategory[],
  writeIns: ResultsWriteIn[],
): ResultRow[] => categories.flatMap((category) => [
  ...ranked(
    category.displayName,
    'Nominee',
    (category.nominees ?? []).map((nominee) => ({
      name: nomineeName(nominee),
      votes: nominee.voteCount ?? 0,
    })),
  ),
  ...ranked(
    category.displayName,
    'Write-in',
    groupWriteIns(writeIns.filter((writeIn) => categoryId(writeIn) === String(category.id))),
  ),
]);

// Spreadsheets run a cell starting with one of these as a formula, and write-ins are voter text.
const FORMULA_START = /^[=+\-@\t\r]/;

const cell = (value: string | number): string => {
  const text = String(value);
  const safe = FORMULA_START.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toResultsCsv = (rows: ResultRow[]): string => [
  ['Category', 'Type', 'Rank', 'Name', 'Votes'],
  ...rows.map((row) => [row.category, row.type, row.rank, row.name, row.votes]),
]
  .map((columns) => columns.map(cell).join(','))
  .join('\r\n');
