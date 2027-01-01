// The slip of St Mary's lifeboat station below the broad granite head that the station's own file (marylifeboat.js) makes: a mass of concrete on a footing of granite, then a slab on piers down under low water, and the steel gangway along its southern side.
// Its deck is the laser survey's. P718 (2017) gives the gangway: along it the rail's posts stand 1.26 m apart and the steel posts under it twice that, each with a strut back to the beam, which fits that picture to about 0.15 m; also where the concrete ends, the granite under it and the first two piers. P459 (2015) gives the northern side.
// Judged: the two lowest piers, everything under low water, how thick the steel is. Since 1899, when the first station was built here; the gangway is of our own day and no date is known for it.
// u runs up the slip to the doors (0), o out from the station's south-western side, as in the station's file; heights are above mean sea level.
import { Mesh } from '../mesh.js';
import { Frame, Maker } from '../parts.js';
import { between, gloss, of } from '../kit/basics.js';
import { castStain } from '../kit/concrete.js';
import { slatWalk, tubeRail } from '../kit/metal.js';
import { blockQuay } from '../kit/quaywalls.js';
import { coatOf, stonesOn } from '../kit/seawalls.js';
import { slipDeck, SLIP_FRAME } from '../slip.js';

const S = new Frame(...SLIP_FRAME), ground = (u, o) => { const [x, , z] = S.at(u, o, 0); return [x, z]; };
const NORTH = -5.9, SOUTH = -1.15, HEAD = -6.4, MASS = -19.4, END = -48, BENDS = [-6.5, -19.4, -31], CAST = 1.6;
export const COAT = { long: 44, rows: [0, 4.6, 9.2], wide: 2560, weed: 1.2, barnacles: 0.9 };

// u from, to, in the order that has the sea on the wall's outer side; deep: how far down it goes from the deck.
function side(m, from, to, o, row, run, deep, more) {
  const { f, long } = between(ground(from, o), ground(to, o)), way = Math.sign(to - from), u = (s) => from + way * s, top = Object.assign((s) => slipDeck(u(s)), { bends: BENDS.map((b) => way * (b - from)).filter((s) => s > 0 && s < long) });
  blockQuay(m, f, { u0: 0, u1: long, top, base: (s) => slipDeck(u(s)) - deep(u(s)), first: (s) => 9, high: 12, low: -9, beam: 0.42, band: false, holes: false, gap: 0.012, proud: 0.012, row, from: run, above: top, vary: [0.2, 0.5], patch: 0x77664c, tone: (s, y) => (top(s) - y < 0.45 ? 0xaca088 : 0x857b69), sea: { drips: 0.8, lime: 0.4, gold: 0.15, spots: 0.2, black: [1.9, 0.6, 0.6] }, ...more });
}
const thick = (u) => 0.8 - 0.3 * Math.min(1, Math.max(0, (MASS - u) / 9));
function walls(m) {
  side(m, MASS, HEAD, SOUTH, 0, 0, () => CAST, { joints: [4.3, 8.6], seed: 3 }); side(m, HEAD, MASS, NORTH, 1, 0, () => CAST, { joints: [4.4, 8.7], seed: 5 });
  side(m, END, MASS, SOUTH, 0, 14, thick, { joints: [7.1, 14.3, 21.4], seed: 7 }); side(m, MASS, END, NORTH, 1, 14, thick, { joints: [7.1, 14.3, 21.4], seed: 9 });
}

