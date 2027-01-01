// The harbour side of St Mary's Quay: the old wall of granite stones stood on end, with its cope, the squared corner where it bends, two flights of steps, ladders between tall timbers, rails, rings and chain; and the head of poured concrete past it with its fenders and tide board.
// The line and its heights are the laser survey's. P199 (2011, from Town Beach) has the stones, the first flight, the weed and the rails; P928 the colours, the timbers, the chain and the iron pipe, all from close by; P209 the whole length and the head's fenders; P221 the second flight and the head's corner; P228 (2026) the rails as they are now. Each thing's place along the wall was worked out from those cameras, good to about half a metre by the first flight and to a metre or two further off.
// Judged: the wall south of the first ladder, which no photograph shows close to; the pairs of timbers at 61 and 76 m (only seen from afar); the fenders past the sixth, carried on at the same spacing; the numbers on the tide board count from chart datum, which the photographs bear out; the year the rails were changed from black to grey, set at 2015 with the rest of the quay's rebuilding.
// Both flights lie in slots cut back into the wall, as the survey has them: their outer edge is the wall's own face, on a raking timber, with the stones going on below.
// u runs north along the wall from the old quay's corner, as one looks at it from the water; o out over the water. Heights are above mean sea level.
import { Mesh } from '../mesh.js';
import { lin, Maker } from '../parts.js';
import { between, gloss, lineAlong, of } from '../kit/basics.js';
import { block, chance } from '../kit.js';
import { coatOf, hungWrack } from '../kit/seawalls.js';
import { tubeRail } from '../kit/metal.js';
import { uprightStones, wallGrowth } from '../kit/yardwalls.js';
import { blockQuay, loopLadder, quaySteps, quayTimber, ringPlate, seaBaulk, slantFender, tideBoard, underSteps } from '../kit/quaywalls.js';

const LINE = [[194.2, -743.2, 3.58], [193.8, -760, 3.69], [196, -795, 3.64], [200.2, -822, 3.59], [208.7, -848, 3.64], [224.6, -897, 3.82], [226.67, -903.36, 4.11]];
const OLD = lineAlong(LINE), F = OLD.f, TOP = (u) => OLD.height(u, 2), [, , , MID, BEND] = OLD.starts, CORNER = [225.6, -902.9], HEAD = [228.6, -904.2], END = [287.4, -982.5], END_BEFORE = [272.4, -962.4];

const BUFF = [0xa08c6c, 0x8d7b60, 0xab9674, 0x857459, 0x988362, 0x7c6c53, 0xb09b7a].map(lin), COPE = [0x9a8c74, 0x8c7f6a, 0xa39680, 0x857863, 0x958a78].map((h) => of('concrete', h)), QUOIN = [0xb5a688, 0xa79879, 0xbbad90, 0xaa9b7f].map((h) => of('concrete', h));
const IRON = gloss(0x1b1c1f, 'black'), ZINC = gloss(0x8f9696, 'grey'), RUST = of('concrete', 0x5d3a28), BLUE = of('render', 0x4f9cc4), WHITE = of('render', 0xe6e3da), TREAD = of('concrete', 0x8f8674), RISER = of('concrete', 0x6f6656), STRINGER = of('boards', 0x3b342b);
const DRY = lin(0xa08d6c), DAMP = lin(0x5a4f3d), DARK = lin(0x28241a), mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
// the plain wall behind the stones, its colour by its height: what shows from further off
const wallLook = (k = 1) => ({ ...of('squared', 0xffffff), whole: true, uv: ([x, y, z]) => [y * 0.72, (x * 0.3 - z * 0.95) * 1.45], color: ([x, y, z]) => { const h = y + 0.45 * Math.sin(x * 1.3 + z * 0.9) * Math.sin(z * 0.37 + 1), c = h > 1.6 ? mixed(DAMP, DRY, (h - 1.6) / 1.3) : mixed(DARK, DAMP, (h - 0.5) / 1.1); return c.map((v) => v * k * (0.92 + 0.14 * Math.sin(z * 2.1 + y * 3))); } });
const WEED = { thick: 85, bare: 0.16, tones: [0x4d4220, 0x5f5126, 0x3a3318, 0x6a5b30, 0x474b24].map(lin) };
const PIER = [105.3, 107.7];
// The slots the steps lie in: from, to, how far back; runs: [head, foot, how many rise, how far the last tread runs on].
const SLOTS = [{ u0: 94.5, u1: 105.3, back: 0.9, runs: [[[94.6, 3.62], [99.3, 0.4], 16, 100.6], [[100.6, 0.4], [104.7, -2.2], 13, 105.3]] }, { u0: 155.9, u1: 164.8, back: 1, runs: [[[155.9, 3.83], [163.6, -2.2], 30, 164.8]] }];
for (const t of SLOTS) { const lines = t.runs.map(([head, foot, n, run]) => ({ run, f: underSteps({ head, foot, n }) })); t.below = (u) => (lines.find((l) => u <= l.run) ?? lines.at(-1)).f(u) - 0.02; }
const slotAt = (u) => SLOTS.find((t) => u > t.u0 + 0.01 && u < t.u1 - 0.01), frameAt = (u) => { const k = Math.max(0, OLD.starts.findIndex((s, j) => s <= u && (OLD.starts[j + 1] ?? 1e9) > u)); return [OLD.ways[Math.min(k, OLD.ways.length - 1)].f, OLD.starts[Math.min(k, OLD.ways.length - 1)]]; };

