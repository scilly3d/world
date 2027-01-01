// Olivia's Kitchen on Bryher, the Vine Cafe until about 2020 (OpenStreetMap 232371385): a long low tea room by the lane, its boarded gable to the yard, strips of windows down its side, glass all over its other gable, and two wings behind.
// Its looks are those of P1662 (2020): white boards and stone, blue doors. Read from that, P354 (July 2012), P623 (older) and, for the glazed gable with the oval sign, P272 (1994). The first three cameras are solved together with the laser survey, corners within 3 pixels.
// Left out: the coffee seller's orange flag and a folded board by the door, which are put out for the day.
// S: along the front to the lane from the corner by the door, o out to the lane. Heights are metres over mean sea.
// Judged, for no photograph shows them: the back wall and the two wings (their roofs are the survey's), how far back the hut by the corner runs, that the walls out of P1662's sight are painted as those in it, and whether the glazed gable still looked as in 1994.
import { block, boulder, corrugated, glazing, gutter } from '../kit.js';
import { Frame, lin } from '../parts.js';
import { built, facing, gloss, landTable, of, outward, turnedAt } from '../kit/basics.js';
import { lifebuoy, ovalSign } from '../kit/fittings.js';
import { aBoard } from '../kit/furniture.js';
import { castPath } from '../kit/ground.js';
import { lettering } from '../kit/lettering.js';
import { forkedPalm, grow, heap, leafMound } from '../kit/planting.js';
import { bargeLine, crest } from '../kit/roofs.js';
import { gabledCross, levelBoards, PAINTED_RUBBLE, wallFace } from '../kit/walls.js';
import { casement } from '../kit/windows.js';
import { boulderLine, lineWall, pillowWall, ropedPosts } from '../kit/yardwalls.js';
import { LAYER } from '../textures.js';
import { lichen } from '../recipes.js';

const S = new Frame(-2092.005, -5116.581, 10.1, -1.7);
const LONG = 10.5, RO = -1.89, TOP = 27.63, EAVE = 26.33, BACK = -3.92, REAR = 26.36, FOOT = 22.6, SILL = 25.2, HEAD = 26.14, SPLIT = 26.18;
const RENDER = of('render', 0xe9e5d9), BOARDS = gloss(0xe6e6e2, 'cream', 205), BLUE = gloss(0x3a7896, 'blue'), DEEPBLUE = gloss(0x2f6684, 'blue'), BLACK = gloss(0x1c1d1f, 'black'), WHITE = gloss(0xe4e7e8), SHEET = of('concrete', 0x5a574c), RIDGE = of('concrete', 0x36373a), EDGE = of('concrete', 0x45423a), LICHEN = { color: lin(0x6b6248), from: 0.85, all: 0.05 };
const lights = (u0, u1, posts, prop) => ({ u0, u1, y0: SILL, y1: HEAD, style: { split: posts.map((p) => (p - u0) / (u1 - u0)), prop, curtains: false }, make: 'casement', paint: WHITE, frame: 0.06, deep: 0.05, ajar: false, sill: false });
const BANDS = [lights(0.3, 4.83, [0.72, 1.23, 1.75, 2.23, 2.77, 3.31, 3.82, 4.3], {}), lights(5.5, 10.15, [6.0, 6.51, 7.02, 7.54, 8.05, 8.59, 9.1, 9.64], {})];
const DOOR = { u0: -2.42, u1: -1.47, y0: 24.44, y1: 26.5 };

