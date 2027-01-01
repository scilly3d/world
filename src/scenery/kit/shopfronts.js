// Old painted shop fronts: canted bays on turned posts, leaning name boards, cast-iron cresting, tiles under the window, consoles and pilasters, glass lights in the pavement.
import { LAYER } from '../textures.js';
import { block, chance, glazing, moulding, outset, PAINTS } from '../kit.js';
import { Frame } from '../parts.js';
import { gloss, of } from './basics.js';
import { lettering } from './lettering.js';

const SHOPWHITE = gloss(0xe9eae6), LEAF = gloss(0x3f9a68, 'green'), TILE = gloss(0x211d1e, 'black', 60), GROUT = of('concrete', 0x6a635b), OCHRE = gloss(0xc9a253, 'cream', 70), RIM = gloss(0x66694a, 'green', 90), CAST = gloss(0x231f1e, 'black', 150);
const dimmedHex = (hex, k) => [16, 8, 0].reduce((t, b) => t * 256 + Math.min(255, Math.round(((hex >> b) & 255) * k)), 0);
const ring = (f, a, b) => { const A = f.at(...a, 0), B = f.at(...b, 0); return [new Frame(A[0], A[2], B[0] - A[0], B[2] - A[2]), Math.hypot(b[0] - a[0], b[1] - a[1])]; };
// A flat strip along a line of [u, y] places at o, `w` wide, seen from in front, and with `both` from behind too.
const ribbon = (m, f, o, line, w, look, both) => { for (let i = 1; i < line.length; i++) { const [a, p] = line[i - 1], [b, q] = line[i], L = Math.hypot(b - a, q - p) || 1, x = (-(q - p) / L) * (w / 2), y = ((b - a) / L) * (w / 2), c = [[a - x, o, p - y], [b - x, o, q - y], [b + x, o, q + y], [a + x, o, p + y]]; m.flat(f, c, [0, 1, 0], look); if (both) m.flat(f, c, [0, -1, 0], look); } };
const petal = (m, f, o, [u, y], turn, long, wide, look, both = true) => { const c = Math.cos(turn), s = Math.sin(turn), at = (l, w) => [u + c * l - s * w, o, y + s * l + c * w], p = [at(0, 0), at(long * 0.45, -wide / 2), at(long, 0), at(long * 0.45, wide / 2)]; m.flat(f, p, [0, 1, 0], look); if (both) m.flat(f, p, [0, -1, 0], look); };

// A scroll of thin painted wood or iron: from [u, y] it winds inward to nothing; r: how wide it begins; way: 1 or -1, which way round; turns: how often.
export function scroll(m, f, o, [u, y], r, way, look, { w = 0.014, turns = 1.4, both = false, from = -Math.PI / 2 } = {}) {
  if (m.level < 3) return; const n = Math.round(turns * 11); ribbon(m, f, o, Array.from({ length: n + 1 }, (_, i) => { const t = from + way * 2 * Math.PI * turns * (i / n), k = r * (1 - 0.82 * (i / n)); return [u + k * Math.cos(t), y + k * Math.sin(t)]; }), w, look, both);
}

// A pierced bracket in the corner between a post and a head, its edge a quarter of a curve, green leaves in it (P311): the corner at [u, y], `way` along u away from the post, wide and high its two sides.
export function spandrel(m, f, [u, y], way, [wide, high], { o = 0, look = SHOPWHITE, leaf = LEAF, thick = 0.02 } = {}) {
  if (m.level < 2) return; const n = m.level > 2 ? 8 : 3, at = (i) => { const t = (Math.PI / 2) * (i / n); return [u + way * wide * (1 - Math.cos(t)), y - high * (1 - Math.sin(t))]; }; // from the post's side, up and round to the head
  const line = Array.from({ length: n + 1 }, (_, i) => at(i)); ribbon(m, f, o + thick / 2, line, 0.026, look, true); if (m.level < 3) return;
  for (let i = 1; i <= n; i++) { const [a, p] = line[i - 1], [b, q] = line[i]; m.flat(f, [[a, o - thick / 2, p], [b, o - thick / 2, q], [b, o + thick / 2, q], [a, o + thick / 2, p]], [way, 0, -1], look); }
  const c = [u + way * wide * 0.08, y - high * 0.06]; for (const [t, l] of [[-0.25, 0.62], [-0.8, 0.36], [-1.35, 0.62]]) petal(m, f, o + 0.002, c, way > 0 ? t : Math.PI - t, l * (Math.abs(t) > 1 ? high : t > -0.5 ? wide : Math.min(wide, high)), 0.034, leaf);
}

// A slim turned post of a shop window: a square foot, a ball, a long shaft, a ring and a cap (P311), from y0 to y1.
export function turnedPost(m, f, u, o, y0, y1, look = SHOPWHITE, r = 0.024) {
  const [x, , z] = f.at(u, o, 0), H = y1 - y0; if (m.level < 3) { m.box(f, u - r, u + r, o - r, o + r, y0, y1, look); return; }
  m.mesh.lathe({ x, z, sides: 10, rings: [[1.5, 0], [1.5, 0.03], [1.05, 0.05], [1.55, 0.09], [1.0, 0.13], [1.0, H - 0.34], [1.45, H - 0.33], [1.45, H - 0.3], [1.0, H - 0.28], [1.0, H - 0.03], [1.5, H]].map(([k, y]) => [r * k, y0 + y]), ...look });
}

// Glazed tiles on a wall in courses over dark grout: [u0, u1] by [y0, y1], `size` each, foot(u) where the pavement cuts them off. Close to only; one sheet from further off.
export function glazedTiles(m, f, { u0, u1, y0, y1, o = 0, size = [0.115, 0.1], look = TILE, grout = GROUT, skip = null, seed = 1 }) {
  m.flat(f, [[u0, o, y0], [u1, o, y0], [u1, o, y1], [u0, o, y1]], [0, 1, 0], m.level > 2 ? grout : look); if (m.level < 3) return;
  const n = Math.max(1, Math.round((u1 - u0) / size[0])), r = Math.max(1, Math.round((y1 - y0) / size[1])), w = (u1 - u0) / n, h = (y1 - y0) / r, g = 0.003;
  for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const a = u0 + w * i, c = y0 + h * j; if (skip && a + w * 0.5 > skip.u0 && a + w * 0.5 < skip.u1 && c + h * 0.5 > skip.y0 && c + h * 0.5 < skip.y1) continue; const k = 0.88 + 0.24 * chance(seed + i * 3.1 + j * 17.7); m.flat(f, [[a + g, o + 0.003, c + g], [a + w - g, o + 0.003, c + g], [a + w - g, o + 0.003, c + h - g], [a + g, o + 0.003, c + h - g]], [0, 1, 0], { ...look, color: look.color.map((v) => Math.min(255, v * k)) }); }
}

