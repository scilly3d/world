// Anneka's Quay on the shore below Watch Hill, Bryher: one long slab of pale concrete, which comes up out of the sand to a low hump and runs down from there into the sea on eleven round piers, open underneath.
// Its line, width and slope are the laser survey's (to 0.13 m all the way down). The hump, the slab's thickness, the upright under the hump and the black tube along its southern side are from P148, P149 and P151 (April 2011, near high water), the spacing from
// P627 (April 2018, lower water), whose camera was solved on the houses behind and the slope itself: 6.12 m from the hump, which puts the last one just where the survey has the quay end.
// The piers and the years are from its engineers' own pages (beckettrankine.com): rings of cast segments filled with sand, set up in 1990 under a deck of timber about 50 m long, as built for television; for January 2008 two more were added, the quay came out
// about 12 m longer, and the timber gave way to the concrete slab. `annekasTimber` is the quay until 2007: planks across it on heavy beams, the same line and slope (judged), nine piers.
// Judged: the piers' width, 3.4 m, from a man standing by them in the engineers' photograph; that each has the collar and the bolted plate which their photograph of 2008 shows on one; the northern side (no tube seen there in P902 and P903); everything under
// water; and that each gap in the tube has the same ledge and iron as the one that P151 shows; P627 has something pale at every pier.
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

// The upright under the hump, which stands clear of the water while the pier it rests on does not (P151).
function upright(m) {
  const look = { ...of('concrete', 0xffffff), whole: true, color: stained(1) }, far = { ...look, color: stained(1.6) };
  { const u = PIERS[0], a = u - 0.4, b = u + 0.75, [n, s] = [NORTH + 0.12, SOUTH - 0.12], foot = RING[0] - 0.05, k = m.level > 1 ? 3 : 1;
    for (let j = 0; j < k; j++) { const t = (v, w) => foot + (Y(v) - THICK - foot) * (w / k), side = (p, q, out, l) => m.flat(F, [[...p, t(p[0], j)], [...q, t(q[0], j)], [...q, t(q[0], j + 1)], [...p, t(p[0], j + 1)]], out, l);
      side([a, s], [b, s], [0, 1, 0], look); side([a, n], [b, n], [0, -1, 0], look); side([a, n], [a, s], [-1, 0, 0], far); side([b, n], [b, s], [1, 0, 0], far); }
  }
}