function cafe(m) {
  const fine = m.level > 1, near = m.level > 2, some = m.level > 0.5, { g, s } = outward(S, 0, -1), G = (o) => s * o, at = (o) => (o > RO ? TOP + ((EAVE - TOP) * (o - RO)) / (0.02 - RO) : TOP + ((REAR - TOP) * (RO - o)) / (RO - BACK)) - 0.05, span = (o0, o1) => [Math.min(G(o0), G(o1)), Math.max(G(o0), G(o1))];
  // the gable: render below, boards above, the door through both
  const ends = span(BACK, 0), low = { u0: span(DOOR.u0, DOOR.u1)[0], u1: span(DOOR.u0, DOOR.u1)[1], y0: DOOR.y0, y1: DOOR.y1, style: null, deep: 0.1, sill: false }, line = [[G(BACK), at(BACK)], [G(RO), at(RO)], [G(0), at(0)]].sort((p, q) => p[0] - q[0]);
  m.wall(g, { u0: ends[0], u1: ends[1], y0: FOOT, top: [[ends[0], SPLIT], [ends[1], SPLIT]], look: RENDER, holes: some ? [{ ...low, y1: SPLIT }] : [] });
  levelBoards(m, g, { u0: ends[0], u1: ends[1], o: 0.022, y0: SPLIT, y1: TOP, top: line, holes: some ? [{ ...low, y0: SPLIT }] : [], look: BOARDS, high: 0.145, seed: 3 });
  if (some) { // the door stands open inward: a blue frame, and the leaf with nine small panes swung back to the left of the dark room
    const B = (a, b, c, d) => m.box(g, a, b, -0.1, 0.05, c, d, BLUE, { under: true, back: true }), w = 0.08, N = 0.95, DIM = of('render', 0x1b1d1f), Q = [[low.u0, -0.08], [low.u0, -N], [low.u1, -N], [low.u1, -0.08]]; B(low.u0, low.u0 + w, DOOR.y0, DOOR.y1); B(low.u1 - w, low.u1, DOOR.y0, DOOR.y1); B(low.u0 + w, low.u1 - w, DOOR.y1 - w, DOOR.y1);
    for (const [i, n] of [[0, [1, 0, 0]], [1, [0, 1, 0]], [2, [-1, 0, 0]]]) m.flat(g, [[...Q[i], DOOR.y0], [...Q[i + 1], DOOR.y0], [...Q[i + 1], DOOR.y1], [...Q[i], DOOR.y1]], n, DIM); m.flat(g, Q.map((p) => [...p, DOOR.y0 + 0.005]), [0, 0, 1], of('boards', 0x5b4b3b)); m.flat(g, Q.map((p) => [...p, DOOR.y1 - 0.01]), [0, 0, -1], DIM);
    const h = turnedAt(g, low.u0 + w, -0.09, 1.0); m.door(h, 0, { u0: 0.01, u1: 0.74, y0: DOOR.y0 + 0.03, y1: DOOR.y1 - w - 0.01, kind: 'half', panes: [3, 3], look: BLUE, frame: BLUE, step: false, plate: false });
  }
  // the long side: rubble under the windows, a rendered pier between their two strips and at each end
  if (fine) wallFace(m, S, { u0: 0, u1: LONG, y0: FOOT, top: [[0, SILL - 0.06], [LONG, SILL - 0.06]], stone: LIMEWASH, seed: 4 }); else m.wall(S, { u0: 0, u1: LONG, y0: FOOT, top: [[0, SILL - 0.06], [LONG, SILL - 0.06]], look: LIMEWASH.look });
  m.wall(S, { u0: 0, u1: LONG, y0: SILL - 0.06, top: [[0, at(0)], [LONG, at(0)]], look: RENDER, holes: BANDS }); if (some) for (const b of BANDS) m.box(S, b.u0 - 0.05, b.u1 + 0.05, -0.05, 0.07, SILL - 0.07, SILL, RENDER, { under: true });
  m.wall(S.back(0, 0), { u0: -LONG, u1: 0, o: -BACK, y0: FOOT, top: [[-LONG, at(BACK)], [0, at(BACK)]], look: RENDER }); const E = outward(S, LONG, 1); eastGable(m, E, at);
  // the roof: old grey sheets in broad waves, gone yellow towards the eaves
  const u0 = -0.07, u1 = LONG + 0.07, wave = { pitch: 0.146, deep: 0.042, grown: LICHEN, vary: 0.1 }; corrugated(m, S, { u0, u1, o0: RO, y0: TOP, o1: 0.13, y1: EAVE - 0.07 }, SHEET, { ...wave, seed: 2 }); corrugated(m, S, { u0, u1, o0: RO, y0: TOP, o1: BACK - 0.13, y1: REAR - 0.1 }, SHEET, { ...wave, seed: 5 });
  for (const [f, k, out] of [[g, s, 0.075], [E.g, E.s, 0.075]]) bargeLine(m, f, [[k * (BACK - 0.13), REAR - 0.07], [k * RO, TOP + 0.045], [k * 0.13, EAVE - 0.04]].sort((p, q) => p[0] - q[0]), out, 0.07, EDGE);
  if (fine) { const n = near ? 9 : 3; for (let i = 0; i < n; i++) crest(m, S, [u0 + ((u1 - u0) * i) / n, RO, TOP + 0.03 + 0.008 * (i % 2)], [u0 + ((u1 - u0) * (i + 1)) / n + 0.04, RO, TOP + 0.03 + 0.008 * (i % 2)], RIDGE, 0.085); } else m.box(S, u0, u1, RO - 0.13, RO + 0.13, TOP - 0.2, TOP + 0.06, RIDGE, { back: true });
  if (near) for (const o of [-0.3, -0.95, -1.6]) for (let i = 0; i < 24; i++) m.box(S, 0.2 + i * 0.438, 0.225 + i * 0.438, o - 0.012, o + 0.012, at(o) + 0.07, at(o) + 0.125, RIDGE); // the heads of its bolts
  m.box(S, u0, u1, 0.005, 0.05, EAVE - (fine ? 0.27 : 0.38), EAVE - (fine ? 0.1 : 0.06), BLACK, { under: true }); if (!fine) return;
  gutter(m, S, u0, u1, 0.05, EAVE - 0.1, BLACK); gutter(m, g, ...span(-1.0, 0.16), 0.005, EAVE - 0.1, BLACK); m.pipe(g, G(-0.77), 0.005, 23.9, EAVE - 0.14, BLACK);
  // what hangs on the gable: a blue board with two papers, a small dark name over it, a round vent, a strip light askew on the boards, two lamps behind glass
  const [a, b] = span(-3.78, -2.66), B = (p, q, d, e, y, z, l) => m.box(g, p, q, d, e, y, z, l, { under: true, back: true }), P = (o0, o1, y, z, d, l) => B(...span(o0, o1), 0, d, y, z, l); B(a, b, 0, 0.035, 25.2, 26.09, BLUE); for (const [p, q, y, z] of [[a, a + 0.03, 25.2, 26.09], [b - 0.03, b, 25.2, 26.09], [a, b, 25.2, 25.23], [a, b, 26.06, 26.09]]) B(p, q, 0.035, 0.05, y, z, WHITE);
  P(-3.28, -3.07, 25.6, 25.9, 0.039, of('render', 0xe4e6e2)); P(-3.0, -2.8, 25.58, 25.86, 0.039, of('render', 0xd6dbd8)); P(-3.19, -2.72, 26.13, 26.25, 0.05, of('boards', 0x332a22)); if (near) P(-3.1, -2.82, 26.175, 26.205, 0.053, of('render', 0xb9b2a2)); // its name is too small to read
  const disc = (o, y, r, d, l) => m.flat(g, Array.from({ length: near ? 16 : 8 }, (_, i) => [G(o) + r * Math.cos((i / (near ? 16 : 8)) * 6.2832), d, y + r * Math.sin((i / (near ? 16 : 8)) * 6.2832)]), [0, 1, 0], l); disc(-2.71, 26.49, 0.12, 0.05, gloss(0x3c3f42, 'grey')); disc(-2.71, 26.49, 0.085, 0.053, gloss(0x24272a, 'black'));
  m.mesh.bar(g.at(G(-3.0), 0.09, 26.8), g.at(G(-2.2), 0.09, 26.66), 0.035, gloss(0xb9bab6, 'grey'), 6); for (const o of [-3.47, -0.51]) { const [p, q] = span(o - 0.055, o + 0.055); B(p, q, 0, 0.05, 26.3, 26.52, gloss(0x8f9292, 'grey')); B(p + 0.015, q - 0.015, 0.05, 0.11, 26.32, 26.5, gloss(0xd9dbd6)); } P(-1.19, -1.11, 26.26, 26.34, 0.07, WHITE);
}