const DECK = of('concrete', 0xa89b82), UNDER = of('concrete', 0x5e574a), PIER = of('concrete', 0x85796a), FOOTING = [0x7d705e, 0x736654, 0x857662, 0x6c604f, 0x796b5b];
const WET = { tide: [0.5, 2.0], much: 0.9, slime: 0x3d4422, brown: 0x6a5b43 };
function slab(m) {
  const near = m.level > 1, skin = (l, seed, more) => ({ ...l, whole: true, color: near ? castStain(l, { ...WET, seed, ...more }) : castStain(l, { ...WET, much: 0, seed }) }), deck = skin(DECK, 2), pier = skin(PIER, 4, { tide: [0.4, 2.1] }), q = (p, out, l) => m.flat(S, p, out, l);
  const us = [HEAD, ...BENDS.slice(1), END], M = m.level > 2 ? 6 : near ? 3 : 1, step = m.level > 2 ? 0.8 : near ? 1.6 : 6; for (let i = 1; i < us.length; i++) { const [a, b] = [us[i - 1], us[i]], n = Math.ceil((a - b) / step); for (let k = 0; k < n; k++) for (let j = 0; j < M; j++) { const u = a + ((b - a) * k) / n, v = a + ((b - a) * (k + 1)) / n, o = NORTH + ((SOUTH - NORTH) * j) / M, e = NORTH + ((SOUTH - NORTH) * (j + 1)) / M; q([[u, o, slipDeck(u)], [u, e, slipDeck(u)], [v, e, slipDeck(v)], [v, o, slipDeck(v)]], [0, 0, 1], deck); } }
  const low = [MASS, -28.4, BENDS[2], END]; for (let i = 1; i < low.length; i++) { const [a, b] = [low[i - 1], low[i]], y = (u) => slipDeck(u) - thick(u) + 0.01; q([[a, NORTH, y(a)], [a, SOUTH, y(a)], [b, SOUTH, y(b)], [b, NORTH, y(b)]], [0, 0, -1], UNDER); }
  q([[END, NORTH, slipDeck(END)], [END, SOUTH, slipDeck(END)], [END, SOUTH, slipDeck(END) - thick(END)], [END, NORTH, slipDeck(END) - thick(END)]], [-1, 0, 0], pier); // its foot
  // a face in small squares, so that the sea's marks fall where they should
  const tall = ([u, o], [v, p], lo, hi, out) => { const A = near ? Math.ceil(Math.hypot(v - u, p - o) / 0.6) : 1, B = near ? Math.ceil((hi - lo) / 0.45) : 1, at = (i, j) => [u + ((v - u) * i) / A, o + ((p - o) * i) / A, lo + ((hi - lo) * j) / B]; for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) q([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], out, pier); };
  for (const u of [-23.6, -31.3, -38.5, -45]) { const a = u - 0.6, b = u + 0.6, N = NORTH + 0.25, E = SOUTH - 0.25, y = slipDeck(u) - 0.45; tall([a, N], [b, N], -3, y, [0, -1, 0]); tall([a, E], [b, E], -3, y, [0, 1, 0]); tall([a, N], [a, E], -3, y, [-1, 0, 0]); tall([b, N], [b, E], -3, y, [1, 0, 0]); }
  tall([MASS, NORTH], [MASS, SOUTH], -1, slipDeck(MASS) - 0.7, [-1, 0, 0]); // the end of the mass, in under the slab
  // the granite it stands on
  for (const [a, b, o, s] of [[MASS, HEAD, SOUTH, 1], [HEAD, MASS, NORTH, -1]]) for (const k of [0, 1]) { const u = a + ((b - a) * k) / 2, v = a + ((b - a) * (k + 1)) / 2, P = (w, y, out) => S.at(w, o + s * out, y), t = (w) => slipDeck(w) - CAST + 0.02; stonesOn(m, [P(u, -0.6, 0.22), P(v, -0.6, 0.22), P(v, t(v), 0.03), P(u, t(u), 0.03)].map((p) => p), { rows: 4, split: 0.25, long: [0.5, 1.7], tones: FOOTING, mortar: of('concrete', 0x463e31), far: of('coursed', 0x87765f), out: 0.1, gap: 0.035, rough: 4, waver: 0.55, pale: 0.12, orange: 0.06, low: [2.1, 0x383124], seed: 20 + k + s * 4 }); }
}

