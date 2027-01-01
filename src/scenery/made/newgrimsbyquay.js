// New Grimsby Quay, Tresco, as it has stood since about 2006: an outer length of mass concrete in bays, an old inner one of big granite stones set upright under a concrete edge, a flight of stone steps where the two meet, and a brink of rough stones on edge along the seaward side, with a rail of galvanised tube inside them.
// Measured from P157 and P162 (2011) and P910 (2017), whose cameras were solved on the quay, the cottages and the laser survey; P634 (2019) for the steps and the inner wall from the beach, P284 (2006) for its stones, tyres and rail, P160 and P161 for the root.
// Judged: the seaward wall inland of the bend and everything under water, which no photograph shows; how the steps' landing lies; where the rail runs at the bend (good to about half a metre). Left out: boats made fast to it, a pallet of blue crates and a handcart (P160, P161), a blue container on the root (P634).
// u runs in along the quay from its end, o out over the harbour; heights are above mean sea level.
import { Mesh } from '../mesh.js';
import { Frame, Maker, lin } from '../parts.js';
import { chance } from '../kit.js';
import { between, gloss, lineAt, of } from '../kit/basics.js';
import { castCrack, castStain } from '../kit/concrete.js';
import { tubeRail } from '../kit/metal.js';
import { blockQuay, brokenEdge, deckCrack, hazardPlate, hornedPost, leaning, mushroomBollard, quaySteps, ringPlate, tyreString } from '../kit/quaywalls.js';
import { ballBuoy, pallets, rimBuoy, ropeHeap } from '../kit/quayside.js';
import { coatOf, stonesOn } from '../kit/seawalls.js';
import { edgeStone } from '../kit/yardwalls.js';
import { stoneWall } from '../seawall.js';

const X = -1264.41, Z = -5229.05, F = new Frame(X, Z, -0.4114, -0.9114), ground = ([u, o]) => { const [x, , z] = F.at(u, o, 0); return [x, z]; };
const Y = lineAt([[-9, 3.33], [25, 3.34], [45, 3.4], [52, 3.37], [57.6, 3.22]]), LOW = lineAt([[57.6, 3.1], [61, 3.06], [75, 3.04]]), FACE = 3.33, LEAN = 0.085; // the faces lean back
// The edge over the harbour, [u, o], from the end inland: to the steps, behind them, and on to the corner at the root.
const OUTER = [[0, 0.5], [6, 0.45], [12, 0.38], [18, 0.45], [20.8, 0.38], [23, 0.1], [26, -0.2], [28.6, -0.42], [31.95, -0.77]], BEHIND = [[31.95, -0.77], [33.2, -0.98], [34.4, -1.35], [36.9, -1.85]], INNER = [[37.7, -1.17], [41, -1.5], [43, -1.45], [45.2, -1.28], [47.7, -1.05], [50, -0.74], [53, -0.3], [57.2, 0]], CORNER = [57.6, 1.9], HEAD = 36.9;
const ROOT = [[57.9, 1.55], [60, 2.0], [66, 3.7], [70.97, 5.5]]; // the middle of the root's own wall, as far as the sea wall goes on
// The seaward edge, from the end inland to where the quay runs up on the rocks.
const SEA = [[-0.2, -3.65], [2.1, -3.62], [6, -3.7], [12, -3.85], [16, -4.15], [18.8, -4.6], [20.2, -6.1], [24, -6.9], [28, -7.3], [34, -7.15], [40, -7.3], [46, -8], [51, -8.4]], sea = lineAt(SEA), BED = lineAt([[0, -1.9], [20, -1.7], [34, -0.4], [51, 1.2]]), SAND = lineAt([[30, -2.1], [38, -0.9], [57.6, 0.2]]);
const edge = lineAt([...OUTER, ...BEHIND.slice(1), [HEAD + 0.01, -1.12], ...INNER]);
const GREY = 0x9c9586, BROWN = 0x8e8574, GALVANISED = gloss(0x9aa1a3, 'grey', 120), LAMP = gloss(0x8d9698, 'grey'), ORANGE = gloss(0xe8591c, 'red'), WHITE = gloss(0xdedcd4);
const STEP_FOOT = 0x776c5c, DARK = [0x94866f, 0x85775f, 0xa0937c, 0x796d5a, 0x8d7c62, 0x988a74], WORN = [0x9a8f7c, 0x8d8371, 0xa3967f, 0x857b6a, 0x94866c], HEADS = [0x8a8475, 0x7e786b, 0x968c7a, 0x746f63, 0x8f826c].map(lin);
export const COAT = { long: 33, rows: [0, 6.9, 13.8, 14.7], wide: 3072, weed: 0.5, barnacles: 0.5 };