// Its other gable, all glass under black boards, with the oval sign in its point (P272, 1994)
function eastGable(m, { g, s }, at) {
  const G = (o) => s * o, ends = [BACK, 0].map(G).sort((p, q) => p - q), line = (d, from = BACK, to = 0) => [[G(from), at(from) - d], [G(RO), at(RO) - d], [G(to), at(to) - d]].sort((p, q) => p[0] - q[0]), BOARD = of('render', 0xd9dad4), lo = ends[0] + 0.04, hi = ends[1] - 0.04;
  m.wall(g, { u0: ends[0], u1: ends[1], y0: FOOT, top: line(0), look: BOARD }); if (m.level < 1) return;
  const head = (d) => [[G(-0.04), 26.24 - d], [G(-1.24), 27.05 - d], [G(-2.54), 27.05 - d], [G(-3.88), 26.24 - d]].sort((p, q) => p[0] - q[0]), posts = [-0.52, -1.03, -1.54, -2.04, -2.55, -3.06, -3.5].map(G).sort((p, q) => p - q);
  glazing(m, g, 0.05, { u0: lo, u1: hi, y0: 25.3, top: head(0), at: posts, rails: [26.66, 26.86], look: WHITE, w: 0.06, seed: 14 }); m.flat(g, [[G(RO) - 0.98, 0.156, 27.02], [G(RO) + 0.98, 0.156, 27.02], [G(RO), 0.156, 27.6]], [0, 1, 0], BLACK);
  m.box(g, lo - 0.05, hi + 0.05, 0.02, 0.2, 25.22, 25.29, WHITE, { under: true }); if (m.level < 2) return; ovalSign(m, g, G(RO), 0.185, 27.29, [0.86, 0.24], { face: gloss(0xeeeee6), rim: gloss(0xd9d9d0) });
  const P = (o, y, t = 0.056) => [G(o), t, y], CLOTH = of('render', 0xe3e2e6), drape = (a, b, way) => m.flat(g, way > 0 ? [P(a, 25.37), P(a, 26.6), P(b, 26.6), P(a + (b - a) * 0.3, 25.85), P(a + (b - a) * 0.34, 25.37)] : [P(b, 25.37), P(b, 26.6), P(a, 26.6), P(b + (a - b) * 0.3, 25.85), P(b + (a - b) * 0.34, 25.37)], [0, 1, 0], CLOTH); // curtains drawn back to the sides of its panes
  if (m.level > 2) { drape(-0.1, -0.49, 1); drape(-0.55, -1.0, -1); drape(-1.06, -1.51, 1); drape(-2.07, -2.52, -1); drape(-2.58, -3.03, 1); }
}

