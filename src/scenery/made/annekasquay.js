// Anneka's Quay on the shore below Watch Hill, Bryher: one long slab of pale concrete, which comes up out of the sand to a low hump and runs down from there into the sea on eleven piers, open underneath.
// Its line, width and slope are the laser survey's (to 0.13 m all the way down). The hump, the slab's thickness, the first pier and the black tube along its southern side are from P148, P149 and P151 (April 2011, near high water), the piers' spacing from
// P627 (April 2018, lower water), whose camera was solved on the houses behind and the slope itself: 6.12 m from the hump, which puts the last one just where the survey has the quay end.
// Judged: the northern side (no tube seen there in P902 and P903), everything under water, and that each gap in the tube has the same ledge and iron as the one that P151 shows; P627 has something pale at every pier.
// The grooves cast across it are as on Lower Town Quay, as Andy knows them: none of the photographs is near enough to show them.
// u runs down the quay from the land, o out to its southern side; heights are above mean sea level.
import { Frame, Maker } from '../parts.js';
import { gloss, of } from '../kit/basics.js';
import { tubeFender } from '../kit/quaywalls.js';

const F = new Frame(-1759, -5237, 0.9117, -0.411), TOP = 4.5, FROM = -2.2, END = 66.6, NORTH = -1.7, SOUTH = 1.15, THICK = 0.42;
const Y = (u) => (u < TOP ? 2.745 - 0.112 * (TOP - u) : 3.0 - 0.0553 * Math.max(u, 4.62)), PIERS = Array.from({ length: 11 }, (_, i) => 5.05 + i * 6.12);
const TUBE = gloss(0x24262a, 'black', 120), SHADE = of('concrete', 0x5f5b50), JOINT = of('concrete', 0x77705f);

// Pale where only feet and wheels go, grey further down, brown and then green with weed where the tide comes every day. side: how much darker a face is than the deck.
const PALE = [0xc4, 0xbc, 0xac], GREY = [0x8e, 0x87, 0x77], BROWN = [0x7a, 0x6a, 0x48], GREEN = [0x4c, 0x50, 0x2c], clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lin = (c) => of('concrete', c.reduce((s, v) => s * 256 + Math.round(v), 0)).color, TONES = [PALE, GREY, BROWN, GREEN].map(lin);
const stained = (side) => ([x, y, z]) => {
  const w = 0.5 * Math.sin(x * 1.7 + z * 0.9) * Math.sin(z * 2.3 - x * 0.6) + 0.3 * Math.sin(x * 5.1 + y * 3) * Math.sin(z * 4.3) + 0.2 * Math.sin(x * 13 + z * 11), h = y + 0.9 * w - side * 0.35;
  let c = mix(TONES[1], TONES[0], clamp((h - 1.2) / 1.1)); c = mix(c, TONES[2], 0.8 * clamp((1.0 - h) / 1.1)); c = mix(c, TONES[3], 0.85 * clamp((-0.2 - h) / 0.8)); const k = (1 - 0.14 * side) * (1 + 0.12 * w + 0.05 * Math.sin(x * 23 + z * 7) * Math.sin(z * 19 - x * 5)); return c.map((v) => v * k);
};