const mass = { first: () => 9, high: 12, low: -9, band: false, holes: false, gap: 0.007, proud: 0.01, vary: [0.16, 0.3], patch: 0x8a7350, above: 3.55, sea: { drips: 0.55, lime: 0.35, gold: 0.3, spots: 0.3, black: [1.7, 0.7, 0.75] } };
const BAYS = [3.75, 10.95, 20.95, 28.65]; // where one bay's concrete ends and the next begins, beside the tyres

// The concrete: the harbour face in leaning bays, the end, and the turn of it round the seaward corner.
function concrete(m) {
  for (let i = 1, run = 0; i < OUTER.length; i++) { const { f, long } = between(ground(OUTER[i - 1]), ground(OUTER[i])), u = (s) => OUTER[i - 1][0] + ((OUTER[i][0] - OUTER[i - 1][0]) * s) / long; blockQuay(m, leaning(f, FACE, LEAN, [i === 1 ? 0 : null, null]), { ...mass, u0: 0, u1: long, top: (s) => Y(u(s)), beam: 0.3, tone: BROWN, joints: BAYS.map((b) => ((b - OUTER[i - 1][0]) * long) / (OUTER[i][0] - OUTER[i - 1][0])).filter((s) => s > 0 && s < long), from: run, seed: 3 }); run += long; }
  const e = between(ground(SEA[0]), ground(OUTER[0])), g = leaning(e.f, FACE, 0.05, [0, e.long]); blockQuay(m, g, { ...mass, u0: 0, u1: e.long, top: () => FACE, beam: 0.24, tone: GREY, joints: [1.65], row: 1, from: 2.4, sea: { drips: 0.3, lime: 0.6, gold: 0.35, spots: 0.35, black: [1.6, 1.0, 0.75] }, seed: 5 });
  const s = between(ground(SEA[1]), ground(SEA[0])); blockQuay(m, leaning(s.f, FACE, 0.05, [null, s.long]), { ...mass, u0: 0, u1: s.long, top: () => FACE, beam: 0.24, tone: 0x928976, row: 1, from: 0, sea: { drips: 0.25, lime: 0.5, gold: 0.7, spots: 0.3, black: [1.6, 1.0, 0.75] }, seed: 6 });
  const r = between(ground([31.95, -0.77]), ground([31.95, -2.2])); blockQuay(m, r.f, { ...mass, u0: 0, u1: r.long, top: () => Y(32), beam: 0.3, tone: BROWN, row: 1, from: 7.2, seed: 7 });
  for (let i = 1, run = 9; i < BEHIND.length; i++) { const b = between(ground(BEHIND[i - 1]), ground(BEHIND[i])); blockQuay(m, b.f, { ...mass, u0: 0, u1: b.long, top: () => Y(34), beam: 0.3, tone: BROWN, row: 1, from: run, seed: 8 }); run += b.long; }
  for (let i = 1, run = 0; i < INNER.length; i++) { const b = between(ground(INNER[i - 1]), ground(INNER[i])), u = (q) => INNER[i - 1][0] + ((INNER[i][0] - INNER[i - 1][0]) * q) / b.long, top = (q) => Y(u(q)); blockQuay(m, b.f, { ...mass, u0: 0, u1: b.long, o: 0.02, top, base: (q) => top(q) - 0.34, beam: 0.34, gap: 0.002, tone: GREY, row: 2, from: run, above: 3.55, seed: 9 }); run += b.long; } // the concrete edge over the stones
  if (m.coat) return; m.flat(F, [[31.95, -0.77, FACE], [31.95, -0.77 + LEAN * 6.5, FACE - 6.5], [31.95, -0.77, FACE - 6.5]], [1, 0, 0], { ...of('concrete', 0x4f4838), whole: true });
  for (const [line, w, n] of [[[[0.05, 2.5], [0.8, 2.42], [1.5, 2.3], [2.3, 2.36], [3.1, 2.2], [4.1, 2.28]], 0.012, 1], [[[0.4, 2.05], [1.2, 1.96], [1.6, 2.02]], 0.008, 2], [[[1.7, 2.02], [2.4, 1.72], [3.0, 1.86], [4.1, 1.7]], 0.016, 3], [[[0.3, 2.9], [0.9, 2.84], [1.6, 2.88]], 0.006, 4]]) castCrack(m, g, line, { w, seed: n });
  const k = leaning(s.f, FACE, 0.05); castCrack(m, k, [[0.55, 3.0], [0.42, 2.5], [0.5, 2.0], [0.3, 1.7]], { w: 0.022, seed: 5 }); castCrack(m, k, [[1.0, 2.1], [1.5, 2.25], [1.9, 2.16], [2.3, 2.2]], { w: 0.016, seed: 6 }); hazardPlate(m, g, { u0: 0.61, u1: 1.49, y0: 2.92, y1: 3.12, o: 0.004 });
}

