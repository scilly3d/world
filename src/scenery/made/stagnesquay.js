// The quay at Porth Conger, St Agnes, as it has been since the works of 2006 to 2008: a long slope of cast blocks that runs down into the sea, a wall along its seaward side that turns off by the head and runs up to the rocks on five buttresses, two lines of rails, and a green mark at its end.
// Measured from P264 (2008), P1747 (2011), P263 (2012) and P90 (from the air, no date), whose four cameras were solved together on the quay and the laser survey, mostly within 2 pixels; where P263 and the survey differ on the landward half (0.6 m across), the survey and P90 are followed.
// Judged: the joints on the walls towards the sea, how the walls go on under water, the lower landing at the harbour corner, which P90 shows only through water. Left out: four dark stakes on that landing, trolleys and luggage.
// u runs down the slope from the land along the harbour edge, o out over the harbour; heights are above mean sea level.
import { Mesh } from '../mesh.js';
import { Frame, Maker } from '../parts.js';
import { between, gloss, mix, of, turnedAt } from '../kit/basics.js';
import { castStain, wallRing } from '../kit/concrete.js';
import { lifebuoy } from '../kit/fittings.js';
import { highBench } from '../kit/furniture.js';
import { tubeRail } from '../kit/metal.js';
import { coatOf } from '../kit/seawalls.js';
import { blockQuay, buttresses, framedMark, mooringNotch } from '../kit/quaywalls.js';

const X = -1619.92, Z = 1442.57, F = new Frame(X, Z, 0.9685, -0.2491), ground = ([u, o]) => { const [x, , z] = F.at(u, o, 0); return [x, z]; };
const TABLE = [[-8, 4.93], [-4, 4.57], [0, 4.25], [4, 3.97], [8, 3.68], [11, 3.45], [53.2, -0.72], [99, -0.74]];
const Y = (u) => { const i = Math.max(1, TABLE.findIndex(([v]) => u < v)), [a, p] = TABLE[i - 1], [b, q] = TABLE[i]; return p + ((q - p) * (Math.max(u, -8) - a)) / (b - a); }; // the slope, as the survey has it
const TOP = (u) => Math.max(0.71, Math.min(3.1, 3.1 - 0.0885 * (u - 28))), END = 57.5, FROM = -8;
const BAY = 1.948, MOORINGS = Array.from({ length: 7 }, (_, i) => 21.7 + i * 2 * BAY), JOINTS = Array.from({ length: 34 }, (_, i) => 21.7 - BAY / 2 + (i - 14) * BAY).filter((u) => u > FROM && u < END);
const PALE = 0x9d998e, GREY = 0x827e74, DARK = 0x585449, BLACKED = gloss(0x25272a, 'black', 150);
const LAND = 54.6, INNER = -1.35, LOW = -1.9; // the lower landing at the harbour corner

// The line down the middle of the seaward wall, [u, o]: its end in the sea, the bend, and where it dies into the rocks.
const WIDE = 0.78, LINE = [[END, -5.26], [27.6, -5.26], [15.2, -16.2]], sea = wallRing(LINE, WIDE / 2).slice(3).reverse(), deckward = wallRing(LINE, -WIDE / 2).slice(3).reverse(), ALONG = Math.hypot(12.4, 10.94);
const EDGE = [[FROM, -8.3], [-1.2, -7.6], [4, -6.5], [24.45, -6.5]]; // the slope's landward side, as far as the wall
export const COAT = { long: 68, rows: [0, 8.1, 14.6, 19, 25.5], wide: 3584, weed: 1.0, barnacles: 0.6, green: { top: 1.2, rows: [0] }, washed: MOORINGS.map((u, i) => [0, u - FROM, Y(u) - 0.9, Y(u) - [2, 2.3, 2.2, 2.9, 3, 2.6, 2][i], [0.2, 0.45, 0.55, 1, 1, 0.5, 0.3][i]]) };

