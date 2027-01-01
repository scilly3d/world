// The three bungalows in one row behind the sea wall at Porthcressa, Hugh Town (OpenStreetMap 233003459, 992434024, 992434025, from the west), and the teal shed between them and the cottages (992434058, beachrow.js): a white one with two glazed dormers,
// a cream one under brown tiles with a flat-roofed porch, and one whose blue-grey roof runs forward over a wide dormer to a glass garden room.
// The cream and the glazed one are as P453 and P447 show them from across the bay in August 2015. The white one has been rebuilt since: it is as P1121 (2024), P1403 and the survey of 2023 have it. Cameras solved with beachrow.js, P1121's by the white one's own corners.
// Judged, for no photograph shows them: the backs, which follow the map's outline and the survey, the west end wall, and the foot of the white one's front, which trees hide in P1121.
// u runs along the fronts from west to east, o out to the beach; heights are above mean sea level.
import { corrugated, glazing } from '../kit.js';
import { lichen, slated } from '../recipes.js';
import { Frame } from '../parts.js';
import { built, gloss, of } from '../kit/basics.js';
import { gabledBlock } from '../kit/walls.js';
import { flatRoom } from '../kit/porches.js';
import { boxDormer, crest, hippedRoof, hippedSlope, vergeBed } from '../kit/roofs.js';
import { casement, glassLeaf } from '../kit/windows.js';
import { pipeRun, wallDish } from '../kit/fittings.js';
import { cappedStack, chimneyPot } from '../kit/chimneys.js';
import { eastGarden, shedGarden, wallMiddle, whiteBungalowGarden } from './beachgardens.js';

const F = new Frame(158.257, -433.745, 0.93015, -0.36717);
const WHITE = of('render', 0xf1f1ee), CREAM = of('render', 0xe9dfc6), TRIM = gloss(0xf4f5f4), LEAD = of('concrete', 0x8d9297), CHEEK = of('slate', 0x292c33), STONE = of('concrete', 0x94836a), CLAY = of('concrete', 0x8f4a35);
const skin = (slate, growth, grown, more) => ({ slate, growth, grown, wide: 0.24, gauge: 0.18, vary: 0.16, ...more }), TILES = skin([0x6c6255, 0x74695b, 0x645a4e], [0x86714f, 0x7e6d53, 0x8f774e], lichen({ ridge: 0.5, all: 0.16 })), BLUE = skin([0x454b56, 0x4b515c, 0x3f4550], [0x6d6b62, 0x8a7448], lichen({ ridge: 0.18, all: 0.03 })), RUST = skin([0x5d5249, 0x655950, 0x554b43], [0x8a6a42, 0x7c6748], lichen({ ridge: 0.4, all: 0.2 }));
const RIDGE = [-2.727, 12.72], EAVE = [0.2, 10.063], REAR = [-7.35, 9.95], K = (RIDGE[1] - EAVE[1]) / (EAVE[0] - RIDGE[0]), FOOT = 5.6, on = (o) => RIDGE[1] - K * (o - RIDGE[0]), pane = { ajar: false, deep: 0.1 };

// A stack with red pots on the ridge between two of them
function stack(m, u) { cappedStack(m, F, { u, o: RIDGE[0], l: 0.72, w: 0.95, y0: 12.0, y1: 13.75, look: STONE, cap: of('concrete', 0x85765e) }); for (const d of [-0.22, 0.22]) chimneyPot(m, F, u, RIDGE[0] + d, 13.72, 0.42, CLAY, 0.11); }