// A length of rough stones on the leaning face along places [u, o] of the edge, water on the right hand, from `low` up to `high`, both u => height.
function stones(m, line, low, high, { lean = LEAN, course, ...how }) {
  for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], { f, long } = between(ground(a), ground(b)), g = leaning(f, FACE, lean), P = (s, y) => g.at(s, -0.02, y), deep = (high(a[0]) + high(b[0]) - low(a[0]) - low(b[0])) / 2; stonesOn(m, [P(0, low(a[0])), P(long, low(b[0])), P(long, high(b[0])), P(0, high(a[0]))], { waver: 0.5, ...how, rows: Math.max(1, Math.round(deep / course)), seed: how.seed + i * 4.3 }); }
}

const STEPS = { head: [5.02, 3.33], foot: [0.05, 0.9], n: 13 }, FOOT = [31.9, -0.2], TOP = [37.7, -1.1];
function rubble(m) {
  const big = { course: 0.42, cell: 0.26, long: [0.2, 0.58], split: 0.3, gap: 0.035, out: 0.06, rough: 3, pale: 0.2, orange: 0.05, low: [1.8, 0x2b271c], tones: DARK, mortar: of('concrete', 0x4f483b), seed: 3 }; stones(m, INNER, SAND, (u) => Y(u) - 0.33, big); stones(m, [INNER.at(-1), CORNER], SAND, () => 3.1, { ...big, seed: 5 }); // and the turn at the root
  const side = lineAt([[FOOT[0], 0.72], [HEAD, 3.3], [TOP[0], 3.3]]), on = (t) => [FOOT[0] + (TOP[0] - FOOT[0]) * t, FOOT[1] + (TOP[1] - FOOT[1]) * t]; stones(m, [0, 0.33, 0.66, 1].map(on), SAND, side, { ...big, course: 0.34, lean: 0, pale: 0.35, seed: 8 }); // under the steps
  m.flat(F, [[37.7, -1.3, 3.3], [37.7, -0.77, -1.6], [37.7, -1.3, -1.6]], [-1, 0, 0], { ...of('concrete', 0x3f392e), whole: true }); // where the leaning face stands out past it
  stones(m, SEA.slice(1).reverse(), BED, (u) => Y(u) - 0.02, { course: 0.46, cell: 0.27, long: [0.35, 1.05], split: 0.35, gap: 0.014, out: 0.035, rough: 3, pale: 0.28, orange: 0.16, low: [1.9, 0x3a3324], lean: 0.06, tones: WORN, mortar: of('concrete', 0x857b6a), seed: 12 }); // the seaward wall, its stones bedded nearly flush
  stoneWall(m.mesh, ROOT.map(([u, o]) => [...ground([u, o]), LOW(u) - 0.03 + 0.3 * Math.max(0, (u - 68) / 3), 0.2]), { wide: 0.8, seed: 11, tones: WORN.map(lin), lean: 0.06, high: [0.28, 0.5], long: [0.25, 0.7] }, m.level);
}