// The round piers: twelve cast segments to a ring, each with a round hole in its middle, ring upon ring down into the sand; on the top one of these a low collar a little narrower, and a dark packing between that and the deck.
// at: [u, ...]; top: u => height where the rings end; collar: how high it stands, 0 for none; strap: the plate with four bolts across the two.
const MID = (NORTH + SOUTH) / 2, R = 1.7, RING = [1.75], HIGH = 0.95;
function caissons(m, at, { top, collar = 0, strap = true }) {
  const wet = (c) => (p) => { const k = c(p), g = (k[0] + k[1] + k[2]) / 3; return k.map((v) => (g + (v - g) * 0.4) * 0.68); }, look = { ...of('concrete', 0xffffff), whole: true, color: wet(stained(1)) }, dark = { ...of('concrete', 0x2c2a24), whole: true }, cap = { ...look, color: wet(stained(1.2)) }, steel = gloss(0xa3a5a0, 'grey', 140);
  const fine = m.level > 2, near = m.level > 1, per = fine ? 4 : near ? 2 : 1, n = m.level < 1 ? 8 : 12 * per, P = (u, r, a, y) => [u + r * Math.cos(a), MID + r * Math.sin(a), y];
  const wall = (u, r, lo, hi, l) => { const k = near ? Math.max(1, Math.ceil((hi - lo) / 0.5)) : 1; for (let j = 0; j < n; j++) for (let i = 0; i < k; i++) { const [a, b] = [(j / n) * 6.2832, ((j + 1) / n) * 6.2832], [p, q] = [lo + ((hi - lo) * i) / k, lo + ((hi - lo) * (i + 1)) / k], c = (a + b) / 2; m.flat(F, [P(u, r, a, p), P(u, r, b, p), P(u, r, b, q), P(u, r, a, q)], [Math.cos(c), Math.sin(c), 0], l); } };
  const disc = (u, r, y, l) => m.flat(F, Array.from({ length: n }, (_, j) => P(u, r, (j / n) * 6.2832, y)), [0, 0, 1], l);
  const seams = (u, r, lo, hi) => { for (let j = 0; j < 12; j++) { const a = (j / 12) * 6.2832, e = 0.009 / r, c = [Math.cos(a), Math.sin(a), 0]; m.flat(F, [P(u, r + 0.004, a - e, lo), P(u, r + 0.004, a + e, lo), P(u, r + 0.004, a + e, hi), P(u, r + 0.004, a - e, hi)], c, dark); } };
  at.forEach((u, i) => {
    const t = top(u), low = -3.4; wall(u, R, low, t, look); disc(u, R, t, cap); if (collar) { wall(u, R - 0.07, t, t + collar, look); disc(u, R - 0.07, t + collar, cap); }
    const head = t + collar, roof = Y(u) - 0.3, hw = 1.05; if (i || !collar) for (const s of [1, -1]) { m.flat(F, [[u - hw, MID + s * 1.25, head], [u + hw, MID + s * 1.25, head], [u + hw, MID + s * 1.25, roof], [u - hw, MID + s * 1.25, roof]], [0, s, 0], dark); m.flat(F, [[u + s * hw, MID - 1.25, head], [u + s * hw, MID + 1.25, head], [u + s * hw, MID + 1.25, roof], [u + s * hw, MID - 1.25, roof]], [s, 0, 0], dark); }
    if (!near) return; if (collar) seams(u, R - 0.07, t, t + collar);
    for (let y = t; y > low; y -= HIGH) { seams(u, R, y - HIGH + 0.008, y); if (y < t) for (let j = 0; j < n; j++) { const [a, b] = [(j / n) * 6.2832, ((j + 1) / n) * 6.2832], c = (a + b) / 2; m.flat(F, [P(u, R + 0.004, a, y - 0.008), P(u, R + 0.004, b, y - 0.008), P(u, R + 0.004, b, y + 0.008), P(u, R + 0.004, a, y + 0.008)], [Math.cos(c), Math.sin(c), 0], dark); }
      if (fine && y > -1.5) for (let j = 0; j < 12; j++) { const a = ((j + 0.5) / 12) * 6.2832, r = R * 1.0 + 0.006, h = y - HIGH / 2; m.flat(F, Array.from({ length: 8 }, (_, q) => P(u, r, a + (0.032 * Math.cos(q * 0.785)) / R, h + 0.032 * Math.sin(q * 0.785))), [Math.cos(a), Math.sin(a), 0], dark); } }
    if (!fine || !collar || !strap) return; const a = 1.13, e = 0.05 / R, r = R + 0.012, c = [Math.cos(a), Math.sin(a), 0]; m.flat(F, [P(u, r, a - e, t - 0.2), P(u, r, a + e, t - 0.2), P(u, r, a + e, t + collar - 0.07), P(u, r, a - e, t + collar - 0.07)], c, steel); for (const s of [1, -1]) m.flat(F, [P(u, R - 0.07, a + s * e, t), P(u, r, a + s * e, t), P(u, r, a + s * e, t + collar - 0.07), P(u, R - 0.07, a + s * e, t + collar - 0.07)], [-s * c[1], s * c[0], 0], steel);
    for (const h of [-0.13, 0.03, 0.18, 0.33]) m.mesh.bar(F.at(...P(u, r, a, t + h)), F.at(...P(u, r + 0.03, a, t + h)), 0.02, steel, 6);
  });
}
const COLLAR = 0.45, SPOTS = [...PIERS.slice(0, -1), END - R];
const piers = (m) => { upright(m); caissons(m, SPOTS, { top: (u) => (u === PIERS[0] ? RING[0] - COLLAR : Y(u) - THICK - 0.1 - COLLAR), collar: COLLAR }); };

