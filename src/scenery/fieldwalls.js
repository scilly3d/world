// The stones of the field walls (kind 0 in public/scenery/walls.json), laid one by one. A wall here is dry: two faces of rounded granite boulders with the
// biggest low down, smaller ones in what is left, and a row of large stones across the top, no two alike and none level (P952, P745, P820, P513). A low one is a
// single row of boulders (P745, P797). Walls beside houses are laid closer, of flatter and squarer stone (P834, P1816). Which stone lies where is made up;
// the line, the height and the width are the map's (tools/scenery/walls.py).
// No three.js and no page, so it runs in squares-worker.js and in Node. fieldstones.js draws them, each shaped on the graphics card as the shore's blocks are.
//
// layStones(row, style) -> [{ x, y, z (its middle, m), a, b, h (half its length along the wall, width across it, height), turn, along, across (how it leans: rise
//   over run), round, over (m above the ground), id, filler }]
// packStones(stones, x0, z0) -> { at: Int16Array, look: Uint8Array, tree }
export const SQUARE = 62.5, SMALLEST = SQUARE / 8; // m: what is fetched at once, and the least of it that has a level of detail of its own
export const UNIT = 0.0085; // m: what sizes are counted in
export const LEAN = 1.2; // the steepest lean, which 127 stands for
const GRID = 0.04; // m along the wall between the heights of what is laid so far
const SINGLE = 0.82; // m: a wall lower than this is one stone thick

const STYLES = { // long: shortest and longest, m. flat: height over length, least and most. round: see stones.js
  boulder: { long: [0.30, 0.84], flat: [0.48, 0.90], round: [0.66, 0.97], lean: 0.24, ragged: 0.10, top: [0.38, 0.84] },
  garden: { long: [0.20, 0.60], flat: [0.34, 0.66], round: [0.28, 0.62], lean: 0.10, ragged: 0.05, top: [0.30, 0.62] },
};