// The old wall from u0 to u1.
const BANDS = { near: [-5.5, -2.4, -0.6, 0.3, 1, 1.7, 2.4], far: [-5.5, 0.3, 1.7] }, STONES = { black: [-3, 1.45], tar: 0.8, high: [0.5, 1], wide: [0.25, 0.44], tones: BUFF, mortar: of('concrete', 0x7b705c) };
function plain(m, f, s0, a, b, o, foot, top) { // behind the stones, from foot(u) up to top(u)
  const n = Math.max(1, Math.round((b - a) / (m.level > 1 ? 1.7 : m.level < 1 ? 6 : 3))), bands = m.level > 1 ? BANDS.near : BANDS.far, look = wallLook(m.level > 2 ? 0.8 : 1);
  for (let j = 0; j < n; j++) { const p = a + ((b - a) * j) / n, q = a + ((b - a) * (j + 1)) / n, [A, B, C, D] = [foot(p), foot(q), top(p), top(q)]; bands.forEach((lo, r) => { const hi = bands[r + 1] ?? 99, c = (v, x, y) => Math.min(Math.max(v, x), y), l = [c(lo, A, C), c(lo, B, D)], h = [c(hi, A, C), c(hi, B, D)]; if (h[0] - l[0] < 0.01 && h[1] - l[1] < 0.01) return; m.flat(f, [[p - s0, o, l[0]], [q - s0, o, l[1]], [q - s0, o, h[1]], [p - s0, o, h[0]]], [0, 1, 0], look); }); }
}
function granite(m, u0, u1, seed) {
  const cuts = [...new Set([u0, ...OLD.starts.slice(0, 5), ...SLOTS.flatMap((t) => [t.u0, t.u1]), u1])].filter((s) => s >= u0 && s <= u1).sort((a, b) => a - b), deep = () => -5.5;
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1], b = cuts[i], [f, s0] = frameAt((a + b) / 2), slot = slotAt((a + b) / 2), P = (u, o, y) => f.at(u - s0, o, y); if (b - a < 0.05) continue;
    plain(m, f, s0, a, b, 0, deep, slot ? slot.below : TOP);
    if (slot) { // the back of the slot, over the steps, with the stones that carry their outer edge under them
      const back = (u) => slot.below(u) - 0.3; plain(m, f, s0, a, b, -slot.back, back, TOP); cope(m, f, s0, a, b, seed + i * 5, -slot.back);
      if (m.level > 2) for (let u = a, j = 0; u < b - 0.05; u += 0.45, j++) { const v = Math.min(b, u + 0.45), low = Math.min(slot.below(u), slot.below(v)); uprightStones(m, f, u - s0, v - s0, -2.4, low, { ...STONES, wide: [0.22, 0.45], seed: seed + i * 20 + j * 1.9 }); }
      if (m.level > 2) for (let u = a, j = 0; u < b - 0.05; u += 1.2, j++) { const v = Math.min(b, u + 1.2); uprightStones(m, f, u - s0, v - s0, slot.below(v) - 0.1, TOP(u) - 0.43, { ...STONES, o: -slot.back, seed: seed + i * 31 + j * 2.3 }); }
      hungWrack(m, [P(a, 0.1, -3.1), P(b, 0.1, -3.1), P(b, 0.1, Math.max(-3, slot.below(b))), P(a, 0.1, slot.below(a))], { top: 0.5, low: -3.1, ...WEED, seed: seed + i }); continue;
    }
    cope(m, f, s0, a, b, seed + i * 5);
    const from = a < PIER[0] ? a : Math.max(a, PIER[1]), to = b > PIER[1] ? b : Math.min(b, PIER[0]), n = Math.max(1, Math.round((to - from) / 7)); if (to - from < 0.1) continue;
    for (let j = 0; j < n; j++) { const c = from + ((to - from) * j) / n, d = from + ((to - from) * (j + 1)) / n, k = seed + i * 20 + j * 3.3; uprightStones(m, f, c - s0, d - s0, -2.4, (TOP(c) + TOP(d)) / 2 - 0.43, { ...STONES, seed: k }); hungWrack(m, [P(c, 0.1, -3.1), P(d, 0.1, -3.1), P(d, 0.1, 0.85), P(c, 0.1, 0.85)], { top: 0.85, low: -3.1, ...WEED, seed: k }); }
  }
}
// Long rough-dressed blocks along its edge, a little proud of the stones.
function cope(m, f, s0, a, b, seed, o = 0) {
  if (m.level < 2) { m.flat(f, [[a - s0, o + 0.05, TOP(a) - 0.44], [b - s0, o + 0.05, TOP(b) - 0.44], [b - s0, o + 0.05, TOP(b) + 0.045], [a - s0, o + 0.05, TOP(a) + 0.045]], [0, 1, 0], COPE[0]); m.flat(f, [[a - s0, o + 0.05, TOP(a) + 0.045], [b - s0, o + 0.05, TOP(b) + 0.045], [b - s0, o - 0.85, TOP(b) + 0.045], [a - s0, o - 0.85, TOP(a) + 0.045]], [0, 0, 1], COPE[0]); return; }
  for (let u = a, i = 0; u < b - 0.02; i++) { let v = u + 0.85 + 0.95 * chance(seed + i * 3.3); if (b - v < 0.5) v = b; const mid = (u + v) / 2, t = COPE[Math.floor(chance(seed + i * 5.9) * COPE.length)], slope = (TOP(v) - TOP(u)) / (v - u), out = 0.035 + 0.045 * chance(seed + i * 7.7), up = 0.035 + 0.016 * chance(seed + i * 2.9);
    block(m, f, u - s0 + 0.006, v - s0 - 0.006, o - 0.78 - 0.14 * chance(seed + i * 4.7), o + out, TOP(mid) - 0.43 - 0.03 * chance(seed + i), TOP(mid) + up, { ...t, whole: true, color: ([x, y, z]) => t.color.map((c) => c * (0.9 + 0.16 * Math.sin(x * 4.1 + z * 3.3 + y * 5) * Math.sin(z * 1.7))) }, { c: 0.03, way: ([p, w, y]) => [p, w, y + slope * (p + s0 - mid)] }); u = v; }
}
// The squared pale blocks where the wall bends.
function pier(m) {
  if (m.level < 1) return; const [A, B] = [OLD.ways[3], OLD.ways[4]], H = TOP(BEND) - 0.44; let y = -3;
  m.flat(A.f, [[PIER[0] - MID, 0.05, -3], [PIER[0] - MID, 0.05, 3.6], [PIER[0] - MID, -0.95, 3.6], [PIER[0] - MID, -0.95, -3]], [-1, 0, 0], { ...QUOIN[1], whole: true, color: ([, h]) => QUOIN[1].color.map((v) => v * (h < 0.5 ? 0.3 : 0.75)) }); // the end of the slot
  for (let i = 0; y < H - 0.05; i++) { let h = 0.5 + 0.3 * chance(i * 3.1 + 4); if (H - y - h < 0.35) h = H - y; const q = QUOIN[Math.floor(chance(i * 2.3) * 4)], dark = (y < 0.2 ? 0.3 : y < 1.3 ? 0.45 : y < 2 ? 0.7 : 0.95) * (0.85 + 0.25 * chance(i * 6.1)), look = { ...q, whole: true, color: q.color.map((v, k) => v * dark * (y < 1.3 ? [1, 0.96, 0.85][k] : 1)) };
    if (m.level < 3) block(m, A.f, PIER[0] - MID, A.long - 0.004, -0.1, 0.055, y + 0.006, y + h - 0.006, look, { c: 0.025 }); if (m.level < 3) block(m, B.f, 0.004, PIER[1] - BEND - 0.004, -0.1, 0.055, y + 0.006, y + h - 0.006, { ...look, color: look.color.map((v) => v * (0.9 + 0.18 * chance(i * 4.3))) }, { c: 0.025 }); y += h; }
  for (const [w, a, b] of [[A, PIER[0] - MID, A.long], [B, 0, PIER[1] - BEND]]) uprightStones(m, w.f, a, b, -2.6, H, { ...STONES, o: 0.03, high: [0.5, 0.8], wide: [1.2, 1.5], tones: QUOIN.map((q) => q.color), black: [-3, 0.9], tar: 0.75, seed: 6 });
  for (const [w, a, b] of [[A, PIER[0] - MID, A.long], [B, 0, PIER[1] - BEND]]) hungWrack(m, [w.f.at(a, 0.12, -3.1), w.f.at(b, 0.12, -3.1), w.f.at(b, 0.12, 0.4), w.f.at(a, 0.12, 0.4)], { top: 0.5, low: -3.1, ...WEED, bare: 0.45, seed: 17 });
}

