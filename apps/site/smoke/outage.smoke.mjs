/* Breaks the database under a running site. A small proxy stands between the two. */
import assert from 'node:assert/strict';
import net from 'node:net';
import test from 'node:test';

// These stop a real server. The test runner only logs those from a connection an earlier test opened.
const crashes = [];
process.on('uncaughtException', (error) => crashes.push(error.message));
process.on('unhandledRejection', (error) => crashes.push(String(error)));
test.afterEach(() => assert.deepEqual(crashes.splice(0), []));

const database = new URL(process.env.DATABASE_URI);
const sockets = new Set();
let mode = 'up';

const proxy = net.createServer((client) => {
  if (mode === 'down') return client.destroy();
  const upstream = net.connect(Number(database.port || 5432), database.hostname);
  for (const [from, to] of [
    [client, upstream],
    [upstream, client],
  ]) {
    sockets.add(from);
    from.on('data', (data) => mode !== 'frozen' && to.write(data));
    from.on('error', () => {});
    from.on('close', () => {
      sockets.delete(from);
      to.destroy();
    });
  }
  return undefined;
});
await new Promise((resolve) => {
  proxy.listen(0, '127.0.0.1', resolve);
});
const proxied = new URL(database);
proxied.hostname = '127.0.0.1';
proxied.port = String(proxy.address().port);
process.env.DATABASE_URI = proxied.href;

// Loaded here because Payload reads DATABASE_URI as it loads.
const { default: handler } = await import('../.netlify/v1/functions/ssr/ssr.mjs');

const context = { ip: '127.0.0.1', geo: {}, cookies: {}, params: {}, waitUntil: () => {} };
const authorization = `Basic ${Buffer.from(`x:${process.env.PREVIEW_PASSWORD}`).toString('base64')}`;
const visit = async () => {
  const res = await handler(
    new Request('http://localhost/concerts', { headers: { authorization } }),
    context,
  );
  return { status: res.status, html: await res.text() };
};
const assertWorks = async () => {
  const { status, html } = await visit();
  assert.equal(status, 200);
  assert.ok(html.includes('Sample Band'));
};
const assertExplains = async () => {
  const { status, html } = await visit();
  assert.equal(status, 500);
  assert.ok(html.includes('Something went wrong on our end'));
};
const dropConnections = async () => {
  sockets.forEach((socket) => socket.destroy());
  await new Promise((resolve) => {
    setTimeout(resolve, 200);
  });
};

test('starts without a database, then recovers', async () => {
  mode = 'down';
  await assertExplains();
  mode = 'up';
  await assertWorks();
});

test('reconnects after losing its connections', async () => {
  await dropConnections();
  await assertWorks();
});

test('explains an outage while running, then recovers', async () => {
  mode = 'down';
  await dropConnections();
  await assertExplains();
  await assertExplains();
  mode = 'up';
  await assertWorks();
});

test('gives up on a database that stops answering', { timeout: 30_000 }, async () => {
  mode = 'frozen';
  await assertExplains();
  mode = 'up';
  await dropConnections();
  await assertWorks();
});

test.after(() => setTimeout(() => process.exit(), 500).unref());
