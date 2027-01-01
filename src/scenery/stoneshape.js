// The shape of a field wall's stone as numbers, for what cannot run the game's shaders (tools/export): what form() in stones.js does on the graphics card, done here.
// Chance falls out a little otherwise than there, as the card's numbers are shorter, so a stone is like its fellow in the game and not the same to the millimetre.
//
// stoneMesh(stone, fine) -> { position, normal (three numbers a point, in the world), index, out }: stone from layStones (fieldwalls.js); fine: [pieces across the middle of a side,
//   pieces round each edge], [4, 3] close to; out: how far each point is towards a face of the wall, 0 in the middle to 1, for the dark between stones
// addHeart(m, row): what stands in the middle of such a wall, drawn in behind its stones as material.js has it
import { Mesh } from './mesh.js';
import { TOP_, addWall } from './walls.js';

const ROUND = 0.7;
const fract = (v) => v - Math.floor(v), mix = (a, b, t) => a + (b - a) * t;
export const hash1 = (n) => fract(Math.sin(n * 12.9898 + 4.1414) * 43758.5453);
function hash3(x, y, z) { x = fract(x * 0.1031); y = fract(y * 0.1031); z = fract(z * 0.1031); const d = x * (z + 31.32) + y * (y + 31.32) + z * (x + 31.32); return fract((x + d + y + d) * (z + d)); }
export function noise3([x, y, z]) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k), row = (b, c) => mix(hash3(i, j + b, k + c), hash3(i + 1, j + b, k + c), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w);
}
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// q: a point of a box from -1 to 1. size: half of it along, up and across.
export function form(q, size, round, id) {
  const far = Math.max(...q.map(Math.abs)); q = q.map((v) => v / far); const least = Math.min(...size), r = Math.max(0.02, round * least), d = q.map((v) => Math.max(Math.abs(v) - ROUND, 0) / (1 - ROUND)), edge = unit(q.map((v, i) => Math.sign(v) * d[i] + 1e-5)), on = dot(d, d) > 1e-4 ? 1 : 0;
  let p = q.map((v, i) => Math.sign(v) * (size[i] - r) * Math.min(Math.abs(v) / ROUND, 1) + edge[i] * r * on); const ball = unit(q), egg = round >= 0.998 ? 1 : 0;
  p = p.map((v, i) => mix(v, ball[i] * size[i] * 1.12, 0.10 + 0.42 * round * round + 0.45 * egg));
  const u = p.map((v, i) => v / size[i]), k = [0, 1.7, 3.1].map((o) => hash1(id + o) - 0.5), m = [4.3, 5.9, 7.7].map((o) => hash1(id + o) - 0.5);
  p[1] *= 1 + (u[1] >= 0 ? 0.62 * k[0] * u[0] + 0.62 * k[1] * u[2] : 0); p[0] *= (1 - u[1] * (0.10 + 0.34 * k[2])) * (1 + 0.5 * m[1] * u[2]); p[2] *= (1 - u[1] * (0.10 + 0.34 * m[0])) * (1 + 0.5 * m[2] * u[0]);
  p[0] += p[2] * 0.5 * (hash1(id + 9.1) - 0.5);
  const soft = (0.04 + 0.12 * round) * least;
  for (let i = 0; i < 7; i++) {
    const e = id + i * 57, turn = (i + 0.9 * hash1(e)) * 1.2566, c = unit(i < 5 ? [Math.cos(turn), 0.75 * (hash1(e + 1) - 0.4), Math.sin(turn)] : [hash1(e) - 0.5, 0.55, hash1(e + 1) - 0.5]);
    const over = dot(p, c) - Math.hypot(...c.map((v, j) => v * size[j])) * (0.74 + 0.10 * egg + 0.34 * hash1(e + 3)), cut = 0.5 * (over + Math.sqrt(over * over + soft * soft)); p = p.map((v, j) => v - c[j] * cut);
  }
  const w = p.map((v) => (v + id * 7.3) / Math.max(least, 0.35)), lump = ((noise3(w.map((v) => v * 0.9)) - 0.5) * 0.30 + (noise3(w.map((v) => v * 2.3 + 11)) - 0.5) * 0.15 + (noise3(w.map((v) => v * 5.1 + 23)) - 0.5) * 0.06) * least, way = unit(p.map((v, i) => v / size[i]));
  return p.map((v, i) => v + way[i] * lump);
}

