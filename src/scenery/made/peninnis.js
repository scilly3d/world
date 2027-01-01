// Peninnis Lighthouse, St Mary's (1911): the white tank and lantern on six black iron legs, and the flat-roofed store beside it behind its railings. Drawn by landmarks.js, near and far.
// Read from Geograph 3451377, 5445180, 325789 and P1622, whose cameras were solved together with the laser survey, every mark within 2 pixels; 3112774 for the back, 934813 for the arms, P601 and P1623 from further off.
// The solve makes it 14.1 m high, and its height is published as 14 m. Angles go round the tower's axis from east through south; a leg stands at 28.5 and at every 60 degrees from there.
// B is the store's frame: u along its front from the north, o out of it to the west. Judged: what stands on the hidden sides of the gallery, and the paving at the back.
import { block, chance } from '../kit.js';
import { Frame } from '../parts.js';
import { built, edged, gloss, mix, of } from '../kit/basics.js';
import { trinityArms } from '../kit/fittings.js';
import { spun } from '../kit/round.js';
import { uncutWalls } from '../kit/parapets.js';
import { rodFrame } from '../kit/metal.js';

const B = new Frame(1096.912, 617.044, 0.4842, 0.8749), L = 9.175, W = 4, TOP = 28.71, FLOOR = 25.1, FOOT = 24.3;
const T = [1106.164, 628.974], RAD = Math.PI / 180, AT = (r, d, y) => [T[0] + r * Math.cos(d * RAD), y, T[1] + r * Math.sin(d * RAD)], LEG = 28.5, TU = 14.918, TO = -2.319;
const WHITE = gloss(0xf3f3ef), BLACK = gloss(0x1b1c1e, 'black'), SOOT = gloss(0x25242a, 'black', 150), GREEN = gloss(0x0f7a5c, 'green'), RENDER = of('render', 0xfafaf7), PALE = of('render', 0xd3d5d4), GLASS = of('glasshouse', 0xa9bcbb), RUST = of('concrete', 0x8d6a52), KERB = of('concrete', 0x8f5436), BARE = of('concrete', 0xa89a80).color, STREAK = { ...KERB, color: ([x, y, z]) => mix(KERB.color, BARE, Math.min(1, Math.max(0, (25.16 - y) * 2.6) * (0.35 + 1.3 * chance(Math.round(x * 2.3) + Math.round(z * 2.3) * 7.1)))) }, PAVE = of('concrete', 0xb3a893), STEEL = gloss(0xc3c6c5, 'grey'), WORN = gloss(0x6d645c, 'grey', 190), SHADE = gloss(0x3a4144, 'black');

const round = (m, rings, look, sides, more) => spun(m, { x: T[0], z: T[1], sides, rings, ...look, ...more });
const sides = (m, a, b, c) => (m.level > 2 ? a : m.level > 1 ? b : c), hoop = (m, r, y, t, look, n) => { for (let i = 0; i < n; i++) m.mesh.bar(AT(r, (i * 360) / n, y), AT(r, ((i + 1) * 360) / n, y), t, look, m.level > 2 ? 6 : 3); };