// A shop's canted bay (R. Chirgwin's, P311): plain glass between slim turned posts, pierced spandrels in its corners, a moulded sill, and glazed tiles down to the pavement with a panel of another colour let into the front.
// u0, u1: where it meets the wall; splay, deep: how its ends slant; foot: the pavement; tile, sill, head: heights of the tiles' top, the glass's foot and its top; bar: the painted beam over it; panel: [in from each end, y0, y1] or null.
// goods(g, o, L): what hangs and stands in the front light, drawn by the house in that side's own frame, just before the glass at o; sides: the same for its two slanting ends, k being 1 for the left one and 3 for the right.
export function turnedShopBay(m, f, { u0, u1, splay = 0.25, deep = 0.47, foot, tile, sill, head, bar = 0.1, look = SHOPWHITE, leaf = LEAF, tiles = TILE, panel = [0.11, tile - 0.28, tile - 0.08], accent = OCHRE, goods = null, sides = null }) {
  const P = [[u0, 0], [u0 + splay, deep], [u1 - splay, deep], [u1, 0]], near = m.level > 2, fine = m.level > 1;
  for (let k = 1; k < 4; k++) {
    const [g, L] = ring(f, P[k - 1], P[k]), front = k === 2, low = panel && front ? { u0: panel[0], u1: L - panel[0], y0: panel[1], y1: panel[2] } : null;
    glazedTiles(m, g, { u0: 0, u1: L, y0: foot, y1: tile, o: -0.05, look: tiles, skip: low && { u0: low.u0, u1: low.u1, y0: low.y0, y1: low.y1 }, seed: k * 31 });
    if (fine) m.box(g, -0.01, L + 0.01, -0.05, -0.043, foot, foot + 0.12, tiles);
    if (low && fine) { m.box(g, low.u0 - 0.03, low.u1 + 0.03, -0.05, -0.044, low.y0 - 0.03, low.y1 + 0.03, RIM); glazedTiles(m, g, { ...low, o: -0.043, size: [0.115, 0.1], look: accent, grout: RIM, seed: 7 }); }
    if (fine) glazing(m, g, -0.02, { u0: 0, u1: L, y0: sill, top: [[0, head], [L, head]], look, w: 0.03, bare: true }); else m.window(g, 0, { u0: 0, u1: L, y0: sill, y1: head, style: { split: [], curtains: false }, make: 'casement', paint: look, ajar: false });
    m.box(g, 0, L, -0.06, 0.02, head, head + bar, look, { under: true });
    if (front) { for (const [u, w] of [[0, 1], [L, -1]]) spandrel(m, g, [u, head + 0.01], w, [0.28, 0.24], { look, leaf }); if (goods && near) goods(g, -0.012, L, k); }
    else { spandrel(m, g, k === 1 ? [L, head + 0.01] : [0, head + 0.01], k === 1 ? -1 : 1, [L * 0.8, 0.24], { look, leaf }); if (sides && near) sides(g, -0.012, L, k); }
  }
  for (const i of [1, 2]) turnedPost(m, f, P[i][0], P[i][1] + 0.005, sill - 0.01, head + 0.02, look);
  for (const i of [0, 3]) { const s = i ? -1 : 1; if (fine) m.box(f, P[i][0] - 0.035, P[i][0] + 0.035, -0.03, 0.05, sill, head + bar, look); else if (s) m.box(f, P[i][0] - 0.04, P[i][0] + 0.04, -0.03, 0.03, sill, head, look); }
  if (!fine) { m.box(f, u0 + splay * 0.5, u1 - splay * 0.5, 0, deep + 0.03, tile, sill, look); return; }
  const y = (g) => tile + (sill - tile) * g; moulding(m, f, P, [[-0.05, tile], [0.02, tile], [0.02, y(0.3)], [0.045, y(0.38)], [0.06, y(0.55)], [0.06, y(0.85)], [0.045, sill], [-0.02, sill]], look); m.flat(f, outset(P, -0.02).map(([u, o]) => [u, o, sill]), [0, 0, 1], look);
}

// A shop's name board that leans out at its top, its two ends turned back square to the wall, in a raised painted frame (P311). top, foot: [u0, u1, o, y] of its upper and lower front edge; the lean for `lettering` comes back with the frame's own o at the foot: { lean, o, y }.
export function leaningFascia(m, f, { top: [a, b, o1, y1], foot: [c, d, o0, y0], look = gloss(0xeedca6, 'cream'), rim = gloss(0x35a88c, 'green'), edge = 0.045 }) {
  const k = (o1 - o0) / (y1 - y0), at = (u, y, out = 0) => [u, o0 + k * (y - y0) + out, y], x = (s, y) => (s < 0 ? c + ((a - c) * (y - y0)) / (y1 - y0) : d + ((b - d) * (y - y0)) / (y1 - y0));
  m.flat(f, [at(c, y0), at(d, y0), at(b, y1), at(a, y1)], [0, 1, -k], look);
  for (const s of [-1, 1]) m.flat(f, [[x(s, y0), 0, y0], at(x(s, y0), y0), at(x(s, y1), y1), [x(s, y1), 0, y1]], [s, 0, -0.1], look);
  m.flat(f, [[c, 0, y0], [d, 0, y0], [d, o0, y0], [c, o0, y0]], [0, 0, -1], rim); if (m.level < 2) return { lean: k, o: o0, y: y0 };
  const e = edge, T = 0.014, face = (q) => m.flat(f, q.map(([u, y]) => at(u, y, T)), [0, 1, -k], rim), lip = (p, q, out) => m.flat(f, [at(...p), at(...q), at(...q, T), at(...p, T)], out, rim);
  const X0 = (y) => x(-1, y) + e, X1 = (y) => x(1, y) - e; face([[x(-1, y0), y0], [x(1, y0), y0], [X1(y0 + e), y0 + e], [X0(y0 + e), y0 + e]]); face([[X0(y1 - e), y1 - e], [X1(y1 - e), y1 - e], [x(1, y1), y1], [x(-1, y1), y1]]); face([[x(-1, y0), y0], [X0(y0 + e), y0 + e], [X0(y1 - e), y1 - e], [x(-1, y1), y1]]); face([[X1(y0 + e), y0 + e], [x(1, y0), y0], [x(1, y1), y1], [X1(y1 - e), y1 - e]]);
  lip([X0(y0 + e), y0 + e], [X1(y0 + e), y0 + e], [0, 0, 1]); lip([X0(y1 - e), y1 - e], [X1(y1 - e), y1 - e], [0, 0, -1]);
  for (const s of [-1, 1]) for (const [p, q, h, t] of [[0, 1, 0, e], [0, 1, y1 - y0 - e, y1 - y0], [1 - e / o0, 1, 0, y1 - y0], [0, e / o0, 0, y1 - y0]]) m.flat(f, [[p, h], [q, h], [q, t], [p, t]].map(([v, y]) => [x(s, y0 + y) + s * 0.006, v * (o0 + k * y), y0 + y]), [s, 0, -0.1], rim);
  return { lean: k, o: o0, y: y0 };
}

