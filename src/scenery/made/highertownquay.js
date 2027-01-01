// Higher Town Quay, St Martin's, as it has been since the works of 2006 to 2008: a wall of cast blocks in front of the older quay, stepped with its slope, two flights of steps, the parapet on its seaward side, rails, and the mark at its end.
// Measured from P711 (2017), P844 (2018), P868 (2019), P870 (2016) and P705 (2017), whose five cameras were solved together on the quay and the laser survey, mostly within 2 pixels; close detail from P734 and P978, its seaward side from P881 (2017).
// Judged: which of the two gaps between mooring places holds the bollard, the joints across the deck, the older wall behind the rocks, how all of it goes on under water. Left out: paint sprayed on the seaward wall, vehicles, the blue container (in P711, P844 and P881, but gone from the survey of 2023).
// u runs from the seaward corner of the harbour face to the land, o out over the harbour; heights are above mean sea level.
import { Mesh } from '../mesh.js';
import { Frame, Maker } from '../parts.js';
import { between, gloss, mix, of, turnedAt } from '../kit/basics.js';
import { castStain, wallRing } from '../kit/concrete.js';
import { tubeRail } from '../kit/metal.js';
import { bulkBag, creels, growersCrates, pallets } from '../kit/quayside.js';
import { coatOf } from '../kit/seawalls.js';
import { blockQuay, framedMark, hookBollard, mooringNotch, mooringRing, quaySteps, seaBaulk, underSteps } from '../kit/quaywalls.js';

const X = 3085.95, Z = -5152.61, F = new Frame(X, Z, -0.95554, 0.29485), LONG = 48.5;
const Y = (u) => 2.036 + 0.04569 * u; // the deck, flat within 2 cm on the survey
const uo = (x, z) => [(x - X) * F.t[0] + (z - Z) * F.t[1], (x - X) * F.n[0] + (z - Z) * F.n[1]], ground = (u, o) => { const [x, , z] = F.at(u, o, 0); return [x, z]; };
const PALE = 0x9b978b, GREY = 0x7d796e, DARK = 0x615e54, ZINC = gloss(0x9aa1a3, 'grey', 150), DECKED = of('concrete', 0x8d887c);

// The harbour face: the block at its end, the recess with the steps, then bays of 2.345 m; the first whole course lies lower towards the sea, a pair of bays at a time.
const END = 1.31, HEAD = 10.67, FOOT = 3.1, LANDING = -1.6, DEEP = -1.77, BAY = 2.345, FIRST = 11.85;
const JOINTS = Array.from({ length: 21 }, (_, i) => FIRST + (i - 4) * BAY), MOORINGS = Array.from({ length: 8 }, (_, i) => 12.91 + i * 4.69);
const COURSES = [[16.54, 1.05], [21.23, 1.6], [30.61, 2.15], [35.3, 2.35], [39.99, 2.75], [42.3, 3.05], [99, 3.55]], course = (u) => COURSES.find(([to]) => u < to)[1];
const tone = (u) => mix([0x77, 0x73, 0x67], [0x9c, 0x97, 0x8a], Math.min(1, Math.max(0, (u - 10) / 28))).reduce((s, v) => s * 256 + v, 0);
const STAIR = { head: [HEAD, Y(HEAD)], foot: [FOOT, LANDING], n: 18 }, stairLine = underSteps(STAIR);
export const COAT = { long: 57, rows: [0, 7.6, 16.4, 22.3, 23.7], wide: 3584, weed: 2.1, barnacles: 1.1 };

