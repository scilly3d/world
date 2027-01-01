// The sea wall round Old Town bay, St Mary's: a low wall of concrete between the road and the sand, poured in bays, and from where the road turns up into the village a face of buff granite under a concrete cap, as far as the steps by the slip; then the same stone below the green where the boats are laid up. Across the bay, below the churchyard's lane, two capped walls one before the other.
// Its line and heights are the laser survey's. P536 (2013) shows the stone, the cap, the plain bay where the stone begins and the dark joints; P240 (2015) and P1650 (2011) the road's side in two lifts with a slot where the water runs off, and how low it is; P1890 the curve and the wall under the green; P361 (2012) and P242 (2012) the joints of the concrete's sea side, about 2.4 m apart; P242 and P1963 (2011) the two walls across the bay.
// Judged: how often the slots come, the upper end by the dunes, the wall under the green round its far corner, and the two walls across the bay beyond what P242 shows close by. When they were built is not known: they always stand. The slip and the steps are in oldtownterrace.js.
// Lines are in world places, heights above mean sea level; each runs from left to right as one looks at it from the sea.
import { lin, Maker } from '../parts.js';
import { between, of } from '../kit/basics.js';
import { boulder, chance, packed } from '../kit.js';
import { castStain } from '../kit/concrete.js';
import { leafMound } from '../kit/planting.js';
import { sectionWall } from '../kit/seawalls.js';

// [x, z, top, the sand at its foot]
const ROAD = [[1247.5, -200.2, 4.98, 3.9], [1250, -200.8, 4.98, 3.8], [1262, -206.6, 4.9, 3.6], [1274, -210.6, 4.84, 3.4], [1286, -212.4, 4.82, 3.2], [1298, -213.3, 4.82, 3.0], [1310, -213.7, 4.82, 2.9], [1322, -214, 4.82, 2.8], [1334, -213.8, 4.82, 2.8], [1344.3, -213.4, 4.82, 3.0], [1346, -213.2, 4.82, 3.0]];
const BAY = [[1346, -213.2, 4.82, 3.0], [1351.5, -211, 4.83, 2.95], [1357.5, -208.4, 4.84, 2.9], [1361.5, -207.1, 4.84, 2.85], [1367, -205, 4.85, 2.85], [1371, -203, 4.86, 2.85], [1373.6, -200.9, 4.88, 2.85], [1375.1, -198, 4.9, 2.8], [1376.2, -194.6, 4.92, 2.8], [1377.06, -189.2, 4.95, 2.7]];
const GREEN = [[1376.5, -180.5, 5.02, 2.6], [1377.0, -174, 5.05, 2.2], [1377.9, -168, 5.05, 2.0], [1379.0, -162.8, 5.0, 2.6]], CORNER = [[1379.6, -181.3, 5.02, 4.7], [1376.5, -180.5, 5.02, 3.9]];
const ACROSS = [[1140.2, -47, 4.6, 2.2], [1143.4, -54, 4.5, 1.8], [1149, -66, 4.4, 1.7], [1152.2, -78, 4.35, 1.5], [1153, -90, 4.3, 1.7], [1156, -96, 4.3, 2.0], [1161, -114, 4.4, 2.1], [1164.6, -126, 4.4, 2.6], [1167.4, -134, 4.45, 3.0]];

const GREY = of('concrete', 0x7d786c), SHADE = of('concrete', 0x5f5a4d), LAND = of('concrete', 0x747067), TOP = of('concrete', 0x8a8577), DARK = { ...of('concrete', 0x2b2822), whole: true };
const WEAR = { much: 1.9, seed: 4 }, SAND = { ...WEAR, tide: [2.2, 3.7], slime: 0x565239, brown: 0x6f6650 };
const HALF = 0.22, LEDGE = 0.44; // half its width; how far over the road its upper lift begins
const cut = ([, , top, foot], o = 0) => [[-HALF + 0.04 - o, top - 1.5], [-HALF + 0.04 - o, top - LEDGE], [-HALF - o, top - LEDGE + 0.02], [-HALF - o, top - 0.03], [-HALF + 0.03 - o, top], [HALF - 0.03, top], [HALF, top - 0.03], [HALF + 0.05, foot - 0.7]];
const stations = (line, o) => line.map((p) => ({ at: [p[0], p[1]], cut: cut(p, o) }));
const cast = (look, stain = WEAR, more = {}) => ({ look, stain, ...more });
const LANDWARD = [cast(SHADE), cast(SHADE), cast(LAND), cast(TOP)];