// The canopy over a shop front: a white bead, a dark band, a white cove and the edge of a shallow lead or iron roof that falls from the wall (P311). y: [foot, bead, band, cove, edge], rising heights; out: how far each stands; u0, u1: along the band; wall: where its roof meets the wall.
export function shopCanopy(m, f, { u0, u1, y, out = [0.6, 0.62, 0.72], wall, look = SHOPWHITE, band = gloss(0x17171a, 'black', 90), edge = of('concrete', 0x6b5147), cover = of('concrete', 0x85888a), over = 0.14 }) {
  const [a, b, c, d, e] = y, box = (g, o, p, q, l) => m.box(f, u0 - g, u1 + g, 0, o, p, q, l, { under: true }), P = [[u0, 0], [u0, out[0]], [u1, out[0]], [u1, 0]]; box(0, out[1], a, b, look); box(0, out[0], b, c, band);
  if (m.level > 1) moulding(m, f, P, [[0, c], [0.012, c], [0.02, c + (d - c) * 0.3], [0.06, c + (d - c) * 0.75], [over * 0.8, d]], look); else box(over * 0.5, out[0] + over * 0.5, c, d, look);
  box(over, out[2] + over * 0.4, d, e, edge); const A = u0 - over, B = u1 + over, O = out[2] + over * 0.4; m.flat(f, [[A, O, e], [B, O, e], [B, 0, wall], [A, 0, wall]], [0, 0.2, 1], cover); for (const [u, s] of [[A, -1], [B, 1]]) m.flat(f, [[u, 0, d], [u, O, e], [u, 0, wall]], [s, 0, 0], cover);
}

// Goods in a shop's window, drawn flat behind its glass as `shownJersey` is, [u, y] their middle and foot (Chirgwin's in 2024, P1123). First a slatted wooden box on its side or its end, stood there to show things on: u0, u1, y0, y1; slats: how many boards; open: dark inside, with only its rim showing.
export function shownCrate(m, f, u0, u1, y0, y1, o, { slats = 3, hex = 0x8a5a36, open = false } = {}) {
  if (m.level < 3) return; const B = (a, b, p, q, d, c) => m.flat(f, [[a, o + d, p], [b, o + d, p], [b, o + d, q], [a, o + d, q]], [0, 1, 0], of('boards', c)), dark = dimmedHex(hex, 0.45), h = (y1 - y0) / slats; B(u0, u1, y0, y1, 0, dark);
  if (open) { B(u0, u1, y1 - 0.025, y1, 0.002, dimmedHex(hex, 1.25)); B(u0, u0 + 0.025, y0, y1, 0.002, hex); B(u1 - 0.025, u1, y0, y1, 0.002, hex); return; } for (let i = 0; i < slats; i++) B(u0, u1, y0 + i * h + 0.006, y0 + (i + 1) * h - 0.006, 0.002, dimmedHex(hex, 0.9 + 0.2 * ((i * 7) % 3) / 2)); for (const u of [u0, u1 - 0.03]) B(u, u + 0.03, y0, y1, 0.003, dimmedHex(hex, 1.08));
}

// A shoe seen from its side, long its length; sole: the colour of its edge; way: 1 with its toe to the right, -1 to the left.
export function shownShoe(m, f, u, y, o, { hex = 0x2a2b30, sole = 0xe6e3dc, long = 0.24, way = 1 } = {}) {
  if (m.level < 3) return; const p = (pts, c, d) => m.flat(f, pts.map(([a, b]) => [u + a * long * way, o + d, y + b * long]), [0, 1, 0], of('render', c)); p([[-0.5, 0.1], [0.1, 0.1], [0.1, 0.24], [-0.12, 0.4], [-0.5, 0.42]], hex, 0.002); p([[0.1, 0.1], [0.5, 0.1], [0.46, 0.19], [0.3, 0.24], [0.1, 0.25]], hex, 0.002); p([[-0.52, 0], [0.52, 0], [0.52, 0.1], [-0.52, 0.1]], sole, 0.003);
}

// A painting of the sea and sky in a shop's window (the Apothecary, P227): bands of colour from its foot up, [colour, where it ends as a share of the height], each edge a little wavy; stand: the top of an easel's post over it and its legs below, that many metres of each.
export function shownSeascape(m, f, u0, u1, y0, y1, o, bands, { stand = null, wavy = 0.02 } = {}) {
  if (m.level < 3) return; const c = (u0 + u1) / 2, w = u1 - u0, h = y1 - y0, wood = of('boards', 0xb08f63), n = 6; if (stand) { m.flat(f, [[c - 0.015, o, y1], [c + 0.015, o, y1], [c + 0.015, o, y1 + stand[0]], [c - 0.015, o, y1 + stand[0]]], [0, 1, 0], wood); for (const s of [-1, 1]) m.flat(f, [[c + s * 0.28 * w - 0.013, o, y0 - stand[1]], [c + s * 0.28 * w + 0.013, o, y0 - stand[1]], [c + s * 0.2 * w + 0.013, o, y0], [c + s * 0.2 * w - 0.013, o, y0]], [0, 1, 0], wood); }
  let from = 0; bands.forEach(([hex, to], k) => { const edge = (t, i, j) => y0 + h * (t <= 0 || t >= 1 ? t : t + wavy * Math.sin(i * 1.9 + j * 2.3)); for (let i = 0; i < n; i++) m.flat(f, [[u0 + (w * i) / n, o + 0.001, edge(from, i, k)], [u0 + (w * (i + 1)) / n, o + 0.001, edge(from, i + 1, k)], [u0 + (w * (i + 1)) / n, o + 0.001, edge(to, i + 1, k + 1)], [u0 + (w * i) / n, o + 0.001, edge(to, i, k + 1)]], [0, 1, 0], of('render', hex)); from = to; });
}

