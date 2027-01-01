// The 1 m squares of rocky ground: that the files agree with each other and the map, and that they take the land's place cleanly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Heights } from '../src/scilly/heights.js';
import { LandMesh } from '../src/scilly/mesh.js';
import { CloseLand, workers } from '../src/scilly/close.js';
import { BED, CAST, LOOSE, MAT, PLACED, WEED, fitBlocks } from '../src/scilly/blocks.js';
import shores from '../src/scilly/shores.js';
import { carver } from '../src/scilly/carve.js';
import { ROUND, SIDE, UNIT, buildClose, inner, letDown, lower, ready, unpackClose, settle, widen } from '../src/scilly/close-build.js';

const from = (name) => readFile(new URL(`../public/scilly/${name}`, import.meta.url));
const map = await Heights.load(async (name) => new Response(await from(name)));
const list = JSON.parse(await from('close.json')), has = new Set(list.patches.map(String));
const square = async (i, j) => unpackClose(new Uint8Array(await from(`close/${i}_${j}.bin`)), list.step);
const N = SIDE + 2;
await ready;

test('every square unpacks, and squares side by side agree along their edge', async () => {
  for (const [i, j] of list.patches) {
    const h = await square(i, j);
    assert.ok(h.every((v) => v > -80 && v < 60), `${i}_${j}`);
    if (!has.has(`${i + 1},${j}`)) continue;
    const e = await square(i + 1, j);
    for (let k = 0; k < N; k++) assert.ok(Math.abs(h[k * N + N - 2] - e[k * N]) < 1e-3 && Math.abs(h[k * N + N - 1] - e[k * N + 1]) < 1e-3, `${i}_${j} row ${k}`);
  }
});

test('no wave is left standing: where the map has deep water, so have the squares', async () => {
  for (const [i, j] of list.patches.filter((_, k) => k % 12 === 0)) {
    const h = await square(i, j), x0 = map.x0 + i * SIDE, z0 = map.z0 + j * SIDE;
    await map.want(x0 + 128, z0 + 128, 10); await map.want(x0 + 128, z0 + 128, 10);
    for (let v = 4; v < SIDE - 4; v += 3) for (let u = 4; u < SIDE - 4; u += 3) {
      let top = -99;
      for (const a of [-4, -2, 0, 2, 4]) for (const b of [-4, -2, 0, 2, 4]) top = Math.max(top, map.at(x0 + u + a, z0 + v + b));
      if (top < -3) assert.ok(h[(v + 1) * N + u + 1] < -2, `${i}_${j} at ${u}, ${v}: ${h[(v + 1) * N + u + 1]}`);
    }
  }
});

test('no stone of a great rock hangs in the air: each goes into the ground all round or into the stone below it', async () => {
  for (const { carn } of shores) for (const [k, [x, z, a, b, half, , top]] of (carn?.stones ?? []).entries()) {
    const i = Math.floor((x - map.x0) / SIDE), j = Math.floor((z - map.z0) / SIDE), h = await square(i, j), foot = top - 2 * half;
    const ground = (u, v) => h[(Math.floor(v - map.z0) - j * SIDE + 1) * N + Math.floor(u - map.x0) - i * SIDE + 1];
    const buried = [[-1, 0], [1, 0], [0, -1], [0, 1]].every(([u, v]) => ground(x + u * a * 0.7, z + v * b * 0.7) > foot);
    const held = carn.stones.some(([u, v, c, d, , turn, t, gx, gz], n) => { const p = x - u, q = z - v, over = t + gx * p + gz * q; return n !== k && over < top && over > foot + 0.1 && Math.hypot((p * Math.cos(turn) + q * Math.sin(turn)) / c, (q * Math.cos(turn) - p * Math.sin(turn)) / d) < 0.85; }); // the stone below as it lies, turned and leaning
    assert.ok(buried || held, `stone ${k} at ${x}, ${z}: its foot is at ${foot.toFixed(1)} m`);
  }
});

