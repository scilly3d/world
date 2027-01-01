// Field walls, sea walls and the Garrison's walls from public/scenery/walls.json (tools/scenery/walls.py):
// [kind, x, z, top, foot, width, ...] in decimetres, five numbers a post. Kind 1 is faced, low ground on its right; kind 2 is the same
// with turf and ivy grown over its top in a low bank, down to the ground behind it (the Garrison's from Hugh House to the gate: P44, P1535).
import { lin } from './buildings.js';
import { LAYER } from './textures.js';
import { BANK } from './wallbank.js';

// Field walls are grey with lichen and half grown over, and their tops are turf and ivy: from the air they are darker than the fields.
// Near by their stones are drawn one by one (fieldwalls.js) and this is only the dark inside of them: HEART tells material.js to draw it in,
// and `face` which way for each corner: inwards along x and z, and TOP_ more on the first at the top, which also sinks.
export const HEART = 255, TOP_ = 10;
const DRY = { layer: LAYER.dry, color: lin(0x827d6c), door: HEART }, TOP = { layer: LAYER.dry, color: lin(0x5d6440), door: HEART }, FACED = { layer: LAYER.squared, color: lin(0xb9ac97) }, GROWN = { layer: LAYER.limewash, color: lin(0x6e6138) }, CAP = { layer: LAYER.concrete, color: lin(0xa39c8d) };

const LONGEST = 12; // m: of a piece of field wall, as how far it is drawn in goes by how far off its corners are

const bank = ({ hi: [a, b] }, k) => { const [t, up] = BANK[k]; return [a[0] + (b[0] - a[0]) * t, a[1] + up, a[2] + (b[2] - a[2]) * t]; };

export function addWall(m, row) {
  const faced = row[0] >= 1, grown = row[0] === 2, P = [];
  for (let i = 1; i < row.length; i += 5) {
    const q = row.slice(i, i + 5).map((v) => v / 10), p = P.at(-1), parts = !faced && p ? Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / LONGEST) : 1;
    for (let k = 1; k < parts; k++) P.push(q.map((v, n) => p[n] + ((v - p[n]) * k) / parts));
    P.push(q);
  }
  const n = P.length, look = faced ? FACED : DRY;
  let run = 0; const inward = new Map();
  const side = P.map(([x, z, top, foot, w], i) => { // the wall's edges at a post, square to the way it runs there
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if (i) run += Math.hypot(x - a[0], z - a[1]);
    const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, h = w / 2, lean = faced ? (top - foot) * 0.05 : 0.06;
    const end = i === 0 ? 1 : i === n - 1 ? -1 : 0, ex = ((b[0] - a[0]) / L) * end, ez = ((b[1] - a[1]) / L) * end; inward.set(i, [[ex - nx, ez - nz], [ex + nx, ez + nz]]);
    return { run, hi: [[x + nx * h, top, z + nz * h], [x - nx * h, top, z - nz * h]], lo: [[x + nx * (h + lean), foot, z + nz * (h + lean)], [x - nx * (h + lean), foot, z - nz * (h + lean)]] };
  });
  // corners: [post, side, whether at the top], in the order of the points
  const poly = (points, look, corners) => { const at = m.vertices; m.poly(points, look); if (!faced && m.vertices > at) corners.forEach(([i, k, top], j) => { const [x, z] = inward.get(i)[k]; m.face[(at + j) * 2] = x + (top ? TOP_ : 0); m.face[(at + j) * 2 + 1] = z; }); };
  for (let i = 1; i < n; i++) {
    const p = side[i - 1], q = side[i], uv = (r) => [Math.abs(r[0] - p.hi[0][0]) + Math.abs(r[2] - p.hi[0][2]) < Math.abs(r[0] - q.hi[0][0]) + Math.abs(r[2] - q.hi[0][2]) ? p.run : q.run, r[1]];
    const round = (k) => [[i - 1, k, false], [i - 1, k, true], [i, k, true], [i, k, false]];
    poly([p.lo[0], p.hi[0], q.hi[0], q.lo[0]].reverse(), { ...look, uv }, round(0).reverse());
    poly([p.lo[1], p.hi[1], q.hi[1], q.lo[1]], { ...look, uv }, round(1));
    if (grown) for (let k = 1; k < BANK.length; k++) m.poly([bank(p, k - 1), bank(p, k), bank(q, k), bank(q, k - 1)].reverse(), { ...GROWN, uv: (r) => [r[0], r[2]] });
    else poly([p.hi[0], p.hi[1], q.hi[1], q.hi[0]].reverse(), { ...(faced ? CAP : TOP), uv: (r) => [r[0], r[2]] }, [[i - 1, 0, true], [i - 1, 1, true], [i, 1, true], [i, 0, true]].reverse());
  }
  for (const [e, way] of [[side[0], 0], [side[n - 1], 1]]) { const f = [e.lo[0], e.lo[1], e.hi[1], e.hi[0]], j = way * (n - 1), c = [[j, 0, false], [j, 1, false], [j, 1, true], [j, 0, true]]; poly(way ? f.reverse() : f, look, way ? c.reverse() : c); }
}
