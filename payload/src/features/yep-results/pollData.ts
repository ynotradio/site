import type { PayloadRequest } from 'payload';
import { hasRole } from '../../utils/auth';
import type { ResultsCategory, ResultsWriteIn } from './pollResults';

export interface PollData {
  poll: { id: number; slug: string };
  categories: ResultsCategory[];
  writeIns: ResultsWriteIn[];
}

/**
 * The poll behind a /year-end-polls/:id/... request, or the error response to
 * send instead. Only admins and editors may see results.
 */
export const loadPoll = async (
  req: PayloadRequest,
): Promise<{ poll: PollData['poll'] } | { error: Response }> => {
  if (!hasRole(req.user, ['admin', 'editor'])) {
    return { error: Response.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  const pollId = Number(req.routeParams?.id);
  if (!Number.isInteger(pollId)) {
    return { error: Response.json({ error: 'Invalid poll id' }, { status: 400 }) };
  }
  const poll = await req.payload.findByID({
    collection: 'year-end-polls',
    id: pollId,
    depth: 0,
    disableErrors: true,
    req,
  });
  if (!poll) {
    return { error: Response.json({ error: 'Poll not found' }, { status: 404 }) };
  }
  return { poll: { id: pollId, slug: String(poll.slug) } };
};

/** The poll's categories (nominees populated) and every write-in. */
export const loadPollData = async (
  req: PayloadRequest,
  poll: PollData['poll'],
): Promise<PollData> => {
  const [categories, writeIns] = await Promise.all([
    req.payload.find({
      collection: 'year-end-poll-categories',
      where: { poll: { equals: poll.id } },
      sort: 'id',
      pagination: false,
      depth: 1,
      req,
    }),
    req.payload.find({
      collection: 'year-end-poll-write-ins',
      where: { poll: { equals: poll.id } },
      pagination: false,
      depth: 0,
      req,
    }),
  ]);
  return {
    poll,
    categories: categories.docs as unknown as ResultsCategory[],
    writeIns: writeIns.docs as unknown as ResultsWriteIn[],
  };
};