// The steps in a slot, and the raking timber along their edge.
function flight(m, slot, seed) {
  for (const [head, foot, n, run] of slot.runs) {
    const [f, s] = frameAt((slot.u0 + slot.u1) / 2), on = ([u, y]) => [u - s, y], below = underSteps({ head, foot, n }), B = [foot[0] - (foot[0] - head[0]) / n, foot[1]];
    quaySteps(m, f, { head: on(head), foot: on(foot), n, run: run - s, o0: -slot.back, o1: 0.03, sides: [0.03], tread: TREAD, look: RISER, sea: { tide: [-0.6, 1.1], much: 0.9, slime: 0x2f3a1c, brown: 0x4a4230 }, seed });
    seaBaulk(m, f, [head[0] - 0.05 - s, below(head[0]) + 0.06], [B[0] - s, B[1] + 0.05], 0.03, { high: 0.3, thick: 0.13, look: STRINGER }); seaBaulk(m, f, [B[0] - s, B[1] + 0.05], [run - s, B[1] + 0.05], 0.03, { high: 0.3, thick: 0.13, look: STRINGER });
  }
}
const handrail = (m, f, P, look) => { if (m.level < 1) return; const R = m.level > 1 ? 0.022 : 0.045, n = m.level > 2 ? 8 : 4; for (let i = 1; i < P.length; i++) { m.mesh.bar(f.at(...P[i - 1]), f.at(...P[i]), R, look, n); if (m.level > 2) { const [a, o, p] = P[i - 1], [b, , q] = P[i], k = Math.max(1, Math.round(Math.hypot(b - a, q - p) / 1.5)); for (let j = 0; j < k; j++) { const t = (j + 0.5) / k, u = a + (b - a) * t, y = p + (q - p) * t; m.mesh.bar(f.at(u, o, y), f.at(u, o - 0.09, y - 0.07), 0.012, look, 6); } } } };
function steps(m, rail) {
  SLOTS.forEach((t, i) => flight(m, t, 31 + i * 6)); const o = -SLOTS[0].back, p = -SLOTS[1].back;
  handrail(m, F, [[94.5, o - 0.25, TOP(94) + 1.08], [95.3, o + 0.08, 4.05], [99.5, o + 0.08, 1.32], [100.6, o + 0.08, 1.32], [104.9, o + 0.08, -1.35]], rail);
  handrail(m, F, [[156.3, p - 0.25, TOP(156) + 1.08], [157, p + 0.08, 3.85], [163.5, p + 0.08, -1.2]], rail);
}