function harbourFace(m) {
  const face = { top: Y, joints: JOINTS, first: course, tone, vary: [0.6, 0.85], above: 4.35, sea: { drips: 0.6, lime: 0.35, spots: 0.15, black: [2.1, -0.7, 0.5] } };
  blockQuay(m, F, { ...face, u0: 0, u1: END, from: 0, seed: 2 }); blockQuay(m, F, { ...face, u0: END, u1: HEAD, from: END, top: stairLine, first: () => 2.25, beam: 0, band: false, seed: 3 });
  blockQuay(m, F, { ...face, u0: HEAD, u1: LONG, from: HEAD, notches: MOORINGS, seed: 4 });
  const side = new Frame(...ground(END, 0), -F.n[0], -F.n[1]), back = new Frame(...ground(0, DEEP), F.t[0], F.t[1]);
  blockQuay(m, side, { u0: 0, u1: -DEEP, top: () => Y(END), first: () => 1.05, tone: GREY, from: 50, above: 4.35, seed: 5 });
  blockQuay(m, back, { u0: END, u1: HEAD, top: Y, joints: [3.85, 6.2, 8.55], first: () => 1.8, tone: 0x7c7261, row: 2, from: 17, above: 2.6, vary: [0.45, 0.9], patch: 0x6e5234, sea: { drips: 0.9, gold: 0.55, lime: 0.2 }, seed: 6 });
}

// The seaward end, and the flight that goes on down from it over the rocks.
const TOP = 7.5, REST = 10.5, ON = 11.35, WIDE = 2.15;
const flight = (v) => (v < TOP ? Y(0) : v < REST ? Y(0) - (1.736 * (v - TOP)) / (REST - TOP) : v < ON ? 0.3 : 0.3 - 0.661 * (v - ON));
const UPPER = { head: [TOP, Y(0)], foot: [REST, 0.3], n: 8 }, LOWER = { head: [ON, 0.3], foot: [15.6, flight(15.6)], n: 13 }, BENDS = [underSteps(UPPER).bends[0], ON - 0.001, ON, underSteps(LOWER).bends[0]], beneath = Object.assign((v) => (v < ON ? underSteps(UPPER) : underSteps(LOWER))(v), { bends: BENDS });
function seaEnd(m) {
  const E = new Frame(...ground(0, 0), F.n[0], F.n[1]), I = new Frame(...ground(WIDE, 0), -F.n[0], -F.n[1]), end = { row: 2, above: 2.1, tone: 0x8c8674, vary: [0.5, 0.7], first: () => 1.08, sea: { drips: 0.6, lime: 0.3, gold: 0.25 } };
  blockQuay(m, E, { ...end, u0: -TOP, u1: 0, top: () => Y(0), joints: [-5.8, -3.45, -1.1], notches: [-4.6, -1.35], from: 8.1, seed: 11 }); blockQuay(m, E, { ...end, u0: -15.6, u1: -TOP, top: Object.assign((o) => beneath(-o), { bends: BENDS.map((v) => -v) }), first: () => 2.28, beam: 0, band: false, joints: [-12.7, -11.4, -10.5, -9.25, -8.1], from: 0, seed: 12 });
  blockQuay(m, I, { ...end, u0: TOP - 0.1, u1: 15.6, top: beneath, first: () => 2.28, beam: 0, band: false, joints: [9.8, 12.1], from: 28, high: 1.2, seed: 13 });
  const wide = { o0: -WIDE, o1: 0, sides: [-WIDE, 0] }; quaySteps(m, I, { ...wide, ...UPPER, run: ON, seed: 3 }); quaySteps(m, I, { ...wide, ...LOWER, seed: 4 });
  for (const o of [-4.6, -1.35]) mooringNotch(m, E, o, 0, () => Y(0));
  const rail = WIDE - 0.12, line = [TOP - 0.1, 8.2, 9.3, 10.75].map((v) => [rail, -v, flight(v)]); tubeRail(m, F, line, { look: ZINC, high: 1.02 }); tubeRail(m, F, [[4.35, -7.55, Y(4)], [rail, -TOP + 0.1, Y(2)]], { look: ZINC, high: 1.02 });
}

