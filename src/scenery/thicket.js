// Wild growth against a house or along a lane, for close to: a bank of bracken whose fronds lap over each other and arch down to the ground, small oval leaves at its foot, long grass, an airy shrub one can see through.
// First made for The Forge, Bryher (P1082). Leaves are one-sided where only one side can be seen, half the triangles of garden.js's. All sizes are metres, in a Frame: u along, o out, y up. No three.js.
import { sways } from './sway.js';
import { leafy } from '../app/air.js';
import { chance } from './kit.js';
import { noise, sheet } from './hewn.js';
import { lin } from './looks.js';
import { LAYER } from './textures.js';

const leaf = (hex) => ({ layer: LAYER.render, color: lin(hex).map((v, i) => v * leafy[i] * 1.15) }), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
export const FROND = [0x3f6a2b, 0x4b7a30, 0x5a8a38, 0x35602a, 0x679440].map(leaf), BRAMBLE = [0x4e7a30, 0x5c8a38, 0x3d6828, 0x6d9640, 0x476f2c].map(leaf), GRASS = [0x6f9a34, 0x7fae3c, 0x5f8a2e, 0x8cb548, 0x6b8f3a].map(leaf);
const HULL = leaf(0x3a5529), world = (f, [a, b, c]) => [f.t[0] * a + f.n[0] * b, c, f.t[1] * a + f.n[1] * b];

// One frond from p [u, o, y], towards `turn` (0 along u, a quarter turn out along o), `long`; rise: how steeply it starts, fall: how far it has turned over at its tip, radians.
export function frond(m, f, p, { turn, long, rise = 1.15, fall = 1.9, shade = 1, pairs = 15, once = false, seed = 1, looks = FROND }) {
  const c = Math.cos(turn), s = Math.sin(turn), n = 7, line = [p], look = looks[Math.floor(chance(seed * 5.1) * looks.length)], bend = 0.5 * (chance(seed * 2.3) - 0.5), dirs = []; let q = p;
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, e = rise - fall * k ** 1.25, d = [c * Math.cos(e) - s * bend * k, s * Math.cos(e) + c * bend * k, Math.sin(e)], l = long / n; dirs.push(d); q = q.map((v, j) => v + d[j] * l); line.push(q); }
  const on = (k) => { const t = Math.min(n - 1e-6, Math.max(0, k * n)), i = Math.floor(t); return [mix(line[i], line[i + 1], t - i), dirs[i]]; }, W = (v) => f.at(...v);
  for (let i = 0; i < n; i += 2) { const a = line[i], b = line[Math.min(n, i + 2)], w = 0.0045; m.mesh.blade([W([a[0] - s * w, a[1] + c * w, a[2]]), W([a[0] + s * w, a[1] - c * w, a[2]]), W([b[0], b[1], b[2]])], world(f, [c * 0.3, s * 0.3, 0.9]), looks[2], [0.75 * shade, 0.75 * shade, shade]); }
  for (let j = 0; j < pairs; j++) {
    const t = (j + 0.6) / pairs, k = 0.2 + 0.8 * t, [b, d] = on(k), w = long * 0.27 * Math.min(1, 0.6 + t * 2.6) * (1 - t) ** 0.85 + 0.012, half = (long * 0.8 * 0.5) / pairs * (pairs < 8 ? 1.7 : 1.08), up = unit([-d[2] * c, -d[2] * s, Math.hypot(d[0], d[1]) + 0.25]), dark = shade * (0.55 + 0.5 * k + 0.2 * (chance(seed * 9 + j) - 0.5));
    for (const g of [1, -1]) { // a leaflet: narrow at the stalk, widest soon after, drawn out to a point, sloping forward and hanging a little
      const r = chance(seed + j * 3 + g), hang = 0.2 + 0.3 * r, side = [-s * g, c * g, 0], to = (x, y) => b.map((v, i) => v + side[i] * w * x * 0.94 + d[i] * (w * x * 0.42 + half * y) - (i === 2 ? w * hang * x * x : 0)), N = world(f, unit([up[0] + side[0] * (0.1 + 0.3 * r), up[1] + side[1] * (0.1 + 0.3 * r), up[2]])), sh = [dark * 0.62, dark * 0.95, dark * (1.1 + 0.3 * r), dark * 0.95], pts = [to(0, -0.3), to(0.3, -0.98), to(1, 0.15), to(0.26, 0.9)];
      if (once && g < 0) { pts.reverse(); sh.reverse(); } m.mesh.blade(pts.map(W), N, look, sh, once);
    }
  }
}

