// The north end of the Porthmellon estate, St Mary's: the big pale shed in the middle of the yard (OpenStreetMap 232838219), the tall flat-roofed one beside it (..220), the long shed by the track whose far end rises (..238), the grey one behind it in the hedge (233007289),
// and two small ones, the low shed with four clear strips (232838225) and the little grey-roofed one in the yard (..237).
// Read from two photographs from the air that look at them from opposite sides: P84, undated, from the north-east, and P431, of May 2013, from the south-west, with the laser survey; the same corners in both come out within half a metre. P1154 shows the grey roof behind from the road above.
// The big shed and the long one are as P1631, a later picture from high up, and the survey of 2023 have them: new pale roofs with solar panels, the long one in three slopes where it had a low ridge and a cross gable before. The others are as in 2013.
// Judged, as no photograph shows them: the two sheds' far walls since then, and how many panels lie in each block (P1631 shows the blocks, not every panel); every door but the open bay and the narrow door in the long shed's yard side; the big shed's low annex (survey and map; P431 has only a grey-brown patch there); the small sheds' doors and lower walls; all walls that stand in the hedge.
// Each shed has its ridge along u, its middle at 0, 0, o out from the ridge; heights are metres over mean sea level.
import { corrugated } from '../kit.js';
import { Frame } from '../parts.js';
import { built, gloss, of, outward } from '../kit/basics.js';
import { solarPanels } from '../kit/roofs.js';
import { boardCrate, bulkBag, pallets, tarpaulin } from '../kit/quayside.js';
import { boardedBarn, laidWall, openBay, pentBlock, railDoor, sheetGable, sheetShed } from '../kit/walls.js';
import { plankDoors } from '../kit/windows.js';

const turned = (x, z, deg) => new Frame(x, z, Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)), LAND = new Frame(0, 0, 1, 0), sheet = (hex) => of('sheet', hex), cement = (hex) => of('concrete', hex);
const both = (wall, half, y) => ({ front: { o: wall, eave: [half, y] }, back: { o: -wall, eave: [-half, y] } }), clad = (hex, pitch = 0.2) => ({ look: sheet(hex), sheets: { pitch, deep: 0.035, streaks: 0.1 } });
const boards = (...tones) => ({ look: of('boards', tones[0]), boards: { tones, look: of('boards', tones[0]), wide: 0.17, vary: 0.25, from: 2 } }), plate = (hex) => ({ look: of('render', hex) });
// A door on a shed's end wall, o0..o1 in the shed's own o.
const atEnd = (f, u, way, o0, o1) => { const { g, s } = outward(f, u, way), [a, b] = [s * o0, s * o1].sort((p, q) => p - q); return { g, u0: a, u1: b }; };

// ---- the big shed: cream ribbed sheets, its roof white now, with two blocks of solar panels on the slope to the yard over a wall of grey and dark blue-grey sheets (P1631); its ridge runs north-east, o to the south-east
const G = () => turned(868.64, -667.09, -40.6), PALE = sheet(0xe2e3e4), TRIM = sheet(0xbfc2b8), LEAF = sheet(0x8d958f), BROWNISH = cement(0x948c84);
function big(m) {
  const f = G(), wall = clad(0xcfd1c5), R = [0.1, 8.28], eave = (o) => R[1] - ((R[1] - 7.0) / 6.1) * (o - R[0]); boardedBarn(m, f, { u0: -8.95, u1: 8.95, ridge: R, ...both(6.0, 6.2, 7.0), foot: 2.1, cover: { sheet: PALE, waves: { pitch: 0.2, deep: 0.035, hollow: 0.14, vary: 0.05 } }, verge: PALE, cap: PALE, over: 0.16, spout: TRIM, seed: 3, walls: { front: clad(0x96938f, 0.3), back: wall, left: wall, right: wall } });
  sheetGable(m, f, { o: 6.03, y0: 2.1, top: [[-0.6, eave(6.0) - 0.08], [8.95, eave(6.0) - 0.08]] }, sheet(0x686c7a), { pitch: 0.3, deep: 0.035, streaks: 0.1, seed: 12 }); // the darker half of the yard side
  if (m.level > 0.5) for (const [a, b] of [[-7.95, -0.3], [0.95, 8.35]]) solarPanels(m, f, { u0: a, u1: b, top: [1.5, eave(1.5)], foot: [5.75, eave(5.75)], across: 7, down: 2, proud: 0.035, cells: CELL, frame: RAIL });
  for (const [a, b] of [[-6.6, -2.4], [2.2, 6.4]]) railDoor(m, f, { u0: a, u1: b, y0: 2.5, y1: 5.9, o: 6.04, look: LEAF, trim: TRIM, way: 0, seed: a + 9 });
  const d = atEnd(f, 8.95, 1, -4.6, -3.7); railDoor(m, d.g, { u0: d.u0, u1: d.u1, y0: 2.75, y1: 4.8, leaves: 1, look: LEAF, trim: TRIM, way: 0, seed: 5 });
  // the low annex on its north-west side
  const low = plate(0x9a948a); pentBlock(m, f, { u0: -3.1, u1: 3.5, high: [-6.0, 5.35], low: [-10.0, 4.95], foot: 2.1, walls: { back: low, left: low, right: low }, over: [0.1, 0.1, 0, 0.12], lay: (q, g, { u0, u1, rows: [a, b] }) => corrugated(q, g, { u0, u1, o0: a[0], y0: a[1], o1: b[0], y1: b[1] }, BROWNISH, { pitch: 0.146, deep: 0.04, vary: 0.14, seed: 8 }), cover: BROWNISH, verge: of('boards', 0x857c70), seed: 6 });
}