function frame(m) {
  const near = m.level > 2, fine = m.level > 1, ring = [[1.86, 24.9], [1.86, 25.22], [2.38, 25.22], [2.38, 24.9]];
  round(m, [[2.38, 24.7], [2.38, 25.2], [2.36, 25.23], [1.84, 25.23], [1.84, 24.7]], BLACK, sides(m, 48, 24, 8)); if (fine) m.mesh.poly(Array.from({ length: 24 }, (_, i) => AT(1.85, -i * 15, 25.0)), RUST);
  rodFrame(m, { at: T, turn: LEG, legs: 6, profile: [[25.2, 2.16], [28.5, 1.81], [31.72, 1.43]], r: 0.06, look: BLACK });
  round(m, m.level < 1 ? [[0.16, 25], [0.16, 31.7]] : [[0.19, 25], [0.19, 25.75], [0.16, 25.8], [0.16, 31.7]], BLACK, sides(m, 16, 10, 6));
  for (let i = 0; i < 6; i++) { // the ring of beams half way, and those that run in to the column
    const a = LEG + i * 60, [x, , z] = AT(0, 0, 0), b = AT(1.81, a, 0), c = AT(1.81, a + 60, 0), f = new Frame(c[0], c[2], b[0] - c[0], b[2] - c[2]), long = Math.hypot(b[0] - c[0], b[2] - c[2]), g = new Frame(x, z, b[0] - x, b[2] - z);
    m.box(f, 0.03, long - 0.03, -0.04, 0.04, 28.37, 28.62, { ...BLACK, whole: true }, { under: true, back: true }); if (fine) for (const y of [28.37, 28.6]) m.box(f, 0.05, long - 0.05, -0.1, 0.06, y, y + 0.02, BLACK, { under: true, back: true });
    if (fine) m.box(g, 0.15, 1.75, -0.03, 0.03, 28.42, 28.6, BLACK, { under: true, back: true });
  }
  // the boards on the two sides towards the store, their rail, and the ladder up to them
  const E = [LEG + 180, LEG + 240, LEG + 300], floor = (a, b, y, up) => { const q = [AT(0.14, (a + b) / 2, y), AT(1.78, a, y), AT(1.78, b, y)]; m.mesh.poly(up ? [q[0], q[2], q[1]] : q, of('boards', 0x7b6a55)); };
  if (m.level >= 1) for (let i = 0; i < 2; i++) { floor(E[i], E[i + 1], 28.68, true); floor(E[i], E[i + 1], 28.64, false); }
  if (fine) {
    const P = (d, r, y) => AT(r, d, y), line = [[E[0], 1.7], [E[0], 0.95], [E[0] + 30, 0.3]], out = [[E[0], 1.72], [E[1], 1.72], [E[2], 1.72], [E[2], 0.95], [E[1] + 30, 0.3]], run = (q) => { for (let i = 0; i < q.length; i++) { m.mesh.bar(P(...q[i], 28.66), P(...q[i], 29.74), 0.018, WORN, 5); if (i) for (const y of [29.74, 29.22]) m.mesh.bar(P(...q[i - 1], y), P(...q[i], y), 0.014, WORN, 5); } }; run(out); run(line);
    const foot = [11.45, -2.7, 25.1], head = [12.7, -2.73, 28.6], s = 0.24, rail = (k) => m.mesh.bar(B.at(foot[0], foot[1] + k * s, foot[2]), B.at(head[0], head[1] + k * s, head[2]), 0.022, BLACK, 5); rail(-1); rail(1); for (let i = 1; i < 12; i++) { const t = i / 12, q = [0, 1, 2].map((k) => foot[k] + (head[k] - foot[k]) * t); m.mesh.bar(B.at(q[0], q[1] - s, q[2]), B.at(q[0], q[1] + s, q[2]), 0.012, BLACK, 4); }
    for (const k of [-0.2, 0.2]) m.mesh.bar(B.at(14.0, -2.5 + k, 28.68), B.at(14.35, -2.5 + k, 31.7), 0.02, BLACK, 5); for (let i = 1; i < 10; i++) { const t = i / 10, u = 14 + 0.35 * t; m.mesh.bar(B.at(u, -2.7, 28.68 + 3.02 * t), B.at(u, -2.3, 28.68 + 3.02 * t), 0.012, BLACK, 4); }
  }
  if (m.level >= 1) m.mesh.bar(B.at(L - 0.05, -0.9, 27.85), AT(1.85, LEG + 180, 28.32), 0.025, { ...BLACK, whole: true }, 4); // the cable over to the store
}