test('a mesh has the same edge at every level, faces up, and gets lighter', async () => {
  const h = await square(49, 13), edges = [], sizes = []; // Top Rock
  for (const off of [0.08, 0.2, 0.5]) {
    const { position: p, normal, index } = buildClose(h, off), edge = new Set();
    for (let k = 0; k < p.length; k += 4) if (p[k] === 0 || p[k] === SIDE / UNIT || p[k + 2] === 0 || p[k + 2] === SIDE / UNIT) edge.add(`${p[k]},${p[k + 1]},${p[k + 2]}`);
    edges.push([...edge].sort().join(' ')); sizes.push(index.length);
    for (let k = 1; k < normal.length; k += 4) assert.ok(normal[k] >= 0);
    let area = 0, folded = 0; // seen from above, the skirts aside, the triangles cover the square once, bar a few folded at a cliff's edge
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = [index[t] * 4, index[t + 1] * 4, index[t + 2] * 4];
      if ([a, b, c].some((q) => p[q] < 0 || p[q + 2] < 0 || p[q] > SIDE / UNIT || p[q + 2] > SIDE / UNIT)) continue;
      const up = ((p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2])) / 2;
      area += up * UNIT * UNIT; if (up < 0) folded -= up * UNIT * UNIT;
    }
    assert.ok(Math.abs(area - SIDE * SIDE) < 1 && folded < 65, `${area}, folded ${folded}`);
  }
  assert.ok(edges[0] === edges[1] && edges[1] === edges[2]);
  assert.ok(sizes[0] > 1.4 * sizes[1] && sizes[1] > 1.4 * sizes[2], sizes.join());
});

const wide = async (i, j) => { const near = {}; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) near[`${a},${b}`] = has.has(`${i + a},${j + b}`) ? await square(i + a, j + b) : null; return widen(near['0,0'], (a, b) => near[`${a},${b}`]); };

test('a square with its neighbours round it is the same ground seen from either side', async () => {
  const a = await wide(48, 13), b = await wide(49, 13), W = SIDE + 2 * ROUND;
  for (let j = ROUND; j < W - ROUND; j += 5) for (let i = 0; i < 2 * ROUND; i++) assert.ok(Math.abs(a[j * W + i + SIDE] - b[j * W + i]) < 1e-4 && a.stony[j * W + i + SIDE] === b.stony[j * W + i], `${i}, ${j}`);
});

test('blocks of rock stand where the survey has rock, at its height, and hide the ground let down under them', async () => {
  for (const [i, j] of [[49, 14], [49, 13], [40, 9]]) {
    const h = await wide(i, j), W = SIDE + 2 * ROUND, f = fitBlocks(h, i * SIDE, j * SIDE), bare = inner(h), top = new Float32Array(SIDE * SIDE).fill(-99);
    assert.deepEqual(fitBlocks(h, i * SIDE, j * SIDE).big.at, f.big.at, 'the same every time');
    for (const { at, look, tiles } of [f.big, f.small]) {
      assert.equal(tiles.reduce((n, t) => n + t[1], 0), at.length / 4);
      for (let k = 0; k < at.length / 4; k++) {
        const [x, z, y] = [0, 1, 2].map((q) => at[k * 4 + q] / 100), [a, b] = [look[k * 8] * 0.03, look[k * 8 + 1] * 0.03], t = (look[k * 8 + 4] / 255) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t);
        for (let u = -a; u <= a; u += 0.4) for (let v = -b; v <= b; v += 0.4) { const p = Math.floor(x + c * u - s * v), q = Math.floor(z + s * u + c * v); if (p >= 0 && q >= 0 && p < SIDE && q < SIDE) top[q * SIDE + p] = Math.max(top[q * SIDE + p], y); }
      }
    }
    const down = letDown(h); let n = 0, off = 0, naked = 0;
    for (let q = 2; q < SIDE - 2; q++) for (let p = 2; p < SIDE - 2; p++) { const k = (q + ROUND) * W + p + ROUND, y = h[k]; if (!bare[q * SIDE + p] || y < -1.5) continue; n++; assert.ok(down[k] < y); if (top[q * SIDE + p] < down[k]) naked++; let lo = y, hi = y; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const v = h[k + b * W + a]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
      if (top[q * SIDE + p] < lo - 0.5 || top[q * SIDE + p] > hi + 1) off++; }
    assert.ok(n > 3000 && naked / n < 0.06 && off / n < 0.04, `${i}_${j}: of ${n} m2, ${naked} bare and ${off} far off`);
    for (let k = 0; k < f.weed.at.length; k += 4) assert.ok(f.weed.at[k + 2] / 100 < (f.weed.look[k * 2 + 2] < CAST ? WEED + 0.8 : 3.6)); // grown, or thrown up on the beach
  }
});

