// Church Quay, Bryher, as it has been since it was rebuilt in the spring and summer of 2007 (its engineers' own news page, beckettrankine.com, 10 July 2007): a wall of cast blocks two metres long under a sloping beam, a flight of
// steps let into the corner at its end, rails set well back from the edge, and a deck that runs down towards the sea.
// Measured from P138, P139, P144 (April 2011) and P274 (September 2011): the cameras were solved together on the quay hut, the rails and the laser survey, mostly within 1 pixel. The rails and the lifebuoy close to: P633 (2013).
// Judged: the seaward side, which no photograph shows; the steps below the tide (the survey has their line, and P138 the handrail above them); how far the rail by the steps' landward end goes on behind the container; everything under water.
// Left out: the container (P138, P144), the skip (P274), the jeep, and the dinghy (P633).
// u runs along the quay from the land to the sea, o across it from the harbour face; heights are above mean sea level. The walls by the beach go on from it in world places.
import { Mesh } from '../mesh.js';
import { Frame, Maker } from '../parts.js';
import { between, gloss, of, turnedAt } from '../kit/basics.js';
import { castStain } from '../kit/concrete.js';
import { hoop } from '../kit/fittings.js';
import { tubeRail } from '../kit/metal.js';
import { blockQuay, eastMark, quaySteps, ringPlate, sagChain, underSteps, weepSlot } from '../kit/quaywalls.js';
import { coatOf } from '../kit/seawalls.js';

const X = -1911.5, Z = -4916.8, F = new Frame(X, Z, 0.8446, -0.5354), ground = ([u, o]) => { const [x, , z] = F.at(u, o, 0); return [x, z]; };
const uo = ([x, z]) => [(x - X) * F.t[0] + (z - Z) * F.t[1], (x - X) * F.n[0] + (z - Z) * F.n[1]], clamp = (v) => Math.min(1, Math.max(0, v));
const along = (table) => (u) => { let i = table.findIndex(([v]) => u < v); i = i < 0 ? table.length - 1 : Math.max(1, i); const [a, p] = table[i - 1], [b, q] = table[i]; return p + (q - p) * clamp((u - a) / (b - a)); };
const Y = along([[-1.15, 3.47], [0, 3.46], [4, 3.38], [8, 3.34], [24, 3.33], [28, 3.17], [36, 2.81], [48.05, 2.27]]); // the deck, as the survey has it

// The harbour face, its corner with the steps, and the seaward side.
const END = 48.05, SLOT = 44.75, HEAD = 36.7, FACE = 0.2, INNER = 1.9, OPEN = 0.45, NEAR = along([[30, FACE], [HEAD, 0.5]]), FAR = along([[9.06, 9.06], [16, 8], [END, 5.35]]);
const STAIR = { head: [HEAD, Y(HEAD)], foot: [43.9, -0.58], n: 24 }, stairLine = underSteps(STAIR);
// The walls on by the beach: [x, z, height of the edge]; they bend where two blocks meet.
const BEACH = [[...ground([-1.15, FACE]), 3.47], [-1915.0, -4913.1, 3.6], [-1920.05, -4904.7, 3.87], [-1921.25, -4899.25, 3.99]];
const MOOR = [19.6, 15.45, 11.3, 7.2, 3.1]; // the rings in the deck along the harbour edge, every second block
export const COAT = { long: 68, rows: [0, 7.6, 15.2], wide: 3584, weed: 1.5, barnacles: 0.8 };

