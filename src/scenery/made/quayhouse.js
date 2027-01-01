// The granite row at the top of Hugh Street, Hugh Town, where the lane turns down to the quay: Quay House with a shop bay and a terrace before it (OpenStreetMap 992434296), Buckingham House (992434294)
// and the Apothecary, once R. Douglas's shop (992434295), the last two under one front and one roof line. Read from P119, P1691, P212, P218, P194, P195, P227 and P313: eight cameras solved together with the
// laser survey, all within two pixels. The shops, doors and roofs are as in June 2026 (P227): a black bay at Quay House, whose small board is too small there to read, and the turquoise front of the Apothecary. About 2010 they were "calico jack" in white and "R. Douglas" in brown and green (P119, P1691).
// Not in any photograph, so judged: the backs, plain and white as the little of them in P1426 is, their heights the survey's. Left out: cars, people. What hides behind the buggy and the van in P227 (the left half of the terrace, Buckingham House's lower window) is from the older photographs.
// u runs along the fronts from the lane's corner, o out to the road; heights are metres over mean sea level.
import { ashlar, block, brickStack, chance, moulding, ridge, sashBay } from '../kit.js';
import { Frame, lin } from '../parts.js';
import { lichen } from '../recipes.js';
import { LAYER } from '../textures.js';
import { built, gloss, of } from '../kit/basics.js';
import { bentPipe } from '../kit/fittings.js';
import { aBoard, flowerpot } from '../kit/furniture.js';
import { lettering } from '../kit/lettering.js';
import { hoopedRail } from '../kit/metal.js';
import { kerbedPavement } from '../kit/ground.js';
import { leafMound, looseHedge, set } from '../kit/planting.js';
import { mortarVerge, slateLichen, slatePitch } from '../kit/roofs.js';
import { shownSeascape } from '../kit/shopfronts.js';
import { stoneLintel, splayedShopBay } from '../kit/windows.js';
import { lineWall } from '../kit/yardwalls.js';

const F = new Frame(143.47, -670.27, 0.7457, -0.6663), J = 6.77, M = 12.1, L = 18.15, FOOT = 3.9;
const QUAY = { mid: -4.97, top: 17.3, eave: 14.39, back: -9.9 }, ROW = { mid: -4.93, top: 15.94, eave: 12.37, back: -9.9 };

const PALEDOOR = gloss(0xc4c8c8, 'grey'), TURQUOISE = gloss(0x26687a, 'green'), WHITE = gloss(0xf0f1ee), BLACK = gloss(0x1d1f21, 'black'), STEEL = gloss(0x8d9497, 'grey', 140), EAVES = gloss(0xdcdcd6);
const LIME = of('render', 0xeeeeea), SHADY = of('render', 0xe2e2dd), LEAD = of('concrete', 0x8c8f90), STEP = of('concrete', 0x8d8474), SILL = of('concrete', 0x787163), LINTEL = of('concrete', 0x857d6d), TILE = of('concrete', 0x7c4430), FELT = of('concrete', 0x3c3d3e), VERGE = of('concrete', 0x8f8c84), IRON = gloss(0x2b2d2f, 'black'), RED = [0x5c3a2d, 0x503228, 0x664334, 0x472d24].map((c) => of('concrete', c));
// Quay House: great squared blocks, grey and buff; the row: smaller ones, browner; the lane's side and the wall over the lower roof: rubble
const GREAT = [0x948c7d, 0x8e867a, 0x989081, 0x898377, 0x968978, 0x90887d, 0x9d9485, 0x8a857b, 0x988d7c].map(lin), SMALL = [0x847b70, 0x7f766c, 0x897f74, 0x7b736a, 0x857a6c, 0x807870, 0x8c8176, 0x7c7266].map(lin), RUBBLE = [0x73695e, 0x696056, 0x7d7364, 0x60594e, 0x766656, 0x84796c, 0x6d655c].map(lin), DARK = [0x5f5348, 0x6b5d50, 0x54493f, 0x75665a, 0x624f44, 0x6f6459].map(lin);
const big = { tones: GREAT, look: of('squared', 0x7d7467), mortar: of('concrete', 0x6f675c), high: [0.3, 0.42], long: [0.45, 1.05], joint: 0.011, rag: 0.012, vary: 0.12, swell: 0 };
const small = { tones: SMALL, look: of('coursed', 0x6d645c), mortar: of('concrete', 0x665e54), high: [0.19, 0.34], long: [0.3, 0.85], joint: 0.01, rag: 0.016, vary: 0.13, swell: 0, split: 0.12 };
const rough = { tones: RUBBLE, look: of('coursed', 0x6b625c), mortar: of('concrete', 0x726a60), high: [0.16, 0.34], long: [0.22, 0.7], joint: 0.006, rag: 0.036, vary: 0.22, swell: 0, split: 0.5 }, lane = { ...rough, tones: DARK, look: of('rubble', 0x504741), mortar: of('concrete', 0x564d46), high: [0.2, 0.42] };
const OLD = { slate: [0x54575a, 0x5e6062, 0x4b4e51, 0x676868], growth: [0x7f8076, 0x8b8c83, 0x716f60], wide: 0.3, gauge: 0.2 }, NEWER = { slate: [0x3f454b, 0x444a51, 0x3a4046, 0x494f56], growth: [0x565a58], wide: 0.3, gauge: 0.2 }, TILES = { slate: [0x4a4745, 0x524e4b, 0x44413f, 0x575350], growth: [0x4a443a, 0x433e35], wide: 0.3, gauge: 0.22 };