test('the great boulder at the end of Campsite beach is one rounded stone', async () => {
  const { at, look } = fitBlocks(await wide(48, 17), 8 * SIDE, -23 * SIDE).big, there = [];
  for (let k = 0; k < at.length / 4; k++) if (look[k * 8 + 3] === 255 && Math.hypot(at[k * 4] / 100 + 2048 - 2158, at[k * 4 + 1] / 100 - 5888 + 5793) < 3) there.push(at[k * 4 + 2] / 100);
  assert.equal(there.length, 1); assert.ok(Math.abs(there[0] - 5.4) < 0.3);
});

test('beds of weed grow only where the map of kinds has them, below the reach of weed, and leave the rocks be', async () => {
  const h = await wide(48, 17), on = new Uint8Array(64 * 64), none = fitBlocks(h, 8 * SIDE, -23 * SIDE); for (let j = 0; j < 64; j++) for (let i = 0; i < 32; i++) on[j * 64 + i] = 1;
  const { beds, big } = fitBlocks(h, 8 * SIDE, -23 * SIDE, on); assert.equal(none.beds.at.length, 0); assert.ok(beds.at.length / 4 > 5000);
  for (let k = 0; k < beds.at.length; k += 4) assert.ok(beds.look[k * 2 + 2] >= BED && beds.at[k] <= 12800 + 500 && beds.at[k + 2] / 100 < WEED + 0.2);
  assert.ok(Math.abs(big.at.length - none.big.at.length) < 0.05 * none.big.at.length); // but for a loose stone or two
});

test('beside a quay the land is sunk under it, and rocks lie up to its walls', async () => {
  const { quays } = JSON.parse(await readFile(new URL('../public/scenery/quays.json', import.meta.url))), x0 = 1280, z0 = -6400, h = await wide(45, 15), low = lower(h, x0, z0, (at) => carver(quays, at)), q = quays.find((k) => k.name === 'Lower Town Quay');
  const { position: p } = buildClose(letDown(low), 0.08, 2), { small, big } = fitBlocks(low, x0, z0), on = (x, z) => { let inside = false; for (let i = 0, j = q.ring.length - 1; i < q.ring.length; j = i++) { const [ax, az] = q.ring[j], [bx, bz] = q.ring[i]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside; } return inside; };
  const top = Math.max(...q.ring.map((r) => r[2])); let under = 0; for (let k = 0; k < p.length; k += 4) if (on(p[k] * UNIT + x0, p[k + 2] * UNIT + z0)) { under++; assert.ok(p[k + 1] * UNIT < top); }
  assert.ok(under > 20 && big.at.length / 4 > 300 && small.at.length / 4 > 5000);
  for (const { at } of [big, small]) { let n = 0; for (let k = 0; k < at.length; k += 4) { const x = at[k] / 100 + x0, z = at[k + 1] / 100 + z0; if (on(x, z) && at[k + 2] / 100 > q.ring.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a))[2] + 0.2) n++; } assert.ok(n < 3, `${n} on the deck`); }
});

test('the bank south of Lower Town Quay has its stones from photographs, set in the ground, and no others', async () => {
  const bank = shores[1], x0 = 1280, z0 = -6144, h = await wide(45, 16), { big, small } = fitBlocks(h, x0, z0), laid = [];
  for (const { at } of [big, small]) for (let k = 0; k < at.length; k += 4) { const x = at[k] / 100 + x0, z = at[k + 1] / 100 + z0; if (x > 1443 && x < 1457 && z > -6130 && z < -6106) laid.push([x, z, at[k + 3]]); }
  const near = (x, z) => bank.stones.find((s) => Math.hypot(s[0] - x, s[1] - z) < 0.05);
  assert.ok(laid.length > 5); for (const [x, z, foot] of laid) { const s = near(x, z); assert.ok(s, `${x}, ${z}`); assert.equal(foot < 0, !!s[6]); }
});