const chance = (seed) => { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;

export function layStones(row, style = 'boulder') {
  const S = STYLES[style], P = [], out = []; let run = 0;
  for (let i = 1; i < row.length; i += 5) { const [x, z, top, foot, w] = row.slice(i, i + 5).map((v) => v / 10), p = P.at(-1), d = p ? Math.hypot(x - p.x, z - p.z) : 0; if (p && d < 0.05) continue; run += d; P.push({ s: run, x, z, ground: foot + 0.4, tall: top - foot - 0.4, w }); } // walls.py sinks the foot 0.4 m
  if (P.length < 2) return out;
  const rnd = chance(Math.imul(row[1], 7919) ^ Math.imul(row[2], 104729) ^ row.length), between = (a) => mix(a[0], a[1], rnd());
  let k = 1; const where = (s) => { while (k > 1 && s < P[k - 1].s) k--; while (k < P.length - 1 && s > P[k].s) k++; const p = P[k - 1], q = P[k], t = (s - p.s) / (q.s - p.s), dx = (q.x - p.x) / (q.s - p.s), dz = (q.z - p.z) / (q.s - p.s); return { x: mix(p.x, q.x, t), z: mix(p.z, q.z, t), ground: mix(p.ground, q.ground, clamp(t, 0, 1)), tall: mix(p.tall, q.tall, clamp(t, 0, 1)), w: mix(p.w, q.w, clamp(t, 0, 1)), dx, dz, slope: (q.ground - p.ground) / (q.s - p.s) }; };
  const waves = [rnd() * 9, rnd() * 9, rnd() * 9], wander = (s) => 0.5 * Math.sin(s * 1.9 + waves[0]) + 0.32 * Math.sin(s * 4.3 + waves[1]) + 0.3 * Math.sin(s * 0.47 + waves[2]); // the top of a wall is never one line
  const put = (s, o, y, a, b, h, along, across, round, skew = 0, filler = false) => { const p = where(s); out.push({ x: p.x - p.dz * o, z: p.z + p.dx * o, y: p.ground + y, a, b, h, turn: Math.atan2(p.dz, p.dx) + skew, along: clamp(along + p.slope, -1.1, 1.1), across: clamp(across, -1.1, 1.1), round, over: y, id: (rnd() * 256) | 0, filler }); };

  // One face, or a whole low wall, from s0 to s1: the lowest gap always gets the next stone, so each rests on what is below it and its joints fall over none for
  // long. left_: what the piece before it has laid past s0 already. Returns how high it stands between two places, and what it has laid past s1.
  const PAST = 20; // cells
  const face = (s0, s1, side, thick, height, left_) => {
    const last = s1 >= run - 1e-6, g = GRID, n = Math.max(2, Math.round((s1 - s0) / g)), N = last ? n : n + PAST, h = new Float32Array(N).fill(-0.16), full = new Uint8Array(N); left_?.forEach((v, j) => { if (j < N) h[j] = v; });
    for (let guard = n * 30; guard > 0; guard--) {
      let i = -1; for (let j = 0; j < n; j++) if (!full[j] && (i < 0 || h[j] < h[i])) i = j;
      if (i < 0) break;
      const y = h[i]; let a = i, b = i; while (a > 0 && Math.abs(h[a - 1] - y) < 0.05) a--; while (b < N - 1 && Math.abs(h[b + 1] - y) < 0.05) b++;
      for (let o = 0; o < 3 && b >= n - 1 && b < N - 1 && h[b + 1] < y; o++) b++; // over the end of this piece by a hand's breadth, which the next will fill under
      const room = (b - a + 1) * g, left = a > 0 ? h[a - 1] : Infinity, right = b < N - 1 && h[b + 1] > y ? h[b + 1] : Infinity, goal = height(s0 + ((a + b) / 2) * g) - y;
      if (goal < 0.07) { for (let j = a; j <= b; j++) full[j] = 1; continue; }
      if (room < 0.15) { // a slot no stone fills: a small one is pushed in, and the next course goes over it
        const up = Math.min(left, right, y + 0.45) - y; if (up > 0.05) put(s0 + ((a + b + 1) / 2) * g, side * (thick * 0.9), y + up / 2, room / 2 + 0.07, thick * 0.8, up / 2 + 0.06, 0, 0, between(S.round), 0, true);
        for (let j = a; j <= b; j++) h[j] = y + Math.max(up, 0.05); continue;
      }
      const low = clamp(1 - y / 0.7, 0, 1), r = rnd(); let long = mix(S.long[0], S.long[1], clamp(r ** 1.6 * 0.8 + 0.3 * low * rnd() + 0.06, 0, 1));
      if (long > room || room - long < 0.18) long = Math.min(room, S.long[1] * 1.1);
      const m = Math.max(2, Math.round(long / g)), i0 = clamp(left >= right || right === Infinity ? a : b - m + 1, 0, N - m), tall = Math.min(clamp(long * between(S.flat), 0.12, 0.5), goal + 0.10);
      let base = 0, slant = 0; for (let j = 0; j < m; j++) { base += h[i0 + j] / m; slant += h[i0 + j] * (j - (m - 1) / 2); } slant /= (m * (m * m - 1) / 12) * g;
      const along = clamp(slant * 0.7, -0.4, 0.4) + (rnd() - 0.5) * S.lean, out_ = (rnd() - 0.5) * 0.07, deep = thick * (0.9 + 0.35 * rnd()), round = between(S.round);
      put(s0 + (i0 + m / 2) * g, side * (thick + (thick - deep) * 0.9 + out_), base + tall / 2 - 0.01, long * 0.57 + 0.02, deep, tall * 0.57 + 0.018, along, (rnd() - 0.5) * 0.16 - side * 0.05, round, (rnd() - 0.5) * 0.14);
      for (let j = 0; j < m; j++) { const u = (j - (m - 1) / 2) / (m / 2); h[i0 + j] = base + tall * (1 - 0.18 * round * u ** 4) + along * u * long / 2 - 0.015; }
    }
    return { past: last ? null : h.slice(n), high: (a, b) => { let t = -Infinity, sum = 0, c = 0; for (let j = Math.max(0, Math.floor((a - s0) / g)); j <= Math.min(N - 1, Math.floor((b - s0) / g)); j++) { t = Math.max(t, h[j]); sum += h[j]; c++; } return c ? 0.35 * t + 0.65 * (sum / c) : 0; } };
  };

  const past = new Map(), lay = (s, e, side, thick, height) => { const f = face(s, e, side, thick, height, past.get(side)); past.set(side, f.past); return f.high; };
  for (let s = 0; s < run;) {
    let e = s + GRID * Math.round((8 + 5 * rnd()) / GRID); if (run - e < 4) e = run;
    const mid = where((s + e) / 2), single = mid.tall < SINGLE && style === 'boulder', cap = single ? 0 : mix(0.2, 0.27, rnd()), want = (q) => Math.max(0.3, where(q).tall + S.ragged * wander(q));
    if (single) lay(s, e, 0, mid.w * 0.5, want);
    else {
      const sides = [-1, 1].map((d) => lay(s, e, d, mid.w * 0.26, (q) => want(q) - cap));
      for (let q = s; q < e - 0.05;) { // the stones along the top lie across both faces
        let long = mix(S.top[0], S.top[1], rnd() ** 1.4); if (e - q - long < 0.2) long = e - q;
        const under = Math.max(...sides.map((f) => f(q + long * 0.15, q + long * 0.85))), w = where(q + long / 2), wide = (w.w / 2) * mix(0.84, 1.14, rnd()), tall = clamp(want(q + long / 2) - under + 0.13 + 0.08 * (rnd() - 0.4), 0.22, 0.48);
        put(q + long / 2, (rnd() - 0.5) * 0.12, under + tall / 2 - 0.12, long * 0.57 + 0.015, wide, tall * 0.57 + 0.03, (rnd() - 0.5) * 2 * S.lean, (rnd() - 0.5) * 1.5 * S.lean, between(S.round), (rnd() - 0.5) * 0.3);
        q += long;
      }
    }
    s = e;
  }
  // Where a wall bends, its faces part on the outside: big stones stand in the corner.
  for (let i = 1; i < P.length - 1; i++) {
    const [o, p, q] = [P[i - 1], P[i], P[i + 1]], one = Math.atan2(p.z - o.z, p.x - o.x), two = Math.atan2(q.z - p.z, q.x - p.x), bend = Math.atan2(Math.sin(two - one), Math.cos(two - one)); if (Math.abs(bend) < 0.14) continue;
    const goal = Math.max(0.3, p.tall - 0.14), out_ = p.w * 0.27 * Math.min(1.25, 1 / Math.cos(bend / 2)), half = Math.min(0.3, 0.13 + 0.16 * Math.abs(bend)); for (let y = -0.14; y < goal - 0.06;) { const tall = Math.min(0.2 + 0.2 * rnd(), goal - y + 0.05); put(p.s, -Math.sign(bend) * out_, y + tall / 2, half * (0.9 + 0.3 * rnd()), p.w * 0.27, tall * 0.56 + 0.02, (rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.15, between(S.round), bend / 2); y += tall - 0.02; }
  }
  // An end is closed with stones laid across it.
  for (const [s, way] of [[0, 1], [run, -1]]) { const p = where(s), goal = p.tall - 0.1; for (let y = -0.1; y < goal - 0.06;) { const tall = Math.min(0.2 + 0.2 * rnd(), goal - y + 0.05); put(s + way * 0.1, (rnd() - 0.5) * 0.06, y + tall / 2, 0.15 + 0.07 * rnd(), (p.w / 2) * (0.9 + 0.15 * rnd()), tall / 2 + 0.02, (rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.15, between(S.round)); y += tall - 0.01; } }
  return out;
}

const byte = (v) => clamp(Math.round(v), 0, 255), TAU = Math.PI * 2;
// at: x and z from the square's corner and the top, cm; how far its middle is over the ground, cm. look: half length, half width, half height (UNIT), roundness | turn, lean along, lean across, its own number (stones.js)
// tree: the square, its quarters, theirs and theirs again, each a run of the same list: { first, count, x, z, side, low, high, kids }, x and z from the square's corner
export function packStones(stones, x0, z0) {
  const at = new Int16Array(stones.length * 4), look = new Uint8Array(stones.length * 8); let n = 0;
  const node = (list, x, z, side) => {
    const first = n; let low = Infinity, high = -Infinity; for (const p of list) { low = Math.min(low, p.y - p.h); high = Math.max(high, p.y + p.h); }
    const t = { first, count: list.length, x, z, side, low, high, kids: [] };
    if (side > SMALLEST) { const h = side / 2, parts = [[], [], [], []]; for (const p of list) parts[(p.z - z0 - z >= h ? 2 : 0) + (p.x - x0 - x >= h ? 1 : 0)].push(p); parts.forEach((l, c) => { if (l.length) t.kids.push(node(l, x + (c & 1) * h, z + (c >> 1) * h, h)); }); return t; }
    for (const p of list) {
      const h = byte(p.h / UNIT);
      at.set([Math.round((p.x - x0) * 100), Math.round((p.z - z0) * 100), Math.round((p.y + h * UNIT) * 100), Math.round(p.over * 100)], n * 4);
      look.set([byte(p.a / UNIT), byte(p.b / UNIT), h, byte(Math.min(p.round, 0.97) * 255), byte((((p.turn / TAU) % 1) + 1) % 1 * 255), byte(128 + (p.along / LEAN) * 127), byte(128 + (p.across / LEAN) * 127), p.id], n * 8); n++;
    }
    return t;
  };
  return { at, look, tree: stones.length ? node(stones, 0, 0, SQUARE) : null };
}

// All the field walls, and which squares each goes through. near(x, z): whether a place is beside a house.
export class FieldWalls {
  constructor(rows, near = () => false) {
    this.rows = rows; this.near = near; this.squares = new Map(); this.laid = new Map();
    rows.forEach((r, i) => { const keys = new Set(); for (let k = 1; k + 5 < r.length; k += 5) { const [x, z, u, v] = [r[k], r[k + 1], r[k + 5], r[k + 6]].map((t) => t / 10), n = Math.ceil(Math.hypot(u - x, v - z) / 4) + 1; for (let j = 0; j <= n; j++) for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) keys.add(keyOf(mix(x, u, j / n) + a, mix(z, v, j / n) + b)); } for (const k of keys) { if (!this.squares.has(k)) this.squares.set(k, []); this.squares.get(k).push(i); } });
  }
  keys() { return [...this.squares.keys()]; }
  style(i) { const r = this.rows[i]; let n = 0, on = 0; for (let k = 1; k < r.length; k += 5) { n++; if (this.near(r[k] / 10, r[k + 1] / 10)) on++; } return on > n * 0.5 ? 'garden' : 'boulder'; }
  stones(i) { // the last few walls are kept: a long one goes through many squares, asked for one after another
    let s = this.laid.get(i); if (s) { this.laid.delete(i); this.laid.set(i, s); return s; }
    s = layStones(this.rows[i], this.style(i)); this.laid.set(i, s); if (this.laid.size > 80) this.laid.delete(this.laid.keys().next().value); return s;
  }
  build(key) { const [i, j] = key.split(',').map(Number), here = []; for (const w of this.squares.get(key) ?? []) for (const p of this.stones(w)) if (keyOf(p.x, p.z) === key) here.push(p); return packStones(here, i * SQUARE, j * SQUARE); }
}
const keyOf = (x, z) => `${Math.floor(x / SQUARE)},${Math.floor(z / SQUARE)}`;