const box = (m, f, a, b, p, q, y, z, look, c = 0.008) => block(m, f, a, b, p, q, y, z, look, { back: true, c });
const sash = (u0, u1, y0, y1, grid = [1, 2], more = {}) => ({ u0, u1, y0, y1, style: { split: [], grid, net: 'full' }, make: 'sash', paint: WHITE, frame: 0.1, deep: 0.1, sill: false, ajar: false, ...more });
const open = (u0, u1, y0, y1, deep = 0.12) => ({ u0, u1, y0, y1, style: null, deep, sill: false });
const beside = (m, f, h, o = 0) => { for (const [u, s] of [[h.u0, 1], [h.u1, -1]]) m.flat(f, [[u, o - 0.3, h.y0], [u, o, h.y0], [u, o, h.y1], [u, o - 0.3, h.y1]], [s, 0, 0], LINTEL); };
const over = (m, f, a, b, y, high, seed) => (m.level > 1 && b - a > 1.4 ? block(m, f, a + 0.01, b - 0.01, -0.1, 0.02, y + 0.01, y + high - 0.01, LINTEL, { back: true, c: 0.01 }) : m.level > 1 ? stoneLintel(m, f, a, b, y, y + high, LINTEL, seed, 0.02) : m.level > 0.5 && m.flat(f, [[a, 0.02, y], [b, 0.02, y], [b, 0.02, y + high], [a, 0.02, y + high]], [0, 1, 0], LINTEL));
const sill = (m, f, h, out = 0.07, look = SILL) => m.level > 0.5 && m.box(f, h.u0 - 0.07, h.u1 + 0.07, -0.06, out, h.y0 - 0.1, h.y0, look, { under: true });
const gableTop = (R) => [[0, R.eave], [-R.mid, R.top], [-R.back, R.eave]];

