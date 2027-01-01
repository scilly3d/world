// The sea wall along Porthcressa Beach, Hugh Town, and what stands on it: three flights of timber steps down to the sand, the boarded wind shelters of the promenade's west half, the slip of setts at the east end and the bank of quarried rock beyond it, and what is left of an old groyne.
// The line, heights and the bank's slope are the laser survey's (2023). P102 (before 2013) looks along the whole wall from the Garrison; P466 (2015) has its stone and its dark edge from the sea; P22 (September 2018, from the air) places the steps and all six shelters, and P446 (2015) shows the steps and shelters close by; P447 (2015) the same from Buzza Hill; P1874 (2011) the setts, the planted banks and the concrete along the wall's head.
// The cameras of P22, P102, P446, P447 and P1874 were fitted again on the wall's own line: they put the steps within about 2 m of one another.
// Judged: how the steps are held up under the treads, the plants' kinds, how far the bank of rock goes on behind the point where P446 ends, the setts nearer the road than P1874 shows, and how high the wall's foot goes under the sand. The steps are the ones of 2015 and 2018; the older flights with thin rails (P102, P1874) are not made.
// Lines are in world places, heights above mean sea level; each runs from left to right as one looks at it from the sea.
import { Frame, lin, Maker } from '../parts.js';
import { armour } from '../armour.js';
import { between, lineAlong, of } from '../kit/basics.js';
import { chance, packed } from '../kit.js';
import { beachSteps, sectionWall } from '../kit/seawalls.js';
import { laidUpBoat, settSlip } from '../kit/quayside.js';
import { leafMound } from '../kit/planting.js';
import { windShelter } from '../kit/yardwalls.js';

// [x, z of its face, top, the sand at its foot]
const WEST = [[266.2, -444.6, 5.72, 4.1], [272, -444.8, 5.74, 4.15], [284, -445.4, 5.74, 4.4], [300, -445.7, 5.74, 4.4], [316, -446.0, 5.74, 4.55], [332, -446.0, 5.74, 4.65], [338, -445.5, 5.74, 4.7], [346, -443.9, 5.74, 4.7], [358, -441.5, 5.74, 4.6], [372, -438.5, 5.72, 4.5]];
const EAST = [[372, -438.5, 5.72, 4.5], [388, -434.9, 5.72, 4.5], [404, -431.1, 5.7, 4.2], [420, -427.0, 5.7, 4.2], [436, -423.2, 5.68, 4.05], [446, -420.8, 5.66, 3.7], [460, -416.5, 5.66, 3.7], [470, -413.3, 5.66, 3.75], [479.4, -410.2, 5.66, 4.6]];
const RETURN = [[268.4, -450.8, 5.66, 4.4], [266.2, -444.6, 5.72, 4.1]];
const COPE = 0.16, WIDE = 0.78; // the concrete along its head: how thick, how broad

const GRANITE = [0x8b8b89, 0x94928d, 0x818283, 0x9b9891, 0x868583, 0x908d87, 0x7b7c7e, 0xa09b91].map(lin);
const TOP = of('concrete', 0x9a9283), EDGE = of('concrete', 0x6c665b), UNDER = of('concrete', 0x5a554c), HOLE = { ...of('concrete', 0x201f1d), whole: true }, WEAR = { much: 1.8, seed: 7 };
const PROM = { ...of('concrete', 0x938d83), whole: true };
function wall(m, line, seed, ends, verge = true) {
  const cut = ([, , y]) => [[-WIDE, y - 0.3], [-WIDE, y - 0.01], [-WIDE + 0.02, y], [0.03, y], [0.06, y - 0.03], [0.06, y - COPE], [-0.06, y - COPE - 0.01]];
  sectionWall(m, line.map((p) => ({ at: [p[0], p[1]], cut: cut(p) })), [{ look: EDGE, stain: WEAR }, { look: TOP, stain: WEAR }, { look: TOP, stain: WEAR }, { look: TOP, stain: WEAR }, { look: EDGE, stain: { ...WEAR, much: 2.4 } }, { look: UNDER, stain: WEAR }], { ends, cap: TOP, seed });
  const w = lineAlong(line, -0.03), foot = Math.min(...line.map((p) => p[3])) - 0.45;
  packed(m, w.f, { u0: 0, u1: w.long, y0: foot, top: w.top(2, -COPE) }, { tones: GRANITE, look: of('rubble', 0x8d8b86), mortar: of('concrete', 0x8c8981), size: [0.36, 0.22], big: 0.1, joint: 0.026, swell: 0.04, round: 0.12, vary: 0.18, grain: 0.06, stain: { color: lin(0x5f615c), much: 0.25 }, lichen: { color: lin(0xb4b2a4), much: 0.08 }, seed });
  if (m.level > 1) for (let u = 2.5, i = 0; u < w.long - 1; u += 5.5 + 4 * chance(seed + i * 3.3), i++) { const y = w.height(u, 2) - 0.5 - 0.35 * chance(seed + i * 7.1), h = 0.06 + 0.03 * chance(i * 2.7); m.flat(w.f, [[u - h, 0.062, y - h], [u + h, 0.062, y - h], [u + h, 0.062, y + h], [u - h, 0.062, y + h]], [0, 1, 0], HOLE); } // small drains, and holes the mortar has left (P466)
  if (verge) for (let i = 1; i < line.length; i++) { const { f, long } = between(line[i - 1], line[i]), [a, b] = [line[i - 1][2] - 0.025, line[i][2] - 0.025]; m.flat(f, [[-0.1, -WIDE + 0.05, a], [long + 0.1, -WIDE + 0.05, b], [long + 0.1, -2.3, b - 0.02], [-0.1, -2.3, a - 0.02]], [0, 0, 1], PROM); } // the promenade behind it, where the survey's metres fall away towards the sand
}

