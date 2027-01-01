// Three fronts on the Parade, Hugh Town, west of Evergreen Cottage: the cream restaurant on the corner (992434309) and the granite house under the same roof (992434307), both as they were about 2014, and the blue and
// white Bourdeaux Shop (233007766; that is how it spells its name) as its own photograph P2170 shows it. That one and P307, P45 and P1869 were solved together for the shop, each to about a pixel. The others from P307 and P306 along the street, P45 from its other end, P401 for the cream gable; the backs from the air in
// P24 and P1403; heights from the laser survey. The cameras were solved together with those of tideline.js, which has the next houses west.
// Judged: the heads of the shop's windows upstairs (above its photograph's edge, small in the others), the left side of its bay, how round the granite house's corner is above the eave, the yards behind, rooms. Left out: bicycles leaning here and there, the litter bin before the shop, people.
// Each house has its own frame: u along its front, left to right from the street, o out from the wall; heights are above mean sea level.
import { archDoor, archHoles, block, chance, glazing, moulding, outset } from '../kit.js';
import { Frame, lin } from '../parts.js';
import { lichen } from '../recipes.js';
import { built, gloss, hexes, of, outward, stretch, turnedAt } from '../kit/basics.js';
import { plainPot } from '../kit/chimneys.js';
import { basketBracket, bentPipe, hungBoard, leafedNoticeCase, strapBracket, windowTrough } from '../kit/fittings.js';
import { boardedPlanter } from '../kit/furniture.js';
import { pavement } from '../kit/ground.js';
import { lettering, solidLettering } from '../kit/lettering.js';
import { stoneSteps } from '../kit/metal.js';
import { set } from '../kit/planting.js';
import { crest, eaveBoards, glassLean, tileSlope } from '../kit/roofs.js';
import { barredShopWindow, groovedBoard, smallPanedDoor, reededPilaster, shownBottle, shownLifebelt, shownToy, swirl } from '../kit/shopfronts.js';
import { backBlock, darkRoom, hungSlates, ribbonPointed, roundedCorner, wallFace, wallFlank, wallRear } from '../kit/walls.js';
import { boxSash, sills, windowPapers } from '../kit/windows.js';

const B = new Frame(295.395, -534.57, 1, -0.0124), G = new Frame(305.85, -533.78, 0.9985, -0.0554), C = new Frame(313.74, -534.43, 0.9768, -0.2141), BL = 9.55, GL = 7.9, CL = 6.8, FOOT = 3.4;
const WHITE = gloss(0xf1f2ef), BLACK = gloss(0x232427, 'black'), BROWN = gloss(0x452a1c, 'brown'), SKY = gloss(0x6fb4e8, 'blue'), CREAM = of('render', 0xe9e3c2), PALE = of('render', 0xf1ecd2), SILL = of('slate', 0x4b4d50), STEP = of('concrete', 0x8f897c), FELT = of('concrete', 0x6f7376), LIME = of('render', 0xe3e1d8), SLATE = of('slate', 0x5e5b55), PIPE = gloss(0xdcdedd);
const GW = 0.9, BEND = roundedCorner(outward(G, -GW, -1).g, G, 1.1); // the granite house's left wall stands this far left of G's zero
const STONE = { tones: hexes([0x8b8578, 0x7c7669, 0x979184, 0x726c61, 0x867d6e, 0x9e988b]), look: of('coursed', 0x8c8373), mortar: of('concrete', 0x857c6c), high: [0.2, 0.36], long: [0.28, 0.85], rag: 0.022, joint: 0.01, vary: 0.22, swell: 0.012, rough: 0.012, split: 0.16 };
const BLOCKS = { tones: hexes([0x857e70, 0x7c7568, 0x8f8879, 0x767063, 0x8a8272]), w: 0.026, out: 0.02, ribbon: of('concrete', 0x8f897c), far: of('coursed', 0x8c8373) };
const TILES = { far: 0x54483d, tones: [0x584a3e, 0x4f4338, 0x61533f, 0x54463b], wide: 0.3, gauge: 0.33 }, MOSS = of('concrete', 0x877442), COVER = of('slate', 0x54483d);
const light = (u0, u1, y0, y1, more) => ({ u0, u1, y0, y1, style: 'pair', make: 'casement', paint: WHITE, deep: 0.1, ajar: false, sill: false, ...more }), white = (a, b, y0, y1, more) => boxSash(a, b, y0, y1, 2, { deep: 0.1, frame: 0.08, style: { net: 'half' }, ...more });

// The cream and the granite house under one roof, which bends where they meet: both slopes are mitred there.
const MID = -4.13, TOP = 12.7, EAVE = 9.93, DEEPEST = -8.2, LOW = 9.94, K = 0.0803, FALL = (TOP - EAVE) / -MID, BACK = (TOP - LOW) / (MID - DEEPEST);
function roof(m, f, left, right, seed) {
  for (const [o1, y1, k] of [[0.16, EAVE - 0.16 * FALL, 0], [DEEPEST - 0.16, LOW - 0.16 * BACK, 1]]) { const at = (edge) => (t) => edge(MID + (o1 - MID) * t); tileSlope(m, f, { left: at(left), right: at(right), top: [MID, TOP + 0.05], foot: [o1, y1 + 0.05], kind: TILES, seed: seed + k }); m.flat(f, [[left(MID), MID, TOP - 0.03], [right(MID), MID, TOP - 0.03], [right(o1), o1, y1 - 0.03], [left(o1), o1, y1 - 0.03]], [0, k ? 0.6 : -0.6, -1], of('boards', 0x35302b)); eaveBoards(m, f, left(o1), right(o1), o1, y1 + 0.02, { way: k ? -1 : 1, look: WHITE, spout: WHITE, deep: 0.12, inn: 0.16 }); }
  crest(m, f, [left(MID), MID, TOP + 0.08], [right(MID), MID, TOP + 0.08], MOSS, 0.11);
}
const GABLE = [[DEEPEST, LOW], [MID, TOP], [0, EAVE]], dormer = (m, f, o, u0, u1, y0, y1, peak, more) => m.dormer(f, o, { u0, u1, y0, y1, peak, sill: false, wide: 0.24, eave: 0.06, foot: 0.3, into: 1.7, lip: 0.1, over: 0.1, look: WHITE, cheeks: of('slate', 0x43464a), cover: COVER, ridge: MOSS, style: { split: [], grid: [3, 4] }, make: 'sash', frame: 0.06, ajar: false, ...more });

