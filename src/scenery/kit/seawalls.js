// Great walls along the sea that have a cross-section rather than one face: stepped concrete, skirts, broad parapets topped with slabs on edge; and what stands along a quay's edge: gate piers, crash barriers, rails of chain.
import { LAYER } from '../textures.js';
import { chance, timber } from '../kit.js';
import { hewn } from '../hewn.js';
import { Frame, lin } from '../parts.js';
import { castStain } from './concrete.js';
import { gloss, of } from './basics.js';

const SEAWORN = [0x7d7466, 0x8a7f6e, 0x6f675b, 0x94897a, 0x857a68, 0x776c5c], SEA_MORTAR = of('concrete', 0x8d8373);
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], times = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Rough stones laid one by one on any flat four-sided piece, upright, leaning or lying: a, b its lower edge from left to right as one looks at it, c, d the upper edge above b and a, all [x, y, z] in the world. rows: how many courses; long: [least, most] of a stone along the course; tones; mortar: null where something is behind already;
// out: how far they stand off; pale, orange, moss: lichen and moss, 0 to 1; gap: of a joint; low: [height, hex], the stones below that are darkened towards hex by the tide; cell: between points of a stone's face; split: how many of them are two low ones; waver: how far the courses wander up and down and the joints off the upright, in courses, for walls of stones as they came. From further off one plain piece in the look `far`.
export function stonesOn(m, [a, b, c, d], { rows = 3, long = [0.4, 1], tones = SEAWORN, mortar = SEA_MORTAR, far = of('coursed', tones[0]), out = 0.03, pale = 0.25, orange = 0, moss = 0, gap = 0.016, low = null, cell = 0.17, rough = 2, split = 0, waver = 0, seed = 1 } = {}) {
  const T = unit(minus(blend(b, c, 0.5), blend(a, d, 0.5))), up = minus(blend(d, c, 0.5), blend(a, b, 0.5)), N = unit(times(T, up)), W = times(N, T), L = Math.hypot(...minus(b, a)), H = Math.hypot(...up); if (L < 0.03 || H < 0.03) return;
  if (m.level < 2) { m.mesh.poly([a, b, c, d], { ...far, whole: true, uv: (p) => { const q = minus(p, a); return [q[0] * T[0] + q[1] * T[1] + q[2] * T[2], q[0] * W[0] + q[1] * W[1] + q[2] * W[2]]; } }); return; }
  const drift = waver && grainy(seed), on = (s, t) => { if (drift) { const e = Math.min(1, 4 * t, 4 * (1 - t), 1), g = Math.min(1, (8 * s * L) / 2, (8 * (1 - s) * L) / 2), v = t * rows; [s, t] = [s + (g * waver * (drift(s * L * 0.9 + 31, v * 0.8) - 0.5) * 0.45) / L, t + (e * waver * 1.5 * (drift(s * L * 0.85, v * 0.55 + 7) - 0.5) + e * waver * 0.8 * (drift(s * L * 2.3 + 11, v * 0.9) - 0.5)) / rows]; } return blend(blend(a, b, s), blend(d, c, s), t); }; if (mortar) for (let i = 0, n = Math.max(1, Math.round(L / 2)); i < n; i++) m.mesh.poly([on(i / n, 0), on((i + 1) / n, 0), on((i + 1) / n, 1), on(i / n, 1)].map((p) => p.map((v, k) => v - N[k] * 0.012)), { ...mortar, whole: true });
  const r = (i, k, n) => chance(seed * 3.3 + i * 17.3 + k * 4.7 + n * 7.9), cuts = [0]; for (let i = 0; i < rows; i++) cuts.push(cuts[i] + 0.75 + 0.5 * r(i, 0, 5)); const whole = cuts[rows];
  // every stone on a plane of its own, so that a face that twists on its way carries them along
  const lay = (corners, how, color) => { const [p, q, v, w] = corners.slice(0, 2).concat(corners.slice(-3, -2), corners.slice(-1)), t = unit(minus(blend(q, v, 0.5), blend(p, w, 0.5))), h = minus(blend(w, v, 0.5), blend(p, q, 0.5)), o = unit(times(t, h)), y = times(o, t), mid = corners.reduce((e, x) => e.map((z, k) => z + x[k] / corners.length), [0, 0, 0]), at = (u, d, e) => [0, 1, 2].map((k) => mid[k] + t[k] * u + y[k] * e + o[k] * d), from = m.mesh.normal.length;
    hewn(m, { t: [1, 0], n: [0, 1], at }, corners.map((x) => { const e = minus(x, mid); return [e[0] * t[0] + e[1] * t[1] + e[2] * t[2], e[0] * y[0] + e[1] * y[1] + e[2] * y[2]]; }), { color }, how);
    const V = m.mesh.normal; for (let i = from; i < V.length; i += 3) { const [e, g, z] = [V[i], V[i + 1], V[i + 2]]; for (let k = 0; k < 3; k++) V[i + k] = t[k] * e + y[k] * g + o[k] * z; } };
  for (let i = 0; i < rows; i++) for (let u = 0, k = 0; u < L - 0.01; k++) {
    let w = long[0] + (long[1] - long[0]) * r(i, k, 1); if (!k) w *= 0.45 + 0.55 * r(i, 0, 2); if (L - u - w < long[0] * 0.6) w = L - u; const s0 = (u + gap / 2) / L, s1 = (u + w - gap / 2) / L, e = gap / 2 / H, t0 = cuts[i] / whole + e, t1 = cuts[i + 1] / whole - e, j = (n) => ((0.05 * (r(i, k, n) - 0.5)) / L) * rough * 0.5, f = (n) => ((-0.03 * r(i, k, n)) / H) * rough * 0.5;
    const two = split && w > long[0] * 0.8 && r(i, k, 20) < split ? [[t0, (t0 + t1) / 2 - e], [(t0 + t1) / 2 + e, t1]] : [[t0, t1]];
    two.forEach(([p, q], n) => { const base = lin(tones[Math.floor(r(i, k, 9 + n) * tones.length)]).map((v) => v * (0.82 + 0.34 * r(i, k, 10 + n))), y = on((s0 + s1) / 2, (p + q) / 2)[1], dark = low ? Math.max(0, Math.min(0.9, (low[0] + 0.5 * (r(i, k, 12) - 0.5) - y) / 0.7)) : 0, color = low ? blend(base, lin(low[1]), dark) : base;
      lay([[s0 + Math.max(0, j(3)), p - f(4) * 0.4], [s1 + Math.min(0, j(6)), p], [s1 + Math.min(0, j(5)), q + f(7)], [(s0 + s1) / 2, q + f(13) * 0.4], [s0 + Math.max(0, j(8)), q + f(8)]].map(([s, t]) => on(s, t)), { seed: seed + i * 9.1 + k * 1.7 + n * 0.6, out: out * (0.6 + 0.8 * r(i, k, 11)), pale: pale * (1 - dark), orange: orange * (1 - dark), moss: moss * (1 - dark), cell, rough }, color); }); u += w;
  }
}

