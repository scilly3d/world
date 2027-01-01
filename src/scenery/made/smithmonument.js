// The monument to Augustus Smith on Abbey Hill, Tresco (1872): great rough blocks of granite piled to a point, white marble tablets let into three of its sides, an old bench before it and an iron rail beside it. Drawn by landmarks.js, near and far.
// Read from P178 and P179 (its south-west corner and its south side), Geograph 2734193 (its east side, 2011) and P180 (the east tablet). None of these could be placed exactly; its middle and the ground are from the laser survey, its size (8 ft at the foot, about 15 ft high) is published, and the stones' sizes follow the photographs within that.
// F: u along the bench's side from the west, o out towards the south. Judged: which way it is turned (from what each photograph has behind it, give or take 15 degrees), the whole north side, which no photograph shows, and the smallest stones.
// The tablets over the bench and on the west side can't be read in any photograph: their lines are drawn as worn lines, not words. Left out: the dark tablet low down behind the bench, which the bench hides, and two rucksacks.
import { chance } from '../kit.js';
import { Frame } from '../parts.js';
import { built, gloss, of } from '../kit/basics.js';
import { backboardBench } from '../kit/furniture.js';
import { boulderPile, greatBoulder } from '../kit/ground.js';
import { heatherCushions } from '../kit/planting.js';
import { lettering } from '../kit/lettering.js';
import { plant } from '../garden.js';
import OWN from './own.gen.js';

const AT = [-951, -4309.6], Y = 33.66, PAVED = Y - 0.035, TURN = 25 * (Math.PI / 180), F = new Frame(...AT, Math.cos(TURN), Math.sin(TURN));
const STONE = { tones: [0x706f67, 0x54534c, 0x858379, 0x767367], lichen: 0.62, soft: 0.16, fine: 0.027 }, MARBLE = of('concrete', 0xe9e9e4), WORN = gloss(0xa9a9a4, 'grey', 190), RAISED = of('concrete', 0xfafaf6), IRON = gloss(0x1d1e20, 'black', 170), PAVING = of('concrete', 0xb4afa3);