function creamHouse(m) {
  const fine = m.level > 1, near = m.level > 2, surround = { look: PALE, w: 0.17 }, pane = (u0, u1, y0, y1, more) => ({ u0, u1, y0, y1, style: { split: [], grid: [1, 2], curtains: false }, make: 'sash', paint: BROWN, frame: 0.08, deep: 0.2, ajar: false, surround, ...more });
  const low = [pane(0.47, 1.47, 4.5, 6.02, { style: { split: [], curtains: false }, make: 'casement' }), pane(3.85, 4.86, 4.5, 6.02, { style: { split: [], curtains: false }, make: 'casement' })], door = { u0: 2.4, u1: 3.1, y0: 4.08, y1: 6.02, style: 'door', leaf: 'glazed', panes: [1, 1], paint: BROWN, frame: BROWN, deep: 0.22, step: false, lock: 'right', surround: { look: PALE, w: 0.15, sill: false } };
  wallFace(m, C, { u0: 0, u1: CL, y0: FOOT, top: [[0, EAVE], [CL, EAVE]], look: CREAM, holes: [pane(0.47, 1.4, 7.33, 8.76), pane(3.92, 4.8, 7.33, 8.76), ...low, door] });
  const attic = { paint: WHITE, surround: null, sill: false, style: { split: [] }, make: 'casement', deep: 0.12 };
  wallFlank(m, C, CL, 1, { o0: DEEPEST, o1: 0, y0: FOOT, top: GABLE, look: CREAM, holes: [pane(-2.06, -0.93, 7.33, 8.76, { surround: null, sill: true }), pane(-2.56, -1.96, 9.78, 10.74, attic), pane(-4.32, -3.76, 9.78, 10.74, attic), pane(-2.12, -1.03, 4.2, 6.05, { surround: null, sill: false, style: { split: [] }, make: 'casement' }), pane(-4.6, -3.7, 4.05, 5.98, { surround: null, sill: false, style: { split: [] }, make: 'casement' })] });
  wallRear(m, C, { u0: K * -DEEPEST, u1: CL, o: DEEPEST, y0: FOOT, top: [[K * -DEEPEST, LOW], [CL, LOW]], look: CREAM, holes: [light(3.3, 4.3, 7.9, 9.1, { style: 1 }), light(1.3, 1.8, 8.3, 9.0, { style: 1 })] });
  roof(m, C, (o) => -0.1 - 0.064 * o, () => CL + 0.07, 3); dormer(m, C, -0.72, 1.48, 2.36, 10.62, 11.72, 0.56, { look: BROWN, paint: BROWN, style: { split: [], grid: [1, 2], curtains: false }, wide: 0.1 }); dormer(m, C.back(0, 0), 7.0, -2.2, -1.5, 10.9, 11.7, 0.4, { style: { split: [] }, make: 'casement', wide: 0.2 });
  { const q = DEEPEST - 0.16; for (const [g, h] of [[-0.28, -0.1], [-0.1, 0.06]]) m.flat(C, [[-K * MID + g, MID, TOP + 0.13], [-K * MID + h, MID, TOP + 0.13], [-K * q + h, q, LOW - 0.16 * BACK + 0.14], [-K * q + g, q, LOW - 0.16 * BACK + 0.14]], [0, -0.6, 1], of('concrete', 0x6d7073)); } // lead over the joint with the granite house's roof, whose back slope leans a little another way
  // the verge, the joint where the back part begins, its pipe and the cream stack
  const g = C.across(CL, 0, 1); if (m.level > 0.5) for (const [p, q] of [[GABLE[0], GABLE[1]], [GABLE[1], GABLE[2]]]) m.flat(C, [[CL + 0.06, p[0], p[1] - 0.12], [CL + 0.06, q[0], q[1] - 0.12], [CL + 0.06, q[0], q[1] + 0.06], [CL + 0.06, p[0], p[1] + 0.06]], [1, 0, 0], PALE);
  m.box(C, CL - 0.62, CL - 0.02, -7.85, -7.0, 9.8, 12.65, CREAM, { back: true }); if (fine) { block(m, C, CL - 0.67, CL + 0.03, -7.9, -6.95, 12.6, 12.72, PALE, { back: true, c: 0.015 }); plainPot(m, C, CL - 0.32, -7.42, 12.7, { high: 0.45 }); bentPipe(m, g, [[5.55, 0.05, 11.5], [5.55, 0.05, 4.2]], PIPE); }
  // behind: a store under slates with a rooflight, and a low lean at the corner
  m.roof(C.across(1.6, 0, 1), { u0: 8.2, u1: 14.6, mid: 0, ridge: 7.9, front: [1.5, 6.9], back: [-1.5, 6.9], cover: SLATE, eaves: 0.12, gutter: false, tiles: MOSS }); wallFlank(m, C, 0.1, -1, { o0: -14.5, o1: DEEPEST, y0: FOOT, top: 6.95, look: of('coursed', 0x8c8373) }); wallFlank(m, C, 3.1, 1, { o0: -14.5, o1: DEEPEST, y0: FOOT, top: 6.95, look: LIME, holes: [light(-10.6, -9.6, 4.2, 6.1, { style: 1 })] }); wallRear(m, C, { u0: 0.1, u1: 3.1, o: -14.5, y0: FOOT, top: [[0.1, 6.95], [1.6, 7.88], [3.1, 6.95]], look: LIME });
  backBlock(m, C, 3.1, CL, -9.9, DEEPEST, 6.4, 6.7, CREAM, { roof: SLATE, foot: FOOT, holes: [light(4.2, 5.4, 4.9, 5.8)] });
  pavement(m, C, 0, CL, (u) => 3.99 + 0.006 * u, { wide: 1.5, seed: 5 });
  if (!fine) return;
  stoneSteps(m, C, 2.2, 3.3, 0, 3.6, 4.06, 1, STEP); m.box(C, door.u0, door.u1, -0.22, 0.01, 3.8, 4.08, STEP);
  for (const h of low) { windowTrough(m, C, h.u0 - 0.1, h.u1 + 0.1, 4.28, 'purplepetunias'); set(m, C, [0.2, 0.55, 0.9].map((k, i) => ['purplepetunias', h.u0 + k, 0.2, 4.42, 0.44, i])); }
  for (const u of [1.93, 3.45]) { basketBracket(m, C, u, 0.32, 5.55); set(m, C, [['bush', u, 0.32, 5.42, 0.4, 0], ['purplepetunias', u, 0.34, 5.5, 0.42, u]]); }
  leafedNoticeCase(m, C, 5.55, 6.45, 4.75, 5.3, { leaves: 1, look: gloss(0x6b4226, 'brown'), seed: 6 });
  m.pipe(C, 0.02, 0, 3.9, 9.7, PIPE); if (near) set(m, C, [['tuft', CL + 0.15, -0.4, 3.95, 0.4, 0], ['agapanthus', CL + 0.35, -1.2, 3.95, 0.75, 1]]);
}

