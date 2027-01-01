// Quays cast in concrete: walls of blocks between open joints under a beam along the edge, the places for mooring irons cut in it, steps let into a wall, bollards, rings, and the frame on a pole that marks a quay's end.
import { Frame, lin } from '../parts.js';
import { castStain } from './concrete.js';
import { gloss, of } from './basics.js';
import { tyre } from './furniture.js';
import { lettering } from './lettering.js';
import { chance } from '../kit.js';
import { GRIT } from '../granite.js';

const GAP = of('concrete', 0x26241f), IRON = gloss(0x24262a, 'black', 150), RUSTY = of('render', 0x6b4a35), YELLOW = of('concrete', 0xd2a636), SEABED = -5.5;
const blendHex = (a, b, t) => (t ? [16, 8, 0].reduce((s, k) => s * 256 + Math.round(((a >> k) & 255) + (((b >> k) & 255) - ((a >> k) & 255)) * t), 0) : a);
const shade = (look, k) => ({ ...look, color: look.color.map((v) => v * k) });

// A piece of wall cut where a line crosses it, so that each part has four corners: [a, b] along, low and high: u => height.
function* pieces(a, b, low, high) {
  const d = (u) => high(u) - low(u), [p, q] = [d(a), d(b)]; if (p <= 0.01 && q <= 0.01) return;
  const c = p < 0 || q < 0 ? a + ((b - a) * p) / (p - q) : null, [s, e] = c === null ? [a, b] : p < 0 ? [c, b] : [a, c]; if (e - s > 0.01) yield [s, e, low(s), low(e), Math.max(low(s), high(s)), Math.max(low(e), high(e))];
}

// Where a line of straight parts, bending at `bends`, goes through the level h between a and b.
const through = (line, a, b, h, bends) => { const us = [a, ...bends.filter((u) => u > a && u < b).sort((p, q) => p - q), b], cut = []; for (let i = 1; i < us.length; i++) { const p = line(us[i - 1]) - h, q = line(us[i]) - h; if (p * q < 0) cut.push(us[i - 1] + ((us[i] - us[i - 1]) * p) / (p - q)); } return cut; };

// The same, cut first wherever the line above bends (`bends`: [u, ...]), since each part runs straight from end to end.
function* bent(a, b, low, high, bends) { const us = [a, ...bends.filter((u) => u > a + 0.01 && u < b - 0.01).sort((p, q) => p - q), b]; for (let i = 1; i < us.length; i++) yield* pieces(us[i - 1], us[i], low, high); }

// A quay's wall of cast blocks (Higher Town Quay, P711, P844): level courses between upright joints, each block a little proud of the dark between, a band over them cast to the slope of the quay, and a beam along its edge.
// f: along the wall, o out to the water. u0, u1; top: u => height of its edge, which may slope or come down as a flight of steps does (top.bends: [u, ...] where it stops going straight); joints: where the upright ones are; first: u => the height the uppermost whole course reaches to; high: of a course; beam: its height, 0 for none; band: false where the blocks go right up;
// notches: [u, ...] where the beam is cut for a mooring iron, each `wide`; low: where the lowest course ends, plain below; tone: a colour, or (u, y) => colour; holes: the small round holes left in the middle of each block; vary: how far the blocks differ in lightness, and how near the brownest comes to the colour `patch`; row, from, above: where it lies on the painted coat (`coatOf`), and the height that row begins at, or u => height; base: u => height of its foot; sea: what is painted.
export function blockQuay(m, f, { u0, u1, o = 0, top, joints = [], first, high = 1.2, beam = 0.45, band = true, notches = [], wide = 0.75, low = -2.7, gap = 0.03, proud = 0.03, tone = 0x8b877c, holes = true, vary = [0.22, 0], patch = 0x6b5a42, row = 0, from = 0, above = 5, base = () => SEABED, sea = {}, seed = 1 }) {
  const bends = top.bends ?? [], A = typeof above === 'function' ? above : () => above, near = m.level > 1, hex = (u, y) => (typeof tone === 'function' ? tone(u, y) : tone), tide = { tide: [-0.9, 0.9], much: 0.7, slime: 0x2b2a1a, brown: 0x4a4436 };
  const face = (a, b, ya, yb, za, zb, k = 1, out = o, brown = 0) => { // one flat piece, and its place on the coat
    const at = [[a, out, za], [b, out, zb], [b, out, yb], [a, out, ya]], h = blendHex(hex((a + b) / 2, (ya + zb) / 2), patch, brown);
    if (m.coat) { m.coat.push({ row, s: [from + a - u0, from + b - u0], d: [A(a) - za, A(b) - zb, A(b) - yb, A(a) - ya], at: at.map((p) => f.at(...p)), hex: h, dark: k, sea: { drips: 0.5, lime: 0.25, spots: 0.12, black: [1.2, -0.4, 0.5], ...sea }, joints: 0 }); return; }
    const look = of('concrete', h); m.flat(f, [[a, out, ya], [b, out, yb], [b, out, zb], [a, out, za]], [0, 1, 0], { ...look, whole: true, color: castStain(shade(look, k), { ...tide, seed }) }); };
  const block = (a, b, ya, yb, za, zb, k, hole) => { face(a, b, ya, yb, za, zb, k, o, vary[1] * chance(seed + a * 1.73 + ya * 2.9) ** 2); if (m.coat) return; const e = { ...shade(of('concrete', hex(a, ya)), 0.28), whole: true }, i = o - proud; // dirt lies on the ledges
    m.flat(f, [[a, i, ya], [a, o, ya], [a, o, za], [a, i, za]], [-1, 0, 0], e); m.flat(f, [[b, i, yb], [b, o, yb], [b, o, zb], [b, i, zb]], [1, 0, 0], e); m.flat(f, [[a, i, za], [b, i, zb], [b, o, zb], [a, o, za]], [0, 0, 1], e); m.flat(f, [[a, i, ya], [b, i, yb], [b, o, yb], [a, o, ya]], [0, 0, -1], e);
    if (hole && m.level > 2) { const u = (a + b) / 2, y = (ya + yb + za + zb) / 4; m.flat(f, Array.from({ length: 8 }, (_, j) => [u + 0.035 * Math.cos(j * 0.785), o + 0.016, y + 0.05 * Math.sin(j * 0.785)]), [0, 1, 0], { ...GAP, whole: true }); } };
  if (!near && !m.coat) { const us = [u0, ...joints.filter((u, i) => i % 3 === 0 && u > u0 + 0.5 && u < u1 - 0.5 && m.level >= 1), u1]; for (let i = 1; i < us.length; i++) { const [a, b] = [us[i - 1], us[i]]; for (const [lo, hi] of [[SEABED, -0.9], [-0.9, 0.9], [0.9, 99]]) for (const q of bent(a, b, (u) => Math.max(lo, base(u)), (u) => Math.min(hi, top(u)), bends)) face(...q); } return; }
  const us = [u0, ...joints.filter((u) => u > u0 + 0.15 && u < u1 - 0.15), u1], g = gap / 2, under = (u) => top(u) - (beam ? beam + gap : 0);
  if (!m.coat) { const back = (a, b, low, high) => { for (const q of bent(a, b, low, high, bends)) m.flat(f, [[q[0], o - proud, q[2]], [q[1], o - proud, q[3]], [q[1], o - proud, q[5]], [q[0], o - proud, q[4]]], [0, 1, 0], { ...GAP, whole: true }); }; back(u0, u1, base, under);
    if (beam) { const cut = [u0, ...notches.filter((n) => n > u0 && n < u1).sort((p, q) => p - q).flatMap((n) => [n - wide / 2, n + wide / 2]), u1]; for (let k = 0; k < cut.length; k += 2) back(cut[k], cut[k + 1], under, (u) => top(u) - 0.004); } } // dark behind the beam's own joints too, but not behind a notch
  for (let i = 1; i < us.length; i++) {
    const a = us[i - 1] + (i > 1 ? g : 0), b = us[i] - (i < us.length - 1 ? g : 0), mid = (a + b) / 2, head = first(mid), luck = (n) => 1 - vary[0] * 0.55 + vary[0] * chance(seed + i * 7.7 + n * 3.1);
    if (beam) { const cuts = notches.filter((n) => n > a && n < b).flatMap((n) => [n - wide / 2, n + wide / 2]), list = [a, ...cuts, b]; for (let k = 0; k < list.length; k += 2) { const [p, q] = [list[k], list[k + 1]]; if (q - p > 0.02) block(p, q, top(p) - beam, top(q) - beam, top(p), top(q), 1.04 * luck(40)); } }
    if (band) for (const q of bent(a, b, (u) => Math.max(base(u), head + g), under, bends)) block(...q, luck(30));
    for (let y = head, n = 0; y > low; y -= high, n++) for (const q of bent(a, b, (u) => Math.max(base(u), y - high + g), (u) => Math.min(y - g, under(u)), [...bends, ...through(under, a, b, y - g, bends)])) block(...q, luck(n), q[4] - q[2] > high * 0.7);
  }
  const last = first((u0 + u1) / 2), foot = last - Math.ceil((last - low) / high) * high; if (!m.coat) for (const q of bent(u0, u1, base, (u) => Math.min(foot + high, under(u)), bends)) face(q[0], q[1], q[2], q[3], q[4], q[5], 0.7, o - proud + 0.004);
}

