// One square of the islands, in full: everything the browser's code builds there, at its finest level, as triangles sorted by material.
import { tells } from './stuff.mjs';
import { addBuilding, unpack } from '../../src/scenery/buildings.js';
import { addNearLandmarks } from '../../src/scenery/landmarks.js';
import { Mesh } from '../../src/scenery/mesh.js';
import { FINE, Squares } from '../../src/scenery/squares.js';
import { addHeart } from '../../src/scenery/stoneshape.js';
import { setGarden } from '../../src/scenery/season.js';
import { buoy } from '../../src/scenery/made/seamarks.js';
import { LAYER } from '../../src/scenery/textures.js';
import { LAYERS, NAMES, agesOn, hash1, levelOf, openings, shade, woodOf } from './look.mjs';
import { PANES, hueOf, plainUv } from './pictures.mjs';

// A Mesh that also keeps what each point was said to be made of (stuff.mjs), which the browser has no use for.
export class Told extends Mesh {
  constructor() { super(0); this.stuff = []; }
  say(look) { const s = look?.stuff ?? this.made ?? null; for (let i = this.stuff.length, n = this.vertices; i < n; i++) this.stuff.push(s); }
  poly(p, look) { super.poly(p, look); this.say(look); }
  blade(p, n, look, ...more) { super.blade(p, n, look, ...more); this.say(look.stuff ? look : { stuff: 'foliage' }); }
  patch(...a) { super.patch(...a); this.say(null); }
  lathe(a) { super.lathe(a); this.say(a); }
  // The coat of a garden's bush, as big and as green as the one leaves.js hangs on it (plants.js, `beds`), but every leaf a leaf.
  leaves(x, y, z, size) {
    const R = size * 0.78, H = size * 0.86, v = 0.8 + 0.5 * hash1(x), tint = (hash1(z) < 0.3 ? [0.095, 0.125, 0.05] : [0.05, 0.085, 0.032]).map((c, i) => (c * v * 255) / levelOf(LAYER.render)[i]), many = Math.round(3600 * size * size);
    for (let i = 0; i < many; i++) {
      const r = (k) => hash1(i * 1.37 + k * 17.1 + x), u = 1 - ((i + 0.5) / many) * 1.02, a = i * 2.39996, e = Math.sqrt(Math.max(0, 1 - u * u)), d = [Math.cos(a) * e, u, Math.sin(a) * e], deep = 1 - 0.34 * r(1) ** 1.5, lump = (0.9 + 0.1 * Math.sin(a * 5 + x) * Math.cos(u * 7 + z)) * deep;
      const foot = [x + d[0] * R * lump, y - 0.1 + Math.max(0, d[1]) * H * lump, z + d[2] * R * lump], out = unit([d[0] * 0.5 + 2 * (r(2) - 0.5), d[1] * 0.4 + 0.3 + 1.2 * (r(3) - 0.5), d[2] * 0.5 + 2 * (r(4) - 0.5)]), side = unit(cross(out, [r(5) - 0.5, r(6) - 0.5, r(7) - 0.5])), l = 0.05 + 0.035 * r(8), w = l * 0.24, k = (0.75 + 0.5 * r(9)) * (1.15 - 0.3 * (1 - deep) / 0.34);
      const at = (f, s) => foot.map((c, j) => c + out[j] * l * f + side[j] * w * s); this.blade([at(0, 0), at(0.45, 1), at(1, 0), at(0.45, -1)], unit([d[0], d[1] + 0.35, d[2]]), { layer: LAYER.render, color: tint.map((c) => c * k) });
    }
  }
}

const stands = (r, year) => !((r[1] && year < r[1]) || (r[2] && year >= r[2]));
const keyOf = (x, z, side) => `${Math.floor(x / side)},${Math.floor(z / side)}`;
const PARTS = ['position', 'normal', 'color', 'uv', 'face', 'kind'];