// Oval leaves lying outward on something: at p, facing `out` [u, o, y], `size` long
export function oval(m, f, p, out, size, look, shade, seed, both = false, plain = false) { // plain: four corners and not six, for leaves seen small or by the thousand
  const n = unit(out), a = chance(seed) * 6.28318, h = Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], x = unit([h[1] * n[2] - h[2] * n[1], h[2] * n[0] - h[0] * n[2], h[0] * n[1] - h[1] * n[0]]), y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]], at = (r, t, z = 0) => f.at(...p.map((v, i) => v + (x[i] * (Math.cos(a) * r - Math.sin(a) * t) + y[i] * (Math.sin(a) * r + Math.cos(a) * t) + n[i] * z) * size));
  const N = world(f, unit([n[0] + 0.5 * (chance(seed + 3) - 0.5), n[1] + 0.5 * (chance(seed + 4) - 0.5), n[2] + 0.35])); if (plain) { m.mesh.blade([at(0.5, 0.32, 0.04), at(1, 0, -0.1), at(0.42, -0.32, 0.04), at(0, 0)], N, look, [0.95, 1.1, 1.05, 0.75].map((v) => v * shade), !both); return; } const P = [at(0, 0), at(0.3, -0.32, 0.05), at(0.72, -0.24, 0.02), at(1, 0, -0.12), at(0.72, 0.24, 0.02), at(0.3, 0.32, 0.05)]; m.mesh.blade(P.reverse(), N, look, [0.9, 1, 1.15, 1, 0.9, 0.7].map((v) => v * shade), !both);
}