function graniteHouse(m) {
  const fine = m.level > 1, K0 = BEND.after(0), arch = { u0: 2.68, u1: 3.56, spring: 5.95, foot: 4.1, y0: 4.35, y1: 5.95 }, right = (o) => GL + K * o;
  const sash = [white(0.28, 1.4, 7.3, 8.93), white(2.69, 3.78, 7.3, 8.93), white(5.05, 6.13, 7.3, 8.93), white(0.29, 1.41, 4.66, 6.3), white(5.07, 6.12, 4.66, 6.3)];
  // its left corner is rounded from the ground to the eave, so the gable, the corner and the front are laid as one wall
  BEND.draw(m, (n, f) => { const w = { u0: DEEPEST, u1: K0 + GL, y0: FOOT, top: [[DEEPEST, LOW], [MID, TOP], [BEND.start, EAVE - BEND.start * FALL], [BEND.start * 0.4 + BEND.end * 0.6, EAVE + 0.1], [BEND.end, EAVE], [K0 + GL, EAVE]], holes: [...sash, ...archHoles(arch)].map((h) => ({ ...h, u0: h.u0 + K0, u1: h.u1 + K0 })) }; ribbonPointed(n, f, w, { ...BLOCKS, seed: 5 }); });
   sills(m, G, sash, SILL, 0.08); archDoor(m, G, 0, { ...arch, look: PALE, paint: gloss(0xa59c86, 'grey'), deep: 0.35, band: 0.14, sill: STEP, lock: 'right' });
  m.wall(G.across(GL, 0, 1), { u0: -0.02, u1: 0.5, y0: FOOT, top: [[-0.02, EAVE], [0, EAVE], [0.5, EAVE + 0.3]], look: STONE.look }); // it stands a hand before the cream front
  const rear = [white(1.3, 2.2, 8.0, 9.3), white(5.0, 5.9, 8.0, 9.3)], brown = { u0: 3.2, u1: 4.1, y0: 7.35, y1: 9.25, style: 'door', leaf: 'boards', paint: BROWN, deep: 0.2, step: false, sill: false };
  wallRear(m, G, { u0: -GW, u1: right(DEEPEST), o: DEEPEST, y0: FOOT, top: [[-GW, LOW], [right(DEEPEST), LOW]], holes: [...rear, brown], stone: STONE, seed: 9 }); roof(m, G, () => -GW - 0.06, (o) => GL + 0.13 + 0.064 * o, 7);
  dormer(m, G, -0.45, 1.5, 2.5, 10.42, 11.24, 0.62); dormer(m, G, -0.45, 4.97, 5.97, 10.42, 11.24, 0.62); { const g = G.back(0, 0); for (const u of [1.7, 5.3]) dormer(m, g, 7.7, -u - 0.9, -u, 10.4, 11.2, 0.5, { style: { split: [], grid: [2, 2] } }); }
  wallFace(m, G, { u0: -GW, u1: 0.62 - GW, o: -3.55, y0: 11.8, top: [[-GW, 13.55], [0.62 - GW, 13.55]], stone: STONE, seed: 11 }); m.box(G, 0.002 - GW, 0.62 - GW, -4.75, -3.56, 11.8, 13.55, STONE.look, { back: true }); if (fine) { block(m, G, -0.05 - GW, 0.67 - GW, -4.8, -3.5, 13.5, 13.62, STEP, { back: true, c: 0.03 }); for (const o of [-3.85, -4.42]) plainPot(m, G, 0.31 - GW, o, 13.6, { high: 0.5, look: of('concrete', 0x7a3d30) }); }
  // behind: a flat roof to walk out on at the door upstairs, and a slated wing beside it (the cream house's store is the next)
  backBlock(m, G, -0.5, 4.6, -13, DEEPEST, 7.15, 7.2, LIME, { roof: FELT, foot: FOOT, holes: [light(0.8, 2.0, 4.8, 5.9), light(2.9, 3.9, 3.95, 5.95, { style: 'door', leaf: 'half' })] });
  pavement(m, G, -GW, GL, () => 3.985, { wide: 1.3, seed: 8 });
  if (!fine) return;
  stoneSteps(m, G, 2.35, 3.9, 0, 3.6, 4.32, 2, STEP); bentPipe(m, G, [[7.72, 0.07, 9.7], [7.72, 0.07, 7.85], [7.4, 0.06, 7.65], [7.4, 0.06, 3.9]], PIPE);
  for (const u of [2.25, 4.05]) { basketBracket(m, G, u, 0.32, 5.5); set(m, G, [['bush', u, 0.32, 5.38, 0.34, 0], ['purplepetunias', u, 0.34, 5.45, 0.36, u]]); }
}