// The same things as `build` in squares.js puts in a square (test/export.test.js holds the two together), unpacked and with what they are made of.
export function gather(squares, { kind, key, side, year, season = '' }) {
  setGarden(season); const m = new Told(); m.bare = true;
  if (kind === 'field') { for (const w of squares.fields.get(key) ?? []) addHeart(m, w); m.say(null); return m; } // what is behind their stones, which are stones.mjs's
  if (kind === 'buoy') { buoy(key)(m, FINE); return m; } // key: one of BUOYS; about 0, 0, its water line at 0
  const special = squares.special(side, year, season).get(key);
  if (special) { for (const k of PARTS) for (const v of special[k]) m[k].push(v); for (const i of special.index) m.index.push(i); m.say(null); }
  addNearLandmarks(m, year, FINE, (x, z) => keyOf(x, z, side) === key);
  for (const r of squares.rows[side].get(key) ?? []) if (stands(r, year)) addBuilding(m, unpack(r), FINE, year);
  return m;
}
export const reader = (read) => new Squares({ buildings: read('buildings'), quays: read('quays'), walls: read('walls') });

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = ([x, y, z]) => { const l = Math.sqrt(x * x + y * y + z * z) || 1; return [x / l, y / l, z / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], half = (a, b) => (a.length === 2 ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);

const LONGEST = 0.6, LEAST = 0.03, SMALL = 0.3; // m: an edge longer than the first is halved where stone ages, so that its stains have corners to hang on; none shorter than the second ever is; and a face no further across than the third is one stone, and not cut so finely
const STEP = 0.035, HUE = 0.06, APART = 0.07; // how far apart two colours of one surface may be in brightness, and in red or blue against green, before they are two materials, and two ends of one piece: as shares

// Numbers on end, growing: a town's are too many for plain arrays.
class Row {
  constructor(Type) { this.a = new Type(96); this.length = 0; }
  push(...v) { if (this.length + v.length > this.a.length) { const b = new this.a.constructor(this.a.length * 2); b.set(this.a); this.a = b; } for (const n of v) this.a[this.length++] = n; }
  done() { return this.a.slice(0, this.length); }
}
// Triangles of one material, growing.
class Part {
  constructor(material, tangents) { Object.assign(this, { material, position: new Row(Float32Array), normal: new Row(Float32Array), tangent: tangents ? new Row(Float32Array) : null, uv: new Row(Float32Array), index: new Row(Uint32Array), seen: new Map() }); }
  point(key, p, n, uv, t) {
    const old = key !== null && this.seen.get(key); if (old !== false && old !== undefined) return old;
    const at = this.position.length / 3; this.position.push(...p); this.normal.push(...n); this.uv.push(uv[0], uv[1]); if (this.tangent) this.tangent.push(...t); if (key !== null) this.seen.set(key, at); return at;
  }
  done() { return { material: this.material, position: this.position.done(), normal: this.normal.done(), ...(this.tangent && { tangent: this.tangent.done() }), uv: this.uv.done(), index: this.index.done(), broad: this.broad ?? 0 }; }
}

// at: what places are counted from. white, sizes: each picture's own (pictures.mjs, scans.json). Returns { parts, materials: [{ name, surface, tint?, rough? }] }
export function sortOut(m, { at, white, sizes, longest = LONGEST }) {
  const parts = new Map(), P = m.position, N = m.normal, C = Array.from(Uint8Array.from(m.color)), U = m.uv, K = Uint8Array.from(m.kind), F = m.face; // bytes, as the browser has them
  let made = 0, halves = new Map(), corner = new Map();
  const part = (id, make) => { let p = parts.get(id); if (!p) parts.set(id, p = new Part(make(), id.startsWith('scan'))); return p; };
  const tinted = new Map(), sorts = new Map(), keep = (quick, id, make) => { const p = part(id, make); tinted.set(quick, p); return p; }; // by number, as this is asked of every triangle
  const vec = (a, i, n) => (n === 2 ? [a[i * 2], a[i * 2 + 1]] : [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]), place = (i) => [P[i * 3] - at[0], P[i * 3 + 1] - at[1], P[i * 3 + 2] - at[2]];
  const plain = (name, rough, corners, keys) => { // corners: [place, normal, colour]
    const p = part(`plain ${name} ${rough}`, () => ({ name: `${name}.r${String(Math.round(rough * 100)).padStart(2, '0')}`, surface: name, picture: 'plain', rough })), mean = [0, 1, 2].map((k) => (corners[0][2][k] + corners[1][2][k] + corners[2][2][k]) / 3), hue = hueOf(mean);
    corners.forEach(([q, n, c], i) => p.index.push(p.point(keys ? keys[i] * 4096 + hue[0] * 64 + hue[1] : null, q, n, plainUv(c, hue))));
  };
  const pane = (q, n, uvs, seed) => { // uvs: across and up the pane, 0 to 1
    const p = part('window glass', () => ({ name: 'window glass', surface: 'window glass', picture: 'window', rough: 0.03 })), c = seed % PANES, lean = [hash1(seed + 1.3) - 0.5, hash1(seed + 2.9) - 0.5, hash1(seed + 4.7) - 0.5].map((v) => v * 0.02), k = unit(n.map((v, i) => v + lean[i]));
    const ids = q.map((v, i) => p.point(null, v, k, [((c % 8) + 0.01 + 0.98 * Math.min(1, Math.max(0, uvs[i][0]))) / 8, (Math.floor(c / 8) + 0.01 + 0.98 * Math.min(1, Math.max(0, uvs[i][1]))) / (PANES / 8)]));
    for (let i = 2; i < ids.length; i++) p.index.push(ids[0], ids[i - 1], ids[i]);
  };

  // One triangle of a surface with a picture; its colour is worked out at every corner, and it is cut until each piece has nearly one.
  const surface = (layer, kind, stuff, corners, n0, small) => {
    const name = stuff ?? NAMES[LAYERS[layer]], sort = `${layer} ${name}`, kindOf = sorts.get(sort) ?? (sorts.set(sort, sorts.size), sorts.size - 1), size = sizes[LAYERS[layer]] ?? [4, 4], ages = agesOn(kind), [a, b, c] = corners, e1 = sub(b.p, a.p), e2 = sub(c.p, a.p), du1 = b.t[0] - a.t[0], dv1 = b.t[1] - a.t[1], du2 = c.t[0] - a.t[0], dv2 = c.t[1] - a.t[1], det = du1 * dv2 - du2 * dv1;
    const T = Math.abs(det) > 1e-12 ? e1.map((v, i) => (v * dv2 - e2[i] * dv1) / det) : Math.abs(n0[1]) > 0.9 ? [1, 0, 0] : cross([0, 1, 0], n0), B = Math.abs(det) > 1e-12 ? e1.map((v, i) => (e2[i] * du1 - v * du2) / det) : cross(n0, T);
    const tangent = (n) => { const d = dot(T, n), t = unit(T.map((v, i) => v - n[i] * d)); return [...t, dot(cross(n, t), B) > 0 ? -1 : 1]; }; // a glTF picture runs down as v grows, and its normals up
    const own = (q) => { q.own ??= shade(q.c, kind, q.t[0], q.t[1], q.n[1]); return q.own; };
    const between = (p, q) => { const k = Math.min(p.id, q.id) * 2 ** 26 + Math.max(p.id, q.id); let r = halves.get(k); if (!r) halves.set(k, r = { id: ++made, p: half(p.p, q.p), n: unit(half(p.n, q.n)), c: half(p.c, q.c), t: half(p.t, q.t) }); return r; };
    const far = (p, q) => { const x = own(p), y = own(q), s = Math.max(0.02, (x[0] + x[1] + x[2] + y[0] + y[1] + y[2]) / 6); return Math.max(Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1]), Math.abs(x[2] - y[2])) / s; };
    const long = (p, q) => { const l = Math.hypot(p.p[0] - q.p[0], p.p[1] - q.p[1], p.p[2] - q.p[2]); return l > LEAST && ((ages && l > longest) || far(p, q) > (small ? 0.3 : APART)); }; // by its two ends alone, so that both its triangles cut it or neither does
    const lay = (x, y, z) => {
      const k = white[LAYERS[layer]], mean = [0, 1, 2].map((i) => Math.min(1, Math.max(0.0015, ((own(x)[i] + own(y)[i] + own(z)[i]) / 3) * k)));
      const tiny = small ? [3, 2] : [1, 1]; // one stone's own shade need not be so exact
      const L = tiny[0] * Math.round(Math.log(mean[1]) / STEP / tiny[0]), r = tiny[1] * Math.round(Math.log(mean[0] / mean[1]) / HUE / tiny[1]), v = tiny[1] * Math.round(Math.log(mean[2] / mean[1]) / HUE / tiny[1]), quick = (((kindOf * 1024 + L + 512) * 256 + r + 128) * 256) + v + 128;
      const p = tinted.get(quick) ?? keep(quick, `scan ${layer} ${name} ${L} ${r} ${v}`, () => { const g = Math.exp(L * STEP); return { name: `${name}.${stuff ? `${LAYERS[layer]}.` : ''}${[L, r, v].map((w) => (w < 0 ? `m${-w}` : w)).join('_')}`, surface: name, picture: LAYERS[layer], tint: [g * Math.exp(r * HUE), g, g * Math.exp(v * HUE)].map((w) => +Math.min(1, w).toFixed(4)) }; });
      if (!small) p.broad = (p.broad ?? 0) + 1;
      for (const q of [x, y, z]) { const old = p.seen.get(q.id); p.index.push(old ?? p.point(q.id, q.p, q.n, [q.t[0] / size[0], q.t[1] / size[1]], tangent(q.n))); }
    };
    const go = (x, y, z, deep) => {
      const s = deep > 9 ? 0 : (long(x, y) ? 1 : 0) | (long(y, z) ? 2 : 0) | (long(z, x) ? 4 : 0); if (!s) { lay(x, y, z); return; }
      const A = s & 1 && between(x, y), D = s & 2 && between(y, z), E = s & 4 && between(z, x); deep++;
      if (s === 7) { go(x, A, E, deep); go(A, y, D, deep); go(E, D, z, deep); go(A, D, E, deep); }
      else if (s === 1) { go(x, A, z, deep); go(A, y, z, deep); } else if (s === 2) { go(x, y, D, deep); go(x, D, z, deep); } else if (s === 4) { go(x, y, E, deep); go(E, y, z, deep); }
      else if (s === 3) { go(A, y, D, deep); go(x, A, D, deep); go(x, D, z, deep); } else if (s === 6) { go(D, z, E, deep); go(x, y, D, deep); go(x, D, E, deep); } else { go(x, A, E, deep); go(A, y, z, deep); go(A, z, E, deep); }
    };
    go(a, b, c, 0);
  };

  // Windows and doors that the shader draws by rule on walls no photograph shows, stood a little out from the wall.
  const inside = (pts, x, y) => { let odd = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd; } return odd; };
  const drawn = (ring, type, seed, door) => {
    const t = ring.map((i) => vec(U, i, 2)), q = ring.map(place), n = vec(N, ring[0], 3); let k = 2, det = 0;
    for (; k < ring.length; k++) { det = (t[1][0] - t[0][0]) * (t[k][1] - t[0][1]) - (t[k][0] - t[0][0]) * (t[1][1] - t[0][1]); if (Math.abs(det) > 1e-6) break; } if (Math.abs(det) <= 1e-6) return;
    const e = sub(q[1], q[0]), f = sub(q[k], q[0]), X = e.map((v, i) => (v * (t[k][1] - t[0][1]) - f[i] * (t[1][1] - t[0][1])) / det), Y = e.map((v, i) => (f[i] * (t[1][0] - t[0][0]) - v * (t[k][0] - t[0][0])) / det), at3 = (x, y, o) => q[0].map((v, i) => v + X[i] * (x - t[0][0]) + Y[i] * (y - t[0][1]) + n[i] * o), turned = dot(cross(X, Y), n) < 0;
    const quad = (x0, x1, y0, y1, o) => { const r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; if (turned) r.reverse(); return r.map(([x, y]) => at3(x, y, o)); };
    const face = (pts, normal, colour, name, rough) => { for (let i = 2; i < pts.length; i++) plain(name, rough, [pts[0], pts[i - 1], pts[i]].map((v) => [v, normal, colour])); };
    const bar = (x0, x1, y0, y1, o, colour, name) => { // a flat piece with edges
      face(quad(x0, x1, y0, y1, o), n, colour, name, 0.45);
      for (const [[a, b], [c, d], out] of [[[x0, y0], [x1, y0], Y.map((v) => -v)], [[x0, y1], [x1, y1], Y], [[x0, y0], [x0, y1], X.map((v) => -v)], [[x1, y0], [x1, y1], X]]) { const r = [at3(a, b, 0), at3(c, d, 0), at3(c, d, o), at3(a, b, o)]; face(dot(cross(sub(r[1], r[0]), sub(r[2], r[0])), out) < 0 ? r.reverse() : r, unit(out), colour, name, 0.45); }
    };
    for (const g of openings(vec(F, ring[0], 2), type, seed, door)) {
      if (!inside(t, g.x, g.y)) continue; const WHITE = [0.82, 0.82, 0.82], [x0, x1, y0, y1] = [g.x - g.w, g.x + g.w, Math.max(0.01, g.y - g.h), g.y + g.h], w = g.frame;
      if (g.what === 'door') { if (w) { bar(x0, x0 + w, y0, y1, 0.03, WHITE, 'painted wood'); bar(x1 - w, x1, y0, y1, 0.03, WHITE, 'painted wood'); bar(x0 + w, x1 - w, y1 - w, y1, 0.03, WHITE, 'painted wood'); } bar(x0 + w, x1 - w, y0, y1 - w, 0.015, woodOf(seed), 'painted wood'); continue; }
      const n0 = Math.abs(Math.round(seed * 7 + g.x * 13 + g.y * 31)); pane(quad(x0 + w, x1 - w, y0 + w, y1 - w, 0.01), n, turned ? [[0, 1], [1, 1], [1, 0], [0, 0]] : [[0, 0], [1, 0], [1, 1], [0, 1]], n0);
      bar(x0, x0 + w, y0, y1, 0.03, WHITE, 'window frame'); bar(x1 - w, x1, y0, y1, 0.03, WHITE, 'window frame'); bar(x0 + w, x1 - w, y0, y0 + w, 0.03, WHITE, 'window frame'); bar(x0 + w, x1 - w, y1 - w, y1, 0.03, WHITE, 'window frame');
      for (let i = 1; i < g.across; i++) { const x = x0 + w + ((x1 - x0 - 2 * w) * i) / g.across; bar(x - 0.018, x + 0.018, y0 + w, y1 - w, 0.024, WHITE, 'window frame'); }
      for (let i = 1; i < g.rows; i++) { const y = y0 + w + ((y1 - y0 - 2 * w) * i) / g.rows; bar(x0 + w, x1 - w, y - 0.018, y + 0.018, 0.022, WHITE, 'window frame'); }
    }
  };

  let before = '', first = -1, small = false; const I = m.index;
  for (let i = 0; i < I.length; i += 3) {
    const ids = [I[i], I[i + 1], I[i + 2]], [a] = ids, layer = K[a * 4], open = K[a * 4 + 1], seed = K[a * 4 + 2], door = K[a * 4 + 3], stuff = tells(LAYERS[layer]) ? m.stuff[a] : null, q = ids.map(place), g = cross(sub(q[1], q[0]), sub(q[2], q[0])), area = Math.hypot(...g);
    if (open > 0 && open < 6 && layer !== LAYER.glasshouse && ids[1] === a + 1) { const ring = [a]; let j = i; while (j < I.length && I[j] === a) { if (j === i) ring.push(I[j + 1]); ring.push(I[j + 2]); j += 3; } drawn(ring, open, seed, door); }
    if (area < 1e-10) continue;
    const leaf = (open === 11 || stuff === 'foliage') && layer === LAYER.render, flat = unit(g);
    if (leaf || open === 11) { const key = ids.slice().sort((x, y) => x - y).join(); if (key === before) continue; before = key; } // a leaf is made twice, once for each side; here its material has both
    const c = ids.map((v) => vec(C, v, 3).map((w) => w / 255)), t = ids.map((v) => vec(U, v, 2)), n = ids.map((v) => vec(N, v, 3));
    if (open === 7) { const f = vec(F, a, 2), low = Math.min(0, ...t.map((v) => v[0])); pane(q, flat, t.map(([x, y]) => [f[0] ? (x - low) / f[0] : 0.5, f[1] ? y / f[1] : 0.5]), seed + Math.round(f[0] * 20)); continue; }
    const kind = { layer, open: leaf ? 11 : open, seed };
    if (leaf || open === 8 || open === 9 || open === 10) {
      const name = stuff ?? (leaf ? 'foliage' : open === 8 ? 'paint' : 'cloth'), rough = leaf ? 0.6 : open === 8 ? Math.max(0.05, Math.round((door / 255) * 20) / 20) : 0.9, l = open === 8 ? 1 : 1;
      plain(name, rough, q.map((v, k) => [v, leaf || open > 8 ? flat : n[k], shade(c[k], kind, t[k][0], t[k][1], n[k][1]).map((w) => w * l)]), ids); continue;
    }
    if (a !== first) { first = a; halves = new Map(); corner = new Map(); small = true; for (let j = i; j < I.length && I[j] === a && small; j += 3) for (const k of [1, 2]) if (Math.hypot(P[a * 3] - P[I[j + k] * 3], P[a * 3 + 1] - P[I[j + k] * 3 + 1], P[a * 3 + 2] - P[I[j + k] * 3 + 2]) > SMALL) small = false; } // the pieces of one flat face share their corners
    surface(layer, kind, stuff, ids.map((v, k) => { let r = corner.get(v); if (!r) corner.set(v, r = { id: ++made, p: q[k], n: n[k], c: c[k], t: t[k] }); return r; }), flat, small);
  }
  return [...parts.values()].map((p) => p.done());
}