function tank(m) {
  const near = m.level > 2, fine = m.level > 1, n = sides(m, 64, 32, 10), out = (y) => 1.46 - ((y - 31.95) * 0.235) / 2.5;
  m.mesh.poly(Array.from({ length: 24 }, (_, i) => AT(1.46, i * 15, 31.7)), { ...BLACK, whole: true }); // its dark floor, from below
  round(m, [[1.5, 31.66], [1.5, 31.76]], BLACK, n); round(m, [[1.5, 31.76], [1.5, 31.8], [out(31.82), 31.82], [out(31.98), 31.98], [out(31.98) + 0.015, 31.985], [out(32.03) + 0.015, 32.03], [out(32.04), 32.04], [out(34.5), 34.5]], WHITE, n);
  if (near) for (let i = 0; i < 6; i++) for (let k = 0; k < 22; k++) { const y = 32.1 + k * 0.108, d = 58.5 + i * 60; m.mesh.bar(AT(out(y) - 0.002, d + 1.6, y), AT(out(y) + 0.007, d + 1.6, y), 0.009, WHITE, 5); } // the rivets up its seams
  if (near) for (let i = 0; i < 6; i++) { const d = 58.5 + i * 60, e = d + 3.2; m.mesh.poly([AT(out(32.04) + 0.006, e, 32.04), AT(out(32.04) + 0.006, d, 32.04), AT(out(34.48) + 0.006, d, 34.48), AT(out(34.48) + 0.006, e, 34.48)], WHITE); }
  for (const d of [57, 178, 299]) { // the round windows
    if (m.level < 1) continue; const y = 33.42, r = out(y), N = sides(m, 20, 12, 8), a = d * RAD, t = [-Math.sin(a), Math.cos(a)], c = AT(r, d, y), P = (q, o, i) => { const e = (i / N) * 2 * Math.PI, s = q * Math.cos(e); return [c[0] + t[0] * s + o * Math.cos(a), y + q * Math.sin(e), c[2] + t[1] * s + o * Math.sin(a)]; };
    m.mesh.poly(Array.from({ length: N }, (_, i) => P(0.125, 0.03, -i)), { ...SHADE, whole: true }); for (let i = 0; i < N; i++) { const q = (r0, o0, r1, o1) => m.mesh.poly([P(r0, o0, i + 1), P(r0, o0, i), P(r1, o1, i), P(r1, o1, i + 1)], { ...WHITE, whole: true }); q(0.185, -0.03, 0.18, 0.04); q(0.18, 0.04, 0.13, 0.055); q(0.13, 0.055, 0.122, 0.02); }
  }
  // the gallery: a plate with ribs under it on six curved brackets, over the legs
  round(m, [[1.1, 34.555], [1.93, 34.555], [1.95, 34.57], [1.95, 34.68], [1.93, 34.69], [1.1, 34.69]], { ...WHITE, whole: true }, n);
  m.mesh.poly(Array.from({ length: n }, (_, i) => AT(1.93, (i * 360) / n, 34.55)), { ...WHITE, whole: true });
  for (let i = 0; i < 6; i++) { const d = LEG + i * 60; if (m.level < 1) break; const k = near ? 8 : 3; let p = AT(1.88, d, 34.52); for (let j = 1; j <= k; j++) { const t = j / k, a = (t * Math.PI) / 2, q = AT(1.88 - 0.58 * Math.sin(a) ** 1.2, d, 34.52 - 0.95 * (1 - Math.cos(a))); m.mesh.bar(p, q, 0.022, { ...WHITE, whole: fine }, near ? 6 : 3); p = q; } if (!fine) continue; m.mesh.bar(p, AT(out(33.0) + 0.02, d, 33.0), 0.022, WHITE, near ? 6 : 3);
    const rib = (a, b, r0, r1) => m.mesh.bar(AT(r0, a, 34.53), AT(r1, b, 34.53), 0.025, WHITE, 4); rib(d, d, 1.2, 1.9); rib(d + 30, d + 30, 1.2, 1.9); for (const e of [d, d + 30]) rib(e, e + 30, 1.6, 1.6); }
  const H = 35.64, posts = 11; hoop(m, 1.92, H, 0.018, { ...WHITE, whole: true }, sides(m, 48, 24, 8)); if (m.level >= 1) hoop(m, 1.92, 35.17, 0.013, WHITE, sides(m, 48, 24, 8)); for (let i = 0; i < 12; i++) if (fine ? i !== posts : i % 2 === 0) m.mesh.bar(AT(1.92, LEG + i * 30 + 60, 34.66), AT(1.92, LEG + i * 30 + 60, H), fine ? 0.016 : 0.022, WHITE, near ? 6 : 3);
  // the small stand-by light on its post by the rail
  if (fine) { const [x, , z] = AT(1.84, 84, 0), s = near ? 14 : 8; spun(m, { x, z, sides: s, rings: [[0.055, 34.68], [0.055, 35.56], [0.07, 35.6], [0.17, 35.7], [0.17, 35.73], [0.12, 35.74]], ...WHITE }); spun(m, { x, z, sides: s, rings: [[0.13, 35.74], [0.13, 35.8], [0.1, 35.82], [0.1, 35.98], [0.07, 36.02], [0.02, 36.05]], ...STEEL }); }
}

