/**
 * Concerts view-model shared by both fragment prototypes.
 *
 * Mirrors `src/models/implementations/PostgresConcert.php::getUpcoming()` and
 * the formatting in `src/concerts.php`, but reads Payload's REST API instead of
 * querying Postgres directly. Both the Astro and the 11ty + htmx prototypes
 * render this same view-model, so the only difference between them is the
 * template layer.
 */

const STATION_TZ = 'America/New_York';
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Today's date in the station time zone, as YYYY-MM-DD. */
export const stationToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: STATION_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

/** UTC instant of midnight at the start of `ymd` in the station time zone. */
export const stationMidnightUtc = (ymd) => {
  const [y, m, d] = ymd.split('-').map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d));
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: STATION_TZ,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(guess)
      .map((p) => [p.type, p.value]),
  );
  const wallAsUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
  );
  return new Date(guess.getTime() - (wallAsUtc - guess.getTime()));
};

/**
 * PHP formats the concert's UTC calendar date with date('D m/d'),
 * e.g. "Sat 01/02".
 */
export const formatConcertDate = (iso) => {
  const date = new Date(iso);
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${WEEKDAYS[date.getUTCDay()]} ${mm}/${dd}`;
};

export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const ALLOWED_TAGS = new Set(['em', 'strong', 'a', 'br', 'i', 'b']);
const SAFE_HREF = /^(https?:|mailto:|tel:|\/|#|\?)/i;

/**
 * Port of `sanitize_concert_title_html()` (src/functions/concert_title.php):
 * keep a small inline allowlist, drop on* handlers, neutralise unsafe hrefs.
 * Plain text (no tags) is HTML-escaped. A production port should use a real
 * HTML sanitizer; this keeps parity with the PHP regex approach.
 */
export const sanitizeTitleHtml = (html) => {
  if (!html) return '';
  if (!/[<>]/.test(html)) return escapeHtml(html);

  return html
    .replace(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi, (tag, name) =>
      ALLOWED_TAGS.has(name.toLowerCase()) ? tag : '',
    )
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '')
    .replace(/<a\b([^>]*)>/gi, (_tag, attrs) => {
      const href = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const value = href ? (href[1] ?? href[2]).trim() : '';
      const safeAttrs =
        href && !SAFE_HREF.test(value) ? attrs.replace(href[0], 'href="#"') : attrs;
      return `<a${safeAttrs}>`;
    });
};

/** Shape one Payload concert doc (depth=1) into what the template needs. */
export const toConcertRow = (doc) => {
  const artistNames = (doc.artists ?? [])
    .map((artist) => (typeof artist === 'object' ? artist?.name : null))
    .filter(Boolean)
    .join(', ');

  return {
    id: doc.id,
    date: formatConcertDate(doc.date),
    artistHtml: doc.titleHtml ? sanitizeTitleHtml(doc.titleHtml) : escapeHtml(artistNames),
    venue: typeof doc.venue === 'object' ? (doc.venue?.name ?? '') : '',
    ticketInfo: doc.ticketInfo ?? '',
    ticketUrl: doc.ticketUrl ?? '',
    soldOut: doc.ticketInfo === 'SOLD OUT',
  };
};

/** Upcoming published concerts, same filter and order as the PHP page. */
export const getUpcomingConcerts = async ({
  payloadUrl = process.env.PAYLOAD_URL ?? 'http://localhost:3000',
  now = new Date(),
  fetchImpl = fetch,
} = {}) => {
  const params = new URLSearchParams({
    depth: '1',
    limit: '500',
    sort: 'date',
    'where[_status][equals]': 'published',
    'where[date][greater_than_equal]': stationMidnightUtc(stationToday(now)).toISOString(),
  });
  const res = await fetchImpl(`${payloadUrl}/api/concerts?${params}`);
  if (!res.ok) throw new Error(`Payload responded ${res.status}`);
  const { docs } = await res.json();
  return docs.map(toConcertRow);
};