// The steps let into the harbour face, with a baulk of timber along their edge, rings in the wall and a handrail down it.
function inSteps(m) {
  quaySteps(m, F, { ...STAIR, o0: DEEP, o1: 0, sides: [0], run: END, edge: of('concrete', 0xc9a032), seed: 7 });
  const slope = (Y(HEAD) - LANDING) / (HEAD - FOOT), along = (u) => [u, Y(HEAD) - 0.25 + slope * (u - HEAD)]; seaBaulk(m, F, along(HEAD + 0.42), along(FOOT + 0.3), 0, { high: 0.34, thick: 0.17 });
  const r = DEEP - 0.14, line = [[END - 0.14, -0.16], [END - 0.14, -1.0], [END - 0.14, r], ...[2.6, 4.0, 5.45, 6.9, 8.25, 9.65, 10.75, 11.25].map((u) => [u, r])]; tubeRail(m, F, line.map(([u, o]) => [u, o, Y(u)]), { look: ZINC, high: 1.1 });
  if (m.level < 1) return; const hand = (u) => [u, DEEP + 0.09, -0.82 + 0.553 * (u - 2.6)], R = m.level > 1 ? 0.024 : 0.05; m.mesh.bar(F.at(...hand(2.6)), F.at(...hand(HEAD)), R, ZINC, m.level > 2 ? 9 : 4); m.mesh.bar(F.at(...hand(HEAD)), F.at(11.25, r, Y(11.25) + 1.1), R, ZINC, m.level > 2 ? 9 : 4);
  if (m.level < 2) return; for (const u of [2.75, 4.4, 6.1, 7.7, 9.3]) { const [, o, y] = hand(u); m.mesh.bar(F.at(u, o, y), F.at(u, DEEP - 0.01, y - 0.06), 0.012, ZINC, 6); }
  for (const [u, y] of [[3.5, -0.72], [4.05, -0.72], [6.3, 0.55]]) mooringRing(m, F, u, DEEP, y); for (const [u, o] of [[0.3, -0.28], [5.1, DEEP - 0.22], [8.0, DEEP - 0.22]]) { const P = (i) => { const a = (i / 7) * Math.PI; return F.at(u - 0.09 * Math.cos(a), o, Y(u) + 0.15 * Math.sin(a)); }; for (let i = 0; i < 7; i++) m.mesh.bar(P(i), P(i + 1), 0.014, gloss(0x7a5a44, 'grey'), 6); } // staples let into the deck
}

// The seaward wall from the bank to the steps, [x, z, top]: seen from the sea, so drawn from its land end; its upper part is the parapet.
const WALL = [[3041, -5122.9, 5.3], [3044.3, -5123, 5.12], [3050.3, -5124.1, 4.85], [3054.2, -5125.1, 4.78], [3059.3, -5125.95, 4.7], [3062, -5128.4, 4.6], [3084.25, -5143.6, 3.38]], THICK = 0.75;
const INSIDE = wallRing(WALL.map(([x, z]) => uo(x, z)), -THICK).slice(WALL.length).reverse(); // its foot on the deck, [u, o], in the same order
function seaWall(m) {
  let run = 0; for (let i = 1; i < WALL.length; i++) {
    const [a, b] = [WALL[i - 1], WALL[i]], { f, long } = between(a, b), top = (s) => a[2] + ((b[2] - a[2]) * s) / long, cast = i === WALL.length - 1, joints = cast ? Array.from({ length: 11 }, (_, k) => long - 1.2 - k * BAY).filter((s) => s > 0.4).reverse() : long > 4 ? [long * 0.52] : [], sea = { drips: 0.75, lime: 0.35, gold: 0.2, spots: 0.3, black: [0.9, -0.5, 0.5] };
    const from = run, kit = { u0: 0, u1: long, top, joints, row: 1, from, above: 5.5, vary: [0.4, 0.5], sea, seed: 20 + i }; blockQuay(m, f, cast ? { ...kit, beam: 0.56, first: (s) => top(s) - 1.62, high: 1.22, tone: 0x8f8a7b } : { ...kit, beam: 0.5, first: (s) => top(s) - 2.9, high: 2.4, proud: 0.006, gap: 0.014, holes: false, tone: 0x85775f });
    const p = INSIDE[i - 1], q = INSIDE[i], inner = between(ground(...q), ground(...p)), over = (s) => b[2] + ((a[2] - b[2]) * s) / inner.long, deck = (s) => Y(q[0] + ((p[0] - q[0]) * s) / inner.long) - 0.05;
    blockQuay(m, inner.f, { u0: 0, u1: inner.long, top: over, base: deck, beam: 0, band: false, first: () => 9, high: 9, low: 0, proud: 0.012, gap: 0.016, holes: false, joints: Array.from({ length: 12 }, (_, k) => 2.3 * (k + 1)).filter((s) => s < inner.long - 0.4), tone: cast ? 0xa39e92 : 0x978f7f, vary: [0.35, 0.5], patch: 0x837a5c, row: 3, from: 0.3 + from, above: over, sea: { drips: 0.35, lime: 0.35, spots: 0.15, black: [-8, -9, 0] }, seed: 40 + i });
    if (!m.coat) m.flat(F, [[...uo(a[0], a[1]), a[2]], [...uo(b[0], b[1]), b[2]], [...q, b[2]], [...p, a[2]]], [0, 0, 1], { ...of('concrete', 0xb0aca0), whole: true, color: m.level > 1 ? castStain(of('concrete', 0xb0aca0), { much: 0.8, seed: i }) : of('concrete', 0xb0aca0).color });
    run += long; }
  // its blunt end, and the piece of wall from there to the steps
  const out = WALL.at(-1), inn = ground(...INSIDE.at(-1)), e = between([out[0], out[1]], inn); blockQuay(m, e.f, { u0: 0, u1: e.long, top: () => out[2], beam: 0.56, first: () => 1.76, high: 1.22, tone: 0x97928a, row: 1, from: 51, above: 5.5, seed: 31 });
  const s = between(inn, ground(WIDE, -TOP + 0.02)); blockQuay(m, s.f, { u0: 0, u1: s.long, top: () => Y(3.3), first: () => 1.08, tone: GREY, row: 1, from: 52.4, above: 5.5, seed: 32 });
}