// ---- Quay House
const UP = open(5.15, 6.31, 10.86, 12.92), DOOR = open(5.02, 6.16, 7.2, 9.86, 0.22), LOBBY = -1.0;
function quay(m) {
  const some = m.level > 0.5, fine = m.level > 1, near = m.level > 2, R = QUAY;
  ashlar(m, F, { u0: 0, u1: J, y0: near ? 5.4 : FOOT, top: [[0, R.eave], [J, R.eave]], holes: some ? [UP, DOOR] : [] }, { ...big, skip: [{ u0: 4.85, u1: 6.55, y0: 9.86, y1: 10.2 }, { u0: 4.95, u1: 6.5, y0: 12.92, y1: 13.24 }], seed: 4 });
  if (!some) { m.window(F, 0.02, sash(5.23, 6.23, 10.94, 12.84, [2, 2])); m.flat(F, [[5.1, 0.02, 7.2], [6.0, 0.02, 7.2], [6.0, 0.02, 9.3], [5.1, 0.02, 9.3]], [0, 1, 0], PALEDOOR); }
  else {
    over(m, F, 4.85, 6.55, 9.86, 0.34, 3); over(m, F, 4.95, 6.5, 12.92, 0.32, 5); beside(m, F, UP); beside(m, F, DOOR); sill(m, F, UP, 0.09);
    for (const [a, b, y, z] of [[5.15, 5.24, 10.86, 12.92], [6.22, 6.31, 10.86, 12.92], [5.24, 6.22, 12.83, 12.92], [5.24, 6.22, 10.86, 10.93]]) m.box(F, a, b, -0.12, -0.01, y, z, BLACK, { under: true }); m.window(F, -0.07, sash(5.24, 6.22, 10.93, 12.83, [2, 2]));
    // the door stands deep inside a white lobby: pale grey, six small dark panes over its lower half; in the wall's face a light with the house's name
    for (const [a, b, y, z] of [[5.02, 5.11, 7.2, 9.86], [6.07, 6.16, 7.2, 9.86], [5.11, 6.07, 9.3, 9.37], [5.11, 6.07, 9.8, 9.86]]) m.box(F, a, b, -0.22, -0.12, y, z, WHITE, { under: true });
    const P = [[5.11, -0.2], [5.2, LOBBY], [6.0, LOBBY], [6.07, -0.2]]; for (const [i, n] of [[0, [1, 0.1, 0]], [1, [0, 1, 0]], [2, [-1, 0.1, 0]]]) m.flat(F, [[...P[i], 7.2], [...P[i + 1], 7.2], [...P[i + 1], 9.32], [...P[i], 9.32]], n, i === 1 ? WHITE : SHADY); m.flat(F, P.map((p) => [...p, 9.3]), [0, 0, -1], SHADY); m.flat(F, P.map((p) => [...p, 7.205]), [0, 0, 1], of('concrete', 0x6e6157));
    m.door(F, LOBBY + 0.02, { u0: 5.28, u1: 5.95, y0: 7.21, y1: 9.1, kind: 'half', panes: [2, 3], look: PALEDOOR, frame: WHITE, step: false, plate: false }); m.flat(F, [[5.11, -0.17, 9.37], [6.07, -0.17, 9.37], [6.07, -0.17, 9.8], [5.11, -0.17, 9.8]], [0, 1, 0], gloss(0x23282a, 'black'));
    if (fine) { const o = -0.165; m.flat(F, [[5.2, o, 9.38], [5.92, o, 9.38], [5.92, o, 9.79], [5.2, o, 9.79]], [0, 1, 0], gloss(0x3d4543, 'black')); for (const [t, y] of [['quay', 9.61], ['quayhouse house', 9.43]]) lettering(m, F, t, { mid: 5.56, o: o + 0.005, y, high: 0.12, look: WHITE }); }
  }
  // the lane's side, two small attic windows in it; the wall that stands over the lower roof; the back
  const W = F.across(0, 0, -1), attic = [sash(-3.6, -3.0, 14.2, 15.35), sash(-7.0, -6.4, 14.2, 15.35)], line = gableTop(R).map(([d, y]) => [-d, y]).reverse();
  ashlar(m, W, { u0: R.back, u1: 0, y0: near ? 6.5 : FOOT, top: line, holes: some ? attic : [] }, { ...rough, seed: 7 }); for (const h of attic) if (some) { sill(m, W, h); over(m, W, h.u0 - 0.15, h.u1 + 0.15, h.y1, 0.2, 8); }
  const E = F.across(J, 0, 1); ashlar(m, E, { u0: 0, u1: -R.back, y0: fine ? 11.9 : 9, top: gableTop(R) }, { ...rough, seed: 9 });
  const B = F.back(0, 0); m.wall(B, { u0: -J, u1: 0, o: -R.back, y0: FOOT, top: [[-J, R.eave], [0, R.eave]], look: SHADY, holes: some ? [sash(-5.6, -4.7, 11.6, 12.9), sash(-2.2, -1.3, 11.6, 12.9)] : [] });
  // quoins where the lane's rubble meets the squared front
  if (near) for (let i = 0, y = 6.9; y < 14.0; i++) { const h = 0.3 + 0.1 * chance(i * 3.1), w = i % 2 ? 0.62 : 0.34, t = { ...of('concrete', 0x988c76), color: GREAT[i % 9].map((v) => v * 0.94) }; block(m, W, -w, 0.01, 0, 0.02, y + 0.005, y + h - 0.005, t, { c: 0.01 }); y += h; }
  // roof: old slates, whitened in patches; a black board and gutter; a dormer, a stack at each end
  const grown = lichen({ ridge: 0.15, all: 0.2, long: J, seed: 5 }), rise = (R.top - R.eave) / -R.mid, e = 0.16, foot = R.eave - rise * e + 0.04; slatePitch(m, F, { u0: -0.1, u1: J + 0.12, top: [R.mid, R.top + 0.03], foot: [e, foot], kind: OLD, grown, seed: 3, fascia: BLACK, spout: BLACK, high: 0.24 }); slatePitch(m, F, { u0: -0.1, u1: J + 0.12, top: [R.mid, R.top + 0.03], foot: [R.back - e, foot], kind: OLD, grown, seed: 13, trough: false });
  if (fine) { ridge(m, F, 0.5, 6.1, R.mid, R.top + 0.07, rise, of('concrete', 0x5d5b56), { r: 0.1 }); m.flat(F, [[-0.1, 0, foot - 0.24], [J + 0.12, 0, foot - 0.24], [J + 0.12, e, foot - 0.24], [-0.1, e, foot - 0.24]], [0, 0, -1], BLACK); }
  if (near) for (const [a, b, p, q, many] of [[0.0, 1.5, 0.0, 0.34, 60], [5.3, 6.75, 0.08, 0.5, 42]]) { const at = (t) => [R.mid + (e - R.mid) * t, R.top + 0.03 + (foot - R.top - 0.03) * t]; slateLichen(m, F, { u0: a, u1: b, top: at(p), foot: at(q), many, thick: (t) => 1 - 0.8 * t, size: [0.04, 0.16], tones: [0xa88a1e, 0x94791f, 0xb89a2c, 0x7f7330], seed: 7 + a }); } // gold by both stacks
  for (const [g, s] of [[W, 1], [E, -1]]) mortarVerge(m, g, [[s > 0 ? R.back - e : -e, foot], [s > 0 ? R.mid : -R.mid, R.top + 0.03], [s > 0 ? e : -R.back + e, foot]].map(([u, y]) => [u, y]), 0.1, 0.1, BLACK);
  m.dormer(F, -0.34, { u0: 2.33, u1: 3.16, y0: 14.62, y1: 15.78, peak: 0.42, into: 2.3, wide: 0.24, foot: 0.3, eave: 0.06, style: { split: [], grid: [2, 2], net: 'full' }, make: 'sash', frame: 0.07, paint: WHITE, look: WHITE, cheeks: of('slate', 0x34373b), cover: of('slate', 0x4a4b4c), trim: WHITE, lip: 0.06, over: 0.07, sill: false, ajar: false, ridge: LEAD });
  if (fine) for (const s of [-1, 1]) { const u = 2.745 + s * 0.415; m.flat(F, [[u, -0.3, 15.78], [u, -0.3, 15.56], [u - s * 0.1, -0.3, 15.7], [u - s * 0.27, -0.3, 15.78]], [0, 1, 0], WHITE); } // its head is a shallow curve
  const clay = { bricks: RED, mortar: of('concrete', 0x6b5346) }; brickStack(m, F, { u: 6.42, o: R.mid, y0: R.top - 0.5, y1: 18.05, w: 0.52, l: 1.75, ...clay, pots: 5, pot: 'roll', clay: TILE, seed: 5 });
  brickStack(m, F, { u: 0.22, o: R.mid, y0: R.top - 0.4, y1: 17.9, w: 0.5, l: 0.9, ...clay, pots: 2, pot: 'roll', clay: TILE, seed: 8 });
  if (fine) { bentPipe(m, F, [[0.07, e + 0.04, foot - 0.06], [0.07, e + 0.02, foot - 0.28], [0.07, 0.05, foot - 0.54], [0.07, 0.05, 7.3]], BLACK, 0.045); } else if (some) m.box(F, 0.03, 0.12, 0, 0.09, 7.3, 13.9, BLACK);
  if (fine) { box(m, F, 0.24, 0.66, 0, 0.035, 8.84, 9.02, gloss(0xd8a51c, 'cream'), 0.003); m.mesh.bar(F.at(4.9, 0, 9.28), F.at(4.9, 0.24, 9.28), 0.014, IRON, 4); }
  upperBay(m); shopBay(m); terrace(m);
}

// The bay upstairs: black timber round white sashes, a cornice with a lead top over it, white boards below down to the shop's roof.
function upperBay(m) {
  const a = 1.52, b = 3.88, d = 0.64, s = 0.44;
  sashBay(m, F, 0, { u0: a, u1: b, deep: d, splay: s, y0: 10.74, y1: 13.16, look: BLACK, style: null, top: true, head: 0.34, rail: 0.06, post: 0.1, lead: LEAD, foot: { y: 10.05, look: WHITE, in: 0.02 } });
  const P = [[a, 0], [a + s, d], [b - s, d], [b, 0]]; for (let k = 1; k < 4; k++) { const A = F.at(...P[k - 1], 0), B = F.at(...P[k], 0), l = Math.hypot(B[0] - A[0], B[2] - A[2]), g = new Frame(A[0], A[2], B[0] - A[0], B[2] - A[2]); m.window(g, m.level > 1 ? -0.025 : 0.02, sash(0.11, l - 0.11, 10.9, 12.8, k === 2 ? [2, 2] : [1, 2], { frame: 0.07 })); }
}