// A mug on a shop window's shelf, a picture on its side (Chirgwin's, P1123): its foot at u, y.
export function shownMug(m, f, u, y, o, { hex = 0xeceae4, mark = 0x4c6f9c, size = 0.09 } = {}) {
  if (m.level < 3) return; const B = (a, b, p, q, d, c) => m.flat(f, [[u + a * size, o + d, y + p * size], [u + b * size, o + d, y + p * size], [u + b * size, o + d, y + q * size], [u + a * size, o + d, y + q * size]], [0, 1, 0], of('render', c)); B(-0.42, 0.42, 0, 1, 0.002, hex); B(0.42, 0.68, 0.72, 0.84, 0.002, hex); B(0.42, 0.68, 0.2, 0.32, 0.002, hex); B(0.58, 0.68, 0.32, 0.72, 0.002, hex); B(-0.22, 0.22, 0.28, 0.66, 0.003, mark);
}
// A tall stemmed glass in a shop window with things standing in it (Chirgwin's, P1123): its middle at u, its foot at y0, the things' tops at y1. wide: how far it opens; bowl: how deep; full: each thing as [lean, colour], lean in shares of its width.
export function shownGlass(m, f, u, y0, y1, o, { wide = 0.3, bowl = 0.3, full = [[-0.34, 0xc8434f], [0.0, 0xd8d09a], [0.34, 0xd66f8c]] } = {}) {
  if (m.level < 3) return; const p = (pts, look, d) => m.flat(f, pts.map(([a, y]) => [u + a, o + d, y]), [0, 1, 0], look), lip = y1 - 0.1, foot = lip - bowl, glass = of('render', 0x9fb0b2);
  full.forEach(([a, c], i) => { const x = a * wide, w = 0.045; p(Array.from({ length: 8 }, (_, j) => [x + w * Math.cos((j / 4) * Math.PI), lip + 0.02 + 0.085 * Math.sin((j / 4) * Math.PI)]), of('render', c), 0.002 + i * 0.0006); p([[x * 0.2 - 0.012, foot + 0.05], [x * 0.2 + 0.012, foot + 0.05], [x + w, lip], [x - w, lip]], of('render', c), 0.002 + i * 0.0006); });
  for (const s of [-1, 1]) p([[s * 0.006 - 0.004, foot], [s * 0.006 + 0.004, foot], [(s * wide) / 2 + 0.004, lip], [(s * wide) / 2 - 0.004, lip]], glass, 0.005); p([[-0.006, y0], [0.006, y0], [0.006, foot], [-0.006, foot]], glass, 0.005); p([[-0.06, y0], [0.06, y0], [0.06, y0 + 0.008], [-0.06, y0 + 0.008]], glass, 0.005);
}

// The pale blind of the Sandpiper shops (P1123, P311), let down behind the glass from y1 to y0 between u0 and u1: the name between "The" and "island style", three birds and the line of the sand. named: false leaves only the small words and the birds, as it was in 2011.
export function sandpiperBlind(m, f, u0, u1, y0, y1, o, { cloth = of('render', 0xb9c1c1), ink = gloss(0x1b1b1e, 'black') } = {}) {
  if (m.level < 3) return; const c = (u0 + u1) / 2, H = y1 - y0, L = u1 - u0, d = o + 0.004, q = (pts) => m.flat(f, pts.map(([u, y]) => [u, d, y]), [0, 1, 0], ink), at = (t) => y0 + H * t; m.flat(f, [[u0, o, y0], [u1, o, y0], [u1, o, y1], [u0, o, y1]], [0, 1, 0], cloth); m.flat(f, [[u0, d, y0], [u1, d, y0], [u1, d, y0 + 0.014], [u0, d, y0 + 0.014]], [0, 1, 0], of('render', 0xd6dbda));
  lettering(m, f, 'sandpiper the', { mid: c, o: d, y: at(0.77), high: H * 0.1, look: ink }); lettering(m, f, 'sandpiper', { mid: c, o: d, y: at(0.52), high: H * 0.19, wide: L * 0.58, look: ink }); lettering(m, f, 'island style', { mid: c + L * 0.05, o: d, y: at(0.35), high: H * 0.07, look: ink });
  const w = (i) => at(0.25) + 0.016 * Math.sin(i * 0.75 + 0.4), a = (i) => c + L * (-0.31 + (0.62 * i) / 14); for (let i = 0; i < 14; i++) q([[a(i), w(i)], [a(i + 1), w(i + 1)], [a(i + 1), w(i + 1) + 0.012], [a(i), w(i) + 0.012]]);
  for (const [s, k] of [[-0.29, 1], [-0.2, 1], [0.28, -1]]) { const b = c + L * s, h = at(0.36), t = (pts) => q(pts.map(([u, y]) => [b + k * u * 0.8, h + y * 0.8])); t([[-0.065, 0.02], [-0.02, -0.003], [0.025, 0.005], [0.035, 0.03], [-0.01, 0.04]]); t([[0.012, 0.02], [0.035, 0.02], [0.05, 0.07], [0.03, 0.075]]); t([[0.04, 0.062], [0.075, 0.053], [0.045, 0.075]]); for (const u of [-0.012, 0.008]) t([[u, -0.05], [u + 0.006, -0.05], [u + 0.006, 0.005], [u, 0.005]]); }
}

// Cast-iron cresting along the edge of a canopy: a fan of leaves over two scrolls, again and again, lower ones between, and a taller head at each end (P311). Close to, every leaf; further off its outline; left out far away.
export function castCresting(m, f, u0, u1, o, y, { high = 0.2, pitch = 0.33, look = CAST, ends = true } = {}) {
  if (m.level < 2) return; const n = Math.max(1, Math.round((u1 - u0) / pitch)), w = (u1 - u0) / n, near = m.level > 2, both = (pts) => { m.flat(f, pts, [0, 1, 0], look); m.flat(f, pts, [0, -1, 0], look); };
  both([[u0, o, y], [u1, o, y], [u1, o, y + 0.018], [u0, o, y + 0.018]]); if (near) both([[u0, o, y + 0.05], [u1, o, y + 0.05], [u1, o, y + 0.06], [u0, o, y + 0.06]]);
  for (let i = 0; i < n; i++) {
    const c = u0 + w * (i + 0.5); if (!near) { both([[c - w * 0.4, o, y + 0.018], [c + w * 0.4, o, y + 0.018], [c, o, y + high]]); continue; }
    for (const [t, l] of [[0, 1], [0.5, 0.86], [-0.5, 0.86], [1.05, 0.62], [-1.05, 0.62]]) petal(m, f, o, [c, y + 0.055], Math.PI / 2 - t, (high - 0.055) * l, 0.05, look); scroll(m, f, o, [c, y + 0.034], 0.026, 1, look, { w: 0.012, turns: 1, both: true }); for (const s of [-1, 1]) { scroll(m, f, o, [c + s * w * 0.25, y + 0.088], 0.045, s, look, { w: 0.016, turns: 1.2, both: true }); petal(m, f, o, [c + s * w * 0.44, y + 0.055], Math.PI / 2, high * 0.5, 0.036, look); for (const t of [0.7, -0.7]) petal(m, f, o, [c + s * w * 0.44, y + 0.075], Math.PI / 2 - t, high * 0.26, 0.026, look); both([[c + s * w * 0.25 - 0.006, o, y], [c + s * w * 0.25 + 0.006, o, y], [c + s * w * 0.25 + 0.006, o, y + 0.055], [c + s * w * 0.25 - 0.006, o, y + 0.055]]); }
  }
  if (ends) for (const u of [u0, u1]) { m.box(f, u - 0.022, u + 0.022, o - 0.022, o + 0.022, y, y + high * 0.6, look, { back: true }); for (const t of [0, 0.5, -0.5]) petal(m, f, o, [u, y + high * 0.5], Math.PI / 2 - t, high * 0.85 * (t ? 0.75 : 1), 0.045, look); }
}