// The white bungalow since it was rebuilt: a blue-grey roof hipped to the west, two flat-topped dormers flush with the front and glazed from top to bottom, a wing out to the lane under a gable, and a flat room in the corner of the two (P1121, P1403 and the survey of 2023).
const SLATEBLUE = { slate: [0x454b58, 0x4a505d, 0x404652], growth: [0x5b5f66, 0x63625c], grown: lichen({ ridge: 0.04, all: 0.02 }) }, AFAR = of('slate', 0x454b58), JOINT = of('concrete', 0x33373f), IRON = gloss(0x23262a, 'black');
function white(m) {
  const a = -0.35, b = 12.7, back = -6.6, top = 13.45, eave = 11.55, mid = -2.9, hip = 2.2, fine = m.level > 1, clear = { ajar: false, deep: 0.06, frame: 0.05, paint: IRON, sill: false }, roof = { ...SLATEBLUE, wide: 0.3, gauge: 0.22, bed: of('slate', 0x2c3038) };
  const D = [[1.75, 5.8, [0.31, 0.65]], [8.8, 11.75, [0.3, 0.6, 0.86]]], lid = 12.85, low = 10.6, W = F.across(a, 0, -1), E = F.across(b, 0, 1), B = F.back(0, 0);
  hippedRoof(m, F, { u0: a, u1: b, o0: 0, o1: back, R: [[hip, mid], [b + 0.25, mid]], top, eave, over: 0.25, ...roof, sides: ['front', 'back', 'left'], fascia: TRIM, hips: (side, k) => (side === 'ridge' || side === 'left' || (side === 'front' ? k === 0 : k === 1) ? JOINT : null), notch: D.map(([p, q]) => [p - 0.1, q + 0.1]), seed: 5 });
  if (m.level < 3) for (const [f, p] of [[F, [[a - 0.25, 0.25, eave - 0.16], [b + 0.25, 0.25, eave - 0.16], [b + 0.25, mid, top], [hip, mid, top]]], [B, [[-b - 0.25, 6.85, eave - 0.13], [0.6, 6.85, eave - 0.13], [-hip, 2.9, top], [-b - 0.25, 2.9, top]]], [W, [[-6.85, 0.25, eave - 0.18], [0.25, 0.25, eave - 0.18], [mid, -2.55, top]]]]) m.flat(f, p.map(([u, o, y]) => [u, o, y - 0.04]), [0, 0.6, 1], { ...AFAR, whole: true });
  // its walls: pale split stone under the west dormer and on to the east one, a white band over a wide dark window there
  const wall = (u0, u1, y1, look, holes = []) => m.wall(F, { u0, u1, y0: FOOT, top: [[u0, y1], [u1, y1]], look, holes }), SPLIT = of('coursed', 0xb2b6b8);
  wall(a, D[0][0], eave, WHITE); wall(D[0][0], D[0][1], low, SPLIT); wall(D[0][1], D[1][0], eave, SPLIT, [casement(6.4, 7.2, 7.9, 9.4, { split: [0.5] }, clear)]); wall(D[1][0], D[1][1], low, WHITE, [casement(8.95, 11.5, 7.5, 9.8, { split: [1 / 3, 2 / 3] }, clear)]); wall(D[1][1], b, eave, WHITE);
  for (const [p, q, split] of D) boxDormer(m, F, { u0: p, u1: q, o: 0.02, foot: low + 0.12, lid, slope: [[mid, top], [0, eave]], holes: [casement(p + (p < 4 ? 1.35 : 0.14), q - 0.14, 10.72, 12.68, { split }, clear)], look: TRIM, cheeks: WHITE, edge: TRIM, cover: of('concrete', 0x8b8d90), thick: 0.14, over: 0.16 });
  m.box(F, 5.95, 7.45, 0, 0.75, 9.72, 9.84, TRIM, { under: true }); m.flat(F, [[5.95, 0, 10.15], [7.45, 0, 10.15], [7.45, 0.75, 9.85], [5.95, 0.75, 9.85]], [0, 0.4, 1], AFAR);
  m.wall(B, { u0: -b, u1: -a, o: -back, y0: FOOT, top: [[-b, eave], [-a, eave]], look: WHITE, holes: [] }); m.wall(W, { u0: back, u1: 0, y0: FOOT, top: [[back, eave], [0, eave]], look: WHITE });
  m.wall(E, { u0: 0, u1: -back, y0: FOOT, top: [[0, eave], [-mid, top - 0.08], [-back, eave]], look: WHITE }); vergeBed(m, F, b + 0.25, [[0.25, eave - 0.16], [mid, top], [back - 0.25, eave - 0.13]], { w: 0.1, look: JOINT, side: 1 });
  const light = (f, u0, u1, mid, ridge, o, y, from, to) => { if (m.level > 0.5) m.skylight(f, { u0, u1, mid, ridge, o, y, from, to }); };
  light(W, -3.35, -2.65, -2.55, top, 0, eave, 0.43, 0.68); light(F, 7.0, 7.9, mid, top, 0, eave, 0.38, 0.62);
  // the wing to the lane, its west slope the longer one; the dark round-headed recess in its gable is P1403's
  const G = F.across(7.5, 0, 1), end = 10.6, peak = 12.7; gabledBlock(m, G, { u0: 4.25, u1: end, ridge: [0, peak], front: { o: 3.9, eave: [4.1, 9.55] }, back: { o: -4.1, eave: [-4.3, 10.35] }, over: [0, 0.1], foot: FOOT, cover: AFAR, slates: { ...SLATEBLUE, wide: 0.3, gauge: 0.22 }, crest: JOINT, fascia: TRIM, spout: TRIM, barge: { look: TRIM, high: 0.16 }, seed: 9, walls: { front: { look: WHITE, holes: [] }, back: { look: WHITE, holes: [] }, right: { look: WHITE, holes: [] } } });
  light(G, 7.0, 7.75, 0, peak, -4.3, 10.35, 0.27, 0.5);
  { const arch = [[-0.75, FOOT + 1.4], [0.75, FOOT + 1.4], ...Array.from({ length: 9 }, (_, i) => [0.75 * Math.cos((i * Math.PI) / 8), 9.7 + 0.75 * Math.sin((i * Math.PI) / 8)])]; m.flat(G.across(end, 0, 1), arch.map(([u, y]) => [u, 0.02, y]), [0, 1, 0], IRON); }
  flatRoom(m, F, a, 3.4, 6.6, 9.5, FOOT, 10.3, WHITE);
  // the last of the old roof, brown tiles, runs on from the bungalow next door
  gabledBlock(m, F, { u0: b, u1: 13.45, ridge: RIDGE, front: { o: 0, eave: EAVE }, back: { o: -7.2, eave: REAR }, foot: FOOT, cover: of('slate', 0x6d6254), slates: { ...TILES, wide: 0.27, gauge: 0.24 }, crest: of('concrete', 0x7d6844), fascia: TRIM, spout: TRIM, seed: 3, walls: { front: { look: WHITE, holes: [] }, back: { look: WHITE, holes: [] }, left: { look: WHITE, holes: [] } } });
  stack(m, 14.2); if (fine) { wallDish(m, F, 12.15, 0, 9.0, TRIM, 0.4, 0.6, of('render', 0xc9cbca)); pipeRun(m, F, [[8.66, 0.27, 11.4], [8.66, 0.06, 11.2], [8.66, 0.06, 7.5]], IRON); pipeRun(m, F, [[13.4, 0.06, 9.95], [13.4, 0.06, 7.1]], TRIM); }
  whiteBungalowGarden(m);
}