// The Bourdeaux Shop. Its name in letters with flared feet, the right arm of the last one drawn out upwards as on its sign and its banners (tail).
function bourdeaux(m, g, { mid, o, y, high, wide, look }) { lettering(m, g, 'bourdeaux', { mid, o, y, high, wide, look }); const u = mid + wide / 2, h = high; m.flat(g, [[u - 0.3 * h, o, y + 0.78 * h], [u - 0.14 * h, o, y + 0.78 * h], [u + 0.3 * h, o, y + 1.5 * h], [u + 0.2 * h, o, y + 1.5 * h]], [0, 1, 0], look); }
const FRONT = gloss(0x2765a6, 'blue'), SHADE = gloss(0x1f4f82, 'blue'), GOLD = gloss(0xb99c5a, 'brown'), UMBER = gloss(0x1c2430, 'black'), TAR = gloss(0x2c2d31, 'black', 210), RENDER = of('render', 0xeef1f3), FOAM = of('render', 0x6699ab), INK = gloss(0x23263c, 'navy'), IRON = gloss(0x9c9f9f, 'grey'), HUNG = [[lin(0x75797c), 0.4], [lin(0x6a6e71), 0.35], [lin(0x82868a), 0.25]];
const WINDOWS = [[[4.66, 0.05], [5.42, 0.4], [6.33, 0.4], [6.42, 0.03]], [[7.3, 0.03], [7.38, 0.4], [8.27, 0.4], [8.96, 0.05]]], CORNICE = [[4.15, 0], [4.15, 0.05], [5.24, 0.4], [8.25, 0.4], [9.38, 0.05], [9.38, 0]], FASCIA = [[4.42, 0], [4.42, 0.07], [5.35, 0.4], [8.22, 0.4], [9.2, 0.07], [9.2, 0]], OVER = [[6.3, 0], [6.52, 0.37], [7.91, 0.37], [8.13, 0]];
const PAVED = (u) => 3.91 + 0.007 * u;