const grainy = (s) => { const r = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); return (r(i, j) * (1 - p) + r(i + 1, j) * p) * (1 - q) + (r(i, j + 1) * (1 - p) + r(i + 1, j + 1) * p) * q; }; };
const WRACK = [0x3a3014, 0x4b3c18, 0x2a2510, 0x56481f, 0x33361a].map(lin);

// Wrack hanging on a wall between the tides: short brown fronds, thick in patches, over the four-sided piece a, b (foot, left to right from the sea), c, d. thick: fronds a square metre; bare: how much of it is left bare, 0 to 1. Close to only.
export function hungWrack(m, [a, b, c, d], { top = 0.7, low = -2.6, thick = 26, bare = 0.36, tones = WRACK, seed = 1 } = {}) {
  if (m.level < 3) return; const L = Math.hypot(...minus(b, a)), N = unit(times(minus(b, a), minus(d, a))), T = unit(minus(b, a)), patch = grainy(seed + 1.1), y0 = Math.min(a[1], b[1]), y1 = Math.max(c[1], d[1]), from = Math.max(low, y0), to = Math.min(top, y1); if (to - from < 0.1) return;
  for (let i = 0, n = Math.round(L * (to - from) * thick); i < n; i++) { const s = chance(seed + i * 1.31), y = from + (to - from) * chance(seed + i * 2.17) ** 0.8, e = patch(s * L * 0.8, y * 0.9); if (e < bare + 0.5 * Math.max(0, (y - to + 0.7) / 0.7)) continue;
    const p = blend(blend(a, b, s), blend(d, c, s), (y - y0) / (y1 - y0)), long = 0.14 + 0.28 * chance(seed + i * 3.7), w = 0.018 + 0.03 * chance(seed + i * 4.1), o = 0.02 + 0.07 * chance(seed + i * 5.3), lean = 0.12 * (chance(seed + i * 6.7) - 0.5), q = (u, v, r) => [0, 1, 2].map((k) => p[k] + T[k] * u + N[k] * r + (k === 1 ? v : 0));
    m.mesh.blade([q(-w * 0.4, 0, 0.004), q(w * 0.4, 0, 0.004), q(w + lean, -long * 0.6, o), q(lean * 1.4, -long, o * 0.7), q(-w + lean, -long * 0.55, o)], [N[0], 0.35, N[2]], { ...of('render', 0xffffff), color: tones[i % tones.length] }, [0.6, 0.6, 1, 1.15, 1], true); }
}