function lantern(m) {
  const near = m.level > 2, fine = m.level > 1, n = sides(m, 64, 32, 10), R = 1.12, A = 36.2, G = 37.27;
  round(m, [[R, 34.68], [R, A], [R - 0.05, A + 0.01], [R - 0.05, A - 0.1]], WHITE, n);
  if (near) for (const d of [13, 40, 68, 103, 133, 163, 193]) { const [x, , z] = AT(R, d, 0), f = new Frame(x, z, Math.sin(d * RAD), -Math.cos(d * RAD)); block(m, f, -0.06, 0.06, 0, 0.05, 35.02, 35.08, WHITE, { c: 0.01 }); } // the vents low in its wall
  // the glass: open all round but for one bay towards the north, which is a white sheet; its bars stand in six points up and six down
  if (!fine) round(m, [[R - 0.01, A], [R - 0.01, G]], { ...of('render', 0x8ea3a7), whole: true }, n);
  for (let i = 0; i < 6; i++) { const top = LEG + i * 60; for (const s of [-30, 30]) m.mesh.bar(AT(R, top + s, A), AT(R, top + s * 0.02, G), fine ? 0.022 : 0.04, { ...WHITE, whole: true }, near ? 6 : 3); }
  { const k = near ? 12 : 4; for (let i = 0; i < k; i++) { const a = -119 + (i * 44) / k, b = a + 44 / k, q = [AT(R, b, A), AT(R, a, A), AT(R, a, G), AT(R, b, G)]; m.mesh.poly(q, { ...WHITE, whole: true }); m.mesh.poly(q.map((_, j) => q[3 - j]), { ...WHITE, whole: true }); } }
  if (fine) { const lens = (rings, look) => round(m, rings, look, near ? 32 : 16); lens([[0.3, 35.9], [0.3, 36.2], [0.62, 36.24], [0.62, 36.27]], SHADE); lens(near ? Array.from({ length: 15 }, (_, i) => { const t = i / 14, w = 0.42 + 0.14 * Math.sin(t * Math.PI); return [w + (i % 2 ? 0.018 : 0), 36.27 + t * 0.86]; }) : [[0.42, 36.27], [0.56, 36.7], [0.42, 37.13]], GLASS); for (let i = 0; i < 4; i++) m.mesh.bar(AT(0.6, i * 90 + 20, 36.25), AT(0.5, i * 90 + 20, 37.16), 0.018, SHADE, 5); lens([[0.52, 37.13], [0.52, 37.2], [0.1, 37.26]], SHADE); }
  // the white gutter, the black dome and its cowl
  m.mesh.poly(Array.from({ length: 24 }, (_, i) => AT(R + 0.03, i * 15, G)), SHADE); // its ceiling, from below
  round(m, near ? [[R - 0.02, G - 0.01], [1.2, G], [1.25, G + 0.03], [1.26, G + 0.09], [1.23, G + 0.14], [1.12, G + 0.15]] : [[R - 0.02, G - 0.01], [1.25, G], [1.25, G + 0.14], [1.12, G + 0.15]], { ...WHITE, whole: true }, n);
  const k = near ? 9 : fine ? 6 : 3, dome = Array.from({ length: k + 1 }, (_, i) => { const t = (i / k) * 1.0; return [1.13 * Math.cos(t) ** 0.95, G + 0.14 + 1.0 * Math.sin(t)]; }); round(m, dome, { ...SOOT, whole: true }, n);
  round(m, [[0.56, 38.15], [0.56, 38.38]], SOOT, n); round(m, [[0.6, 38.32], [0.64, 38.34], [0.64, 38.94], [0.61, 38.97], [0.42, 39.03], [0.02, 39.06]], { ...SOOT, whole: true }, n);
  if (near) { hoop(m, 0.645, 38.42, 0.008, SOOT, 32); hoop(m, 0.645, 38.9, 0.008, SOOT, 32); }
}