function harbourFace(m) {
  const tone = (u) => mix([0x94, 0x90, 0x84], [0x78, 0x74, 0x68], Math.min(1, Math.max(0, (u - 20) / 25))).reduce((s, v) => s * 256 + v, 0);
  const face = { top: Y, joints: JOINTS, first: (u) => Y(u) - 1.04, high: 0.86, beam: 0.32, tone, vary: [0.45, 0.5], patch: 0x6b624c, above: 5, sea: { drips: 0.5, lime: 0.4, spots: 0.15, black: [-8, -9, 0] } };
  blockQuay(m, F, { ...face, u0: FROM, u1: LAND, from: 0, notches: MOORINGS, seed: 2 });
  const back = new Frame(...ground([0, INNER]), F.t[0], F.t[1]);
  blockQuay(m, back, { ...face, u0: LAND, u1: END, from: LAND - FROM, seed: 3 }); blockQuay(m, new Frame(...ground([LAND, 0]), -F.n[0], -F.n[1]), { ...face, top: () => Y(LAND), first: () => -1.76, u0: 0, u1: -INNER, row: 3, from: 40, above: 1, seed: 4 });
  blockQuay(m, F, { ...face, u0: LAND, u1: END, top: () => LOW, first: () => LOW - 0.1, beam: 0, band: false, row: 3, from: 42, above: 1, seed: 5 });
  const end = between(ground([END, 0]), ground([END, sea[0][1]])); blockQuay(m, end.f, { ...face, u0: 0, u1: -INNER, top: () => LOW, first: () => LOW - 0.1, beam: 0, band: false, joints: [], row: 3, from: 46, above: 1, seed: 6 });
  blockQuay(m, end.f, { ...face, u0: -INNER, u1: -deckward[0][1], top: () => Y(END), first: () => -1.76, joints: [3], row: 3, from: 48, above: 1, seed: 7 }); blockQuay(m, end.f, { ...face, u0: -deckward[0][1], u1: end.long, top: () => TOP(END), first: () => -0.6, joints: [], row: 3, from: 52, above: 1, tone: DARK, seed: 8 });
}

// The seaward wall: dark and stained outside, grey towards the slope, its top worn pale.
function seaWall(m) {
  const out = { high: 1.25, beam: 0, band: false, holes: false, proud: 0.014, gap: 0.016, tone: DARK, vary: [0.35, 0.8], patch: 0x66523a, row: 1, above: 3.3, sea: { drips: 0.85, lime: 0.35, gold: 0.35, spots: 0.2, black: [0.9, -0.5, 0.4] } };
  const inn = { ...out, tone: 0x8f8c83, vary: [0.25, 0.4], patch: 0x77715c, row: 2, low: 0, sea: { drips: 0.3, lime: 0.3, spots: 0.1, black: [-8, -9, 0] } }, every = (long, by, at = by) => Array.from({ length: 30 }, (_, i) => at + i * by).filter((s) => s < long - 0.5);
  const a = between(ground(sea[0]), ground(sea[1])), b = between(ground(sea[1]), ground(sea[2])); blockQuay(m, a.f, { ...out, u0: 0, u1: a.long, top: Object.assign((s) => TOP(sea[0][0] - s), { bends: [sea[0][0] - 55] }), first: (s) => TOP(sea[0][0] - s) + 0.02, joints: every(a.long, 2 * BAY, 2.6), from: 0, seed: 11 });
  blockQuay(m, b.f, { ...out, u0: 0, u1: b.long, top: () => 3.1, first: () => 3.12, tone: 0x716e66, joints: every(b.long, 2 * BAY), from: a.long, seed: 12 });
  const c = between(ground(deckward[1]), ground(deckward[0])), to = (s) => deckward[1][0] + s; blockQuay(m, c.f, { ...inn, u0: 0, u1: c.long, top: Object.assign((s) => TOP(to(s)), { bends: [55 - deckward[1][0]] }), base: (s) => Y(to(s)) - 0.06, first: () => 9, high: 12, low: -9, joints: every(c.long, 2 * BAY), from: 0, seed: 13 });
  const d = between(ground(deckward[2]), ground(deckward[1])); blockQuay(m, d.f, { ...inn, u0: 0, u1: d.long, top: () => 3.1, base: () => -1, first: () => 9, high: 12, low: -9, tone: 0x7d7a72, joints: every(d.long, 2.7, 1.35), from: c.long, seed: 14 });
  if (m.coat) return; const pale = of('concrete', 0xb5b1a5), lid = { ...pale, whole: true, color: m.level > 1 ? castStain(pale, { much: 0.8, seed: 3 }) : pale.color };
  const tops = [[sea[0], deckward[0], TOP(END)], [[55, sea[0][1]], [55, deckward[0][1]], TOP(55)], [sea[1], deckward[1], 3.1], [sea[2], deckward[2], 3.1]]; for (let i = 1; i < 4; i++) { const [p, q, y] = tops[i - 1], [r, s, h] = tops[i], n = m.level > 1 ? 8 : 1, P = ([a1, b1], [a2, b2], t, e) => [a1 + (a2 - a1) * t, b1 + (b2 - b1) * t, y + (h - y) * t + e]; for (let k = 0; k < n; k++) m.flat(F, [P(p, r, k / n, 0.004), P(p, r, (k + 1) / n, 0.004), P(q, s, (k + 1) / n, 0.004), P(q, s, k / n, 0.004)], [0, 0, 1], lid); }
  buttresses(m, d.f, Array.from({ length: 5 }, (_, i) => d.long - 2.55 - i * 1.36), { top: 2.9, foot: -1, out: 1.55, seed: 5 });
}

