// The sea wall along Town Beach, Hugh Town: the wall of fitted granite under the green with its railing and the steps in a slot at its west end, the rougher wall by the boat park, the concrete slip between that and the walk by the Strand, and the wall down the passage beside the garden house.
// The line, heights and the slip's slope are the laser survey's (2023). P207 (2011) has the stonework, the railing, the steps' handrails and the ropes made fast to the wall; P24 (2018, from the air) shows the slot, the passage and its wall, and the railing much as before; P120, P127 and P80 the boat park's wall and the slip.
// Judged: how far back the slot goes, the steps hidden behind its front, the railing east of where P207 ends, the passage wall behind the bushes, and where the ropes lie on the sand. Left out: the ten tall poles that stood in the sand in P207, P120 and P127 and are gone in P24.
// Lines are in world places, heights above mean sea level; each runs from left to right as one looks at it from the sea.
import { Frame, lin, Maker } from '../parts.js';
import { between, gloss, lineAlong, of, surveyed } from '../kit/basics.js';
import { chance, packed } from '../kit.js';
import { stonesOn } from '../kit/seawalls.js';
import { tubeRail } from '../kit/metal.js';
import { mownLawn } from '../kit/planting.js';

// [x, z of its face, top, the sand at its foot]
const PARK = [[484.9, -612.6, 3.96, 2.1], [481.1, -610.9, 4.02, 2.15], [475.1, -608.6, 4.14, 2.2], [469.2, -606.3, 4.15, 2.25], [467, -605.7, 4.15, 2.27]];
const GREEN = [[467, -605.7, 4.44, 2.27], [461.1, -604.5, 4.5, 2.25], [451.1, -601.7, 4.57, 2.23], [441.2, -598.7, 4.54, 2.28], [431.1, -596.1, 4.52, 2.34], [421.1, -593.2, 4.52, 2.4], [415, -591.7, 4.55, 2.44]];
const SLOT = [[415, -591.7], [412.9, -591.1]], STUB = [[412.9, -591.1], [411.35, -590.6]], BACK = -1.15; // the slot the steps lie in, and the wall west of it
const SAND = [[0, 2.4], [3, 2.33], [6, 2.05], [9, 1.76], [12, 1.48], [15, 1.24], [18, 1.01]]; // metres out from the wall, and the beach there

const BROWNED = [0x857d70, 0x91887a, 0x787166, 0x9a9080, 0x8a8272, 0x7f776b, 0xa2978a], ROUGH = [0x8b7d68, 0x7c705e, 0x998a72, 0x6f6658, 0xa39579, 0x857660].map(lin);
const HEAD = of('concrete', 0x8d8474), HOLE = { ...of('concrete', 0x201e1b), whole: true }, CAST = of('concrete', 0xa09787), NOSE = of('concrete', 0xbdb39f), PALE = of('render', 0xb3a995), SLAB = of('concrete', 0x928e84);
const ZINC = gloss(0x9aa0a0, 'grey'), RUST = of('concrete', 0x6a4c38);
// Fitted granite in rough courses, laid on each straight piece of the wall's line; `top` as m.wall has it.
const fitted = (m, f, { y0, top, ways }, seed) => top.slice(1).forEach(([b, q], i) => { const [a, p] = top[i], g = ways?.[i].f ?? f, s = ways ? 0 : a, e = ways ? ways[i].long : b, P = (u, y) => g.at(u, 0, y), low = y0 + 0.35; if (m.level < 2) { m.wall(g, { u0: s, u1: e, y0, top: [[s, p], [e, q]], look: of('squared', 0x8d8475) }); return; }
  stonesOn(m, [P(s, low), P(e, low), P(e, q), P(s, p)], { rows: Math.max(1, Math.round(((p + q) / 2 - low) / 0.41)), long: [0.38, 1.05], tones: BROWNED, mortar: of('concrete', 0x6f675a), out: 0.035, pale: 0.3, orange: 0.22, gap: 0.014, split: 0.22, waver: 0.55, low: [2.75, 0x5f594c], seed: seed + i * 4.3 }); });