// What stands behind the glass, on the front light and the next one round the corner together: u from the front light's left end.
function wares(m, [a, b, c], make) { if (m.level < 3) return; const [A] = stretch(B, a, b), [S] = stretch(B, b, c); roundedCorner(A, S, 0.012).draw(m, (n, f) => make(n, f, -0.046)); }
function banner(n, f, o, [u0, u1], word, swirls) { windowPapers(n, f, o, [[u0, u1, 5.53, 6.19, 0x2f7699]]); for (const [u, y, r] of swirls) swirl(n, f, u, y, o + 0.002, r, FOAM); bourdeaux(n, f, { mid: (word[0] + word[1]) / 2, o: o + 0.004, y: 5.8, high: 0.09, wide: word[1] - word[0], look: INK }); lettering(n, f, 'bourdeaux shop', { mid: word[1] - 0.07, o: o + 0.004, y: 5.735, high: 0.03, look: INK }); }
function leftWares(n, f, o) {
  banner(n, f, o, [0.05, 1.27], [0.08, 1.16], [[0.2, 6.02, 0.13], [0.55, 6.03, 0.15], [1.02, 6.06, 0.13], [0.24, 5.78, 0.2]]); for (const [a, b] of [[0.06, 0.42], [0.49, 0.9], [0.95, 1.2]]) groovedBoard(n, f, a, b, 4.47, 4.98, o);
  const t = o + 0.003; windowPapers(n, f, t, [[0.2, 0.36, 4.64, 4.99, 0xc9ced2, 0x5f666b], [0.22, 0.4, 4.7, 4.8, 0xe9ecee, 0x26292c], [0.22, 0.4, 4.56, 4.68, 0xdfe6ec, 0x8d3a3a], [0.12, 0.2, 4.47, 4.62, 0xe6e4dd], [0.54, 0.67, 4.72, 4.8, 0xcfd2d4, 0x6f7a80], [0.48, 0.9, 4.45, 4.52, 0x3c7fae], [0.64, 0.76, 5.24, 5.4, 0x43393a, 0xa3552f], [0.56, 0.78, 5.08, 5.22, 0x2e2a3b, 0x4a4f86], [0.98, 1.2, 5.04, 5.23, 0xdfe6ea], [1.0, 1.18, 5.06, 5.21, 0x2353a5], [1.0, 1.12, 4.88, 4.98, 0x9db4c4, 0x39424a]]);
  shownToy(n, f, 1.09, 5.08, t + 0.006, 'puffin', { high: 0.11 }); shownToy(n, f, 0.77, 5.0, t, 'gull', { high: 0.08 }); shownLifebelt(n, f, 0.9, 4.71, t + 0.001, { r: 0.2 }); n.flat(f, [[0.5, t + 0.006, 4.6], [0.58, t + 0.006, 4.52], [0.74, t + 0.006, 4.52], [0.84, t + 0.006, 4.62], [0.67, t + 0.006, 4.57]], [0, 1, 0], of('boards', 0x6b4a2c));
  shownBottle(n, f, 0.66, 4.55, t + 0.007, { high: 0.16, label: 0x8d6a3a }); for (const [u, l, h] of [[0.97, 0xb04a7c, 0.2], [1.1, 0x9f5a9c, 0.22], [1.04, 0xd7d2c2, 0.3]]) shownBottle(n, f, u, 4.48, t + 0.008, { high: h, label: l, hex: h > 0.25 ? 0x33402a : 0x2a1710 });
}
function rightWares(n, f, o) {
  const t = o + 0.003; windowPapers(n, f, o, [[0.24, 0.33, 4.46, 6.17, 0xb9b3ab], [0.36, 0.44, 4.46, 6.17, 0x9a948e], [0.5, 0.64, 4.9, 5.55, 0xe2ddd2]]); groovedBoard(n, f, 0.65, 1.02, 4.47, 5.53, o); groovedBoard(n, f, 1.29, 1.6, 4.47, 5.41, o); banner(n, f, o + 0.001, [0.49, 1.62], [0.53, 1.54], [[0.6, 6.06, 0.13], [0.93, 6.03, 0.18], [1.36, 6.07, 0.14], [0.73, 5.78, 0.22]]); lettering(n, f, 'bourdeaux wares', { mid: 1.04, o: o + 0.005, y: 5.635, high: 0.022, wide: 1.06, look: INK });
  n.flat(f, [[0.51, t, 4.46], [0.69, t, 4.46], [0.69, t, 4.7], [0.65, t, 4.82], [0.6, t, 4.9], [0.55, t, 4.82], [0.51, t, 4.7]], [0, 1, 0], of('render', 0xe8e5de)); // a shelf like the bow of a boat stood on end
  windowPapers(n, f, t + 0.002, [[0.53, 0.67, 4.62, 4.63, 0x8d8a84], [0.54, 0.66, 4.75, 4.76, 0x8d8a84], [0.55, 0.64, 4.63, 4.7, 0x6f93a6, 0xd9d4c5], [0.21, 0.4, 4.47, 4.63, 0x3a62a8, 0xc8443f], [0.78, 0.9, 5.3, 5.45, 0x8fa9c0, 0x4d5d70], [0.66, 1.0, 5.05, 5.065, 0xd8d8d4], [0.68, 0.73, 5.07, 5.16, 0xb8563a], [0.76, 0.8, 5.07, 5.14, 0xc99b3a], [0.83, 0.88, 5.07, 5.13, 0x9b3b34], [0.69, 0.74, 4.8, 4.94, 0x2c56a0], [0.79, 0.95, 4.81, 4.86, 0x7ac043], [0.66, 1.0, 4.785, 4.8, 0xd8d8d4], [0.92, 1.08, 4.44, 4.56, 0xe3b32c, 0x4a5a2a], [1.1, 1.24, 4.45, 4.57, 0x4f79bb, 0xe2a7c0], [1.36, 1.56, 5.22, 5.39, 0x2f6fc0, 0xd2dbe6]]);
  const u = t + 0.008; shownToy(n, f, 0.68, 5.24, u, 'gull', { high: 0.19 }); shownToy(n, f, 1.47, 5.03, u, 'bear', { high: 0.15 }); shownToy(n, f, 1.44, 4.95, u - 0.001, 'bear', { high: 0.1, hex: 0xa5834f, coat: 0xa5834f }); shownToy(n, f, 1.46, 4.73, u, 'panda', { high: 0.17 }); shownToy(n, f, 1.36, 4.47, u, 'puffin', { high: 0.18 }); shownToy(n, f, 1.52, 4.47, u, 'puffin', { high: 0.2 }); shownToy(n, f, 0.84, 4.53, u, 'bear', { high: 0.15, hex: 0x7d4f30, coat: 0x7d4f30 }); for (const [a, h] of [[0.56, 0.08], [0.66, 0.1], [0.77, 0.08]]) shownToy(n, f, a, 4.46, u + 0.001, 'gull', { high: h });
}

