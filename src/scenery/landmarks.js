// The buildings people steer by, made one at a time. Positions and heights are read off the 1 m survey (EA LiDAR), the
// shapes from photographs; docs/scenery.md says what is published, measured or judged by eye.
// Heights are metres above mean sea level. A turned frame `a` has u = x cos a + z sin a, v = -x sin a + z cos a.
import { BEACON_LANDMARKS } from './made/seamarks.js';
import { smithMonument } from './made/smithmonument.js';
import { dishMast, plainMast, tallMast } from './made/telegraphmasts.js';
import { steelStack } from './kit/round.js';
import { built } from './kit/basics.js';
import { Maker } from './parts.js';
import { oldBlockhouse } from './made/oldblockhouse.js';
import { samsonRuin } from './made/samsonruin.js';
import { middletownLane } from './made/middletownlane.js';
import { stMartinsRoad } from './made/stmartinsroad.js';
import { BLOCKHOUSE_CABIN, blockhouseCabin } from './made/blockhousecabin.js';
import { FIELD_GATE, fieldGate } from './made/oldtownfieldgate.js';
import { KITCHEN_GARDEN, kitchenGarden } from './made/abbeykitchengarden.js';
import { GREAT_PORTH_BOULDERS, greatPorthBoulders } from './made/greatporthboulders.js';
import { OLD_TOWN_QUAY, oldTownQuay } from './made/oldtownquay.js';
import { SCHILLER_OBELISK, schillerObelisk } from './made/schillerobelisk.js';
import { ISLAND_THRIFT, islandThrift } from './made/roundisland.js';
import { starCastle as MADE_STAR } from './made/starcastle.js';
import { stAgnesChurch as MADE_CHURCH } from './made/stagneschurch.js';
import { stMartinsChurch as MADE_MARTINS } from './made/stmartinschurch.js';
import { methodistChurch as MADE_CHAPEL } from './made/methodistchurch.js';
import { allSaints as MADE_ALL_SAINTS } from './made/allsaints.js';
import { oldTownChurch as MADE_OLD_TOWN_CHURCH } from './made/oldtownchurch.js';
import { stMarysParishChurch as MADE_PARISH } from './made/stmaryschurch.js';
import { stNicholasChurch as MADE_ST_NICHOLAS } from './made/stnicholaschurch.js';
import { stAgnesLighthouse as MADE_LIGHT } from './made/agneslight.js';
import { trescoAbbeyNear } from './made/trescoabbey.js';
import { garrisonTowerNear } from './made/garrisontower.js';
import { woolpackGun } from './made/woolpackgun.js';
import { woolpackBattery } from './made/woolpackbattery.js';
import { mountingBlockGarrison, garrisonCypress } from './made/mountingblock.js';
import { RUNWAY_MARKINGS } from './made/runways.js';
import { APRON_PAINT } from './made/apron.js';
import { HIGHER_TOWN_QUAY, higherTownQuay } from './made/highertownquay.js';
import { CHURCH_QUAY, churchQuay } from './made/churchquay.js';
import { RUIN_BEACH_WAY, ruinBeachWay } from './made/ruinbeachway.js';
import { LIFEBOAT_SLIP, lifeboatSlip } from './made/lifeboatslip.js';
import { OLD_TOWN_SEA_WALL, oldTownSeaWall, OLD_TOWN_WEST_WALL, oldTownWestWall } from './made/oldtownseawall.js';
import { TOWN_BEACH_WALL, townBeachWall } from './made/townbeachwall.js';
import { PORTHCRESSA_EAST, PORTHCRESSA_SLIP, PORTHCRESSA_WEST, porthcressaEast, porthcressaSlip, porthcressaWest } from './made/porthcressawall.js';
import { OLD_GRIMSBY_QUAY, oldGrimsbyQuay } from './made/oldgrimsbyquay.js';
import { ST_AGNES_QUAY, stAgnesQuay } from './made/stagnesquay.js';
import { ANNEKAS_QUAY, annekasQuay, annekasTimber } from './made/annekasquay.js';
import { NEW_GRIMSBY_QUAY, newGrimsbyQuay } from './made/newgrimsbyquay.js';
import { QUAY_SEA_WALL } from './made/quayseawall.js';
import { HARBOUR_FACE } from './made/stmarysharbourface.js';
import { GARRISON_WALLS } from './made/garrisonwalls.js';
import { buzzaTowerNear } from './made/buzzatower.js';
import { cromwellsCastleNear } from './made/cromwellscastle.js';
import { buzzaChamber, buzzaHill, farChamber } from './made/buzzahill.js';
import { telegraphTower as MADE_TELEGRAPH } from './made/telegraph.js';
import * as DAYMARK from './made/daymark.js';
import { postBoxLane } from './made/oldtownstreet.js';
import { HUT_FIELD, hutField } from './made/bryherhutfield.js';
import { GUGH_GATE, gughGate, GUGH_MEADOW, gughMeadow } from './made/gughhouses.js';
import { VINEYARD, vineyard } from './made/vineyard.js';
import { porthlooYard } from './made/porthlooterrace.js';
import { addBuilding, COVERS, lin, WALLS } from './buildings.js';
import { LAYER } from './textures.js';
import { roundIslandLight } from './made/roundislandlight.js';
import { bishopRock } from './made/bishoprock.js';
import { peninnisLight } from './made/peninnis.js';
import { halangyMast } from './made/halangymast.js';
import { porthmellonBank } from './made/porthmellonbank.js';
import { busShelterRoad } from './made/busshelterroad.js';
import { porthlooJunction } from './made/porthloojunction.js';
import { HALANGY_HEATH, halangyHeath } from './made/halangypoint.js';
import { CHAFFORD_HILL, chaffordHill } from './made/chaffordhill.js';
import { CARN_ADNIS, carnAdnis } from './made/carnadnis.js';