// ---- The store: rendered white over a green foot, a deep band and a low parapet round its flat roof.
function store(m) {
  if (m.level < 1) m = uncutWalls(m);
  const near = m.level > 2, fine = m.level > 1, E = B.across(L, 0, 1), N = B.across(0, 0, -1), K = B.back(L, -W), box = edged(0.012);
  const win = (u0, u1, y0, y1) => ({ u0, u1, y0, y1, style: { split: [], vent: [0.66], curtains: false }, ajar: false, paint: gloss(0xe7e7e1), deep: 0.16, sill: false, frame: 0.045 }), door = (u0, u1, y1) => ({ u0, u1, y0: 25.2, y1, style: 'door', leaf: 'plain', plain: true, paint: GREEN, frame: GREEN, deep: 0.13, sill: false, step: false });
  const sill = (f, u0, u1, y) => fine && box(m, f, u0 - 0.13, u1 + 0.13, -0.02, 0.1, y - 0.14, y, GREEN), wall = (f, u0, u1, holes) => m.wall(f, { u0, u1, y0: FOOT, top: [[u0, 28.2], [u1, 28.2]], look: RENDER, holes });
  wall(B, 0, L, [door(2.88, 3.58, 27.39), door(5.6, 6.3, 27.39)]);
  const back = [[L - 6.95, L - 6.3], [L - 3.05, L - 2.4]]; wall(K, 0, L, back.map(([a, b]) => win(a, b, 26.05, 27.35))); for (const [a, b] of back) sill(K, a, b, 26.07);
  // the two ends, each in a frame of its own whose u runs from left to right as it is seen: N from the back to the front, E from the front to the back
  const n = (o) => o * Math.sign((N.at(1, 0, 0)[0] - N.at(0, 0, 0)[0]) * B.n[0] + (N.at(1, 0, 0)[2] - N.at(0, 0, 0)[2]) * B.n[1]), span = (g, a, b) => [g(a), g(b)].sort((p, q) => p - q), e = (o) => -n(o);
  { const [a, b] = span(n, -2.3, -1.64), [p, q] = span(n, -W, 0); wall(N, p, q, [win(a, b, 26.07, 27.37)]); sill(N, a, b, 26.07); }
  { const d = span(e, -2.4, -1.56), w = span(e, -1.46, -0.95), [p, q] = span(e, -W, 0); wall(E, p, q, [door(...d, 27.33), win(...w, 26.02, 27.3)].sort((a, b) => a.u0 - b.u0)); sill(E, ...w, 26.02); if (fine) { const [a, b] = span(e, -2.81, -2.44); box(m, E, a, b, -0.02, 0.1, 25.88, 26.02, GREEN); const c = e(-2.15); box(m, E, c - 0.05, c + 0.05, 0, 0.08, 27.46, 27.58, gloss(0x9a2a24, 'red')); } }
  const all = (o, y0, y1, look, lid = true) => { m.box(B, -o, L + o, -W - o, o, y0, y1, { ...look, whole: true }, { under: true, back: true }); };
  all(0.07, 28.15, 28.41, RENDER); for (const [a, b, p, q] of [[0, L, -0.16, 0], [0, L, -W, -W + 0.16], [0, 0.16, -W + 0.16, -0.16], [L - 0.16, L, -W + 0.16, -0.16]]) m.box(B, a, b, p, q, 28.4, TOP, { ...PALE, whole: true }, { back: true }); m.box(B, 0.1, L - 0.1, -W + 0.1, -0.1, 28.4, 28.46, of('concrete', 0x8b8d8b));
  // the green foot, broken by the doors and their steps
  const foot = (f, u0, u1) => m.box(f, u0, u1, -0.05, 0.025, FOOT, 25.27, { ...GREEN, whole: true }, {}); for (const [a, b] of [[-0.025, 2.86], [3.6, 5.58], [6.32, L + 0.025]]) foot(B, a, b); foot(K, -0.025, L + 0.025); foot(N, ...span(n, -W - 0.025, 0.025)); { const [a, b] = span(e, -W - 0.025, 0.025), d = span(e, -2.42, -1.54); foot(E, a, d[0]); foot(E, d[1], b); m.box(E, d[0], d[1], -0.1, 0.16, FOOT, 25.19, PAVE); } for (const u of [2.86, 5.58]) m.box(B, u, u + 0.74, -0.1, 0.16, FOOT, 25.19, PAVE);
  if (!fine) return;
  // the rain pipes, with a wide head on each, the arms of Trinity House in their frame, a notice and two white boxes
  for (const [f, u] of [[B, 4.11], [K, L - 4.05]]) { m.mesh.bar(f.at(u, 0.09, 25.0), f.at(u, 0.09, 27.7), 0.045, BLACK, near ? 10 : 6); const [x, , z] = f.at(u, 0.1, 0); spun(m, { x, z, sides: near ? 12 : 8, rings: [[0.05, 27.62], [0.1, 27.72], [0.115, 27.76], [0.1, 27.8], [0.03, 27.84]], ...BLACK }); for (const y of [25.6, 26.6]) box(m, f, u - 0.075, u + 0.075, 0, 0.14, y, y + 0.05, BLACK); }
  { const u = 4.61, y = 27.655, h = 0.37; for (const [d, t, o] of [[0, 0.05, 0.05], [0.05, 0.05, 0.035], [0.1, 0.04, 0.018]]) for (const [a, b, c, e2] of [[u - h + d, u + h - d, y + h - d - t, y + h - d], [u - h + d, u + h - d, y - h + d, y - h + d + t], [u - h + d, u - h + d + t, y - h + d + t, y + h - d - t], [u + h - d - t, u + h - d, y - h + d + t, y + h - d - t]]) box(m, B, a, b, 0, o, c, e2, RENDER); trinityArms(m, B, u, 0.004, y - 0.055, { w: 0.21 }); }
  block(m, B, 1.15, 1.73, 0, 0.02, 26.24, 26.67, gloss(0xe3e4e0), { c: 0.004 }); if (near) for (let i = 0; i < 9; i++) m.box(B, 1.22, 1.62 - 0.18 * ((i * 7) % 3) / 2, 0.02, 0.0215, 26.6 - i * 0.037, 26.612 - i * 0.037, gloss(0x6c7276));
  box(m, B, 7.94, 8.24, 0, 0.14, 27.4, 27.79, gloss(0xe9eae7)); box(m, K, L - 8.35, L - 8.1, 0, 0.1, 27.42, 27.72, gloss(0xe9eae7));
}