// The painted coat of great walls: a picture of their stains, laid a finger's breadth off the concrete, as stains are too fine for a colour at each corner. pieces: what `sectionWall` and its callers left in `m.coat`; LONG, rows: metres across the picture, and down to where each strip begins, the last being its whole height; low: nothing is laid below that height. Returns { position, normal, uv }.
export function coatOf(pieces, { long, rows, low = -3.2, off = 0.012 }) {
  const out = { position: [], normal: [], uv: [] };
  for (const { row, s, d, at } of pieces) {
    const [p, q, v, w] = at, N = unit(times(minus(v, w), minus(p, w))), cut = (top, foot, dt, df) => { const t = foot[1] < low ? (top[1] - low) / (top[1] - foot[1]) : 1; return [blend(top, foot, t), dt + (df - dt) * t]; }; if (p[1] <= low || q[1] <= low) continue;
    const [w1, d1] = cut(p, w, d[0], d[3]), [v1, d2] = cut(q, v, d[1], d[2]), n = Math.max(1, Math.ceil((s[1] - s[0]) / 3)), P = (t, e) => blend(blend(p, q, t), blend(w1, v1, t), e), D = (t, e) => (d[0] + (d[1] - d[0]) * t) * (1 - e) + (d1 + (d2 - d1) * t) * e;
    for (let i = 0; i < n; i++) for (const [t, e] of [[i, 1], [i + 1, 1], [i + 1, 0], [i, 1], [i + 1, 0], [i, 0]]) { const r = P(t / n, e); out.position.push(...r.map((x, k) => x + N[k] * off)); out.normal.push(...N); out.uv.push((s[0] + ((s[1] - s[0]) * t) / n) / long, 1 - (rows[row] + D(t / n, e)) / rows.at(-1)); }
  }
  return out;
}

