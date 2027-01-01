// Rock armour: quarried boulders tipped along a shore to break the sea (St Agnes, P1092). Angular, fresh and pale, no two alike.
import { chance } from './kit.js';

// One split stone round (x, y, z), about l by w by h, turned `turn`: what is left between a dozen planes, so that every face is flat and every edge sharp. planes: 6 makes a plain block for further off.
export function splitStone(mesh, [x, y, z], [l, w, h], turn, seed, look, planes = 13) {
  const N = [], R = (k) => chance(seed * 7.31 + k * 3.17), c = Math.cos(turn), s = Math.sin(turn);
  for (const [a, b, d] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const k = N.length, n = [a + 0.5 * (R(k) - 0.5), b + 0.5 * (R(k + 20) - 0.5), d + 0.5 * (R(k + 40) - 0.5)], q = Math.hypot(...n); N.push([...n.map((v) => v / q), 0.8 + 0.2 * R(k + 60)]); }
  while (N.length < planes) { const k = N.length, a = R(k + 80) * 6.2832, b = Math.asin(R(k + 100) * 2 - 1); N.push([Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), 0.92 + 0.3 * R(k + 120)]); }
  N.forEach((n, i) => {
    const u = Math.abs(n[1]) < 0.8 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]], q = Math.hypot(...u), e = u.map((v) => v / q), g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
    let p = [[-3, -3], [3, -3], [3, 3], [-3, 3]].map(([a, b]) => [0, 1, 2].map((k) => n[k] * n[3] + e[k] * a + g[k] * b));
    N.forEach((m, j) => { if (j === i || !p.length) return; const out = [], f = (v) => v[0] * m[0] + v[1] * m[1] + v[2] * m[2] - m[3]; p.forEach((v, k) => { const o = p[(k + 1) % p.length], a = f(v), b = f(o); if (a <= 0) out.push(v); if (a < 0 !== b < 0 && a !== b) { const t = a / (a - b); out.push(v.map((r, d) => r + (o[d] - r) * t)); } }); p = out; });
    if (p.length < 3) return; const pts = p.map(([a, b, d]) => [x + (c * a * l - s * d * w) / 2, y + (b * h) / 2, z + (s * a * l + c * d * w) / 2]);
    const [A, B, C] = pts, m = [(B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])], mid = pts.reduce((t, v) => t.map((r, k) => r + v[k] / pts.length), [0, 0, 0]);
    const tone = 0.9 + 0.2 * R(i + 140); mesh.poly((mid[0] - x) * m[0] + (mid[1] - y) * m[1] + (mid[2] - z) * m[2] < 0 ? pts.reverse() : pts, { ...look, color: look.color.map((v) => Math.min(255, v * tone)) });
  });
}

// A bank of them between its crest and its foot, two lines of [x, y, z] with as many places each. size: a stone's mean length; looks: their colours; loose: how far they stand over one another; bed: what shows dark between them, if anything (not at the first end, which runs out on the beach). From further off fewer and larger ones.
export function armour(mesh, level, { crest, foot, size = 1.15, looks, loose = 0.12, bed, seed = 1 }) {
  if (level <= 0) return; const big = level < 1 ? size * (bed ? 3.4 : 2.5) : level < 2 ? size * 1.3 : size, step = big * (0.7 + 0.35 * loose), runs = crest.slice(1).map((b, i) => Math.hypot(b[0] - crest[i][0], b[2] - crest[i][2])), long = runs.reduce((a, b) => a + b, 0), at = (line, d) => { let k = 0; while (k < runs.length - 1 && d > runs[k]) d -= runs[k++]; const t = Math.min(1, d / runs[k]); return line[k].map((v, i) => v + (line[k + 1][i] - v) * t); };
  if (bed) crest.slice(1).forEach((b, i) => { if (!i) return; const low = ([x, y, z]) => [x, y - size * 0.42, z], A = low(crest[i]), B = low(b), C = low(foot[i + 1]), D = low(foot[i]), up = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]) > 0; mesh.poly(up ? [A, B, C, D] : [D, C, B, A], bed); });
  const astray = bed ? 0.95 : 0.5; // how far from its place in the rows a stone may lie
  for (let d = 0, i = 0; d <= long; d += step, i++) { const a = at(crest, d), b = at(foot, d), n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / step)); for (let j = 0; j <= n; j++) {
    const k = i * 57 + j + seed, R = (q) => chance(k * 1.93 + q), t = Math.min(1, Math.max(0, (j + 0.7 * (R(1) - 0.5)) / n)), s = big * (0.72 + 0.62 * R(2)), p = a.map((v, q) => v + (b[q] - v) * t + (q === 1 ? loose * (bed && level < 1 ? size : big) * (R(3) - 0.2 - 0.9 * Math.max(0, loose - 0.12)) : astray * step * (R(4 + q) - 0.5)));
    splitStone(mesh, p, [s * 1.15, s * (0.75 + 0.3 * R(7)), s * (0.68 + 0.3 * R(8)) * (bed && level < 1 ? 0.5 : 1)], R(9) * 6.2832, k, looks[Math.floor(R(10) * looks.length)], level > 1 ? 13 : 6);
    if (bed && level > 1 && R(12) < 0.55) { const u = s * (0.28 + 0.25 * R(13)), v = at(crest, d + step * R(14)), w = at(foot, d + step * R(14)), e = Math.min(1.04, t + R(15) / n); splitStone(mesh, v.map((c, q) => c + (w[q] - c) * e + (q === 1 ? loose * big * 0.25 : 0)), [u * 1.3, u * 0.8, u], R(16) * 6.2832, k + 0.5, looks[Math.floor(R(17) * looks.length)], 10); } // smaller ones caught among them
  } }
}