// ---- The yard: a low wall washed red with rust carries the railings round the store and, in a half round, round the tower; a pair of gates in the front.
const ARC = 4.3, F = 4.3, bend = (o) => TU + Math.sqrt(ARC * ARC - (o - TO) ** 2), turn = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [TU + ARC * Math.cos(t), TO + ARC * Math.sin(t)]; });
const OUT = Math.asin((13.8 - TU) / ARC), HALF = Math.PI / 2 - OUT; // where the half round leaves the line u = 13.8
function yard(m) {
  const near = m.level > 2, fine = m.level > 1, n = near ? 24 : fine ? 14 : 7, line = [[0.55, F], [14.3, F], [14.3, 1.9], ...turn(HALF, -HALF, n), [13.8, -8], [-3.15, -8], [-3.15, F], [-2.72, F]], top = 25.27, kerb = (a, b) => { const P = B.at(a[0], a[1], 0), Q = B.at(b[0], b[1], 0), f = new Frame(P[0], P[2], Q[0] - P[0], Q[2] - P[2]), long = Math.hypot(b[0] - a[0], b[1] - a[1]); m.box(f, -0.06, long + 0.06, -0.15, 0.15, FOOT, top - 0.14, { ...STREAK, whole: true }, { back: true }); m.box(f, -0.07, long + 0.07, -0.165, 0.165, top - 0.14, top, { ...KERB, whole: true }, { back: true, under: true }); return [f, long]; };
  if (m.level < 1) return;
  for (let i = 1; i < line.length; i++) {
    const [f, long] = kerb(line[i - 1], line[i]), gap = near ? 0.13 : 0.26, k = Math.max(1, Math.round(long / gap)); if (!fine) { m.mesh.bar(f.at(0, 0, 26.27), f.at(long, 0, 26.27), 0.02, { ...BLACK, whole: true }, 3); for (let j = 0; j < Math.ceil(long / 2.2); j++) m.mesh.bar(f.at(j * 2.2, 0, top), f.at(j * 2.2, 0, 26.27), 0.02, { ...BLACK, whole: true }, 3); continue; }
    m.box(f, 0, long, -0.02, 0.02, 26.17, 26.182, BLACK, { under: true, back: true }); m.box(f, 0, long, -0.02, 0.02, 25.36, 25.372, BLACK, { under: true, back: true });
    for (let j = 0; j < k; j++) { const u = (j * long) / k, post = long > 3 ? j % Math.round(2.2 / (long / k)) === 0 : j === 0 && i % 4 === 0; m.mesh.bar(f.at(u, 0, top - 0.01), f.at(u, 0, post ? 26.33 : 26.3), post ? 0.02 : 0.009, BLACK, post ? 6 : near ? 4 : 3); }
  }
  if (!fine) return;
  for (const u of [-2.66, 0.49]) { const [x, , z] = B.at(u, F, 0); spun(m, { x, z, sides: near ? 8 : 6, rings: [[0.1, FOOT], [0.1, 25.05], [0.075, 25.1], [0.075, 26.55], [0.1, 26.58], [0.1, 26.63], [0.075, 26.66], [0.085, 26.72], [0.135, 26.78], [0.135, 26.82], [0.05, 26.9], [0.01, 26.92]], ...BLACK }); }
  for (const [u0, u1, hinge] of [[-2.56, -1.1, -2.56], [-1.07, 0.39, 0.39]]) { const s = Math.sign(u1 + u0 - 2 * hinge), k = near ? 11 : 6; for (const y of [26.16, 25.2]) m.box(B, u0, u1, F - 0.02, F + 0.02, y, y + 0.014, BLACK, { under: true, back: true }); for (let j = 0; j <= k; j++) { const u = u0 + ((u1 - u0) * j) / k; m.mesh.bar(B.at(u, F, 25.13), B.at(u, F, j === 0 || j === k ? 26.33 : 26.28), j === 0 || j === k ? 0.018 : 0.009, BLACK, near ? 5 : 3); }
    let p = B.at(hinge, F + 0.02, 25.85); for (let j = 1; j <= 5; j++) { const t = (j / 5) * (Math.PI / 2), q = B.at(hinge + s * 0.38 * (1 - Math.cos(t)), F + 0.02, 25.85 + 0.31 * Math.sin(t)); m.mesh.bar(p, q, 0.012, BLACK, 4); p = q; } }
  // concrete before the store, by its end and round the tower
  const slab = (ring) => m.flat(B, ring.map(([u, o]) => [u, o, FLOOR + 0.05]), [0, 0, 1], { ...PAVE, whole: true }); slab([[-3, 0], [-3, 4.16], [13.66, 4.16], [13.66, 0]]); slab([[L, 0], [13.66, 0], [13.66, -5.8], [L, -5.8]]); slab([[13.66, 1.8], ...turn(HALF, -HALF, n).map(([u, o]) => [u - 0.14 * Math.cos(Math.atan2(o - TO, u - TU)), o - 0.14 * Math.sin(Math.atan2(o - TO, u - TU))]), [13.66, -6.4]]);
}
export const peninnisLight = built(frame, tank, lantern, store, yard);