// Ladders and the pairs of timbers they hang between; the single timber at the head of the second flight.
const LADDERS = [61.35, 75.95, 118.35, 135.6];
function links(m, f, u, o, top, low) { // a chain hanging down the wall
  if (m.level < 2) return; const c = of('render', 0x4b3527); for (let y = top, i = 0; y > low; y -= 0.085, i++) { const d = i % 2 ? [0.022, 0] : [0, 0.022]; for (const s of [-1, 1]) m.mesh.bar(f.at(u + s * d[0], o + s * d[1], y), f.at(u + s * d[0], o + s * d[1], y - 0.11), 0.009, c, m.level > 2 ? 5 : 3); }
}
const line = (from, to, o, gap = 2.05) => { const n = Math.max(1, Math.round((to - from) / gap)); return Array.from({ length: n + 1 }, (_, i) => { const u = from + ((to - from) * i) / n; return [u, o, TOP(u)]; }); };
const rails = (m, look, list) => { for (const l of list) tubeRail(m, F, (Array.isArray(l[0]) ? l : [l]).flatMap(([a, b, o]) => line(a, b, o)), { look, high: 1.08, mid: 0.52, r: 0.029 }); };
function plates(m, list) { for (const [u, kind, o] of list) { const y = TOP(u) - 0.45; if (m.level < 1) continue; if (kind === 'sign') { block(m, F, u - 0.47, u + 0.47, o + 0.05, o + 0.085, y - 0.35, y + 0.12, BLUE); if (m.level > 1) for (const [h, w] of [[0.02, 0.36], [-0.08, 0.4], [-0.18, 0.3], [-0.27, 0.34]]) m.flat(F, [[u - w, o + 0.088, y + h], [u + w, o + 0.088, y + h], [u + w, o + 0.088, y + h + 0.035], [u - w, o + 0.088, y + h + 0.035]], [0, 1, 0], WHITE); } // what they say cannot be read
  else { block(m, F, u - 0.1, u + 0.1, o + 0.04, o + 0.2, y + 0.12, y + 0.34, WHITE, { c: 0.02 }); } } }