// The place for a mooring iron in such a beam: cut back from the face and the edge, a bright bar across its mouth, a broad yellow line painted round it on the deck (P978, P711). u: its middle; top: u => height of the deck; wide, deep (in from the edge), down; paint: false for none.
export function mooringNotch(m, f, u, o, top, { wide = 0.75, deep = 0.35, down = 0.33, look = of('concrete', 0x8a8577), paint = YELLOW, bar = gloss(0xa9a79f, 'grey') } = {}) {
  const a = u - wide / 2, b = u + wide / 2, i = o - deep, y = top(u) - down, q = (p, out, l = look) => m.flat(f, p, out, { ...l, whole: true }), dark = shade(look, 0.7);
  q([[a, i, y + 0.05], [b, i, y + 0.05], [b, o, y], [a, o, y]], [0, 0, 1]); q([[a, i, y], [b, i, y], [b, i, top(b)], [a, i, top(a)]], [0, 1, 0], dark); q([[a, i, y], [a, o, y], [a, o, top(a)], [a, i, top(a)]], [1, 0, 0], dark); q([[b, i, y], [b, o, y], [b, o, top(b)], [b, i, top(b)]], [-1, 0, 0], dark);
  q([[a, o, top(u) - 0.45], [b, o, top(u) - 0.45], [b, o, y], [a, o, y]], [0, 1, 0]);
  if (m.level < 2) return; m.mesh.bar(f.at(a - 0.02, o - 0.06, y + 0.15), f.at(b + 0.02, o - 0.06, y + 0.15), 0.016, bar, m.level > 2 ? 8 : 4);
  if (!paint) return; const e = 0.005, w = 0.15, P = (s, t) => [s, t, top(s) + e]; for (const [s, t, r, v] of [[a - w, i - w, b + w, i], [a - w, i, a, o - 0.01], [b, i, b + w, o - 0.01]]) q([P(s, t), P(r, t), P(r, v), P(s, v)], [0, 0, 1], paint);
}

// A flight of steps let into a wall or standing against one (P844, P734, P705): from `head` [u, y] down to `foot` [u, y], between o0 and o1; n: how many rise; the last of its treads runs on as far as `run`; edge: a yellow line across its uppermost tread; tread, look: colours of what is trodden on and of what rises. sides: the o of each side that is open, where the steps' own ends are drawn down to the line of `underSteps`.
export function quaySteps(m, f, { head: [a, p], foot: [b, q], o0, o1, n, run = b, edge = null, sides = [], look = of('concrete', 0x8f8570), tread = of('concrete', 0x9a9484), sea = { tide: [-1.2, 0.4], much: 0.8, slime: 0x3b4020, brown: 0x5b5138 }, seed = 1 }) {
  const way = Math.sign(b - a), rise = (p - q) / n, going = (b - a) / n, paint = (l) => ({ ...l, whole: true, color: castStain(l, { ...sea, seed }) }); if (m.level < 1) { m.flat(f, [[a, o0, p], [a, o1, p], [b, o1, q], [b, o0, q]], [0, 0, 1], paint(tread)); m.flat(f, [[b, o0, q], [b, o1, q], [run, o1, q], [run, o0, q]], [0, 0, 1], paint(tread)); return; }
  for (let i = 0; i < n; i++) { const u = a + going * i, v = i === n - 1 ? run : u + going, y = p - rise * (i + 1), nose = 0.02 * way; m.flat(f, [[u, o0, y], [u, o1, y], [u, o1, y + rise], [u, o0, y + rise]], [way, 0, 0], paint(look)); if (Math.abs(v - u) < 0.01) continue; m.flat(f, [[u, o0, y], [v + nose, o0, y], [v + nose, o1, y], [u, o1, y]], [0, 0, 1], paint(tread)); if (m.level > 2 && Math.abs(nose)) m.flat(f, [[v + nose, o0, y - 0.03], [v + nose, o1, y - 0.03], [v + nose, o1, y], [v + nose, o0, y]], [way, 0, 0], paint(tread)); }
  for (const o of sides) for (let i = 0; i < n - 1; i++) { const u = a + going * i, v = u + going, y = p - rise * (i + 1); m.flat(f, [[u, o, y], [v, o, y], [v, o, y - rise]], [0, o === Math.max(o0, o1) ? 1 : -1, 0], paint(tread)); }
  if (edge && m.level > 1) { const w = 0.11 * way; m.flat(f, [[a - w - 0.02 * way, o0, p + 0.005], [a - 0.02 * way, o0, p + 0.005], [a - 0.02 * way, o1, p + 0.005], [a - w - 0.02 * way, o1, p + 0.005]], [0, 0, 1], { ...edge, whole: true }); }
}