const GREY = [0x97, 0x93, 0x88], DARK = [0x7a, 0x76, 0x6a], PALE = [0xb2, 0xb0, 0xa6], hex = (a, b, t) => a.reduce((s, v, i) => s * 256 + Math.round(v + (b[i] - v) * clamp(t)), 0);
const bed = along([[2, 2.6], [2.01, 2.42], [12.1, 2.42], [12.11, 2.5], [16.3, 2.5], [16.31, 2.62], [20.4, 2.62], [20.41, 2.72], [99, 2.72]]); // where the level courses end under the beam's band: they step with the blocks
const FACED = { above: 4.35, vary: [0.5, 0.6], patch: 0x6b5f45, beam: 0.43, high: 1.02, sea: { drips: 0.65, lime: 0.4, spots: 0.12, black: [1.9, -0.6, 0.5] } };
function harbourFace(m) {
  let run = 0; const wall = (a, b, more) => { const { f, long } = between(ground(a), ground(b)); blockQuay(m, f, { ...FACED, u0: 0, u1: long, from: run, ...more }); run += long; };
  const line = [[HEAD, NEAR(HEAD)], [30.1, FACE], [-1.15, FACE]], all = [34.7, 32.65, 28.55, 27.55, 26.5, 24.5, 22.42, 20.38, 19.35, 18.37, 16.33, 15.25, 14.24, 12.15, 10.05, 7.94, 6.99, 5.9, 3.83, 1.75];
  for (let i = 1; i < 3; i++) { const a = line[i - 1][0]; wall(line[i - 1], line[i], { top: Object.assign((s) => Y(a - s), { bends: [28, 24, 8, 4, 0].map((u) => a - u) }), joints: all.map((u) => a - u), first: (s) => bed(a - s), tone: (s) => hex(GREY, DARK, (a - s - 20) / 18), seed: i }); }
  const sides = [{ joints: [1.97], first: () => 2.69 }, { joints: [0.97, 2.96, 5.13, 7.2, 9.3], first: (s) => (s < 2.96 ? 2.69 : 3.13) }, { joints: [0.45, 2.45, 4.45], first: () => 3.15 }];
  sides.forEach((more, i) => { const [x, z, p] = BEACH[i], [v, w, q] = BEACH[i + 1], { f, long } = between([x, z], [v, w]); blockQuay(m, f, { ...FACED, u0: 0, u1: long, from: run, top: (s) => p + ((q - p) * s) / long, tone: hex(PALE, GREY, i ? 0 : 0.25), vary: [0.25, 0.3], sea: { ...FACED.sea, drips: 0.45 }, seed: 5 + i, ...more }); run += long; });
}
function seaEnd(m) {
  let run = 0; const wall = (a, b, more) => { const { f, long } = between(ground(a), ground(b)); blockQuay(m, f, { ...FACED, row: 1, tone: hex(GREY, DARK, 0.7), u0: 0, u1: long, from: run, ...more }); run += long + 0.1; };
  const level = { first: () => 1.72 }, back = (from, top, bends) => Object.assign((s) => top(from - s), { bends: bends.map((u) => from - u).sort((a, b) => a - b) });
  wall([END, FACE], [SLOT, FACE], { ...level, top: back(END, Y, []), joints: [1.65], seed: 11 }); wall([SLOT, FACE], [SLOT, INNER], { ...level, top: () => Y(SLOT), seed: 12 });
  wall([SLOT, INNER], [HEAD, INNER], { ...level, top: back(SLOT, Y, []), joints: [2.05, 4.1, 6.15], seed: 13 }); wall([SLOT, OPEN], [HEAD, OPEN], { top: back(SLOT, stairLine, stairLine.bends), first: () => 2.74, beam: 0, band: false, joints: [2.05, 4.1, 6.15], holes: false, seed: 14 });
  wall([END, FAR(END)], [END, FACE], { ...level, top: () => Y(END), joints: [1.55, 3.6], seed: 15 });
  for (const [a, b] of [[9.06, 16], [16, END]]) wall([a, FAR(a)], [b, FAR(b)], { top: Object.assign((s) => Y(a + ((b - a) * s) / Math.hypot(b - a, FAR(b) - FAR(a))), { bends: a < 16 ? [] : [8, 12, 20] }), first: (s) => bed(a + s), joints: Array.from({ length: 16 }, (_, i) => 1.6 + i * 2.05), tone: hex(GREY, DARK, 0.45), seed: 16 + a });
}