// A frame that goes along a line with its corners, and the line's top or foot as [u, height].
function along(line, o = 0) {
  const ways = line.slice(1).map((b, i) => between(line[i], b)), starts = [0]; for (const w of ways) starts.push(starts.at(-1) + w.long);
  const part = (u) => { const i = starts.findIndex((s, k) => k && u <= s + 1e-6); return i < 0 ? ways.length - 1 : i - 1; }, mean = between(line[0], line.at(-1)).f;
  return { long: starts.at(-1), starts, ways, f: { t: mean.t, n: mean.n, at: (u, d, y) => { const i = part(u); return ways[i].f.at(u - starts[i], d + o, y); } }, top: (k, d = 0) => line.map((p, i) => [starts[i], p[k] + d]), height: (u, k) => { const i = part(u), e = (u - starts[i]) / ways[i].long; return line[i][k] + (line[i + 1][k] - line[i][k]) * e; } };
}

const upright = (m, w, u, o, lo, hi, h, out) => m.flat(w.f, [[u - h, o, lo], [u + h, o, lo], [u + h, o, hi], [u - h, o, hi]], [0, out, 0], DARK);
function road(m) {
  sectionWall(m, stations(ROAD), [...LANDWARD, cast(TOP), cast(TOP), cast(GREY, SAND)], { ends: [true, false], cap: GREY, seed: 3 }); if (m.level < 2) return;
  const w = along(ROAD); for (let u = 1.3, i = 0; u < w.long - 2; u += 2.44, i++) { const lean = HALF + 0.05 * 0.5; upright(m, w, u, lean + 0.022, w.height(u, 3) - 0.2, w.height(u, 2) - 0.3, 0.028, 1); if (i % 5 === 2) upright(m, w, u + 1.1, -HALF + 0.03, w.height(u, 2) - 0.66, w.height(u, 2) - 0.5, 0.11, -1); } // the joints to the sea; the slots for the road's water
}

// The tar between the road and the wall, which the survey's metres are too coarse for.
const TAR = { ...of('concrete', 0x66625c), whole: true }, LANE = [4.5, 4.47, 4.42, 4.36, 4.34, 4.33, 4.33, 4.33, 4.33, 4.33, 4.34, 4.34, 4.34, 4.36, 4.4, 4.44, 4.5, 4.58, 4.72, 4.92];
function verge(m) {
  const line = [...ROAD, ...BAY.slice(1)]; for (let i = 1; i < line.length; i++) { const { f, long } = between(line[i - 1], line[i]), [a, b] = [LANE[i - 1], LANE[i]], far = i > 15 ? -1.1 : -1.9; m.flat(f, [[-0.12, -0.2, a], [long + 0.12, -0.2, b], [long + 0.12, far, b - 0.03], [-0.12, far, a - 0.03]], [0, 0, 1], TAR); }
}

// The stone: fitted pieces of every shape in buff and grey, a few rusty ones, in pale pointing, under a cap poured on them a foot deep.
const BUFF = [0xa8977a, 0x9a8a70, 0xb3a184, 0x928570, 0xaba08b, 0x9d8263, 0x877e6e, 0xb8ab92, 0xa2967f].map(lin), CAP = 0.2;
function stone(m, line, seed, back = true) {
  sectionWall(m, line.map((p) => ({ at: [p[0], p[1]], cut: [...(back ? cut(p).slice(0, 5) : [[-HALF, p[2] - 0.6], [-HALF, p[2] - 0.5], [-HALF, p[2] - 0.4], [-HALF, p[2] - 0.03], [-HALF + 0.03, p[2]]]), [HALF + 0.01, p[2]], [HALF + 0.04, p[2] - 0.03], [HALF + 0.04, p[2] - CAP], [HALF - 0.04, p[2] - CAP - 0.01]] })), [...LANDWARD, cast(TOP), cast(TOP), cast(GREY, { ...WEAR, much: 1.5 }), cast(SHADE)], { ends: [true, true], cap: GREY, seed });
  const w = along(line, HALF - 0.03), foot = Math.min(...line.map((p) => p[3])) - 0.5;
  packed(m, w.f, { u0: 0, u1: w.long, y0: foot, top: w.top(2, -CAP) }, { tones: BUFF, look: of('rubble', 0xa8967a), mortar: of('concrete', 0xa59a85), size: [0.4, 0.34], big: 0.2, joint: 0.03, swell: 0.055, round: 0.35, vary: 0.26, grain: 0.07, stain: { color: lin(0x7c7262), much: 0.22 }, lichen: { color: lin(0xb9b29c), much: 0.1 }, seed });
}
function corner(m) { stone(m, CORNER, 23, false); }