// The side of the slope towards the land, seen from the path and over the pool behind the wall.
function landSide(m) {
  for (let i = EDGE.length - 1, run = 0; i > 0; i--) { const { f, long } = between(ground(EDGE[i]), ground(EDGE[i - 1])), u = (s) => EDGE[i][0] + ((EDGE[i - 1][0] - EDGE[i][0]) * s) / long; blockQuay(m, f, { u0: 0, u1: long, top: (s) => Y(u(s)), first: (s) => Y(u(s)) + 0.02, beam: 0, band: false, high: 1.3, holes: false, proud: 0.012, gap: 0.014, low: 0, joints: Array.from({ length: 9 }, (_, k) => 2.6 * (k + 1)).filter((s) => s < long - 0.4), tone: GREY, vary: [0.3, 0.5], row: 3, from: run, above: 5, sea: { drips: 0.5, lime: 0.35, spots: 0.2, black: [0.6, -0.4, 0.4] }, seed: 30 + i }); run += long; }
}

// The concrete's skirt towards the grass at the root, which the ground comes up over.
function skirt(m) { const l = { ...of('concrete', 0x98948a), whole: true }; if (!m.coat) for (let i = 1; i < 3; i++) { const [[a, p], [b, q]] = [EDGE[i - 1], EDGE[i]]; m.flat(F, [[a, p, Y(a) - 0.01], [b, q, Y(b) - 0.01], [b - (i > 1 ? 0.3 : 0.1), q - 1.1, Y(b) - 0.24], [a - (i > 2 ? 0.3 : 0.1), p - 1.1, Y(a) - 0.24]], [0, 0, 1], l); } }