function steps(m) {
  const { f } = between(ground(FOOT), ground(TOP)); quaySteps(m, f, { ...STEPS, o0: -1.15, o1: 0, look: of('concrete', 0x857a67), tread: of('concrete', 0x958a75), sides: [0], sea: { tide: [0.6, 1.9], much: 0.8, slime: 0x3b3c20, brown: 0x4b432f }, seed: 4 });
  m.flat(f, [[0.05, 0, -1.6], [0.05, -1.15, -1.6], [0.05, -1.15, 0.9], [0.05, 0, 0.9]], [-1, 0, 0], of('coursed', STEP_FOOT)); // the foot of the flight, mostly under the sand
  if (m.level > 1) for (let i = 1; i < 12; i++) { const s = 5.02 - (4.97 * (i - 0.5)) / 13, y = 3.33 - (2.43 * i) / 13; edgeStone(m, f, s, -0.05, y - 0.16, [0.42, 0.24, 0.2 + 0.05 * chance(i * 3.1)], { sharp: 0.3, lichen: 0.15, tones: HEADS, seed: i * 2.3 }); } // the rough stones along its open side
}

// The deck: brown-grey concrete worn smooth, its edge broken here and there, the lower ground at its root.
function deck(m) {
  const near = m.level > 1, look = of('concrete', 0x817a6d), skin = { ...look, whole: true, uv: (p) => [(p[0] - X) * F.t[0] + (p[2] - Z) * F.t[1], (p[0] - X) * F.n[0] + (p[2] - Z) * F.n[1]], color: near ? castStain(look, { much: 1.8, seed: 12 }) : look.color }, W = (u) => (u < 51 ? sea(u) : lineAt([[51, -8.4], [53, -8.9], [57.6, -8.5], [63.8, -8.75], [71, -6.5]])(u));
  const E = (u) => (u > 57.6 ? lineAt(ROOT.map(([a, b]) => [a, b + 0.36]))(u) : edge(u)), us = [...new Set([0, 2.1, 18.8, 20.2, 31.95, 33.2, 34.4, HEAD, HEAD + 0.02, 37.7, 57.2, 57.58, ...OUTER.map(([u]) => u), ...INNER.map(([u]) => u), ...(near ? Array.from({ length: m.level > 2 ? 114 : 57 }, (_, i) => (i + 1) / (m.level > 2 ? 2 : 1)) : SEA.slice(1).map(([u]) => u))])].filter((u) => u <= 57.58).sort((a, b) => a - b), n = m.level > 2 ? 14 : near ? 6 : 1;
  const lay = (list, top, w = E, e = W) => { for (let i = 1; i < list.length; i++) { const [a, b] = [list[i - 1], list[i]]; for (let k = 0; k < n; k++) { const P = (u, t) => [u, w(u) + (e(u) - w(u)) * t, top(u)]; m.flat(F, [P(a, k / n), P(b, k / n), P(b, (k + 1) / n), P(a, (k + 1) / n)], [0, 0, 1], skin); } } };
  m.flat(F, [[0, OUTER[0][1], FACE], [0, W(0), FACE], [SEA[0][0], SEA[0][1], FACE]], [0, 0, 1], skin); lay(us, Y); lay([57.58, 59, 61, 64, 66, 68.5, 71], LOW); const P = (u, o, y) => [u, o, y]; m.flat(F, [P(57.58, E(57.58), LOW(57.6)), P(57.58, W(57.58), LOW(57.6)), P(57.58, W(57.58), Y(57.58)), P(57.58, E(57.58), Y(57.58))], [1, 0, 0], skin); // the little drop across the root
  m.box(F, 57.3, 59.5, 0.1, 1.85, 2.8, 3.2, of('concrete', 0x9a8b72), { back: true }); // the great slab at the corner
  deckCrack(m, F, [[14, -2.0], [24.3, -2.2], [31, -2.6], [34.9, -2.9], [41, -3], [45, -2.93], [47.6, -2.92], [52, -3.1]], (u) => Y(u), { w: 0.02, seed: 2 }); deckCrack(m, F, [[20, -0.1], [20.9, -2.1]], (u) => Y(u), { w: 0.01, seed: 4 }); deckCrack(m, F, [[44.9, -2.93], [46.2, -5], [46.0, -7.8]], (u) => Y(u), { w: 0.01, seed: 6 });
  for (let i = 1; i < INNER.length; i++) { const { f, long } = between(ground(INNER[i - 1]), ground(INNER[i])); for (let s = 0.5 + chance(i); s < long - 0.3; s += 0.9 + 1.3 * chance(i * 3.3 + s)) { const u = INNER[i - 1][0] + ((INNER[i][0] - INNER[i - 1][0]) * s) / long; brokenEdge(m, f, s, 0.02, Y(u), { long: 0.18 + 0.4 * chance(i + s * 2), deep: 0.1 + 0.14 * chance(i * 2 + s), down: 0.05 + 0.1 * chance(i * 4 + s), seed: i * 3 + s }); } }
}