// A place on the wall's face at x, looking out to sea.
const face = (x) => { const line = x < 372 ? WEST : EAST, i = Math.max(1, line.findIndex((p) => p[0] >= x)), [a, b] = [line[i - 1], line[i]], k = (x - a[0]) / (b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]); return { f: new Frame(x, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / d, (b[1] - a[1]) / d), top: a[2] + (b[2] - a[2]) * k, foot: a[3] + (b[3] - a[3]) * k }; };
const broad = (x, seed) => (m) => { const { f, top, foot } = face(x); beachSteps(m, f, { u0: 0, u1: 1.75, top, foot: foot - 0.12, landing: 1.1, run: 2.4, rails: [-1], seed }); }; // a landing, broad treads and one rail on the west side
const narrow = (x, seed) => (m) => { const { f, top, foot } = face(x); beachSteps(m, f, { u0: -0.6, u1: 0.6, top, foot: foot - 0.12, landing: 0.3, run: 2.3, rails: [-1, 1], planks: true, seed }); }; // between two pairs of broad boards
const shelter = (x, z, tx, tz) => (m) => windShelter(m, new Frame(x, z, tx, tz), 0, 0.1, 5.78);
const boat = (m) => { const { f, foot } = face(411.6); if (m.level > 1) laidUpBoat(m, f, 0, 2.2, foot - 0.02, { long: 3, beam: 1.35, deep: 0.5, turn: 1.25 }); }; // the white dinghy by the east steps (P22)