// Where the wall under an open side of such steps ends: the line through the foot of every riser, and the landing. Of the same head, foot and n.
export const underSteps = ({ head: [a, p], foot: [b, q], n }) => Object.assign((u) => Math.max(q, p - ((p - q) / n) * (1 + ((u - a) * n) / (b - a))), { bends: [a + ((b - a) * (n - 1)) / n] });

// Buttresses of cast concrete against a wall's face, each a thin upright slab whose outer edge leans in to the wall towards its head (St Agnes Quay, P263). at: [u, ...], their middles; top, foot: heights; out: how far they stand out at the foot; head: at the top; thick.
export function buttresses(m, f, at, { top, foot, out = 1.2, head = 0.1, thick = 0.3, o = 0, look = of('concrete', 0x9a968b), stain = {}, seed = 1 }) {
  const skin = { ...look, whole: true, color: m.level > 1 ? castStain(look, { much: 0.8, seed, ...stain }) : look.color }, dark = { ...skin, color: m.level > 1 ? castStain(shade(look, 0.8), { much: 0.8, seed, ...stain }) : shade(look, 0.8).color };
  for (const u of at) { const a = u - thick / 2, b = u + thick / 2; for (const [s, w] of [[-1, a], [1, b]]) m.flat(f, [[w, o, foot], [w, o + out, foot], [w, o + head, top], [w, o, top]], [s, 0, 0], dark); m.flat(f, [[a, o + out, foot], [b, o + out, foot], [b, o + head, top], [a, o + head, top]], [0, 1, 0.4], skin); m.flat(f, [[a, o, top], [b, o, top], [b, o + head, top], [a, o + head, top]], [0, 0, 1], skin); }
}

// A baulk of timber grey with the sea, bolted along a slope or a wall's face as a fender: from [u, y] to [u, y] along its upper edge; high, thick.
export function seaBaulk(m, f, [a, p], [b, q], o, { high = 0.34, thick = 0.16, look = of('boards', 0x4b443a) } = {}) {
  const l = { ...look, whole: true, uv: (v) => [v[1], (v[0] - f.x) * f.t[0] + (v[2] - f.z) * f.t[1]] }, e = o + thick, F = (pts, out) => m.flat(f, pts, out, l); F([[a, e, p - high], [b, e, q - high], [b, e, q], [a, e, p]], [0, 1, 0]); F([[a, o, p], [b, o, q], [b, e, q], [a, e, p]], [0, 0, 1]); F([[a, o, p - high], [b, o, q - high], [b, e, q - high], [a, e, p - high]], [0, 0, -1]);
  for (const [u, y, s] of [[a, p, Math.sign(a - b)], [b, q, Math.sign(b - a)]]) F([[u, o, y - high], [u, e, y - high], [u, e, y], [u, o, y]], [s, 0, 0]);
  if (m.level > 2) for (let i = 0, n = Math.max(2, Math.round(Math.hypot(b - a, q - p) / 1.3)); i < n; i++) { const t = (i + 0.5) / n, u = a + (b - a) * t, y = p + (q - p) * t - high / 2; m.mesh.bar(f.at(u, e - 0.01, y), f.at(u, e + 0.018, y), 0.032, RUSTY, 8); }
}

// A cast bollard on a round flange, its head bent over to one side so that a rope cannot jump off (P978). turn: which way the head hangs, in radians from more u; box: [u0, u1, o0, o1] of a yellow line painted round it on the deck; top: u => height of the deck.
export function hookBollard(m, f, u, o, top, { high = 0.46, r = 0.115, turn = 1.57, look = IRON, box = null, paint = YELLOW } = {}) {
  const [x, y, z] = f.at(u, o, top(u)), fine = m.level > 2, n = fine ? 20 : 8; if (m.level < 1) { m.mesh.bar([x, y, z], [x, y + high, z], r * 1.2, look, 4); return; }
  m.mesh.lathe({ x, z, sides: n, rings: [[0.25, y], [0.265, y + 0.02], [0.265, y + 0.05], [0.24, y + 0.065], [0.17, y + 0.075], [0.135, y + 0.11], [r, y + 0.16], [r, y + high * 0.72], [r * 1.06, y + high * 0.8]], ...look });
  const d = [f.t[0] * Math.cos(turn) + f.n[0] * Math.sin(turn), f.t[1] * Math.cos(turn) + f.n[1] * Math.sin(turn)], e = [-d[1], d[0]], k = fine ? 7 : 3, ring = (i) => { const t = i / k, a = t * 1.25, c = [0.19 * (1 - Math.cos(a)) * 1.5, high * 0.8 + 0.12 * Math.sin(a)], s = r * (1.06 - 0.28 * t); return Array.from({ length: n }, (_, j) => { const w = (j / n) * 6.2832, p = s * Math.cos(w), q = s * Math.sin(w); return [x + d[0] * (c[0] + p * Math.cos(a)) + e[0] * q, y + c[1] - p * Math.sin(a), z + d[1] * (c[0] + p * Math.cos(a)) + e[1] * q]; }); };
  for (let i = 0; i < k; i++) { const A = ring(i), B = ring(i + 1); for (let j = 0; j < n; j++) m.mesh.poly([A[j], B[j], B[(j + 1) % n], A[(j + 1) % n]], look); } m.mesh.poly(ring(k).reverse(), look);
  if (fine) for (let i = 0; i < 6; i++) { const w = i * 1.047; m.mesh.bar([x + 0.205 * Math.cos(w), y + 0.06, z + 0.205 * Math.sin(w)], [x + 0.205 * Math.cos(w), y + 0.085, z + 0.205 * Math.sin(w)], 0.018, look, 6); }
  if (box && m.level > 1) { const [a, b, p, q] = box, w = 0.06, P = (s, t) => [s, t, top(s) + 0.005]; for (const [s, t, v, c] of [[a, p, b, p + w], [a, p, a + w, q], [b - w, p, b, q]]) m.flat(f, [P(s, t), P(v, t), P(v, c), P(s, c)], [0, 0, 1], { ...paint, whole: true }); }
}

// A mooring ring of round bar hanging from an eye in a wall's face, at u and y (P734). r: of the ring; lean: how far its foot stands off.
export function mooringRing(m, f, u, o, y, { r = 0.075, bar = 0.011, lean = 0.02, look = gloss(0x8c8a84, 'grey') } = {}) {
  if (m.level < 2) return; const n = m.level > 2 ? 14 : 6, P = (i) => { const a = (i / n) * 6.2832; return f.at(u + r * Math.sin(a), o + 0.03 + lean * (1 - Math.cos(a)), y - r + r * Math.cos(a)); }; for (let i = 0; i < n; i++) m.mesh.bar(P(i), P(i + 1), bar, look, m.level > 2 ? 7 : 3);
  const k = m.level > 2 ? 6 : 2, E = (i) => { const a = (i / k) * 3.1416; return f.at(u, o - 0.01 + 0.055 * Math.sin(a), y + 0.035 * Math.cos(a)); }; for (let i = 0; i < k; i++) m.mesh.bar(E(i), E(i + 1), bar, look, 6);
}