// The stones set on edge along the seaward brink: tall slabs near the end (P157), lower and rounder ones further in (P284, P910).
function brink(m) {
  for (let u = 2.55, i = 0; u < 50.5; i++) { const r = (k) => chance(i * 4.3 + k * 2.9), old = u > 17, l = old ? 0.45 + 0.5 * r(1) : 0.5 + 0.42 * r(1), h = old ? 0.38 + 0.36 * r(2) : 0.52 + 0.36 * r(2), a = u + l / 2, slope = (sea(a + 0.5) - sea(a - 0.5)); edgeStone(m, F, a, sea(a) + 0.3 + (old ? 0.12 * r(5) : 0), Y(a) - 0.08, [l * 1.04, 0.4 + 0.22 * r(3), h + 0.08], { turn: Math.atan(slope) + 0.3 * (r(4) - 0.5), sharp: old ? 0.25 + 0.3 * r(6) : 0.55 + 0.4 * r(6), lichen: 0.15 + 0.35 * r(7), tones: HEADS, seed: i + 1 }); u += l + (old ? 0.05 + 0.4 * r(8) ** 2 : 0.03); }
  const rim = lineAt(ROOT); for (let u = 59.7, i = 60; u < 70.6; i++) { const r = (k) => chance(i * 4.3 + k * 2.9), l = 0.3 + 0.45 * r(1), a = u + l / 2; edgeStone(m, F, a, rim(a) + 0.2 + 0.12 * r(2), LOW(a) - 0.2, [l, 0.32 + 0.2 * r(3), 0.25 + 0.1 * r(4)], { turn: 0.27 + 0.5 * (r(5) - 0.5), sharp: 0.2, lichen: 0.5, tones: HEADS, seed: i }); u += l + 0.02; } // and the worn heads of the root's wall, level with the ground
}

