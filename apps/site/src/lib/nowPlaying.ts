const LIVE365_STATION_URL = 'https://api.live365.com/station/a54553';
const CACHE_MS = 30_000;
const TIMEOUT_MS = 2_000;
const HISTORY_LENGTH = 4;

export type Track = { artist: string; title: string; art: string };

export type NowPlaying = { available: boolean; current: Track; recent: Track[] };

const UNAVAILABLE: NowPlaying = {
  available: false,
  current: { artist: '', title: 'Y-Not Radio', art: '' },
  recent: [],
};

const toTrack = (raw: unknown): Track => {
  const t = (raw ?? {}) as Partial<Record<keyof Track, unknown>>;
  return {
    artist: String(t.artist ?? ''),
    title: String(t.title ?? ''),
    art: String(t.art ?? ''),
  };
};

/** Same source and fallbacks as src/partials/_now_playing_data.php. */
export const fetchNowPlaying = async (): Promise<NowPlaying> => {
  try {
    const res = await fetch(LIVE365_STATION_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return UNAVAILABLE;
    const data = (await res.json()) as { 'current-track'?: unknown; 'last-played'?: unknown };
    const current = toTrack(data['current-track']);
    const history = Array.isArray(data['last-played']) ? data['last-played'] : [];
    return {
      available: true,
      current: { ...current, title: current.title || UNAVAILABLE.current.title },
      recent: history.slice(0, HISTORY_LENGTH).map(toTrack),
    };
  } catch {
    return UNAVAILABLE;
  }
};

let cached: { at: number; value: Promise<NowPlaying> } | undefined;

/** Failures are cached too, so a Live365 outage delays one page per 30 seconds, not all of them. */
export const getNowPlaying = (now = Date.now()): Promise<NowPlaying> => {
  if (!cached || now - cached.at >= CACHE_MS) cached = { at: now, value: fetchNowPlaying() };
  return cached.value;
};

export const trackLabel = ({ artist, title }: Track): string =>
  [artist, title].filter(Boolean).join(' – ');