// Parts of a few triangles in a tint of their own are given the nearest tint that more has: a garden wall can hold hundreds of them, and every material costs whoever draws it.
// few: triangles; near: how far the tint may be off, as a share of it, and for the fewest of all. Where any are of a broad face (`broad`), on which a step in colour shows, hardly at all.
export function fewer(parts, { few = 400, near = 0.16, rare = 24, off = 0.4, smooth = 0.05 } = {}) {
  const kinds = new Map(), out = []; for (const p of parts) { if (!p.material.tint) { out.push(p); continue; } const k = `${p.material.surface} ${p.material.picture}`; if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(p); }
  for (const list of kinds.values()) {
    const kept = []; list.sort((a, b) => b.index.length - a.index.length || (a.material.name < b.material.name ? -1 : 1));
    for (const p of list) {
      const n = p.index.length / 3; let best = null, d = p.broad ? smooth : n < rare ? off : near;
      if (n < few) for (const q of kept) { const e = Math.max(...p.material.tint.map((v, i) => Math.abs(Math.log(v / q.part.material.tint[i])))); if (e < d) { d = e; best = q; } }
      if (best) best.more.push(p); else kept.push({ part: p, more: [] });
    }
    for (const { part, more } of kept) out.push(joined([part, ...more]));
  }
  return out;
}
// Parts as one, of the first one's material.
export function joined(list) {
  if (list.length === 1) return list[0]; if (list[0].bytes) return { material: list[0].material, bytes: list.reduce((s, p) => s + p.bytes, 0), index: { length: list.reduce((s, p) => s + p.index.length, 0) }, broad: list.reduce((s, p) => s + p.broad, 0) }; // only measured
  const index = new Uint32Array(list.reduce((s, p) => s + p.index.length, 0)), all = (k) => { const a = new Float32Array(list.reduce((s, p) => s + p[k].length, 0)); let o = 0; for (const p of list) { a.set(p[k], o); o += p[k].length; } return a; };
  let o = 0, v = 0; for (const p of list) { for (const i of p.index) index[o++] = i + v; v += p.position.length / 3; }
  return { material: list[0].material, position: all('position'), normal: all('normal'), ...(list[0].tangent && { tangent: all('tangent') }), uv: all('uv'), index, broad: list.reduce((s, p) => s + p.broad, 0) };
}