// A console: the scrolled bracket over a shop front's pilaster, a coloured cap with leaves hanging from it on a curling white foot (P311). u0, u1; y0, y1: its foot and top; out: how far its head stands from the wall.
export function shopConsole(m, f, u0, u1, y0, y1, { out = 0.3, look = SHOPWHITE, cap = LEAF } = {}) {
  const H = y1 - y0, cy = y1 - H * 0.42; if (m.level < 3) { m.box(f, u0, u1, 0, out * 0.5, y0, cy, look); m.box(f, u0, u1, 0, out, cy, y1, cap, { under: true }); return; }
  const line = [[0.16, 0], [0.24, 0.05], [0.22, 0.12], [0.2, 0.3], [0.28, 0.42], [0.5, 0.52], [0.66, 0.58]].map(([o, y]) => [o * out, y0 + y * H]);
  for (let i = 1; i < line.length; i++) { const [p, h] = line[i - 1], [q, t] = line[i]; m.flat(f, [[u0, p, h], [u1, p, h], [u1, q, t], [u0, q, t]], [0, t - h, p - q], look); for (const [u, s] of [[u0, -1], [u1, 1]]) m.flat(f, [[u, 0, h], [u, p, h], [u, q, t], [u, 0, t]], [s, 0, 0], look); }
  block(m, f, u0 - 0.008, u1 + 0.008, 0, out, cy, y1, cap, { c: 0.012 }); const n = 4, w = (u1 - u0) / n; for (let i = 0; i < n; i++) petal(m, f, out - 0.004, [u0 + w * (i + 0.5), cy + 0.01], -Math.PI / 2, 0.075, w * 1.05, cap);
  m.box(f, u0 - 0.02, u1 + 0.02, 0, 0.06, y0 - 0.035, y0, look, { under: true });
}

// A flat pilaster at the end of a shop front, three reeds down it and a small round-headed panel at its foot (P311); panel: false runs the reeds down to the foot.
export function reededPilaster(m, f, u0, u1, y0, y1, { out = 0.06, look = SHOPWHITE, panel = true, split = panel ? y0 + (y1 - y0) * 0.34 : y0 - 0.08 } = {}) {
  m.box(f, u0, u1, 0, out, y0, y1, look, { under: true }); if (m.level < 3) return; const c = (u0 + u1) / 2, w = (u1 - u0) * 0.2, shade = { ...look, color: look.color.map((v) => v * 0.72) };
  for (const s of [-1, 0, 1]) { block(m, f, c + s * w - w * 0.33, c + s * w + w * 0.33, out - 0.002, out + 0.012, split + 0.12, y1 - 0.12, look, { c: 0.006 }); } if (panel) ribbon(m, f, out + 0.002, [[c - w, split - 0.5], [c - w, split - 0.06], ...[0.75, 0.5, 0.25].map((t) => [c + w * Math.cos(Math.PI * t), split - 0.06 + w * Math.sin(Math.PI * t)]), [c + w, split - 0.06], [c + w, split - 0.5]], 0.008, shade);
}

// A cellar's light let into the pavement: thick panes of green glass in an iron grid, in frames side by side (P311, P196). [u0, u1] by [o0, o1], lying at y(u, o) or y; frames: how many; n: panes across and along each.
export function pavementLight(m, f, { u0, u1, o0, o1, y, frames = 2, n = [5, 9], iron = gloss(0x3b3430, 'black', 170), glass = [0x4f8f86, 0x5fa39a, 0x7bb3a4, 0x3d7671, 0x8fb7a0], seed = 1 }) {
  const Y = typeof y === 'function' ? y : () => y, put = (a, b, c, d, up, look) => m.flat(f, [[a, c, Y(a, c) + up], [b, c, Y(b, c) + up], [b, d, Y(b, d) + up], [a, d, Y(a, d) + up]], [0, 0, 1], look); if (m.level < 1) return; put(u0, u1, o0, o1, 0.012, iron); if (m.level < 2) return;
  const W = (u1 - u0) / frames, e = 0.05; for (let k = 0; k < frames; k++) { const a = u0 + W * k + e, b = u0 + W * (k + 1) - e, c = o0 + e, d = o1 - e; if (m.level < 3) { put(a, b, c, d, 0.016, gloss(glass[0], 'green', 60)); continue; } const w = (b - a) / n[0], h = (d - c) / n[1]; for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) put(a + w * i + 0.006, a + w * (i + 1) - 0.006, c + h * j + 0.006, c + h * (j + 1) - 0.006, 0.016, gloss(glass[Math.floor(chance(seed + i * 5.3 + j * 11.9 + k * 47) * glass.length)], 'green', 50)); }
}

// A jersey or fleece on a stand in a shop window: a body, two hanging sleeves and a collar, flat, a finger's breadth before the glass (P311). u: its middle; y0, y1: hem and shoulder.
export function shownJersey(m, f, u, o, y0, y1, hex, { wide = (y1 - y0) * 0.62, stand = true } = {}) {
  if (m.level < 3) return; const look = of('render', hex), dark = { ...look, color: look.color.map((v) => v * 0.8) }, w = wide / 2, H = y1 - y0, p = (pts, l, d = 0) => m.flat(f, pts.map(([a, y]) => [u + a, o + d, y]), [0, 1, 0], l);
  for (const s of [-1, 1]) p(s < 0 ? [[-w * 1.28, y0 + H * 0.06], [-w * 0.95, y0 + H * 0.02], [-w * 0.7, y1 - H * 0.1], [-w * 0.78, y1 - H * 0.04]] : [[w * 0.95, y0 + H * 0.02], [w * 1.28, y0 + H * 0.06], [w * 0.78, y1 - H * 0.04], [w * 0.7, y1 - H * 0.1]], dark);
  p([[-w * 0.86, y0], [w * 0.86, y0], [w * 0.8, y1 - H * 0.08], [w * 0.28, y1], [-w * 0.28, y1], [-w * 0.8, y1 - H * 0.08]], look, 0.002); p([[-w * 0.26, y1 - H * 0.02], [w * 0.26, y1 - H * 0.02], [w * 0.2, y1 + H * 0.07], [-w * 0.2, y1 + H * 0.07]], dark, 0.003); p([[-0.006, y1 - H * 0.28], [0.006, y1 - H * 0.28], [0.006, y1], [-0.006, y1]], dark, 0.004);
  if (stand) p([[-0.03, y1 + H * 0.06], [0.03, y1 + H * 0.06], [0.03, y1 + H * 0.17], [-0.03, y1 + H * 0.17]], of('boards', 0xb9935c), 0.001);
}