// The two wings behind, rendered, under slates
const COVER = of('slate', 0x5b6269), SLATE = { slate: [0x4b5056, 0x53585e, 0x454a50, 0x5b6066], growth: [0x85825f, 0x92884f, 0x7c7a63, 0x9a8c4c], wide: 0.28, gauge: 0.2, vary: 0.1, grown: lichen({ ridge: 0.3, all: 0.05, seed: 6 }) };
function wings(m) {
  const pane = (u0, u1) => (m.level > 0.5 ? [casement(u0, u1, 25.35, 26.2, { split: [0.5] }, { paint: WHITE })] : []), wall = { look: RENDER };
  for (const [mid, half, from, to, top, low, high, end, seed] of [[5.0, 2.75, -2.2, -7.25, 27.5, wall, wall, { ...wall, holes: pane(4.4, 5.6) }, 9], [9.0, 1.42, -3.2, -7.0, 27.1, wall, { ...wall, holes: pane(-5.6, -4.6) }, wall, 11]])
    gabledCross(m, S, { way: -1, mid, half, from, to, top, eave: [half + 0.14, 26.42], foot: 23.6, cover: COVER, slates: SLATE, crest: RIDGE, over: 0.08, barge: { look: BLACK, high: 0.16 }, seed, walls: { low, high, end } });
}