function irons(m, list, seed) { list.forEach((u, i) => ringPlate(m, F, u, -0.42, TOP(u) + 0.062, { turn: 2.6 * chance(seed + i * 3.7), look: RUST })); }

const south = (m, rail) => { granite(m, 0, MID, 3); for (const i of [0, 1]) ladderAt(m, i); rails(m, rail, [[17, 59.8, -0.3], [62.9, 74.4, -0.3], [77.5, MID, -0.3]]); irons(m, [9, 27, 39, 52, 68], 5); };
const ladderAt = (m, i) => { const u = LADDERS[i]; for (const s of [-1, 1]) quayTimber(m, F, u + s * 0.82, 0.02, { top: TOP(u) + 1.12 + 0.1 * chance(i * 3 + s), wide: 0.3, deep: 0.32, lean: 0.012, look: of('boards', 0x8f806b), seed: i * 2 + s }); loopLadder(m, F, u, 0.16, TOP(u) + 0.02); };
const north = (m, rail) => {
  granite(m, MID, OLD.long, 7); pier(m); steps(m, rail); for (const i of [2, 3]) ladderAt(m, i); quayTimber(m, F, 155.45, 0.02, { top: TOP(155.2) + 0.05, wide: 0.45, deep: 0.34, seed: 21, look: of('boards', 0x6a5e4e) });
  rails(m, rail, [[MID, 93.3, -0.3], [[94.5, 105.2, -1.2], [106.4, 115.4, -0.3]], [120.4, 131, -3], [143.6, 154.2, -0.6], [156.3, 163.9, -1.3]]); plates(m, [[98.7, 'sign', -0.9], [100.6, 'lamp', -0.9], [158.9, 'sign', -1]]); irons(m, [88, 112.3, 124.5, 128.6, 138, 146.5], 9);
  if (m.level > 1) { links(m, F, 123.4, 0.09, TOP(123) - 0.02, 0.9); m.mesh.bar(F.at(130.6, 0.07, TOP(130) + 0.03), F.at(130.6, 0.07, -1.8), 0.045, RUST, 7); m.mesh.bar(F.at(131.4, 0.08, TOP(131) - 0.05), F.at(131.4, 0.08, 2.9), 0.035, WHITE, 7); } // the chain, the iron pipe and the stub of white one beside it (P928)
  wallGrowth(m, [[F.at(116.3, -0.02, 0), 0.34], [F.at(109.6, -0.02, 0), 0.34]].map(([[x, , z], w]) => [x, z, TOP(113) - 0.5, w]), { thick: 60, looks: [0x55702a, 0x66782c, 0x7c8a3c], seed: 4 });
};