test('squares take the place of patches near the eye, one or the other, and are let go behind it', async () => {
  const land = new LandMesh(map, null), asked = [];
  let fail = true;
  const maker = { works: true, ask: async ({ url, off }) => { asked.push(url); if (fail) { fail = false; throw new Error('test: one lost on the way'); } const [i, j] = url.match(/(\d+)_(\d+)/).slice(1).map(Number); return buildClose(await square(i, j), off); } };
  const close = new CloseLand({ list, dir: '', tall: () => 1080, group: land.group, maker });
  land.setClose(close);
  const at = async (x, z) => { for (let k = 0; k < 400; k++) { const left = land.update({ x, y: 2, z }, Infinity) + close.wanted.length; if (!left) break; await new Promise((r) => { setTimeout(r, 2); }); } };
  const shown = () => land.group.children.filter((m) => m.visible && m.name === 'close');
  close.fetch = ((was) => function (p, l) { return was.call(this, p, l).then(() => { if (p.close) p.close.after = 0; }); })(close.fetch); // no waiting before trying again
  await at(1130, 850);
  assert.ok(shown().length > 4, `${shown().length} near Peninnis`);
  assert.ok(asked.length > shown().length - 1);
  for (const c of shown()) assert.equal(land.group.children.filter((m) => m.visible && m.position.x === c.position.x && m.position.z === c.position.z).length, 1, 'drawn twice');
  await at(-9000, 9000);
  assert.equal(land.group.children.filter((m) => m.name === 'close').length, 0);
});

test("beside Lower Town Quay the sand is clean to the north and green weed grows on the south side, as photographs have it", async () => {
  const x0 = 5 * SIDE, z0 = -25 * SIDE, f = fitBlocks(await wide(45, 15), x0, z0), near = (part, x, z, r, only = () => true) => { let n = 0; for (let i = 0; i < part.at.length / 4; i++) if (Math.hypot(part.at[i * 4] / 100 + x0 - x, part.at[i * 4 + 1] / 100 + z0 - z) < r && only(part.look[i * 8 + 2])) n++; return n; }, green = (k) => k >= MAT && k < MAT + 10;
  for (const [x, z] of [[1424, -6200.5], [1434, -6195], [1455, -6190]]) assert.equal(near(f.big, x, z, 2) + near(f.small, x, z, 2), 0, `a stone at ${x} ${z}`);
  assert.ok(near(f.big, 1448.4, -6190.3, 0.5) === 1, 'the one boulder there');
  assert.ok(near(f.weed, 1444, -6182, 2, green) > 150); assert.equal(near(f.weed, 1444, -6193, 2, green), 0);
});

test('several workers share the squares out, and one that fails is noticed', () => {
  const asked = [[], [], []]; let n = 0; const made = [], pool = workers(3, () => { const i = n++, w = { works: true, ask: (what) => { asked[i].push(what); return Promise.resolve(what); } }; made.push(w); return w; });
  for (let k = 0; k < 7; k++) pool.ask(k);
  assert.deepEqual(asked, [[0, 3, 6], [1, 4], [2, 5]]); assert.equal(pool.n, 3); assert.equal(pool.works, true);
  made[1].works = false; assert.equal(pool.works, false);
});

test('a floor that is `only` its own ring leaves the land beside it alone; another lets it down', () => {
  const hill = (x, z) => 10 - 0.1 * Math.hypot(x, z), ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (q, x) => carver([{ ring, floor: 9, ...q }], hill)(x, 0, hill(x, 0), 1);
  assert.equal(at({ only: true }, 0), 9); assert.equal(at({}, 0), 9);
  assert.equal(at({ only: true }, 2), hill(2, 0)); assert.ok(at({}, 2) < hill(2, 0) - 0.3);
  assert.equal(carver([{ ring, floor: 9, only: true }], hill).rings[0].only, true); // the worker is told too
});

