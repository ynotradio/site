/* Requests every page from the built server function, with a real database behind it. */
import assert from 'node:assert/strict';
import test from 'node:test';
import handler from '../.netlify/v1/functions/ssr/ssr.mjs';
import { PORTED_ROUTES } from '../src/lib/site.ts';

const context = { ip: '127.0.0.1', geo: {}, cookies: {}, params: {}, waitUntil: () => {} };
const authorization = `Basic ${Buffer.from(`x:${process.env.PREVIEW_PASSWORD}`).toString('base64')}`;

const get = async (path, headers = { authorization }) => {
  const res = await handler(new Request(`http://localhost${path}`, { headers }), context);
  return { status: res.status, headers: res.headers, html: await res.text() };
};

/** Text that only appears when the page's own content was found. */
const PAGES = {
  '/': 'Welcome to Y-Not Radio',
  '/aboutus': 'home of indie rock in Philadelphia',
  '/cdoftheweek': 'Play it loud',
  '/concerts': 'Sample Band',
  '/contact': 'Drop us a line!',
  '/contests': 'Win tickets',
  '/deejays': '<h1>DeeJays</h1>',
  '/donate': 'Every donation counts',
  '/madness': 'Modern Rock Madness',
  '/mobile': '<h1>Mobile</h1>',
  '/music': '<h1>New Music</h1>',
  '/ondemand': '<h1>On Demand</h1>',
  '/rodney': 'Rodney speaks',
  '/schedule': '<h1>Schedule</h1>',
  '/shows': 'Britspotting',
  '/top11': 'voting is currently closed',
  '/y100rocks': 'Twenty years gone',
  '/yearendpoll': 'Year End Poll',
  '/yearendstaffpicks': 'Y-Not Staff Favorites',
  '/ymail': 'Subscribe to Y-Mail',
};

test('covers every page', () => {
  const routes = [...PORTED_ROUTES].filter((route) => route !== '/pages');
  assert.deepEqual(Object.keys(PAGES).sort(), routes.sort());
});

for (const [path, text] of Object.entries(PAGES)) {
  test(path, async () => {
    const { status, html } = await get(path);
    assert.equal(status, 200);
    assert.ok(html.includes(text), `${path} should contain "${text}"`);
    assert.ok(html.includes('</html>'), `${path} should be complete`);
  });
}

test('custom pages have an address, unless they are drafts', async () => {
  assert.equal((await get('/pages?page=donate')).status, 200);
  const draft = await get('/pages?page=unfinished');
  assert.equal(draft.status, 404);
  assert.ok(!draft.html.includes('Not ready'));
});

test('the sitemap lists published pages only', async () => {
  const { html } = await get('/sitemap.xml');
  assert.ok(html.includes('https://www.ynotradio.net/donate<'));
  assert.ok(html.includes('/cdoftheweek?id='));
  assert.ok(!html.includes('unfinished'));
});

test('unknown addresses are a 404, and PHP addresses redirect', async () => {
  assert.equal((await get('/nope')).status, 404);
  // Postgres rejects both values: the largest id is 2147483647, and text can't contain %00.
  assert.equal((await get('/cdoftheweek?id=2147483648')).status, 404);
  assert.equal((await get('/pages?page=%00')).status, 404);
  const { status, headers } = await get('/Concerts.php');
  assert.equal(status, 301);
  assert.equal(headers.get('location'), '/concerts');
});

test('a PHP address never redirects to itself', async () => {
  const visit = (origin) =>
    handler(new Request(`${origin}/images/old.jpg`, { headers: { authorization } }), context);
  const elsewhere = await visit('http://localhost');
  assert.equal(elsewhere.status, 302);
  assert.equal(elsewhere.headers.get('location'), 'https://www.ynotradio.net/images/old.jpg');
  assert.equal((await visit('https://www.ynotradio.net')).status, 404);
});

test('a form sent here by mistake says so', async () => {
  const request = new Request('http://localhost/contact.php', {
    method: 'POST',
    headers: { authorization, origin: 'http://localhost' },
    body: new URLSearchParams({ notes: 'Hello' }),
  });
  const res = await handler(request, context);
  assert.equal(res.status, 405);
  assert.match(await res.text(), /Nothing was sent/);
});

test('the preview needs its password and is never shared', async () => {
  const locked = await get('/concerts', {});
  assert.equal(locked.status, 401);
  assert.ok(!locked.html.includes('Sample Band'));
  assert.equal((await get('/concerts')).headers.get('netlify-cdn-cache-control'), null);
});

test.after(() => setTimeout(() => process.exit(), 500).unref());