// The shop's front on the ground: two windows that come forward and back again with the door between them, all under one board with its name.
function shopFront(m) {
  const fine = m.level > 1, near = m.level > 2, win = { foot: FOOT, base: 4.29, y0: 4.43, y1: 6.2, rails: [5.02, 5.62], look: SKY, stone: TAR };
  barredShopWindow(m, B, WINDOWS[0], { ...win, bars: [2, 2, 1] }); barredShopWindow(m, B, WINDOWS[1], { ...win, bars: [1, 2, 2] }); wares(m, WINDOWS[0].slice(1), leftWares); wares(m, WINDOWS[1].slice(1), rightWares);
  // the board, a moulded cornice that reaches past it at both ends, and its lid
  moulding(m, B, FASCIA, fine ? [[-0.03, 6.2], [0.012, 6.2], [0.012, 6.225], [0, 6.23], [0, 6.42]] : [[-0.03, 6.2], [0, 6.2], [0, 6.42]], FRONT); m.flat(B, FASCIA.map(([u, o]) => [u, o, 6.205]), [0, 0, -1], SHADE); m.flat(B, CORNICE.map(([u, o]) => [u, o, 6.412]), [0, 0, -1], SHADE);
  moulding(m, B, CORNICE, near ? [[0, 6.412], [0.02, 6.415], [0.022, 6.44], [0.04, 6.45], [0.05, 6.475], [0.085, 6.495], [0.09, 6.51]] : [[0, 6.412], [0.09, 6.51]], FRONT); moulding(m, B, CORNICE, [[0.09, 6.51], [0.115, 6.51], [0.115, 6.545]], { ...SKY, whole: true }); m.flat(B, outset(CORNICE, 0.115).map(([u, o]) => [u, o, o > 0.01 ? 6.545 : 6.575]), [0, 0.1, 1], SKY);
  for (const [a, b] of [[4.43, 4.61], [9.02, 9.19]]) { reededPilaster(m, B, a, b, 4.2, 6.2, { out: 0.055, look: SKY, panel: false }); m.box(B, a - 0.02, b + 0.02, 0, 0.09, FOOT, 4.2, TAR); if (fine) { m.box(B, a - 0.018, b + 0.018, 0, 0.078, 6.12, 6.2, SKY, { under: true }); m.box(B, a - 0.008, b + 0.008, 0, 0.068, 6.09, 6.12, SKY, { under: true }); } }
  // the doorway: a light over the door, which stands open into the shop
  const D0 = 6.42, D1 = 7.3, STEP0 = 4.05; for (const [a, b] of [[D0, D0 + 0.08], [D1 - 0.08, D1]]) m.box(B, a, b, -0.1, 0.01, FOOT, 6.2, FRONT); m.box(B, D0, D1, -0.1, 0.01, 5.86, 5.93, FRONT, { under: true }); m.box(B, D0, D1, -0.1, 0, FOOT, STEP0, STEP);
  if (!fine) { m.window(B, -0.08, { u0: D0, u1: D1, y0: STEP0, y1: 6.2, style: 'door', leaf: 'glazed', paint: FRONT }); return; }
  glazing(m, B, -0.05, { u0: D0 + 0.08, u1: D1 - 0.08, y0: 5.93, top: [[D0 + 0.08, 6.2], [D1 - 0.08, 6.2]], look: FRONT, w: 0.03, bare: true }); m.flat(B, [[D0, 0, STEP0 + 0.004], [D1, 0, STEP0 + 0.004], [D1 + 0.03, 0.5, PAVED(D1) + 0.02], [D0 - 0.05, 0.5, PAVED(D0) + 0.02]], [0, 0.2, 1], STEP);
  darkRoom(m, B, { u0: D0 + 0.02, u1: D1 - 0.02, o0: -1.9, o1: -0.09, y0: STEP0, y1: 5.9, look: of('render', 0x1d1c1e), walls: of('render', 0x2a2726), floor: of('boards', 0x55483a) }); windowPapers(m, B, 0.016, [[6.66, 7.2, 5.87, 5.905, 0xe4e6e6, 0x33363a]]);
  smallPanedDoor(m, turnedAt(B, D0 + 0.09, -0.08, 1.12), 0, { u0: 0, u1: 0.7, y0: STEP0 + 0.02, y1: 5.85, sill: 4.78, grid: [2, 2], panels: 1, stile: 0.1, look: FRONT, lock: 0, slot: true });
  if (near) { const books = Array.from({ length: 11 }, (_, i) => [6.5 + 0.06 * i, 6.55 + 0.06 * i, 5.3 - 0.4 * (i % 2), 5.5 - 0.4 * (i % 2) - 0.03 * (i % 3), [0x9c5a34, 0x5a6f88, 0xb39a6a, 0x7a3434][i % 4]]); windowPapers(m, B, -1.88, books); }
  // its name: letters cut out and gilded, standing off the board with a dark edge
  const [g] = stretch(B, FASCIA[2], FASCIA[3]), at = (u) => u - FASCIA[2][0]; for (const [name, a, b, y, high] of [['bourdeaux the', 5.78, 6.02, 6.285, 0.08], ['bourdeaux', 6.24, 7.42, 6.262, 0.13], ['bourdeaux shop', 7.57, 7.87, 6.285, 0.08]]) { const p = { mid: at((a + b) / 2), high, wide: b - a }; lettering(m, g, name, { ...p, mid: p.mid - 0.009, o: 0.004, y: y + 0.006, look: UMBER }); solidLettering(m, g, name, { ...p, o: 0.02, y, deep: 0.014, look: GOLD }); }
  if (near) for (const u of [5.41, 8.18]) { m.box(B, u - 0.018, u + 0.018, 0.4, 0.43, 6.27, 6.35, UMBER, { under: true }); m.mesh.bar(B.at(u, 0.43, 6.3), B.at(u, 0.48, 6.33), 0.01, UMBER, 5); }
}