// A shop's canopy of stretched cloth over its window (Woodcock & Mumford's, P114): a shallow hood from the wall, a fringe cut in scallops along its front, and a striped flap at each end that hangs down the wall and draws in to a point. u0, u1: its ends; y: where it meets the wall;
// out, fall: how far it stands out and how much lower its front is; fringe: how deep the scallops hang; drop: how far down the flaps reach; cloth: its colour; stripe: what is striped on it.
export function flapCanopy(m, f, { u0, u1, y, o = 0.02, out = 0.42, fall = 0.1, fringe = 0.13, drop = 0.6, cloth = gloss(0x5a1c20, 'brown', 120), stripe = gloss(0xd8d2c8, 'cream', 140) }) {
  const e = o + out, h = y - fall, both = (p, n, l) => { m.flat(f, p, n, l); m.flat(f, p, n.map((v) => -v), l); }; if (m.level < 2) { both([[u0, o, y], [u1, o, y], [u1, e, h], [u0, e, h]], [0, 0.3, 1], cloth); if (m.level > 0.5) both([[u0, e, h - fringe], [u1, e, h - fringe], [u1, e, h], [u0, e, h]], [0, 1, 0], cloth); return; }
  both([[u0, o, y], [u1, o, y], [u1, e, h], [u0, e, h]], [0, 0.3, 1], cloth); m.box(f, u0, u1, o - 0.02, o + 0.02, y - 0.02, y + 0.025, stripe, { under: true });
  const n = Math.round((u1 - u0) / 0.2), k = m.level > 2 ? 5 : 2; for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * i) / n, w = (u1 - u0) / n, edge = Array.from({ length: k + 1 }, (_, j) => [a + (w * j) / k, e, h - fringe * (0.6 + 0.4 * Math.sin((Math.PI * j) / k))]); both([...edge, [a + w, e, h], [a, e, h]], [0, 1, 0], cloth); if (m.level > 2) for (let j = 1; j <= k; j++) m.flat(f, [[edge[j - 1][0], e + 0.002, edge[j - 1][2]], [edge[j][0], e + 0.002, edge[j][2]], [edge[j][0], e + 0.002, edge[j][2] + 0.014], [edge[j - 1][0], e + 0.002, edge[j - 1][2] + 0.014]], [0, 1, 0], stripe); }
  for (const u of [u0, u1]) { const r = m.level > 2 ? 6 : 2; for (let i = 0; i < r; i++) { const at = (t) => { const O = o + out * t; return [O, y - fall * t, y - drop + (drop - fall - fringe) * t ** 1.6]; }, [a, p, q] = at(i / r), [b, s, t] = at((i + 1) / r); both([[u, a, q], [u, b, t], [u, b, s], [u, a, p]], [1, 0, 0], i % 2 && m.level > 2 ? stripe : cloth); } }
}

// A small white gable over a shop's doorway (P45): boards in a low triangle that stands `out` from the wall, a painted line along its two slopes and a wavy one along its foot. u0, u1, y0: its foot; peak: its tip; draw(g, o): what is painted on it, at o of its frame.
export function paintedGable(m, f, { u0, u1, y0, peak, out = 0.3, look = gloss(0xe6e4dc), line = gloss(0x5b6ea0, 'navy'), waves = 5, draw = null }) {
  const c = (u0 + u1) / 2, k = (peak - y0) / (c - u0); m.flat(f, [[u0, out, y0], [u1, out, y0], [c, out, peak]], [0, 1, 0], look); m.flat(f, [[u0, 0, y0], [u1, 0, y0], [u1, out, y0], [u0, out, y0]], [0, 0, -1], look);
  for (const [u, s] of [[u0, -1], [u1, 1]]) m.flat(f, [[u, 0, y0], [u, out, y0], [c, out, peak], [c, 0, peak]], [s * k, 0, 1], look); if (m.level < 2) return;
  for (const [u, s] of [[u0, -1], [u1, 1]]) { const q = (t, h) => [u + (c - u) * t, 0, y0 + (peak - y0) * t + h], a = q(0, -0.02), b = q(1, -0.02), a1 = q(0, 0.025), b1 = q(1, 0.025); m.flat(f, [[a[0], out + 0.012, a[2]], [b[0], out + 0.012, b[2]], [b1[0], out + 0.012, b1[2]], [a1[0], out + 0.012, a1[2]]], [0, 1, 0], line); m.flat(f, [[a1[0], -0.01, a1[2]], [b1[0], -0.01, b1[2]], [b1[0], out + 0.012, b1[2]], [a1[0], out + 0.012, a1[2]]], [s * k, 0, 1], line); }
  if (m.level < 3) return; const a = u0 + (u1 - u0) * 0.15, b = u1 - (u1 - u0) * 0.19, n = waves * 8; if (waves) ribbon(m, f, out + 0.004, Array.from({ length: n + 1 }, (_, i) => [a + ((b - a) * i) / n, y0 + 0.09 - 0.045 * Math.cos((2 * Math.PI * waves * i) / n)]), 0.022, line); draw?.(f, out + 0.005);
}

// A small-paned shop window that stands out a hand's breadth from an old wall, a plain board over it under a moulded head, on a sill with two little brackets (Kavorna, Hugh Town, P117). paint: its bars and board; head: the colour of its moulding, sill and brackets; out: how far it stands from the wall.
export function panedShopWindow(m, f, { u0, u1, y0, y1, grid = [6, 4], out = 0.16, paint, head, seed = 1 }) {
  const on = { under: true }; m.box(f, u0, u1, 0, out, y0 - 0.02, y1 + 0.02, paint, on); m.window(f, out + 0.005, { u0: u0 + 0.02, u1: u1 - 0.02, y0, y1, style: { split: [], grid, curtains: false }, make: 'casement', frame: 0.05, paint }, seed);
  m.box(f, u0 - 0.04, u1 + 0.04, 0, out + 0.02, y1 + 0.01, y1 + 0.11, paint, on); m.box(f, u0 - 0.1, u1 + 0.1, 0, out + 0.05, y1 + 0.11, y1 + 0.19, head, on); m.box(f, u0 - 0.16, u1 + 0.16, 0, out + 0.1, y1 + 0.19, y1 + 0.25, head, on); m.box(f, u0 - 0.16, u1 + 0.16, 0, out + 0.09, y0 - 0.08, y0 - 0.02, head, on);
  if (m.level > 1) for (const u of [u0 + 0.2, u1 - 0.2]) m.box(f, u - 0.025, u + 0.025, 0, 0.1, y0 - 0.18, y0 - 0.08, head, on);
}

