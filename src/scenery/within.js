// What is inside a shrub: its own stems, and more of its leaves, larger and with less light on them the deeper they sit. They stand where a dark lump used to be, which showed between the leaves
// (Andy, 2027-01-01, of ferns: "I kinda don't think we should be faking it like this"; then: "remove the dark middles of shrubs").
import { LAYER } from './textures.js';
import { lin } from './parts.js';

const rand = (n) => { const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
const BARK = { layer: LAYER.render, color: lin(0x6b5a44), whole: true };

// at: (a, v, k) => the point [x, y, z] of the shrub's outside in the direction a (0 to 2 pi), v up it (0 its foot, 1 its top; for a ball -1 to 1), drawn in to k of the way from its middle; r, h: how far across from its middle
// and how high it is; root: where its stems come out of the ground, none for a head whose stems are made elsewhere; looks: its leaves' colours; leaf: how long one of its outer leaves is; out: how near the
// outside these begin, 0 to 1; full: how many times as many; ball: closed underneath too; stems: false for a part of a tree, whose own limbs carry it.
export function within(mesh, at, r, h, { root, looks, leaf = 0.06, out = 0.86, full = 1, ball = false, seed = 1, stem = BARK, shade = 1, stems = true }) {
  const long = Math.min(leaf * 2.6, Math.max(leaf * 1.9, 0.12 * Math.min(r, h))), n = Math.min(2600, Math.round((full * 12 * r * h) / long ** 2)) + 6, mid = at(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + seed, v = ball ? 1 - (2 * (i + 0.5)) / n : rand(seed + i * 1.9), k = out * (0.25 + 0.75 * Math.sqrt(rand(seed * 3 + i * 3.1))), p = at(a, v, k), deep = (1 - k) * Math.min(r, h), l = long * (0.7 + 0.6 * rand(seed + i * 5.3)), t = 6.28318 * rand(seed + i * 7.7), up = 0.15 + 0.7 * rand(seed + i * 2.3);
    // it lies turned any way, its tip mostly outwards and up
    const d = [Math.cos(a) * 0.7 + Math.cos(t), up, Math.sin(a) * 0.7 + Math.sin(t)], q = Math.hypot(...d), g = d.map((c) => (c / q) * l), s = [-Math.sin(t) * l * 0.3, 0.12 * l * Math.cos(t * 3), Math.cos(t) * l * 0.3], e = (shade * (0.3 + 0.4 * (ball ? (v + 1) / 2 : v)) * (0.8 + 0.4 * rand(seed + i * 9.1))) / (1 + 3.5 * deep);
    mesh.blade([p, [p[0] + g[0] * 0.5 + s[0], p[1] + g[1] * 0.5 + s[1], p[2] + g[2] * 0.5 + s[2]], [p[0] + g[0], p[1] + g[1], p[2] + g[2]], [p[0] + g[0] * 0.5 - s[0], p[1] + g[1] * 0.5 - s[1], p[2] + g[2] * 0.5 - s[2]]], [Math.cos(a) * 0.6, 0.8, Math.sin(a) * 0.6], looks[Math.floor(rand(seed + i * 4.3) * looks.length)], [e * 0.8, e, e * 1.15, e]);
  }
  if (!stems) return; const from = root ?? mid, thick = Math.min(0.03, 0.005 + 0.008 * Math.min(r, h)), m = Math.min(26, 6 + Math.round(9 * r));
  for (let i = 0; i < m; i++) { // each bends once: up first, then out to the leaves
    const a = i * 2.39996 + seed * 2, tip = at(a, ball ? 0.9 - (1.6 * i) / m : 0.35 + 0.6 * rand(seed + i * 3.7), 0.9), w = 0.12 * r * rand(seed + i * 6.1), b = [from[0] + Math.cos(a) * w, from[1], from[2] + Math.sin(a) * w], c = [0, 1, 2].map((j) => b[j] + (tip[j] - b[j]) * (j === 1 && !ball ? 0.62 : 0.42));
    mesh.bar(b, c, thick, stem, 3); mesh.bar(c, tip, thick * 0.6, stem, 3);
  }
}