// The slope itself: cast in bays, clean and pale where only feet go, brown with weed where the tide comes, ochre along the edge; a strip along the wall in a paler cast.
function slope(m) {
  const near = m.level > 1, skin = (hex, seed) => ({ ...of('concrete', hex), whole: true, uv: (p) => [(p[0] - X) * F.t[0] + (p[2] - Z) * F.t[1], (p[0] - X) * F.n[0] + (p[2] - Z) * F.n[1]], color: near ? castStain(of('concrete', hex), { much: 0.75, tide: [-0.75, 2.1], slime: 0x4d5228, brown: 0x6a5c41, seed }) : of('concrete', hex).color });
  const clean = skin(0xa39f93, 9), strip = skin(0xb0ac9f, 10), gold = of('concrete', 0xa58a50).color, ochre = { ...clean, color: near ? ([x, y, z]) => { const u = (x - X) * F.t[0] + (z - Z) * F.t[1], o = (x - X) * F.n[0] + (z - Z) * F.n[1], k = Math.max(0, Math.min(1, (u - 29) / 6, (54 - u) / 6)) * Math.max(0, 1 + o / 1.5) ** 1.5 * (0.45 + 0.35 * Math.sin(u * 1.9) * Math.sin(u * 0.73 + 1) + 0.2 * Math.sin(u * 4.3)), c = clean.color([x, y, z]); return c.map((v, i) => v + (gold[i] - v) * k); } : clean.color };
  const edge = (u) => { const i = Math.max(1, EDGE.findIndex(([v]) => u < v)), [a, p] = EDGE[i - 1], [b, q] = EDGE[i]; return p + ((q - p) * (u - a)) / (b - a); }, land = (u) => (u < EDGE.at(-1)[0] ? edge(u) : u < deckward[1][0] ? -6.5 + ((deckward[1][1] + 6.5) * (u - EDGE.at(-1)[0])) / (deckward[1][0] - EDGE.at(-1)[0]) : deckward[0][1]);
  const cuts = near ? MOORINGS.flatMap((u) => [u - 0.3, u + 0.3]) : [], us = [FROM, 0, 11, 28, 53.2, LAND, END, ...EDGE.map(([u]) => u), deckward[1][0], ...cuts, ...(near ? Array.from({ length: 65 }, (_, i) => FROM + i) : [])].filter((u) => u <= END).sort((a, b) => a - b), notched = (u) => near && MOORINGS.some((n) => Math.abs(n - u) < 0.3);
  const lay = (a, b, [p, q], [r, s], l) => m.flat(F, [[a, p, Y(a)], [b, r, Y(b)], [b, s, Y(b)], [a, q, Y(a)]], [0, 0, 1], l);
  for (let i = 1; i < us.length; i++) { const [a, b] = [us[i - 1], us[i]], u = (a + b) / 2; if (b - a < 0.003) continue; const lip = u > LAND ? INNER : notched(u) ? -0.3 : 0, paint = u > 31 && u < LAND; // across: the edge, the middle, the strip by the wall
    const rows = [lip, ...(near && paint ? [-0.4, -0.85, -1.5] : []), ...(near ? [-2.4] : []), -3.95].filter((o, k) => !k || o < lip - 0.05); for (let k = 1; k < rows.length; k++) lay(a, b, [rows[k - 1], rows[k]], [rows[k - 1], rows[k]], near && paint && rows[k] >= -1.5 ? ochre : clean);
    lay(a, b, [-3.95, Math.min(-3.96, land(a))], [-3.95, Math.min(-3.96, land(b))], u > 27.6 ? strip : clean); }
  m.flat(F, [[LAND, 0, LOW], [END, 0, LOW], [END, INNER, LOW], [LAND, INNER, LOW]], [0, 0, 1], skin(0x8d8872, 13));
  if (!near) return; for (const u of MOORINGS) mooringNotch(m, F, u, 0, Y, { wide: 0.6, deep: 0.3, down: 0.2, paint: false });
  const seam = { ...of('concrete', 0x6b675c), whole: true }, mark = ([a, p], [b, q], w = 0.007) => { const l = Math.hypot(b - a, q - p), n = [(-(q - p) / l) * w, ((b - a) / l) * w]; m.flat(F, [[a + n[0], p + n[1]], [b + n[0], q + n[1]], [b - n[0], q - n[1]], [a - n[0], p - n[1]]].map(([u, o]) => [u, o, Y(u) + 0.003]), [0, 0, 1], seam); };
  for (let u = 21.7 - BAY * 13; u < LAND; u += 2 * BAY) mark([u + BAY, 0], [u + BAY, land(u + BAY) + 0.02]); for (const [a, b] of [[27.6, 53.2], [53.2, END]]) mark([a, -3.95], [b, -3.95], 0.02);
}

// Rails of dark tube in panels with gaps to step through: one line at the land side's edge, one two paces in. Posts [u, o].
function rails(m) {
  const inner = (u) => (u > 12 ? -4.05 - 0.045 * (27.5 - u) : -4.75 - 0.11 * (12 - u)), run = (from, to, n, line, drop = 0) => tubeRail(m, F, Array.from({ length: n }, (_, i) => { const u = from + ((to - from) * i) / (n - 1); return [u, line(u), Y(u) - drop]; }), { look: BLACKED, high: 1.05 + drop, mid: 0.5, r: 0.022 });
  run(27.1, 20.9, 6, inner); run(19.7, 12.2, 7, inner); run(9.45, 4.6, 5, inner); run(3.0, -3.1, 6, inner); run(-4.9, -7.9, 4, () => -6.55); run(26.6, 24.6, 3, (u) => -6.35 + ((u - 24.6) * 0.95) / 2); run(23.4, 5.1, 16, () => -6.42);
}