// The shop: a broad bay of black timber, two windows of six panes in front and one at each splay, its flat roof, and a small white board set up on the roof's edge, dark round badge and a few words on it that the photograph is too small to give.
function shopBay(m) {
  const fine = m.level > 1, O = 1.17;
  splayedShopBay(m, F, { u0: 0.7, u1: 4.76, splay: 0.78, deep: 0.91, foot: 7.05, sill: 7.66, head: 9.74, top: 10.12, look: BLACK, lead: LEAD, front: 2, panes: [2, 3], side: [2, 3], over: 0.14, goods: (g, o, l, k) => onShow(m, g, o, l, k) });
  if (m.level < 0.5) return; box(m, F, 1.72, 2.74, O - 0.05, O, 10.04, 10.36, WHITE, 0.006); if (!fine) return; const B = (a, b, y, z, look) => m.flat(F, [[a, O + 0.004, y], [b, O + 0.004, y], [b, O + 0.004, z], [a, O + 0.004, z]], [0, 1, 0], look);
  B(1.72, 2.74, 10.04, 10.1, gloss(0x3d8fb5, 'blue')); m.flat(F, Array.from({ length: 14 }, (_, i) => [1.86 + 0.085 * Math.cos((i / 14) * 6.2832), O + 0.005, 10.22 + 0.085 * Math.sin((i / 14) * 6.2832)]), [0, 1, 0], gloss(0x2d2530, 'black')); B(1.99, 2.3, 10.2, 10.24, gloss(0x4b4c52, 'grey')); B(1.99, 2.24, 10.14, 10.16, gloss(0x8e9196, 'grey')); B(2.42, 2.68, 10.14, 10.27, gloss(0x9cc3b4, 'green'));
}
// Behind its glass: tall pale panels printed with the sea, a white screen with small pictures in two rows in the right end, cards low in the window beside it.
function onShow(m, g, o, l, k) {
  const B = (a, b, y, z, hex, d = 0) => m.flat(g, [[a, o + d, y], [b, o + d, y], [b, o + d, z], [a, o + d, z]], [0, 1, 0], of('render', hex)), SEA = [[0x6f97ad, 0.2], [0x8fb7cc, 0.45], [0xb5cedd, 0.75], [0xcfdde6, 1]];
  if (k === 1) { B(0.15, l - 0.12, 7.7, 9.7, 0xb9b3a4, -0.004); return; }
  if (k === 2) { B(0.1, 0.62, 7.7, 9.7, 0xc5ced2, -0.004); shownSeascape(m, g, 0.66, 1.16, 7.72, 9.45, o, SEA); [[1.87, 2.04, 8.1, 0xd5dde0], [2.08, 2.28, 8.12, 0xc9a98a], [2.0, 2.3, 8.62, 0xdfe2e2], [1.9, 2.3, 7.74, 0x3f6f7c]].forEach(([a, b, y, hex], i) => B(a, b, y, y + (i === 2 ? 0.1 : 0.27), hex)); B(1.88, 2.03, 8.2, 8.26, 0x3f5a6b, 0.002); shownSeascape(m, g, 2.3, 2.4, 8.3, 9.1, o, [[0x4d6fa8, 0.5], [0x9db4d8, 1]]); return; }
  B(0.12, l - 0.12, 7.7, 9.7, 0xdfe3e4, -0.004); shownSeascape(m, g, 0.13, 0.33, 7.72, 9.62, o - 0.002, [[0x6a84bd, 0.35], [0xa9b7da, 0.7], [0xd9dfea, 1]]);
  [[0.38, 8.73, 0x3fa6c8], [0.72, 8.7, 0x6b7f6a], [0.38, 8.36, 0xb98f78], [0.72, 8.38, 0x3a8fb4], [0.38, 7.98, 0x4b8fc2], [0.72, 7.98, 0x2f7f92], [0.38, 7.7, 0x7f93a2]].forEach(([u, y, hex]) => { const w = 0.23; B(u - 0.01, u + w + 0.01, y - 0.01, y + 0.27, 0xf0f0ec, 0.001); shownSeascape(m, g, u, u + w, y, y + 0.26, o + 0.002, [[hex, 0.55], [0xcfd8d6, 1]]); });
}