// Upstairs, over the shop's door: a small bay of blue boards with sashes on its three sides, standing on old grey slates above the cornice.
function upperBay(m) {
  const fine = m.level > 1, TOPS = 8.78; m.flat(B, OVER.map(([u, o]) => [u, o, 6.94]), [0, 0, -1], SKY);
  for (let k = 1; k < 4; k++) {
    const [g, L] = stretch(B, OVER[k - 1], OVER[k]), e = k === 2 ? 0.12 : 0.09; m.wall(g, { u0: 0, u1: L, y0: 6.94, top: [[0, TOPS], [L, TOPS]], look: SKY, holes: [boxSash(e, L - e, 7.06, 8.62, k === 2 ? 3 : 1, { paint: SKY, frame: 0.06, deep: 0.04, style: { net: 'half', ...(k !== 2 && { grid: [1, 4] }) } })] });
    if (fine) hungSlates(m, g, { u0: 0.05, u1: L - 0.05, y0: 6.56, y1: 6.94, holes: [], seed: 40 + k, lip: 0.012, size: [0.2, 0.13], uneven: 0.16, tones: HUNG, hung: of('slate', 0x75797c), vary: 0.14 }); else m.wall(g, { u0: 0, u1: L, y0: 6.55, top: [[0, 6.94], [L, 6.94]], look: of('slate', 0x75797c) });
    if (fine) for (const u of [0, L - 0.05]) m.box(g, u, u + 0.05, -0.01, 0.026, 6.56, 6.94, of('boards', 0xb9b2a4));
  }
  moulding(m, B, OVER, [[0, 6.935], [0.05, 6.94], [0.055, 6.985], [0, 7.0]], SKY); moulding(m, B, OVER, [[0, TOPS - 0.03], [0.05, TOPS], [0.06, TOPS + 0.05]], SKY);
  const P = outset(OVER, 0.06), y = TOPS + 0.05, w = y + 0.13, lead = of('concrete', 0x868c90); m.flat(B, [[...P[1], y], [...P[2], y], [P[2][0] - 0.1, 0, w], [P[1][0] + 0.1, 0, w]], [0, 0.4, 1], lead); m.flat(B, [[...P[0], y], [...P[1], y], [P[1][0] + 0.1, 0, w]], [-0.3, 0.2, 1], lead); m.flat(B, [[...P[2], y], [...P[3], y], [P[2][0] - 0.1, 0, w]], [0.3, 0.2, 1], lead);
}

function shopSign(m) {
  const blue = gloss(0x1f78bd, 'blue'), pale = gloss(0x9fd0ee, 'blue'), rim = gloss(0x4a2f28, 'brown'), U = 3.63, [o0, o1, y0, y1] = [0.08, 0.78, 6.42, 7.3]; // both faces alike, as P45 and P307 show from either side
  hungBoard(m, B, U, { o0, o1, y0, y1, thick: 0.04, face: blue, edge: rim, arm: null, words: [['bourdeaux the', 0.245, 0.024, 0.075, pale, -0.27], ['bourdeaux shop', 0.085, 0.024, 0.09, pale, 0.25]], draw(g, mid) {
    for (const k of [-0.24, -0.12, 0, 0.12, 0.24]) if (m.level > 2) m.flat(g, [[mid + k, -0.002, y0 + 0.02], [mid + k + 0.003, -0.002, y0 + 0.02], [mid + k + 0.003, -0.002, y1 - 0.02], [mid + k, -0.002, y1 - 0.02]], [0, 1, 0], gloss(0x3488c6, 'blue')); swirl(m, g, mid - 0.025, 6.965, 0, 0.325, pale, blue); bourdeaux(m, g, { mid: mid - 0.03, o: 0.001, y: y0 + 0.14, high: 0.07, wide: 0.59, look: pale });
  } });
  strapBracket(m, B, U, { o1, y: 7.37, high: 0.47, hooks: [[0.2, 0.07], [0.68, 0.07]], look: IRON });
}

