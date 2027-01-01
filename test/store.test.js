// What is kept on the device between visits (src/store/), with a made-up browser and site.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { filesIn, keepBetweenVisits } from '../src/store/build.js';

const SITE = 'https://x.test', HOME = `${SITE}/row/`, code = readFileSync(new URL('../src/store/sw.js', import.meta.url), 'utf8');
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

function browser() {
  const kept = new Map(), site = new Map(), asked = [], on = {}, it = { kept, site, asked, net: true, pages: 1, quota: 1e9 };
  const at = (r) => (typeof r === 'string' ? r : r.url);
  const cache = { match: async (r) => kept.get(at(r))?.clone(), put: async (r, x) => { kept.set(at(r), x); }, delete: async (r) => kept.delete(at(r)), keys: async () => [...kept.keys()].map((url) => ({ url })) };
  const fetch = async (r) => {
    const path = new URL(at(r)).pathname; if (!it.net) throw new TypeError('Failed to fetch');
    asked.push(path); return site.has(path) ? new Response(site.get(path)) : new Response('', { status: 404 });
  };
  it.start = () => vm.runInNewContext(code, { Response, URL, AbortController, TextDecoder, Uint8Array, Map, console, setTimeout, clearTimeout, fetch, crypto: globalThis.crypto, caches: { open: async () => cache },
    navigator: { storage: { estimate: async () => ({ usage: 0, quota: it.quota }) } },
    self: { registration: { scope: HOME }, clients: { matchAll: async () => Array(it.pages), claim: async () => {} }, skipWaiting() {}, addEventListener: (name, f) => { on[name] = f; } } });
  it.publish = ({ app = {}, data = {} }) => {
    const list = (files) => JSON.stringify(Object.fromEntries(Object.entries(files).map(([f, text]) => [f, hash(text)])));
    for (const [f, text] of Object.entries(app)) site.set(`/row/${f}`, text); for (const [f, text] of Object.entries(data)) site.set(`/data/${f}`, text);
    site.set('/data/files.json', list(data)); site.set('/row/', `<head><script type="application/json" id="files">${list(app)}</script>`);
  };
  it.get = async (path, more = {}) => { // the text given, or null where the page is left to ask by itself
    const waits = []; let given = null;
    on.fetch({ request: { url: SITE + path, method: 'GET', mode: 'cors', headers: new Headers(), ...more }, respondWith: (r) => { given = r; }, waitUntil: (w) => waits.push(w) });
    const text = given && await (await given).text(); await Promise.all(waits); return text;
  };
  it.open = () => it.get('/row/', { mode: 'navigate' });
  it.fill = (...paths) => { let w; on.message({ data: { fill: paths.map((p) => SITE + p) }, waitUntil: (x) => { w = x; } }); return w; };
  it.asks = () => asked.splice(0);
  it.start(); return it;
}

test('what has not changed comes from the device, and only what has is fetched', async () => {
  const b = browser(); b.publish({ app: { 'a.js': 'one' }, data: { 'quay.glb': 'quay', 'barn.glb': 'barn' } });
  await b.open(); for (const f of ['/row/a.js', '/data/quay.glb', '/data/barn.glb']) await b.get(f);
  b.asks(); await b.open(); assert.equal(await b.get('/data/quay.glb'), 'quay'); assert.equal(await b.get('/row/a.js'), 'one');
  assert.deepEqual(b.asks().sort(), ['/data/files.json', '/row/']);

  b.publish({ app: { 'a.js': 'one' }, data: { 'quay.glb': 'new quay', 'barn.glb': 'barn' } });
  await b.open(); assert.equal(await b.get('/data/quay.glb'), 'new quay'); assert.equal(await b.get('/data/barn.glb'), 'barn');
  assert.deepEqual(b.asks().sort(), ['/data/files.json', '/data/quay.glb', '/row/']);
});

test('a page that is open stays at the version it opened with, even when the browser has stopped the worker in between', async () => {
  const b = browser(); b.publish({ data: { 'quay.glb': 'quay' } }); await b.open(); await b.get('/data/quay.glb');
  b.publish({ data: { 'quay.glb': 'new quay' } }); b.asks(); b.start();
  assert.equal(await b.get('/data/quay.glb'), 'quay'); assert.deepEqual(b.asks(), []);
});

test('without the net it shows what it has', async () => {
  const b = browser(); b.publish({ app: { 'a.js': 'one' }, data: { 'quay.glb': 'quay' } }); await b.open(); await b.get('/data/quay.glb'); await b.get('/row/a.js');
  b.net = false; b.start(); assert.match(await b.open(), /id="files"/); assert.equal(await b.get('/data/quay.glb'), 'quay'); assert.equal(await b.get('/row/a.js'), 'one');
});

test('a file that is not yet what the list says is given but not kept', async () => {
  const b = browser(); b.publish({ data: { 'quay.glb': 'new quay' } }); b.site.set('/data/quay.glb', 'quay');
  await b.open(); assert.equal(await b.get('/data/quay.glb'), 'quay'); b.site.set('/data/quay.glb', 'new quay'); assert.equal(await b.get('/data/quay.glb'), 'new quay');
});

test('old versions are thrown away, but not while another page is open', async () => {
  const b = browser(), quays = () => [...b.kept.keys()].filter((k) => k.includes('quay')); b.publish({ data: { 'quay.glb': 'quay' } }); await b.open(); await b.get('/data/quay.glb');
  b.publish({ data: { 'quay.glb': 'new quay' } }); b.pages = 2; await b.open(); assert.equal(quays().length, 1);
  b.pages = 1; await b.open(); assert.equal(quays().length, 0);
});

test('what was fetched before the worker was there is kept too', async () => {
  const b = browser(); b.publish({ data: { 'quay.glb': 'quay' } }); await b.fill('/data/quay.glb', '/data/none.glb', '/other/x.js');
  b.asks(); assert.equal(await b.get('/data/quay.glb'), 'quay'); assert.deepEqual(b.asks(), []);
});

test('it leaves alone what is not the islands, and keeps nothing more when the device is half full', async () => {
  const b = browser(); b.publish({ data: { 'quay.glb': 'quay' } }); b.site.set('/data/odd.txt', 'odd'); await b.open();
  assert.equal(await b.get('/other/x.js'), null); assert.equal(await b.get('/data/quay.glb', { method: 'POST' }), null); assert.equal(await b.get('/data/quay.glb', { headers: new Headers({ range: 'bytes=0-1' }) }), null);
  assert.equal(await b.get('/data/odd.txt'), 'odd');
  b.quota = 4; assert.equal(await b.get('/data/quay.glb'), 'quay'); assert.ok(![...b.kept.keys()].some((k) => k.includes('quay')));
});

test('a built page carries the list of its files and starts the worker', () => {
  const dir = mkdtempSync(join(tmpdir(), 'store-'));
  try {
    mkdirSync(join(dir, 'assets')); writeFileSync(join(dir, 'assets/a.js'), 'one'); writeFileSync(join(dir, 'index.html'), '<html><head></head></html>'); keepBetweenVisits(dir);
    const html = readFileSync(join(dir, 'index.html'), 'utf8'); assert.ok(html.includes(`id="files">{"assets/a.js":"${hash('one')}"}</script>`)); assert.ok(html.includes("register('./sw.js'"));
    assert.ok(filesIn(dir)['sw.js']);
  } finally { rmSync(dir, { recursive: true }); }
});