const on = ([u, o]) => [u, o, Y(u)], SEA_RAIL = [[2.5, -3.12], [4.06, -3.15], [6.2, -3.15], [8.3, -3.15], [10.3, -3.17], [12.4, -3.2], [14.6, -3.2], [16.5, -3.2], [18.5, -3.2], [20.6, -3.2], [22.8, -3.4], [24.6, -4.2], [25.5, -5.95], [27.5, -6.0], [29.5, -6.0], [31.5, -6.0], [33.5, -6.0], [35.5, -6.02], [37.5, -6.08], [39.5, -6.2], [41.5, -6.4], [43.5, -6.65], [45.5, -6.9], [47.5, -7.1], [49.6, -7.3]];
function rails(m) {
  const T = (posts, how) => tubeRail(m, F, posts.map(on), { look: GALVANISED, high: 1.03, mid: 0.5, r: 0.024, ...how }), bar = (a, b, look = GALVANISED, r = 0.024) => m.level > 0.5 && m.mesh.bar(F.at(...a), F.at(...b), r * (m.level < 2 ? 2 : 1), look, m.level > 2 ? 8 : 4), RUSTED = of('concrete', 0x6e4430);
  T(SEA_RAIL); T([[2.5, -3.12], [3.0, -1.18]]); T([[2.86, -0.62], [1.43, -0.46], [1.02, 0.14]]); T([[2.86, -0.62], [4.48, -0.7], [6.27, -0.65], [7.65, -0.77]]); bar([3, -1.18, Y(3) + 1.03], [2.86, -0.62, Y(3) + 1.03], RUSTED); bar([7.65, -0.77, Y(7) + 0.95], [8.35, -0.8, Y(8)]);
  if (m.level > 1) { const tape = [gloss(0xb8242a, 'red'), gloss(0xe8e6df)]; for (let i = 0; i < 8; i++) { const P = (t) => [3 - 0.14 * t, -1.18 + 0.56 * t, Y(3) + 0.52 - 0.05 * Math.sin(t * 3.1416)]; bar(P(i / 8), P((i + 1) / 8), tape[i % 2], 0.02); } } // the red and white bar across the way through
  T([[32.7, -1.3], [34.5, -1.75], [36.5, -2.1]]); const g = between(ground([32.7, -1.3]), ground([36.5, -2.1])).f; bar([36.5, -2.1, Y(36) + 1.03], [32.2, -0.95, Y(32) - 1.1]); bar([32.7, -1.3, Y(33) + 0.52], [32.45, -1.0, Y(33) - 1.05]); // behind the steps, and the handrail down them
  const low = (p) => [p[0], p[1], LOW(Math.max(57.6, p[0])) + (p[2] ?? 0)]; tubeRail(m, F, [low([58.5, 1.4, 0.12]), low([60.4, 1.2]), low([62.3, 1.3])], { look: GALVANISED, high: 1.0, mid: 0.5, r: 0.024 }); bar([62.2, 1.3, LOW(62) + 0.95], [61.3, 1.25, LOW(61)], RUSTED); // at the root's corner
  const box = (h, u, o, y) => { m.box(h, u - 0.11, u + 0.11, o - 0.08, o + 0.09, y + 0.52, y + 0.98, LAMP, { under: true, back: true }); if (m.level > 1) { m.box(h, u - 0.13, u + 0.13, o - 0.1, o + 0.14, y + 0.98, y + 1.01, LAMP, { under: true, back: true }); m.mesh.bar(h.at(u, o, y + 0.3), h.at(u, o, y + 0.55), 0.016, GALVANISED, 5); } }; for (const u of [16.5, 29.5, 39.5]) { const o = SEA_RAIL.find(([v]) => v === u)[1]; box(F, u, o + 0.1, Y(u)); } box(F, 1.06, 0.06, Y(1)); box(g, 0.14, 0, Y(33)); // the lamps' grey boxes
}