// A long wall drawn from its cross-section, which may change as it goes (St Mary's Quay, P1118, P184, P108): stations: [{ at: [x, z], cut: [[out, height], ...] }, ...] from left to right as one looks at it from the sea, `out` being metres to the seaward side of the line through them; every cut has the same number of corners, from the landward foot over the top to the seaward foot.
// bands: for each side of the cut, in that order, null (not seen), { stones: settings of `stonesOn` } or { look, stain: settings of `castStain`, sea: what tools/scenery/quay_sea_wall.py paints on it, where the wall has a painted coat (drips, lime, gold, spots: 0 to 1; black: [from, to, how dark] of the band over high water), joints: metres between upright joints, 0 for none, wrack: true where weed hangs on it }; ends: [first, last] whether the cut is to be seen there; cap: the look of those ends; row, from: which strip of the painted coat it is on and how many metres along that it begins (`coatOf`).
export function sectionWall(m, stations, bands, { ends = [true, true], cap = of('concrete', 0x7f7a70), row = 0, from = 0, seed = 1 } = {}) {
  const n = stations.length, near = m.level > 2, way = stations.slice(1).map(({ at: [x, z] }, i) => { const [a, b] = stations[i].at, l = Math.hypot(x - a, z - b); return [(x - a) / l, (z - b) / l]; }), miter = stations.map((_, i) => { const p = way[Math.max(0, i - 1)], q = way[Math.min(n - 2, i)], k = 1 + p[0] * q[0] + p[1] * q[1]; return [-(p[1] + q[1]) / k, (p[0] + q[0]) / k]; });
  const P = (i, k) => { const { at, cut } = stations[i], [o, y] = cut[k]; return [at[0] + miter[i][0] * o, y, at[1] + miter[i][1] * o]; };
  const down = stations.map(({ cut }) => { const first = bands.findIndex((e) => e?.sea); let d = 0; return cut.map(([o, y], k) => (k > first && k ? (d += Math.hypot(o - cut[k - 1][0], y - cut[k - 1][1])) : 0)); });
  let run = 0; for (let i = 1; i < n; i++) { const L = Math.hypot(stations[i].at[0] - stations[i - 1].at[0], stations[i].at[1] - stations[i - 1].at[1]);
    bands.forEach((band, k) => { if (!band) return; const [a, b, c, d] = [P(i - 1, k + 1), P(i, k + 1), P(i, k), P(i - 1, k)], h = Math.max(Math.hypot(...minus(a, d)), Math.hypot(...minus(b, c))); if (h < 0.004) return;
      if (band.stones) { stonesOn(m, [a, b, c, d], { ...band.stones, seed: seed + i * 7.3 + k * 31.7 }); return; }
      const fine = m.level > 1, coat = m.coat && band.sea, skin = { ...band.look, whole: true, color: fine || band.stain?.tide ? castStain(band.look, { seed, ...band.stain }) : band.look.color }, u = near ? Math.max(1, Math.round(L / (band.sea ? 2 : 0.5))) : Math.max(1, Math.round(L / (band.stain?.tide ? (m.level < 1 ? 8 : 4) : 8))), v = near ? Math.max(1, Math.round(h / (band.sea ? 1 : 0.4))) : Math.max(1, Math.round(h / (band.stain?.tide ? 1.2 : 9))), lump = band.sea ? 0 : band.rough ?? 0, on = (s, t) => { const p = blend(blend(a, b, s), blend(d, c, s), t); return p; };
      if (m.coat) { if (coat) m.coat.push({ row, s: [from + run, from + run + L], d: [down[i - 1][k], down[i][k], down[i][k + 1], down[i - 1][k + 1]], at: [d, c, b, a], hex: band.hex, sea: band.sea, joints: band.joints ?? 0 }); return; }
      const N = unit(times(minus(b, a), minus(d, a))), at = (x, y) => { const p = on(x / u, y / v); if (!near || !lump || y === 0 || y === v || x === 0 || x === u) return p; const e = (p[0] * 0.83 + p[2] * 0.57) * 1.9, q = lump * 0.5 * (Math.sin(e + p[1] * 2.3 + seed) * Math.sin(p[1] * 3.1 - e * 0.63) + 0.6 * Math.sin(e * 2.7 + p[1] * 4.1)); return p.map((w, j) => w + N[j] * q); };
      for (let x = 0; x < u; x++) for (let y = 0; y < v; y++) { const q = [at(x, y), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1)]; if (lump && near) { m.mesh.poly([q[0], q[1], q[2]], skin); m.mesh.poly([q[0], q[2], q[3]], skin); } else m.mesh.poly(q, skin); }
      if (band.wrack) hungWrack(m, [a, b, c, d], { seed: seed + i * 3.1 + k });
      if (band.joints && fine && !band.sea) { const dark = { ...band.look, whole: true, color: band.look.color.map((w) => w * 0.5) }, lift = (p) => p.map((w, j) => w + N[j] * 0.006); for (let s = Math.ceil(run / band.joints) * band.joints - run; s < L; s += band.joints) { if (s < 0.05) continue; const e = 0.012 / L; m.mesh.poly([on(s / L - e, 0), on(s / L + e, 0), on(s / L + e, 1), on(s / L - e, 1)].map(lift), dark); } } });
    run += L; }
  for (const [i, s, on] of [[0, 1, ends[0]], [n - 1, -1, ends[1]]]) if (on) { // the cut itself, as a strip from under its lowest foot up
    const foot = Math.min(...stations[i].cut.map((p) => p[1])), C = stations[i].cut; for (let k = 1; k < C.length; k++) { if (Math.abs(C[k][0] - C[k - 1][0]) < 1e-3) continue; const p = P(i, k - 1), q = P(i, k), r = [[p[0], foot, p[2]], [q[0], foot, q[2]], q, p], f = C[k][0] > C[k - 1][0]; if (!f) continue;
      if (m.coat && bands.at(-1)?.sea) { const e = C.length - 2, D = (y) => down[i][e] + C[e][1] - y, x = (o) => from + (i ? run - 2.5 : 0) + o - Math.min(...C.map((v) => v[0])), [g, h, t, u] = s > 0 ? r : [r[1], r[0], r[3], r[2]], [o0, o1] = [C[k - 1][0], C[k][0]], S = s > 0 ? [x(o0), x(o1)] : [x(o1), x(o0)]; m.coat.push({ row, s: S, d: [D(u[1]), D(t[1]), D(h[1]), D(g[1])], at: [u, t, h, g], again: true }); continue; }
      m.mesh.poly(s > 0 ? r : [...r].reverse(), { ...cap, whole: true, color: m.level > 1 ? castStain(cap, { seed }) : cap.color }); } }
}