const paint = (hex, layer = LAYER.render) => ({ layer, color: lin(hex) });
const WHITE = paint(0xf4f2ec), BLACK = paint(0x1c1d1f), GLASS = paint(0x8fa3ad, LAYER.glasshouse), DARK = paint(0x14171a), LEAD = paint(0x6d7072);
const GRANITE = WALLS.granite, DRESSED = WALLS.ashlar;

// A block of a building in a turned frame: walls from `foot` to `eave`, roof to `ridge` (roofs.js for the kinds).
function hall(m, { a = 0, u, v, foot, eave, ridge = eave, roof = 1, turn = 0, wall = 'granite', cover = 'scantle', open = 0, stacks = [] }) {
  const c = Math.cos(a), s = Math.sin(a), P = (p, q) => [p * c - q * s, p * s + q * c], [x, z] = P((u[0] + u[1]) / 2, (v[0] + v[1]) / 2);
  const outline = [P(u[0], v[0]), P(u[1], v[0]), P(u[1], v[1]), P(u[0], v[1])], base = Math.max(foot, eave - 12);
  addBuilding(m, {
    id: Math.abs(Math.round(u[0] * 7 + v[0] * 13)), base, foot, wall, cover, open, outline,
    stacks: stacks.flatMap(([p, q, y, kind = 0]) => { const [sx, sz] = P(p, q); return [(sx - outline[0][0]) * 10, (sz - outline[0][1]) * 10, (y - base) * 10, kind]; }),
    blocks: [{ x, z, a, l: u[1] - u[0], w: v[1] - v[0], roof, turn, eave: eave - base, ridge: ridge - base }],
  });
}

// A block of the frame, plain on every side: corbels, merlons, piers.
function block(m, a, u, v, y0, y1, look) {
  const p = (u[0] + u[1]) / 2, q = (v[0] + v[1]) / 2, c = Math.cos(a), s = Math.sin(a);
  m.box({ x: p * c - q * s, z: p * s + q * c, a, l: u[1] - u[0], w: v[1] - v[0], y0, y1, ...look });
}

function battlements(m, a, u, v, y, look, { high = 0.7, wide = 0.8 } = {}) {
  for (const [along, across, end] of [[u, v, 0], [v, u, 1]]) {
    const len = along[1] - along[0], n = Math.max(2, Math.round(len / (wide * 2)));
    for (let i = 0; i <= n; i++) {
      const at = along[0] + wide / 2 + ((len - wide) * i) / n;
      for (const [q0, q1] of [[across[0], across[0] + 0.35], [across[1] - 0.35, across[1]]]) {
        const p = [at - wide / 2, at + wide / 2], q = [q0, q1];
        block(m, a, end ? q : p, end ? p : q, y, y + high, look);
      }
    }
  }
}

// A gable bellcote: two piers, a cap and the bell. `along` true when the wall it stands on runs along v.
function bellcote(m, a, u, v, y0, y1, w = 1.5, deep = 0.6) {
  const U = [u - deep / 2, u + deep / 2], open = y0 + (y1 - y0) * 0.35, head = y1 - w * 0.75;
  block(m, a, U, [v - w / 2, v + w / 2], y0, open, DRESSED);
  for (const s of [-1, 1]) block(m, a, U, [v + s * (w / 2 - 0.17) - 0.17, v + s * (w / 2 - 0.17) + 0.17], open, head, DRESSED);
  hall(m, { a, u: [U[0] - 0.08, U[1] + 0.08], v: [v - w / 2, v + w / 2], foot: head, eave: head + 0.15, ridge: y1, wall: 'ashlar' });
  block(m, a, [u - 0.18, u + 0.18], [v - 0.2, v + 0.2], head - 0.55, head - 0.1, DARK);
}

const cross = (m, x, y, z, a) => { m.box({ x, z, a, l: 0.14, w: 0.14, y0: y, y1: y + 0.9, ...DRESSED }); m.box({ x, z, a, l: 0.14, w: 0.55, y0: y + 0.5, y1: y + 0.64, ...DRESSED }); };

