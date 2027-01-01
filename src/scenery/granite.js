// Weathered granite close to: what every stone of the islands' walls wears over its own colour. Coarse crystals of 3 to 8 mm stand out where the softer ones between
// have gone, pits and lumps of 1 to 4 cm lie over broader unevenness (Geograph 5393908 and 6176138, the Garrison). One tile of TILE metres, made at load, for both of
// material.js's tiers and for the field walls' stones (fieldstones.js): height, crystals (half is their mean), and the surface's lean, as in textures.js.
import * as THREE from 'three';

export const TILE = 1.28; // m
export const GRIT = 240; // the door byte of a face that is granite though its layer is the plain one (kit.js); HEART in walls.js is the other such number
export const FINE = 241; // and of one that is not, though its layer is a stone's: brick
const DEEP = 0.02; // m: what the height's whole range stands for

export function makeGrain(size = 512) {
  const h = new Float32Array(size * size), c = new Float32Array(size * size).fill(0.5), px = size / TILE, wrap = (i) => ((i % size) + size) % size;
  let s = 20270101; const luck = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return ((s ^ (s >>> 15)) >>> 0) / 4294967296; };
  const field = (n) => { // soft noise, n cells across
    const g = Float32Array.from({ length: n * n }, luck), at = Array.from({ length: size }, (_, i) => { const t = (i / size) * n, k = Math.floor(t), f = t - k; return [k, (k + 1) % n, f * f * (3 - 2 * f)]; }), out = new Float32Array(size * size);
    for (let j = 0, o = 0; j < size; j++) { const [p, q, v] = at[j]; for (let i = 0; i < size; i++, o++) { const [a, b, u] = at[i], x = g[p * n + a], y = g[q * n + a]; out[o] = (x + (g[p * n + b] - x) * u) * (1 - v) + (y + (g[q * n + b] - y) * u) * v - 0.5; } }
    return out;
  };
  for (const [n, tall] of [[8, 0.0060], [19, 0.0055], [41, 0.0052], [80, 0.0022]]) { const f = field(n); for (let o = 0; o < h.length; o++) h[o] += tall * f[o]; } // unevenness, from 16 cm down to 3
  const wx = field(60), wy = field(60);
  for (const [n, high, slope] of [[40, 0.0022, 0.36], [96, 0.0015, 0.40]]) { // broken faces, each its own height and tilt: 3 cm and 13 mm across
    const S = Float32Array.from({ length: n * n * 5 }, luck), cell = size / n, m = TILE / n;
    for (let j = 0, o = 0; j < size; j++) for (let i = 0; i < size; i++, o++) {
      const x = i / cell + wx[o] * 0.9 * (n / 60), y = j / cell + wy[o] * 0.9 * (n / 60), a = Math.floor(x), b = Math.floor(y); let best = 9, one = 0, dx = 0, dy = 0;
      for (let q = b - 1; q <= b + 1; q++) for (let p = a - 1; p <= a + 1; p++) { const k = (((q % n) + n) % n * n + ((p % n) + n) % n) * 5, u = x - p - S[k], v = y - q - S[k + 1], d = u * u + v * v; if (d < best) { best = d; one = k; dx = u; dy = v; } }
      h[o] += high * (S[one + 2] - 0.5) + slope * m * (dx * (S[one + 3] - 0.5) + dy * (S[one + 4] - 0.5));
    }
  }
  { const was = h.slice(); for (let j = 0, o = 0; j < size; j++) { const u = wrap(j - 1) * size, d = wrap(j + 1) * size; for (let i = 0; i < size; i++, o++) { const l = wrap(i - 1), r = wrap(i + 1); h[o] = was[o] * 0.25 + (was[j * size + l] + was[j * size + r] + was[u + i] + was[d + i]) * 0.125 + (was[u + l] + was[u + r] + was[d + l] + was[d + r]) * 0.0625; } } } // broken edges wear round
  // round: 1 a hollow or a lump with a soft edge, 0 a crystal, cut off square
  const spot = (x, y, r, long, turn, high, tone, round) => {
    const R = Math.ceil(r * long), C = Math.cos(turn), S = Math.sin(turn), i0 = Math.round(x), j0 = Math.round(y);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const o = wrap(j0 + j) * size + wrap(i0 + i), e = round * 2.2 * r, p = i + wx[o] * e, q = j + wy[o] * e, u = (p * C + q * S) / (r * long), v = (q * C - p * S) / r, d = round ? u * u + v * v : Math.max(Math.abs(u), Math.abs(v), (Math.abs(u) + Math.abs(v)) * 0.72); if (d > 1) continue;
      if (round) h[o] += high * (1 - d) * Math.min(1, (1 - d) * 2.5); else { h[o] += high; c[o] = tone; }
    }
  };
  const all = TILE * TILE;
  for (let k = 0; k < 420 * all; k++) spot(luck() * size, luck() * size, (0.004 + 0.012 * luck() ** 2) * px, 1 + luck(), luck() * 3.14, -0.0015 - 0.0045 * luck(), 0, 1);
  for (let k = 0; k < 26000 * all; k++) { const t = luck(), dark = t < 0.22, pale = t > 0.72; spot(luck() * size, luck() * size, (dark ? 0.0012 + 0.0012 * luck() : 0.0015 + 0.0022 * luck()) * px, 1 + 0.8 * luck(), luck() * 3.14, dark ? -0.0009 : pale ? 0.0007 : 0, dark ? 0.06 + 0.16 * luck() : pale ? 0.74 + 0.26 * luck() : 0.36 + 0.26 * luck(), 0); }
  let mean = 0, tone = 0; for (let o = 0; o < h.length; o++) { mean += h[o]; tone += c[o]; } mean /= h.length; tone = 0.5 * h.length / tone;
  const data = new Uint8Array(size * size * 4), k = px / 2;
  for (let j = 0, o = 0; j < size; j++) for (let i = 0; i < size; i++, o++) {
    const dx = (h[j * size + wrap(i + 1)] - h[j * size + wrap(i - 1)]) * k, dy = (h[wrap(j + 1) * size + i] - h[wrap(j - 1) * size + i]) * k, l = Math.hypot(dx, dy, 1);
    data[o * 4] = Math.max(0, Math.min(255, 127.5 + ((h[o] - mean) / DEEP) * 255)); data[o * 4 + 1] = Math.min(255, c[o] * tone * 255); data[o * 4 + 2] = 127.5 - (dx / l) * 127.5; data[o * 4 + 3] = 127.5 - (dy / l) * 127.5;
  }
  const t = new THREE.DataTexture(data, size, size);
  return Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
}
let made = null; export const grain = () => (made ??= makeGrain()); // one for everybody
// Its bytes over again until they are n texels a side, to lie behind the pictures of an array of that size (ground.js, which has no room for one more).
export function tiled(n) { const { data, width } = grain().image, out = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i += width) out.set(data.subarray((j % width) * width * 4, ((j % width) + 1) * width * 4), (j * n + i) * 4); return out; }

// What the grain does to a stone's colour: crystals, and hollows that see less of the sky and hold the dirt.
export const LAID = `
vec3 grained(vec4 g, float high, float much) { return vec3(mix(1.0, (0.36 + 1.28 * g.g) * (0.52 + 0.63 * smoothstep(0.14, 0.58, g.r)) * (0.76 + 0.52 * high), much)); }`;
export const GRAINED = `uniform mediump sampler2D uGrain;${LAID}`;
// The same for a stone in the round, with the grain laid on from three sides: p in tiles, w how much of each side, turned the way it leans the face.
export const GRITTY = `${GRAINED}
vec4 gritty(vec3 p, vec3 w, out vec3 turned) {
  vec4 x = texture(uGrain, p.zy), y = texture(uGrain, p.xz), z = texture(uGrain, p.xy);
  turned = (vec3(0.0, x.ab - 0.5) * w.x + vec3(y.b - 0.5, 0.0, y.a - 0.5) * w.y + vec3(z.ba - 0.5, 0.0) * w.z) * 2.0; return x * w.x + y * w.y + z * w.z;
}`;
export const SINK = DEEP / TILE;