// The mark on a quay's end: a grey pole with an open frame of flat bars, narrower at its head, and a lamp on top (P711, P844, P870). y: the deck; high: to the frame's foot; wide: [foot, head] of the frame; tall: its height; paint: its colour.
export function framedMark(m, f, u, o, y, { high = 5, wide = [0.9, 0.52], tall = 0.72, flat = 0.11, r = 0.05, turn = 0.3, paint = gloss(0xa8242a, 'red'), pole = gloss(0x8d9091, 'grey', 150) } = {}) {
  const fine = m.level > 2, [x, , z] = f.at(u, o, 0), k = m.level < 1 ? 2 : 1; m.mesh.bar([x, y - 0.05, z], [x, y + high + tall + 0.12, z], r * k, { ...pole, whole: true }, fine ? 12 : 4); if (fine) { m.mesh.lathe({ x, z, sides: 12, rings: [[0.13, y], [0.13, y + 0.02], [0.07, y + 0.03], [0.055, y + 0.14]], ...pole }); }
  const t = flat / 2, e = 0.008; for (let i = 0; i < 2; i++) { const a = turn + i * 1.5708, g = new Frame(x, z, Math.cos(a), Math.sin(a)), [p, q] = [wide[0] / 2, wide[1] / 2], Y = y + high, H = Y + tall, bar = (pts) => { for (const s of [1, -1]) m.flat(g, pts.map(([c, h]) => [c, s * e, h]), [0, s, 0], { ...paint, whole: true }); if (fine) pts.forEach(([c, h], j) => { const [b, l] = pts[(j + 1) % 4], n = [l - h, 0, c - b]; m.flat(g, [[c, -e, h], [b, -e, l], [b, e, l], [c, e, h]], n, paint); }); };
    bar([[-p, Y], [p, Y], [p - t * 0.6, Y + flat], [-p + t * 0.6, Y + flat]]); bar([[-q - t * 0.5, H - flat], [q + t * 0.5, H - flat], [q, H], [-q, H]]); for (const s of [1, -1]) bar(s > 0 ? [[p - flat, Y], [p, Y], [q, H], [q - flat, H]] : [[-p, Y], [-p + flat, Y], [-q + flat, H], [-q, H]]); }
  if (m.level < 1) return; const h = y + high + tall; m.mesh.bar([x, y + high - 0.1, z], [x, h + 0.05, z], r * 1.15, { ...paint, whole: true }, fine ? 12 : 4); m.mesh.lathe({ x, z, sides: fine ? 14 : 6, rings: [[0.09, h + 0.1], [0.09, h + 0.16], [0.07, h + 0.17], [0.075, h + 0.33], [0.04, h + 0.38], [0.002, h + 0.385]], looks: [paint, paint, gloss(0xc9d2c8), gloss(0xc9d2c8), gloss(0xc9d2c8)], ...paint });
}

// The frame `f` of a wall that leans back: its o grows by `k` for every metre below the height y. ends: [u, u] where the face meets another that leans as well, so that it grows wider there as it goes down; null where it meets none.
export const leaning = (f, y, k, [a, b] = [null, null]) => Object.assign(Object.create(Object.getPrototypeOf(f)), f, { at(u, o, h) { const d = Math.max(0, y - h) * k, s = a !== null && u <= a + 0.01 ? -d : b !== null && u >= b - 0.01 ? d : 0; return [f.x + f.t[0] * (u + s) + f.n[0] * (o + d), h, f.z + f.t[1] * (u + s) + f.n[1] * (o + d)]; } });

const CAST_YELLOW = gloss(0xd9a31c, 'cream', 90), OLD_RUST = of('concrete', 0x6a3f2a), BLACK_TYRE = of('render', 0x17181a), OLD_CHAIN = of('concrete', 0x3f3026);
// A cast bollard on a broad flange with bolts, its barrel spreading to a flat round head (New Grimsby Quay, P910, P162). y: the deck; wide: of its flange; worn: how much rust shows through the paint at its edges.
export function mushroomBollard(m, f, u, o, y, { high = 0.48, wide = 0.6, look = CAST_YELLOW, worn = OLD_RUST } = {}) {
  const [x, , z] = f.at(u, o, 0), n = m.level > 2 ? 28 : m.level > 1 ? 12 : 6, R = wide / 2, r = R * 0.5; if (m.level < 1) { m.mesh.bar([x, y, z], [x, y + high, z], r * 1.2, look, 5); return; }
  m.mesh.lathe({ x, z, sides: n, rings: [[R * 0.98, y - 0.02], [R, y + 0.015], [R, y + 0.045], [R * 0.96, y + 0.06], [r * 1.35, y + 0.085], [r * 1.12, y + 0.13], [r, y + 0.2], [r * 0.96, y + high * 0.55], [r * 1.02, y + high * 0.7], [r * 1.2, y + high * 0.8], [r * 1.42, y + high * 0.86], [r * 1.48, y + high * 0.9], [r * 1.46, y + high * 0.95], [r * 1.34, y + high], [r * 0.6, y + high + 0.004], [0.005, y + high]], looks: [worn, look, look, look, look, look, look, look, look, look, look, worn, look, look, look], ...look });
  if (m.level > 2) for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.3; m.mesh.bar([x + R * 0.82 * Math.cos(a), y + 0.05, z + R * 0.82 * Math.sin(a)], [x + R * 0.82 * Math.cos(a), y + 0.095, z + R * 0.82 * Math.sin(a)], 0.024, worn, 6); }
}

// A stout iron post to make fast to, two short horns standing out of it at different heights and worn to the rust, on a plate (New Grimsby Quay, P157). turn: which way the horns point, in radians from more u.
export function hornedPost(m, f, u, o, y, { high = 0.5, r = 0.13, turn = 1.57, look = CAST_YELLOW, worn = OLD_RUST } = {}) {
  const [x, , z] = f.at(u, o, 0), n = m.level > 2 ? 20 : 7, d = [f.t[0] * Math.cos(turn) + f.n[0] * Math.sin(turn), f.t[1] * Math.cos(turn) + f.n[1] * Math.sin(turn)]; if (m.level > 1) m.mesh.lathe({ x, z, sides: n, rings: [[0.24, y - 0.02], [0.24, y + 0.03], [0.14, y + 0.035]], ...worn });
  m.mesh.lathe({ x, z, sides: n, rings: [[r * 1.04, y], [r, y + 0.05], [r, y + high - 0.03], [r * 0.93, y + high], [r * 0.72, y + high - 0.005], [0.005, y + high - 0.03]], ...look }); if (m.level < 1) return;
  for (const [s, h] of [[1, high * 0.5], [-1, high * 0.56]]) { const P = (q, e) => [x + d[0] * s * q, y + h + e, z + d[1] * s * q]; m.mesh.bar(P(r * 0.5, 0), P(r + 0.09, 0.01), 0.05, look, m.level > 2 ? 12 : 5); if (m.level > 1) m.mesh.bar(P(r + 0.085, 0.01), P(r + 0.15, 0.025), 0.058, worn, m.level > 2 ? 12 : 5); }
}

