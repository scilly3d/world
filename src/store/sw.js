// Keeps the islands' files on the device between visits. vite.js puts it beside each published page as sw.js; see "Kept between visits" in docs/conventions.md.
//
// A file is kept under its address and what is in it (?v=HASH). Two lists say what each file should be now: the page's own, which vite.js writes into it, and the
// data's, files.json. Both are asked for anew whenever the page is opened. So what is the same comes from the device, what has changed is fetched, and a page
// that is open is never reloaded. A file on neither list goes to the net as if this were not here.
// Most files the page fetches by itself (page.js), which keeps them in the same place, and asks for them as ?v=HASH: those this leaves alone. It gives what scripts, pictures and workers ask for.
const STORE = 'scilly-files-1', HOME = self.registration.scope, DATA = new URL('/data/', HOME).href, LIST = `${DATA}files.json`;
const PATIENCE = 4000; // ms to wait for the list, when there is an older one to go by

let app, data; // the two lists, each a promise of { path: hash }

const store = () => caches.open(STORE);
const typed = (body, type) => new Response(body, { headers: { 'content-type': type ?? 'application/octet-stream' } });
const listIn = (html) => JSON.parse(html.match(/<script type="application\/json" id="files">(.*?)<\/script>/s)?.[1] ?? '{}');
const hashOf = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');

async function newestData() {
  const s = await store(), kept = await s.match(LIST), abort = new AbortController(), timer = kept && setTimeout(() => abort.abort(), PATIENCE);
  try {
    const r = await fetch(LIST, { cache: 'no-cache', signal: abort.signal }); if (!r.ok) throw new Error(r.status);
    const text = await r.text(), list = JSON.parse(text); await s.put(LIST, typed(text, 'application/json')).catch(() => {}); return list;
  } catch { return kept ? kept.json() : {}; } finally { clearTimeout(timer); }
}
async function newestApp() {
  try { const r = await fetch(HOME, { cache: 'no-cache' }); return r.ok ? await keepPage(r) : {}; } catch { return {}; }
}
async function keepPage(r) {
  const html = await r.text(), list = listIn(html); await (await store()).put(HOME, typed(html, 'text/html; charset=utf-8')).catch(() => {}); return list;
}
// The browser may stop this script when it is idle and start it again: then it goes on with the lists it had.
const keptApp = async () => { const r = await (await store()).match(HOME); return r ? listIn(await r.text()) : newestApp(); };
const keptData = async () => { const r = await (await store()).match(LIST); return r ? r.json() : newestData(); };
const listFor = (base) => (base === DATA ? (data ??= keptData()) : (app ??= keptApp()));

const baseOf = (url) => [DATA, HOME].find((b) => url.startsWith(b));
const pathIn = (base, url) => decodeURIComponent(url.slice(base.length).split(/[?#]/)[0]);
const keyOf = (base, path, hash) => `${base}${path}?v=${hash}`;

async function keep(key, hash, response) {
  try {
    const bytes = await response.arrayBuffer(); if (await hashOf(bytes) !== hash) return; // published a moment ago, and the net still gives the old one
    const { usage = 0, quota = Infinity } = await navigator.storage?.estimate?.() ?? {}; if (usage + bytes.byteLength > quota / 2) return; // leave room for rows and settings
    await (await store()).put(key, typed(bytes, response.headers.get('content-type')));
  } catch (e) { console.warn('not kept:', key, e); }
}

async function give(e, base) {
  const path = pathIn(base, e.request.url), hash = (await listFor(base))[path]; if (!hash) return fetch(e.request);
  const key = keyOf(base, path, hash), hit = await (await store()).match(key).catch(() => null); if (hit) return hit;
  const r = await fetch(key, { cache: 'no-cache' }); if (!r.ok) return r;
  e.waitUntil(keep(key, hash, r.clone()));
  return typed(r.body, r.headers.get('content-type')); // without the address it came from, which has the hash in it
}

async function open(e) {
  data = newestData();
  try {
    const r = await fetch(e.request.url, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status);
    app = keepPage(r.clone()); e.waitUntil(app.then(() => tidy())); return r;
  } catch {
    const kept = await (await store()).match(HOME); if (!kept) return fetch(e.request); // no net: the page as it was last
    app = undefined; return kept;
  }
}

// Throws away what neither list names any longer, unless another page is open that may still want it. Old scripts stay until the page has made the new ones from them (page.js), which it says.
async function tidy(made = false) {
  if ((await self.clients.matchAll({ includeUncontrolled: true })).length > 1) return;
  const s = await store(), lists = new Map([[DATA, await listFor(DATA)], [HOME, await listFor(HOME)]]);
  for (const { url } of await s.keys()) {
    const base = baseOf(url), list = lists.get(base); if (!list || !url.includes('?v=') || !Object.keys(list).length) continue;
    const path = pathIn(base, url); if (!made && base === HOME && /^(assets\/.*\.js|pieces\.json)$/.test(path)) continue;
    if (url !== new URL(keyOf(base, path, list[path])).href) await s.delete(url);
  }
}

// What a page fetched before this was there to keep it, which the browser still has at hand.
async function fill(urls) {
  const s = await store();
  for (const url of urls) {
    const base = baseOf(url); if (!base) continue;
    const path = pathIn(base, url), hash = (await listFor(base))[path], key = keyOf(base, path, hash); if (!hash || await s.match(key)) continue;
    const r = await fetch(url, { cache: 'force-cache' }).catch(() => null); if (r?.ok) await keep(key, hash, r);
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => { app = newestApp(); data = newestData(); e.waitUntil(self.clients.claim()); });
self.addEventListener('message', (e) => e.waitUntil(e.data.made ? tidy(true) : fill(e.data.fill)));
self.addEventListener('fetch', (e) => {
  const { request } = e, base = baseOf(request.url); if (request.method !== 'GET' || !base || request.headers.has('range') || request.url.includes('?v=')) return;
  if (request.url === LIST) return e.respondWith(listFor(DATA).then((list) => (Object.keys(list).length ? typed(JSON.stringify(list), 'application/json') : fetch(request))));
  if (request.mode !== 'navigate') e.respondWith(give(e, base));
  else if (base === HOME && ['', 'index.html'].includes(pathIn(base, request.url))) e.respondWith(open(e));
});