// A shop window of old thin bars that follows a line of places [u, o] out from the wall and back (the Bourdeaux Shop on the Parade): glass between posts, rails right across, a painted sill round it all and a low base under that. plan: from left to right; bars: how many lights each side has; foot: the pavement; base: the base's top; y0, y1: the glass;
// goods(g, o, L, k): what stands behind one side's glass, drawn just before it at o in that side's own frame, L long, k counted from 0.
export function barredShopWindow(m, f, plan, { foot, base, y0, y1, rails = [], bars = [], look = SHOPWHITE, stone = gloss(0x232427, 'black', 190), w = 0.032, post = 0.05, goods = null }) {
  for (let k = 1; k < plan.length; k++) {
    const [g, L] = ring(f, plan[k - 1], plan[k]), n = bars[k - 1] ?? 1; m.flat(g, [[0, -0.03, foot], [L, -0.03, foot], [L, -0.03, base], [0, -0.03, base]], [0, 1, 0], stone);
    if (m.level < 2) { m.window(g, 0, { u0: 0, u1: L, y0, y1, style: { split: Array.from({ length: n - 1 }, (_, i) => (i + 1) / n), curtains: false }, make: 'casement', paint: look, ajar: false }); continue; }
    glazing(m, g, -0.02, { u0: 0, u1: L, y0, top: [[0, y1], [L, y1]], at: Array.from({ length: n - 1 }, (_, i) => (L * (i + 1)) / n), rails, look, w, bare: true }); if (goods && m.level > 2) goods(g, -0.045, L, k - 1);
  }
  plan.forEach(([u, o]) => m.box(f, u - post / 2, u + post / 2, o - post, o + 0.008, y0, y1, look)); moulding(m, f, plan, [[-0.05, base], [0.03, base], [0.035, base + (y0 - base) * 0.4], [0.055, base + (y0 - base) * 0.5], [0.055, y0 - 0.02], [0.03, y0], [-0.05, y0]], look);
}

// A painted door with its glass in small panes over sunk panels, for a front whose doors are not alike (the Bourdeaux Shop): the leaf from u0 to u1, y0 to y1, its face at o; sill: where the glass begins; grid: panes across and up; arch: how far the glass's head drops towards its corners; panels: how many side by side below;
// stile: the width of its edges; curtain: a colour for curtains behind it; lock: 1 for a handle on the right, -1 on the left, 0 for none; slot: a letter plate under the glass.
export function smallPanedDoor(m, f, o, { u0, u1, y0, y1, sill, grid = [3, 3], arch = 0, panels = 2, stile = 0.1, bar = 0.026, look = SHOPWHITE, curtain = null, lock = 1, slot = false }) {
  if (m.level < 2) { m.window(f, o, { u0, u1, y0, y1, style: 'door', leaf: 'glazed', paint: look }); return; }
  const a = u0 + stile, b = u1 - stile, t = y1 - stile, c = (a + b) / 2, W = b - a, near = m.level > 2, dim = { ...look, color: look.color.map((v) => v * 0.72) }, flat = (p, d, l) => m.flat(f, p.map(([u, y]) => [u, o + d, y]), [0, 1, 0], l), part = (p, q, r, s) => m.box(f, p, q, o - 0.04, o, r, s, look, { under: true });
  part(u0, a, y0, y1); part(b, u1, y0, y1); part(a, b, t, y1); part(a, b, sill - 0.09, sill); part(a, b, y0, y0 + 0.15);
  glazing(m, f, o - 0.02, { u0: a, u1: b, y0: sill, top: [[a, t], [b, t]], at: Array.from({ length: grid[0] - 1 }, (_, i) => a + (W * (i + 1)) / grid[0]), rails: Array.from({ length: grid[1] - 1 }, (_, i) => sill + ((t - sill) * (i + 1)) / grid[1]), look, w: bar, bare: true });
  if (curtain !== null && near) for (let i = 0, n = Math.round(W / 0.035); i < n; i++) { const l = of('render', dimmedHex(curtain, 0.84 + 0.16 * Math.abs(Math.sin(i * 1.9)))); flat([[a + (W * i) / n, sill], [a + (W * (i + 1)) / n, sill], [a + (W * (i + 1)) / n, t], [a + (W * i) / n, t]], -0.047, l); }
  if (arch && near) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = (j) => j / 6, y = (q) => t - arch * q * q, p = [[c + (s * W * x(i)) / 2, y(x(i))], [c + (s * W * x(i + 1)) / 2, y(x(i + 1))], [c + (s * W * x(i + 1)) / 2, t], [c + (s * W * x(i)) / 2, t]]; flat(p, 0, look); }
  const p0 = y0 + 0.15, p1 = sill - 0.09, n = Math.max(1, panels), gap = 0.07, w = (W - gap * (n - 1)) / n; for (let i = 0; i < n; i++) { const p = a + i * (w + gap), q = p + w; flat([[p, p0], [q, p0], [q, p1], [p, p1]], -0.012, dim); flat([[p + 0.014, p0 + 0.014], [q - 0.014, p0 + 0.014], [q - 0.014, p1 - 0.014], [p + 0.014, p1 - 0.014]], -0.009, look); if (i) part(p - gap, p, p0, p1); }
  if (!near) return; const metal = gloss(0x6f7274, 'grey'); if (lock) { const u = lock > 0 ? u1 - stile * 0.45 : u0 + stile * 0.45, y = sill - 0.13; m.box(f, u - 0.016, u + 0.016, o, o + 0.008, y - 0.07, y + 0.07, metal); m.mesh.bar(f.at(u, o + 0.04, y + 0.02), f.at(u - lock * 0.1, o + 0.04, y + 0.015), 0.008, metal, 5); }
  if (slot) { m.box(f, c - 0.13, c + 0.13, o, o + 0.012, sill - 0.085, sill - 0.015, gloss(0xa8a9a4, 'grey')); m.box(f, c - 0.1, c + 0.1, o + 0.012, o + 0.014, sill - 0.065, sill - 0.035, gloss(0x3a3b3c, 'black')); }
}