// The deck: cast in slabs, a beam's breadth along the harbour edge.
function deck(m) {
  const near = m.level > 1, skin = { ...DECKED, whole: true, uv: (p) => [(p[0] - X) * F.t[0] + (p[2] - Z) * F.t[1], (p[0] - X) * F.n[0] + (p[2] - Z) * F.n[1]], color: near ? castStain(DECKED, { much: 0.75, seed: 9 }) : DECKED.color };
  const edge = (pts, [a, p], [b, q]) => { const d = ([u, o]) => (b - a) * (o - p) - (q - p) * (u - a), out = []; pts.forEach((v, i) => { const w = pts[(i + 1) % pts.length], s = d(v), t = d(w); if (s >= 0) out.push(v); if (s >= 0 !== t >= 0) out.push(v.map((x, k) => x + ((w[k] - x) * s) / (s - t))); }); return out; }; // what lies to the left of the line from a to b
  const N = INSIDE.length, lines = [[INSIDE[0], INSIDE[N - 3]], [INSIDE[N - 2], INSIDE[N - 1]], [uo(3034.6, -5138), uo(3035.2, -5123)]].map(([a, b]) => { const c = [20, -4], s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return s > 0 ? [a, b] : [b, a]; });
  const piece = (a, b, p, q) => { let r = [[a, p], [b, p], [b, q], [a, q]]; for (const [s, t] of lines) if (r.length > 2) r = edge(r, s, t); if (r.length > 2) m.flat(F, r.map(([u, o]) => [u, o, Y(u)]), [0, 0, 1], skin); };
  const cuts = near ? MOORINGS.flatMap((u) => [u - 0.375, u + 0.375]) : [], far = 56, step = near ? 1.2 : 99, us = [0, END, HEAD, LONG, far, ...cuts, ...(near ? [0.35] : []), ...(near ? Array.from({ length: 46 }, (_, i) => i * step) : [])].filter((u) => u <= far).sort((a, b) => a - b), os = [0, -0.35, DEEP, -4.9, ...(near ? [-0.54, -3.3, -6.5, -TOP, -9.5, -11.5, -13.5, -16] : [-TOP]), -19].sort((a, b) => b - a), end = [[-4.6], [-1.35]].flatMap(([o]) => [o - 0.375, o + 0.375]);
  for (let i = 1; i < us.length; i++) { const [a, b] = [us[i - 1], us[i]], u = (a + b) / 2; if (b - a < 0.003) continue; const list = near && b <= 0.351 ? [...os, ...end].sort((p, q) => q - p) : os;
    for (let k = 1; k < list.length; k++) { const [q, p] = [list[k - 1], list[k]], o = (p + q) / 2; if (q - p < 0.003 || (u > END && u < HEAD && o > DEEP) || (o < -TOP && u < WIDE) || (near && o > -0.35 && MOORINGS.some((n) => Math.abs(n - u) < 0.375)) || (near && u < 0.35 && (Math.abs(o + 4.6) < 0.375 || Math.abs(o + 1.35) < 0.375))) continue;
      if (o < -TOP && a < WIDE && b > WIDE) { piece(WIDE, b, p, q); continue; } if (u > LONG && o > -0.9) { const c = -0.1 * (u - LONG); piece(a, b, p, Math.min(q, c)); continue; } piece(a, b, p, q); } }
  if (!near) return; for (const u of MOORINGS) mooringNotch(m, F, u, 0, Y); hookBollard(m, F, 28.03, -0.8, Y, { turn: -0.9, box: [27.78, 28.88, -1.36, -0.07] });
  const seam = of('concrete', 0x6f6b62), wide = 0.007, mark = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(-(q[1] - p[1]) / l) * wide, ((q[0] - p[0]) / l) * wide]; m.flat(F, [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]].map(([u, o]) => [u, o, Y(u) + 0.003]), [0, 0, 1], { ...seam, whole: true }); }, reach = (u) => { for (let i = 1; i < N; i++) { const [a, p] = INSIDE[i - 1], [b, q] = INSIDE[i]; if (u <= a && u >= b) return p + ((q - p) * (u - a)) / (b - a); } return -TOP; };
  for (let i = 0; i < 8; i++) { const u = FIRST + i * 2 * BAY; mark([u, 0], [u, reach(u)]); } mark([HEAD, -0.54], [LONG, -0.54]); mark([END + 0.2, -4.9], [LONG, -4.9]);
  for (const [u, o] of [[30.9, -2], [28.9, -2.05]]) { const [x, y, z] = F.at(u, o, Y(u) + 0.004); m.mesh.lathe({ x, z, sides: m.level > 2 ? 18 : 8, rings: [[0.115, y - 0.01], [0.115, y + 0.003], [0.1, y + 0.005]], ...ZINC }); }
}