// The terrace: a deck of red tiles behind a white edge, a white wall under it with a grating to the cellar, a low rough wall before that, white too and bending round the corner, with a rail of grey steel on it, steps at its right end.
const RAIL = [[0.08, 1.27, 6.95, 7.8], [0.32, 1.78, 6.9, 7.84], [0.75, 2.1, 6.86, 7.87], [1.35, 2.3, 6.8, 7.88], [3.6, 2.3, 6.62, 7.66]];
function terrace(m) {
  const some = m.level > 0.5, fine = m.level > 1, near = m.level > 2, Y = 7.13, O = 1.42, flat = (r, look, n = [0, 0, 1]) => m.flat(F, r, n, look);
  flat([[0.15, 0, Y], [5.02, 0, Y], [5.02, O, Y], [0.15, O, Y]], TILE); if (near) for (let i = 1; i < 7; i++) m.mesh.bar(F.at(0.15, 0.2 * i, Y + 0.002), F.at(5.0, 0.2 * i, Y + 0.002), 0.006, of('concrete', 0x5f3426), 3); // rows of ridged tiles
  box(m, F, 0.12, 5.06, O, O + 0.1, Y - 0.19, Y + 0.015, WHITE); m.wall(F, { u0: 0.15, u1: 5.02, o: O, y0: 5.4, top: [[0.15, Y - 0.1], [5.02, Y - 0.1]], look: LIME }); m.wall(F.across(5.02, 0, 1), { u0: -O, u1: 0, y0: 5.4, top: [[-O, Y - 0.05], [0, Y - 0.05]], look: LIME });
  if (some) { m.flat(F, [[1.85, O + 0.01, 6.6], [3.1, O + 0.01, 6.6], [3.1, O + 0.01, 6.78], [1.85, O + 0.01, 6.78]], [0, 1, 0], gloss(0x17191a, 'black')); if (near) for (let i = 1; i < 12; i++) m.mesh.bar(F.at(1.85 + i * 0.104, O + 0.02, 6.6), F.at(1.85 + i * 0.104, O + 0.02, 6.78), 0.008, IRON, 4); }
  // the pillar at the corner with a slab of terracotta on it, the low wall from there round the corner
  box(m, F, -0.14, 0.2, 0.06, 1.3, 5.6, 7.82, LIME, 0.03); if (some) box(m, F, -0.17, 0.24, 0.03, 1.33, 7.82, 7.89, of('concrete', 0xa8765a), 0.02);
  const white = { tones: [0xefefeb, 0xe9e9e4, 0xf3f3ef].map(lin), look: LIME, mortar: LIME, high: [0.14, 0.26], long: [0.2, 0.6], joint: 0.004, rag: 0.05, vary: 0.04, skin: LAYER.render, swell: near ? 0.014 : 0 }, line = [[0.05, 1.3], [0.28, 1.83], [0.75, 2.17], [1.35, 2.38], [3.73, 2.38]];
  lineWall(m, F, line, { foot: 5.9, top: [7.0, 6.6], wide: 0.26, seed: 5, how: white, cap: [LIME, SHADY], capLong: [0.3, 0.6], lip: 0.02, sides: fine ? [1, -1] : [1] });
  hoopedRail(m, F, RAIL, { look: STEEL, gate: [3, 2.55] });
  // five steps up to the door from the road, a rough block under the deck's end, a mat
  for (let i = 0; i < 5; i++) box(m, F, 5.02, 6.16, i ? 0.1 : -0.2, 0.55 + i * 0.3, i === 4 ? 5.4 : 5.9, 7.2 - i * 0.17, STEP, 0.014); if (some) m.box(F, 5.1, 6.0, -0.02, 0.45, 7.2, 7.22, of('concrete', 0x5d3a33));
  if (fine) { aBoard(m, F, 4.3, 1.05, Y, { wide: 0.56, high: 0.95, turn: -0.95, wood: 0xa48a68 }); flowerpot(m, F, 4.86, 1.1, Y, 0.5); set(m, F, [['bush', 4.86, 1.1, Y + 0.22, 0.34]]); } // a chalked board by the steps, a pot at the deck's corner
}