const rough = (m, f, wall, seed) => packed(m, f, wall, { tones: ROUGH, look: of('rubble', 0x8d7f6a), mortar: of('concrete', 0x7b705f), size: [0.38, 0.34], big: 0.2, joint: 0.022, swell: 0.055, round: 0.35, vary: 0.2, grain: 0.06, stain: { color: lin(0x5b564c), much: 0.3 }, lichen: { color: lin(0xa97f3c), much: 0.04 }, seed });

// A wall along a line, its head, and what lies behind it where the survey's metres fall away towards the sand: turf, or the boat park's gravel.
function wall(m, line, lay, seed, turf) {
  const w = lineAlong(line), foot = Math.min(...line.map((p) => p[3])) - 0.5;
  lay(m, w.f, { u0: 0, u1: w.long, y0: foot, top: w.top(2), ways: w.ways }, seed);
  line.slice(1).forEach((q, i) => { const p = line[i], { f, long } = between(p, q); m.flat(f, [[-0.03, 0.02, p[2]], [long + 0.03, 0.02, q[2]], [long + 0.03, -0.42, q[2] + 0.02], [-0.03, -0.42, p[2] + 0.02]], [0, 0, 1], HEAD); if (turf) mownLawn(m, f, [0, long], -1.5, -0.4, (p[2] + q[2]) / 2 + 0.03, { seed: seed + i }); else m.flat(f, [[-0.05, -0.4, p[2] + 0.015], [long + 0.05, -0.4, q[2] + 0.015], [long + 0.05, -1.6, q[2] + 0.02], [-0.05, -1.6, p[2] + 0.02]], [0, 0, 1], SLAB); });
  if (m.level > 1) for (let u = 2.2, i = 0; u < w.long - 1; u += 3.5 + 4 * chance(seed + i * 3.3), i++) { const y = w.height(u, 2) - 0.75 - 0.5 * chance(seed + i * 7.1), h = 0.05 + 0.03 * chance(i * 2.7); m.flat(w.f, [[u - h * 1.4, 0.055, y - h], [u + h * 1.4, 0.055, y - h], [u + h * 1.4, 0.055, y + h], [u - h * 1.4, 0.055, y + h]], [0, 1, 0], HOLE); } // drains half way up (P207)
  return w;
}
function green(m) {
  const w = wall(m, GREEN, fitted, 61, true), at = (x) => { let i = 1; while (i < GREEN.length - 1 && GREEN[i][0] > x) i++; const [a] = GREEN[i - 1], [b] = GREEN[i]; return w.starts[i - 1] + ((a - x) / (a - b)) * (w.starts[i] - w.starts[i - 1]); };
  const e = between([467, -607], [467, -605.7]).f; m.flat(e, [[0.1, 0, 4], [1.9, 0, 4], [1.9, 0, 4.44], [0.1, 0, 4.44]], [0, 1, 0], HEAD); // where it steps down to the boat park's wall
  const X = [466.6, 464.7, 462.7, 460.7, 458.7, 456.7, 454.7, 452.7, 450.9, 449.4, 447, 445.2, 443.35, 441.3, 439.3, 437.1, 435.5, 433.2, 431.3, 429.3, 427.3, 425.3, 423.3, 421.3, 419.2, 416.9, 415.15], posts = X.map((x) => [at(x), -0.3, w.height(at(x), 2)]);
  tubeRail(m, w.f, posts, { high: 0.95, mid: 0.57, look: ZINC, post: RUST });
  ropes(m, w, at);
}
// Ropes from rings in the wall down to the sand and out to the boats' moorings (P207, P24). [x, height where it is fast, how far along it goes by the end, colour]
function ropes(m, w, at) {
  if (m.level < 2) return;
  for (const [x, y, way, hex, k] of [[445.5, 3.35, -2.5, 0xb8622e, 1], [436.9, 4.6, -3.5, 0x7fae9e, 2], [435.9, 4.55, -2.2, 0x8fb5a5, 3], [422, 3.5, -4, 0x86a898, 4], [420.2, 3.1, -3.4, 0x6fa18f, 5], [416.2, 2.95, -2, 0xb3a46c, 6]]) {
    const u = at(x), look = of('render', hex), P = [[u, y > 4.5 ? -0.3 : 0.06, y]]; if (y > 4.5) P.push([u - 0.1, 0.08, 4.5]);
    const land = 1.6 + 1.1 * chance(k * 3.1), n = 9, sand = (o) => { let i = 1; while (i < SAND.length - 1 && SAND[i][0] < o) i++; const [a, p] = SAND[i - 1], [b, q] = SAND[i]; return p + ((q - p) * (o - a)) / (b - a) + 0.05; };
    for (let i = 0; i <= n; i++) { const o = land + ((14.5 - land) * i) / n; P.push([u + (way * o) / 14.5 + (i % 9 ? 0.16 * Math.sin(i * 1.9 + k) : 0), o, sand(o)]); }
    for (let i = 1; i < P.length; i++) m.mesh.bar(w.f.at(...P[i - 1]), w.f.at(...P[i]), 0.014, look, m.level > 2 ? 5 : 3);
    if (y < 4.5) m.mesh.bar(w.f.at(u - 0.05, 0.07, y - 0.05), w.f.at(u + 0.05, 0.07, y + 0.05), 0.02, RUST, 5);
  }
}
// The steps: down westward along the wall from the green, between its front and the back of the slot.
function steps(m) {
  const { f, long } = between(...SLOT), run = [[0, 0.4, 4.22], [0.4, 1.12, 3.88], [1.12, 1.42, 3.55], [1.42, 1.72, 3.23], [1.72, 2.02, 2.92]];
  run.forEach(([a, b, y], i) => { m.box(f, a, b, BACK, -0.03 - 0.004 * i, 2, y, { ...CAST, color: CAST.color.map((v) => v * (0.9 + 0.12 * chance(i * 3.7))) }); if (m.level > 1) m.box(f, a, b + 0.025, BACK + 0.01, -0.015, y - 0.055, y + 0.006, NOSE, { under: true }); });
  m.flat(f, [[0.05, BACK - 0.05, 4.15], [0.05, -0.02, 4.15], [0.05, -0.02, 4.57], [0.05, BACK - 0.05, 4.57]], [1, 0, 0], CAST); m.flat(f, [[-0.3, BACK, 4.58], [0.08, BACK, 4.58], [0.08, 0, 4.58], [-0.3, 0, 4.58]], [0, 0, 1], HEAD);
  const back = new Frame(...[0, 2].map((i) => f.at(0, BACK, 0)[i]), f.t[0], f.t[1]); fitted(m, back, { u0: 0, u1: long, y0: 2, top: [[0, 4.55], [long, 4.5]] }, 71);
  const p = f.at(long, BACK, 0), q = f.at(long, 0, 0), end = between([p[0], p[2]], [q[0], q[2]]); fitted(m, end.f, { u0: 0, u1: end.long, y0: 2, top: [[0, 4.5], [end.long, 4.45]] }, 73); // its west side
  m.flat(f, [[-0.02, BACK, 4.57], [long, BACK, 4.52], [long, BACK - 1.1, 4.54], [-0.02, BACK - 1.1, 4.59]], [0, 0, 1], HEAD);
  if (m.level < 1) return;
  const n = m.level > 2 ? 9 : 4, r = m.level > 1 ? 0.026 : 0.05, bar = (a, b, look = ZINC) => m.mesh.bar(f.at(...a), f.at(...b), r, look, n), [A, B] = [0.04, 1.14];
  bar([A, 0.05, 2.3], [A, 0.05, 4.97], RUST); bar([B, 0.05, 2.3], [B, 0.05, 4.42], RUST); bar([A, 0.05, 4.95], [B, 0.05, 4.38]); bar([A, 0.05, 4.45], [B, 0.05, 3.9]);
  tubeRail(m, f, [[0.35, BACK - 0.2, 4.57], [long, BACK - 0.2, 4.53], [long + 1.35, BACK - 0.2, 4.5]], { high: 0.95, mid: 0.57, look: ZINC, post: RUST });
}
const face = (m, lay, a, b, y0, p, q, seed) => { const { f, long } = between(a, b); lay(m, f, { u0: 0, u1: long, y0, top: [[0, p], [long, q]] }, seed); return { f, long }; };
function passage(m) { // the wall west of the slot, the one that goes inland from its end, and the sill across the passage's foot
  const s = face(m, fitted, ...STUB, 2, 4.48, 4.5, 75); m.flat(s.f, [[0, 0.02, 4.47], [s.long, 0.02, 4.49], [s.long, -1.2, 4.53], [0, BACK - 0.05, 4.53]], [0, 0, 1], HEAD);
  const N = [411.85, -590.75], W = [411.35, -590.6], S = [412.5, -586.1], E = [413, -586.25];
  face(m, rough, W, S, 2.3, 5.45, 5.95, 77); face(m, rough, E, N, 3.6, 5.95, 5.45, 79); face(m, rough, N, W, 2, 5.45, 5.45, 81); face(m, rough, S, E, 3, 5.95, 5.95, 83);
  m.mesh.poly([[W[0], 5.46, W[1]], [S[0], 5.96, S[1]], [E[0], 5.96, E[1]], [N[0], 5.46, N[1]]], { ...HEAD, whole: true });
  const t = face(m, rough, W, [408.1, -589.65], 2, 3.66, 3.68, 85); m.flat(t.f, [[0, 0.02, 3.65], [t.long, 0.02, 3.67], [t.long, -1.3, 3.66], [0, -1.3, 3.64]], [0, 0, 1], HEAD);
}
// The slip, [x, z] of its west side and its east, and the survey's heights down it.
const DOWN = new Frame(485, -602, 0, -1), GRID = [[4.18, 4.18, 4.17, 4.19, 4.22], [4.06, 4.03, 4.0, 4.04, 4.06], [4.0, 3.92, 3.84, 3.88, 3.92], [3.9, 3.82, 3.68, 3.72, 3.75], [3.6, 3.47, 3.42, 3.5, 3.55], [3.1, 3.0, 3.08, 3.22, 3.3], [2.6, 2.65, 2.76, 2.89, 3.0], [2.3, 2.37, 2.46, 2.55, 2.6], [1.95, 2.05, 2.12, 2.2, 2.2]];
function slip(m) {
  const lie = surveyed(GRID, 0, 0, 2), side = DOWN.n[0] < 0 ? -1 : 1, west = (u) => (u < 7 ? 1.9 : u < 10.6 ? 1.9 - ((u - 7) * 1.9) / 3.6 : 0), east = (u) => 7.45 - 0.03 * u, n = m.level > 1 ? 11 : 4, k = m.level > 1 ? 4 : 1;
  const P = (i, j) => { const u = (16 * i) / n, e = west(u) + ((east(u) - west(u)) * j) / k; return [u, side * e, lie(u, e) + (i < n ? 0.06 : -0.12)]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const s = 0.9 + 0.14 * chance(i * 5.3 + (j >> 1) * 2.1), low = i >= n - 2; m.flat(DOWN, [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], [0.15, 0, 1], { ...SLAB, color: (low ? lin(0x807a6b) : SLAB.color).map((v) => v * s) }); }
}
function park(m) {
  wall(m, PARK, rough, 63, false);
  const A = [486.9, -608.7], B = [484.9, -612.6], { f, long } = face(m, rough, A, B, 2, 3.94, 3.96, 65); m.flat(f, [[0, 0.02, 3.95], [long, 0.02, 3.97], [long, -1, 3.97], [0, -1, 3.95]], [0, 0, 1], HEAD); // its end, along the slip
  const e = between([491.55, -614.6], [493.0, -611.5]); m.wall(e.f, { u0: 0, u1: e.long, y0: 2, top: [[0, 4.52], [e.long, 4.5]], look: PALE }); m.flat(e.f, [[0, 0, 4.52], [e.long, 0, 4.5], [e.long, -0.4, 4.5], [0, -0.4, 4.52]], [0, 0, 1], PALE); // the smooth end of the walk's wall across the slip (P120, P127)
}

export const TOWN_BEACH_WALL = [449, -601];
export const TOWN_BEACH_WALL_GROUND = [GREEN, PARK].flatMap((line) => line.slice(1).map((q, i) => { const { f, long } = between(line[i], q), [x, , z] = f.at(long / 2, 0.2, 0); return { x, z, u: f.t, a: long / 2, b: 0.9 }; })).concat([{ x: 489, z: -609, u: [0, 1], a: 8, b: 3.6 }, { x: 413.2, z: -590.9, u: between(...SLOT).f.t, a: 1.9, b: 1.3 }]);
export const townBeachWall = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const p of [green, park, steps, passage, slip]) p(m); };