// ---- the tall one: a flat white roof, upright sheets of a pale grey-green; u runs south-east, o to the south-west
const T = () => turned(865.37, -683.79, 51.5), WHITE = sheet(0xe3e7ea), SAGE = 0xb9c2bd;
function tall(m) {
  const f = T(), W = (hex) => ({ look: sheet(hex), sheets: { pitch: 0.2, deep: 0.03, streaks: 0.1 } }), [A, B, back, front] = [-7.12, 7.12, -3.45, 3.35], roof = (o) => 9.14 + (o - back) * 0.016, K = f.back(0, 0);
  boardedBarn(m, f, { u0: A, u1: B, ridge: [front - 0.02, roof(front)], front: { o: front, eave: [front + 0.1, roof(front) - 0.005] }, back: { o: back, eave: [back - 0.12, roof(back)] }, foot: 2.3, cover: { sheet: WHITE, waves: { pitch: 0.2, deep: 0.03, hollow: 0.08, vary: 0.04 } }, verge: sheet(0xcfd6d9), cap: null, over: 0.12, seed: 7, walls: { front: W(0xdfe1dc), back: W(SAGE), left: W(SAGE), right: W(SAGE) } });
  if (m.level > 0.5) m.box(K, -5.45, -4.15, -back, -back + 0.06, 6.3, 7.0, gloss(0x9fb4c6, 'blue', 130), { under: true }); // a pale blue plate high on the yard side
  railDoor(m, f, { u0: 2.6, u1: 6.2, y0: 2.75, y1: 6.2, o: front, look: sheet(0xa9b2af), trim: sheet(0xd3d8d6), way: -1, seed: 4 });
}