// The wing behind, along the lane to the Pier House: dark rubble under a white board, flat and black on top (P1528, P1426).
const C = [[135.0, -679.6], [123.8, -688.9], [127.7, -693.3], [132.6, -689.2], [138.4, -682.9]];
function wing(m) {
  const ends = [[0, 1, lane], [1, 2, lane], [2, 3, null], [3, 4, null]], T = 9.62; // going round it with the outside on the left hand
  for (const [i, j, how] of ends) { const a = C[j], b = C[i], f = new Frame(a[0], a[1], b[0] - a[0], b[1] - a[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = { u0: 0, u1: l, y0: FOOT, top: [[0, T], [l, T]] }; if (how) ashlar(m, f, w, { ...how, seed: 21 + i }); else m.wall(f, { ...w, look: SHADY });
    m.flat(f, [[-0.1, 0.07, T - 0.24], [l + 0.1, 0.07, T - 0.24], [l + 0.1, 0.07, T + 0.06], [-0.1, 0.07, T + 0.06]], [0, 1, 0], WHITE); if (m.level > 0.5) m.flat(f, [[-0.1, 0, T - 0.24], [l + 0.1, 0, T - 0.24], [l + 0.1, 0.07, T - 0.24], [-0.1, 0.07, T - 0.24]], [0, 0, -1], WHITE); m.box(f, -0.12, l + 0.12, -0.3, 0.1, T + 0.06, T + 0.2, FELT, { under: true, back: true }); }
  const O = new Frame(0, 0, 1, 0), lay = (ids) => m.flat(O, ids.map((i) => [C[i][0], C[i][1], T + 0.08]), [0, 0, 1], FELT); lay([0, 1, 2, 3]); lay([0, 3, 4]); // in two pieces
  m.box(F, 0.3, 4.9, -12.9, QUAY.back, FOOT, 10.6, SHADY, { back: true }); m.box(F, 0.25, 4.95, -12.95, QUAY.back, 10.6, 10.72, FELT, { back: true, under: true }); m.box(F, 3.9, 6.0, -12.2, QUAY.back, 10.7, 13.7, SHADY, { back: true }); m.box(F, 3.85, 6.05, -12.25, QUAY.back, 13.7, 13.82, FELT, { back: true, under: true });
}

// ---- Buckingham House and the Apothecary: one front, each its own half of the roof
const DOUBLE = [[8.6, 9.59, 9.49, 11.04], [11.29, 12.16, 9.5, 11.05], [13.72, 14.6, 9.45, 11.02], [15.63, 16.6, 9.46, 11.03]], LOW = [8.65, 9.6, 6.9, 8.45];
function front(m, a, b, holes, skip, seed) { const R = ROW, near = m.level > 2; ashlar(m, F, { u0: a, u1: b, y0: near ? 5.0 : FOOT, top: [[a, R.eave - 0.02], [b, R.eave - 0.02]], holes }, { ...small, skip, seed }); }
const headed = ([a, b, , y], h = 0.3) => ({ u0: a - 0.22, u1: b + 0.22, y0: y, y1: y + h });
function windows(m, list) { for (const [a, b, c, d] of list) { const h = { u0: a, u1: b, y0: c, y1: d }; over(m, F, a - 0.22, b + 0.22, d, 0.3, a); sill(m, F, h); } }
function rowRoof(m, a, b, kind, grown, seed) {
  const R = ROW, rise = (R.top - R.eave) / -R.mid, e = 0.13, foot = R.eave - rise * e + 0.04; slatePitch(m, F, { u0: a, u1: b, top: [R.mid, R.top], foot: [e, foot], kind, grown, seed, trough: false, fascia: EAVES }); slatePitch(m, F, { u0: a, u1: b, top: [R.mid, R.top], foot: [R.back - e, foot], kind, grown, seed: seed + 4, trough: false, fascia: EAVES });
  if (m.level > 1) { ridge(m, F, a, b, R.mid, R.top + 0.05, rise, kind === OLD ? of('concrete', 0x6e6a5d) : of('concrete', 0x433b36), { r: 0.1 }); moulding(m, F, [[a, 0], [a, 0.02], [b, 0.02], [b, 0]], [[0, 12.1], [0.04, 12.14], [0.05, 12.2], [0.15, 12.3], [0.19, 12.32], [0.19, 12.42], [0.1, 12.42]], EAVES); } else if (m.level > 0.5) m.box(F, a, b, 0, 0.19, 12.14, 12.42, EAVES, { under: true });
  m.wall(F.back(0, 0), { u0: -b, u1: -a, o: -R.back, y0: FOOT, top: [[-b, R.eave - 0.05], [-a, R.eave - 0.05]], look: SHADY });
}
// A small white dormer under a low pediment, its sides hung with slates.
const perch = (m, c, cheeks) => m.dormer(F, -0.16, { u0: c - 0.25, u1: c + 0.25, y0: 12.72, y1: 13.72, peak: 0.13, into: 2.0, wide: 0.16, foot: 0.22, eave: 0.1, style: { split: [], grid: [1, 2] }, make: 'sash', frame: 0.06, paint: WHITE, look: WHITE, cheeks, cover: LEAD, trim: WHITE, lip: 0.08, over: 0.1, sill: false, ajar: false });

function buckingham(m) {
  const some = m.level > 0.5, fine = m.level > 1, near = m.level > 2, D = open(11.4, 12.05, 6.16, 8.36, 0.3), list = [DOUBLE[0], DOUBLE[1], LOW], holes = [...list.map((h) => sash(...h)), D];
  front(m, J, M + 0.35, holes, [...list.map((h) => headed(h)), { u0: 11.02, u1: 12.42, y0: 6, y1: 8.9 }], 11); windows(m, list);
  rowRoof(m, J, 11.9, NEWER, () => 0, 31); const SLATED = of('slate', 0x66676a); perch(m, 9.15, SLATED); perch(m, 10.95, SLATED);
  // the pale grey door, glass over a panel, between white posts under a flat hood with lead on it
  m.door(F, -0.24, { u0: 11.4, u1: 12.05, y0: 6.18, y1: 8.08, kind: 'half', panes: [1, 1], look: PALEDOOR, frame: PALEDOOR, step: false, plate: false }); m.flat(F, [[11.4, -0.22, 8.08], [12.05, -0.22, 8.08], [12.05, -0.22, 8.36], [11.4, -0.22, 8.36]], [0, 1, 0], gloss(0x2a3133, 'black'));
  for (const [p, q] of [[11.05, 11.4], [12.05, 12.4]]) { box(m, F, p, q, -0.28, 0.06, 6.1, 8.52, WHITE, 0.008); if (near) { box(m, F, p + 0.07, q - 0.07, 0.06, 0.075, 6.35, 8.2, WHITE, 0.006); m.mesh.bar(F.at((p + q) / 2, 0.08, 7.9), F.at((p + q) / 2, 0.34, 8.5), 0.028, WHITE, 6); } } box(m, F, 11.4, 12.05, -0.24, 0.02, 8.36, 8.52, WHITE);
  box(m, F, 10.98, 12.52, 0, 0.46, 8.52, 8.62, WHITE, 0.012); box(m, F, 10.95, 12.55, 0, 0.5, 8.62, 8.84, LEAD, 0.03); box(m, F, 11.35, 12.1, -0.2, 0.32, 5.5, 6.16, STEP, 0.014);
  if (fine) { box(m, F, 10.58, 11.0, 0, 0.02, 7.6, 7.78, IRON, 0.004); for (const [t, y] of [['buckingham', 7.7], ['quayhouse house', 7.635]]) lettering(m, F, t, { mid: 10.79, o: 0.024, y, high: 0.042, wide: t[0] === 'b' ? 0.34 : 0.18, look: gloss(0xd8cfae, 'cream') });
    bentPipe(m, F, [[J + 0.09, 0.2, 12.3], [J + 0.09, 0.05, 12.05], [J + 0.09, 0.05, 6.5]], IRON, 0.045); for (let i = 0; i < 13; i++) m.mesh.bar(F.at(8.28 + i * 0.1, 0.1, 6.02), F.at(8.28 + i * 0.1, 0.62, 5.99), 0.014, IRON, 4); m.flat(F, [[8.15, 0.05, 5.98], [9.6, 0.05, 5.98], [9.6, 0.68, 5.95], [8.15, 0.68, 5.95]], [0, 0, 1], gloss(0x1c1d1d, 'black')); box(m, F, 8.1, 9.65, 0.66, 0.8, 5.5, 6.05, STEP); } // the grating before the cellar's window
  // low rooms in the yard behind
  m.box(F, J + 0.3, 12.9, -16.2, -12.2, FOOT, 6.9, SHADY, { back: true }); m.box(F, J + 0.25, 12.95, -16.25, -12.2, 6.9, 7.0, FELT, { back: true, under: true });
  bigBush(m); { const [x, , z] = F.at(10.1, 0.75, 0); leafMound(m, [x, z, 6.0], 0.62, 1.25, { looks: LEAFY, seed: 4, many: 1500, afar: [LEAFY[0]] }); const [p, , q] = F.at(12.5, 0.26, 0); if (fine) leafMound(m, [p, q, 6.0], 0.27, 1.9, { looks: LEAFY, seed: 7, many: 1700 }); } // a round shrub before the window, and one grown up tall beside the door
  // the pavement before the row, with its kerb
  kerbedPavement(m, F, [[4.6, 1.6, 6.28], [6.73, 0.1, 6.19], [8.64, 0.1, 6.14], [12.19, 0.1, 6.01], [15.46, 0.1, 5.81], [18.15, 0.1, 5.56], [20.4, 0.1, 5.4]], [[5.1, 2.05, 6.22], [7.59, 2.0, 6.12], [9.36, 2.0, 5.93], [12.63, 2.0, 5.64], [15.63, 2.0, 5.5], [17.9, 2.0, 5.43], [20.4, 2.0, 5.33]], { line: 0.25 });
}
// The great yellow-green bush between the steps and the window, grown square and as high as the door's head (P227).
const LEAFY = [0x6f7f2e, 0x5f7329, 0x7f8c36, 0x4f6424, 0x8c9440].map((c) => of('render', c));
const bigBush = (m) => looseHedge(m, F, [[6.75, 0.8], [7.5, 0.85], [8.3, 0.8]], 6.0, { high: 2.95, wide: 1.7, looks: [0x6f7f2e, 0x5f7329, 0x7f8c36, 0x4f6424, 0x8c9440], step: 0.7, many: 1500, core: 0.9, seed: 3 });
// What the Apothecary shows (P227), flat behind the glass: a cloth printed with sea and sky at each outer side, paintings on easels, cards on shelves, a lit shop's dark beyond.
const CLOTH = [[0xc7c2ae, 0.1], [0xb5c6bd, 0.22], [0x8fc4c4, 0.36], [0x3f9fb0, 0.47], [0x2f8fae, 0.55], [0x5fb6d0, 0.66], [0x49a5cc, 0.78], [0x7fc4de, 0.88], [0x4fa9d2, 1]];
function shown(m, o) {
  if (m.level < 3) return; const B = (a, b, y, z, hex, d = 0) => m.flat(F, [[a, o + d, y], [b, o + d, y], [b, o + d, z], [a, o + d, z]], [0, 1, 0], of('render', hex)), S = (...a) => shownSeascape(m, F, ...a);
  S(12.66, 13.2, 6.4, 8.18, o, CLOTH); S(17.2, 17.7, 6.4, 8.18, o, CLOTH); S(13.24, 13.84, 6.96, 7.5, o + 0.002, [[0x4fa3ae, 0.18], [0x8fc0c4, 0.4], [0xc9b2c2, 0.6], [0xd78f9f, 0.85], [0xdba6a6, 1]], { stand: [0.27, 0.56] }); S(13.95, 14.36, 6.7, 7.2, o + 0.002, [[0x5c9cc4, 0.3], [0xa5b9c0, 0.42], [0xd6c25e, 0.55], [0x8f9fc4, 0.75], [0x5f83bd, 1]], { stand: [0.16, 0.3] });
  B(14.02, 14.3, 6.36, 6.66, 0xe3e5e2, 0.004); S(14.08, 14.24, 6.42, 6.6, o + 0.005, [[0x7f95c9, 0.6], [0xc9d2e6, 1]]); B(14.34, 14.5, 6.36, 6.5, 0xd5dcd9); B(13.88, 14.0, 6.36, 6.52, 0xc9d3d2);
  S(16.24, 16.87, 6.91, 7.52, o + 0.002, [[0x58a5a8, 0.16], [0xa9c9bd, 0.28], [0x4f9fa6, 0.4], [0xb9cdb8, 0.6], [0xc3cdb0, 1]], { stand: [0.28, 0.1], wavy: 0.07 }); B(16.22, 17.0, 6.6, 6.62, 0x8a6f4c, 0.004); B(16.22, 16.24, 6.36, 6.9, 0x8a6f4c, 0.004); B(16.98, 17.0, 6.36, 6.9, 0x8a6f4c, 0.004); for (const [a, b, y, z, hex] of [[16.28, 16.46, 6.63, 6.81, 0x9fcbd6], [16.5, 16.72, 6.63, 6.84, 0x2f93b4], [16.76, 16.95, 6.63, 6.82, 0x6fa79f], [16.27, 16.6, 6.38, 6.56, 0xb5d6e2], [16.64, 16.95, 6.38, 6.56, 0xa4cbd9], [17.28, 17.5, 6.4, 6.75, 0x9fd0da], [15.84, 15.98, 7.2, 7.38, 0xb9c3c4], [15.9, 16.04, 6.38, 6.74, 0xa9a79f]]) B(a, b, y, z, hex, 0.003);
}

function douglas(m) {
  const some = m.level > 0.5, fine = m.level > 1, near = m.level > 2, list = [DOUBLE[2], DOUBLE[3]], SHOP = open(12.55, 17.85, 6.28, 8.9, 0.1), DO = open(14.72, 15.68, 5.95, 6.28, 0.1), plain = { style: { split: [], grid: [1, 2] } };
  front(m, M + 0.35, L, [...list.map((h) => sash(...h, [1, 2], plain)), ...(some ? [SHOP, DO] : [])], [...list.map((h) => headed(h)), { u0: 12.4, u1: 18.0, y0: 8.9, y1: 9.18 }], 17); windows(m, list); over(m, F, 12.42, 17.98, 8.9, 0.26, 4);
  rowRoof(m, 11.9, L + 0.08, TILES, lichen({ ridge: 0.05, all: 0.02, long: 6.3, seed: 2 }), 37); const DULL = of('slate', 0x35322f); perch(m, 12.95, DULL); perch(m, 16.15, DULL);
  const E = F.across(L, 0, 1), R = ROW; ashlar(m, E, { u0: 0, u1: -R.back, y0: FOOT, top: gableTop(R) }, { ...rough, seed: 19 }); mortarVerge(m, E, [[-0.13, R.eave - 0.05], [-R.mid, R.top + 0.02], [-R.back + 0.13, R.eave - 0.05]], 0.1, 0.09, VERGE);
  brickStack(m, F, { u: 17.76, o: R.mid, y0: R.top - 0.5, y1: 17.05, w: 0.56, l: 1.9, bricks: RED, mortar: of('concrete', 0x6b5346), pots: 5, pot: 'roll', clay: TILE, seed: 6 });
  // the shopfront: turquoise timber, two great panes either side of an open doorway up three steps, a fascia of narrow upright boards with the name standing on it, a brown strip of flashing over all
  const wood = TURQUOISE, B = (a, b, p, q, y, z, l = wood) => m.box(F, a, b, p, q, y, z, l, { under: true }), glass = (a, b, y, z, o) => m.window(F, o, { u0: a, u1: b, y0: y, y1: z, style: { split: [], curtains: false }, make: 'casement', frame: 0.05, paint: wood, ajar: false }), fascia = 8.68;
  if (some) { shown(m, 0.012); glass(12.62, 14.68, 6.34, 8.22, -0.04); glass(15.74, 17.8, 6.34, 8.22, -0.04); B(12.55, 17.85, -0.1, 0.03, 8.2, fascia); B(12.5, 17.9, -0.1, 0.08, fascia, fascia + 0.05); B(12.44, 17.88, -0.05, 0.1, fascia + 0.05, 8.91, of('concrete', 0x6a5850)); for (const u of [12.55, 14.66, 15.68, 17.77]) B(u, u + 0.09, -0.1, 0.05, 6.28, 8.22); B(12.5, 14.74, -0.1, 0.09, 6.22, 6.34); B(15.66, 17.9, -0.1, 0.09, 6.22, 6.34);
    if (near) for (let i = 1; i < 58; i++) { const u = 12.55 + i * 0.0914; m.flat(F, [[u, 0.032, 8.21], [u + 0.008, 0.032, 8.21], [u + 0.008, 0.032, fascia], [u, 0.032, fascia]], [0, 1, 0], gloss(0x236370, 'green')); } lettering(m, F, 'apothecary', { mid: 15.2, o: 0.055, y: 8.31, high: 0.25, wide: 2.28, look: gloss(0xe6dcc8, 'cream') }); if (near) lettering(m, F, 'apothecary', { mid: 15.212, o: 0.04, y: 8.3, high: 0.25, wide: 2.28, look: gloss(0x23454c, 'green') });
    // inside the doorway: dark, a wooden table with pale things on it
    const N = 1.1, DIM = of('render', 0x1d1c1c), D = [[14.75, 0], [14.75, -N], [15.68, -N], [15.68, 0]]; for (const [i, n] of [[0, [1, 0, 0]], [1, [0, 1, 0]], [2, [-1, 0, 0]]]) m.flat(F, [[...D[i], 5.95], [...D[i + 1], 5.95], [...D[i + 1], 8.2], [...D[i], 8.2]], n, DIM); m.flat(F, D.map((p) => [...p, 5.96]), [0, 0, 1], of('boards', 0x3a2c22)); m.flat(F, D.map((p) => [...p, 8.19]), [0, 0, -1], DIM);
    if (fine) { const T = of('boards', 0x8a6238); m.box(F, 14.8, 15.3, -0.95, -0.5, 6.68, 6.72, T, { under: true, back: true }); for (const u of [14.81, 15.25]) m.box(F, u, u + 0.045, -0.55, -0.505, 5.96, 6.68, T); for (const [u, w, h, hex] of [[14.84, 0.1, 0.13, 0x9aa5a6], [14.97, 0.12, 0.2, 0x8f9a98], [15.12, 0.15, 0.3, 0xb5bcb9]]) m.box(F, u, u + w, -0.8, -0.72, 6.72, 6.72 + h, of('render', hex)); }
    box(m, F, 14.66, 15.74, -0.1, 0.28, 5.3, 5.95, STEP, 0.014); box(m, F, 14.58, 15.82, 0, 0.55, 5.2, 5.77, STEP, 0.014); box(m, F, 14.5, 15.95, 0, 0.82, 5.1, 5.6, STEP, 0.014); } else { m.flat(F, [[12.55, 0.02, 6.28], [17.85, 0.02, 6.28], [17.85, 0.02, 8.85], [12.55, 0.02, 8.85]], [0, 1, 0], wood); }
  if (fine) { bentPipe(m, F, [[L - 0.04, 0.2, 12.3], [L - 0.04, 0.05, 12.05], [L - 0.04, 0.05, 5.5]], WHITE, 0.042); noEntry(m, 18.1, 7.35); m.mesh.bar(F.at(18.05, -4.9, 16.6), F.at(18.05, -4.9, 18.0), 0.012, IRON, 4); } else if (some) m.box(F, L - 0.09, L, 0, 0.08, 5.5, 12.1, WHITE);
  // behind: two flat blocks, the far one lower (the survey); the long low building that ends the yard
  for (const [a, b, p, q, t] of [[13.3, L - 0.1, -14.5, R.back, 13.75], [13.3, L - 0.2, -18.9, -14.5, 10.75]]) { m.box(F, a, b, p, q, FOOT, t, SHADY, { back: true }); m.box(F, a - 0.06, b + 0.06, p - 0.06, q, t, t + 0.13, FELT, { back: true, under: true }); }
  if (fine) { const K = F.across(L - 0.1, 0, 1); for (const h of [sash(11.0, 11.9, 7.0, 8.3), sash(11.0, 11.9, 10.2, 11.5)]) m.window(K, 0.02, h); }
}
// A no-entry sign on a bracket at the corner of the lane.
function noEntry(m, u, y) { const r = 0.24, n = m.level > 2 ? 20 : 10, ring = (k, o) => Array.from({ length: n }, (_, i) => [u + r * k * Math.cos((i / n) * 6.2832), o, y + r * k * Math.sin((i / n) * 6.2832)]); m.flat(F, ring(1, 0.14), [0, 1, 0], WHITE); m.flat(F, ring(0.93, 0.143), [0, 1, 0], gloss(0xb8231f, 'red')); m.flat(F, [[u - 0.16, 0.146, y - 0.04], [u + 0.16, 0.146, y - 0.04], [u + 0.16, 0.146, y + 0.04], [u - 0.16, 0.146, y + 0.04]], [0, 1, 0], WHITE); m.flat(F, ring(1, 0.135), [0, -1, 0], STEEL); m.box(F, u - 0.03, u + 0.03, 0, 0.13, y - 0.02, y + 0.02, STEEL, { under: true }); }

export const QUAY_HOUSE = { 992434296: built(quay, wing), 992434294: built(buckingham), 992434295: built(douglas) };