// The quay as it was from 1990 to 2007: planks laid across on two heavy beams bolted together from lengths, a short upright at each joint; a padded tube along the southern side (the engineers' photograph of its opening).
const WOOD = 54.4, PLANK = 0.07, BEAM = 0.32;
function timber(m) {
  const near = m.level > 1, fine = m.level > 2, tan = (s) => of('boards', [0xa98462, 0x9c7656, 0xb29070, 0x8f6c50][Math.floor(Math.abs(Math.sin(s * 12.9898) * 43758.5453) % 4)]), red = of('boards', 0x7c5a47), end = of('boards', 0x6b4c34), dark = of('boards', 0x2b211a), step = near ? 0.145 : 3.5, gap = near ? 0.008 : 0;
  for (let u = FROM; u < WOOD - 0.01; ) { let v = Math.min(WOOD, u + step); if (u < TOP - 0.01 && v > TOP) v = TOP; const a = u, b = v - gap, [p, q] = [Y(a), Y(b)], l = near ? tan(u * 7.3) : of('boards', 0xa27e5e), far = near ? 0.015 * Math.sin(u * 91) : 0, n = NORTH - far, s = SOUTH + far;
    m.flat(F, [[a, n, p], [b, n, q], [b, s, q], [a, s, p]], [0, 0, 1], l); for (const [o, w] of [[s, 1], [n, -1]]) m.flat(F, [[a, o, p - PLANK], [b, o, q - PLANK], [b, o, q], [a, o, p]], [0, w, 0], end); if (fine) { m.flat(F, [[b, n, q - PLANK], [b, s, q - PLANK], [b, s, q], [b, n, q]], [1, 0, 0], dark); m.flat(F, [[a, n, p - PLANK], [a, s, p - PLANK], [a, s, p], [a, n, p]], [-1, 0, 0], dark); } u = v; }
  m.flat(F, [[FROM, NORTH, Y(FROM) - PLANK], [TOP, NORTH, Y(TOP) - PLANK], [TOP, SOUTH, Y(TOP) - PLANK], [FROM, SOUTH, Y(FROM) - PLANK]], [0, 0, -1], dark); m.flat(F, [[TOP, NORTH, Y(TOP) - PLANK], [WOOD, NORTH, Y(WOOD) - PLANK], [WOOD, SOUTH, Y(WOOD) - PLANK], [TOP, SOUTH, Y(TOP) - PLANK]], [0, 0, -1], dark);
  const cuts = [FROM, TOP]; for (let u = TOP + 3.06; u < WOOD - 1; u += 3.06) cuts.push(u); cuts.push(WOOD);
  for (const [o, w] of [[SOUTH - 0.06, 1], [NORTH + 0.06, -1]]) for (let i = 1; i < cuts.length; i++) { const [a, b] = [cuts[i - 1] + (i > 1 ? 0.01 : 0), cuts[i]], y = (u) => Y(u) - PLANK, B = (c, s) => m.flat(F, [[a, c, y(a) - BEAM], [b, c, y(b) - BEAM], [b, c, y(b)], [a, c, y(a)]], [0, s, 0], red); B(o, w); B(o - w * 0.15, -w); m.flat(F, [[a, o, y(a) - BEAM], [b, o, y(b) - BEAM], [b, o - w * 0.15, y(b) - BEAM], [a, o - w * 0.15, y(a) - BEAM]], [0, 0, -1], dark);
    if (!near || i === cuts.length - 1 || i < 2) continue; const c = o + w * 0.05, [d, e] = w > 0 ? [o, c] : [c, o]; m.box(F, b - 0.07, b + 0.07, d, e, y(b) - BEAM - 0.16, y(b) - 0.02, red, { under: true, back: true }); if (fine) for (const h of [0.1, 0.24]) m.mesh.bar(F.at(b, c, y(b) - h), F.at(b, c + w * 0.015, y(b) - h), 0.018, gloss(0x9b9c98, 'grey'), 6); }
  for (const [u, w] of [[WOOD, 1]]) m.flat(F, [[u, NORTH, Y(u) - PLANK - BEAM], [u, SOUTH, Y(u) - PLANK - BEAM], [u, SOUTH, Y(u) - PLANK], [u, NORTH, Y(u) - PLANK]], [w, 0, 0], red);
  const at = [...PIERS.slice(0, 8), WOOD - R]; caissons(m, at, { top: (u) => Y(u) - PLANK - BEAM - 0.12 });
  for (let i = 0; i < 8; i++) { const a = PIERS[i] + 0.3, b = PIERS[i + 1] - 0.3; tubeFender(m, F, [a, Y(a) - 0.24], [b, Y(b) - 0.24], SOUTH, { r: 0.11, look: TUBE, seed: i + 30 }); }
}


// The black tube bolted along the southern side for boats to lie against, in one length from pier to pier; in each gap a ledge with an iron over it.
function fender(m) {
  const pale = { ...of('concrete', 0xffffff), color: stained(0.3) };
  for (let i = 0; i < PIERS.length - 1; i++) {
    const a = PIERS[i] + 0.1, b = PIERS[i + 1] - 0.5; tubeFender(m, F, [a, Y(a) - 0.23], [b, Y(b) - 0.23], SOUTH, { r: 0.11, look: TUBE, seed: i + 1 }); if (m.level < 2 || i === PIERS.length - 2) continue;
    const y = Y(b + 0.3); m.box(F, b + 0.03, b + 0.57, SOUTH, SOUTH + 0.3, y - 0.36, y - 0.22, pale, { under: true });
    m.box(F, b + 0.26, b + 0.54, SOUTH - 0.1, SOUTH + 0.12, y, y + 0.03, TUBE); m.box(F, b + 0.26, b + 0.32, SOUTH + 0.02, SOUTH + 0.14, y - 0.22, y + 0.05, TUBE, { back: true }); m.box(F, b + 0.48, b + 0.54, SOUTH + 0.02, SOUTH + 0.14, y - 0.22, y + 0.05, TUBE, { back: true });
  }
}

export const ANNEKAS_QUAY = [-1729, -5250.5];
export const annekasQuay = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const draw of [slab, piers, fender]) draw(m); };
export const annekasTimber = (mesh, level, b, Make = Maker) => timber(new Make(mesh, level));