// Every course from the ground up: the front stones as P179 has them, the east ones as 2734193, the west ones as P178
const COURSES = [
  { high: 0.52, stones: [[-1.24, -0.5, 0.35, 1.17], [-0.56, 0.52, 0.4, 1.02], [0.48, 1.24, 0.3, 1.17], [0.5, 1.2, -0.82, 0.34], [0.42, 1.12, -1.15, -0.76, { tall: 0.48 }], [-1.22, -0.5, -0.5, 0.38], [-1.16, -0.4, -1.13, -0.44], [-0.45, 0.48, -1.12, -0.4]] },
  { high: 0.5, stones: [[-1.02, -0.63, 0.3, 1.0], [-0.64, -0.49, 0.45, 0.92, { tall: 0.4 }], [-0.5, 0.56, 0.35, 0.98, { lichen: 0.35, square: 2 }], [0.55, 1.0, 0.2, 0.98], [0.42, 1.02, -0.66, 0.24], [0.45, 0.98, -1.0, -0.62], [-1.03, -0.4, -0.55, 0.34], [-0.98, -0.3, -1.0, -0.5], [-0.34, 0.5, -0.99, -0.5]] },
  { high: 0.53, stones: [[-0.93, -0.67, 0.3, 0.84], [-0.68, -0.03, 0.3, 0.88, { square: 2.6 }], [-0.03, 0.94, 0.02, 0.88, { square: 2.6 }], [0.3, 0.96, -0.86, 0.04, { square: 2.6 }], [-0.92, -0.3, -0.35, 0.33], [-0.9, -0.2, -0.86, -0.32], [-0.22, 0.34, -0.85, -0.3]] },
  { high: 0.37, stones: [[-0.77, -0.36, 0.25, 0.77], [-0.38, 0.38, 0.25, 0.75, { square: 2.2, rough: 0.025, lichen: 0.25, tones: [0x7d7565, 0x877f6e, 0x716a5c] }], [0.37, 0.8, 0.02, 0.77], [0.36, 0.78, -0.42, 0.04], [0.32, 0.76, -0.78, -0.38], [-0.77, -0.25, -0.38, 0.28, { square: 2, rough: 0.03 }], [-0.77, -0.15, -0.78, -0.34], [-0.18, 0.34, -0.77, -0.3]] },
  { high: 0.45, stones: [[-0.88, 0.03, 0.05, 0.84, { tilt: 0.06, taper: 0.28 }], [0.0, 0.9, 0.0, 0.8, { tilt: -0.12, taper: 0.3 }], [0.16, 0.84, -0.72, 0.04, { taper: 0.25 }], [-0.9, -0.18, -0.74, 0.1, { tilt: 0.14, taper: 0.25 }], [-0.24, 0.24, -0.74, -0.06]] },
  { high: 0.35, stones: [[-0.6, 0.6, 0.02, 0.6, { taper: 0.22, moss: 0.4 }], [-0.1, 0.6, -0.58, 0.06, { taper: 0.25, moss: 0.4 }], [-0.62, -0.08, -0.58, 0.06, { taper: 0.25, moss: 0.4 }]] },
  { high: 0.42, stones: [[-0.42, -0.02, -0.04, 0.47], [-0.02, 0.42, -0.1, 0.47], [0.02, 0.43, -0.48, -0.08], [-0.44, 0.03, -0.48, -0.02]] },
  { high: 0.31, core: false, stones: [[-0.64, 0.64, -0.5, 0.62, { square: 0.85, tall: 0.27, tilt: 0.05, rough: 0.1, taper: 0, tones: [0x55544a, 0x43423a, 0x68665a], moss: 0.55, lichen: 0.45 }], [-0.52, 0.18, -0.9, -0.3, { tall: 0.26, square: 0.7, tilt: -0.05, taper: 0, tones: [0x55544a, 0x43423a, 0x68665a], moss: 0.55, lichen: 0.45 }]] },
  { high: 0.22, stones: [[-0.34, 0.36, -0.36, 0.34, { square: 0.7, taper: 0.15, tones: [0x55544a, 0x43423a, 0x68665a], moss: 0.55, lichen: 0.45 }]] },
  { high: 0.57, stones: [[-0.25, 0.25, -0.22, 0.22, { drop: 0.1, tall: 0.67, square: 1.2, rough: 0.11, taper: 0.24, tones: [0x55544a, 0x43423a, 0x68665a], moss: 0.55, lichen: 0.45 }]] },
  { high: 0.34, stones: [[-0.15, 0.11, -0.17, 0.11, { drop: 0.2, tall: 0.54, square: 0.9, rough: 0.1, taper: 0.35, tones: [0x55544a, 0x43423a, 0x68665a], moss: 0.55, lichen: 0.45 }]] },
];

// A tablet of white marble, its face at o of g: its middle u, its foot y, its size; lines: [half width of 1, height of 1] of writing nobody can read any more.
function tablet(m, g, u, o, y, wide, high, lines = []) {
  m.box(g, u - wide / 2, u + wide / 2, o - 0.12, o, y, y + high, MARBLE, { back: true, under: true }); if (m.level < 3) return;
  lines.forEach(([half, at], k) => { const end = (half * wide) / 2; for (let s = -end, i = 0; s < end; i++) { const l = 0.012 + 0.05 * chance(i * 2.7 + k * 9.1); m.flat(g, [[u + s, o + 0.002, y + high * at], [u + Math.min(end, s + l), o + 0.002, y + high * at], [u + Math.min(end, s + l), o + 0.002, y + high * at + 0.011], [u + s, o + 0.002, y + high * at + 0.011]], [0, 1, 0], WORN); s += l + 0.009; } });
}

