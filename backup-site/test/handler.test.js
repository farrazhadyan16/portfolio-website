import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createHandler } from '../src/handler.js';

const manifest = {
  email: 'me@example.com',
  csp: "default-src 'self'",
  files: {
    '/': { file: '/index.html', type: 'text/html; charset=utf-8' },
    '/api/bio': { file: '/_api/bio.json', type: 'application/json; charset=utf-8' },
    '/uploads/cv.pdf': { file: '/uploads/cv.pdf', type: 'application/pdf' },
  },
};
const env = { ASSETS: { fetch: async (url) => new Response(`copy of ${url.pathname}`) } };
const site = 'https://example.com';
const page = { headers: { Accept: 'text/html' } };
const realFetch = globalThis.fetch;
let handle;
let calls;

function server(answer) {
  calls = 0;
  globalThis.fetch = async (...args) => { calls++; return answer(...args); };
}
const ask = (path, init, host = site) => handle(new Request(host + path, init), env);
const isCopy = (res) => res.headers.get('x-served-by') === 'backup';

beforeEach(() => { handle = createHandler(manifest, { timeoutMs: 30 }); });
afterEach(() => { globalThis.fetch = realFetch; });

test('passes the server answer through while it is up', async () => {
  server(() => new Response('live'));
  const res = await ask('/');
  assert.equal(await res.text(), 'live');
  assert.equal(isCopy(res), false);
});

for (const status of [404, 502, 530]) {
  test(`uses the copy when the server answers ${status}`, async () => {
    server(() => new Response('error', { status }));
    const res = await ask('/');
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'copy of /index.html');
    assert.equal(res.headers.get('content-security-policy'), manifest.csp);
    assert.equal(res.headers.get('cache-control'), 'no-store');
  });
}

test('uses the copy when the server hangs or the connection fails', async () => {
  server((_, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted')))));
  assert.ok(isCopy(await ask('/')));
  handle = createHandler(manifest);
  server(() => { throw new Error('no connection'); });
  assert.ok(isCopy(await ask('/')));
});

test('does not wait for a dead server again on every file', async () => {
  server(() => new Response('', { status: 530 }));
  await ask('/');
  assert.ok(isCopy(await ask('/api/bio')));
  assert.equal(calls, 1);
});

test('one missing file does not pause the server', async () => {
  server((req) => new Response('live', { status: req.url.endsWith('.pdf') ? 404 : 200 }));
  assert.ok(isCopy(await ask('/uploads/cv.pdf')));
  assert.equal(isCopy(await ask('/')), false);
});

test('ignores the cache version in the address', async () => {
  server(() => new Response('', { status: 530 }));
  const res = await ask('/uploads/cv.pdf?v=9');
  assert.equal(res.headers.get('content-type'), 'application/pdf');
  assert.equal(await res.text(), 'copy of /uploads/cv.pdf');
});

test('the contact form explains itself and is sent only once', async () => {
  server(() => new Response('', { status: 530 }));
  const res = await ask('/api/messages', { method: 'POST', body: '{}' });
  assert.equal(res.status, 503);
  assert.match((await res.json()).error, /me@example\.com/);
  assert.equal(calls, 1);
});

test('form answers from a working server are untouched', async () => {
  server(() => Response.json({ error: 'Too many messages' }, { status: 429 }));
  assert.equal((await ask('/api/messages', { method: 'POST', body: '{}' })).status, 429);
});

test('the demo shows an offline page, never the portfolio', async () => {
  server(() => new Response('', { status: 530 }));
  const res = await ask('/', page, 'https://pos-demo.example.com');
  assert.equal(res.status, 503);
  assert.match(await res.text(), /demo is temporarily offline/);
});

test('errors and missing pages from a working server are untouched', async () => {
  server(() => new Response('not here', { status: 404 }));
  assert.equal(await (await ask('/nope', page)).text(), 'not here');
  server(() => new Response('denied', { status: 401 }));
  assert.equal((await ask('/api/admin/messages')).status, 401);
});

test('admin shows an offline page when the server is down', async () => {
  server(() => new Response('', { status: 530 }));
  assert.equal((await ask('/admin', page)).status, 503);
});

test('the test header shows the copy without affecting other visitors', async () => {
  server(() => new Response('live'));
  assert.ok(isCopy(await ask('/', { headers: { 'X-Test-Backup': '1' } })));
  assert.equal(isCopy(await ask('/')), false);
  const post = await ask('/api/messages', { method: 'POST', body: '{}', headers: { 'X-Test-Backup': '1' } });
  assert.equal(await post.text(), 'live');
});