// A square gate pier of great squared blocks with one or two rough slabs laid over it that stand out on every side (the gate to the quay at Hugh Town, P108, P184, P403): u0, u1, o0, o1: its plan; y0, y1: foot and the underside of its slabs; slab: how thick; over: how far they stand out; slabs: how many, side by side along u; course: a block's height; green: tufts grow on it.
export function slabPier(m, f, { u0, u1, o0, o1, y0, y1, slab = 0.3, over = 0.14, slabs = 1, course = 0.4, tones = SEAWORN, top = [0x7b776c, 0x8a8578], moss = 0.25, orange = 0.1, seed = 1 }) {
  const C = [[u0, o1], [u1, o1], [u1, o0], [u0, o0]], rows = Math.max(1, Math.round((y1 - y0) / course)), P = ([u, o], y) => f.at(u, o, y), turned = f.t[0] * f.n[1] - f.t[1] * f.n[0] > 0;
  C.forEach((a, i) => { const b = C[(i + 1) % 4], q = turned ? [P(a, y0), P(b, y0), P(b, y1), P(a, y1)] : [P(b, y0), P(a, y0), P(a, y1), P(b, y1)], w = Math.hypot(b[0] - a[0], b[1] - a[1]); stonesOn(m, q, { rows, long: [Math.min(0.35, w / 2), Math.min(1.1, w)], tones, far: of('squared', tones[1]), out: 0.022, gap: 0.014, pale: 0.12, rough: 1.3, cell: 0.14, seed: seed + i * 5.1 }); });
  for (let s = 0; s < slabs; s++) { const a = u0 - over + ((u1 - u0 + 2 * over) * s) / slabs + (s ? 0.02 : 0), b = u0 - over + ((u1 - u0 + 2 * over) * (s + 1)) / slabs, c = (k) => (m.level > 1 ? 0.1 * (chance(seed + s * 3.7 + k * 2.3) - 0.5) : 0), lo = [[a + c(1), o1 + over + c(2)], [(a + b) / 2, o1 + over + 0.03 + c(9)], [b + c(3), o1 + over + c(4)], [b + 0.02, (o0 + o1) / 2], [b + c(5), o0 - over + c(6)], [(a + b) / 2, o0 - over + c(10)], [a + c(7), o0 - over + c(8)], [a - 0.02, (o0 + o1) / 2]], mid = [(a + b) / 2, (o0 + o1) / 2], hi = lo.map(([u, o], k) => [u + (mid[0] - u) * 0.12, o + (mid[1] - o) * 0.12, y1 + slab * (0.85 + 0.3 * chance(seed + s * 5 + k))]), hex = top[s % top.length];
    lo.forEach((p, k) => { const q = lo[(k + 1) % 8], h = (k + 1) % 8, r = turned ? [P(p, y1), P(q, y1), f.at(...hi[h]), f.at(...hi[k])] : [P(q, y1), P(p, y1), f.at(...hi[k]), f.at(...hi[h])]; stonesOn(m, r, { rows: 1, long: [3, 4], tones: [hex], mortar: null, far: of('concrete', hex), gap: 0, out: 0.01, pale: 0.25, orange, moss, rough: 1, cell: 0.12, seed: seed + k }); m.flat(f, [[...hi[k]], [...hi[h]], [...mid, y1 + slab * 1.08]], [0, 0, 1], { ...of('concrete', hex), whole: true }); });
    m.flat(f, lo.filter((_, k) => k % 2 === 0).map((p) => [...p, y1]), [0, 0, -1], of('concrete', 0x5f584c)); }
}

