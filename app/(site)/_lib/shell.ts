import type { Payload } from 'payload';
import { STATION_TIME_ZONE, stationTodayNoonUTC } from '../../../payload/src/utils/stationDate';

const LIVE365_STATION_URL = 'https://api.live365.com/station/a54553';
const AD_IMAGE_TRANSFORM = 'c_limit,w_600,q_auto,f_auto';
const ON_AIR_MAX_LENGTH = 35;

export type Track = { artist: string; title: string };

export type NowPlaying = {
  available: boolean;
  current: Track;
  recent: Track[];
};

export type Ad = { id: number | string; name: string; picUrl: string; webUrl: string };

export type ShellData = { onAir: string; nowPlaying: NowPlaying };

const UNAVAILABLE: NowPlaying = {
  available: false,
  current: { artist: '', title: 'Y-Not Radio' },
  recent: [],
};

const toTrack = (raw: unknown): Track => {
  const t = (raw ?? {}) as { artist?: unknown; title?: unknown };
  return { artist: String(t.artist ?? ''), title: String(t.title ?? '') };
};

/** Same source and fallbacks as src/partials/_now_playing_data.php. */
export const getNowPlaying = async (fetchImpl: typeof fetch = fetch): Promise<NowPlaying> => {
  try {
    const res = await fetchImpl(LIVE365_STATION_URL, { next: { revalidate: 30 } });
    if (!res.ok) return UNAVAILABLE;
    const data = (await res.json()) as { 'current-track'?: unknown; 'last-played'?: unknown };
    const current = toTrack(data['current-track']);
    return {
      available: true,
      current: { artist: current.artist, title: current.title || 'Y-Not Radio' },
      recent: Array.isArray(data['last-played'])
        ? data['last-played'].slice(0, 4).map(toTrack)
        : [],
    };
  } catch {
    return UNAVAILABLE;
  }
};

/** Port of PostgresSchedule::formatLegacyHost(). */
export const formatLegacyHost = (showName: string, hostDisplay: string): string => {
  const show = showName.trim();
  const host = hostDisplay.trim();
  if (host === '' && /<[^>]+>/.test(show)) return show;
  if (show !== '' && host !== '') return `<i>${show}</i> w/ ${host}`;
  if (host !== '') return host;
  const at = show.toLowerCase().indexOf(' w/ ');
  if (at === -1) return show;
  const title = show.slice(0, at).trim();
  const guest = show.slice(at + 4).trim();
  return title && guest ? `<i>${title}</i> w/ ${guest}` : show;
};

/** HH:MM:SS in the station time zone, the format PHP's date('H:i:s') compares with. */
export const stationClock = (now: Date): string => new Intl.DateTimeFormat('en-GB', {
  timeZone: STATION_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
}).format(now);

type ShowDoc = {
  startTime?: string | null;
  endTime?: string | null;
  name?: string | null;
  host?: { displayName?: string | null } | number | string | null;
};

/** Port of find_current_slot() in src/functions/main_fns.php. */
export const findOnAir = (shows: ShowDoc[], clock: string): string => {
  const slot = shows.find((s) => clock >= (s.startTime ?? '') && clock < (s.endTime ?? ''));
  if (!slot) return '';
  const host = typeof slot.host === 'object' && slot.host ? (slot.host.displayName ?? '') : '';
  return formatLegacyHost(slot.name ?? '', host)
    .replace(/<br>/g, ' ')
    .replace(/<\/?i>/g, '')
    .slice(0, ON_AIR_MAX_LENGTH);
};

export const getOnAir = async (payload: Payload, now: Date = new Date()): Promise<string> => {
  const { docs } = await payload.find({
    collection: 'shows',
    where: { date: { equals: stationTodayNoonUTC(now).toISOString() } },
    sort: ['startTime', 'id'],
    limit: 100,
    depth: 1,
    select: {
      startTime: true,
      endTime: true,
      name: true,
      host: true,
    },
    populate: { djs: { displayName: true } },
  });
  return findOnAir(docs as unknown as ShowDoc[], stationClock(now));
};

type AdDoc = {
  id: number | string;
  name?: string | null;
  image?: { filename?: string | null } | number | string | null;
  imageUrl?: string | null;
  webUrl?: string | null;
};

export const toAd = (doc: AdDoc, cloudName = process.env.CLOUDINARY_CLOUD_NAME): Ad => {
  const filename = typeof doc.image === 'object' && doc.image ? doc.image.filename : '';
  return {
    id: doc.id,
    name: doc.name ?? '',
    picUrl:
      filename && cloudName
        ? `https://res.cloudinary.com/${cloudName}/image/upload/${AD_IMAGE_TRANSFORM}/${filename}`
        : (doc.imageUrl ?? ''),
    webUrl: doc.webUrl ?? '',
  };
};

/** Mirrors PostgresAd::getCurrent(). */
export const getCurrentAds = async (payload: Payload, now: Date = new Date()): Promise<Ad[]> => {
  const iso = now.toISOString();
  const { docs } = await payload.find({
    collection: 'ads',
    where: {
      _status: { equals: 'published' },
      startDate: { less_than_equal: iso },
      endDate: { greater_than_equal: iso },
    },
    sort: 'priority',
    limit: 50,
    depth: 1,
    select: {
      name: true,
      image: true,
      imageUrl: true,
      webUrl: true,
    },
    populate: { media: { filename: true } },
  });
  return (docs as unknown as AdDoc[]).map((doc) => toAd(doc));
};

export const getShellData = async (payload: Payload): Promise<ShellData> => {
  const [onAir, nowPlaying] = await Promise.all([
    getOnAir(payload).catch(() => ''),
    getNowPlaying(),
  ]);
  return { onAir, nowPlaying };
};
