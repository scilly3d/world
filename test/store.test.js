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

// The page's own part (src/store/page.js): files[path] is the text; breaks[path] how many bytes come before the line goes, one for each time it is asked for.
const pageCode = readFileSync(new URL('../src/store/page.js', import.meta.url), 'utf8');
function page(data, { breaks = {}, ranges = true, old = {}, down = () => false, kept = new Map() } = {}) {
  const asked = []; let clock = 0, most = 0, running = 0;
  const list = Object.fromEntries(Object.entries(data).map(([f, text]) => [f, hash(text)]));
  const net = async (url, { headers = {} } = {}) => {
    const path = new URL(url).pathname.replace('/data/', ''), from = +(/bytes=(\d+)-/.exec(headers.Range ?? '')?.[1] ?? 0); asked.push(from ? `${path} from ${from}` : path); if (down()) throw new TypeError('Failed to fetch');
    if (path === 'files.json') return new Response(JSON.stringify(list)); if (!(path in data)) return new Response('', { status: 404 });
    const bytes = new TextEncoder().encode(old[path]?.shift() ?? data[path]), part = ranges ? bytes.subarray(from) : bytes, stop = breaks[path]?.shift(); most = Math.max(most, ++running);
    let sent = false; const body = new ReadableStream({ pull: async (c) => { await new Promise((ok) => setImmediate(ok)); if (sent) { running--; if (stop !== undefined) c.error(new TypeError('network error')); else c.close(); return; } sent = true; const now = part.subarray(0, stop); if (now.length) c.enqueue(now); else c.enqueue(new Uint8Array(0)); } });
    return new Response(body, { status: ranges && from ? 206 : 200, headers: { 'content-length': part.length, ...(ranges && from && { 'content-range': `bytes ${from}-${bytes.length - 1}/${bytes.length}` }) } });
  };
  const window = { fetch: net }, cache = { match: async (k) => kept.get(k)?.clone(), put: async (k, r) => { kept.set(k, r); }, keys: async () => [...kept.keys()] };
  vm.runInNewContext(pageCode, { window, Response, Request, Headers, URL, AbortController, TextDecoder, Uint8Array, Map, Set, console: { ...console, error() {} }, crypto: globalThis.crypto, caches: { open: async () => cache }, location: { href: HOME },
    navigator: { onLine: true, storage: { estimate: async () => ({ usage: 0, quota: 1e9 }) } }, performance: { now: () => clock }, setInterval() {}, setTimeout: (f, ms) => { clock += ms; setImmediate(f); },
    document: { readyState: 'complete', baseURI: HOME, getElementById: () => ({ textContent: '{}' }), querySelectorAll: () => [] } });
  return { kept, asked, get: (f) => window.fetch(`${SITE}/data/${f}`), most: () => most, told: () => window.__kept.told(), words: () => window.__kept.words(window.__kept.told(), true) };
}

test('a download that breaks off goes on from where it stopped, and is kept once it is whole', async () => {
  const p = page({ 'quay.glb': 'a long quay' }, { breaks: { 'quay.glb': [3, 4] } }); assert.equal(await (await p.get('quay.glb')).text(), 'a long quay');
  assert.deepEqual(p.asked, ['files.json', 'quay.glb', 'quay.glb from 3', 'quay.glb from 7']); await new Promise((ok) => setTimeout(ok, 20)); assert.equal(p.kept.size, 1);
  assert.equal(await (await p.get('quay.glb')).text(), 'a long quay'); assert.equal(p.asked.length, 4); assert.equal(p.told().done, p.told().of);
});

test('it begins again where the site gives no parts, or the parts are of two versions', async () => {
  const p = page({ 'quay.glb': 'a long quay' }, { breaks: { 'quay.glb': [3] }, ranges: false }); assert.equal(await (await p.get('quay.glb')).text(), 'a long quay');
  const two = page({ 'quay.glb': 'a long quay' }, { breaks: { 'quay.glb': [3] }, old: { 'quay.glb': ['THE OLD ONE'] } }); assert.equal(await (await two.get('quay.glb')).text(), 'a long quay'); assert.equal(two.asked.at(-1), 'quay.glb');
});

test('it gives up when nothing comes for long, saying that the connection was lost, and a file that is not there is a plain 404', async () => {
  let down = false; const p = page({ 'quay.glb': 'quay' }, { down: () => down }); assert.equal((await p.get('none.glb')).status, 404);
  down = true; await assert.rejects(p.get('quay.glb'), { name: 'ConnectionLost' }); down = false; assert.equal(await (await p.get('quay.glb')).text(), 'quay');
});

test('a few at a time, so that on a slow line files arrive whole one after another', async () => {
  const names = Array.from({ length: 30 }, (_, i) => `b${i}.glb`), p = page(Object.fromEntries(names.map((n) => [n, n]))); await Promise.all(names.map(async (n) => assert.equal(await (await p.get(n)).text(), n))); assert.ok(p.most() <= 6, `${p.most()}`);
});

test('the words under the bar tell what is downloaded from what the device has', async () => {
  const names = Array.from({ length: 130 }, (_, i) => `b${i}.glb`), files = Object.fromEntries(names.map((n) => [n, n.padEnd(4000)])), all = async (p) => { for (const n of Object.keys(files)) await (await p.get(n)).text(); await new Promise((ok) => setTimeout(ok, 20)); };
  const first = page(files); assert.match(first.words(), /^Downloading: 0/); await all(first); assert.ok(first.told().new.got > 5e5);
  const again = page(files, { kept: first.kept }); await all(again); assert.ok(again.told().new.got < 2e5); assert.match(again.words(), /^Already on this device/); // the list alone
  files['b1.glb'] = 'new'.padEnd(3e5); const changed = page(files, { kept: first.kept }), t = changed.told(); await all(changed); assert.match(changed.words(), /^The rest is already/); assert.ok(Math.abs(changed.told().new.got - 3e5) < 2e4, `${t.new.got}`);
});