function fittings(m) {
  for (const [u, o] of [[2.1, -1.2], [31.0, -1.5], [42.6, -1.95]]) mushroomBollard(m, F, u, o, Y(u)); hornedPost(m, F, 0.75, -3.05, FACE, { turn: 1.25 });
  ringPlate(m, F, 48.6, -1.22, Y(48.6), { turn: 2.9 }); ringPlate(m, F, 44.3, -1.62, Y(44.3), { turn: 2.7, look: of('concrete', 0x5d3c2a), long: 0.3, wide: 0.2 }); ringPlate(m, F, 36.2, -2.3, Y(36.2), { turn: 2.8, look: of('concrete', 0x5d3c2a), paint: null, long: 0.28, wide: 0.2 });
  const harbour = (list, lean) => (u) => { const i = Math.max(1, list.findIndex(([v]) => v > u)), { f, long } = between(ground(list[i - 1]), ground(list[i])); return [leaning(f, FACE, lean), (Math.abs(u - list[i - 1][0]) * long) / Math.abs(list[i][0] - list[i - 1][0])]; }, out = harbour(OUTER, LEAN), inn = harbour(INNER, LEAN);
  [[3.3, 5], [10.5, 5], [20.5, 5], [28.2, 5]].forEach(([u, n], i) => tyreString(m, ...out(u), 0, Y(u), { n, seed: i * 3 + 1 })); [[40, 4], [49.6, 4]].forEach(([u, n], i) => tyreString(m, ...inn(u), 0.06, Y(u), { n, from: 0.4, seed: i * 3 + 20 }));
  const back = SEA.slice().reverse(), sw = (u) => { const i = back.findIndex(([v]) => v < u), { f, long } = between(ground(back[i - 1]), ground(back[i])); return [leaning(f, FACE, 0.06), ((back[i - 1][0] - u) * long) / (back[i - 1][0] - back[i][0])]; }; for (const [u, n] of [[6.3, 3], [14, 3]]) tyreString(m, ...sw(u), 0.02, Y(u), { n, from: 0.1, seed: u });
  pallets(m, F, 3.75, -2.1, Y(3.7), { high: 1, l: 1.0, w: 1.7, paints: [0x8d8069, 0x9a8c73], seed: 3 }); const y = Y(3.7) + 0.13; for (const [u, o, r, look, h = 0] of [[3.45, -2.78, 0.33, ORANGE], [3.5, -2.2, 0.28, WHITE], [3.55, -1.62, 0.27, WHITE], [3.75, -1.3, 0.28, ORANGE], [4.1, -2.5, 0.3, WHITE, 0.3], [4.15, -1.85, 0.3, ORANGE]]) ballBuoy(m, F, u, o, y + h, { r, look, turn: 3.3 + o, tilt: -0.1 });
  const RED = gloss(0xb02a28, 'red'); rimBuoy(m, F, 24.5, -4.9, Y(25) + 0.04, { r: 0.43, w: 0.55, turn: 0.5, look: RED }); rimBuoy(m, F, 25.9, -5.3, Y(26) + 0.04, { r: 0.45, w: 0.6, turn: -0.3, look: RED }); ballBuoy(m, F, 25.0, -5.45, Y(26) + 0.05, { r: 0.3, look: WHITE, turn: 2 }); ropeHeap(m, F, 25.9, -4.6, Y(26), [1.9, 1.5, 0.2], { many: 130, seed: 3 });
}

export const NEW_GRIMSBY_QUAY = [-1278, -5258];
export const newGrimsbyQuay = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const draw of [concrete, rubble, steps, deck, brink, rails, fittings]) draw(m); };
// The painted coat on its concrete (tools/scenery/quay_sea_wall.py, public/scenery/new-grimsby-quay.webp).
export function coatPieces() { const m = new Maker(new Mesh(), 3); m.coat = []; concrete(m); return m.coat; }
export const newGrimsbyCoat = () => coatOf(coatPieces(), { ...COAT, low: -3.1 });
