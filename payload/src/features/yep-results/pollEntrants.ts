import type { PayloadRequest } from 'payload';
import { loadPoll, loadPollData } from './pollData';
import { buildEntrants, type BallotVote, type Contestant } from './entrants';

/** GET /api/year-end-polls/:id/entrants — prize entrants and the picks each one made. */
export const pollEntrants = async (req: PayloadRequest): Promise<Response> => {
  const loaded = await loadPoll(req);
  if ('error' in loaded) return loaded.error;

  const { categories, writeIns } = await loadPollData(req, loaded.poll);
  const [contestants, votes] = await Promise.all([
    req.payload.find({
      collection: 'year-end-poll-contestants',
      where: { poll: { equals: loaded.poll.id } },
      pagination: false,
      depth: 0,
      req,
    }),
    req.payload.find({
      collection: 'year-end-poll-votes',
      where: { poll: { equals: loaded.poll.id } },
      select: { category: true, nomineeId: true, userId: true },
      pagination: false,
      depth: 0,
      req,
    }),
  ]);

  return Response.json(
    {
      entrants: buildEntrants(
        contestants.docs as unknown as Contestant[],
        votes.docs as unknown as BallotVote[],
        writeIns,
        categories,
      ),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
};
