import type { PayloadRequest } from 'payload';
import { hasRole } from '../../utils/auth';
import {
  buildPollResults,
  toResultsCsv,
  type ResultsCategory,
  type ResultsWriteIn,
} from './pollResults';

// Without it, Excel reads the file as Windows-1252 and garbles accented names.
const UTF8_BOM = String.fromCharCode(0xfeff);

/** GET /api/year-end-polls/:id/results — the poll's tally as a spreadsheet download. */
export const pollResultsCsv = async (req: PayloadRequest): Promise<Response> => {
  if (!hasRole(req.user, ['admin', 'editor'])) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }
  const pollId = Number(req.routeParams?.id);
  if (!Number.isInteger(pollId)) {
    return Response.json({ error: 'Invalid poll id' }, { status: 400 });
  }

  const poll = await req.payload.findByID({
    collection: 'year-end-polls',
    id: pollId,
    depth: 0,
    disableErrors: true,
    req,
  });
  if (!poll) {
    return Response.json({ error: 'Poll not found' }, { status: 404 });
  }

  const [categories, writeIns] = await Promise.all([
    req.payload.find({
      collection: 'year-end-poll-categories',
      where: { poll: { equals: pollId } },
      sort: 'id',
      pagination: false,
      depth: 1,
      req,
    }),
    req.payload.find({
      collection: 'year-end-poll-write-ins',
      where: { poll: { equals: pollId } },
      pagination: false,
      depth: 0,
      req,
    }),
  ]);

  const csv = toResultsCsv(
    buildPollResults(
      categories.docs as unknown as ResultsCategory[],
      writeIns.docs as unknown as ResultsWriteIn[],
    ),
  );
  return new Response(UTF8_BOM + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${poll.slug}-results.csv"`,
      'Cache-Control': 'no-store',
    },
  });
};