// ---- the long shed since it was rebuilt: one wide white slope up from the hedge side with two blocks of solar panels on it, a step down to a narrower grey slope on the yard side, and at the far end a part whose roof rises to the end wall (P1631 and the survey).
// u runs north-west from the yard's inland end, o to the north-east
const L = () => turned(844.53, -646.54, -136.8), WHITER = sheet(0xe4e5ea), GREYER = sheet(0xb9b9bf), FLASH = sheet(0xd3d4da), BARN = boards(0x6a6163, 0x625a5c, 0x736a6a, 0x585153), CELL = of('render', 0x3b3c49), RAIL = gloss(0xb4b6bd);
// A rectangular slope of ribbed sheets from `top` to `foot` ([o, y]), with a thin edge round it.
function slope(m, f, u0, u1, top, foot, look, seed) {
  const d = 0.05, n = [0, (top[1] - foot[1]) / Math.abs(foot[0] - top[0]) * Math.sign(foot[0] - top[0]), 1];
  if (m.level > 1) corrugated(m, f, { u0, u1, o0: top[0], y0: top[1], o1: foot[0], y1: foot[1] }, look, { pitch: 0.25, deep: 0.03, hollow: 0.1, vary: 0.05, seed });
  m.flat(f, [[u0, top[0], top[1] - d], [u1, top[0], top[1] - d], [u1, foot[0], foot[1] - d], [u0, foot[0], foot[1] - d]], n, { ...look, whole: true });
  for (const [a, b] of [[u0 - 0.02, u0 + 0.06], [u1 - 0.06, u1 + 0.02]]) m.flat(f, [[a, top[0], top[1] + 0.035], [b, top[0], top[1] + 0.035], [b, foot[0], foot[1] + 0.035], [a, foot[0], foot[1] + 0.035]], n, FLASH);
}
function long(m) {
  const f = L(), FLOOR = 2.45, A = -16.9, B = 17.85, back = -6.45, front = 6.4, step = 2.3, wide = (o) => 7.92 - 0.1676 * (step - o), yard = (o) => 6.9 - 0.14 * (o - step), rise = (u) => 6.95 + 0.17 * (u - 12), edge = -2.5, E = f.across(0, 0, 1), some = m.level > 0.5;
  slope(m, f, A - 0.15, B + 0.12, [step + 0.12, wide(step + 0.12)], [back - 0.25, wide(back - 0.25)], WHITER, 3); slope(m, f, A - 0.15, 11.9, [step, yard(step)], [front + 0.25, yard(front + 0.25)], GREYER, 5);
  slope(m, E, -front - 0.2, -edge, [B + 0.14, rise(B + 0.14)], [8.0, rise(8.0)], GREYER, 7);
  // two blocks of panels on the wide slope
  const on = (o) => [o, wide(o)]; if (some) { solarPanels(m, f, { u0: -14.1, u1: 1.5, top: on(-3.85), foot: on(-5.95), across: 9, down: 2, proud: 0.035, cells: CELL, frame: RAIL }); solarPanels(m, f, { u0: -14.1, u1: 8.3, top: on(-0.8), foot: on(-2.95), across: 13, down: 2, proud: 0.035, cells: CELL, frame: RAIL }); }
  // the upright strip where the white slope stands over the other, the one beside the raised end, and its far wall
  m.wall(f, { u0: A, u1: B, o: step, y0: 6.5, top: [[A, wide(step) - 0.05], [B, wide(step) - 0.05]], look: FLASH }); m.wall(f.back(0, 0), { u0: -B, u1: -12.9, o: -edge, y0: 6.6, top: [[-B, rise(B) - 0.05], [-12.9, rise(12.9) - 0.05]], look: FLASH });
  laidWall(m, E, { u0: -front, u1: -back, o: B, y0: 2.0, top: [[-front, rise(B) - 0.05], [-edge, rise(B) - 0.05], [-edge + 0.01, wide(edge) - 0.05], [-back, wide(back) - 0.05]] }, BARN, 1, 6);
  laidWall(m, f.across(0, 0, -1), { u0: back, u1: front, o: -A, y0: 2.0, top: [[back, wide(back) - 0.05], [step, wide(step) - 0.05], [step + 0.01, yard(step) - 0.05], [front, yard(front) - 0.05]] }, BARN, 1, 7);
  laidWall(m, f.back(0, 0), { u0: -B, u1: -A, o: -back, y0: 2.0, top: [[-B, wide(back) - 0.05], [-A, wide(back) - 0.05]] }, BARN, 1, 8);
  // the yard side: blue-grey as far as its middle, brown boards from there on (the bushes hide most of those), as it was in P431
  const bay = { u0: -10.6, u1: -7.95, y0: FLOOR, y1: 4.35 }, door = { u0: -15.0, u1: -14.15, y0: FLOOR, y1: 4.6 }, cut = (h) => ({ ...h, style: null, sill: false, deep: 0.1 }), e = yard(front) - 0.05;
  laidWall(m, f, { u0: A, u1: 0, o: front, y0: 2.0, top: [[A, e], [0, e]] }, { ...plate(0x858890), stain: { marks: [0x777a83, 0x93969c, 0x6c6e76], much: 0.35, cell: 0.14 }, holes: some ? [cut(door), cut(bay)] : [] }, 1, 3);
  laidWall(m, f, { u0: 0, u1: B, o: front, y0: 2.0, top: [[0, e], [8.35, e], [B, rise(B) - 0.05]] }, BARN, 1, 4);
  openBay(m, f, { ...bay, o: front - 0.1 }); if (some) plankDoors(m, f, { ...door, o: front - 0.08, wide: 0.14, tones: [0x3a3740, 0x34313a, 0x413e47], seed: 2 });
}
// The pale concrete edge of the lane along it (P431), a few centimetres over the survey's ground.
const EDGE = [[839.6, -667.9, 2.66], [841.5, -665.5, 2.55], [843.3, -663.1, 2.43], [845.7, -660.6, 2.3], [848.0, -658.1, 2.3], [850.4, -655.7, 2.31], [852.8, -653.2, 2.33]];
function edge(m) {
  for (let i = 0; i + 1 < EDGE.length; i++) { const [[x, z, y], [X1, Z1, Y1]] = [EDGE[i], EDGE[i + 1]], l = Math.hypot(X1 - x, Z1 - z), [a, b] = [(-(Z1 - z) / l) * 0.7, ((X1 - x) / l) * 0.7]; m.flat(LAND, [[x - a, z - b, y], [x + a, z + b, y], [X1 + a, Z1 + b, Y1], [X1 - a, Z1 - b, Y1]], [0, 0, 1], cement(i % 2 ? 0xb0aca3 : 0xaaa69d)); }
}
// ---- the grey shed in the hedge behind: steeper, narrow clear strips, a pale wall on the lane side; u runs south-east, o to the south-west
const H = () => turned(826.31, -640.19, 44.6);
function hedge(m) {
  const f = H(), DARK = boards(0x655f59, 0x5d5751, 0x6e6861), S = (side, u, from, to) => ({ side, u0: u - 0.25, u1: u + 0.25, from, to, look: sheet(0xd5d4cf) });
  sheetShed(m, f, { u0: -9.95, u1: 7.8, ridge: [0.15, 7.92], front: { o: 3.85, eave: [4.15, 5.5] }, back: { o: -3.85, eave: [-4.12, 5.37] }, foot: 2.1, sheet: { front: cement(0x68666c), back: cement(0x6e6965) }, lengths: [0.5], waves: { vary: 0.16 }, lights: [S(-1, 5.4, 0.6, 2.4), S(-1, 0.4, 0.4, 2.2), S(1, 0.4, 0.4, 1.9), S(1, -3.7, 2.1, 3.8)], walls: { front: plate(0xc3bfb5), back: DARK, left: DARK, right: DARK }, over: 0.18, seed: 13 });
  if (m.level > 0.5) { const d = atEnd(f, -9.95, -1, -1.2, 1.2); plankDoors(m, d.g, { ...d, y0: 2.6, y1: 5.0, o: 0.05, wide: 0.15, tones: [0x4f4b47, 0x58534e, 0x474340], seed: 6 }); }
}

