// Old Grimsby Quay, Tresco: a lane of concrete that runs down from the shore track on to the rocks, turns a corner there, and goes out 23 m into the harbour as a narrow pier with steps let into its northern side.
// Its line, widths and heights are the laser survey's. What stands on it is measured from P1318, P87, P1339, P377 (2012) and P920 (2009), whose cameras were moved a little so that they agree on its corners (mostly within 1 pixel of a few pixels a metre): the joints, the band along its edge, the two iron posts,
// the timbers at its end and the slope of the steps (P920). The surface, the lichen along the brink and the iron to make fast to are from P1356, the wall of big upright stones below the track from P708 (2018).
// Judged: the joints of the northern side, how the steps end under the tide, the wall of stones beyond what P708 shows, how far down the lane the concrete goes, everything under water. When it was built is not known: it always stands.
// Left out: people, and the boats alongside. u runs out along the pier, o across it to the south; heights are above mean sea level. The lane's corners are in world places.
import { Mesh } from '../mesh.js';
import { Frame, Maker, lin } from '../parts.js';
import { between, gloss, of } from '../kit/basics.js';
import { boulder, chance, packed } from '../kit.js';
import { castStain } from '../kit/concrete.js';
import { barCleat, blockQuay, quaySteps, underSteps } from '../kit/quaywalls.js';
import { coatOf } from '../kit/seawalls.js';
import { edgeStone } from '../kit/yardwalls.js';

const X = -568.35, Z = -5657.92, F = new Frame(X, Z, 0.8471, -0.5314), ground = ([u, o]) => { const [x, , z] = F.at(u, o, 0); return [x, z]; };
const uo = ([x, z]) => [(x - X) * F.t[0] + (z - Z) * F.t[1], (x - X) * F.n[0] + (z - Z) * F.n[1]];
const TOP = 2.42, END = 12.25, SOUTH = 1.53, NORTH = -1.55, INNER = -0.55, JOIN = -10.6, START = -12.7, HEAD = 5.9;
const STAIR = { head: [HEAD, TOP], foot: [10.1, -1.78], n: 21 }, stairLine = underSteps(STAIR);
// The lane: [x, z, height] of its northern brink from the pier's corner inland, and of its southern one.
const BRINK = [[...ground([JOIN, NORTH]), TOP], [-582.5, -5656.2, TOP], [-587.3, -5654.0, 2.75], [-591.2, -5651.9, 3.06], [-594.9, -5649.8, 3.08], [-607.9, -5640.9, 3.1], [-611.2, -5638.0, 3.1]];
const TRACK = [[-611.2, -5638.0, 3.1], [-614.6, -5635.0, 3.12], [-617.0, -5632.9, 3.3], [-619.6, -5630.7, 3.55], [-622.2, -5629.0, 3.8], [-631.9, -5623.6, 3.86]]; // the brink above the wall of stones
const BANK = [[...ground([START, SOUTH]), TOP], [-582.6, -5653.6, TOP], [-586.0, -5651.8, 2.62], [-589.9, -5649.3, 3.0], [-593.4, -5647.2, 3.08], [-596.6, -5645.0, 3.08], [-604.9, -5638.5, 3.1]];
const BANK_ON = [[-604.9, -5638.5, 3.1], [-611.8, -5632.4, 3.14], [-614.9, -5630.2, 3.34], [-617.6, -5628.2, 3.62], [-620.3, -5626.3, 3.82], [-630.0, -5619.4, 3.86]];
export const COAT = { long: 68, rows: [0, 7.2, 14.4, 21.6], wide: 3584, weed: 1.1, barnacles: 0.7 };