// A stand of bracken from its foot, `front` [[u, o], ...], to where it meets a wall, `back` [[u, o, height of its top], ...], as many of each. floor: (u, o) => the ground's height there.
// Every frond has its own stem out of the ground, and between them there is only what is there in life: stems, last year's dead bracken, the earth and the wall behind (Andy, 2027-01-01: nothing faked inside;
// "if we see through them, it's because ferns would be see through in real life"). What is low down is darker because less of the sky reaches it.
// fronds, leaves: how many to a square metre of it; size: a frond's length; low: how far up the stand the oval leaves climb, 0 to 1; fine: its fronds cut fine (else fewer leaflets, for a side hardly seen).
// eye: fronds higher than this over the stand's foot are seen from below too; stalks: bare dead stems among the live ones to a metre of its foot; litter: dead leaves and small green ones strewn out from there.
const SOIL = lin(0x4a3826), MOULD = lin(0x6b5335), DEAD = [0x6f5f46, 0x5a4c38, 0x857354, 0x4b4032].map((c) => ({ layer: LAYER.render, color: lin(c) })), STALK = [0x6f7a38, 0x86683a, 0x5b6c32].map((c) => ({ layer: LAYER.render, color: lin(c) }));
const open = (under) => 1 / (1 + 1.1 * Math.max(0, under)); // how much of the sky's light is left this far under the top of the leaves, in metres
export function bank(m, f, { front, back, floor, fronds = 26, leaves = 260, size = 0.9, low = 0.3, fine = true, shade = 1, eye = 0.9, stalks = 0, litter = 0, seed = 1 }) {
  const near = m.level > 2, legs = front.length - 1; let i = seed * 100;
  const skin = (k, t, v) => { const p = mix(front[k - 1], front[k], t), q = mix(back[k - 1], back[k], t), g = floor(...p), r = mix(p, q, v), lump = 0.1 * Math.sin(r[0] * 2.3 + r[1] * 1.7 + seed) + 0.07 * Math.sin(r[0] * 5.1 - r[1] * 4.3); return [r[0], r[1], Math.max(floor(r[0], r[1]) - 0.05, g + (q[2] - g) * Math.sin(Math.min(1, v * 1.15) * 1.5708) ** 0.85 + lump * v)]; };
  const stem = (p, q, w, look, c) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; for (const [x, y] of near ? [[-dy / l, dx / l], [dx / l, dy / l]] : [[-dy / l, dx / l]]) m.mesh.blade([f.at(p[0] - x * w, p[1] - y * w, p[2]), f.at(p[0] + x * w, p[1] + y * w, p[2]), f.at(q[0] + x * w * 0.6, q[1] + y * w * 0.6, q[2]), f.at(q[0] - x * w * 0.6, q[1] - y * w * 0.6, q[2])], world(f, unit([-y, x, 0.4])), look, [0.6 * c, 0.6 * c, c, c]); };
  for (let k = 1; k <= legs; k++) {
    const [A, B, C, D] = [front[k - 1], front[k], back[k - 1], back[k]], N = [B[1] - A[1], A[0] - B[0]], s = Math.sign(N[0] * ((A[0] + B[0] - C[0] - D[0])) + N[1] * ((A[1] + B[1] - C[1] - D[1]))) || 1, L = Math.hypot(...N), out = [(N[0] * s) / L, (N[1] * s) / L], deep = Math.hypot((A[0] + B[0] - C[0] - D[0]) / 2, (A[1] + B[1] - C[1] - D[1]) / 2), rise = (C[2] + D[2]) / 2 - floor(...A), area = L * (deep + rise) * 0.8;
    if (m.level < 2) { const rows = m.level < 1 ? 1 : 3; for (let a = 0; a < rows; a++) { const P = [skin(k, 0, a / rows), skin(k, 1, a / rows), skin(k, 1, (a + 1) / rows), skin(k, 0, (a + 1) / rows)], v = a / rows; m.flat(f, P, [out[0] * (1.1 - v), out[1] * (1.1 - v), 0.3 + v], { ...HULL, color: HULL.color.map((c) => c * (0.75 + 0.5 * v) * (0.8 + 0.4 * chance(a * 3 + k * 7))) }); } continue; } // from far off its outside alone
    const w = Math.atan2(out[1], out[0]), many = Math.round(area * fronds * (near ? 1 : 0.45));
    // the earth under it, brown with leaf mould, its edge running in and out
    { const nu = Math.max(1, Math.round(L / (near ? 0.25 : 0.8))), nv = near ? Math.max(2, Math.round(deep / 0.3)) : 2; sheet(m, f, nv, nu, (a, b) => { const t = b / nu, v = a / nv, r = mix(mix(A, B, t), mix(C, D, t), 0.06 + 0.22 * noise((A[0] + (B[0] - A[0]) * t) / 0.3 + 30, (A[1] + (B[1] - A[1]) * t) / 0.3 + 30, seed) * (1 - v) + 0.94 * v * (1 - 0.06)); return [r[0], r[1], floor(r[0], r[1]) + (a ? 0.035 : -0.03)]; }, (a, b, [u, o]) => mix(SOIL, MOULD, noise(u / 0.14 + 50, o / 0.14 + 50, 51)).map((c) => c * (0.8 + 0.3 * noise(u / 0.05 + 50, o / 0.05 + 50, 52)) * open(skin(k, b / nu, a / nv)[2] - floor(u, o))), { out: [0, 0, 1] }); }
    for (let e = 0; e < many; e++, i++) {
      const t = chance(i * 1.31 + 2), v = chance(i * 2.17 + 5) ** 0.95, top = skin(k, t, v), under = e % 3 === 0, g = floor(top[0], top[1]), H = Math.max(0.16, (top[2] - g) * (under ? 0.35 + 0.4 * chance(i * 7.9) : 0.9 + 0.2 * chance(i * 7.9))), long = Math.min(H / 0.3, size * (0.75 + 0.55 * chance(i * 3.7)) * (near ? 1 : 1.25)), rising = 0.7 + 0.5 * chance(i * 1.9), y = Math.max(0.02, H - long * 0.14);
      const turn = w + (v < 0.75 ? 3.4 : 2.3) * (chance(i * 4.9) - 0.5), lean = 0.22 * y, p = [top[0], top[1], g + y], foot = [top[0] - Math.cos(turn) * lean, top[1] - Math.sin(turn) * lean, g - 0.03], lit = shade * (0.35 + 0.75 * open(top[2] - g - H)) * (0.85 + 0.3 * chance(i * 6.1));
      if (y > 0.06) stem(foot, p, near ? 0.0055 : 0.008, STALK[under ? 1 : i % 3], lit * 0.9 * (0.35 + 0.65 * open(top[2] - g - y)));
      frond(m, f, p, { turn, long, rise: rising, fall: 1.35 + 0.8 * chance(i * 2.9), shade: lit, once: p[2] - floor(...A) < eye, pairs: near ? (under ? 10 : fine ? 17 : 13) : 6, seed: i });
    }
    if (!near) continue;
    // last year's fronds lying brown between the stems, and single dead leaves
    for (let e = 0; e < L * deep * 9; e++, i++) { const t = chance(i * 1.43 + 1), v = 0.05 + 0.9 * chance(i * 2.57 + 3), [u, o, y] = skin(k, t, v), g = floor(u, o), on = Math.min(0.3, (y - g) * 0.3) * chance(i * 8.1) ** 2; frond(m, f, [u, o, g + 0.045 + on], { turn: chance(i * 4.1) * 6.28318, long: size * (0.45 + 0.4 * chance(i * 3.3)), rise: 0.12, fall: 0.3 + 0.35 * (on > 0.1), shade: (0.35 + 0.65 * open(y - g)) * (0.8 + 0.4 * chance(i * 5.1)), pairs: 8, once: true, seed: i, looks: DEAD }); }
    for (let e = 0; e < L * deep * 45; e++, i++) { const [u, o, y] = skin(k, chance(i * 1.67 + 1), 0.03 + 0.95 * chance(i * 2.39 + 3)), g = floor(u, o); oval(m, f, [u, o, g + 0.05], [0.7 * (chance(i * 5.3) - 0.5), 0.7 * (chance(i * 6.1) - 0.5), 1], 0.05 + 0.05 * chance(i * 7.3), DEAD[i % 4], (0.3 + 0.7 * open(y - g)) * (0.7 + 0.5 * chance(i * 8.9)), i, false, true); }
    for (let e = 0; e < area * leaves * low; e++, i++) { const v = low * chance(i * 2.71) ** 1.5, p = skin(k, chance(i * 1.37 + 4), v), d = 0.35 * chance(i * 1.9) ** 2, far = 0.12 * (chance(i * 4.1) - 0.3); oval(m, f, [p[0] + out[0] * far, p[1] + out[1] * far, Math.max(floor(p[0], p[1]) + 0.01, p[2] - d + 0.07 * chance(i * 3.3))], [out[0] * (1 - v) + 0.7 * (chance(i * 5.7) - 0.5), out[1] * (1 - v) + 0.7 * (chance(i * 7.7) - 0.5), 0.35 + v], 0.045 + 0.05 * chance(i * 1.7), BRAMBLE[i % 5], (0.5 + 0.65 * chance(i * 8.3)) * (v > 0.35 ? 0.62 : 1) * open(d), i, false, i % 3 > 0); }
    for (let e = 0; e < L * stalks; e++, i++) { const [u, o, y] = skin(k, chance(i * 1.53 + 6), 0.02 + 0.3 * chance(i * 2.3)), g = floor(u, o), h = (0.3 + 0.4 * chance(i * 3.1)) * Math.min(1, rise), a = chance(i * 4.7) * 6.28318, d = 0.25 * h * chance(i * 5.7); stem([u, o, g - 0.02], [u + Math.cos(a) * d, o + Math.sin(a) * d, g + h], 0.0045 + 0.003 * chance(i * 5.9), STALK[i % 3], (0.5 + 0.6 * chance(i * 6.7)) * (0.5 + 0.5 * open(y - g))); }
    for (let e = 0; e < L * litter; e++, i++) { const r = chance(i * 2.9), green = e % 3 === 0, d = -0.28 + 0.62 * r ** (green ? 1.5 : 1.15), p = mix(A, B, chance(i * 1.59 + 7)), u = p[0] + out[0] * d, o = p[1] + out[1] * d; oval(m, f, [u, o, floor(u, o) + 0.012 + (green ? 0.05 * chance(i * 3.7) * (1 - r) : 0)], [0.5 * (chance(i * 5.3) - 0.5), 0.5 * (chance(i * 6.1) - 0.5), 1], (green ? 0.05 : 0.04) * (0.6 + 0.8 * chance(i * 7.3)), green ? BRAMBLE[i % 5] : DEAD[i % 4], 0.6 + 0.5 * chance(i * 8.9), i, false, true); }
  }
}