const round = (n, f) => { for (let i = 0; i < n; i++) f((i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2); };
function rail(m, x, z, r, y, look, n = 16, high = 1.05) {
  round(n, (t, k) => {
    const p = [x + r * Math.cos(t), y, z + r * Math.sin(t)], q = [x + r * Math.cos(k), y, z + r * Math.sin(k)], up = (e, h) => [e[0], e[1] + h, e[2]];
    m.bar(p, up(p, high), 0.03, look, 3);
    for (const h of [high, high / 2]) m.bar(up(p, h), up(q, h), 0.025, look, 3);
  });
}
// A window on a round wall.
function pane(m, x, z, r, t, y, w, h, frame = WHITE) {
  const c = Math.cos(t), s = Math.sin(t), at = (d) => ({ x: x + (r + d) * c, z: z + (r + d) * s, a: t });
  m.box({ ...at(-0.1), l: 0.26, w: w + 0.16, y0: y - 0.08, y1: y + h + 0.08, ...frame });
  m.box({ ...at(-0.1), l: 0.3, w, y0: y, y1: y + h, ...DARK });
}
function lathe(m, x, z, segments, sides) { // segments: [[r, y], look for the part below it] from the bottom up
  m.lathe({ x, z, sides, rings: segments.map((s) => s[0]), looks: segments.slice(1).map((s) => s[1]), ...segments[1][1] });
}

// ---- Seamarks -------------------------------------------------------------------------------------------------------

function daymark(m) { // 1683; red and white bands since the 19th century. Its measures are made/daymark.js's, off six photographs and the laser survey
  m.lathe({ x: 4188.42, z: -6098.7, sides: 32, rings: [[2.42, 47], ...DAYMARK.RINGS, [0, 60.1]], looks: [WHITE, ...DAYMARK.BANDS, DAYMARK.BANDS.at(-1)], ...WHITE });
}
function trigPillar(m) { // the standard concrete one, about 1.2 m high; its place is off a photograph
  const x = 4192.4, z = -6087.5, y = 46.17, a = 0.53, look = paint(0xd6d2c6, LAYER.concrete), c = Math.cos(a), s = Math.sin(a);
  const at = (r, up) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, q]) => [x + p * c - q * s, y + up, z + p * s + q * c]), low = at(0.31, -0.4), top = at(0.18, 1.2);
  m.poly([...top].reverse(), look); top.forEach((p, i) => { const j = (i + 1) % 4; m.poly([p, top[j], low[j], low[i]], look); });
  m.box({ x, z, a, l: 1.5, w: 1.5, y0: y - 0.4, y1: y + 0.03, ...GRANITE }); m.box({ x, z, a, l: 0.5, w: 0.5, y0: y - 0.4, y1: y + 0.2, ...look });
}

// The signal station's ruin east of the Daymark and the concrete slab by it, and the smaller one south of it, as seen from far off; close to they are made/daymark.js's.
function ragged(m, line, tops, w = 0.55, foot = 0.6, look = GRANITE) { // line: [x, z, ground]; tops: how high it stands, evenly along each stretch
  for (let i = 1; i < line.length; i++) {
    const [x0, z0, y0] = line[i - 1], [x1, z1, y1] = line[i], len = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / len, nz = (x1 - x0) / len, n = Math.max(3, Math.round(len / 0.28)), t = tops[i - 1];
    const high = (s) => { const k = s * (t.length - 1), j = Math.min(t.length - 2, Math.floor(k)); return t[j] + (t[j + 1] - t[j]) * (k - j); };
    const post = Array.from({ length: n + 1 }, (_, k) => { // the two faces at the foot and at the top, each course a bit out of true
      const s = k / n, q = (e) => Math.sin(k * 2.7 * e + i * 4.1 + x0 * e), x = x0 + (x1 - x0) * s, z = z0 + (z1 - z0) * s, y = y0 + (y1 - y0) * s, h = y + high(s);
      const P = (side, d, up) => [x + nx * side * d, up, z + nz * side * d];
      return [P(-1, w / 2 + 0.05 * q(1), y - foot), P(-1, w * 0.42 + 0.05 * q(1.7), h + 0.12 * q(1.3)), P(1, w * 0.42 + 0.05 * q(2.3), h + 0.12 * q(1.9)), P(1, w / 2 + 0.05 * q(0.7), y - foot)];
    });
    const face = (a, b, c) => m.poly([a, b, c], look), quad = (a, b, c, d) => { face(a, b, c); face(a, c, d); };
    for (let k = 0; k < n; k++) { const a = post[k], b = post[k + 1]; for (let e = 0; e < 3; e++) quad(a[e], a[e + 1], b[e + 1], b[e]); }
    const [a, b] = [post[0], post[n]]; quad(a[3], a[2], a[1], a[0]); quad(...b);
  }
}
function daymarkRuin(m) {
  ragged(m, [[4212.2, -6078.7, 44.9], [4214.9, -6080.1, 44.9]], [[1.8, 1.8, 1.7, 0.6]]); ragged(m, [[4215.8, -6080.6, 44.8], [4218.5, -6082, 44.6]], [[0.6, 1.9, 2.1, 0.6]]);
  ragged(m, [[4212.4, -6078.7, 44.9], [4215.4, -6072.7, 44.5], [4216.1, -6073, 44.5]], [[1.8, 1.4, 1, 1.1, 2.1], [2, 1.8]]); ragged(m, [[4218.4, -6074.3, 44.3], [4221.4, -6075.9, 44.3], [4220.9, -6077.1, 44.3]], [[0.5, 0.8, 1.4, 1.5], [1.5, 1]]);
  ragged(m, [[4216, -6076.2, 44.5], [4217.4, -6077.1, 44.5]], [[2, 2.1]]); ragged(m, [[4219.4, -6091.4, 44.8], [4222.3, -6090, 44.8]], [[1.1, 1, 1.3]], 1);
  const top = [[4217.7, 46.05, -6118.2], [4218.9, 46.02, -6116.4], [4216, 45.98, -6114.5], [4214.8, 46.05, -6116.3]], look = paint(0xc9c6bc, LAYER.concrete), low = top.map(([x, y, z]) => [x, y - 0.5, z]);
  m.poly([...top].reverse(), look); top.forEach((p, i) => { const j = (i + 1) % 4; m.poly([low[i], low[j], top[j], p], look); m.poly([p, top[j], low[j], low[i]], look); });
}

