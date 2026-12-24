import { convertConcertTitleToHtml } from '@repo/payload/src/utils/concertTitle';
import { stationTodayNoonUTC } from '@repo/payload/src/utils/stationDate';
import type { SerializedEditorState } from 'lexical';
import { inlineHtml } from '../lib/inlineHtml';
import { payloadClient } from './client';

export type Concert = {
  date: string;
  titleHtml: string;
  venue: string;
  ticketHtml: string;
  ticketUrl: string;
  soldOut: boolean;
};

type Named = { name?: string | null } | number | string | null | undefined;

type ConcertDoc = {
  date: string;
  title?: SerializedEditorState | null;
  artists?: Named[] | null;
  venue?: Named;
  ticketInfo?: string | null;
  ticketUrl?: string | null;
};

const nameOf = (relation: Named) => (typeof relation === 'object' && relation?.name) || '';

/** Concert dates are stored at noon UTC. "Sat 01/02", as PHP's date('D m/d') prints it. */
export const formatConcertDate = (iso: string): string => {
  const date = new Date(iso);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(date);
  return `${format({ weekday: 'short' })} ${format({ month: '2-digit', day: '2-digit' })}`;
};

export const toConcert = (doc: ConcertDoc): Concert => {
  const ticketUrl = doc.ticketUrl?.trim() ?? '';
  const artists = (doc.artists ?? []).map(nameOf).filter(Boolean).join(', ');
  return {
    date: formatConcertDate(doc.date),
    titleHtml: convertConcertTitleToHtml(doc.title) || inlineHtml(artists),
    venue: nameOf(doc.venue),
    ticketHtml: inlineHtml(doc.ticketInfo ?? ''),
    ticketUrl: /^https?:\/\//i.test(ticketUrl) ? ticketUrl : '',
    soldOut: doc.ticketInfo === 'SOLD OUT',
  };
};

/** Mirrors PostgresConcert::getUpcoming(): published, from today at the station, 500 at most. */
export const getUpcomingConcerts = async (now = new Date()): Promise<Concert[]> => {
  const payload = await payloadClient();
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
    populate: { artists: { name: true }, venues: { name: true } },
  });
  return (docs as unknown as ConcertDoc[]).map(toConcert);
};