// A low mound of bramble or ivy at u, o: r across, high. Stems from its foot and leaves all through it, darker the deeper they sit; nothing else inside (see `bank`)
export function mound(m, f, { u, o, floor, r, high, size = 0.07, looks = BRAMBLE, many = 620, seed = 1, shade = 1 }) {
  const near = m.level > 2, y = floor(u, o) - 0.05, R = (a) => r * (0.88 + 0.2 * Math.sin(a * 2 + seed) + 0.1 * Math.sin(a * 5 + seed * 3)), at = (a, b, k = 1) => [u + Math.cos(a) * Math.cos(b) * R(a) * k, o + Math.sin(a) * Math.cos(b) * R(a) * k, y + Math.sin(b) * high * k * (1 + 0.14 * Math.sin(a * 3 + seed))];
  if (m.level < 2) { for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const a = (i / 5) * 6.28318, b = ((i + 1) / 5) * 6.28318, c = j * 0.785, d = (j + 1) * 0.785; m.flat(f, j ? [at(a, c), at(b, c), at(a, d)] : [at(a, c), at(b, c), at(b, d), at(a, d)], [Math.cos(a + 0.3), Math.sin(a + 0.3), 0.4 + j], HULL); } return; }
  const n = many * r * (r + high) * (near ? 1.75 : 0.45), deep = Math.min(r, high);
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + seed, b = Math.asin(chance(i * 1.9 + seed)), k = i % 5 < 3 ? 0.74 + 0.34 * chance(i * 3.1) : 0.3 + 0.5 * chance(i * 3.1), p = at(a, b, k), dark = 1 / (1 + 2.6 * Math.max(0, 0.95 - k) * (0.5 + deep));
    oval(m, f, p, [Math.cos(a) * Math.cos(b) + 0.6 * (chance(i * 5.3) - 0.5), Math.sin(a) * Math.cos(b) + 0.6 * (chance(i * 7.9) - 0.5), Math.sin(b) + 0.3], size * (0.65 + 0.7 * chance(i * 2.3)) * (near ? (k < 0.74 ? 1.25 : 1) : 2), looks[i % looks.length], shade * dark * (0.5 + 0.35 * Math.sin(b) + 0.4 * chance(i * 4.1)), i + seed, false, !near || k < 0.74 || i % 2 > 0);
  }
  for (let i = 0; i < (near ? 14 + 40 * r * r : 6); i++) { const a = i * 2.39996 + seed * 2, b = 0.25 + 1.2 * chance(i * 2.7 + seed), q = at(a, b, 0.95), g = at(a + 0.8 * (chance(i * 3.3) - 0.5), 0, 0.55 * chance(i * 4.9)), c = [(q[0] + g[0]) / 2, (q[1] + g[1]) / 2, g[2] + (q[2] - g[2]) * 0.68]; m.mesh.bar(f.at(...g), f.at(...c), near ? 0.006 : 0.01, STALK[i % 3], 3); m.mesh.bar(f.at(...c), f.at(...q), near ? 0.004 : 0.008, STALK[i % 3], 3); }
}

