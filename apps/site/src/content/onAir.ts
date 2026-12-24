import { STATION_TIME_ZONE, stationTodayNoonUTC } from '@repo/payload/src/utils/stationDate';
import { payloadClient } from './client';

const MAX_LENGTH = 35;

type ShowDoc = {
  startTime?: string | null;
  endTime?: string | null;
  name?: string | null;
  host?: { displayName?: string | null } | number | string | null;
};

/** Port of PostgresSchedule::formatLegacyHost(). The result is HTML. */
export const formatHost = (showName: string, hostDisplay: string): string => {
  const show = showName.trim();
  const host = hostDisplay.trim();
  if (!host && /<[^>]+>/.test(show)) return show;
  if (show && host) return `<i>${show}</i> w/ ${host}`;
  if (host) return host;
  const at = show.toLowerCase().indexOf(' w/ ');
  if (at === -1) return show;
  const title = show.slice(0, at).trim();
  const guest = show.slice(at + 4).trim();
  return title && guest ? `<i>${title}</i> w/ ${guest}` : show;
};

/** HH:MM:SS in the station's time zone, which show times are stored in. */
export const stationClock = (now: Date): string =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: STATION_TIME_ZONE,
    timeStyle: 'medium',
    hourCycle: 'h23',
  }).format(now);

/** Port of find_current_slot() and on_air() in src/functions/main_fns.php. */
export const findOnAir = (shows: ShowDoc[], clock: string): string => {
  const slot = shows.find((s) => clock >= (s.startTime ?? '') && clock < (s.endTime ?? ''));
  if (!slot) return '';
  const host = typeof slot.host === 'object' ? (slot.host?.displayName ?? '') : '';
  return formatHost(slot.name ?? '', host)
    .replace(/<br>/g, ' ')
    .replace(/<\/?i>/g, '')
    .slice(0, MAX_LENGTH);
};

/** Who is on air now, or '' between shows. */
export const getOnAir = async (now = new Date()): Promise<string> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'shows',
    where: { date: { equals: stationTodayNoonUTC(now).toISOString() } },
    sort: ['startTime', 'id'],
    limit: 100,
    depth: 1,
    select: { startTime: true, endTime: true, name: true, host: true },
    populate: { djs: { displayName: true } },
  });
  return findOnAir(docs as unknown as ShowDoc[], stationClock(now));
};