function cream(m) {
  const a = 13.45, b = 20.9, o = 1.2; gabledBlock(m, F, { u0: a, u1: b, ridge: [RIDGE[0], 12.64], front: { o: 0, eave: [0.2, 10.0] }, back: { o: -7.2, eave: REAR }, foot: FOOT, cover: of('slate', 0x6d6254), slates: { ...TILES, wide: 0.27, gauge: 0.24 }, crest: of('concrete', 0x8f6a3d), fascia: TRIM, spout: TRIM, seed: 7, walls: { front: { look: CREAM, holes: [casement(20.2, 20.75, 8.9, 9.55, { split: [] }, pane)] }, back: { look: CREAM, holes: [] } } }); stack(m, 21.45);
  // its porch: a flat slab that runs on over the door beside it
  const slot = casement(17.09, 17.57, 8.68, 9.4, { split: [], vent: [0.72] }, pane), gate = { u0: 18.85, u1: 20.3, y0: 7.05, y1: 9.6, style: null, sill: false, deep: 1.1 }, R = F.across(20.55, 0, 1), L = F.across(16.06, 0, -1);
  m.wall(F, { u0: 16.06, u1: 20.55, o, y0: FOOT, top: [[16.06, 9.84], [20.55, 9.84]], look: CREAM, holes: [slot, gate] }); m.wall(L, { u0: 0, u1: o, y0: FOOT, top: [[0, 9.84], [o, 9.84]], look: CREAM }); m.wall(R, { u0: -o, u1: 0, y0: FOOT, top: [[-o, 9.84], [0, 9.84]], look: CREAM });
  m.box(F, gate.u0, gate.u1, 0.05, 1.2, FOOT, 7.05, LEAD); m.flat(F, [[gate.u0, 0.1, 7.05], [gate.u1, 0.1, 7.05], [gate.u1, 0.1, 9.6], [gate.u0, 0.1, 9.6]], [0, 1, 0], of('render', 0x3a3a38)); if (m.level > 1) glassLeaf(m, F, 0.18, [18.95, 19.8], 7.07, 9.1, { low: 'panel', seed: 5 });
  m.box(F, 15.85, 20.85, 0, 1.45, 9.84, 9.97, of('concrete', 0x8f9190), { under: true }); if (m.level > 1) pipeRun(m, F, [[16.0, 1.24, 9.8], [16.0, 1.24, 7.0]], TRIM);
  flatRoom(m, F, 13.6, 19.5, 7.2, 9.8, FOOT, 9.9, CREAM, [casement(-18.4, -17.0, 8.3, 9.4, { split: [0.5] }, pane), casement(-15.4, -14.4, 8.3, 9.4, { split: [0.5] }, pane)]);
  wallMiddle(m);
}