// Old tyres hung one under another down a quay's face on a chain, for boats to lie against (New Grimsby Quay, P284, P910). y: the quay's edge; from: how far under it the first hangs; n: how many; r: of a tyre, w: how wide. The frame may lean (`leaning`).
export function tyreString(m, f, u, o, y, { from = 0.25, n = 4, r = 0.33, w = 0.19, gap = 0.04, seed = 1 } = {}) {
  if (m.level < 1) { m.box(f, u - r * 0.8, u + r * 0.8, o, o + w, y - from - n * (2 * r + gap), y - from, BLACK_TYRE); return; } const near = m.level > 2, at = (i) => u + 0.1 * (chance(seed + i * 3.1) - 0.5);
  for (let i = 0; i < n; i++) tyre(m, f, at(i), o + w / 2 + 0.03, y - from - (i + 1) * 2 * r - i * gap, r * (0.94 + 0.1 * chance(seed + i)), w, BLACK_TYRE);
  if (m.level < 2) return; const link = (a, b, k) => { if (!near) { m.mesh.bar(f.at(...a), f.at(...b), 0.018, OLD_CHAIN, 3); return; } const c = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.075)); for (let j = 0; j < c; j++) { const P = (t) => a.map((v, e) => v + (b[e] - v) * t), s = (j + k) % 2 ? 0.016 : 0; for (const q of [-1, 1]) { const p = P(j / c), v = P((j + 1) / c); m.mesh.bar(f.at(p[0] + q * (0.016 - s), p[1] + q * s, p[2]), f.at(v[0] + q * (0.016 - s), v[1] + q * s, v[2]), 0.009, OLD_CHAIN, 4); } } };
  link([at(0), o - 0.25, y + 0.02], [at(0), o + 0.03, y + 0.01], 0); link([at(0), o + 0.03, y + 0.01], [at(0), o + w / 2 + 0.03, y - from - 0.03], 1); for (let i = 1; i < n; i++) link([at(i - 1), o + w / 2 + 0.03, y - from - i * 2 * r - (i - 1) * gap + 0.05], [at(i), o + w / 2 + 0.03, y - from - i * (2 * r + gap) - 0.05], i);
}

// A mooring ring lying on a deck: a plate on four bolts with an eye, a ring of stout bar through it, a patch of yellow paint under it (New Grimsby Quay, P162). turn: which way the ring lies, in radians from more u.
export function ringPlate(m, f, u, o, y, { turn = 0, long = 0.36, wide = 0.25, r = 0.12, look = gloss(0x7f8a90, 'grey'), paint = YELLOW } = {}) {
  if (m.level < 1) return; const near = m.level > 2, c = Math.cos(turn), s = Math.sin(turn), g = new Frame(...[0, 2].map((i) => f.at(u, o, 0)[i]), f.t[0] * c + f.n[0] * s, f.t[1] * c + f.n[1] * s), P = (a, b, h) => g.at(a, b, y + h);
  if (paint) m.flat(g, [[-long * 0.66, -wide * 0.7], [long * 0.5, -wide * 0.95], [long * 0.72, wide * 0.5], [long * 0.1, wide * 0.92], [-long * 0.74, wide * 0.75]].map(([a, b]) => [a, b, y + 0.004]), [0, 0, 1], { ...paint, whole: true });
  m.box(g, -long / 2, long / 2, -wide / 2, wide / 2, y, y + 0.024, look, { back: true }); if (m.level < 2) return; const k = near ? 16 : 7, e = near ? 7 : 4;
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.mesh.bar(P(a * (long / 2 - 0.045), b * (wide / 2 - 0.045), 0.02), P(a * (long / 2 - 0.045), b * (wide / 2 - 0.045), 0.06), 0.02, look, near ? 6 : 4);
  const eye = (i) => { const a = (i / 8) * 3.1416; return P(0, 0.05 * Math.cos(a), 0.02 + 0.075 * Math.sin(a)); }; for (let i = 0; i < 8; i++) m.mesh.bar(eye(i), eye(i + 1), 0.013, look, e);
  const ring = (i) => { const a = (i / k) * 6.2832, q = r + r * Math.cos(a) - 0.02; return P(q, r * Math.sin(a), 0.072 - 0.19 * q); }; for (let i = 0; i < k; i++) m.mesh.bar(ring(i), ring(i + 1), 0.016, look, e);
}

// A warning plate on a quay's end, slanting red bars on yellow between two white lines (New Grimsby Quay, P157): from u0 to u1, y0 to y1 on the face at o.
export function hazardPlate(m, f, { u0, u1, y0, y1, o = 0, bars = 6 }) {
  if (m.level < 1) return; const Y = gloss(0xe0ab22, 'cream'), R = gloss(0xb02024, 'red'), W = gloss(0xe9e7df), h = y1 - y0, l = u1 - u0, d = o + 0.022; m.box(f, u0, u1, o, d, y0, y1, Y, { under: true }); if (m.level < 2) return;
  const q = (pts, e, look) => m.flat(f, pts.map(([u, y]) => [Math.max(u0 + 0.01, Math.min(u1 - 0.01, u)), d + e, y]), [0, 1, 0], { ...look, whole: true }); for (let i = 0; i < bars; i++) { const a = u0 + (l * (i + 0.15)) / bars, w = (l / bars) * 0.55, s = h * 0.45; q([[a, y0 + 0.012], [a + w, y0 + 0.012], [a + w + s, y1 - 0.012], [a + s, y1 - 0.012]], 0.002, R); } for (const t of [0.3, 0.66]) q([[u0 + 0.02, y0 + h * t], [u1 - 0.02, y0 + h * t], [u1 - 0.02, y0 + h * (t + 0.13)], [u0 + 0.02, y0 + h * (t + 0.13)]], 0.004, W);
}

// Where an edge of old concrete has broken away: a dark rough hollow in the deck and the face below it, drawn on both. u: its middle; long: along the edge; deep: in from it; down: on the face.
export function brokenEdge(m, f, u, o, y, { long = 0.5, deep = 0.18, down = 0.14, look = of('concrete', 0x6c6557), seed = 1 } = {}) {
  if (m.level < 3) return; const n = 9, r = (i) => 0.6 + 0.55 * chance(seed + i * 5.3), at = (i, d) => { const t = i / (n - 1); return [u + long * (t - 0.5), d * Math.sin(t * Math.PI) ** 0.7 * r(i)]; }, l = { ...look, whole: true };
  m.flat(f, [[u - long / 2, o + 0.012, y + 0.005], [u + long / 2, o + 0.012, y + 0.005], ...Array.from({ length: n - 2 }, (_, i) => { const [a, d] = at(n - 2 - i, deep); return [a, o - d, y + 0.005]; })], [0, 0, 1], l);
  m.flat(f, [[u - long / 2, o + 0.016, y + 0.005], ...Array.from({ length: n - 2 }, (_, i) => { const [a, d] = at(i + 1, down); return [a, o + 0.016, y - d]; }), [u + long / 2, o + 0.016, y + 0.005]], [0, 1, 0], { ...l, color: look.color.map((v) => v * 0.7) });
}