// The small hut by the corner behind the door: a steep little gable with a pale door, and a lower lean-to beside it
function hut(m) {
  if (m.level < 0.5) return; const fine = m.level > 1, { g, s } = outward(S, 0.3, -1), G = (o) => s * o, WOOD = of('boards', 0x4f463c), FACE = of('boards', 0xdfded8), R = -4.7, a0 = -5.14, a1 = -4.26, E = 26.45, T = 26.75, Q = [[G(a0), E], [G(R), T], [G(a1), E]].sort((p, q) => p[0] - q[0]), roof = of('concrete', 0x6f6650), back = 1.9;
  m.wall(g, { u0: Q[0][0], u1: Q[2][0], y0: 23.9, top: Q, look: FACE, holes: [{ u0: Math.min(G(-5.0), G(-4.42)), u1: Math.max(G(-5.0), G(-4.42)), y0: 24.7, y1: 26.12, style: 'door', leaf: 'boards', straps: false, paint: DEEPBLUE, frame: BLUE, deep: 0.04, sill: false, step: false }] });
  for (const [o, way] of [[a1, 1], [a0, -1]]) { m.flat(S, [[0.3, o, 23.9], [back, o, 23.9], [back, o, E], [0.3, o, E]], [0, way, 0], WOOD); const e = o + way * 0.11, P = [[0.18, R, T + 0.04], [back + 0.05, R, T + 0.04], [back + 0.05, e, E - 0.05], [0.18, e, E - 0.05]]; m.flat(S, P, [0, way * 0.5, 0.86], roof); m.flat(S, P.map(([u, q, y]) => [u, q, y - 0.03]), [0, -way * 0.5, -0.86], WOOD); }
  m.flat(S, [[back, a0, 23.9], [back, a1, 23.9], [back, a1, E], [back, R, T], [back, a0, E]], [1, 0, 0], WOOD); if (fine) bargeLine(m, g, [[Q[0][0] - 0.1, E - 0.04], [Q[1][0], T + 0.05], [Q[2][0] + 0.1, E - 0.04]], 0.12, 0.08, FACE);
  const L = [-6.15, a0]; m.wall(g, { u0: Math.min(G(L[0]), G(L[1])), u1: Math.max(G(L[0]), G(L[1])), o: 0.08, y0: 23.9, top: [[G(L[0]), 25.78], [G(L[1]), 25.97]].sort((p, q) => p[0] - q[0]), look: WOOD }); m.flat(S, [[0.1, a0, 26.03], [1.7, a0, 26.03], [1.7, -6.27, 25.8], [0.1, -6.27, 25.8]], [0, -0.2, 0.98], of('concrete', 0x6f6a5c)); m.flat(S, [[1.65, L[0], 23.9], [0.22, L[0], 23.9], [0.22, L[0], 25.78], [1.65, L[0], 25.78]], [0, -1, 0], WOOD);
  if (fine) m.box(S, 0.1, 1.7, -6.27, a0, 25.75, 25.8, WOOD, { under: true });
}