// The steps down the harbour corner, under the tide for most of the day, with the handrail that P138 shows.
const BLACK = gloss(0x1d2023, 'black', 110), ZINC = gloss(0x9aa1a3, 'grey', 150), RAIL = INNER + 0.14, BAY = 1.03, CORNER = 44.67;
function steps(m) {
  quaySteps(m, F, { ...STAIR, o0: OPEN, o1: INNER, sides: [OPEN], run: SLOT, tread: of('concrete', 0x8f8a7c), look: of('concrete', 0x7b7566), sea: { tide: [0.9, 2.2], much: 0.8, slime: 0x3b4020, brown: 0x5b5138 }, seed: 7 });
  const posts = Array.from({ length: 9 }, (_, i) => CORNER - i * BAY); tubeRail(m, F, [[CORNER + 0.15, FACE + 0.22], ...posts.map((u) => [u, RAIL])].map(([u, o]) => [u, o, Y(u)]), { look: BLACK, high: 0.98 });
  if (m.level < 1) return; const a = posts.at(-1), slope = (STAIR.head[1] - STAIR.foot[1]) / (STAIR.foot[0] - HEAD), hand = (u) => F.at(u, INNER - 0.08, Y(a) + 0.93 - slope * (u - a)), r = m.level > 1 ? 0.024 : 0.05, n = m.level > 2 ? 9 : 4; m.mesh.bar(F.at(a, RAIL, Y(a) + 0.96), hand(a + 0.12), r, BLACK, n); m.mesh.bar(hand(a + 0.12), hand(43.6), r, BLACK, n);
  if (m.level > 1) for (const u of [38.6, 40.3, 42, 43.5]) { const [x, y, z] = hand(u), [p, , q] = F.at(u, INNER, 0); m.mesh.bar([x, y, z], [p, y - 0.07, q], 0.012, BLACK, 6); }
}

// The rails down the middle of the deck, a chain across each gap between two lengths, the lifebuoy on its post, and the east mark on the quay's corner.
const ORANGE = gloss(0xe2511a, 'red', 120), LINE = (u) => 6.35 - 0.0475 * (u - 8), RUNS = [[34.55, 1.13, 5], [33.0, -1.15, 6], [25.2, -1.02, 8], [16.15, -1.01, 7]];
function rails(m) {
  for (const [u, by, n] of RUNS) tubeRail(m, F, Array.from({ length: n }, (_, i) => [u + i * by, LINE(u + i * by), Y(u + i * by)]), { look: BLACK, high: 0.98 });
  const b = 33.42, o = LINE(b), y = Y(b); if (m.level > 0.9) { m.mesh.bar(F.at(b, o, y), F.at(b, o, y + 1.35), m.level > 1 ? 0.032 : 0.07, ZINC, m.level > 2 ? 10 : 4); if (m.level > 1) m.mesh.lathe({ x: F.at(b, o, 0)[0], z: F.at(b, o, 0)[2], sides: m.level > 2 ? 12 : 6, rings: [[0.09, y], [0.09, y + 0.014], [0.04, y + 0.018]], ...ZINC }); }
  hoop(m, turnedAt(F, b, o - 0.12, 0.2), 0, y + 1.28, 0, 0.27, 0.115, () => ORANGE);
  if (m.level > 1) sagChain(m, F, [34.55, LINE(34.55), Y(34.5) + 0.86], [33.5, LINE(33.5), y + 0.75], { sag: 0.16 });
  eastMark(m, F, 47.8, 0.5, Y(47.8), { foot: 2.44 });
  const g = 26.3; if (m.level > 0.9) { m.box(F, g - 0.26, g + 0.26, LINE(g) - 0.2, LINE(g) + 0.2, Y(g), Y(g) + 0.42, gloss(0x1f4a36), { back: true }); m.box(F, g - 0.29, g + 0.29, LINE(g) - 0.23, LINE(g) + 0.23, Y(g) + 0.42, Y(g) + 0.47, gloss(0xa9aca4), { back: true, under: true }); } // a green box with a pale lid stands in the gap (P138, P144); what it holds no photograph says
}