function monument(m) {
  const fine = m.level > 1, near = m.level > 2, east = F.across(0, 0, 1), west = F.across(0, 0, -1);
  boulderPile(m, F, COURSES.map((c, i) => (i ? c : { ...c, stones: c.stones.map(([a, b, p, q, own]) => [a, b, p, q, { ...own, drop: 0.28, tall: 0.8 }]) })), Y, { ...STONE, cut: 0, rough: 0.085, square: 1.7, seed: 3 });
  // the tablets: over the bench, on the west side at the same height, and lower on the east side
  if (m.level < 1) return; const C3 = Y + 1.55;
  tablet(m, F, 0, 0.815, C3 + 0.07, 0.56, 0.235, [[0.94, 0.84], [0.94, 0.7], [0.94, 0.54], [0.34, 0.4], [0.96, 0.23], [0.96, 0.09]]);
  tablet(m, west, 0.02, 0.83, C3 + 0.02, 0.56, 0.31, Array.from({ length: 9 }, (_, i) => [0.9, 0.9 - i * 0.1]));
  const e = near ? 1.085 : 1.08; tablet(m, east, 0.18, e, Y + 0.64, 0.54, 0.31); if (near) for (const [name, y, high, wide] of [['smith memory', 0.262, 0.018, 0.195], ['smith name', 0.221, 0.023, 0.285], ['smith years', 0.184, 0.019, 0.13], ['smith lord', 0.141, 0.02, 0.49], ['smith died', 0.101, 0.02, 0.42], ['smith remains', 0.061, 0.02, 0.215], ['smith buryan', 0.022, 0.02, 0.2]]) { lettering(m, east, name, { mid: 0.181, o: e + 0.002, y: Y + 0.64 + y - 0.0015, high, wide, look: WORN }); lettering(m, east, name, { mid: 0.18, o: e + 0.005, y: Y + 0.64 + y, high, wide, look: RAISED }); }
  // the bench on its paving, a pinkish boulder under it
  for (let i = 0; i < (fine ? 4 : 1); i++) for (let j = 0; j < (fine ? 2 : 1); j++) { const w = fine ? 0.43 : 1.72, d = fine ? 0.42 : 0.84; m.box(F, -0.86 + i * w, -0.86 + (i + 1) * w - (fine ? 0.012 : 0), 1.22 + j * d, 1.22 + (j + 1) * d - (fine ? 0.012 : 0), Y - 0.3, PAVED + 0.02 - j * 0.035 - 0.006 * chance(i + j * 5), PAVING); }
  backboardBench(m, F, 0, 1.5, PAVED, { wide: 1.34, wood: 0x807b70 }); if (fine) greatBoulder(m, F, 0.02, 1.5, PAVED + 0.135, [0.52, 0.4, 0.36], { square: 0.8, tones: [0x8c6a5a, 0x7c5c4e, 0xa08472], lichen: 0.35, fine: 0.025, seed: 8 });
  // the rail along its east side and on past it to the north: three thin rails through round posts
  const rail = (s) => [1.8, 0.78 - s], foot = Y - 0.14, posts = [0, 1.14, 3.13]; for (const s of posts) { const [u, o] = rail(s); m.mesh.bar(F.at(u, o, foot - 0.1), F.at(u, o, foot + 0.98), near ? 0.024 : 0.03, IRON, near ? 10 : 4); if (near) m.mesh.lathe({ x: F.at(u, o, 0)[0], z: F.at(u, o, 0)[2], sides: 10, rings: [[0.024, foot + 0.95], [0.036, foot + 0.97], [0.036, foot + 1.0], [0.012, foot + 1.02]], ...IRON }); }
  for (const h of [0.93, 0.6, 0.28]) m.mesh.bar(F.at(...rail(0), foot + h), F.at(...rail(3.13), foot + h), near ? 0.014 : 0.022, IRON, near ? 8 : 4);
  if (!fine) return;
  // loose stones in the turf before it (P179), heather in flower along the rail and agapanthus by the corner (2734193)
  for (const [u, o, l, w, h = 0.1] of [[-1.1, 2.2, 0.42, 0.2], [-0.95, 2.75, 0.3, 0.18], [-0.35, 3.0, 0.5, 0.36], [-0.3, 3.45, 0.34, 0.24], [0.3, 3.3, 0.22, 0.16], [0.6, 4.0, 0.3, 0.2], [-1.7, 2.4, 0.5, 0.22], [1.0, 3.1, 0.3, 0.14], [-1.9, 1.7, 0.4, 0.3], [0.1, 4.5, 0.28, 0.2], [-0.8, 4.2, 0.36, 0.22], [1.55, 0.95, 0.42, 0.36, 0.34]]) greatBoulder(m, F, u, o, Y + h / 2 - 0.08 - Math.max(0, o - 2) * 0.05, [l, w, h], { ...STONE, turn: u * 3, square: 0.6, lichen: 0.7, seed: 20 + u * 7 + o });
  heatherCushions(m, F, [[1.95, 0.3, 0.36], [2.0, -0.2, 0.45], [2.1, -0.9, 0.5], [1.95, -1.6, 0.45], [2.45, 0.0, 0.36], [2.55, -0.9, 0.4], [1.9, -2.3, 0.4]], () => Y - 0.14, { high: 0.16, looks: [0x8a4a7a, 0x9c5a8a, 0x6d3f62, 0x55602f, 0x465229].map((h) => of('render', h)), seed: 5 });
  plant(m.mesh, OWN.gardens.smithmonument ?? [], m.level);
}
export const smithMonument = built(monument);
