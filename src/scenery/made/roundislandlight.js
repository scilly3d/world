// Round Island Lighthouse (1887): the white tower with its diamond-barred lantern, standing in the corner of the keepers' block (roundisland.js). Drawn by landmarks.js, near and far.
// Its sizes and the places of its windows are read from P55, P56 and P1613 with the cameras solved for the station: the three agree within 20 cm. What things look like close to: Geograph 6407527 (2003); P965 and 3446258 from further off.
// Angles go round the tower's axis from east through south. The great lens the 2003 photograph shows has gone since; the lantern holds the small lamp on a stand seen in P55, P56 and P965.
// Judged: the fourth upper window, to the north-west, which no photograph shows, put in because the other three stand a quarter of the way round from one another; how many posts the gallery's rail has.
import { built, gloss, mix, of } from '../kit/basics.js';
import { crossedBars, deepLight, deepLightHole, roundSkin, spun } from '../kit/round.js';
import { chance } from '../kit.js';

const T = [183.28, -7718.82], RAD = Math.PI / 180, AT = (r, d, y) => [T[0] + r * Math.cos(d * RAD), y, T[1] + r * Math.sin(d * RAD)];
const LIME = of('render', 0xf6f7f6), WHITE = gloss(0xf4f5f4), STONE = of('render', 0xdcd8cc), SHADE = gloss(0x2b3032, 'black'), BLACK = gloss(0x26272a, 'black'), RED = gloss(0x8f3a33, 'red'), OCHRE = of('concrete', 0xc99a3c).color, GLASS = of('glasshouse', 0xa9bcbb), STEEL = gloss(0xb9bdbd, 'grey');
const WALL = [[38, 3.52], [41, 3.42], [43.5, 3.31], [46.15, 3.1], [49, 2.95], [52.45, 2.84]], out = (y) => { let i = 1; while (i < WALL.length - 1 && y > WALL[i][0]) i++; const [[p, a], [q, b]] = [WALL[i - 1], WALL[i]]; return a + ((b - a) * (y - p)) / (q - p); };
const DECK = 53.27, SILL = 54.88, HEAD = 59.42, MID = 57.15, R = 2.06, sides = (m, a, b, c) => (m.level > 2 ? a : m.level > 1 ? b : c);
const round = (m, rings, look, n, more) => spun(m, { x: T[0], z: T[1], sides: n, rings, ...look, ...more }), hoop = (m, r, y, t, look, n) => { for (let i = 0; i < n; i++) m.mesh.bar(AT(r, (i * 360) / n, y), AT(r, ((i + 1) * 360) / n, y), t, look, m.level > 2 ? 6 : 3); };
const LIGHTS = [[144, 49.72, 51.26], [54, 49.72, 51.26], [-36, 49.72, 51.26], [-126, 49.72, 51.26], [100, 45.0, 46.46], [-81, 45.0, 46.46]].map(([a, y0, y1]) => ({ x: T[0], z: T[1], out, a, half: 0.44, inner: 0.35, y0, y1, deep: 0.38, look: LIME, sillLook: STONE, sill: 0.07, window: { paint: WHITE, make: 'casement', frame: 0.1, style: { split: [0.5], curtains: false } } }));

