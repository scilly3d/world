// The game was at andymantell.github.io/exercise-machine-games before, and a browser keeps what a page saves apart for each site. The old address sends people on with what it had
// saved (riders, own sessions, the last race, the sound) after #carried=, which never leaves the browser. A page imports this before anything that reads what is saved.
// It is taken once. What is here already stays, and riders and own sessions that are not here are added to it. Anyone can write such a link, so only plain values are let in.
const DONE = 'scilly.carried', PLAIN = /^[\w:.@ -]{0,40}$/;
const plain = (v) => typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && PLAIN.test(v));
const only = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => PLAIN.test(k) && plain(v))) : {});
const list = (a) => (Array.isArray(a) ? a.slice(0, 50).filter((x) => x && typeof x === 'object' && PLAIN.test(x.id ?? '') && x.id) : []);
const added = (here, more) => [...here, ...more.filter((x) => !here.some((h) => h.id === x.id))];
const read = (text, or) => { try { return JSON.parse(text) ?? or; } catch { return or; } };

// What each thing saved becomes: here and sent are texts, here null when there is nothing.
const TAKE = {
  'white-water.riders': (here, sent) => {
    const h = read(here, {}), s = read(sent, {}), mine = Array.isArray(h.list) ? h.list : [];
    const all = added(mine, list(s.list).map((r) => ({ ...only(r), name: String(r.name ?? 'Rower').slice(0, 24) })));
    return all.length ? JSON.stringify({ ...h, list: all, last: h.last ?? (plain(s.last) ? s.last : undefined) }) : here;
  },
  'white-water.custom': (here, sent) => {
    const mine = read(here, []), all = added(Array.isArray(mine) ? mine : [], list(read(sent, [])).map((c) => ({ id: c.id, rows: (Array.isArray(c.rows) ? c.rows : []).slice(0, 20).map(only) })));
    return all.length ? JSON.stringify(all) : here;
  },
  'white-water.session': (here, sent) => here ?? JSON.stringify(only(read(sent, {}))),
  'scilly-gigs.race': (here, sent) => here ?? JSON.stringify(only(read(sent, {}))),
  'scilly.sound': (here, sent) => here ?? (sent === 'off' ? 'off' : 'on'),
};

// hash: the address's own. Gives it back without what was carried.
export function takeIn(hash, storage) {
  const sent = /[#&]carried=([^&]*)/.exec(hash); if (!sent) return hash;
  try {
    if (!storage.getItem(DONE)) {
      const all = read(decodeURIComponent(sent[1]), {});
      for (const [key, take] of Object.entries(TAKE)) if (typeof all[key] === 'string') { const v = take(storage.getItem(key), all[key]); if (v != null) storage.setItem(key, v); }
      storage.setItem(DONE, '1');
    }
  } catch { /* private mode, or a cut-off link: start afresh */ }
  const rest = hash.replace(/([#&])carried=[^&]*&?/, '$1').replace(/[#&]$/, '');
  return rest;
}

if (globalThis.location?.hash) { const h = takeIn(location.hash, globalThis.localStorage); if (h !== location.hash) history.replaceState(history.state, '', location.pathname + location.search + h); }