// ---- the low shed between them: dark sheets, four clear strips from the ridge down each slope; u runs south-east, o to the south-west
const S = () => turned(851.86, -671.78, 48.8);
function low(m) {
  const f = S(), OLD = boards(0x6f665e, 0x665d56, 0x7a7168, 0x5d554e), strips = [1, -1].flatMap((side) => [-3.32, -1.35, 0.62, 3.28].map((u) => ({ side, u0: u - 0.33, u1: u + 0.33, from: 0.15, to: 2.75, look: sheet(side < 0 ? 0xdfe0e3 : 0x938a8e) })));
  sheetShed(m, f, { u0: -4.9, u1: 4.9, ridge: [0.1, 7.45], front: { o: 3.0, eave: [3.25, 5.18] }, back: { o: -2.85, eave: [-3.1, 5.13] }, foot: 2.1, sheet: { front: cement(0x716b6f), back: cement(0x6b6d78) }, lengths: [0.55], lights: strips, walls: { front: OLD, back: OLD, left: OLD, right: OLD }, over: 0.16, seed: 21 });
  if (m.level > 0.5) { const d = atEnd(f, 4.9, 1, -1.3, 1.3); plankDoors(m, d.g, { ...d, y0: 2.6, y1: 4.9, o: 0.05, wide: 0.15, tones: [0x554e48, 0x4d4741, 0x5d564f], seed: 7 }); }
}