function tower(m) {
  const n = sides(m, 72, 40, 12), damp = (d, y) => LIME.color.map((v) => v * (0.965 + 0.035 * Math.min(1, Math.max(0, (y - 39) / 4))));
  roundSkin(m, { x: T[0], z: T[1], r: 3.1, out, y0: 38, y1: 52.45, holes: LIGHTS.map((l) => deepLightHole(l, 3.1)), look: LIME, dye: damp, step: sides(m, 5, 9, 30) });
  for (const l of LIGHTS) deepLight(m, l);
  // the gallery's cornice: a fillet on the neck, a hollow, then the great round of the overhang and its edge
  const roll = (c, y, a, b, r, s, k) => Array.from({ length: k + 1 }, (_, i) => { const t = (a + ((b - a) * i) / k) * RAD; return [c + r * Math.cos(t), y + s * Math.sin(t)]; });
  round(m, m.level > 1 ? [[2.87, 52.28], [2.91, 52.31], [2.92, 52.36], [2.92, 52.42], ...roll(3.08, 52.44, 180, 100, 0.13, 0.22, sides(m, 7, 3, 1)), [3.08, 52.68], [3.08, 52.73], ...roll(3.0, 52.93, -62, 62, 0.2, 0.23, sides(m, 10, 5, 2)), [3.12, 53.2], [3.16, 53.22], [3.16, DECK], [2.0, DECK + 0.02]] : [[2.87, 52.3], [2.95, 52.6], [3.17, 52.8], [3.17, DECK], [2.0, DECK + 0.02]], { ...LIME, whole: true }, n);
  if (m.level < 1) return;
  // the little arms in red above the keepers' roof, the black flue beside the lower window; the rail on the roof there is the station's own
  { const f = [[56.3, 48.2, 48.42], [56.3, 47.86, 48.08]]; for (const [d, y0, y1] of f) m.mesh.poly([AT(out(y0) + 0.02, d + 1.9, y0), AT(out(y0) + 0.02, d - 1.9, y0), AT(out(y1) + 0.02, d - 1.9, y1), AT(out(y1) + 0.02, d + 1.9, y1)], RED); }
  m.mesh.bar(AT(3.5, 116, 43.2), AT(3.33, 116, 44.95), 0.035, { ...BLACK, whole: true }, sides(m, 8, 5, 3)); if (m.level > 1) m.mesh.bar(AT(3.33, 116, 44.93), AT(3.42, 112.6, 45.12), 0.05, BLACK, 6);
}

function gallery(m) {
  const near = m.level > 2, fine = m.level > 1, n = sides(m, 64, 32, 10), r = 2.97, whole = { ...WHITE, whole: true };
  // the lantern's low wall, yellow with lichen all round but on the south-east side (P55, P56, P1613)
  const rust = (d, y) => { const sun = Math.min(1, Math.abs(((d - 50 + 540) % 360) - 180) / 45), run = 0.45 + 0.8 * chance(Math.round(d / 7) * 3.7), t = sun * run * (0.35 + 0.65 * Math.sin(Math.min(1, (y - DECK) / 1.5) * Math.PI)); return mix(WHITE.color, OCHRE, Math.min(0.8, t)); };
  round(m, [[2.16, DECK], ...(fine ? [0.3, 0.6, 0.95, 1.3].map((h) => [2.13, DECK + h]) : []), [2.13, SILL - 0.1], [2.17, SILL - 0.08], [2.17, SILL - 0.01], [R - 0.06, SILL]], WHITE, n, { dye: fine ? rust : null });
  hoop(m, r, 54.44, 0.022, whole, sides(m, 48, 24, 10)); if (m.level >= 1) hoop(m, r, 53.92, 0.016, WHITE, sides(m, 48, 24, 12));
  for (let i = 0; i < 16; i++) if (i % (fine ? 1 : m.level < 1 ? 4 : 2) === 0) m.mesh.bar(AT(r, i * 22.5 + 8, DECK), AT(r, i * 22.5 + 8, 54.48), fine ? 0.02 : 0.03, whole, near ? 6 : 3);
  if (!fine) return;
  for (const d of [30, 190]) { // the two stand-by lights held out over the rail
    const [x, , z] = AT(3.2, d, 0), s = near ? 14 : 8; m.mesh.bar(AT(2.95, d, 53.4), AT(3.2, d, 54.12), 0.03, WHITE, 6); m.mesh.bar(AT(2.97, d, 54.1), AT(3.2, d, 54.12), 0.025, WHITE, 6);
    spun(m, { x, z, sides: s, rings: [[0.05, 54.05], [0.16, 54.14], [0.16, 54.2]], ...WHITE }); spun(m, { x, z, sides: s, rings: [[0.13, 54.2], [0.13, 54.42]], ...SHADE }); spun(m, { x, z, sides: s, rings: [[0.16, 54.42], [0.15, 54.46], [0.07, 54.56], [0.04, 54.66], [0.01, 54.7]], ...WHITE });
  }
}