function smallRuin(m) { ragged(m, [[4228.9, -6048.4, 42.5], [4231.1, -6049.8, 42.5]], [[1.5, 1.2, 1.2]]); ragged(m, [[4231.9, -6050.3, 42.5], [4233.9, -6051.5, 42.5], [4235.4, -6052.4, 42.4]], [[1.2, 1.3], [0.8, 1.1]]); }

function stAgnesLight(m) { // from far off; near to it stands made/agneslight.js, of the same sizes
  const x = -1979.94, z = 1798.13;
  lathe(m, x, z, [[[4.3, 26.5]], [[4.18, 29.5], WHITE], [[4.0, 33.1], WHITE], [[3.79, 37.6], WHITE], [[3.42, 42.05], WHITE], [[3.85, 42.45], WHITE], [[3.85, 42.75], WHITE]], 32);
  rail(m, x, z, 3.68, 42.75, WHITE, 24, 0.8);
  lathe(m, x, z, [[[2.07, 42.7]], [[2.07, 43.25], WHITE], [[2.0, 43.25], WHITE], [[2.0, 45.9], GLASS], [[2.24, 45.95], WHITE], [[1.8, 46.5], WHITE], [[1.12, 47], WHITE], [[1.1, 47.7], WHITE], [[0.7, 47.95], WHITE], [[0.1, 48.05], WHITE]], 24);
  round(16, (t) => m.bar([x + 2.07 * Math.cos(t), 43.2, z + 2.07 * Math.sin(t)], [x + 2.07 * Math.cos(t), 45.95, z + 2.07 * Math.sin(t)], 0.04, WHITE, 3));
  for (const [d, y, w, h] of [[50, 39.9, 0.65, 0.9], [32, 36.85, 0.68, 1], [17, 33.6, 1, 0.7], [146, 39.9, 0.65, 0.9], [140, 36.85, 0.68, 1], [156, 33.6, 1, 0.7], [228, 33.6, 1, 0.7]]) pane(m, x, z, y > 38 ? 3.55 : y > 35 ? 3.84 : 4.0, (d * Math.PI) / 180, y, w, h);
}

// ---- Castles and towers --------------------------------------------------------------------------------------------

function cromwellsCastle(m) { // 1651-2, the gun platform on its seaward side added later: from far off; near to it stands made/cromwellscastle.js, of the same sizes, solved from eight photographs
  const x = -1819.83, z = -5968.02, ring = [[-1825.9, -5971.3], [-1830.89, -5972.53], [-1839.83, -5966.59], [-1831.98, -5952.53], [-1824.44, -5956.38], [-1821.9, -5961.6]].reverse();
  ring.slice(1).forEach((q, i) => { const p = ring[i], len = Math.hypot(q[0] - p[0], q[1] - p[1]), top = i ? 10.4 : 11.6; m.quadWall([p[0], 1, p[1]], [q[0], 1, q[1]], [q[0], top, q[1]], [p[0], top, p[1]], len, 1, GRANITE); });
  m.poly(ring.map(([a, b]) => [a, 10.4, b]), GRANITE);
  lathe(m, x, z, [[[6.78, 2]], [[6.57, 20.4], GRANITE], [[4.2, 20.4], GRANITE], [[4.2, 18.2], GRANITE], [[0, 18.2], GRANITE]], 32);
  for (const t of [128.5, 72.2, 12.8, 330.7, 296.6, 251.1, 205.8]) pane(m, x, z, 6.62, (t * Math.PI) / 180, 18.45, 1.9, 1.1, GRANITE);
  pane(m, x, z, 6.68, 1.276, 12.42, 0.98, 1.9, GRANITE); pane(m, x, z, 6.72, 2.796, 10, 1.2, 1.85, GRANITE);
}