// Long grass over a ring [[u, o], ...]: many blades to a square metre, high from and to; thin: 0 to 1, how patchy; fine: each blade bends with its full width, for grass seen from a metre or two (without it a bent blade is drawn as one wide leaf)
export function sward(m, f, { ring, floor, many = 420, high = [0.08, 0.2], wide = 0.007, thin = 0.35, looks = GRASS, fine = false, seed = 1 }) {
  if (m.level < 3) return; const us = ring.map((p) => p[0]), os = ring.map((p) => p[1]), u0 = Math.min(...us), o0 = Math.min(...os), w = Math.max(...us) - u0, h = Math.max(...os) - o0, inside = (u, o) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [p, q] = ring[j]; if (b > o !== q > o && u < ((p - a) * (o - b)) / (q - b) + a) c = !c; } return c; };
  for (let i = 0; i < w * h * many; i++) {
    const u = u0 + w * chance(i * 1.13 + seed), o = o0 + h * chance(i * 2.57 + seed * 3); if (!inside(u, o) || 0.5 + 0.25 * Math.sin(u * 7.1 + o * 3.3 + seed) + 0.25 * Math.sin(o * 8.3 - u * 4.1) < thin + 0.25 * (chance(i * 4.7) - 0.5)) continue;
    const l = high[0] + (high[1] - high[0]) * chance(i * 3.9) ** 1.4, a = chance(i * 5.9) * 6.28318, c = Math.cos(a), s = Math.sin(a), lean = 0.15 + 0.5 * chance(i * 7.3), y = floor(u, o) - 0.01, x = wide * (0.7 + 0.8 * chance(i * 6.7)), p = (r, z, e) => f.at(u + c * r - s * e, o + s * r + c * e, y + z), look = looks[i % looks.length], k = 0.75 + 0.45 * chance(i * 8.9);
    const up = world(f, unit([c * 0.4, s * 0.4, 0.85])), rooted = m.mesh.vertices;
    if (fine) { const a = p(l * lean * 0.5, l * 0.62, -x * 0.7), b = p(l * lean * 0.5, l * 0.62, x * 0.7); m.mesh.blade([p(0, 0, -x), p(0, 0, x), b, a], up, look, [0.45 * k, 0.45 * k, 0.9 * k, 0.9 * k]); m.mesh.blade([a, b, p(l * lean * 1.25, l * 0.95, 0)], up, look, [0.9 * k, 0.9 * k, 1.15 * k]); }
    else m.mesh.blade([p(0, 0, -x), p(0, 0, x), p(l * lean * 0.5, l * 0.62, x * 0.7), p(l * lean * 1.25, l * 0.95, 0)], up, look, [0.45 * k, 0.45 * k, 0.9 * k, 1.2 * k]);
    sways(m.mesh, rooted, p(0, 0, 0), 0.95, l);
  }
}

