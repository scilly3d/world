// The masts at Telegraph, St Mary's, beside the old signal tower. Drawn by landmarks.js, near and far. (The great transmitter on Halangy Down is halangymast.js.)
// The tall one, three-sided: measured in P409 and P411, whose cameras were solved on the houses and the tower about it, which agree within 0.1 m; its bracing also from Geograph 932068 (2008). It leans, or its sides are uneven: all three photographs show one edge upright and the other sloping.
// The one with the dishes: only Geograph 932068 shows it, over trees, from the north-east; its place from the map, its head 61.6 m up by the laser survey, its sizes by the tall mast in the same picture. Judged: everything of it below the trees, and that its great dishes look east-north-east, to Land's End. The red words on the dishes are too small to read.
// The third, beside it: on the map, but in no photograph. It stays a plain lattice post, its height a guess.
import { block } from '../kit.js';
import { Frame } from '../parts.js';
import { built, gloss, of } from '../kit/basics.js';
import { cableLadder, drumDish, latticeTower, towerLeg, towerWalk } from '../kit/metal.js';

const STEEL = gloss(0x777a7b, 'grey', 190), DARK = gloss(0x3e4347, 'grey', 190), DISH = gloss(0xdedfdd, 'white', 150), RED = gloss(0xb5483f, 'red'), SLAB = of('concrete', 0x9a968c), E7 = [0.9928, 0.1199];
const steel = (m) => (m.level < 2 ? { ...STEEL, whole: true } : STEEL); // its thin bars are kept at the plain and light levels, or the masts would vanish
const base = (m, T, half) => { if (m.level > 1) for (let i = 0; i < (T.legs ?? 4); i++) { const y = T.profile[0][0] + 0.3, [x, , z] = towerLeg(T, i, y), f = new Frame(x, z, Math.cos(T.turn), Math.sin(T.turn)); block(m, f, -half, half, -half, half, y - 1, y + 0.14, SLAB, { back: true, c: 0.03 }); } };

// ---- The tall one: bays of 2.4 m below 63.2 m, then four short ones to each of its bolted lengths of 3.55 m
const TALL = { at: [1254.14, -2114.6], turn: 3.11, legs: 3, lean: [0.019, 0.012], profile: [[48.9, 1.66], [63.2, 1.03], [77.4, 0.27]] }, HEAD = 77.4;
export const tallMast = built((m) => {
  const near = m.level > 2, fine = m.level > 1, some = m.level >= 1, bar = (a, b, r, look = steel(m), n = near ? 8 : 4) => m.mesh.bar(a, b, r, look, n), wide = [51.25, 53.65, 56.05, 58.4, 60.8, 63.2], short = Array.from({ length: 16 }, (_, i) => 63.2 + ((i + 1) * (HEAD - 63.2)) / 16);
  latticeTower(m, TALL, some ? [...wide, ...short] : [...wide, ...short.filter((_, i) => i % 4 === 3)], { r: some ? 0.06 : 0.14, brace: some ? 0.026 : 0.07, look: steel(m) }); base(m, TALL, 0.3);
  const mid = (y) => { const up = y - 48.9; return [TALL.at[0] + 0.019 * up, TALL.at[1] + 0.012 * up]; }, P = (s, y) => { const [x, z] = mid(HEAD); return [1254.2 + E7[0] * s, y, z + E7[1] * s - (HEAD - y) * 0.012]; }, leg = (i, y) => towerLeg(TALL, i, y);
  bar(leg(2, HEAD - 1.2), [leg(2, HEAD)[0], 79.45, leg(2, HEAD)[2]], some ? 0.035 : 0.1); if (!some) return;
  if (fine) { for (const y of [63.2, 66.75, 70.3, 73.85]) for (let i = 0; i < 3; i++) { const [x, , z] = leg(i, y); m.mesh.lathe({ x, z, sides: near ? 12 : 6, rings: [[0.055, y - 0.07], [0.11, y - 0.065], [0.11, y + 0.065], [0.055, y + 0.07]], ...STEEL }); } // the flanges its lengths are bolted together by
    { const c = [...leg(2, HEAD)], t = [c[0], 79.45, c[2]]; bar([t[0] - 0.13, t[1], t[2]], [t[0] + 0.13, t[1], t[2]], 0.03); bar([t[0], t[1], t[2] - 0.13], [t[0], t[1], t[2] + 0.13], 0.03); } for (const d of [0, 0.25]) for (let i = 0; i < 3; i++) bar(leg(i, HEAD - d), leg(i + 1, HEAD - d), 0.035); }
  // the aerials on its west side, each on its arms, and one on the east
  const west = (y) => leg(0, y), arm = (y, s) => bar(west(y), P(s, y), 0.02); arm(71.19, -0.9); arm(70.5, -0.9); bar(P(-0.9, 70.45), P(-0.9, 71.25), 0.022); bar(P(-0.9, 71.25), P(-0.9, 73.9), 0.013);
  arm(66.12, -1.6); bar(P(-1.6, 65.74), P(-1.6, 66.53), 0.014); arm(62.93, -1.72); bar(P(-1.72, 62.25), P(-1.72, 63.55), 0.014); bar(west(61.9).map((v, k) => v - (k ? 0 : 0.12)), west(64).map((v, k) => v - (k ? 0 : 0.12)), 0.03); arm(77.3, -0.8); bar(P(-0.8, 77.3), P(-0.8, 78.2), 0.013);
  bar(leg(2, 68.7), P(1.34, 68.9), 0.02); bar(P(1.34, 68.05), P(1.34, 69.3), 0.014); if (near) { m.mesh.lathe({ x: P(-1.6, 0)[0], z: P(-1.6, 66)[2], sides: 10, rings: [[0.01, 66.5], [0.035, 66.52], [0.035, 66.62], [0.01, 66.64]], ...DARK }); }
});

