import type { PayloadRequest } from 'payload';
import { loadPoll, loadPollData } from './pollData';
import { buildPollResults, toResultsCsv } from './pollResults';

// Without it, Excel reads the file as Windows-1252 and garbles accented names.
const UTF8_BOM = String.fromCharCode(0xfeff);

/** GET /api/year-end-polls/:id/results — the poll's tally as a spreadsheet download. */
export const pollResultsCsv = async (req: PayloadRequest): Promise<Response> => {
  const loaded = await loadPoll(req);
  if ('error' in loaded) return loaded.error;

  const { poll, categories, writeIns } = await loadPollData(req, loaded.poll);
  return new Response(UTF8_BOM + toResultsCsv(buildPollResults(categories, writeIns)), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${poll.slug}-results.csv"`,
      'Cache-Control': 'no-store',
    },
  });
};