function glazed(m) {
  const a = 20.9, b = 30.6, top = 12.62, R0 = RIDGE[0], out = [1.72, 8.86], k = (top - out[1]) / (out[0] - R0), y = (o) => top - k * (o - R0), back = [-7.35, 9.5], hip = 27.0, E = F.across(0, 0, 1), W = F.across(a, 0, -1), B = F.back(0, 0), fine = m.level > 1, low = 8.72, edge = b + 0.25;
  m.wall(F, { u0: a, u1: b, o: 1.5, y0: FOOT, top: [[a, low], [b, low]], look: WHITE, holes: [casement(23.0, 26.0, 6.5, 8.5, { split: [1 / 3, 2 / 3] }, pane), casement(27.2, 29.2, 6.5, 8.5, { split: [0.5] }, pane)] }); m.wall(B, { u0: -b, u1: -a, o: 7.2, y0: FOOT, top: [[-b, 9.45], [-a, 9.45]], look: WHITE, holes: [casement(-30, -29, 7.7, 8.8, { split: [0.5] }, pane)] });
  m.wall(W, { u0: -7.2, u1: 1.5, y0: FOOT, top: [[-7.2, 9.45], [R0, top - 0.1], [1.5, low + 0.2]], look: WHITE }); m.wall(E, { u0: -1.5, u1: 7.2, o: b, y0: FOOT, top: [[-1.5, low], [7.2, low + 0.5]], look: WHITE, holes: [casement(2.0, 3.2, 7.4, 8.5, { split: [0.5] }, pane)] });
  const G = F.across(0, 0, 1), side = { top: [hip, top], foot: [edge, 9.0] }, run = Math.hypot(edge - hip, top - 9.0); // G looks east: its u is -o
  const draw = (g, l, r, t, f, hips, how, seed) => (m.level > 2 ? hippedSlope(m, g, l, r, t, f, { hips, ...how, seed }) : null), n0 = edge - hip;
  draw(F, a, edge, [R0, top], out, { right: [out[1], n0] }, BLUE, 3); draw(B, -edge, -a, [-R0, top], [-back[0], back[1]], { left: [back[1], n0] }, BLUE, 5);
  const C = [[hip, R0, top], [edge, out[0], out[1]], [edge, back[0], back[1]]], COVER = { ...of('slate', 0x474d57), whole: true }, d = m.level > 2 ? 0.05 : 0;
  m.flat(F, [[a, R0, top - d], [hip, R0, top - d], [edge, out[0], out[1] - d], [a, out[0], out[1] - d]], [0, k, 1], COVER); m.flat(F, [[a, R0, top - d], [hip, R0, top - d], [edge, back[0], back[1] - d], [a, back[0], back[1] - d]], [0, -0.7, 1], COVER);
  if (m.level > 2) { const mid = (o) => o; slated(m, G, { left: (v) => -R0 + (mid(-out[0]) + R0) * (v / run), right: (v) => -R0 + (-back[0] + R0) * (v / run), top: side.top, foot: [edge, (out[1] + back[1]) / 2], ...RUST, seed: 9 }); } m.flat(F, C.map(([u, o, h]) => [u, o, h - d]), [1, 0, 0.8], { ...of('slate', 0x5d5249), whole: true });
  for (const [p, q] of [[C[0], C[1]], [C[0], C[2]], [[a, R0, top], C[0]]]) crest(m, F, [p[0], p[1], p[2] + 0.05], [q[0], q[1], q[2] + 0.05], of('concrete', 0x8a6c44), 0.085); vergeBed(m, F, a + 0.03, [out, [R0, top], back], { w: 0.12, look: LEAD, side: -1 });
  m.box(F, a, edge, out[0] - 0.05, out[0], out[1] - 0.16, out[1] + 0.02, TRIM, { under: true }); m.box(B, -edge, -a, 7.3, 7.35, back[1] - 0.16, back[1] + 0.02, TRIM, { under: true });
  // the wide dormer: five lights, slates round them, its lid running back almost to the ridge
  const w = casement(22.38, 25.59, 10.14, 11.05, { split: [0.23, 0.44, 0.6, 0.79] }, { ajar: 2, deep: 0.04, frame: 0.08 }), o = 0.47; boxDormer(m, F, { u0: 21.84, u1: 26.13, o, foot: y(o), lid: 11.34, slope: [[R0, top], out], holes: [w], look: TRIM, cheeks: CHEEK, edge: TRIM, cover: of('slate', 0x55544f), thick: 0.13, over: 0.3 });
  if (fine) { m.box(F, 21.84, 22.3, o, o + 0.02, y(o), 11.33, TRIM, { under: true }); m.box(F, 25.66, 26.13, o, o + 0.02, y(o), 11.33, CHEEK, { under: true }); m.box(F, 22.3, 25.66, o, o + 0.1, 10.0, 10.1, TRIM, { under: true }); }
  const apron = [[o + 0.02, y(o) + 0.07], [out[0] - 0.05, y(out[0] - 0.05) + 0.07]]; m.flat(F, [[21.9, ...apron[0]], [26.2, ...apron[0]], [26.2, ...apron[1]], [21.9, ...apron[1]]], [0, k, 1], of('concrete', 0x8b9aa3)); if (fine) for (let u = 21.95; u < 26.25; u += 0.47) m.mesh.bar(F.at(u, apron[0][0], apron[0][1] + 0.015), F.at(u, apron[1][0], apron[1][1] + 0.015), 0.022, of('concrete', 0xa3aeb4), 5);
  { const P = (u, v) => [u, v, y(v) + 0.09]; m.flat(F, [P(27.55, -0.5), P(28.25, -0.5), P(28.25, 0.35), P(27.55, 0.35)], [0, k, 1], gloss(0x5f6d72, 'navy')); if (fine) for (const [p, q] of [[P(27.55, -0.5), P(28.25, -0.5)], [P(28.25, -0.5), P(28.25, 0.35)], [P(28.25, 0.35), P(27.55, 0.35)], [P(27.55, 0.35), P(27.55, -0.5)]]) m.mesh.bar(F.at(...p), F.at(...q), 0.03, LEAD, 5); }
  // the garden room: white posts and doors, a roof of pale corrugated sheets with three caps in it
  const [p, q, e, head, sill] = [21.98, 30.5, 3.8, 8.42, 6.95], A = F.at(0, e, 0), N = new Frame(A[0], A[2], ...F.t), H = (v) => 8.98 - ((v - 1.5) * 0.5) / 2.3;
  m.wall(N, { u0: p, u1: q, y0: FOOT, top: [[p, 6.5], [q, 6.5]], look: WHITE }); glazing(m, N, 0, { u0: p, u1: q, y0: 6.5, top: [[p, head], [q, head]], at: [22.91, 23.66, 24.53, 25.21, 25.74, 26.61, 27.3, 28.0, 28.74, 29.6], rails: [], look: TRIM, w: 0.13, seed: 61 });
  if (fine) for (const [s, t] of [[23.66, 24.53], [25.74, 26.61], [28.0, 28.74]]) glassLeaf(m, N, 0.035, [s + 0.02, t - 0.02], 6.52, head - 0.1, { low: 'panel', seed: s });
  const end = (g, s, list) => { const [i, j] = [s * 1.5, s * e].sort((x, z) => x - z), t = [[i, H(Math.abs(i)) - 0.05], [j, H(Math.abs(j)) - 0.05]]; m.wall(g, { u0: i, u1: j, y0: FOOT, top: [[i, sill], [j, sill]], look: WHITE }); glazing(m, g, 0, { u0: i, u1: j, y0: sill, top: t, at: list.map((v) => i + (j - i) * v), rails: [], look: TRIM, w: 0.09, seed: 67 }); }; end(F.across(p, 0, -1), 1, [0.5]); end(F.across(q, 0, 1), -1, [0.33, 0.66]);
  const sheet = gloss(0xd5dade, 'white'), foot = [e + 0.2, H(e + 0.2)], head2 = [1.4, 9.0]; corrugated(m, F, { u0: p - 0.12, u1: q + 0.12, o0: head2[0], y0: head2[1], o1: foot[0], y1: foot[1] }, of('sheet', 0xd3dade), { pitch: 0.15, deep: 0.03, seed: 5, vary: 0.05 }); m.flat(F, [[p - 0.12, head2[0], head2[1] - 0.03], [q + 0.12, head2[0], head2[1] - 0.03], [q + 0.12, foot[0], foot[1] - 0.03], [p - 0.12, foot[0], foot[1] - 0.03]], [0, -0.2, -1], sheet);
  m.box(F, p - 0.12, q + 0.12, foot[0] - 0.05, foot[0], foot[1] - 0.14, foot[1] + 0.02, TRIM, { under: true }); if (fine) for (const u of [23.7, 26.2, 28.5]) m.box(F, u - 0.3, u + 0.3, 2.0, 2.55, H(2.3), H(2.3) + 0.17, TRIM);
  flatRoom(m, F, 24.3, 30.6, 7.2, 9.8, FOOT, 9.4, WHITE, [casement(-29.2, -27.8, 7.6, 8.8, { split: [0.5] }, pane), casement(-26.4, -25.2, 7.6, 8.8, { split: [0.5] }, pane)]);
  eastGarden(m);
}