// The slab: its deck, both sides, its underside and the end.
function slab(m) {
  const near = m.level > 1, fine = m.level > 2, step = fine ? 0.35 : near ? 1.5 : 7, base = { ...of('concrete', 0xffffff), whole: true }, deck = { ...base, color: stained(0) }, face = { ...base, color: stained(1) }, us = [FROM, TOP];
  for (let u = FROM + step; u < END; u += step) if (Math.abs(u - TOP) > step * 0.3) us.push(u); us.push(END); us.sort((a, b) => a - b); const n = fine ? 9 : near ? 2 : 1, O = (k) => NORTH + ((SOUTH - NORTH) * k) / n;
  for (let i = 1; i < us.length; i++) {
    const [a, b] = [us[i - 1], us[i]], [p, q] = [Y(a), Y(b)]; for (let k = 0; k < n; k++) m.flat(F, [[a, O(k), p], [b, O(k), q], [b, O(k + 1), q], [a, O(k + 1), p]], [0, 0, 1], deck);
    for (const [o, s] of [[SOUTH, 1], [NORTH, -1]]) m.flat(F, [[a, o, p - THICK], [b, o, q - THICK], [b, o, q], [a, o, p]], [0, s, 0], face);
    m.flat(F, [[a, NORTH, p - THICK], [b, NORTH, q - THICK], [b, SOUTH, q - THICK], [a, SOUTH, p - THICK]], [0, 0, -1], { ...SHADE, whole: true });
  }
  m.flat(F, [[END, NORTH, Y(END) - THICK], [END, SOUTH, Y(END) - THICK], [END, SOUTH, Y(END)], [END, NORTH, Y(END)]], [1, 0, 0], face);
  if (!near) return;
  const line = (a, b, w, y = 0.004) => m.flat(F, [[a[0], a[1], Y(a[0]) + y], [b[0], b[1], Y(b[0]) + y], [b[0] + w, b[1], Y(b[0] + w) + y], [a[0] + w, a[1], Y(a[0] + w) + y]], [0, 0, 1], { ...JOINT, whole: true });
  for (const u of [TOP, ...PIERS.slice(1, -1)]) { line([u, NORTH], [u, SOUTH], 0.022); for (const [o, s] of [[SOUTH, 1], [NORTH, -1]]) m.flat(F, [[u, o + s * 0.004, Y(u) - THICK], [u + 0.02, o + s * 0.004, Y(u) - THICK], [u + 0.02, o + s * 0.004, Y(u)], [u, o + s * 0.004, Y(u)]], [0, s, 0], { ...JOINT, whole: true }); } // where one length was cast against the next
  if (fine) for (const [u0, u1, deg] of [[TOP + 0.5, 31, 18], [31.5, END - 1, -12.7]]) { const lean = Math.tan((deg * Math.PI) / 180) * (SOUTH - NORTH - 0.3); for (let u = u0; u < u1; u += 0.17) line([u, NORTH + 0.15], [u + lean, SOUTH - 0.15], 0.02, 0.003); }
}

function piers(m) {
  const look = { ...of('concrete', 0xffffff), whole: true, color: stained(1) }, far = { ...look, color: stained(1.6) };
  PIERS.forEach((u, i) => {
    const a = u - 0.4, b = Math.min(END - 0.05, u + (i ? 0.56 : 0.75)), [n, s] = [NORTH + 0.12, SOUTH - 0.12], foot = -3.4, k = m.level > 1 ? 6 : 1;
    for (let j = 0; j < k; j++) { const t = (v, w) => foot + (Y(v) - THICK - foot) * (w / k), side = (p, q, out, l) => m.flat(F, [[...p, t(p[0], j)], [...q, t(q[0], j)], [...q, t(q[0], j + 1)], [...p, t(p[0], j + 1)]], out, l);
      side([a, s], [b, s], [0, 1, 0], look); side([a, n], [b, n], [0, -1, 0], look); side([a, n], [a, s], [-1, 0, 0], far); side([b, n], [b, s], [1, 0, 0], far); }
  });
}

// The black tube bolted along the southern side for boats to lie against, in one length from pier to pier; in each gap a ledge with an iron over it.
function fender(m) {
  const pale = { ...of('concrete', 0xffffff), color: stained(0.3) };
  for (let i = 0; i < PIERS.length - 1; i++) {
    const a = PIERS[i] + 0.1, b = PIERS[i + 1] - 0.5; tubeFender(m, F, [a, Y(a) - 0.23], [b, Y(b) - 0.23], SOUTH, { r: 0.15, look: TUBE, seed: i + 1 }); if (m.level < 2 || i === PIERS.length - 2) continue;
    const y = Y(b + 0.3); m.box(F, b + 0.03, b + 0.57, SOUTH, SOUTH + 0.3, y - 0.36, y - 0.22, pale, { under: true });
    m.box(F, b + 0.26, b + 0.54, SOUTH - 0.1, SOUTH + 0.12, y, y + 0.03, TUBE); m.box(F, b + 0.26, b + 0.32, SOUTH + 0.02, SOUTH + 0.14, y - 0.22, y + 0.05, TUBE, { back: true }); m.box(F, b + 0.48, b + 0.54, SOUTH + 0.02, SOUTH + 0.14, y - 0.22, y + 0.05, TUBE, { back: true });
  }
}

export const ANNEKAS_QUAY = [-1729, -5250.5];
export const annekasQuay = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const draw of [slab, piers, fender]) draw(m); };