const boxes = new Map();
export function box(mid, edge) { // as in stones.js
  const key = `${mid},${edge}`; if (boxes.has(key)) return boxes.get(key); const line = []; for (let i = 0; i < edge; i++) line.push(-1 + ((1 - ROUND) * i) / edge); for (let i = 0; i <= mid; i++) line.push(edge ? -ROUND + (2 * ROUND * i) / mid : -1 + (2 * i) / mid); for (let i = 1; i <= edge; i++) line.push(ROUND + ((1 - ROUND) * i) / edge);
  const n = line.length, points = [], index = [], seen = new Map(), put = (p) => { const k = p.map((v) => v.toFixed(4)).join(); if (!seen.has(k)) { seen.set(k, points.length); points.push(p); } return seen.get(k); };
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const p = (u, v) => { const q = [0, 0, 0]; q[a] = s; q[(a + 1) % 3] = line[u]; q[(a + 2) % 3] = line[v]; return put(q); }, [q, r, t, w] = [p(i, j), p(i + 1, j), p(i, j + 1), p(i + 1, j + 1)]; index.push(...(s > 0 ? [q, r, w, q, w, t] : [q, w, r, q, t, w])); }
  boxes.set(key, { points, index }); return boxes.get(key);
}

export function stoneMesh(s, [mid, edge] = [4, 3]) {
  const { points, index } = box(mid, edge), size = [s.a, s.h, s.b], round = Math.min(s.round, 0.97), position = [], normal = [], out = [], c = Math.cos(s.turn), n = Math.sin(s.turn), shape = (q) => form(q, size, round, s.id);
  const u = unit([1, s.along, 0]), up = unit(cross([0, s.across, 1], u)), v = cross(u, up), place = (p) => { const [x, y, z] = [0, 1, 2].map((i) => u[i] * p[0] + up[i] * p[1] + v[i] * p[2]); return [c * x - n * z, y, n * x + c * z]; };
  for (const q of points) {
    const p = shape(q), t = unit(cross(q, Math.abs(q[0]) > 0.999 ? [0, 1, 0] : [1, 0, 0])), w = unit(cross(q, t)), near = (d, k) => shape(q.map((a, i) => a + d[i] * k)), less = (a, b) => a.map((x, i) => x - b[i]); // how it lies: from points close by
    let f = unit(cross(less(near(t, 0.09), near(t, -0.09)), less(near(w, 0.09), near(w, -0.09)))); if (dot(f, p.map((a, i) => a / size[i])) < 0) f = f.map((a) => -a);
    const at = place(p); position.push(s.x + at[0], s.y + at[1], s.z + at[2]); normal.push(...place(f)); out.push(Math.min(1, Math.abs(p[2] / s.b)));
  }
  return { position, normal, index, out };
}

export const DRAWN = 0.15, SUNK = 0.34; // m: how far the strip of walls.js draws in, and how far its top sinks
export function addHeart(m, row) {
  const own = new Mesh(); addWall(own, row); const at = m.vertices;
  for (let i = 0; i < own.vertices; i++) { const top = own.face[i * 2] > TOP_ / 2; own.position[i * 3] += (own.face[i * 2] - (top ? TOP_ : 0)) * DRAWN; own.position[i * 3 + 1] -= top ? SUNK : 0; own.position[i * 3 + 2] += own.face[i * 2 + 1] * DRAWN; }
  for (const k of ['position', 'normal', 'uv', 'kind']) for (const v of own[k]) m[k].push(v); for (const v of own.color) m.color.push(v * 0.1); for (let i = 0; i < own.vertices; i++) m.face.push(0, 0); for (const i of own.index) m.index.push(at + i);
}
