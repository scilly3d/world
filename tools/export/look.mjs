// What the game's shader does to built things (src/scenery/material.js, the scanned one), said in ordinary materials: colours worked out here and given to the triangles, pictures that repeat for the rest.
// Change the two together: weathered, stained and openings are the shader's own functions.
import { LAYER, makeTextures } from '../../src/scenery/textures.js';
import { pick } from '../../src/scenery/windows.js';

export const NAMES = { rubble: 'granite rubble', ashlar: 'granite ashlar', coursed: 'granite coursed', squared: 'granite squared', dry: 'granite dry wall', limewash: 'limewashed stone', render: 'render', slate: 'slate', pantile: 'pantile', sheet: 'corrugated sheet', boards: 'wood boards', concrete: 'concrete', glasshouse: 'glasshouse glass' };
export const LAYERS = Object.entries(LAYER).sort((a, b) => a[1] - b[1]).map(([n]) => n);

const hash1 = (n) => { const s = Math.sin(n * 91.345) * 47453.5453; return s - Math.floor(s); };
const smooth = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

let drawn; const N = 512;
// The drawn stones' pictures, and the noise in the concrete's that weathers all the others, smoothed to what corners `SPACING` m apart can hold.
const SPACING = 0.3;
function setUp() {
  const { data } = makeTextures().image, at = LAYER.concrete * N * N * 4, mips = [{ n: N, v: Float32Array.from({ length: N * N }, (_, i) => data[at + i * 4] / 255) }];
  while (mips.at(-1).n > 4) { const { n, v } = mips.at(-1), h = n / 2; mips.push({ n: h, v: Float32Array.from({ length: h * h }, (_, i) => { const x = (i % h) * 2, y = Math.floor(i / h) * 2; return (v[y * n + x] + v[y * n + x + 1] + v[(y + 1) * n + x] + v[(y + 1) * n + x + 1]) / 4; }) }); }
  const levels = LAYERS.map((name, l) => { // the mean of what the light material makes of each, as `levels` in material.js
    const sum = [0, 0, 0]; let count = 0, rusty = name === 'rubble' || name === 'dry';
    for (let i = l * N * N * 4; i < (l + 1) * N * N * 4; i += 148) { const b = (data[i] / 255) * 1.275, g = data[i + 1] / 255, rust = rusty ? [0.86 + 0.31 * g, 0.96 + 0.02 * g, 1.08 - 0.3 * g] : [1, 1, 1]; [0.93 + 0.14 * g, 0.98 + 0.03 * g, 1.08 - 0.18 * g].forEach((t, k) => { sum[k] += b * t * rust[k]; }); count++; }
    return sum.map((v) => v / count);
  });
  drawn = { mips, levels };
}
export const levelOf = (layer) => { if (!drawn) setUp(); return drawn.levels[layer]; };
function noise(x, y, scale) { // scale: how many times the picture repeats a metre, at most
  if (!drawn) setUp(); const { n, v } = drawn.mips[Math.min(drawn.mips.length - 1, Math.max(0, Math.round(Math.log2(SPACING * scale * N))))];
  x = (x - Math.floor(x)) * n - 0.5; y = (y - Math.floor(y)) * n - 0.5; const i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j, at = (a, b) => v[((b + n) % n) * n + ((a + n) % n)];
  return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), w);
}

// How age shows on a roof.
function weathered(c, x, y, seed, up) {
  x += seed * 0.37; y += seed * 0.91; const broad = noise(x * 0.043, y * 0.043, 0.043), mid = noise(y * 0.21, x * 0.21, 0.21), fine = noise(x * 0.9, y * 0.9, 0.9);
  if (up > 0.985) { const t = smooth(0.66, 0.76, broad * 0.5 + mid * 0.5); return [0.62, 0.58, 0.52].map((k, i) => mix(c[i] * k, c[i] * 1.06, t) * (0.7 + 0.4 * fine)); }
  const old = 0.25 + 0.75 * hash1(seed + 0.7), spread = broad * 0.5 + mid * 0.3 + fine * 0.2, k = 0.80 + 0.36 * smooth(0.60, 0.88, mid * 0.6 + broad * 0.4);
  const gold = smooth(0.80 - 0.10 * old, 0.92 - 0.06 * old, spread) * 0.62 * old, grey = smooth(0.70, 0.86, 1.45 - spread - 0.1 * old) * 0.22;
  return [[0.20, 0.21], [0.135, 0.21], [0.045, 0.18]].map(([a, b], i) => mix(mix(c[i] * k, a * (0.6 + 0.6 * fine), gold), b, grey));
}
// A wall that has stood in the weather.
function stained(c, x, y, seed, painted) {
  const X = x + seed * 1.37, Y = y + seed * 0.73, run = noise(X * 0.31, Y * 0.022, 0.31), streak = noise(X * 0.83, Y * 0.05, 0.83), patchy = noise(Y * 0.047 + 0.3, X * 0.047 + 0.3, 0.047), fine = noise(X * 0.47, Y * 0.47, 0.47), worn = 0.35 + 0.65 * hash1(seed + 4.3);
  if (painted) {
    const a = (1 - smooth(0.62, 0.86, run * 0.6 + patchy * 0.4)) * (0.6 + 0.4 * worn), b = (1 - smooth(0.58, 0.72, streak * 0.7 + patchy * 0.3)) * worn;
    c = [[0.78, 0.74], [0.77, 0.75], [0.71, 0.68]].map(([p, q], i) => c[i] * mix(1.03, p, a) * mix(1, q, b));
  } else {
    const k = 0.74 + 0.36 * smooth(0.6, 0.86, patchy * 0.55 + run * 0.45), t = smooth(0.80, 0.92, fine * 0.6 + patchy * 0.4) * 0.35 * worn;
    c = [0.30, 0.27, 0.17].map((l, i) => mix(c[i] * k, l, t));
  }
  if (seed > 0.5) { const damp = (1 - smooth(0.1, 0.35 + 0.9 * (1 - fine) + 0.5 * worn, y)) * (0.5 + 0.5 * worn); c = (painted ? [0.66, 0.68, 0.58] : [0.72, 0.74, 0.66]).map((k, i) => c[i] * mix(1, k, damp)); }
  return c;
}
const STAINS = new Set(['rubble', 'ashlar', 'limewash', 'render', 'coursed', 'dry', 'squared'].map((n) => LAYER[n]));