// A crooked crack across a deck along [u, o] places; top: (u, o) => its height. Only close to.
export function deckCrack(m, f, line, top, { w = 0.014, look = of('concrete', 0x4a463d), seed = 1 } = {}) {
  if (m.level < 3) return; const pts = []; for (let i = 1; i < line.length; i++) { const [a, p] = line[i - 1], [b, q] = line[i], n = Math.max(1, Math.round(Math.hypot(b - a, q - p) / 0.22)); for (let k = i > 1 ? 1 : 0; k <= n; k++) pts.push([a + ((b - a) * k) / n + 0.05 * (chance(seed + i * 9 + k * 2.3) - 0.5), p + ((q - p) * k) / n + 0.07 * (chance(seed + i * 7 + k * 4.1) - 0.5)]); }
  for (let i = 1; i < pts.length; i++) { const [a, p] = pts[i - 1], [b, q] = pts[i], l = Math.hypot(b - a, q - p) || 1, k = (w / 2) * (0.5 + chance(seed + i)), x = (-(q - p) / l) * k, y = ((b - a) / l) * k; m.flat(f, [[a - x, p - y], [b - x, q - y], [b + x, q + y], [a + x, p + y]].map(([u, o]) => [u, o, top(u, o) + 0.004]), [0, 0, 1], { ...look, whole: true }); }
}

// A stout black tube of rubber or plastic bolted along a quay's side as a fender, hollow at its ends (Anneka's Quay, P151): from [u, y] to [u, y], its middle; o: the side's face; r: its radius; every: how far apart the bolts are.
export function tubeFender(m, f, [a, p], [b, q], o, { r = 0.15, every = 0.42, look = gloss(0x24262a, 'black', 120), bolt = of('concrete', 0x0c0d0e), seed = 1 } = {}) {
  const at = (u, d = 0, up = 0) => f.at(u, o + r + d, p + ((q - p) * (u - a)) / (b - a) + up), near = m.level > 2; m.mesh.bar(at(a), at(b), r, { ...look, whole: true }, near ? 20 : m.level > 1 ? 8 : 4);
  if (m.level < 2) return; for (const [u, s] of [[a, -1], [b, 1]]) m.mesh.bar(at(u), at(u + s * 0.006), r * 0.74, bolt, near ? 18 : 8);
  if (near) for (let u = a + every * (0.5 + 0.2 * Math.sin(seed)); u < b - 0.1; u += every) m.mesh.bar(at(u, r * 0.97), at(u, r * 1.03), 0.02, bolt, 8);
}

// The east mark of a quay's end: a grey pole with two open black triangles on it, foot to foot, each made of flat bars and crossed by a second, and a white lamp on top (Church Quay on Bryher, P144, P274). y: the deck; foot: how high the lower point is over it; wide: of each triangle; tall: of each; gap: between the two.
export function eastMark(m, f, u, o, y, { foot = 2.44, wide = 0.84, tall = 0.68, gap = 0.24, r = 0.03, turn = 0.6, pole = gloss(0xa3a8a8, 'grey', 150), paint = gloss(0x1b1d1f, 'black', 90) } = {}) {
  const near = m.level > 1, [x, , z] = f.at(u, o, 0), top = y + foot + 2 * tall + gap, R = near ? r : 0.06; m.mesh.bar([x, y - 0.1, z], [x, top + 0.06, z], R, pole, m.level > 2 ? 10 : 4); if (near) m.mesh.lathe({ x, z, sides: 10, rings: [[0.13, y], [0.13, y + 0.018], [0.05, y + 0.024], [0.045, y + 0.12]], ...pole });
  m.mesh.lathe({ x, z, sides: m.level > 2 ? 12 : 5, rings: [[0.055, top + 0.03], [0.065, top + 0.05], [0.07, top + 0.17], [0.045, top + 0.22], [0.002, top + 0.235]], ...gloss(0xe9ebe6) });
  for (const a of [turn, turn + Math.PI / 2]) { const c = Math.cos(a) * wide * 0.5, s = Math.sin(a) * wide * 0.5, P = (k, h) => [x + c * k, h, z + s * k], b = near ? 0.028 : 0.05, n = m.level > 2 ? 6 : 3; for (const [tip, base] of [[y + foot, y + foot + tall], [top, top - tall]]) for (const [p, q] of [[P(0, tip), P(1, base)], [P(0, tip), P(-1, base)], [P(-1, base), P(1, base)]]) m.mesh.bar(p, q, b, paint, n); }
}

// A light chain hanging across a gap between two posts, from [u, o, y] to [u, o, y] (Church Quay on Bryher, P633). sag: how far its middle hangs under the line between them.
export function sagChain(m, f, a, b, { sag = 0.15, look = gloss(0x8f9596, 'grey'), r = 0.006 } = {}) {
  if (m.level < 2) return; const near = m.level > 2, n = near ? Math.max(6, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.045)) : 6, P = (t) => f.at(...a.map((v, i) => v + (b[i] - v) * t - (i === 2 ? 4 * sag * t * (1 - t) : 0))); for (let i = 0; i < n; i++) { const [p, q] = [P(i / n), P((i + 1) / n)], w = near ? 0.011 * (i % 2) : 0, v = near ? 0.011 * ((i + 1) % 2) : 0; for (const s of near ? [1, -1] : [0]) m.mesh.bar([p[0] + w * s * f.n[0], p[1] + v * s, p[2] + w * s * f.n[1]], [q[0] + w * s * f.n[0], q[1] + v * s, q[2] + w * s * f.n[1]], r, look, near ? 5 : 3); }
}

// A narrow slot in a wall's face where water comes out from under the deck, black with weed from its pointed head down (Church Quay on Bryher, P139). u: its middle; y0, y1: foot and head.
export function weepSlot(m, f, u, o, { y0, y1, wide = 0.17 }) {
  if (m.level < 2) return; const e = o + 0.012, h = wide / 2, edge = (y, i) => h * (1 + 0.5 * Math.min(1, (y1 - y) * 0.16) + 0.16 * Math.sin(y * 7 + i * 2.1)), ys = Array.from({ length: 9 }, (_, i) => y1 - 0.2 - ((y1 - 0.2 - y0) * i) / 8), look = { ...of('concrete', 0x17180f), whole: true };
  m.flat(f, [[u - edge(ys[0], 0), e, ys[0]], [u + edge(ys[0], 1), e, ys[0]], [u + 0.01, e, y1]], [0, 1, 0], look); for (let i = 1; i < 9; i++) { const [p, q] = [ys[i - 1], ys[i]]; m.flat(f, [[u - edge(q, 0), e, q], [u + edge(q, 1), e, q], [u + edge(p, 1), e, p], [u - edge(p, 0), e, p]], [0, 1, 0], look); }
}