// An open shrub or small tree with the sky between its branches: from `at` [u, o], `stems` [[turn, lean from upright, length], ...], each forking `forks` times, small leaves in sprays at the ends.
export function airy(m, f, { at: [u, o], floor, stems, forks = 4, thick = 0.035, bark, looks, size = 0.055, spray = 11, leafy: green = 2, seed = 1 }) {
  const near = m.level > 2, fine = m.level > 1; let i = seed * 50;
  const grow = (p, d, long, r, k) => {
    const q = p.map((v, j) => v + d[j] * long); if (near || k > forks - 2) m.mesh.bar(f.at(...p), f.at(...q), r, bark, k > forks - 2 && near ? 5 : 3);
    if (k <= green && (near || k === 1)) for (let e = 0; e < (near ? spray : 4); e++) { const t = chance(++i * 1.7), c = p.map((v, j) => v + d[j] * long * (0.15 + 0.95 * t) + (near ? 0.13 : 0.2) * (chance(i * (2.3 + j)) - 0.5)); oval(m, f, c, [chance(i * 3.1) - 0.5, chance(i * 4.3) - 0.5, 0.25 + 0.5 * chance(i * 5.9)], size * (0.7 + 0.7 * chance(i * 6.1)) * (near ? 1 : 2.3), looks[i % looks.length], 0.6 + 0.6 * chance(i * 7.7), i, true, true); }
    if (k > 1) for (const g of k > 2 ? [1, -1, 0] : [1, -1]) { i++; const a = g * (0.35 + 0.35 * chance(i * 2.9)), b = 0.75 * (chance(i * 3.7) - 0.45), c = Math.cos(a), s = Math.sin(a); grow(q, unit([d[0] * c - d[1] * s + 0.25 * (chance(i * 4.7) - 0.5), d[0] * s + d[1] * c + 0.25 * (chance(i * 5.3) - 0.5), d[2] * (1 - Math.abs(b) * 0.4) + b * 0.45]), long * (0.62 + 0.25 * chance(i * 6.7)), r * 0.62, k - 1); }
  };
  if (fine) stems.forEach(([turn, lean, long]) => grow([u, o, floor(u, o) - 0.05], [Math.cos(turn) * Math.sin(lean), Math.sin(turn) * Math.sin(lean), Math.cos(lean)], long, thick, forks));
}
