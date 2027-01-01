// The concrete way at Ruin Beach, Tresco: some 120 m of slabs cast on the rocks from the bank north of the beach down to the low tide's edge, where a boat could be stepped on to when the quay is dry.
// Its line and heights are the laser survey's, which shows it as a ridge a metre and a half wide; the slabs, their colour and the two rusty rings at its end are from a visitor's photograph of 2025, whose camera's height sets their width and steps; the bend at its head and the dark bush beside it from P15 and P87, the whole from P1318.
// Judged: how long the slabs are where no photo is near, and how deep their sides go among the weed. When it was made is not known: it always lies there.
import { Maker } from '../parts.js';
import { of } from '../kit/basics.js';
import { leafMound } from '../kit/planting.js';
import { slabWay } from '../kit/quaywalls.js';

const LINE = [[-592.6, -5846.3, 5.0], [-591.6, -5843.2, 4.78], [-590.0, -5840.4, 4.48], [-587.9, -5837.5, 4.02], [-585.6, -5835.1, 3.42], [-583.6, -5832.9, 2.78], [-581.6, -5830.7, 2.28], [-579.5, -5828.5, 1.77], [-577.4, -5826.3, 1.32], [-575.2, -5824.2, 0.77], [-573.4, -5822.1, 0.47], [-571.2, -5819.8, 0.22], [-568.6, -5817.5, 0.06], [-566, -5815.5, -0.08], [-563, -5813.6, -0.2], [-559.5, -5811.9, -0.3], [-555, -5810.9, -0.36], [-550, -5810.5, -0.4], [-545, -5810.4, -0.43], [-539, -5810.5, -0.48], [-533, -5810.8, -0.52], [-529, -5811.1, -0.5], [-525, -5811, -0.4], [-521, -5810.6, -0.31], [-517.5, -5810.1, -0.33], [-514, -5809.3, -0.4], [-509.5, -5807.7, -0.46], [-505, -5805.9, -0.44], [-501, -5803.9, -0.44], [-497.3, -5801.5, -0.46, 1], [-494, -5799, -0.42, 1.3], [-491.9, -5796.6, -0.42, 1.7], [-490.3, -5794.1, -0.82, 2.0], [-488.9, -5791.7, -1.24, 1.8], [-487.5, -5789.3, -1.42, 1.6]].map(([x, z, y, down = 0.8]) => [x, z, y, down]);
const DARK = [0x2f3f1f, 0x3a4c24, 0x283619, 0x465a2c].map((h) => of('render', h));
const LONG = 122, RUST = of('concrete', 0x6a3526);
export const BUSH = { x: -594.4, z: -5836.1, u: [1, 0], a: 2, b: 2 }; // the round bush beside its head: the grass keeps off it
export const RUIN_BEACH_WAY = [-540, -5815];
export function ruinBeachWay(mesh, level, b, Make = Maker) {
  const m = new Make(mesh, level), { at, long } = slabWay(m, LINE, { wide: (s) => 0.7 - 0.13 * Math.max(0, Math.min(1, (s - LONG + 10) / 10)), slabs: [1.3, 3.2], level: (s) => Math.max(0, Math.min(1, (s - LONG + 16) / 6)), stain: { much: 1.5, tide: [-2.3, -1.0], slime: 0x3b4020, brown: 0x6a5638 }, seed: 7 });
  leafMound(m, [BUSH.x, BUSH.z, 4.4], 2.9, 3.5, { looks: DARK, many: 420, size: 0.15, core: 0.88, afar: DARK.slice(0, 3).map((l) => ({ ...l, whole: true })), seed: 3 }); // the round dark bush beside its head
  if (m.level < 2) return; // the rings that boats are made fast to, lying on its last slab (2025)
  for (const side of [-0.42, 0.4]) { const [x, z, y, , a, c] = at(long - 0.35), X = x - c * side, Z = z + a * side, n = m.level > 2 ? 12 : 6, r = 0.085, top = y + 0.05, P = Array.from({ length: n + 1 }, (_, i) => { const e = (i * 6.2832) / n; return [X + r * Math.cos(e), top + 0.03 * Math.sin(e + side * 9), Z + r * Math.sin(e)]; }); for (let i = 0; i < n; i++) m.mesh.bar(P[i], P[i + 1], 0.02, RUST, m.level > 2 ? 7 : 4); m.mesh.bar([X + r, top - 0.1, Z], [X + r, top + 0.035, Z], 0.03, RUST, 6); }
}