// ---- the east end
const S = new Frame(486.5, -407.2, -0.99967, -0.0256); // u down the slip from the road towards the west, o out of it to the north
const FALL = [[0, 5.72], [2.5, 5.62], [4.5, 5.38], [6.5, 5.02], [8.5, 4.55], [10.5, 4.18], [12.5, 3.84], [14.5, 3.5], [17, 3.3], [20, 3.05]];
const fall = (u) => { const i = Math.max(1, FALL.findIndex((p) => p[0] >= u)), [a, b] = [FALL[i - 1], FALL[i]]; return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]); };
const NORTH = (u) => (u < 9 ? 3.6 - 0.1 * u : Math.max(1.75, 2.7 - 0.16 * (u - 9))), SOUTH = (u) => (u < 9 ? -3.5 + 0.03 * u : Math.min(-1.6, -3.2 + 0.2 * (u - 9)));
const SETT = (m) => settSlip(m, S, { u0: 0, toe: (o) => 18.6 + 0.3 * Math.sin(o * 2.1), left: SOUTH, right: NORTH, floor: (u) => fall(u) + 0.05, size: [[0, [0.17, 0.3]], [18, [0.16, 0.28]]], rise: 0.02, tones: [0x9d988a, 0xa8a293, 0x918c80, 0xb0a998, 0x999284].map(lin), joints: lin(0x6f685a), seed: 9 });
const GREENS = [0x4f7a2b, 0x5d8a33, 0x42691f, 0x6b9440].map((c) => of('render', c)), YELLOW = [0x8f9a34, 0x9aa53e, 0x7d8c2f].map((c) => of('render', c)), FENNEL = [0x5f8f45, 0x6c9a50, 0x527f3a].map((c) => of('render', c));
function banks(m) { // the plants on either side of it: tree mallow and wild carrot by the wall, hottentot fig where the sand begins, fennel among the rocks (P1874, P102, P466)
  if (m.level < 1) return; const put = (u, o, r, high, looks, k) => { const [x, , z] = S.at(u, o, 0), y = Math.max(fall(Math.min(u, 19.5)), 3.2); leafMound(m, [x, z, y - 0.08], r, high, { looks, many: m.level > 2 ? 900 : 300, size: 0.06, seed: 60 + k }); };
  [[5.2, 4.1, 0.8, 0.9, GREENS], [6.8, 3.8, 1.0, 0.9, GREENS], [8.4, 4.3, 1.1, 1.2, YELLOW], [8.6, 3.0, 0.8, 0.6, FENNEL], [10.2, 3.6, 1.1, 0.85, GREENS], [11.6, 4.4, 1.0, 1.3, YELLOW], [12.4, 3.2, 0.95, 0.6, GREENS], [14.0, 3.7, 1.0, 0.65, GREENS], [15.6, 3.0, 0.9, 0.45, GREENS], [17.0, 2.9, 0.8, 0.3, GREENS], [13.6, 5.0, 0.9, 0.9, GREENS], [15.6, 4.5, 0.9, 0.6, FENNEL], [6.0, 4.3, 0.8, 1.0, YELLOW], [7.4, 2.9, 0.8, 0.6, GREENS], [9.6, 4.3, 0.9, 0.9, GREENS], [12.9, 4.3, 0.9, 0.9, GREENS], [16.6, 3.7, 0.9, 0.45, GREENS]].forEach(([u, o, r, h, c], k) => put(u, o, r * 1.2, h * 1.15, c, k));
  [[3.4, -4.3, 0.9, 0.8, GREENS], [5.5, -4.5, 1.0, 0.9, FENNEL], [7.6, -4.3, 1.0, 0.7, GREENS], [9.6, -3.9, 0.9, 0.7, FENNEL], [11.5, -3.6, 0.8, 0.5, GREENS], [14.2, -3.4, 0.8, 0.55, GREENS]].forEach(([u, o, r, h, c], k) => put(u, o, r, h, c, k + 20));
}
const PALE = [0x868686, 0x93928f, 0x787878, 0x9a978f, 0x827d75, 0x6f6f70].map((c) => of('concrete', c));
const CREST = [[481.5, 5.3, -402.6], [487, 6.0, -399.5], [492, 6.1, -393.5], [499, 6.2, -387.2], [505, 6.3, -380.5], [511, 6.3, -370], [514.5, 6.3, -361], [518.5, 6.3, -352], [522.5, 6.2, -343], [526, 6.1, -335.5]], FOOT = [[473.2, 2.75, -400.9], [475.7, 2.31, -395.5], [479.8, 1.98, -389.1], [487.2, 1.85, -380.6], [494.0, 1.85, -372.7], [499.9, 1.85, -363.2], [506.0, 1.92, -351.9], [509.2, 1.91, -344.4], [510.9, 1.85, -338.3], [512.8, 1.85, -332.9]];
const stump = (m) => { // two baulks of an old groyne on stumps, half buried (P102, P446, P1874)
  const { f, long } = between([444.9, -413.5], [449.6, -407.6]), g = of('boards', 0x5b4a3c), d = of('boards', 0x463a30), y = (u) => 3.22 - (0.47 * u) / long, n = m.level > 1 ? 8 : 4;
  for (const [a, b, k] of [[0.2, 3.6, 0], [3.9, 7.2, 1]]) m.mesh.bar(f.at(a, 0.1 * k, y(a) + 0.12), f.at(b, 0.05, y(b) + 0.14), 0.13, k ? d : g, n);
  if (m.level > 0) for (const [u, h] of [[0.5, 0.35], [2.1, 0.28], [3.75, 0.5], [5.4, 0.3], [7.0, 0.55]]) m.box(f, u - 0.12, u + 0.12, 0.14, 0.38, y(u) - 0.5, y(u) + h, u > 3 && u < 6 ? g : d, { back: true });
};

// What they stand on, for the grass to keep off: along the wall from the promenade to the sand, and the slip.
export const PORTHCRESSA_GROUND = [[WEST, -1.2, 1.9], [EAST, -1.2, 1.9]].flatMap(([line, o, b]) => line.slice(1).map((q, i) => { const { f, long } = between(line[i], q), [x, , z] = f.at(long / 2, o, 0); return { x, z, u: f.t, a: long / 2, b }; })).concat([{ x: 477, z: -407.4, u: S.t, a: 10, b: 3.6 }]);
const model = (...parts) => (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const p of parts) p(m); };
export const PORTHCRESSA_WEST = [318, -446], PORTHCRESSA_EAST = [427, -425], PORTHCRESSA_SLIP = [497, -373];
export const porthcressaWest = model((m) => wall(m, RETURN, 41, [true, false], false), (m) => wall(m, WEST, 43, [false, false]), broad(325.7, 3), narrow(367.4, 5), shelter(313.8, -451.75, 1, 0.01), shelter(336.9, -451.45, 1, 0), shelter(356.2, -447.2, 0.976, 0.218));
export const porthcressaEast = model((m) => wall(m, EAST, 47, [false, true]), broad(415, 7), boat, stump);
export const porthcressaSlip = model(SETT, banks, (m) => armour(m.mesh, m.level, { crest: CREST, foot: FOOT, size: 1.5, loose: 0.5, bed: of('concrete', 0x3a3835), looks: PALE, seed: 11 }));