// The teal shed of upright boards under grey felt, two small dark windows under its eave.
function shed(m) {
  const S = new Frame(158.35, -424.6, -0.0857, -0.9963), L = 5.0, D = -2.35, TEAL = of('boards', 0x173f41), FELT = of('concrete', 0x77716b), y0 = 7.0, dark = (u0, u1) => ({ u0, u1, y0: 8.75, y1: 9.15, style: { split: [0.5] }, make: 'casement', paint: gloss(0x1d4f4d, 'green'), frame: 0.04, sill: false, ajar: false, deep: 0.05 });
  gabledBlock(m, S, { u0: 0, u1: L, ridge: [D / 2, 9.72], front: { o: 0, eave: [0.12, 9.3] }, back: { o: D, eave: [D - 0.12, 9.3] }, over: [0.1, 0.1], foot: y0, cover: FELT, spout: TEAL, barge: { look: gloss(0x8d9492, 'grey'), high: 0.1 }, seed: 5, walls: { front: { look: TEAL, holes: [dark(1.15, 2.15), dark(2.35, 3.35)] }, back: { look: TEAL }, left: { look: TEAL }, right: { look: TEAL } } });
  if (m.level > 2) for (let u = 0.17; u < L; u += 0.17) m.box(S, u - 0.006, u + 0.006, 0, 0.006, y0, 8.7, gloss(0x174f4c, 'green')); if (m.level > 1) pipeRun(m, S, [[0.03, 0.06, 9.25], [0.03, 0.06, 7.4]], TRIM);
  shedGarden(m);
}

export const BEACH_BUNGALOWS = { 233003459: built(white), 992434024: built(cream), 992434025: built(glazed), 992434058: built(shed) };
