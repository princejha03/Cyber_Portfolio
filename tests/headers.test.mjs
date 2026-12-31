import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import test from 'node:test';
import { checkSite, expectedHeaders, parseNginx } from '../scripts/check-headers.mjs';

const REQUIRED = ['content-security-policy', 'strict-transport-security', 'x-content-type-options', 'referrer-policy', 'permissions-policy', 'cross-origin-opener-policy', 'cross-origin-resource-policy'];
const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const nginx = readFileSync(new URL('../deploy/nginx.conf', import.meta.url), 'utf8');

async function withSite(headersFor, run) {
  const server = createServer((request, response) => {
    Object.entries(headersFor(request.url)).forEach(([name, value]) => response.setHeader(name, value));
    response.end(request.url === '/' ? '<script src="/assets/a.js"></script><link href="/assets/a.css">' : 'ok');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    return await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

test('every required header is configured, without unsafe CSP sources', () => {
  assert.deepEqual(Object.keys(expectedHeaders()).sort(), [...REQUIRED].sort());
  assert.doesNotMatch(expectedHeaders()['content-security-policy'], /unsafe-|\*/);
});

test('nginx and the static host send the same headers', () => {
  assert.deepEqual(parseNginx(nginx), expectedHeaders());
});

test('Vercel sends the same headers on every path', () => {
  assert.equal(vercel.headers.length, 1);
  assert.equal(vercel.headers[0].source, '/(.*)');
  assert.deepEqual(Object.fromEntries(vercel.headers[0].headers.map(({ key, value }) => [key.toLowerCase(), value])), expectedHeaders());
});

test('no nginx location overrides the inherited headers', () => {
  assert.doesNotMatch(nginx.slice(nginx.search(/^\s*location /m)).replace(/#.*/g, ''), /add_header/);
});

test('the check passes a correct site', async () => {
  const { problems, paths } = await withSite(() => expectedHeaders(), (url) => checkSite(url));
  assert.deepEqual(problems, []);
  assert.ok(paths.includes('/assets/a.css') && paths.includes('/assets/a.js'));
});

test('the check catches headers missing only from static files', async () => {
  const { problems } = await withSite((url) => (url.endsWith('.css') ? {} : expectedHeaders()), (url) => checkSite(url));
  assert.equal(problems.length, REQUIRED.length);
  assert.match(problems[0], /^\/assets\/a\.css: missing/);
});

test('the check catches a weakened policy', async () => {
  const weak = { ...expectedHeaders(), 'content-security-policy': "default-src * 'unsafe-inline'" };
  const { problems } = await withSite(() => weak, (url) => checkSite(url));
  assert.ok(problems.length > 0);
});