// An iron to make a boat fast to: a plate bolted down near the brink with a thick bar lying across it on two lugs (Old Grimsby Quay, P1356). u, o: its middle; y: the deck; turn: of the bar, in radians from the wall's line.
export function barCleat(m, f, u, o, y, { long = 0.5, wide = 0.24, r = 0.028, turn = 0, look = OLD_RUST } = {}) {
  if (m.level < 2) return; const [x, , z] = f.at(u, o, 0), c = Math.cos(turn), s = Math.sin(turn), g = new Frame(x, z, f.t[0] * c + f.n[0] * s, f.t[1] * c + f.n[1] * s), n = m.level > 2 ? 10 : 4, l = { ...look, whole: true }, box = (a, b, p, q, lo, hi) => m.box(g, a, b, p, q, lo, hi, l, { back: true });
  box(-long / 2, long / 2, -wide / 2, wide / 2, y - 0.01, y + 0.018); for (const d of [-1, 1]) box(d * long * 0.25 - 0.014, d * long * 0.25 + 0.014, -0.045, 0.045, y + 0.018, y + 0.085); m.mesh.bar(g.at(-long * 0.36, 0, y + 0.085), g.at(long * 0.36, 0, y + 0.085), r, l, n);
  if (m.level > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) { m.mesh.bar(g.at(a * long * 0.43, b * wide * 0.34, y + 0.018), g.at(a * long * 0.43, b * wide * 0.34, y + 0.04), 0.021, l, 6); m.mesh.bar(g.at(a * long * 0.43, b * wide * 0.34, y + 0.04), g.at(a * long * 0.43, b * wide * 0.34, y + 0.058), 0.011, l, 6); }
}

// A low way of great slabs cast one after another on the rocks, each a little out of step with the next, its edges broken and worn round (Ruin Beach, P1318). line: [x, z, height, how far down its sides go] in the world, which it goes round in a smooth curve;
// wide: s => half its width, s metres along; slabs: [least, most] of their length; level: s => 0 to 1, how far a slab lies level there, so that the way goes down in steps, and is not aslant; tones; patchy: what is stained. Returns the way: at(s) gives [x, z, height, down, along x, along z], and its length.
export function slabWay(m, line, { wide = () => 0.7, slabs = [1.6, 3.4], level = () => 0, tones = [0xb3a184, 0xab9a80, 0xbba88a, 0xa39379], stain = {}, seed = 1 }) {
  const bend = (a, b, c, d, t) => a.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)), P = [[...line[0], 0]], R = (n) => chance(seed * 3.1 + n * 1.37);
  for (let i = 1; i < line.length; i++) for (let j = 1; j <= 8; j++) { const p = bend(line[Math.max(0, i - 2)], line[i - 1], line[i], line[Math.min(line.length - 1, i + 1)], j / 8), q = P.at(-1); P.push([...p, q[4] + Math.hypot(p[0] - q[0], p[1] - q[1])]); }
  const long = P.at(-1)[4], at = (s) => { let i = P.findIndex((p) => p[4] >= s); if (i < 1) i = i < 0 ? P.length - 1 : 1; const a = P[i - 1], b = P[i], L = b[4] - a[4] || 1, t = (s - a[4]) / L; return [...[0, 1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t), (b[0] - a[0]) / L, (b[1] - a[1]) / L]; }, near = m.level > 2, cell = near ? 0.28 : m.level > 1 ? 0.8 : 99, k = m.level < 1 ? 5 : 1;
  for (let s = 0, n = 0; s < long - 0.05; n++) {
    let e = s + k * (slabs[0] + (slabs[1] - slabs[0]) * R(n)); if (long - e < slabs[0] * 0.6) e = long; const mid = at((s + e) / 2)[2], drop = 0.03 * (R(n + 0.3) - 0.5), skew = near ? 0.16 * (R(n + 0.6) - 0.5) : 0, M = Math.max(1, Math.round((e - s) / cell)), look = { ...of('concrete', tones[Math.floor(R(n + 0.8) * tones.length)]), door: GRIT }, skin = { ...look, whole: true, color: m.level > 1 ? castStain(look, { ...stain, seed: seed + n }) : look.color }, side = shade(look, 0.8), under = { ...side, whole: true, color: m.level > 1 ? castStain(side, { ...stain, seed: seed + n + 0.5 }) : side.color };
    const W = near ? 5 : m.level > 1 ? 2 : 1, rough = (i, j, g) => (near ? 2 * (R(n * 13.7 + i * 1.9 + j * 5.3 + g) - 0.5) : 0), ring = (i) => { const o = s + ((e - s) * i) / M, p = at(o), h = p[2] + (mid - p[2]) * level((s + e) / 2) + drop, w = wide(o), low = p[2] - p[3], end = near && (i === 0 || i === M) ? 0.05 : 0, out = [];
      const put = (v, y, q = 0) => { const u = q + skew * (v / w) * (i === 0 || i === M ? 1 : 0) + (i === 0 ? 0.008 : i === M ? -0.008 : 0); out.push([p[0] - p[5] * v + p[4] * u, y, p[1] + p[4] * v + p[5] * u]); }, edge = (g) => w * (1 - end) + 0.028 * rough(i, g, 1) + 0.03 * rough(Math.floor(i / 3), g, 2);
      const a = edge(0), b = edge(9); put(-a - 0.05, low); if (near) put(-a - 0.01, h - 0.16 + 0.03 * rough(i, 0, 3)); put(-a, h - (near ? 0.05 : 0) - end * 0.5); for (let j = near ? 0 : 1; j <= (near ? W : W - 1); j++) { const t = near ? j / W : j / W; put(-a + 0.06 * (near ? 1 : 0) + (a + b - (near ? 0.12 : 0)) * t, h + 0.014 * rough(i, j, 4) - end * 0.25); } put(b, h - (near ? 0.05 : 0) - end * 0.5); if (near) put(b + 0.01, h - 0.16 + 0.03 * rough(i, 9, 3)); put(b + 0.05, low); return out; };
    let was = ring(0); const first = was, skirt = near ? 2 : 1; for (let i = 1; i <= M; i++) { const now = ring(i); for (let j = 1; j < now.length; j++) m.mesh.poly([was[j - 1], was[j], now[j], now[j - 1]], j <= skirt || j >= now.length - skirt ? under : skin); was = now; }
    for (const [face, back] of [[first, false], [was, true]]) { const c = face.slice(1, -1), foot = (p) => [p[0], s === 0 || e === long ? face[0][1] : p[1] - 0.45, p[2]]; for (let j = 1; j < c.length; j++) { const q = [foot(c[j - 1]), foot(c[j]), c[j], c[j - 1]]; m.mesh.poly(back ? q.reverse() : q, under); } } s = e;
  }
  return { at, long };
}