const BEAM = gloss(0xa3a8a8, 'grey', 120), POST = gloss(0x8a8f8f, 'grey', 120);
// A road's crash barrier: a ribbed steel beam along a line of places [x, z, ground] on posts behind it, on the left as one goes along it (the gate to the quay, P184, P1138). high: to the middle of the beam; gap: between posts; pipe: the look of a pipe run under it, or null; rust: the colour of rust that breaks through in streaks, or null.
export function crashBarrier(m, line, { high = 0.55, gap = 2.4, look = BEAM, post = POST, pipe = null, rust = null } = {}) {
  const near = m.level > 2, prof = near ? [[0, -0.155], [0.05, -0.12], [0.08, -0.085], [0.05, -0.045], [0.0, -0.015], [0, 0.015], [0.05, 0.045], [0.08, 0.085], [0.05, 0.12], [0, 0.155]] : [[0.05, -0.155], [0.05, 0.155]], n = line.length, way = line.slice(1).map(([x, z], i) => unit([x - line[i][0], 0, z - line[i][1]])), side = line.map((_, i) => { const p = way[Math.max(0, i - 1)], q = way[Math.min(n - 2, i)], k = 1 + p[0] * q[0] + p[2] * q[2]; return [-(p[2] + q[2]) / k, (p[0] + q[0]) / k]; }), P = (i, [o, y]) => [line[i][0] + side[i][0] * o, line[i][2] + high + y, line[i][1] + side[i][1] * o], old = lin(rust ?? 0), skin = { ...look, whole: true, color: rust && near ? (p) => { const e = chance(Math.floor(p[0] * 7) + Math.floor(p[2] * 7) * 3.1 + Math.floor(p[1] * 31) * 1.7), t = e > 0.62 ? 0.75 * e : 0.08; return look.color.map((v, j) => v + (old[j] - v) * t); } : look.color };
  for (let i = 1; i < n; i++) { for (let k = 1; k < prof.length; k++) { const q = [P(i - 1, prof[k - 1]), P(i - 1, prof[k]), P(i, prof[k]), P(i, prof[k - 1])]; m.mesh.poly(q, skin); m.mesh.poly([...q].reverse(), skin); }
    const L = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]), c = Math.max(1, Math.round(L / gap)); if (m.level > 0.5) for (let k = i > 1 ? 1 : 0; k <= c; k++) { const t = k / c, p = blend(line[i - 1], line[i], t), s = side[i], at = (y) => [p[0] - s[0] * 0.07, p[2] + y, p[1] - s[1] * 0.07]; m.mesh.bar(at(-0.2), at(high + 0.1), 0.045, { ...post, whole: true }, 4); }
    if (pipe && m.level > 1) m.mesh.bar([line[i - 1][0], line[i - 1][2] + high - 0.28, line[i - 1][1]], [line[i][0], line[i][2] + high - 0.28, line[i][1]], 0.035, pipe, near ? 8 : 4); }
}