// Across the bay: the lane's own wall, a strip where samphire and mallow grow, and a lower wall before it.
const GREENS = [0x556e31, 0x637c3b, 0x475f28, 0x748a48].map((c) => of('render', c));
const RUBBLE = [0x8d8472, 0x9b917c, 0x7f7665, 0xa79b84].map(lin);
function across(m) {
  const low = ACROSS.map(([x, z, top, foot]) => [x, z, Math.max(foot + 0.9, top - 0.75), foot]), deep = (p) => [[-0.25, p[2] - 0.5], [-0.25, p[2] - 0.02], [-0.23, p[2]], [0.22, p[2]], [0.25, p[2] - 0.03], [0.25, p[2] - 0.22], [0.19, p[2] - 0.23]];
  const capped = (line, o, seed) => { const w = along(line), out = line.map((p, i) => { const q = w.ways[Math.min(i, w.ways.length - 1)].f.n; return [p[0] + q[0] * o, p[1] + q[1] * o, p[2], p[3]]; }); sectionWall(m, out.map((p) => ({ at: [p[0], p[1]], cut: deep(p) })), [cast(SHADE), cast(TOP), cast(TOP), cast(TOP), cast(GREY), cast(SHADE)], { ends: [true, true], cap: GREY, seed }); const v = along(out, 0.19);
    packed(m, v.f, { u0: 0, u1: v.long, y0: Math.min(...out.map((p) => p[3])) - 0.5, top: v.top(2, -0.22) }, { tones: RUBBLE, look: of('rubble', 0x8f8573), mortar: of('concrete', 0x8a806d), size: [0.44, 0.34], big: 0.2, joint: 0.03, swell: 0.07, round: 0.5, vary: 0.25, grain: 0.08, lichen: { color: lin(0xb4ad92), much: 0.16 }, skip: [], seed }); return v; };
  const back = capped(ACROSS, 0, 31); capped(low, 1.35, 37); // earth between the two
  for (let i = 1; i < low.length; i++) { const { f, long } = back.ways[i - 1], a = low[i - 1][2] - 0.08, b = low[i][2] - 0.08, soil = { ...of('soil', 0x6f6248), whole: true }; m.flat(f, [[0, 0.1, a], [long, 0.1, b], [long, 1.2, b], [0, 1.2, a]], [0, 0, 1], soil);
    for (let u = 0.8, j = 0; m.level > 1 && u < long - 0.5; j++) { const r = (n) => chance(i * 13 + j * 3.7 + n * 5.1), [x, y, z] = f.at(u, 0.65 + 0.3 * (r(1) - 0.5), a + ((b - a) * u) / long - 0.04); if (r(2) < 0.55) leafMound(m, [x, z, y], 0.28 + 0.25 * r(3), 0.3 + 0.35 * r(4), { looks: GREENS, many: 320, size: 0.045, seed: i * 20 + j }); u += 1 + 1.6 * r(5); } }
}

// The boulders thrown up before it, pale and round, thickest towards the head of the bay (P242), fewer where P1963 has sand up to the wall.
const PALE = [0xa59a86, 0xb3a994, 0x958a77, 0xa8937a, 0xbab09b].map(lin);
function boulders(m) {
  if (m.level < 1) return; const w = along(ACROSS);
  for (let u = 1, j = 0; u < w.long; j++) { const r = (n) => chance(j * 3.13 + n * 7.7), thick = u / w.long, o = 2.1 + 4.2 * r(1) ** 1.4, l = 0.45 + 0.75 * r(2) ** 2, high = l * (0.5 + 0.25 * r(5)), foot = w.height(u, 3) + 0.1 - 0.12 * (o - 1.35); if (r(3) < 0.25 + 0.75 * thick && (m.level > 1 || l > 0.7)) boulder(m, w.f, u, o, foot + 0.22 * high, [l, l * (0.6 + 0.3 * r(4)), high], 3 * r(6), 500 + j, { tones: PALE, lichen: { color: lin(0xc0b99f), much: 0.15 }, square: 0.3, sides: m.level > 2 ? [16, 8] : [8, 5] }); u += 0.16 + 0.3 * r(8); }
}

// What they stand on, for the grass to keep off: along each stretch, from the road's edge over the wall.
export const WALL_GROUND = [[ROAD, -0.8, 1.1], [BAY, -0.5, 0.9], [GREEN, 0, 0.35], [ACROSS, 0.7, 1.0]].flatMap(([line, o, b]) => line.slice(1).map((q, i) => { const { f, long } = between(line[i], q), [x, , z] = f.at(long / 2, o, 0); return { x, z, u: f.t, a: long / 2, b }; }));
export const OLD_TOWN_SEA_WALL = [1346, -213.2], OLD_TOWN_WEST_WALL = [1157, -93];
export const oldTownSeaWall = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); road(m); verge(m); stone(m, BAY, 11); stone(m, GREEN, 17, false); corner(m); };
export const oldTownWestWall = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); across(m); boulders(m); };