// A ladder of tube down a quay's face, its two sides carried up over the edge and bent back down to the deck for a hold (St Mary's Quay, P199, P928). u: its middle; top, low: heights of the deck and of its foot; over: how far the loops stand over the deck; back: how far in from the edge they come down.
export function loopLadder(m, f, u, o, top, { low = -2.6, wide = 0.42, over = 1.05, back = 0.62, r = 0.024, look = gloss(0x7c8284, 'grey') } = {}) {
  if (m.level < 1) return; const near = m.level > 2, n = near ? 8 : 4, R = m.level > 1 ? r : 0.05, c = 0.2, k = near ? 5 : 2;
  for (const s of [-1, 1]) { const x = u + (s * wide) / 2, P = [[x, o, low]], turn = (oo, a0) => { for (let i = 0; i <= k; i++) { const a = a0 + (i / k) * (Math.PI / 2); P.push([x, oo + c * Math.cos(a), top + over - c + c * Math.sin(a)]); } }; turn(o - c, 0); turn(-back + c, Math.PI / 2); P.push([x, -back, top - 0.05]); for (let i = 1; i < P.length; i++) m.mesh.bar(f.at(...P[i - 1]), f.at(...P[i]), R, look, n); }
  if (m.level < 2) return; for (let y = low + 0.15; y < top + 0.02; y += near ? 0.28 : 0.56) m.mesh.bar(f.at(u - wide / 2, o, y), f.at(u + wide / 2, o, y), r * 0.7, look, near ? 7 : 3); m.mesh.bar(f.at(u - wide / 2, -back, top + 0.42), f.at(u + wide / 2, -back, top + 0.42), r * 0.8, look, n);
  for (let y = top - 0.35; y > low; y -= 1.3) for (const s of [-1, 1]) m.mesh.bar(f.at(u + (s * wide) / 2, o, y), f.at(u + (s * wide) / 2, 0, y), r * 0.8, look, near ? 6 : 3);
}

// A squared timber stood up against a quay's face for boats to lie on, its head worn round, grey above and weeded below the tide (St Mary's Quay, P928, P199). u: its middle; foot, top: heights; wide along the quay, deep out from o; lean: how far its foot stands out of the upright.
export function quayTimber(m, f, u, o, { foot = -5.5, top, wide = 0.32, deep = 0.3, look = of('boards', 0x8a7357), weed = [0.2, 1.7], lean = 0, seed = 1 } = {}) {
  const a = u - wide / 2, b = u + wide / 2, c = m.level > 2 ? 0.05 : 0, e = (y) => o + deep + (top - y) * lean, dry = look.color, wet = [0.16, 0.14, 0.1], t = (v) => Math.min(1, Math.max(0, v)), skin = (k) => ({ ...look, whole: true, uv: (p) => [p[1], p[0] * f.t[0] + p[2] * f.t[1] + seed], color: ([x, y, z]) => { const s = t((y - weed[0] + 0.3 * Math.sin(x * 3.1 + z * 2.3 + seed)) / (weed[1] - weed[0])), p = (0.82 + 0.3 * chance(seed + Math.round(y * 2))) * k; return dry.map((v, i) => p * (v * s + v * wet[i] * (1 - s))); } });
  const ys = m.level > 1 ? [foot, -2.6, -1, weed[0], (weed[0] + weed[1]) / 2, weed[1], top - c].filter((y, i, l) => y >= foot && (!i || y > l[i - 1])) : [foot, weed[0], weed[1], top];
  for (let i = 1; i < ys.length; i++) { const [p, q] = [ys[i - 1], ys[i]]; m.flat(f, [[a, e(p), p], [b, e(p), p], [b, e(q), q], [a, e(q), q]], [0, 1, 0], skin(1)); for (const [s, x] of [[-1, a], [1, b]]) m.flat(f, [[x, o, p], [x, e(p), p], [x, e(q), q], [x, o, q]], [s, 0, 0], skin(0.8)); }
  const E = e(top), y = top; m.flat(f, [[a + c, o, y], [b - c, o, y], [b - c, E - c, y], [a + c, E - c, y]], [0, 0, 1], skin(1.1)); if (c) { m.flat(f, [[a, E, y - c], [b, E, y - c], [b - c, E - c, y], [a + c, E - c, y]], [0, 1, 1], skin(1)); for (const [s, x] of [[-1, a], [1, b]]) m.flat(f, [[x, o, y - c], [x, E, y - c], [x - s * c, E - c, y], [x - s * c, o, y]], [s, 0, 1], skin(0.9)); }
  m.flat(f, [[a, o, foot], [b, o, foot], [b, o, top], [a, o, top]], [0, -1, 0], skin(0.7)); // its back, where it stands over the edge
}

// A black fender pile on a quay's face, its head cut at a slant towards the quay, its bolts worn bright (the head of St Mary's Quay, P209, blog of 2014). u: its middle; top: of its back; wide, deep.
export function slantFender(m, f, u, o, { foot = -5.5, top, wide = 0.36, deep = 0.3, slant = 0.28, look = of('render', 0x211f1e), seed = 1 } = {}) {
  const a = u - wide / 2, b = u + wide / 2, e = o + deep, y = top - slant; m.flat(f, [[a, e, foot], [b, e, foot], [b, e, y], [a, e, y]], [0, 1, 0], look); m.flat(f, [[a, e, y], [b, e, y], [b, o, top], [a, o, top]], [0, 0.7, 1], shade(look, 1.5)); for (const [s, x] of [[-1, a], [1, b]]) m.flat(f, [[x, o, foot], [x, e, foot], [x, e, y], [x, o, top]], [s, 0, 0], shade(look, 0.8));
  if (m.level > 2) for (let h = y - 0.5, i = 0; h > -1.5; h -= 1.15, i++) for (const s of [-0.08, 0.08]) { const p = gloss(0x9a9c98, 'grey'), x = u + s, v = h + 0.05 * (chance(seed + i) - 0.5); m.mesh.bar(f.at(x, e - 0.01, v), f.at(x, e + 0.014, v), 0.022, p, 7); }
}

// A tide board: black, marked off in tenths of a metre in yellow, the upper half of each metre yellow with its number at the head (the head of St Mary's Quay, 2026). u: its middle; from, to: its foot and its head; datum: the height of the 0 it counts from; the numbers are signs called 'tide 0' to 'tide 7'.
export function tideBoard(m, f, u, o, { from, to, datum = -2.91, wide = 0.22, black = of('render', 0x1c1b1a), yellow = of('render', 0xe0a020) } = {}) {
  m.box(f, u - wide / 2, u + wide / 2, o, o + 0.03, from, to, black, { under: true }); if (m.level < 2) return; const q = (a, b, y0, y1, k, look) => { const lo = Math.max(from, y0), hi = Math.min(to, y1); if (hi - lo > 0.005) m.flat(f, [[a, o + 0.03 + k, lo], [b, o + 0.03 + k, lo], [b, o + 0.03 + k, hi], [a, o + 0.03 + k, hi]], [0, 1, 0], { ...look, whole: true }); };
  for (let n = Math.floor(from - datum); n <= Math.ceil(to - datum); n++) { const y = datum + n, a = u - wide / 2 + 0.01, b = u + wide / 2 - 0.01; q(a, b, y - 0.5, y, 0.003, yellow); for (let i = 0; i < 10; i++) if (i % 2) { const t = y - 0.1 * (i + 1), top = t + 0.1; q(u + 0.02, b, t, top, 0.006, i < 5 ? black : yellow); } if (n >= 0 && n < 8 && y < to && y - 0.16 > from) lettering(m, f, `tide ${n}`, { mid: u - 0.045, o: o + 0.04, y: y - 0.17, high: 0.15, look: black }); }
}