function telegraphTower(m) { // 1803, from far off; near to it stands made/telegraph.js, of the same sizes, solved from six photographs
  const x = 1255.76, z = -2062.78, stone = paint(0x8f8a80, LAYER.ashlar), sides = [2.18, 3.8, 5.36, 0.65];
  lathe(m, x, z, [[[3.32, 49.2]], [[3.24, 53.2], stone], [[3.19, 61.17], stone], [[3.3, 61.2], stone], [[3.3, 61.38], stone], [[3.19, 61.41], stone], [[3.19, 62.25], stone], [[3.25, 62.27], stone], [[3.25, 62.38], stone], [[0, 62.38], stone]], 20);
  for (const t of sides) for (const [y, h] of [[51.04, 1.78], [53.83, 1.74], [56.45, 1.75], [59.39, 1.41]]) pane(m, x, z, 3.2, t, y, 0.98, h, paint(0x5e3f35));
  m.lathe({ x: x + 0.25, z: z - 0.55, sides: 6, rings: [[2, 62.3], [2, 64.02]], ...paint(0x3b3f42) }); m.lathe({ x: x + 0.25, z: z - 0.55, sides: 6, rings: [[2.15, 64], [2.15, 64.12], [0, 64.27]], ...paint(0x2c2d2e) });
}

function buzzaTower(m) { // a windmill of 1821 on the hill over Porthcressa, restored in 1911 as a memorial; near to it made/buzzatower.js has it stone by stone
  const x = 644.723, z = -379.578;
  lathe(m, x, z, [[[2.613, 30.9]], [[2.613, 38.4], GRANITE], [[2.743, 38.4], DRESSED], [[2.743, 38.93], DRESSED], [[2.85, 38.95], DRESSED], [[2.6, 39.17], DRESSED], [[0.02, 39.17], LEAD]], 24);
  lathe(m, x, z, [[[3.66, 33.51]], [[3.676, 33.62], LEAD], [[2.6, 34.2], COVERS.slate]], 24);
  for (let i = 0; i < 6; i++) { const t = ((2.5 + 60 * i) * Math.PI) / 180; m.box({ x: x + 3.11 * Math.cos(t), z: z + 3.11 * Math.sin(t), a: t, l: 1.01, w: 0.464, y0: 30.9, y1: 33.55, ...DRESSED }); }
  m.box({ x: x - 0.223, z: z - 0.332, a: 1.082, l: 1.86, w: 1.86, y0: 39.1, y1: 39.7, ...paint(0xe9e9e4) }); m.box({ x: 645.48, z: -377.52, l: 0.09, w: 0.09, y0: 38.9, y1: 42.77, ...paint(0xeef0ec) });
}

// ---- Churches -------------------------------------------------------------------------------------------------------

const stMarysChurch = (mesh) => MADE_PARISH(mesh, 0, null, Maker); // the new church of 1838, its tower to the harbour: one drawing for near and far
function methodistChurch(m) { // from far off; closer to it is made/methodistchurch.js
  const a = -0.259, c = { a, foot: 4.5, cover: 'slate' };
  hall(m, { ...c, u: [663.6, 681.7], v: [-407, -395.3], eave: 12.7, ridge: 17.1, open: 4 });
  hall(m, { ...c, u: [670.8, 677.2], v: [-419.5, -407], eave: 9.2, roof: 0, cover: 'felt', open: 1 });
  hall(m, { ...c, u: [677.2, 683.3], v: [-422.6, -407], eave: 9.5, ridge: 11.4, turn: 1, open: 1 });
}
function stMartinsChurch(m) { // from far off; closer to it is made/stmartinschurch.js
  const a = -0.0534, c = { a, foot: 31, cover: 'slate' };
  hall(m, { ...c, u: [3132.65, 3150.28], v: [-5462.61, -5456.36], eave: 35.4, ridge: 37.6, open: 4 });
  hall(m, { ...c, u: [3130.32, 3134.67], v: [-5464.05, -5454.83], eave: 33.65, ridge: 35, turn: 1 });
  bellcote(m, a, 3132.95, -5459.51, 36.9, 41.37, 1.55);
  cross(m, 2854.30, 37.5, -5619.57, a);
}
function stAgnesChurch(m) { // from far off; closer to it is made/stagneschurch.js
  const a = -0.448, c = { a, foot: 7 };
  hall(m, { ...c, u: [-2781, -2767.5], v: [552.1, 562.8], eave: 13.1, ridge: 16.4, open: 4 });
  hall(m, { ...c, u: [-2783.8, -2780], v: [555.8, 559.6], eave: 17.1, roof: 0 });
  hall(m, { ...c, u: [-2784, -2779.8], v: [555.6, 559.8], foot: 17, eave: 17.2, ridge: 19.3, roof: 2, cover: 'slate' });
  hall(m, { ...c, u: [-2773.6, -2770.3], v: [562.7, 564.3], eave: 10.8, ridge: 11.8, turn: 1 });
}
const stNicholas = (mesh) => MADE_ST_NICHOLAS(mesh, 0, null, Maker); // Tresco, 1877-79: one drawing for near and far
function allSaints(m) { // Bryher, from far off; closer to it is made/allsaints.js, whose sizes these are
  const a = 0.0881, c = { a, foot: 3.6 };
  hall(m, { ...c, u: [-2436.12, -2422.15], v: [-4719.59, -4710.3], eave: 8.86, ridge: 11.87, open: 4 });
  hall(m, { ...c, u: [-2422.22, -2420.07], v: [-4717.74, -4712.2], eave: 10.07, ridge: 11.87 });
  hall(m, { ...c, u: [-2440.83, -2435.57], v: [-4712.29, -4707.02], eave: 11.54, ridge: 14.26, roof: 2, open: 0 });
  hall(m, { ...c, u: [-2438.65, -2436.12], v: [-4719.59, -4712.29], eave: 6.74, ridge: 8.22, roof: 3, turn: 1 });
}
function oldChurch(m) { // Old Town, what is left of the medieval church: as made/oldtownchurch.js has it
  const a = -0.1896, c = { a, foot: 7.6 };
  hall(m, { ...c, u: [1093.92, 1103.77], v: [162.64, 170.9], eave: 11.6, ridge: 14.95 });
  hall(m, { ...c, u: [1099.82, 1103.32], v: [159.54, 162.74], eave: 10.02, ridge: 11.55, turn: 1 });
  block(m, a, [1093.97, 1094.87], [165.94, 168.29], 13, 16.12, GRANITE); for (const v of [[167.44, 168.29], [165.94, 166.79]]) block(m, a, [1093.97, 1094.87], v, 16, 17.15, GRANITE);
}

