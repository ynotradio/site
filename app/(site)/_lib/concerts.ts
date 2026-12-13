import type { Payload } from 'payload';
import type { SerializedEditorState } from 'lexical';
import { convertConcertTitleToHtml } from '../../../payload/src/utils/concertTitle';
import { stationTodayNoonUTC } from '../../../payload/src/utils/stationDate';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SAFE_TICKET_URL = /^https?:\/\//i;

export type ConcertRow = {
  id: number | string;
  date: string;
  titleHtml: string;
  artists: string;
  venue: string;
  ticketInfo: string;
  ticketUrl: string;
  soldOut: boolean;
};

type ConcertDoc = {
  id: number | string;
  date: string;
  title?: SerializedEditorState | null;
  artists?: Array<{ name?: string | null } | number | string> | null;
  venue?: { name?: string | null } | number | string | null;
  ticketInfo?: string | null;
  ticketUrl?: string | null;
};

/** Same output as PHP's date('D m/d') on a noon-UTC date field, e.g. "Sat 01/02". */
export const formatConcertDate = (iso: string): string => {
  const date = new Date(iso);
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${WEEKDAYS[date.getUTCDay()]} ${mm}/${dd}`;
};

const relationName = (value: unknown): string => (typeof value === 'object' && value !== null && 'name' in value
  ? String((value as { name?: unknown }).name ?? '')
  : '');

export const toConcertRow = (doc: ConcertDoc): ConcertRow => {
  const ticketUrl = (doc.ticketUrl ?? '').trim();
  return {
    id: doc.id,
    date: formatConcertDate(doc.date),
    titleHtml: convertConcertTitleToHtml(doc.title),
    artists: (doc.artists ?? []).map(relationName).filter(Boolean).join(', '),
    venue: relationName(doc.venue),
    ticketInfo: doc.ticketInfo ?? '',
    ticketUrl: SAFE_TICKET_URL.test(ticketUrl) ? ticketUrl : '',
    soldOut: doc.ticketInfo === 'SOLD OUT',
  };
};

/** Mirrors PostgresConcert::getUpcoming(): published, station-today onward, 500 max. */
export const getUpcomingConcerts = async (
  payload: Payload,
  now: Date = new Date(),
): Promise<ConcertRow[]> => {
  const { docs } = await payload.find({
    collection: 'concerts',
    where: {
      _status: { equals: 'published' },
      date: { greater_than_equal: stationTodayNoonUTC(now).toISOString() },
    },
    sort: ['date', 'legacyId', 'id'],
    limit: 500,
    depth: 1,
    select: {
      title: true,
      date: true,
      artists: true,
      venue: true,
      ticketInfo: true,
      ticketUrl: true,
    },
    populate: {
      artists: { name: true },
      venues: { name: true },
    },
  });
  return (docs as unknown as ConcertDoc[]).map(toConcertRow);
};
