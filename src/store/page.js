// Fetches the islands' files for a published page, so that a slow or broken connection costs time and not the visit. vite.js puts it at the top of the page, before
// anything is asked for; GIVEN is filled in there (build.js). See "Kept between visits" in docs/conventions.md.
//
// fetch() of a file on either list (sw.js) comes here: from the device if it is kept, or else from the net, a few at a time, so that files arrive whole one after another
// and each is kept at once. A download that breaks off goes on from where it stopped. The worker never carries these: a browser stops a worker after some minutes, or
// after half a minute in some, and everything it was carrying goes with it.
(() => {
  const GIVEN = {}; // heavy: the big scripts, { weighs: bytes } what a first visit fetches
  const STORE = 'scilly-files-1', HOME = new URL('./', location.href.split(/[?#]/)[0]).href, DATA = new URL('/data/', HOME).href, LIST = `${DATA}files.json`;
  const FEW = 6, MANY = 24, FAST = 1e6; // downloads at a time, and from how many bytes a second there may be many
  const QUIET = 8000, STALLED = 30000, GIVE_UP = 180000, TRIES = 12; // ms with nothing arriving until the page says so, until all is asked for again, and until it gives up; and how often one file is asked for that brings nothing
  const net = window.fetch.bind(window), sw = navigator.serviceWorker, now = () => performance.now(), wait = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  const had = {}; // what has come, by address, in bytes as sent: { got, of, kept: it was on the device }
  const live = new Set(), queue = [], coming = new Map(), flow = []; let running = 0, small = 0, last = now(), any = false, lost = null;
  const store = () => caches.open(STORE);
  const typed = (body, type, weighs) => new Response(body, { headers: { 'content-type': type ?? 'application/octet-stream', 'x-weighs': weighs } });
  const hashOf = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
  const gone = (why) => Object.assign(new Error('The internet connection was lost', { cause: why }), { name: 'ConnectionLost' });

  const arrived = (n) => { last = now(); any = true; flow.push([last, n]); while (flow[0][0] < last - 10000) flow.shift(); };
  const speed = () => { const t = now(), recent = flow.filter(([at]) => at > t - 10000); return recent.length ? (recent.reduce((s, [, n]) => s + n, 0) / Math.max(200, t - recent[0][0])) * 1000 : 0; };

  // One file, however often it takes. Resolves to { bytes, type, weighs, pieced }, or to { response } where the site will not give it.
  async function download(url, whole = false) {
    let parts = [], got = 0, tries = 0, breaks = 0, unpacked = 0, type = null, pieced = false; const count = (had[url] ??= { got: 0, of: 0 });
    for (;;) {
      const it = { at: now(), stop: new AbortController() }, before = got; live.add(it); let why;
      try {
        const r = await net(url, { signal: it.stop.signal, ...(got ? { headers: { Range: `bytes=${got}-` }, cache: 'no-store' } : { cache: whole ? 'no-store' : 'no-cache' }) });
        const broken = r.status === 408 || r.status === 429 || r.status >= 500; if (broken) { if (tries + 1 >= TRIES) return { response: r }; throw new Error(`${r.status}`); }
        if (got && !(r.status === 206 && !r.headers.get('content-encoding') && r.headers.get('content-range')?.startsWith(`bytes ${got}-`))) { parts = []; got = 0; if (r.status !== 200) { it.stop.abort(); whole = true; throw new Error('not the rest of it'); } }
        if (!r.ok) return { response: r };
        // What is sent packed arrives unpacked, and how big that will be is not said: a guess, put right at the end.
        const long = +r.headers.get('content-length') || 0, packed = r.headers.get('content-encoding'), as = packed ? (/script|json/.test(r.headers.get('content-type')) ? 2.8 : 1.4) : 1;
        if (r.status === 200) { type = r.headers.get('content-type'); count.of = long; unpacked = as * long; pieced = false; } else pieced = true;
        const from = r.body.getReader();
        for (;;) {
          const { done, value } = await from.read(); if (done) break;
          parts.push(value); got += value.byteLength; it.at = now(); arrived(value.byteLength / as); count.got = Math.min(got / (pieced ? 1 : as), count.of * 0.98 || Infinity);
        }
        const bytes = new Uint8Array(got); let at = 0; for (const p of parts) { bytes.set(p, at); at += p.byteLength; }
        count.got = count.of ||= got; return { bytes, type, weighs: count.of, pieced };
      } catch (e) { why = e; } finally { live.delete(it); }
      tries = got > before ? 1 : tries + 1; breaks++;
      if (breaks === 1 && unpacked - got > count.of) { parts = []; got = 0; } // the rest would come unpacked, and be more than the whole of it packed. Only once, or a line that often breaks would never get to the end
      if (tries >= TRIES || now() - last > GIVE_UP || (!navigator.onLine && !any)) throw gone(why);
      await wait(Math.min(15000, 500 * 2 ** (tries - 1)));
    }
  }
  setInterval(() => { const t = now(); if (live.size && t - last > STALLED) for (const it of live) if (t - it.at > STALLED) it.stop.abort(); }, 2000);

  const next = () => { while (queue.length && running < (small || speed() > FAST ? MANY : FEW)) { if (!running) last = now(); running++; queue.shift()(); } };
  const inTurn = (job) => new Promise((ok, no) => { queue.push(() => job().then(ok, no).finally(() => { running--; next(); })); next(); });

  const lists = { [HOME]: Promise.resolve(JSON.parse(document.getElementById('files').textContent)) };
  lists[DATA] = inTurn(() => download(LIST)).then(({ bytes }) => (bytes ? JSON.parse(new TextDecoder().decode(bytes)) : {})).catch(() => ({}));
  const pathIn = (base, url) => decodeURIComponent(url.slice(base.length).split(/[?#]/)[0]);

  async function keep(key, hash, { bytes, type, weighs }) {
    try {
      const { usage = 0, quota = Infinity } = await navigator.storage?.estimate?.() ?? {}; if (usage + bytes.byteLength > quota / 2) return; // leave room for rows and settings
      await (await store()).put(key, typed(bytes, type, weighs));
    } catch (e) { console.warn('not kept:', key, e); }
  }
  // A big script from the pieces of those on the device, this page's last ones and the other page's, and from the net only the pieces that are new. null where that is no use.
  async function fromPieces(path, key) {
    const s = await store(), names = (await s.keys()).map((k) => k.url), lists = {}, have = new Map(), { pieces, weighs } = (await (await (await file(`${HOME}pieces.json`)).response()).json())[path];
    for (const url of names) { const [at, v] = url.split('pieces.json?v='); if (v) lists[url] = [at, await (await s.match(url)).json()]; }
    for (const [at, list] of Object.values(lists)) for (const [f, { pieces: its }] of Object.entries(list)) {
      const from = names.find((n) => n.startsWith(`${at}${f}?v=`)); let start = 0; if (from) for (const [name, long] of its) { if (!have.has(name)) have.set(name, { from, start, long }); start += long; }
    }
    const long = (list) => list.reduce((n, p) => n + p[1], 0), fresh = [...new Map(pieces.filter(([n]) => !have.has(n))).entries()]; if (long(fresh) > long(pieces) / 2) return null;
    const rest = had[key] = { got: 0, of: weighs, kept: true }, sources = {}, got = {}; let sent = 0;
    small++; // some 10 kB each, so what they wait for is the answer, not the line: many at a time
    await Promise.all(fresh.map(async ([n]) => { const it = await inTurn(() => download(`${HOME}pieces/${n}.txt?v=${n}`)); if (!it.bytes) throw new Error(`no piece ${n}`); got[n] = it.bytes; sent += it.weighs; })).finally(() => { small--; });
    const bytes = new Uint8Array(long(pieces)); let at = 0;
    for (const [n, size] of pieces) {
      let b = got[n]; if (!b) { const { from, start } = have.get(n); b = (sources[from] ??= new Uint8Array(await (await s.match(from)).arrayBuffer())).subarray(start, start + size); }
      bytes.set(b, at); at += size;
    }
    rest.got = rest.of = Math.max(0, weighs - sent); return { bytes, type: 'text/javascript; charset=utf-8', weighs, pieced: true };
  }

  // Resolves to { response(), kept }, kept being done once it is on the device; or to null for a file on no list.
  async function file(url) {
    const base = [DATA, HOME].find((b) => url.startsWith(b)), path = pathIn(base, url), hash = (await lists[base])[path]; if (!hash) return null;
    const key = `${base}${path}?v=${hash}`;
    if (!coming.has(key)) {
      const job = (async () => {
        const hit = await store().then((s) => s.match(key)).catch(() => null);
        if (hit) { const w = +hit.headers.get('x-weighs') || 0; had[key] = { got: w, of: w, kept: true }; return { response: () => hit.clone() }; }
        let it = GIVEN.heavy?.includes(path) && base === HOME ? await fromPieces(path, key).catch((e) => { console.warn('not from pieces:', path, e); return null; }) : null;
        if (it && crypto.subtle && await hashOf(it.bytes) !== hash) it = null;
        if (!it) { delete had[key]; it = await inTurn(() => download(key)); } if (it.response) return { response: () => it.response.clone() };
        let right = !crypto.subtle || await hashOf(it.bytes) === hash;
        if (!right && it.pieced) { it = await inTurn(() => download(key, true)); if (it.response) return { response: () => it.response.clone() }; right = await hashOf(it.bytes) === hash; } // the pieces were of two versions
        return { response: () => typed(it.bytes, it.type, it.weighs), kept: right ? keep(key, hash, it) : null }; // not right: published a moment ago, and the net still gives the old one
      })();
      coming.set(key, job); job.then((f) => f.kept, () => {}).finally(() => coming.delete(key));
    }
    return coming.get(key);
  }

  window.fetch = (input, init) => {
    const ask = input instanceof Request ? input : null, url = new URL(ask ? ask.url : input, document.baseURI).href, signal = init?.signal ?? ask?.signal;
    const ours = (init?.method ?? ask?.method ?? 'GET') === 'GET' && (url.startsWith(DATA) || url.startsWith(HOME)) && !url.includes('?v=') && url !== LIST && !new Headers(init?.headers ?? ask?.headers).has('range');
    if (!ours) return net(input, init);
    const given = file(url).then((f) => (f ? f.response() : net(input, init)));
    return signal ? Promise.race([given, new Promise((_, no) => { const stop = () => no(signal.reason); if (signal.aborted) stop(); else signal.addEventListener('abort', stop, { once: true }); })]) : given;
  };

  // Waits for the worker to be in charge, 3 s at most and once a page: where there can be none (a browser that refuses it, a page loaded afresh with shift) each script and scan waited the 3 s over again.
  let charge = null;
  async function inCharge() {
    const none = Promise.resolve(window.__worker).then((it) => !it || it.active?.state === 'activated', () => true); let never = false; none.then((n) => { never = n; });
    for (let i = 0; sw && !sw.controller && !never && i < 30; i++) await wait(100);
  }

  // Has files on the device before something else asks for them that does not come through here: a script, or a worker. The worker that gives them must be in charge by then.
  async function warm(urls) {
    await Promise.all(urls.map(async (u) => { await (await file(new URL(u, document.baseURI).href))?.kept; }));
    await (charge ??= inCharge());
  }
  // The big scripts one after another, as the second is mostly made of pieces of the first. Then the old ones may go.
  async function heavy() { for (const f of GIVEN.heavy ?? []) await warm([f]); sw?.controller?.postMessage({ made: true }); }
  // A script that will not come is asked for again.
  async function load(get) { for (let i = 0; ; i++) { try { return await get(); } catch (e) { if (i >= 5 || !/fetch|import|load/i.test(e.message)) throw e; await wait(1000 * 2 ** i); } } }

  // How it is going, under #load-status and #behind (the rowing's menu) where the page has them.
  const SMALL = 2e5; // bytes: less than this to fetch is not worth a word, such as the list of files
  const MB = (n) => (n / 1e6).toFixed(n < 9.95e6 ? 1 : 0);
  // new: what comes from the net. been: the islands were on the device when the page opened, so that only what has changed is still to come, and how much that is shows as it is asked for.
  const WHOLE = 120; // files: a full visit keeps about 160
  let been = null; store().then((s) => s.keys()).then((k) => { been = k.length >= WHOLE; }).catch(() => { been = false; }); // null: not counted yet
  function told() {
    const all = Object.values(had), sum = (k, list) => list.reduce((s, f) => s + f[k], 0), fresh = all.filter((f) => !f.kept), done = sum('got', all), of = Math.max(GIVEN.weighs ?? 0, sum('of', all)), busy = running + queue.length > 0;
    const got = sum('got', fresh), want = been ? sum('of', fresh) : of - (done - got), fast = speed();
    return { done, of, part: of ? Math.min(0.99, done / of) : 0, busy, been, new: { got, of: want }, quiet: busy && now() - last > QUIET, left: fast && (want - got) / fast };
  }
  const time = (s) => (s < 50 ? 'less than a minute' : s < 90 ? 'about a minute' : `about ${Math.round(s / 60)} minutes`);
  // What the words under the bar say. long: it has been going for a while, so the speed is known.
  function words(t, long) {
    if (t.quiet) return 'Nothing is arriving from the internet. Trying again…';
    const left = long && t.busy && t.left > 20 ? `, ${time(t.left)} left` : '';
    if (t.been === null || (t.been && t.done < SMALL)) return '\u00a0'; // not looked yet
    if (t.been) return t.new.of < SMALL ? 'Already on this device, nothing to download' : t.new.got < t.new.of ? `Downloading what has changed: ${MB(t.new.got)} of ${MB(t.new.of)} MB${left}` : 'The rest is already on this device';
    return t.busy || t.part < 0.95 ? `Downloading: ${MB(t.done)} of about ${MB(t.of)} MB${left}` : '\u00a0';
  }
  function bars() {
    const since = now();
    for (const host of document.querySelectorAll('#load-status, #behind')) {
      const bar = Object.assign(document.createElement('div'), { className: 'load-bar' }), fill = bar.appendChild(document.createElement('i')), text = Object.assign(document.createElement('p'), { className: 'load-much' });
      bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Fetching the islands'); host.after(bar, text); let most = 0;
      const draw = () => {
        if (!host.isConnected) { clearInterval(timer); return; }
        const t = told(); most = Math.max(most, t.part); bar.hidden = text.hidden = host.hidden || !!lost; if (bar.hidden) return;
        fill.style.width = `${most * 100}%`; bar.setAttribute('aria-valuenow', Math.round(most * 100));
        text.textContent = words(t, now() - since > 6000);
      };
      const timer = setInterval(draw, 250); draw();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bars); else bars();

  // Says that it could not start, with a button to try again. What has come is kept, so that goes on from there.
  function failed(e) {
    if (lost) return; lost = e; console.error(e); window.__error = e.message;
    const net = e.name === 'ConnectionLost' || e.name === 'AbortError' || /fetch|network/i.test(e.message);
    for (const host of document.querySelectorAll('#load-status, #behind')) {
      host.textContent = net ? 'The internet connection stopped before everything was here. What has come so far is kept.' : `Could not start: ${e.message}`; host.classList.add('failed');
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'load-again', textContent: 'Try again' }); b.addEventListener('click', () => location.reload()); host.after(b);
    }
  }

  window.__kept = { warm, heavy, load, failed, told, words };
})();