// The way in from the lane: a path of pale concrete between a whitewashed wall's end with a blue lifebuoy on it and a white pier by the door, old posts with ropes up its right side, and a bed behind a low dry wall before the windows
const LIMEWASH = PAINTED_RUBBLE, LIME = of('render', 0xe6e4dc), BED = landTable([-1.5, 0, 1.2, 2.5, 5], [0, 0.8, 1.5, 2.2, 3, 3.6], [[24.18, 24.08, 24.03, 24.11, 24.11], [24.02, 23.94, 23.89, 23.9, 23.81], [23.82, 23.77, 23.76, 23.71, 23.6], [23.65, 23.57, 23.55, 23.49, 23.41], [23.53, 23.48, 23.44, 23.37, 23.23], [23.51, 23.45, 23.4, 23.34, 23.22]]);
const LEFT = [[0.02, -2.5, 24.42], [-1.5, -1.9, 24.4], [-3, -0.75, 24.29], [-3.96, 0.08, 24.09], [-4.85, 0.65, 23.88], [-5.73, 0.93, 23.72], [-6.76, 1.36, 23.58], [-7.66, 1.99, 23.45], [-8.6, 2.9, 23.33]], RIGHT = [[0.02, -1.35, 24.42], [-0.75, -0.75, 24.3], [-1.3, 0.1, 24.15], [-2.12, 1.11, 23.93], [-3.7, 1.75, 23.74], [-5.29, 2.21, 23.55], [-6.2, 2.7, 23.47], [-6.49, 2.83, 23.44], [-7.2, 3.05, 23.39]];
const FIELD = [0xa08b6e, 0xb09c7f, 0x8f7c62, 0xbda98c, 0x85745d, 0xa9977c], HEAP = (u, o) => 0.16 * Math.min(1, Math.max(0, (2.0 - o) / 1.2)) * Math.min(1, Math.max(0, (u + 1.4) / 0.9)) + 0.02;
const OLEARIA = [0x4c5b3a, 0x5b6b48, 0x3e4c2f, 0x6b7a57, 0x465634].map((c) => of('render', c));
function yard(m) {
  if (m.level < 1) { for (const [p, q, n, f, y] of [[-12.1, -8.6, -1.3, 0.7, 25.6], [-8.6, -5.8, -1.8, 0.1, 25.55], [-5.8, -3.9, -1.7, -0.1, 25.25]]) m.box(S, p, q, n, f, 23.5, y, { ...of('render', 0x707b59), whole: true }, { back: true }); return; } // from afar the hedge alone, as plain blocks
  const fine = m.level > 1, near = m.level > 2; castPath(m, S, LEFT, RIGHT); heap(m, S, [-1.4, -0.4, 0.6, 1.8, 3, 4.2, 5, 7.5, 10.4], [0.02, 0.75, 1.45, 2.15], BED, HEAP, of('render', 0x3a4028));
  const white = { tones: [0xe9e7df, 0xe2dfd5, 0xefede6].map(lin), look: LIME, mortar: LIME, high: [0.16, 0.34], long: [0.22, 0.6], joint: 0.004, rag: 0.06, vary: 0.05, skin: LAYER.render, swell: near ? 0.03 : 0 };
  lineWall(m, S, [[-5.52, -0.12], [-4.7, -0.1], [-3.95, -0.12]], { foot: 23.5, top: [24.95, 25.24], wide: 0.44, seed: 5, how: white, cap: [LIME, LIME], capLong: [0.35, 0.6], lip: 0.0 }); lifebuoy(m, S, -4.95, 0.19, 24.53, 0.39, { ring: gloss(0x6f9fbd, 'blue'), band: gloss(0xe3e6e6), wide: 7 });
  block(m, S, -1.12, -0.6, -0.72, -0.24, 23.9, 25.2, LIME, { c: 0.07, back: true }); block(m, S, -1.07, -0.65, -0.67, -0.29, 25.15, 25.31, LIME, { c: 0.1, back: true }); // the white pier by the door, round on top
  const posts = { high: 1.5, r: 0.085, sag: 0.1, lower: [0.62], wood: 0x85735c, rope: of('concrete', 0x6a5b47) }; ropedPosts(m, S, [[-0.72, -0.2, 24.25], [-1.02, 0.6, 24.05], [-3.5, 1.72, 23.75], [-5.12, 2.3, 23.53]], { ...posts, seed: 6 });
  const sign = facing(S, -5.12, 2.3, 1.255); m.box(sign, -0.18, 0.18, 0.1, 0.125, 24.33, 24.45, gloss(0xdfe0da), { under: true, back: true }); if (near) lettering(m, sign, 'olivias open', { mid: 0, o: 0.128, y: 24.355, high: 0.055, look: BLACK }); if (fine) boulder(m, sign, 0, 0.13, 24.53, [0.13, 0.1, 0.13], 0.3, 4, { tones: [0xb3a893, 0xa69b87].map(lin), sides: [8, 5] });
  // the long wall of field stones that the hedge stands on, and the low one round the bed
  pillowWall(m, S, [[-11.4, 1.1, 23.55, 24.5], [-9.74, 0.34, 23.6, 24.55], [-8.5, 0.0, 23.7, 24.55], [-6.8, -0.2, 23.85, 24.6], [-5.5, -0.14, 23.9, 24.62]], { wide: 0.56, size: [0.34, 0.2], tones: FIELD, lichen: 0.12, cope: [0.24, 0.42], seed: 7 });
  pillowWall(m, S, [[-4.8, 2.5, 23.5, 23.9], [-3.5, 2.28, 23.62, 23.96], [-2.1, 2.1, 23.66, 23.96], [-0.8, 2.3, 23.58, 23.94], [1, 2.5, 23.48, 23.84], [2.6, 2.6, 23.38, 23.74], [5, 2.7, 23.28, 23.64], [8.2, 2.7, 23.22, 23.56]], { wide: 0.34, size: [0.24, 0.15], tones: FIELD, lichen: 0.15, cope: [0.18, 0.32], seed: 11 });
  for (const [u, o, y, s, k] of [[-4.95, 2.52, 23.6, 0.34, 3], [-4.9, 2.5, 23.82, 0.26, 5], [-5.62, -0.02, 24.0, 0.3, 7]]) if (fine) boulder(m, S, u, o, y, [s, s * 0.9, s * 0.8], k, k, { tones: FIELD.map(lin), sides: [10, 6], square: 0.4 });
  for (const [i, [u, o, r, h]] of [[-11.3, 0.2, 0.9, 1.25], [-10.4, -0.25, 0.85, 1.2], [-9.5, -0.5, 0.85, 1.3], [-8.6, -0.75, 0.85, 1.22], [-7.7, -0.9, 0.9, 1.2], [-6.8, -1.0, 0.85, 1.12], [-5.95, -0.95, 0.85, 1.02], [-5.1, -0.95, 0.75, 0.95], [-4.4, -0.85, 0.6, 0.85]].entries()) if (fine || i % 2 === 0) { const [x, , z] = S.at(u, o, 0); leafMound(m, [x, z, 24.28], r * (fine ? 1 : 1.3), h + 0.12, { looks: OLEARIA, flowers: 0.4, many: near ? 2100 : 900, size: 0.055, petal: 0.03, core: 0.93, loose: 0.45, afar: [0x77835f, 0x6a7753].map((c) => of('render', c)), seed: 20 + i }); }
  boulderLine(m, S, [[-2.4, 5.5, 23.75], [-0.9, 5.55, 23.7], [0.8, 5.75, 23.65], [2, 5.85, 23.6]], 22.4, 23.6, { size: 0.34, wide: 0.45, seed: 31 });
  forkedPalm(m, S, { at: [13.3, 0.6], foot: 23.4, fork: 25.3, r: 0.13, kind: 'palecrown', heads: [[13.3, 0.6, 27.3, 1.9], [14.1, 0.2, 26.7, 1.8], [12.6, 1.1, 26.6, 1.8], [13.8, 1.3, 26.2, 1.7], [12.9, -0.1, 26.1, 1.7]] });
  aBoard(m, S, -8.22, 0.86, 23.58, { wide: 0.76, high: 1.2, turn: 0.12, wood: 0x24262a, words: [['olivias kitchen', 1.0, 0.07, 0.5], ['olivias times', 0.86, 0.042, 0.56], ['olivias days', 0.77, 0.042, 0.42], ['olivias drinks', 0.6, 0.042, 0.44], ['olivias lunches', 0.5, 0.042, 0.32], ['olivias cake', 0.4, 0.042, 0.42]] });
}

export const VINE_CAFE = { 232371385: built(cafe, wings, hut, yard, (m) => grow(m, 'vinecafe')) };