// The deck in strips from edge to edge: [place on the harbour side, place on the other], each [x, z, height]; worn pale, with the joints of its casting across it.
const spot = (u, o) => [...ground([u, o]), Y(u)];
const STRIPS = [[spot(END, FACE), spot(END, FAR(END))], [spot(SLOT, FACE), spot(SLOT, FAR(SLOT))], null, [spot(SLOT, INNER), spot(SLOT, FAR(SLOT))], [spot(HEAD, INNER), spot(HEAD, FAR(HEAD))], null, [spot(HEAD, NEAR(HEAD)), spot(HEAD, FAR(HEAD))],
  ...[30.1, 28, 24, 20, 16, 12, 9.06, 4.5].map((u) => (u > 9 ? [spot(u, NEAR(u)), spot(u, FAR(u))] : [spot(u, NEAR(u)), [-1902.2, -4913.3, 3.45]])), [spot(-1.15, FACE), [-1906.1, -4912.4, 3.52]], [[-1913.6, -4914.6, 3.54], [-1911.1, -4910.7, 3.66]], [BEACH[1], [-1912.3, -4909.0, 3.7]], [[-1917.5, -4908.9, 3.74], [-1913.1, -4906.4, 3.77]], [BEACH[2], [-1914.1, -4903.0, 3.88]], [BEACH[3], [-1915.4, -4897.8, 4.06]], [[-1920.1, -4895.1, 4.16], [-1915.8, -4895.7, 4.25]], [[-1918.6, -4893, 4.3], [-1918.55, -4893, 4.3]]];
function deck(m) {
  const look = of('concrete', 0xa99b87), near = m.level > 1, skin = { ...look, whole: true, color: near ? castStain(look, { much: 0.95, seed: 9 }) : look.color }, size = near ? (m.level > 2 ? 0.7 : 1.6) : 99;
  for (let i = 1; i < STRIPS.length; i++) { const [p, q] = [STRIPS[i - 1], STRIPS[i]]; if (!p || !q) continue; const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), M = Math.max(1, Math.round(Math.max(gap(p[0], q[0]), gap(p[1], q[1])) / size)), N = Math.max(1, Math.round(gap(p[0], p[1]) / size));
    const P = (a, b) => { const s = a / M, t = b / N, v = [0, 1, 2].map((k) => (p[0][k] * (1 - t) + p[1][k] * t) * (1 - s) + (q[0][k] * (1 - t) + q[1][k] * t) * s); return [...uo(v), v[2]]; }; for (let a = 0; a < M; a++) for (let b = 0; b < N; b++) m.flat(F, [P(a, b), P(a, b + 1), P(a + 1, b + 1), P(a + 1, b)], [0, 0, 1], skin); }
  if (!near) return; const seam = { ...of('concrete', 0x857d6f), whole: true }, mark = (u) => { const a = u > HEAD && u < SLOT ? INNER : NEAR(u); m.flat(F, [[u, a, Y(u) + 0.004], [u, FAR(u), Y(u) + 0.004], [u + 0.018, FAR(u), Y(u) + 0.004], [u + 0.018, a, Y(u) + 0.004]], [0, 0, 1], seam); };
  for (let u = 12.15; u < END - 1; u += 4.1) mark(u); for (const u of MOOR) ringPlate(m, F, u, FACE + 0.32, Y(u), { turn: 1.2 }); const f = BEACH.slice(0, 3).map((a, i) => ({ ...between(a, BEACH[i + 1]), a, b: BEACH[i + 1] }));
  for (const [i, s] of [[0, 3.1], [1, 3.9], [1, 8.3], [2, 3.3]]) { const g = f[i]; ringPlate(m, g.f, s, -0.32, g.a[2] + ((g.b[2] - g.a[2]) * s) / g.long, { turn: 1.2 }); } // P139 has their yellow paint
  weepSlot(m, between(ground([0, FACE]), ground([-1.15, FACE])).f, 0.5, 0, { y0: 0.9, y1: 3.2 });
}

export const CHURCH_QUAY = [-1893, -4925];
const WALLS = [harbourFace, seaEnd];
export const churchQuay = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const draw of [...WALLS, steps, rails, deck]) draw(m); };
// The painted coat on its walls (tools/scenery/quay_sea_wall.py, public/scenery/church-quay.webp).
export function coatPieces() { const m = new Maker(new Mesh(), 3); m.coat = []; for (const draw of WALLS) draw(m); return m.coat; }
export const churchQuayCoat = () => coatOf(coatPieces(), { ...COAT, low: -3.1 });