// ---- The one with the dishes
const TWO = { at: [1315.4, -2028.9], turn: -0.4, profile: [[48.9, 1.3], [61.2, 1.1]] }, S = [0.39, 0.92], W = [0.92, -0.39]; // S: to the left as 932068 sees it, W: towards its camera
export const dishMast = built((m) => {
  const near = m.level > 2, fine = m.level > 1, some = m.level >= 1, at = (s, w, y) => [TWO.at[0] + S[0] * s + W[0] * w, y, TWO.at[1] + S[1] * s + W[1] * w], bar = (a, b, r, look = steel(m), n = near ? 8 : 4) => m.mesh.bar(a, b, r, look, n), LV = Array.from({ length: 8 }, (_, i) => 48.9 + ((i + 1) * 12.3) / 8);
  latticeTower(m, TWO, some ? LV : LV.filter((_, i) => i % 2), { r: some ? 0.07 : 0.14, brace: some ? 0.032 : 0.07, look: steel(m) }); base(m, TWO, 0.35);
  towerWalk(m, TWO, 61.2, 1.42, 0.5, { rail: 0, deep: 0.16, look: DARK }); // the head frame, and the struts from its corners that hold the whip
  for (const y of [59.5, 57.9]) if (some) towerWalk(m, TWO, y, 1.3, 0.9, { rail: 0, deep: 0.14, look: DARK });
  for (let i = 0; i < 4; i++) bar(towerLeg(TWO, i, 61.2), at(0, 0, 62.55), some ? 0.03 : 0.07); bar(at(0, 0, 61.1), at(0, 0, 63.1), some ? 0.04 : 0.09); bar(at(0, 0, 63.1), at(0, 0, 65.4), some ? 0.016 : 0.05);
  const n = [0.95, 0, -0.31]; for (const [s, y] of [[1.75, 59.3], [1.75, 55.2]]) {
    const c = at(s, 0.55, y); drumDish(m, c, n, 1.5, 0.95, some ? DISH : { ...DISH, whole: true }); if (!fine) continue; for (const h of [-0.55, 0.55]) { bar([c[0] - n[0] * 0.5, y + h, c[2] - n[2] * 0.5], towerLeg(TWO, 1, y + h), 0.05); } bar([c[0] - n[0] * 0.5, y - 0.9, c[2] - n[2] * 0.5], [c[0] - n[0] * 0.5, y + 0.9, c[2] - n[2] * 0.5], 0.06);
    if (near) { const g = new Frame(c[0], c[2], -n[2], n[0]), flip = g.n[0] * n[0] + g.n[1] * n[2] > 0 ? g : new Frame(c[0], c[2], n[2], -n[0]); for (const [u, h] of [[-0.24, 0], [0.16, 0.09]]) m.flat(flip, [[u - 0.3, 0.5, y + 0.82 + h], [u + 0.3, 0.5, y + 0.95 + h], [u + 0.34, 0.5, y + 1.08 + h], [u - 0.26, 0.5, y + 0.95 + h]], [0, 1, 0], RED); }
  }
  if (!some) return; drumDish(m, at(-1.75, 0.2, 60.35), [0.6, 0, -0.8], 0.33, 0.35, gloss(0x8d9193, 'grey')); bar(at(-1.7, 0, 60.35), towerLeg(TWO, 3, 60.35), 0.04); bar(at(-1.3, 0, 57.4), at(-1.3, 0, 61.1), 0.03); cableLadder(m, (y) => at(0, 0.45, y), [49.4, 60.9], W, 0.5, { seed: 6 });
});

// ---- The third
const PLAIN = { at: [1310.2, -2012], turn: 0.35, profile: [[48.5, 1.25], [57.7, 1.02]] };
export const plainMast = built((m) => { const some = m.level >= 1, L = Array.from({ length: 6 }, (_, i) => 48.5 + ((i + 1) * 9.2) / 6), [x, z] = PLAIN.at; latticeTower(m, PLAIN, some ? L : L.filter((_, i) => i % 2), { r: some ? 0.06 : 0.14, brace: some ? 0.03 : 0.07, look: steel(m) }); base(m, PLAIN, 0.35); m.mesh.bar([x, 56.7, z], [x, 60.7, z], some ? 0.04 : 0.1, steel(m), 6); for (let i = 0; i < 2; i++) m.mesh.bar(towerLeg(PLAIN, i, 57.6), towerLeg(PLAIN, i + 2, 57.6), 0.035, STEEL, 4); });
