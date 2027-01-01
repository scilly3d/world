// Quays cast in concrete: walls of blocks between open joints under a beam along the edge, the places for mooring irons cut in it, steps let into a wall, bollards, rings, and the frame on a pole that marks a quay's end.
import { Frame, lin } from '../parts.js';
import { castStain } from './concrete.js';
import { gloss, of } from './basics.js';
import { chance } from '../kit.js';

const GAP = of('concrete', 0x26241f), IRON = gloss(0x24262a, 'black', 150), RUSTY = of('render', 0x6b4a35), YELLOW = of('concrete', 0xd2a636), SEABED = -5.5;
const blendHex = (a, b, t) => (t ? [16, 8, 0].reduce((s, k) => s * 256 + Math.round(((a >> k) & 255) + (((b >> k) & 255) - ((a >> k) & 255)) * t), 0) : a);
const shade = (look, k) => ({ ...look, color: look.color.map((v) => v * k) });

// A piece of wall cut where a line crosses it, so that each part has four corners: [a, b] along, low and high: u => height.
function* pieces(a, b, low, high) {
  const d = (u) => high(u) - low(u), [p, q] = [d(a), d(b)]; if (p <= 0.01 && q <= 0.01) return;
  const c = p < 0 || q < 0 ? a + ((b - a) * p) / (p - q) : null, [s, e] = c === null ? [a, b] : p < 0 ? [c, b] : [a, c]; if (e - s > 0.01) yield [s, e, low(s), low(e), Math.max(low(s), high(s)), Math.max(low(e), high(e))];
}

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
  if (!m.coat) for (const q of bent(u0, u1, base, under, bends)) m.flat(f, [[q[0], o - proud, q[2]], [q[1], o - proud, q[3]], [q[1], o - proud, q[5]], [q[0], o - proud, q[4]]], [0, 1, 0], { ...GAP, whole: true });
  for (let i = 1; i < us.length; i++) {
    const a = us[i - 1] + (i > 1 ? g : 0), b = us[i] - (i < us.length - 1 ? g : 0), mid = (a + b) / 2, head = first(mid), luck = (n) => 1 - vary[0] * 0.55 + vary[0] * chance(seed + i * 7.7 + n * 3.1);
    if (beam) { const cuts = notches.filter((n) => n > a && n < b).flatMap((n) => [n - wide / 2, n + wide / 2]), list = [a, ...cuts, b]; for (let k = 0; k < list.length; k += 2) { const [p, q] = [list[k], list[k + 1]]; if (q - p > 0.02) block(p, q, top(p) - beam, top(q) - beam, top(p), top(q), 1.04 * luck(40)); } }
    if (band) for (const q of bent(a, b, (u) => Math.max(base(u), head + g), under, bends)) block(...q, luck(30));
    for (let y = head, n = 0; y > low; y -= high, n++) for (const q of bent(a, b, (u) => Math.max(base(u), y - high + g), (u) => Math.min(y - g, band ? 99 : under(u), under(u)), bends)) block(...q, luck(n), q[4] - q[2] > high * 0.7);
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