// Poured in lifts, so that faint level lines run through each bay, with a paler band along the brink.
const CAST = { high: 0.86, first: () => 2.06 + 2 * 0.86, band: false, holes: false, gap: 0.008, proud: 0.01, beam: 0.28, vary: [0.16, 0.45], patch: 0x8a7654, above: 3.4, low: -3, tone: 0xa0967f, sea: { drips: 0.7, lime: 0.45, gold: 0.3, spots: 0.25, black: [1.3, 0.1, 0.55] } };
function faces(m) {
  const run = [0, 0, 0], wall = (a, b, row, more) => { const { f, long } = between(a, b); blockQuay(m, f, { ...CAST, u0: 0, u1: long, row, from: run[row], ...more }); run[row] += long + 0.05; }, flat = { top: () => TOP }, line = (list, row, more) => { for (let i = 1; i < list.length; i++) { const [a, b] = [list[i - 1], list[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), top = (s) => a[2] + ((b[2] - a[2]) * s) / L; wall(a, b, row, { top, ...more, seed: more.seed + i }); } };
  wall(ground([START, SOUTH]), ground([END, SOUTH]), 0, { ...flat, joints: [-5.4, 1.85, 3.2].map((u) => u - START), seed: 2 });
  line([...BANK].reverse(), 0, { joints: [], seed: 20 });
  wall(ground([END, SOUTH]), ground([END, INNER]), 1, { ...flat, tone: 0x857b68, seed: 4 }); wall(ground([END, INNER]), ground([HEAD, INNER]), 1, { ...flat, tone: 0x8b816d, seed: 5 });
  wall(ground([END, NORTH]), ground([HEAD, NORTH]), 2, { top: Object.assign((s) => stairLine(END - s), { bends: stairLine.bends.map((u) => END - u) }), beam: 0, tone: 0x857b68, seed: 6 });
  wall(ground([HEAD, NORTH]), ground([JOIN, NORTH]), 2, { ...flat, joints: [2.7, 4.05, 11.3], tone: 0x90866f, seed: 7 }); line(BRINK, 2, { joints: [6.6], tone: 0x968c76, seed: 30 });
}

// The steps, and the post by their head.
const RUST = of('concrete', 0x6b4030), DARK_RUST = of('concrete', 0x46302a), ZINC = gloss(0x9aa1a3, 'grey', 120), WOOD = of('boards', 0x40352a);
function steps(m) {
  quaySteps(m, F, { ...STAIR, o0: NORTH, o1: INNER, sides: [NORTH], run: END, tread: of('concrete', 0x8f8672), look: of('concrete', 0x776d5b), sea: { tide: [0.6, 1.9], much: 0.8, slime: 0x3b4020, brown: 0x5b5138 }, seed: 5 });
  m.flat(F, [[END, NORTH, -3.2], [END, INNER, -3.2], [END, INNER, -1.78], [END, NORTH, -1.78]], [1, 0, 0], of('concrete', 0x4f4a38));
}

function fittings(m) {
  const thin = m.level > 2 ? 10 : 4, k = m.level < 1 ? 1.6 : 1, pole = (u, o, lo, hi, r, look) => m.mesh.bar(F.at(u, o, lo), F.at(u, o, hi), r * k, { ...look, whole: true }, thin);
  pole(11.4, INNER + 0.1, TOP, 4.25, 0.065, RUST); pole(END + 0.13, 0.3, -3.2, 4.66, 0.075, DARK_RUST); if (m.level < 1) return;
  pole(5.65, INNER - 0.12, TOP, 3.42, 0.028, ZINC); for (const [u, o] of [[1.3, -0.5], [11.0, 0]]) pole(u, o, TOP - 0.02, TOP + 0.17, 0.07, RUST);
  for (const u of [10.45, 11.0]) { m.box(F, u - 0.1, u + 0.1, SOUTH, SOUTH + 0.15, -3.1, TOP - 0.05, WOOD, { back: true }); if (m.level > 2) for (const y of [2.1, 0.9, -0.3]) m.mesh.bar(F.at(u, SOUTH + 0.14, y), F.at(u, SOUTH + 0.17, y), 0.022, RUST, 6); } // the timbers that boats lie against
  const e = between(BRINK[5], BRINK[6]); barCleat(m, e.f, 1.0, -0.36, 3.1, { look: RUST });
}

// The wall of big worn stones set on end below the track, and the boulders along the edge of the shingle from its corner on.
const SHINGLE = [0.3, 0.35, 0.6, 0.85, 1.15, 2.3], BEACH = [0x8d8270, 0x9c917e, 0x7c7263, 0xa79c88, 0x877a66, 0x958a79], WORN = BEACH.map(lin), STONES = [0x9a8c76, 0xa89a82, 0x8a7d69, 0xb3a68f, 0x92836c, 0x7f7464].map(lin), CREST = [[-632.6, -5623.2, 4.0], [-637, -5622.9, 4.05], [-641, -5622.6, 4.0], [-646.3, -5625.4, 4.0], [-650.2, -5628.0, 3.95], [-653.2, -5631.2, 3.95], [-654.3, -5635.2, 4.0], [-656.6, -5637.6, 3.95]];
function stones(m) {
  // one wall along a line that bends, so that its stones go round the corners
  const ways = TRACK.slice(1).map((b, i) => between(TRACK[i], b)), starts = [0]; for (const w of ways) starts.push(starts.at(-1) + w.long); const mean = between(TRACK[0], TRACK.at(-1)).f, part = (u) => Math.max(0, ways.findIndex((_, i) => u <= starts[i + 1] + 1e-6)), bend = { t: mean.t, n: mean.n, at: (u, o, y) => { const i = part(Math.min(u, starts.at(-1))); return ways[i].f.at(u - starts[i], o - 0.1 + 0.07 * (TRACK[0][2] - y), y); } };
  packed(m, bend, { u0: 0, u1: starts.at(-1), y0: SHINGLE[0] - 0.4, top: TRACK.map((p, i) => [starts[i], p[2] + 0.02]) }, { tones: STONES, look: of('rubble', 0x8a7f6d), mortar: of('concrete', 0x383228), size: [0.44, 0.58], big: 0.2, joint: 0.045, swell: 0.24, round: 1, vary: 0.3, grain: 0.06, lichen: { color: lin(0xb4ae98), much: 0.12 }, stain: { color: lin(0x6e5f4b), much: 0.3 }, skip: ways.map((w, i) => ({ u0: starts[i], u1: starts[i + 1], y0: -9, y1: Math.min(SHINGLE[i], SHINGLE[i + 1]) - 0.35 })), seed: 41 });
  for (let i = 1; i < TRACK.length; i++) { const [a, b] = [TRACK[i - 1], TRACK[i]], { f, long } = between(a, b);
    if (m.level > 1) for (let s = 0.2, j = 0; s < long - 0.2; j++) { const r = (n) => chance(i * 11 + j * 3.1 + n * 5.3), l = 0.34 + 0.4 * r(1); edgeStone(m, f, s + l / 2, -0.12, a[2] + ((b[2] - a[2]) * s) / long - 0.2, [l, 0.4 + 0.2 * r(2), 0.26 + 0.16 * r(3)], { turn: 0.4 * (r(4) - 0.5), sharp: 0.1, lichen: 0.25, tones: WORN, seed: i * 20 + j }); s += l + 0.03; } }
  if (m.level < 1) return;
  for (let i = 1; i < CREST.length; i++) { const [a, b] = [CREST[i - 1], CREST[i]], { f, long } = between(a, b); for (let s = 0.1, j = 0; s < long; j++) { const r = (n) => chance(i * 17 + j * 4.3 + n * 2.9), l = 0.6 + 0.75 * r(1); boulder(m, f, s + l / 2, 0.45 * (r(5) - 0.5), a[2] + ((b[2] - a[2]) * s) / long - 0.02 + 0.1 * r(7), [l, 0.6 + 0.4 * r(2), 0.55 + 0.35 * r(3)], 0.7 * (r(4) - 0.5), 300 + i * 20 + j, { tones: STONES, lichen: { color: lin(0xb4ae98), much: 0.2 }, square: 0.35, cut: 4 }); s += l * 0.96 + 0.25 * r(6) ** 3; } }
}

// The deck: concrete full of small stones, grey and worn paler where people walk; the lane above it is sandier. In strips from brink to bank.
function deck(m) {
  const near = m.level > 1, fine = m.level > 2, size = fine ? 0.6 : near ? 1.5 : 99, skin = (hex, seed) => { const l = of('concrete', hex); return { ...l, whole: true, color: near ? castStain(l, { much: 1.7, seed }) : l.color }; }, grey = skin(0xa39a88, 3), sandy = skin(0xb3a488, 8);
  const strip = (p, q, look) => { const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), M = Math.max(1, Math.round(Math.max(gap(p[0], q[0]), gap(p[1], q[1])) / size)), N = Math.max(1, Math.round(gap(p[0], p[1]) / size)), P = (a, b) => { const s = a / M, t = b / N, v = [0, 1, 2].map((k) => (p[0][k] * (1 - t) + p[1][k] * t) * (1 - s) + (q[0][k] * (1 - t) + q[1][k] * t) * s); return [...uo(v), v[2]]; }; for (let a = 0; a < M; a++) for (let b = 0; b < N; b++) m.flat(F, [P(a, b), P(a, b + 1), P(a + 1, b + 1), P(a + 1, b)], [0, 0, 1], look); };
  const at = (u, o) => [...ground([u, o]), TOP], rows = (list, look) => { for (let i = 1; i < list.length; i++) strip(list[i - 1], list[i], look); };
  rows([[at(END, INNER), at(END, SOUTH)], [at(HEAD, INNER), at(HEAD, SOUTH)]], grey); rows([[at(HEAD, NORTH), at(HEAD, SOUTH)], [at(JOIN, NORTH), at(JOIN, SOUTH)], [BRINK[1], BANK[0]], [BRINK[1], BANK[1]], ...[2, 3, 4].map((i) => [BRINK[i], BANK[i]]), [[-598.6, -5647.27, 3.085], BANK[5]], [BRINK[5], BANK[6]], [BRINK[6], [-608.3, -5635.4, 3.1]], [TRACK[1], BANK_ON[1]]], grey);
  rows([1, 2, 3, 4, 5].map((i) => [TRACK[i], BANK_ON[i]]), sandy); if (!fine) return;
  const gold = [0xb5792c, 0xa86f2a, 0xc08a3e], list = BRINK.slice(2); for (let i = 1; i < list.length; i++) { const [a, b] = [list[i - 1], list[i]], { f, long } = between(a, b); for (let j = 0; j < long * 5; j++) { const r = (n) => chance(i * 31 + j * 2.7 + n * 4.1), s = r(1) * long, o = -0.03 - 0.32 * r(2) ** 2, w = 0.03 + 0.09 * r(3), y = a[2] + ((b[2] - a[2]) * s) / long + 0.004; m.flat(f, Array.from({ length: 7 }, (_, n) => { const e = n * 0.898, q = w * (0.5 + 0.5 * r(10 + n)); return [s + 1.5 * q * Math.cos(e), Math.min(-0.005, o + 0.7 * q * Math.sin(e)), y]; }), [0, 0, 1], { ...of('concrete', gold[j % 3]), whole: true }); } } // lichen along the brink (P1356)
}

export const OLD_GRIMSBY_QUAY = [-595, -5644];
export const oldGrimsbyQuay = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const draw of [faces, steps, fittings, stones, deck]) draw(m); };
// The painted coat on its concrete (tools/scenery/quay_sea_wall.py, public/scenery/old-grimsby-quay.webp).
export function coatPieces() { const m = new Maker(new Mesh(), 3); m.coat = []; faces(m); return m.coat; }
export const oldGrimsbyCoat = () => coatOf(coatPieces(), { ...COAT, low: -3.1 });