// The head: panels of poured concrete between level and upright joints under a deep beam, black fenders 6.2 m apart, every other one with a timber beside it.
const FACE = between(HEAD, END), SIDE = between(CORNER, HEAD), BEFORE = between(HEAD, END_BEFORE).long; // it was lengthened in 2015
export const COAT = { long: 102, rows: [0, 7.3], wide: 4096, weed: 0.6, barnacles: 0.3 };
const slope = (p, q, long) => (u) => p + ((q - p) * u) / long, panels = { high: 1.16, beam: 0.56, gap: 0.03, proud: 0.03, holes: false, vary: [0.5, 0.7], patch: 0x7d6748, tone: (u, y) => (y > 3.45 ? 0x94805f : 0xaca48f), sea: { drips: 0.85, lime: 0.4, gold: 0.15, spots: 0.35, black: [1.5, -0.6, 0.6] }, above: 4.15, row: 0 };
function concrete(m, since) {
  const long = since ? FACE.long : BEFORE, top = slope(4.08, 3.62, FACE.long), first = () => 3.42; blockQuay(m, SIDE.f, { ...panels, u0: 0, u1: SIDE.long, top: slope(4.11, 4.08, SIDE.long), first, joints: [1.55], band: false, from: 0, seed: 41 });
  blockQuay(m, FACE.f, { ...panels, u0: 0, u1: long, top, first, band: false, joints: Array.from({ length: 31 }, (_, i) => 2.55 + i * 3.1), from: SIDE.long, seed: 43 });
  return top;
}
function head(m, rail, since) {
  const top = concrete(m, since), long = since ? FACE.long : BEFORE, f = FACE.f, foul = of('boards', 0x5b5044);
  for (let i = 0, u = 8.8; u < long - 0.5; u += 6.2, i++) { slantFender(m, f, u, 0, { top: top(u) - 0.16, seed: i }); if (i % 2 === 0 && m.level > 0.6) quayTimber(m, f, u - 0.42, 0, { top: top(u) - 0.05, wide: 0.24, deep: 0.16, look: foul, seed: i + 60 }); }
  quayTimber(m, f, 0.2, 0, { top: top(0) - 0.03, wide: 0.36, deep: 0.26, look: foul, seed: 77 }); links(m, f, 0.45, 0.2, 4, 0.8); tideBoard(m, SIDE.f, SIDE.long - 0.18, 0, { from: -2.6, to: 4.095 });
  if (m.level > 1) { block(m, SIDE.f, 1.5, 1.72, 0.01, 0.16, 3.72, 3.98, IRON); m.box(SIDE.f, 1.53, 1.69, 0.16, 0.17, 3.75, 3.95, WHITE); }
  tubeRail(m, SIDE.f, [[0.1, -0.35, 4.11], [1.65, -0.35, 4.1], [3.1, -0.35, 4.08]], { look: rail, high: 1.08, mid: 0.52, r: 0.029 });
}

const part = (fn) => (mesh, level, b, Make = Maker, year = 9999) => { const m = new Make(mesh, level), since = year >= 2015; fn(m, since ? ZINC : IRON, since); };
// Three places, as a landmark may not reach further than 75 m: [name, [x, z], what draws it].
export const HARBOUR_FACE = [["St Mary's Quay, old wall by the town", [196, -783], part(south)], ["St Mary's Quay, old wall by the Harbourside", [213, -863], part(north)], ["St Mary's Quay, harbour face of the head", [256, -942], part(head)]];
// The painted coat on the head's concrete (tools/scenery/quay_sea_wall.py, public/scenery/quay-head.webp), before 2015 and since.
export function coatPieces(since = true) { const m = new Maker(new Mesh(), 3); m.coat = []; concrete(m, since); return m.coat; }
export const quayHeadCoat = (since) => coatOf(coatPieces(since), { ...COAT, low: -3.1 });
