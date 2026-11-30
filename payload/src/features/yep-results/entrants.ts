import {
  nomineeName,
  writeInCategoryId,
  type ResultsCategory,
  type ResultsWriteIn,
} from './pollResults';

export interface Contestant {
  id: number | string;
  name: string;
  email: string;
  phone?: string | null;
  hometown?: string | null;
  newsletterOptIn?: boolean | null;
  enteredContest?: boolean | null;
  userId?: string | null;
}

export interface BallotVote {
  category: number | string | { id: number | string } | null;
  nomineeId: string;
  userId: string;
}

export interface BallotLine {
  category: string;
  picks: string[];
  writeIn?: string;
}

export interface Entrant {
  id: string;
  name: string;
  email: string;
  phone: string;
  hometown: string;
  newsletter: boolean;
  /** Categories this person voted in. */
  voted: number;
  ballot: BallotLine[];
}

const idOf = (value: BallotVote['category']): string => String(typeof value === 'object' ? value?.id : value);

/**
 * The people who entered the prize drawing, each with the picks they made.
 * A prize entry is tied to its ballot through the Auth0 user id both carry.
 */
export const buildEntrants = (
  contestants: Contestant[],
  votes: BallotVote[],
  writeIns: ResultsWriteIn[],
  categories: ResultsCategory[],
): Entrant[] => {
  const labels = new Map<string, string>();
  categories.forEach((category) => {
    (category.nominees ?? []).forEach((nominee) => {
      if (nominee.id) labels.set(`${category.id}:${nominee.id}`, nomineeName(nominee));
    });
  });

  const picksOf = (userId: string, category: ResultsCategory): string[] => votes
    .filter((vote) => vote.userId === userId && idOf(vote.category) === String(category.id))
    .map((vote) => labels.get(`${category.id}:${vote.nomineeId}`) ?? '(removed nominee)')
    .sort((a, b) => a.localeCompare(b));

  const writeInOf = (userId: string, category: ResultsCategory): string | undefined => {
    const mine = writeIns.filter((entry) => entry.userId === userId);
    return mine.find((entry) => writeInCategoryId(entry) === String(category.id))?.writeIn;
  };

  return contestants
    .filter((contestant) => contestant.enteredContest !== false)
    .map((contestant) => {
      const userId = contestant.userId ?? '';
      const ballot = userId
        ? categories.flatMap((category): BallotLine[] => {
          const picks = picksOf(userId, category);
          const writeIn = writeInOf(userId, category);
          if (picks.length === 0 && !writeIn) return [];
          return [{ category: category.displayName, picks, writeIn }];
        })
        : [];
      return {
        id: String(contestant.id),
        name: contestant.name,
        email: contestant.email,
        phone: contestant.phone ?? '',
        hometown: contestant.hometown ?? '',
        newsletter: Boolean(contestant.newsletterOptIn),
        voted: ballot.length,
        ballot,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
};
