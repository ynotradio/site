import { stationTodayNoonUTC } from '@repo/payload/src/utils/stationDate';
import { inlineHtml } from '../lib/inlineHtml';
import { payloadClient } from './client';
import { formatHost } from './onAir';
import { richTextToHtml, type RichText } from './richText';

export type ScheduledShow = { time: string; hostHtml: string; noteHtml: string };
export type ScheduleDay = { label: string; shows: ScheduledShow[] };

type ShowDoc = {
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  name?: string | null;
  host?: { displayName?: string | null } | number | string | null;
  note?: RichText;
};

/** "13:00" → "1PM", "13:30:00" → "1:30PM". */
export const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  const clock = minutes ? `:${String(minutes).padStart(2, '0')}` : '';
  return `${hours % 12 || 12}${clock}${hours < 12 ? 'AM' : 'PM'}`;
};

const formatSlot = (start: string, end: string): string => {
  const [from, to] = [formatTime(start), formatTime(end)];
  return from === to ? 'All Day' : `${from} - ${to}`;
};

/** Show dates are stored at noon UTC. */
export const formatDay = (iso: string): string => {
  const date = new Date(iso);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(date);
  const numbers = format({ month: '2-digit', day: '2-digit', year: '2-digit' });
  return `${format({ weekday: 'long' })} - ${numbers}`;
};

const toShow = (doc: ShowDoc): ScheduledShow => ({
  time: formatSlot(doc.startTime ?? '', doc.endTime ?? ''),
  hostHtml: inlineHtml(
    formatHost(doc.name ?? '', typeof doc.host === 'object' ? (doc.host?.displayName ?? '') : ''),
  ),
  noteHtml: richTextToHtml(doc.note)
    .replace(/<\/p>\s*<p>/g, '<br />')
    .replace(/<\/?p>/g, ''),
});

export const groupByDay = (docs: ShowDoc[], maxDays: number): ScheduleDay[] => {
  const days = new Map<string, ScheduledShow[]>();
  docs.forEach((doc) => {
    const label = formatDay(doc.date);
    days.set(label, [...(days.get(label) ?? []), toShow(doc)]);
  });
  return Array.from(days, ([label, shows]) => ({ label, shows })).slice(0, maxDays);
};

/** Mirrors PostgresSchedule::getUpcoming(). Shows have no drafts, so there is no status to check. */
export const getUpcomingSchedule = async (
  now = new Date(),
  maxDays = 7,
): Promise<ScheduleDay[]> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'shows',
    where: { date: { greater_than_equal: stationTodayNoonUTC(now).toISOString() } },
    sort: ['date', 'startTime', 'id'],
    limit: 500,
    depth: 1,
    select: { date: true, startTime: true, endTime: true, name: true, host: true, note: true },
    populate: { djs: { displayName: true } },
  });
  return groupByDay(docs as unknown as ShowDoc[], maxDays);
};