// The mark on the end of the wall, and what stands by the rails: the lifebuoy in its tall orange case, a blue drum on a pallet (P263).
function fittings(m) {
  framedMark(m, F, 57.1, -5.26, TOP(END), { high: 3.93, wide: [0.74, 0.14], tall: 0.55, flat: 0.085, r: 0.04, turn: 1.1, paint: gloss(0x17604a, 'green') });
  const fine = m.level > 2, at = (u, o, y = 0) => { const [x, h, z] = F.at(u, o, Y(u) + y); return [x, h, z]; }, ORANGE = gloss(0xd8481f, 'red'), BLUE = gloss(0x24415f), [x, y, z] = at(0.9, -3.95, 0.13); if (m.level < 1) { m.box(F, 0.6, 1.2, -4.25, -3.65, Y(0.9), Y(0.9) + 1.05, BLUE); m.box(F, -3.55, -3.35, -5.4, -4.7, Y(-3.4), Y(-3.4) + 1.6, ORANGE); return; }
  for (const o of [-4.5, -3.98, -3.5]) m.box(F, 0.35, 1.45, o, o + 0.1, y - 0.14, y - 0.03, of('boards', 0x8d8069)); for (let i = 0; i < (fine ? 7 : 3); i++) { const s = fine ? 0.16 : 0.37; m.box(F, 0.35 + i * s, 0.35 + i * s + s * 0.66, -4.5, -3.4, y - 0.03, y, of('boards', [0x9a8c73, 0x857961, 0x91846c][i % 3])); }
  m.mesh.lathe({ x, z, sides: fine ? 24 : 9, rings: [[0.27, y], [0.29, y + 0.02], [0.29, y + 0.28], [0.305, y + 0.3], [0.29, y + 0.32], [0.29, y + 0.6], [0.305, y + 0.62], [0.29, y + 0.64], [0.29, y + 0.88], [0.27, y + 0.91], [0.26, y + 0.885], [0.005, y + 0.885]], ...BLUE });
  m.mesh.bar(at(-3.45, -5.05, -0.1), at(-3.45, -5.05, 1.3), 0.035, gloss(0x8d9091, 'grey'), fine ? 9 : 4); const g = new Frame(...ground([-3.45, -5.05]), F.t[0] * 0.65 + F.n[0] * 0.76, F.t[1] * 0.65 + F.n[1] * 0.76), cy = Y(-3.45) + 1.05, n = fine ? 28 : 10, P = (i, q, o) => [q * Math.cos((i / n) * 6.2832), o, cy + 1.45 * q * Math.sin((i / n) * 6.2832)]; // the case, a shell open to the sea side, with the ring in it
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 6.2832; m.flat(g, [P(i, 0.42, 0.17), P(i + 1, 0.42, 0.17), P(i + 1, 0.002, 0.17), P(i, 0.002, 0.17)], [0, 1, 0], ORANGE); m.flat(g, [P(i, 0.42, -0.1), P(i + 1, 0.42, -0.1), P(i + 1, 0.42, 0.17), P(i, 0.42, 0.17)], [Math.cos(a), 0, Math.sin(a)], ORANGE); m.flat(g, [P(i, 0.42, -0.1), P(i + 1, 0.42, -0.1), P(i + 1, 0.36, -0.1), P(i, 0.36, -0.1)], [0, -1, 0], ORANGE); m.flat(g, [P(i, 0.36, -0.1), P(i + 1, 0.36, -0.1), P(i + 1, 0.3, 0.1), P(i, 0.3, 0.1)], [-Math.cos(a), -1, -Math.sin(a)], ORANGE); m.flat(g, [P(i, 0.3, 0.1), P(i + 1, 0.3, 0.1), P(i + 1, 0.002, 0.1), P(i, 0.002, 0.1)], [0, -1, 0], gloss(0x7d2c14, 'red')); }
  if (m.level > 1) lifebuoy(m, g.back(0, 0), 0, 0.02, cy, 0.3, { ring: gloss(0xe0562a, 'red'), band: gloss(0xe8e6de) });
  // where people wait: three high-backed benches of dark boards, and a long plank on blocks by the grass
  const seat = (u, o, turn, long) => highBench(m, turnedAt(F, u, o, turn), 0, 0, Y(Math.max(u, -7.9)) - 0.03, { long }); seat(2.0, -12.45, -1.68, 2.3); seat(-4.8, -8.75, 0.5, 1.9); seat(-7.3, -9.9, 0.42, 1.6);
  const p = between(ground([3.3, -10.5]), ground([1.6, -7.2])), W = of('boards', 0x9a9180); m.box(p.f, 0, p.long, -0.2, 0.2, 4.33, 4.43, W, { under: true, back: true }); for (const s of [0.25, p.long / 2, p.long - 0.45]) m.box(p.f, s, s + 0.24, -0.16, 0.16, 3.7, 4.33, of('concrete', 0x8d887b), { back: true });
}

export const ST_AGNES_QUAY = [-1592, 1434];
const WALLS = [harbourFace, seaWall, landSide];
export const stAgnesQuay = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const draw of [...WALLS, skirt, slope, rails, fittings]) draw(m); };
// The painted coat on its walls (tools/scenery/quay_sea_wall.py, public/scenery/st-agnes-quay.webp).
export function coatPieces() { const m = new Maker(new Mesh(), 3); m.coat = []; for (const draw of WALLS) draw(m); return m.coat; }
export const stAgnesCoat = () => coatOf(coatPieces(), { ...COAT, low: -3.1 });