// The colour (linear light) at a point of a surface, without the picture that repeats over it. open, seed: the point's `kind` (mesh.js); up: how far it faces the sky.
export function shade(c, { layer, open, seed }, x, y, up) {
  const l = levelOf(layer); c = c.map((v, i) => v * l[i]);
  if (open === 8) return c.map((v, i) => (v / l[i]) * 0.94);
  if (open > 8) { seed = 0; open = 0; }
  if (!open && seed && up > 0.25 && (layer === LAYER.slate || layer === LAYER.concrete)) c = weathered(c, x, y, seed, up);
  return open < 6 && STAINS.has(layer) ? stained(c, x, y, seed, layer === LAYER.limewash || layer === LAYER.render) : c;
}
export const agesOn = ({ layer, open }) => open < 6 && (STAINS.has(layer) || layer === LAYER.slate || layer === LAYER.concrete);

export const woodOf = (seed) => { const d = hash1(seed + 9); return d < 0.3 ? [0.03, 0.09, 0.2] : d < 0.55 ? [0.03, 0.12, 0.08] : d < 0.75 ? [0.6, 0.6, 0.6] : [0.16, 0.08, 0.04]; };
// Windows and doors drawn by rule on a wall no photograph shows (`openings`): [{ what: 'window' | 'door', x, y (the middle), w, h (half sizes), frame (m), lights across, rows }]
export function openings([fx, fy], type, seed, door) {
  if (type === 5) { const w = fx / 2 - 0.2, h = fy / 2 - 0.16; return w < 0.1 || h < 0.1 ? [] : [{ what: 'window', x: fx / 2, y: fy / 2, w, h, frame: 0.05, across: Math.max(1, Math.floor(w / 0.42 + 0.5)), rows: 1 }]; }
  const n = type > 3 ? 1 : Math.min(5, Math.max(1, Math.floor((fy + 0.5) / 2.5))), storey = fy / n, want = type > 3 ? 3.2 : type > 2 ? 2.4 : 2.3 + pick(seed * 3 + 1) * 0.7, bays = Math.floor((fx - 0.6) / want + 0.25), out = [];
  if (bays < 1) return out; const bw = fx / bays;
  if (type === 2) return door > 0 ? [{ what: 'door', x: bw / 2, y: 1.05, w: Math.min(0.9, bw * 0.4), h: 1.05, frame: 0 }] : out;
  for (let f = 0; f < n; f++) for (let b = 0; b < bays; b++) {
    const x = (b + 0.5) * bw; if (door > 0 && b === door - 1 && f === 0) { out.push({ what: 'door', x, y: 1.05, w: 0.54, h: 1.09, frame: 0.08 }); continue; }
    if (type < 2 && pick(seed + b * 31 + f * 77 + 5) > (door < 1 ? 0.4 : door > 150 ? 0.8 : 0.97)) continue;
    out.push({ what: 'window', x, y: f * storey + (type > 3 ? storey * 0.55 : Math.min(1.5, storey * 0.58)), w: type > 3 ? 0.42 : type > 2 ? 0.62 : 0.44 + (pick(seed * 5 + 2) >= 0.6 ? 0.16 : 0), h: type > 3 ? Math.min(1.25, storey * 0.3) : Math.min(0.62, storey * 0.27), frame: 0.055, across: 2, rows: 2 });
  }
  return out;
}
export { hash1, smooth };