// ---- the little one in the yard: slate-grey sheets, a cream gable to the south-west; u runs north-east, o to the south-east
const Y = () => turned(855.66, -694.3, -38.7);
function little(m) {
  const f = Y(), CREAM = plate(0xd8d3c6), SIDE = plate(0xa7a49d);
  sheetShed(m, f, { u0: -3.8, u1: 3.8, ridge: [0.15, 7.34], front: { o: 1.95, eave: [2.2, 6.28] }, back: { o: -1.95, eave: [-2.18, 6.18] }, foot: 3.1, sheet: cement(0x6c6f7d), lengths: [], walls: { front: SIDE, back: SIDE, left: CREAM, right: CREAM }, over: 0.14, seed: 25 });
  if (m.level > 0.5) { const d = atEnd(f, 3.8, 1, -0.85, 0.85); plankDoors(m, d.g, { ...d, y0: 3.75, y1: 5.85, o: 0.05, wide: 0.14, tones: [0x6d7377, 0x656b6f, 0x757b7f], seed: 8 }); }
}

// ---- what lies between them (P431): timber, sheets and pallets behind the low shed, blue covers in the yard, a white bag by the track
function yard(m) {
  const B = (u0, u1, o0, o1, y0, y1, hex) => m.box(S(), u0, u1, o0, o1, y0, y1, of('boards', hex), { under: true, back: true });
  tarpaulin(m, LAND, 880.4, -692.6, 3.1, [2.3, 2.0, 1.5], 4, of('render', 0x3f78b4)); tarpaulin(m, LAND, 876.0, -690.4, 3.05, [2.6, 1.5, 0.95], 9, of('render', 0x7f9fc4));
  for (const [i, [u0, u1, o0, o1, y, hex]] of [[-4.2, -0.6, -5.9, -5.1, 0.55, 0xa98f88], [-4.0, -0.9, -4.9, -4.2, 0.4, 0xb9b4b0], [-0.2, 2.9, -5.7, -4.9, 0.5, 0xc9c6c4], [0.1, 2.4, -4.7, -4.1, 0.3, 0x8f8a8c]].entries()) B(u0, u1, o0, o1, 2.5, 3.0 + y + i * 0.02, hex);
  // more of it loose on the ground towards the tall shed, white and pinkish lengths lying all ways
  for (const [i, [u, o, l, turn, hex]] of [[-5.2, -8.4, 2.6, 0.5, 0xc4bfbb], [-3.6, -7.3, 3.0, -0.35, 0xd6d3d0], [-2.0, -8.6, 2.4, 1.1, 0xb59d96], [-0.6, -7.4, 3.2, 0.15, 0xc9c5c2], [0.9, -9.0, 2.7, -0.8, 0xd9d7d5], [2.2, -7.6, 2.2, 0.75, 0xa58f88], [-3.0, -10.2, 2.9, 0.2, 0xbdb8b4], [-0.4, -10.5, 2.5, -0.5, 0xcfccc9]].entries()) { const q = S().at(u, o, 0), g = new Frame(q[0], q[2], Math.cos(turn + 0.85), Math.sin(turn + 0.85)); m.box(g, -l / 2, l / 2, -0.35, 0.35, 2.4, 2.95 + 0.09 * (i % 4), of('boards', hex), { back: true }); }
  if (m.level < 1) { // from afar the same things as plain boxes
    for (const [u0, u1, o0, o1, y1, hex] of [[3.3, 4.5, -5.8, -4.6, 3.85, 0x8b8276], [-6.45, -4.75, -5.3, -4.1, 3.8, 0xa08a66]]) m.box(S(), u0, u1, o0, o1, 2.5, y1, of('boards', hex), { back: true });
    for (const [x, z, a, b, y1, hex] of [[880.4, -692.6, 1.1, 0.95, 4.45, 0x3f78b4], [876.0, -690.4, 1.25, 0.7, 3.95, 0x7f9fc4], [841.2, -675.6, 0.48, 0.48, 3.85, 0xe4e7ea]]) m.box(LAND, x - a, x + a, z - b, z + b, 2.5, y1, of('render', hex), { back: true });
    return;
  }
  pallets(m, S(), 3.9, -5.2, 2.85, { high: 7, turn: 0.2, paints: [0x8b8276, 0x7d7468, 0xa39a8e], seed: 3 }); boardCrate(m, S(), -5.6, -4.7, 3.0, { l: 1.7, w: 1.2, h: 0.8, turn: 0.4, seed: 2 }); bulkBag(m, LAND, 841.2, -675.6, 2.9, { turn: 0.5, seed: 2 });
}

export const PORTHMELLON_ESTATE_NORTH = { 232838219: built(big), 232838220: built(tall), 232838238: built(long, edge), 233007289: built(hedge), 232838225: built(low, yard), 232838237: built(little) };