// ---- Masts ---------------------------------------------------------------------------------------------------------

const chimney = built((m) => steelStack(m, { x: 702.95, z: -414.65, y: 16.5, top: 50 }));

// What stands, and from when. A year is given only where a source gives one.
export const LANDMARKS = [
  { name: "St Martin's Daymark", from: 1683, at: [4188, -6098], make: daymark, near: DAYMARK.daymark },
  { name: 'Trig pillar by the Daymark', from: 1936, at: [4192, -6087], make: trigPillar, near: DAYMARK.pillar },
  { name: 'Ruin by the Daymark', from: 0, at: [4216, -6078], make: daymarkRuin, near: DAYMARK.ruin },
  { name: 'Smaller ruin by the Daymark', from: 0, at: [4232, -6050], make: smallRuin, near: DAYMARK.secondRuin },
  { name: 'Bishop Rock Lighthouse', from: 1887, at: [-9294, 3558], make: (m, year) => bishopRock(m, 0, null, undefined, year), near: bishopRock },
  { name: 'Round Island Lighthouse', from: 1887, at: [183, -7718], make: (m) => roundIslandLight(m, 0), near: roundIslandLight },
  { name: 'St Agnes Lighthouse', from: 1680, at: [-1980, 1798], make: stAgnesLight, near: MADE_LIGHT },
  { name: 'Peninnis Lighthouse', from: 1911, at: [1106, 628], make: (m) => peninnisLight(m, 0), near: peninnisLight },
  { name: 'Star Castle', from: 1593, at: [-81, -642], make: (m) => MADE_STAR(m, 0.5, null, Maker), near: MADE_STAR },
  { name: 'Old Blockhouse', from: 1552, at: [-266, -5466], make: (m) => oldBlockhouse(m, 0.5, null, Maker), near: oldBlockhouse },
  { name: 'Ruined house, Samson', from: 1855, at: [-2343, -2597], make: (m) => samsonRuin(m, 0.5, null, Maker), near: samsonRuin },
  { name: 'Boulder walls, Middle Town lane', from: 0, at: [1922, -6181], make: (m) => middletownLane(m, 0.5, null, Maker), near: middletownLane },
  { name: "Wall below St Martin's Church", from: 0, at: [2816, -5650], make: (m) => stMartinsRoad(m, 0.5, null, Maker), near: stMartinsRoad },
  { name: "Cromwell's Castle", from: 1652, at: [-1820, -5968], make: cromwellsCastle, near: cromwellsCastleNear },
  ...[...RUNWAY_MARKINGS, ...APRON_PAINT].map(([name, at, near]) => ({ name, from: 1939, at, make: (m) => near(m, 0.5, null, Maker), near })), // St Mary's Airport
  ...GARRISON_WALLS.map(([name, at, near]) => ({ name, from: 1746, at, make: (m) => near(m, 0.5, null, Maker), near })),
  ...[...QUAY_SEA_WALL, ...HARBOUR_FACE].map(([name, at, near]) => ({ name, from: 0, at, make: (m, year) => near(m, 0.5, null, Maker, year), near })),
  { name: 'Higher Town Quay', from: 2008, at: HIGHER_TOWN_QUAY, make: (m) => higherTownQuay(m, 0.5, null, Maker), near: higherTownQuay },
  { name: 'Old Grimsby Quay', from: 0, at: OLD_GRIMSBY_QUAY, make: (m) => oldGrimsbyQuay(m, 0.5, null, Maker), near: oldGrimsbyQuay },
  { name: 'Concrete way at Ruin Beach', from: 0, at: RUIN_BEACH_WAY, make: (m) => ruinBeachWay(m, 0.5, null, Maker), near: ruinBeachWay },
  { name: 'Lifeboat slip at Carn Thomas', from: 1899, at: LIFEBOAT_SLIP, make: (m) => lifeboatSlip(m, 0.5, null, Maker), near: lifeboatSlip },
  { name: 'Church Quay', from: 2007, at: CHURCH_QUAY, make: (m) => churchQuay(m, 0.5, null, Maker), near: churchQuay },
  { name: 'St Agnes Quay', from: 2008, at: ST_AGNES_QUAY, make: (m) => stAgnesQuay(m, 0.5, null, Maker), near: stAgnesQuay },
  { name: "Anneka's Quay of timber", from: 1990, to: 2007, at: ANNEKAS_QUAY, make: (m) => annekasTimber(m, 0.5, null, Maker), near: annekasTimber },
  { name: "Anneka's Quay", from: 2008, at: ANNEKAS_QUAY, make: (m) => annekasQuay(m, 0.5, null, Maker), near: annekasQuay },
  { name: 'New Grimsby Quay', from: 2006, at: NEW_GRIMSBY_QUAY, make: (m) => newGrimsbyQuay(m, 0.5, null, Maker), near: newGrimsbyQuay },
  { name: 'Garrison Tower', from: 0, at: [-197, -334], make: (m) => garrisonTowerNear(m, 0, null, Maker), near: garrisonTowerNear },
  { name: 'Mounting block on the Garrison road', from: 0, at: [74, -569], make: (m) => mountingBlockGarrison(m, 0.5, null, Maker), near: mountingBlockGarrison },
  { name: 'Great cypress on the Garrison road', from: 0, at: [70, -555], make: (m) => garrisonCypress(m, 0.5, null, Maker), near: garrisonCypress },
  { name: 'Woolpack Battery', from: 0, at: [-210, 110], make: (m) => woolpackBattery(m, 0, null, Maker), near: woolpackBattery },
  { name: 'Woolpack Battery gun platform', from: 0, at: [-184, -142], make: (m) => woolpackGun(m, 0, null, Maker), near: woolpackGun },
  { name: 'Telegraph Tower', from: 1803, at: [1256, -2063], make: telegraphTower, near: MADE_TELEGRAPH },
  { name: 'Buzza Tower', from: 1821, at: [645, -380], make: buzzaTower, near: (...a) => { buzzaTowerNear(...a); buzzaHill(...a); } },
  { name: 'Burial chamber, Buzza Hill', from: 0, at: [601, -377], make: farChamber, near: buzzaChamber },
  { name: 'Smith Monument', from: 1872, at: [-950, -4310], make: (m) => smithMonument(m, 0), near: smithMonument },
  { name: "St Mary's Church", from: 1838, at: [652, -583], make: stMarysChurch, near: MADE_PARISH },
  { name: "St Mary's Methodist Church", from: 1899, at: [548, -566], make: methodistChurch, near: MADE_CHAPEL },
  { name: "St Martin's Church", from: 0, at: [2843, -5619], make: stMartinsChurch, near: MADE_MARTINS },
  { name: 'St Agnes Church', from: 0, at: [-2259, 1705], make: stAgnesChurch, near: MADE_CHURCH },
  { name: "St Nicholas's Church, Tresco", from: 1879, at: [-780, -5415], make: stNicholas, near: MADE_ST_NICHOLAS },
  { name: "All Saints' Church, Bryher", from: 0, at: [-2008, -4909], make: allSaints, near: MADE_ALL_SAINTS },
  { name: 'Old Town Church', from: 0, at: [1110, -44], make: oldChurch, near: MADE_OLD_TOWN_CHURCH },
  { name: 'Tresco Abbey', from: 1834, at: [-475, -4282], make: (m, year) => trescoAbbeyNear(m, 0, null, Maker, year), near: trescoAbbeyNear },
  { name: 'Boat yard, Porthloo', from: 0, at: [923, -1257], make: (m) => porthlooYard(m, 0.5, null, Maker), near: porthlooYard },
  { name: 'Thrift on Round Island', from: 0, at: ISLAND_THRIFT, make: (m) => islandThrift(new Maker(m, 0.5)), near: (mesh, level, b, Make) => islandThrift(new Make(mesh, level)) },
  { name: 'Cabin behind Blockhouse Cottages', from: 0, at: BLOCKHOUSE_CABIN, make: (m) => blockhouseCabin(m, 0.5, null, Maker), near: blockhouseCabin },
  { name: 'Boulders, Great Porth', from: 0, at: GREAT_PORTH_BOULDERS, make: (m) => greatPorthBoulders(m, 0.5, null, Maker), near: greatPorthBoulders },
  { name: 'Old Town sea wall', from: 0, at: OLD_TOWN_SEA_WALL, make: (m) => oldTownSeaWall(m, 0.5, null, Maker), near: oldTownSeaWall },
  { name: 'Old Town wall below the churchyard', from: 0, at: OLD_TOWN_WEST_WALL, make: (m) => oldTownWestWall(m, 0.5, null, Maker), near: oldTownWestWall },
  { name: 'Town Beach sea wall', from: 0, at: TOWN_BEACH_WALL, make: (m) => townBeachWall(m, 0.5, null, Maker), near: townBeachWall },
  { name: 'Porthcressa sea wall west', from: 0, at: PORTHCRESSA_WEST, make: (m) => porthcressaWest(m, 0.5, null, Maker), near: porthcressaWest },
  { name: 'Porthcressa sea wall east', from: 0, at: PORTHCRESSA_EAST, make: (m) => porthcressaEast(m, 0.5, null, Maker), near: porthcressaEast },
  { name: 'Porthcressa slip and rock bank', from: 0, at: PORTHCRESSA_SLIP, make: (m) => porthcressaSlip(m, 0.5, null, Maker), near: porthcressaSlip },
  { name: 'Quay road, Old Town', from: 0, at: OLD_TOWN_QUAY, make: (m) => oldTownQuay(m, 0.5, null, Maker), near: oldTownQuay },
  { name: 'Obelisk above Old Town Church', from: 0, at: SCHILLER_OBELISK, make: (m) => schillerObelisk(m, 0.5, null, Maker), near: schillerObelisk },
  { name: 'Kitchen garden and tunnels, Tresco Abbey', from: 2000, at: KITCHEN_GARDEN, make: (m) => kitchenGarden(m, 0.5, null, Maker), near: kitchenGarden },
  { name: 'Field gate, Old Town', from: 0, at: FIELD_GATE, make: (m) => fieldGate(m, 0.5, null, Maker), near: fieldGate },
  { name: 'Wall and post box, Old Town', from: 0, at: [1422.5, -247.5], make: (m) => postBoxLane(m, 0.5, null, Maker), near: postBoxLane },
  { name: 'Fence and gate by the old hut, Bryher', from: 0, at: HUT_FIELD, make: (m) => hutField(m, 0.5, null, Maker), near: hutField },
  { name: 'Gateway, Gugh', from: 0, at: GUGH_GATE, make: (m) => gughGate(m, 0.5, null, Maker), near: gughGate },
  { name: 'Meadow below the houses, Gugh', from: 0, at: GUGH_MEADOW, make: (m) => gughMeadow(m, 0.5, null, Maker), near: gughMeadow },
  { name: 'Vineyard, Higher Town', from: 0, at: VINEYARD, make: (m) => vineyard(m, 0.5, null, Maker), near: vineyard },
  { name: 'Bank above Porthmellon beach', from: 0, at: [748, -688], make: (m) => porthmellonBank(m, 0.5, null, Maker), near: porthmellonBank },
  { name: 'Road by the boarded shelter, Old Town', from: 0, at: [905, -292], make: (m) => busShelterRoad(m, 0.5, null, Maker), near: busShelterRoad },
  { name: 'Lane junction, Porth Loo Lane', from: 0, at: [903, -1522], make: (m) => porthlooJunction(m, 0.5, null, Maker), near: porthlooJunction },
  { name: 'Halangy Down transmitter', from: 1969, at: [1156, -2479], make: (m) => halangyMast(m, 0), near: halangyMast },
  { name: 'Cove before Carn Adnis', from: 0, at: CARN_ADNIS, make: (m) => carnAdnis(m, 0.5, null, Maker), near: carnAdnis },
  { name: 'Crags behind Chafford, Bryher', from: 0, at: CHAFFORD_HILL, make: (m) => chaffordHill(m, 0.5, null, Maker), near: chaffordHill },
  { name: 'Heath above Halangy Point', from: 0, at: HALANGY_HEATH, make: (m) => halangyHeath(m, 0.5, null, Maker), near: halangyHeath },
  ...BEACON_LANDMARKS.map(([name, at, from, to, near]) => ({ name, from, to, at, make: (m, year) => near(m, 0.5, null, Maker, year), near })), // beacons, leading marks and poles; the buoys float (scilly/marks.js)
  { name: 'Power station chimney', from: 1973, at: [702, -415], make: (m) => chimney(m, 0), near: chimney }, // about 33.5 m, its looks and its height from P472, whose camera fits Buzza Tower, the houses below it and the hills behind
  ...[['Telegraph, the tall mast', [1254, -2115], tallMast], ['Telegraph, the mast with dishes', [1315, -2029], dishMast], ['Telegraph, the third mast', [1310, -2012], plainMast]].map(([name, at, near]) => ({ name, from: 1970, at, make: (m) => near(m, 0), near })),
];

const stood = (l, year) => year >= l.from && year <= (l.to ?? Infinity);
export function addLandmarks(cells, year) {
  for (const l of LANDMARKS) if (stood(l, year)) { const m = cells.at(...l.at); if (!l.near) l.make(m, year); }
}
// Those made by hand from photographs, `near`, are drawn anew for each level of detail: `make` far off, `near` closer to. here: (x, z) => whether it is in the square being built.
// sound: Squares' own, for one with a mistake in it.
export function addNearLandmarks(mesh, year, level, here, sound = (m, what, make) => make()) {
  for (const l of LANDMARKS) if (l.near && stood(l, year) && here(...l.at)) sound(mesh, `landmark at ${l.at}`, () => (level > 0 ? l.near(mesh, level, null, Maker, year) : l.make(mesh, year)), () => l.make(mesh, year));
}