// The walk beside the parapet, railed off, with its signs; the mark; and what lies about at the land end.
function fittings(m) {
  const walk = Array.from({ length: 11 }, (_, i) => { const u = 14.9 + i * 1.28; return [u, -9 - 0.3 * (u - 14.9), Y(u)]; }); tubeRail(m, F, walk, { look: ZINC, high: 1.05 });
  framedMark(m, F, 0.66, -0.73, Y(0.66), { high: 4.97, tall: 0.74 });
  if (m.level < 1) return; const a = INSIDE.at(-1), b = INSIDE.at(-2), { f } = between(ground(...a), ground(...b)), at = (u) => Math.hypot(u - a[0], ((u - a[0]) * (b[1] - a[1])) / (b[0] - a[0]));
  const BLUE = gloss(0x1f4f94), WHITE = gloss(0xe8eae8), s = at(13.4), t = at(14.1); m.box(f, s - 0.21, s + 0.21, 0.0, 0.02, 3.13, 3.72, WHITE); m.box(f, t - 0.24, t + 0.24, 0.0, 0.02, 3.2, 3.68, gloss(0xd9b548)); if (m.level > 1) {
    m.box(f, s - 0.18, s + 0.18, 0.02, 0.023, 3.16, 3.33, BLUE); m.flat(f, Array.from({ length: 18 }, (_, i) => [s + 0.17 * Math.cos(i * 0.349), 0.024, 3.52 + 0.17 * Math.sin(i * 0.349)]), [0, 1, 0], BLUE);
    const man = (pts) => m.flat(f, pts.map(([x, y]) => [s + x, 0.027, 3.52 + y]), [0, 1, 0], WHITE); man(Array.from({ length: 8 }, (_, i) => [0.022 * Math.cos(i * 0.785), 0.105 + 0.022 * Math.sin(i * 0.785)])); man([[-0.028, -0.02], [0.028, -0.02], [0.034, 0.07], [-0.034, 0.07]]); man([[-0.075, -0.125], [-0.045, -0.125], [0.014, -0.02], [-0.028, -0.02]]); man([[0.04, -0.125], [0.07, -0.125], [0.028, -0.02], [-0.008, -0.02]]); man([[-0.07, -0.005], [-0.052, -0.012], [-0.02, 0.06], [-0.034, 0.07]]); man([[0.052, -0.012], [0.07, -0.005], [0.034, 0.07], [0.02, 0.06]]);
    for (const [y, w] of [[3.28, 0.13], [3.235, 0.15], [3.19, 0.1]]) m.box(f, s - w, s + w, 0.023, 0.025, y, y + 0.022, WHITE); for (const [y, w] of [[3.59, 0.17], [3.52, 0.2], [3.45, 0.19], [3.38, 0.2], [3.31, 0.14]]) m.box(f, t - w, t + w, 0.02, 0.022, y, y + 0.03, gloss(0x2a2a26)); }
  // the narrow store by the bank, its door of boards (P705)
  const k = turnedAt(F, 54.4, -5.4, 0.2), y = 4.45, WALLS = of('concrete', 0xa9a595), DOOR = of('boards', 0x8b7f6c); m.box(k, -0.78, -0.62, -0.95, 0, y - 0.2, y + 2.15, WALLS, { back: true }); m.box(k, 0.66, 0.78, -0.95, 0, y - 0.2, y + 2.15, WALLS, { back: true }); m.box(k, -0.78, 0.78, -0.95, 0.03, y + 2.07, y + 2.2, WALLS, { under: true, back: true }); m.box(k, -0.62, 0.66, -0.95, -0.86, y - 0.2, y + 2.07, WALLS); m.box(k, -0.62, 0.66, -0.07, -0.03, y, y + 1.62, DOOR, { back: true });
  if (m.level > 1) { for (const [i, c] of [[-0.35, 0xe2e0da], [0.0, 0x3c5a66], [0.3, 0xd6d8d4]]) m.box(k, i - 0.14, i + 0.14, -0.5, -0.1, y + 1.62, y + 1.9, of('render', c)); m.box(k, -0.62, 0.66, -0.8, -0.1, y + 1.58, y + 1.62, DOOR); for (let i = 1; i < 9; i++) m.box(k, -0.62, 0.66, -0.032, -0.027, y + i * 0.18, y + i * 0.18 + 0.008, of('boards', 0x4b4338)); m.box(k, 0.48, 0.56, -0.03, -0.005, y + 0.9, y + 1.0, gloss(0x3a3a38, 'black')); }
  if (m.level < 1) return; const c = Y(41) - 0.01; creels(m, F, 41.2, -11.2, c, { n: [3, 2, 3], seed: 4 }); creels(m, F, 43.3, -11.5, Y(43.3) - 0.01, { n: [2, 2, 2], seed: 9 }); pallets(m, F, 46.3, -11.0, Y(46.3) - 0.01, { high: 5, turn: 0.3, seed: 3 }); growersCrates(m, F, 48.2, -10.6, Y(48.2), { high: 3, seed: 5 }); bulkBag(m, F, 56.2, -5.9, 4.62, { seed: 2 });
}

// The land end of the harbour face, where it goes into the bank.
function root(m) { const { f, long } = between(ground(LONG, 0), [3035.3, -5136.9]); blockQuay(m, f, { u0: 0, u1: long, top: (s) => 4.26 + (0.22 * s) / long, first: () => 3.55, tone: PALE, holes: false, from: 52.2 - 0.2, above: 4.6, seed: 50 }); }

export const HIGHER_TOWN_QUAY = [3062, -5138];
const WALLS = [harbourFace, seaEnd, seaWall, root];
export const higherTownQuay = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const draw of [...WALLS, inSteps, deck, fittings]) draw(m); };
// The painted coat on its walls (tools/scenery/quay_sea_wall.py, public/scenery/higher-town-quay.webp).
export function coatPieces() { const m = new Maker(new Mesh(), 3); m.coat = []; for (const draw of WALLS) draw(m); return m.coat; }
export const higherTownCoat = () => coatOf(coatPieces(), { ...COAT, low: -3.1 });