function blueShop(m) {
  const fine = m.level > 1, EAVES = 9.09, RIDGE = [-2.45, 10.8], up = { paint: SKY, frame: 0.065, deep: 0.13, style: { net: 'half' } }, hole = (u0, u1, y1, y0 = FOOT) => ({ u0, u1, y0, y1, style: null, deep: 0.14, sill: false }), sash = [boxSash(2.43, 3.32, 7.28, 8.6, 3, up), boxSash(4.65, 5.55, 7.25, 8.6, 3, up)];
  wallFace(m, B, { u0: 0, u1: BL, y0: FOOT, top: [[0, EAVES], [BL, EAVES]], holes: [...sash, hole(1.37, 2.28, 5.99), hole(2.44, 3.32, 6.33), hole(6.42, 7.3, 6.2)], look: RENDER });
  m.roof(B, { u0: 0, u1: BL, mid: RIDGE[0], ridge: RIDGE[1], front: [0, EAVES], back: [-4.9, 9.3], cover: of('slate', 0x75694e), eaves: 0.14, tiles: MOSS, spout: BLACK }); backBlock(m, B, 0.4, 9.4, -10, -4.9, 9.25, 9.35, LIME, { roof: of('concrete', 0x76868f), foot: FOOT, holes: [light(8.2, 9.0, 7.6, 8.5)] });
  for (const [u, way] of [[0, -1], [BL, 1]]) wallFlank(m, B, u, way, { o0: -4.9, o1: 0, y0: FOOT, top: [[-4.9, 9.3], RIDGE, [0, EAVES]], look: RENDER });
  shopFront(m); upperBay(m); shopSign(m);
  // two doors of the house itself: one with nine small panes under a low arch, one with a single pane and a light over it
  for (const [a, b, y] of [[1.37, 2.28, 5.99], [2.44, 3.32, 6.33]]) { for (const [p, q] of [[a, a + 0.07], [b - 0.07, b]]) m.box(B, p, q, -0.14, -0.04, 4.0, y, SKY); m.box(B, a, b, -0.14, -0.04, y - 0.07, y, SKY, { under: true }); m.box(B, a, b, -0.14, 0.0, FOOT, 4.06, a < 2 ? of('boards', 0x5d4637) : SKY); }
  smallPanedDoor(m, B, -0.08, { u0: 1.44, u1: 2.21, y0: 4.07, y1: 5.92, sill: 4.92, grid: [3, 3], arch: 0.07, panels: 2, look: SKY, curtain: 0xd9d2bd }); smallPanedDoor(m, B, -0.08, { u0: 2.51, u1: 3.25, y0: 4.07, y1: 5.86, sill: 5.08, grid: [1, 1], panels: 1, stile: 0.09, look: SKY, lock: 0 });
  m.box(B, 2.44, 3.32, -0.14, -0.03, 5.86, 5.94, SKY, { under: true }); if (fine) glazing(m, B, -0.08, { u0: 2.51, u1: 3.25, y0: 5.94, top: [[2.51, 6.26], [3.25, 6.26]], look: SKY, w: 0.03, bare: true }); else m.flat(B, [[2.51, -0.08, 5.94], [3.25, -0.08, 5.94], [3.25, -0.08, 6.26], [2.51, -0.08, 6.26]], [0, 1, 0], UMBER);
  // behind: a glasshouse that leans from the flat roof, white frames, on a lower room
  backBlock(m, B, 1.2, 8.5, -16.2, -10, 6.65, 6.8, LIME, { roof: of('concrete', 0x66727a), foot: FOOT, holes: [light(2.5, 3.8, 4.7, 5.7), light(6, 7.3, 4.7, 5.7)] });
  const a = 4.0, b = 8.1; glassLean(m, B, { u0: a, u1: b, top: [-10, 9.3], foot: [-12.7, 8.2], pane: 0.58, look: WHITE }); m.window(B.back(0, 0), 12.7, { u0: -b, u1: -a, y0: 6.8, y1: 8.2, style: 7, make: 'casement', frame: 0.06, ajar: false }); m.wall(B.back(0, 0), { u0: -b, u1: -a, o: 12.68, y0: 6.6, top: [[-b, 8.2], [-a, 8.2]], look: WHITE }); for (const [u, way] of [[a, -1], [b, 1]]) wallFlank(m, B, u, way, { o0: -12.7, o1: -10, y0: 6.6, top: [[-12.7, 8.2], [-10, 9.3]], look: LIME });
  pavement(m, B, 0, BL, PAVED, { wide: 2.1, seed: 11 }); if (!fine) return;
  for (const [p, q] of [[0, 1.37], [2.28, 2.44], [3.32, 4.42], [4.6, 4.7], [6.34, 6.42], [8.9, 9.02], [9.2, BL]]) m.box(B, p, q, 0, 0.008, FOOT, 4.32, TAR); for (const h of sash) m.box(B, h.u0 - 0.09, h.u1 + 0.05, -0.05, 0.06, h.y0 - 0.1, h.y0, RENDER, { under: true });
  m.box(B, 1.33, 2.3, 0, 0.05, 4.0, 4.05, of('boards', 0x5d4637), { under: true }); windowPapers(m, B, -0.123, [[2.63, 3.08, 5.34, 5.62, 0xdfe6cf], [2.64, 3.07, 5.54, 5.61, 0x8cc0e0, 0x2b4d86], [2.64, 3.07, 5.35, 5.42, 0x6fb0cf], [3.02, 3.15, 5.2, 5.74, 0xd9dcdb]]);
  m.pipe(B, 9.43, 0, PAVED(9.5), EAVES - 0.1, WHITE); for (const y of [5.22, 5.34, 5.46, 6.7]) m.box(B, 9.37, 9.49, 0.0, 0.13, y, y + 0.035, WHITE, { under: true, back: true });
  if (m.level > 2) set(m, B, [['tuft', 1.62, 0.08, PAVED(1.6), 0.12, 2], ['tuft', 6.16, 0.47, PAVED(6.2), 0.14, 5], ['tuft', 9.5, 0.14, PAVED(9.5), 0.3, 3]]);
}

// Four planters on the Parade before the cream house: one by itself (P307) and three in a row along the white line (P306, P307). White petunias, violet lobelia. u along each row, on the road.
const P1 = new Frame(333.33, -526.49, -0.163, -0.987), P2 = new Frame(333.55, -524.93, 0.873, 0.488);
function planters(m) {
  if (m.level < 1) return; for (const [f, from, o, seed] of [[P1, 0, 0.21, 3], [P2, 0, -0.21, 8], [P2, 1.62, -0.21, 14], [P2, 3.24, -0.21, 21]]) { const y = 4.02; boardedPlanter(m, f, from + 0.75, -o, y, { plate: f === P1, seed }); if (m.level > 1) set(m, f, [0.2, 0.42, 0.64, 0.86, 1.08, 1.3].map((u, i) => [(i + (seed > 5)) % 4 === 2 ? 'lobelia' : 'whitepetunias', from + u, -o + 0.06 * (chance(seed + i) - 0.5), y + 0.6, 0.2 + 0.05 * chance(seed + i * 2), i])); }
}

export const CREAM_HOUSE = { 233007766: built(blueShop), 992434307: built(graniteHouse), 992434309: built(creamHouse, planters) };