const STEEL = gloss(0x7f898c, 'grey'), SHADED = gloss(0x5d666a, 'grey'), RAIL = gloss(0x8d979a, 'grey');
const RAILS = [-7.46, ...Array.from({ length: 12 }, (_, i) => -8.22 - 1.26 * i)], POSTS = Array.from({ length: 6 }, (_, i) => -6.75 - 2.52 * i), EDGE = -0.1, SPLIT = -22.4;
function gangway(m) {
  const near = m.level > 2, fine = m.level > 1, deck = (u) => slipDeck(u) + 0.05, flat = (a, b, o, lo, hi, s, l) => m.flat(S, [[a, o, deck(a) + lo], [b, o, deck(b) + lo], [b, o, deck(b) + hi], [a, o, deck(a) + hi]], [0, s, 0], l), lid = (a, b, o0, o1, y, s, l) => m.flat(S, [[a, o0, deck(a) + y], [b, o0, deck(b) + y], [b, o1, deck(b) + y], [a, o1, deck(a) + y]], [0, 0, s], l);
  const cuts = (a, b) => { const c = [a, ...BENDS.filter((u) => u < a && u > b), b]; return c.slice(1).map((v, i) => [c[i], v]); };
  for (const [a, b, h] of [...cuts(-6.86, SPLIT).map((c) => [...c, 0.36]), ...cuts(SPLIT, -44).map((c) => [...c, 0.16])]) {
    slatWalk(m, S, [a, deck(a)], [b, deck(b)], SOUTH + 0.03, EDGE - 0.02, { look: SHADED });
    flat(a, b, EDGE, -h, 0.02, 1, SHADED); flat(a, b, EDGE - 0.02, -h, 0.02, -1, SHADED); if (!fine) continue; // the channel along its outer side, hollow outwards
    for (const [y, t] of [[0.02, 0.025], [-h + 0.025, 0.025]]) { lid(a, b, EDGE, EDGE + 0.1, y, 1, STEEL); lid(a, b, EDGE, EDGE + 0.1, y - t, -1, STEEL); flat(a, b, EDGE + 0.1, y - t, y, 1, STEEL); }
  }
  tubeRail(m, S, RAILS.map((u) => [u, EDGE + 0.05, deck(u) + 0.02]), { r: 0.026, high: 1.05, look: RAIL, loops: [0.3, 0.3] });
  if (fine) for (const u of RAILS) for (const s of [-1, 1]) { const a = u + s * 0.08, y = deck(a); for (const k of [-1, 1]) m.flat(S, [[a, EDGE, y - 0.34], [a, EDGE + 0.095, y - 0.34], [a, EDGE + 0.095, y], [a, EDGE, y]], [k, 0, 0], STEEL); } // plates in the channel each side of a post's foot
  for (const u of POSTS) { const y = deck(u) - 0.36, H = 0.09; // posts of H section, one flange out, with a strut from each down the slip and up to the beam
    if (!fine) { m.box(S, u - H, u + H, EDGE - 0.15, EDGE + 0.03, -0.8, y, SHADED, { back: true }); continue; } for (const o of [EDGE - 0.15, EDGE + 0.015]) m.box(S, u - H, u + H, o, o + 0.015, -0.8, y, SHADED, { back: true }); m.box(S, u - 0.008, u + 0.008, EDGE - 0.135, EDGE + 0.015, -0.8, y, SHADED);
    const a = u - 1.45, top = [a, EDGE - 0.06, deck(a) - 0.38], foot = [u - 0.08, EDGE - 0.06, y - 0.95]; m.mesh.bar(S.at(...top), S.at(...foot), 0.055, SHADED, near ? 6 : 4); m.box(S, a - 0.14, a + 0.14, EDGE - 0.12, EDGE + 0.06, deck(a) - 0.42, deck(a) - 0.36, STEEL, { under: true }); m.box(S, u - 0.1, u + 0.1, EDGE - 0.16, EDGE + 0.04, y - 1.05, y - 0.9, STEEL, { under: true });
    m.box(S, u - 0.05, u + 0.05, SOUTH, EDGE - 0.14, y - 0.1, y, SHADED, { under: true }); } // and a beam back to the concrete
}

export const LIFEBOAT_SLIP = [573, -785];
export const lifeboatSlip = (mesh, level, b, Make = Maker) => { const m = new Make(mesh, level); for (const draw of [walls, slab, gangway]) draw(m); };
// The painted coat on its concrete (tools/scenery/quay_sea_wall.py, public/scenery/lifeboat-slip.webp).
export function coatPieces() { const m = new Maker(new Mesh(), 3); m.coat = []; walls(m); return m.coat; }
export const lifeboatSlipCoat = () => coatOf(coatPieces(), { ...COAT, low: -3.1 });