// Slim steel posts along a quay's edge with two chains hung from each to the next (the end of St Mary's Quay since 2015, P1118): line: [x, z, ground] of the corners; gap: between posts; high; sag: how far the chains hang.
export function chainRail(m, line, { high = 1.1, gap = 1.9, sag = 0.14, look = gloss(0x3b3f42, 'black'), r = 0.03 } = {}) {
  const near = m.level > 2, posts = line.flatMap((a, i) => { const b = line[i + 1]; if (!b) return [a]; const c = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); return Array.from({ length: c }, (_, k) => blend(a, b, k / c)); }), skin = { ...look, whole: true };
  posts.forEach(([x, z, y], i) => { m.mesh.bar([x, y - 0.1, z], [x, y + high, z], m.level < 2 ? 0.045 : r, skin, near ? 9 : 4); if (near) m.mesh.lathe({ x, z, sides: 9, rings: [[0.07, y], [0.07, y + 0.015], [0.03, y + 0.02]], ...look }); if (!i || m.level < 2) return; const [a, b, c] = posts[i - 1], n = near ? 9 : 3; for (const h of [high - 0.06, high * 0.5]) { const p = (t) => [a + (x - a) * t, c + (y - c) * t + h - sag * 4 * t * (1 - t), b + (z - b) * t]; for (let k = 0; k < n; k++) m.mesh.bar(p(k / n), p((k + 1) / n), 0.011, skin, near ? 5 : 3); } });
}

// Where a place on the line from a to b lies, [x, z]: s metres along from a, o metres to its right-hand side.
export const beside = ([a, b], [c, d], s, o = 0) => { const f = new Frame(a, b, c - a, d - b), p = f.at(s, o, 0); return [p[0], p[2]]; };