test('a bank of cobbles is small stones lying close, not blocks of rock, and boulders stay where the survey is uneven', async () => {
  // The bar out to White Island, off St Martin's (P2163), all taken for shingle.
  const h = await wide(49, 12), beds = new Uint8Array(66 * 66).fill(2), s = settle(h, beds), W = SIDE + 2 * ROUND, near = (b) => Math.hypot(b.x - 121, b.z - 90) < 30; // cm to m below
  const list = ({ at, look }) => Array.from({ length: at.length / 4 }, (_, i) => ({ x: at[i * 4] / 100, z: at[i * 4 + 1] / 100, y: at[i * 4 + 2] / 100, foot: at[i * 4 + 3], long: 0.06 * Math.max(look[i * 8], look[i * 8 + 1]) })).filter(near);
  const was = fitBlocks(h, 9 * SIDE, -28 * SIDE), now = fitBlocks(s, 9 * SIDE, -28 * SIDE, beds), rocks = (f) => [...list(f.big), ...list(f.small)].filter((b) => b.foot < LOOSE), cobbles = list(now.small).filter((b) => b.foot >= LOOSE && b.foot < PLACED).map((b) => b.long).sort((p, q) => p - q);
  assert.ok(rocks(now).length < 0.5 * rocks(was).length && rocks(now).length > 20, `${rocks(was).length} rocks, now ${rocks(now).length}`);
  const at = (p) => cobbles[Math.floor(p * cobbles.length)]; assert.ok(cobbles.length > 4000 && at(0.5) > 0.2 && at(0.5) < 0.45 && at(0.9) < 0.75, `${cobbles.length}: ${at(0.1)}, ${at(0.5)}, ${at(0.9)}`);
  for (const b of list(now.small)) { const y = h[(Math.floor(b.z) + ROUND) * W + Math.floor(b.x) + ROUND]; assert.ok(b.foot < LOOSE || b.y - y < 0.9, `a cobble ${b.y - y} m up at ${b.x}, ${b.z}`); }
  assert.ok(h.stony !== s.stony && !settle(h, new Uint8Array(66 * 66)).cobbles.some((v) => v), 'nothing changes where there are no cobbles');
});

test('the rock of a cliff is split along its joints, and no piece of it hangs in the air', async () => {
  for (const [i, j, least] of [[54, 16, 6000], [45, 40, 2000]]) { // the Daymark's cove on St Martin's, and St Mary's
    const h = await wide(i, j), w = Math.sqrt(h.length), off = (w - SIDE) / 2, ground = (x, z) => h[Math.floor(z + off) * w + Math.floor(x + off)], f = fitBlocks(h, map.x0 + i * SIDE, map.z0 + j * SIDE), near = new Map(), pieces = [], about = [-2, -1, 0, 1, 2];
    for (const { at, look } of [f.big, f.small]) for (let n = 0; n < at.length / 4; n++) {
      const [x, z, top] = [0, 1, 2].map((q) => at[n * 4 + q] / 100), [a, b, half, round, turn] = look.subarray(n * 8, n * 8 + 5), o = { x, z, top, a: a * 0.0322, b: b * 0.0322, foot: top - half * 0.06, turn: (turn / 255) * 2 * Math.PI }, key = `${x >> 2},${z >> 2}`;
      if (!near.has(key)) near.set(key, []); near.get(key).push(o); if (round < 0.11 * 255 && Math.max(o.a, o.b) > 0.4) pieces.push(o);
    }
    assert.ok(pieces.length > least, `${pieces.length}`);
    for (const o of pieces) {
      const rests = (p) => { const c = Math.cos(p.turn), s = Math.sin(p.turn), x = o.x - p.x, z = o.z - p.z; return p !== o && p.foot < o.foot + 0.05 && p.top > o.foot - 0.12 && Math.abs(c * x + s * z) < p.a + 0.25 && Math.abs(c * z - s * x) < p.b + 0.25; };
      assert.ok(ground(o.x, o.z) > o.foot - 0.15 || about.some((p) => about.some((q) => near.get(`${(o.x >> 2) + p},${(o.z >> 2) + q}`)?.some(rests))), `${i}_${j}: ${JSON.stringify(o)}`);
    }
  }
});