function lantern(m) {
  const near = m.level > 2, fine = m.level > 1, n = sides(m, 64, 32, 12), whole = { ...WHITE, whole: true };
  if (!fine) round(m, [[R - 0.04, SILL], [R - 0.04, HEAD]], { ...of('render', 0x7d8f93), whole: true }, n); // from far off one cannot see through it
  // the bars start from the eave at every 22.5 degrees and run on past the ring half way
  crossedBars(m, { at: T, r: R, y0: MID, y1: HEAD, n: 16, turn: 0, spans: 1.5, thick: 0.033, look: WHITE }); crossedBars(m, { at: T, r: R, y0: SILL, y1: MID, n: 16, turn: 11.25, spans: 1.5, thick: 0.033, look: WHITE });
  round(m, m.level < 1 ? [[2.2, MID - 0.06], [2.2, MID + 0.06]] : [[R - 0.05, MID - 0.05], [2.22, MID - 0.05], [2.24, MID - 0.02], [2.24, MID + 0.02], [2.22, MID + 0.05], [R - 0.05, MID + 0.05]], whole, n);
  m.mesh.poly(Array.from({ length: 24 }, (_, i) => AT(R + 0.02, i * 15, HEAD - 0.01)), SHADE); // its dark ceiling, from below
  if (fine) { // the lamp on its three-legged stand, and the mast over it
    for (let i = 0; i < 3; i++) m.mesh.bar(AT(0.75, 20 + i * 120, 54.9), AT(0.12, 20 + i * 120, 56.1), 0.035, SHADE, near ? 6 : 4); m.mesh.poly(Array.from({ length: 24 }, (_, i) => AT(R, -i * 15, SILL - 0.05)), STEEL);
    const s = near ? 20 : 10; round(m, [[0.14, 55.7], [0.2, 56.15], [0.34, 56.2], [0.34, 56.3]], SHADE, s); round(m, [[0.3, 56.3], [0.34, 56.55], [0.34, 56.75], [0.3, 57.0]], GLASS, s); round(m, [[0.36, 57.0], [0.36, 57.1], [0.1, 57.2]], SHADE, s);
    m.mesh.bar(AT(0, 0, 57.15), AT(0, 0, HEAD), 0.03, SHADE, 5); for (const [y, w] of [[58.5, 0.5], [57.9, 0.4]]) m.mesh.bar(AT(w, 150, y), AT(w, -30, y), 0.02, SHADE, 4);
  }
  // the eave, the round dome with its seams, the vent that stands out at the top
  round(m, m.level < 1 ? [[2.1, HEAD], [2.24, HEAD + 0.02], [2.14, HEAD + 0.2]] : [[R - 0.02, HEAD], [2.2, HEAD + 0.01], [2.25, HEAD + 0.05], [2.25, HEAD + 0.13], [2.2, HEAD + 0.18], [2.12, HEAD + 0.2]], whole, n);
  const k = near ? 10 : fine ? 6 : 3, dome = Array.from({ length: k + 1 }, (_, i) => { const t = (i / k) * 1.1; return [2.13 * Math.cos(t) ** 0.97, HEAD + 0.19 + 1.68 * Math.sin(t)]; }); round(m, dome, whole, n);
  if (near) for (let i = 0; i < 16; i++) for (let j = 1; j < dome.length; j++) m.mesh.bar(AT(dome[j - 1][0], i * 22.5, dome[j - 1][1]), AT(dome[j][0], i * 22.5, dome[j][1]), 0.012, WHITE, 4);
  round(m, m.level < 1 ? [[1.0, 61.0], [1.0, 61.65], [1.07, 61.9]] : [[1.0, 61.0], [1.02, 61.12], [0.97, 61.16], [0.97, 61.6], [1.0, 61.68], [1.08, 61.74], [1.08, 61.86], [1.04, 61.9], [0.5, 61.96], [0.02, 61.98]], whole, n);
  m.mesh.bar(AT(0, 0, 61.9), AT(0, 0, 63.2), 0.03, { ...WHITE, whole: true }, near ? 8 : 4); if (m.level < 1) return;
  // the vane: an arrow with a broad dark tail, standing as P965 has it
  const y = 62.85, e = [Math.cos(0.9), Math.sin(0.9)], V = (u, h) => [T[0] + e[0] * u, y + h, T[1] + e[1] * u]; m.mesh.bar(V(-0.5, 0), V(0.35, 0), 0.016, BLACK, near ? 6 : 3); for (const p of [[V(0.1, -0.13), V(0.55, -0.16), V(0.55, 0.16), V(0.1, 0.13)], [V(-0.62, 0), V(-0.42, -0.08), V(-0.42, 0.08)]]) { m.mesh.poly(p, { ...BLACK, whole: true }); m.mesh.poly([...p].reverse(), { ...BLACK, whole: true }); }
}
export const roundIslandLight = built(tower, gallery, lantern);