const SEAWOOD = [0x7d7263, 0x887d6d, 0x72685a, 0x918674], DARKWOOD = [0x66594a, 0x716352, 0x5c5043];
// A flight of heavy timber steps from the head of a sea wall down to the sand: a landing level with the wall, open treads of thick baulks on two bearers, and rails of two bars on square posts (Porthcressa, P446, P22). o: 0 at the wall's face; u0, u1: its width;
// top: the wall's head; foot: the sand; landing: how far the level part stands out; run: how far the flight goes beyond it; rails: [-1] on the u0 side, [1] on the other, or both; planks: broad boards on edge for rails, running on past their posts, as on the narrow flight; tones: of the timber.
export function beachSteps(m, f, { u0, u1, top, foot, landing = 1, run = 2.4, rails = [-1], planks = false, tones = planks ? DARKWOOD : SEAWOOD, seed = 1 }) {
  const w = (k, way = 'u') => timber(f, tones[Math.floor(chance(seed * 3.1 + k * 1.7) * tones.length)], way, k + seed), y = top - 0.01, n = Math.max(3, Math.round((y - foot) / 0.2)), fall = (y - foot) / n, go = run / n, fine = m.level > 1, both = { back: true, under: true };
  const sloped = (a, b, [p, q], [r, t], h, look) => { // a bar on edge between u = a and b, from o = p, height q, to o = r, height t (of its upper edge), h deep
    m.flat(f, [[a, p, q], [b, p, q], [b, r, t], [a, r, t]], [0, 0.4, 1], look); for (const [u, s] of [[a, -1], [b, 1]]) m.flat(f, [[u, p, q - h], [u, r, t - h], [u, r, t], [u, p, q]], [s, 0, 0], look); if (!fine) return;
    m.flat(f, [[a, p, q - h], [b, p, q - h], [b, r, t - h], [a, r, t - h]], [0, -0.4, -1], look); for (const [o, e, s] of [[p, q, -1], [r, t, 1]]) m.flat(f, [[a, o, e - h], [b, o, e - h], [b, o, e], [a, o, e]], [0, s, 0], look); };
  if (m.level < 1) { m.box(f, u0, u1, 0, landing, y - 0.3, y, w(1), both); sloped(u0, u1, [landing, y], [landing + run, foot + 0.1], 0.15, w(2)); return; }
  const across = Math.max(1, Math.round(landing / 0.2)); for (let i = 0; i < across; i++) m.box(f, u0 - 0.02 * chance(seed + i), u1 + 0.02 * chance(seed + i + 9), 0.01 + (landing * i) / across, (landing * (i + 1)) / across - 0.008, y - 0.07, y, w(i), both); // the landing's planks
  for (const [a, b] of [[u0 + 0.08, u0 + 0.16], [u1 - 0.16, u1 - 0.08]]) { m.box(f, a, b, 0.01, landing + 0.02, y - 0.27, y - 0.07, w(20, 'o'), both); sloped(a, b, [landing, y - 0.1], [landing + run + 0.1, foot - 0.02], 0.24, w(21, 'o')); }
  for (let i = 1; i < n; i++) { const o = landing + go * (i - 0.5), h = y - fall * i; m.box(f, u0 - 0.03 * chance(seed + i * 5), u1 + 0.03 * chance(seed + i * 7), o - 0.16, o + 0.16, h - 0.1, h, w(30 + i), both); }
  for (const u of [u0 + 0.12, u1 - 0.12]) m.box(f, u - 0.06, u + 0.06, landing - 0.13, landing - 0.01, foot - 0.4, y - 0.07, w(u, 'y'), { back: true });
  for (const s of rails) {
    const u = s < 0 ? u0 - 0.05 : u1 + 0.05, h = planks ? 0.06 : 0.075, ends = planks ? [0.12, landing + run * 0.52, landing + run] : [0.1, landing, landing + run + 0.12], level = (o) => (o <= landing ? y : y - ((o - landing) * (y - foot)) / run);
    ends.forEach((o, i) => { const g = level(Math.min(o, landing + run)); m.box(f, u - h, u + h, o - h, o + h, i ? Math.min(g, y) - (i < 2 && !planks ? y - foot + 0.3 : 0.5) : y - 0.3, g + (planks ? 0.98 : i < 2 ? 1.16 : 1.28), w(40 + i + s, 'y'), { back: true }); });
    for (const [up, deep] of planks ? [[1.06, 0.2], [0.56, 0.16]] : [[1.02, 0.07], [0.54, 0.07]]) {
      const a = u - (planks ? s * (h + 0.045) : 0) - 0.0225, b = a + 0.045, v = w(50 + up * 7 + s, 'o'); if (planks) { const k = (y - foot) / run; sloped(a, b, [-0.35 * (up > 1 ? 1 : 0), y + up + 0.35 * k * (up > 1 ? 1 : 0) + landing * k], [landing + run + 0.35, foot + up - 0.35 * k], deep, v); continue; }
      sloped(a, b, [ends[0], y + up], [ends[1], y + up], deep, v); sloped(a, b, [ends[1], y + up], [ends[2], foot + up + 0.02], deep, v);
    }
  }
}