const SWIRL = [[0.015, 0.03], [0.04, 0.035], [0.07, 0.045], [0.115, 0.05], [0.125, 0.05], [0.14, 0.06], [0.22, 0.1], [0.245, 0.11], [0.26, 0.08], [0.29, 0.045], [0.335, 0]];
// A painted swirl like a breaking wave, a broad band that winds out from its middle and thins to a tail (the Bourdeaux Shop's sign): its middle at u, y; r: to the end of its tail; look, tail: its colour and what it fades to at the end.
export function swirl(m, f, u, y, o, r, look, tail = look) {
  if (m.level < 2) return; const n = (SWIRL.length - 1) * (m.level > 2 ? 7 : 3), k = r / 0.335, at = (t) => { const s = t * (SWIRL.length - 1), i = Math.min(SWIRL.length - 2, Math.floor(s)), e = s - i, v = [0, 1].map((j) => SWIRL[i][j] + (SWIRL[i + 1][j] - SWIRL[i][j]) * e), a = Math.PI * (1 + s / 2) + (s > 9 ? (s - 9) * -0.9 : 0); return [v[0] + v[1] / 2, v[0] - v[1] / 2].map((q) => [u + k * Math.max(0, q) * Math.cos(a), o, y + k * Math.max(0, q) * Math.sin(a)]); };
  for (let i = 0; i < n; i++) { const [a, b] = at(i / n), [c, d] = at((i + 1) / n), fade = Math.max(0, (i / n - 0.6) / 0.4); m.flat(f, [a, c, d, b], [0, 1, 0], { ...look, color: look.color.map((v, j) => v + (tail.color[j] - v) * fade * 0.8) }); }
}

const round = (u, y, a, b, n = 10) => Array.from({ length: n }, (_, i) => [u + a * Math.cos((i / n) * 6.2832), y + b * Math.sin((i / n) * 6.2832)]);
const shape = (m, f, o) => (pts, hex, d = 0) => m.flat(f, pts.map(([u, y]) => [u, o + d, y]), [0, 1, 0], of('render', hex));
// The wall of grooved wooden board goods hang on, seen behind a shop's glass: pale wood with a dark groove every `gap` metres.
export function groovedBoard(m, f, u0, u1, y0, y1, o, { gap = 0.1, hex = 0xb98d4f } = {}) {
  if (m.level < 3) return; const p = shape(m, f, o), n = Math.max(1, Math.round((y1 - y0) / gap)), h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const a = y0 + h * i; p([[u0, a], [u1, a], [u1, a + h - 0.012], [u0, a + h - 0.012]], dimmedHex(hex, 0.94 + 0.1 * ((i * 5) % 3) / 2)); p([[u0, a + h - 0.012], [u1, a + h - 0.012], [u1, a + h], [u0, a + h]], 0x3a2c1c); }
}
// A soft toy sat in a shop window, `high` tall, its foot at u, y: kind 'bear' (hex: its fur, coat: what it wears), 'gull', 'puffin' or 'panda'.
export function shownToy(m, f, u, y, o, kind, { high = 0.16, hex = 0x8a5f3a, coat = 0x2f4f8f } = {}) {
  if (m.level < 3) return; const q = shape(m, f, o), p = (pts, c, d) => q(pts.map(([a, b]) => [u + a * high, y + b * high]), c, d), bird = kind === 'gull' || kind === 'puffin', dark = kind === 'puffin' || kind === 'panda' ? 0x1d1e22 : hex, pale = bird || kind === 'panda' ? 0xeeece6 : hex;
  if (kind === 'gull') { for (const s of [-0.1, 0.1]) p([[s - 0.07, 0], [s + 0.07, 0], [s + 0.03, 0.28], [s - 0.03, 0.28]], 0xe0a62a); p(round(0, 0.45, 0.27, 0.25), pale, 0.001); p(round(0.14, 0.44, 0.13, 0.2), 0x9a9da0, 0.002); p(round(0, 0.8, 0.17, 0.17), pale, 0.002); p([[0.1, 0.72], [0.34, 0.74], [0.1, 0.83]], 0xe0a62a, 0.003); p(round(0.05, 0.85, 0.03, 0.03, 6), 0x111111, 0.003); return; }
  for (const s of [-1, 1]) { p(round(s * 0.2, 0.1, 0.16, 0.1), bird ? 0xd9722c : dark, 0); p(round(s * 0.3, 0.38, 0.1, 0.2), dark, 0); if (!bird) p(round(s * 0.18, 0.93, 0.08, 0.08, 8), dark, 0); }
  p(round(0, 0.34, 0.27, 0.3), kind === 'bear' ? coat : bird ? dark : pale, 0.001); if (bird) p(round(0, 0.3, 0.18, 0.24), pale, 0.002); p(round(0, 0.76, 0.22, 0.2), bird ? dark : pale, 0.002); if (bird) p(round(0.03, 0.75, 0.15, 0.14), pale, 0.003); else p(round(0, 0.7, 0.1, 0.08), kind === 'bear' ? dimmedHex(hex, 1.35) : 0xe6e3da, 0.003);
  for (const s of [-1, 1]) p(round(s * 0.08, 0.8, kind === 'panda' ? 0.05 : 0.022, kind === 'panda' ? 0.06 : 0.025, 6), 0x111111, 0.004); if (bird) p([[-0.06, 0.74], [0, 0.6], [0.06, 0.74]], 0xd9622c, 0.005); else p(round(0, 0.73, 0.035, 0.025, 6), 0x1a1512, 0.005);
}
// A bottle stood in a shop window, `high` tall, its foot at u, y; hex: its glass; label: the colour of its paper.
export function shownBottle(m, f, u, y, o, { high = 0.2, hex = 0x2a1710, label = 0xb7477a } = {}) {
  if (m.level < 3) return; const q = shape(m, f, o), w = high * 0.15; q([[u - w, y], [u + w, y], [u + w, y + high * 0.58], [u + w * 0.42, y + high * 0.74], [u + w * 0.42, y + high], [u - w * 0.42, y + high], [u - w * 0.42, y + high * 0.74], [u - w, y + high * 0.58]], hex); q([[u - w, y + high * 0.12], [u + w, y + high * 0.12], [u + w, y + high * 0.46], [u - w, y + high * 0.46]], label, 0.0015);
}
// A white lifebelt shown flat behind a shop's glass, its middle at u, y, with its four darker lashings.
export function shownLifebelt(m, f, u, y, o, { r = 0.19, hex = 0xe9e5da } = {}) {
  if (m.level < 3) return; const q = shape(m, f, o), n = 20, at = (i, k) => [u + r * k * Math.cos((i / n) * 6.2832), y + r * k * Math.sin((i / n) * 6.2832)]; for (let i = 0; i < n; i++) q([at(i, 0.6), at(i, 1), at(i + 1, 1), at(i + 1, 0.6)], dimmedHex(hex, i % 5 === 2 ? 0.72 : 1 - 0.1 * (at(i, 1)[1] < y)));
}
