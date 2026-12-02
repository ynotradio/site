import type { PayloadRequest } from 'payload';
import { loadPoll, loadPollData } from './pollData';
import { buildCategorySummaries, writeInCategoryId } from './pollResults';
import type { BallotVote } from './entrants';

/** GET /api/year-end-polls/:id/results-data — each category ranked, for the Results tab. */
export const pollResultsData = async (req: PayloadRequest): Promise<Response> => {
  const loaded = await loadPoll(req);
  if ('error' in loaded) return loaded.error;

  const { poll, categories, writeIns } = await loadPollData(req, loaded.poll);
  const votes = (
    await req.payload.find({
      collection: 'year-end-poll-votes',
      where: { poll: { equals: poll.id } },
      select: { category: true, userId: true },
      pagination: false,
      depth: 0,
      req,
    })
  ).docs as unknown as BallotVote[];

  const voters = new Map<string, Set<string>>();
  const note = (category: string, userId: string | null | undefined) => {
    if (!userId) return;
    voters.set(category, (voters.get(category) ?? new Set()).add(userId));
  };
  votes.forEach((vote) => note(
    String(typeof vote.category === 'object' ? vote.category?.id : vote.category),
    vote.userId,
  ));
  writeIns.forEach((entry) => note(writeInCategoryId(entry), entry.userId));

  const everyone = new Set<string>();
  voters.forEach((ids) => ids.forEach((id) => everyone.add(id)));

  return Response.json(
    {
      poll,
      voters: everyone.size,
      categories: buildCategorySummaries(
        categories,
        writeIns,
        new Map([...voters].map(([category, ids]) => [category, ids.size])),
      ),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
};
