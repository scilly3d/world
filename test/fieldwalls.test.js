import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FieldWalls, SMALLEST, SQUARE, UNIT, layStones } from '../src/scenery/fieldwalls.js';
import { Mesh } from '../src/scenery/mesh.js';
import { addHeart, stoneMesh } from '../src/scenery/stoneshape.js';
import { HEART, TOP_, addWall } from '../src/scenery/walls.js';

const rows = JSON.parse(readFileSync(new URL('../public/scenery/walls.json', import.meta.url))).walls.filter((w) => w[0] === 0), some = rows.filter((_, i) => i % 12 === 0);
// How far a place is from the line of a wall, and how high the wall is at the nearest place on it.
function beside(row, x, z) {
  let best = [Infinity, 0, 0];
  for (let k = 1; k + 5 < row.length; k += 5) { const [a, b, t, f, , c, d, t2, f2] = row.slice(k, k + 10).map((v) => v / 10), L = (c - a) ** 2 + (d - b) ** 2, u = L ? Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / L)) : 0, off = Math.hypot(x - a - (c - a) * u, z - b - (d - b) * u); if (off < best[0]) best = [off, t + (t2 - t) * u, f + (f2 - f) * u]; }
  return best;
}

test('a field wall is stones of a size to lift, in the wall and no higher than it', () => {
  for (const row of some) for (const style of ['boulder', 'garden']) {
    const stones = layStones(row, style); assert.ok(stones.length > 3);
    for (const p of stones) {
      for (const k of ['x', 'y', 'z', 'a', 'b', 'h', 'turn', 'along', 'across', 'round', 'over']) assert.ok(Number.isFinite(p[k]), k);
      assert.ok(Math.max(p.a, p.b, p.h) < 0.62 && Math.min(p.a, p.b, p.h) > 0.03, `${p.a} ${p.b} ${p.h}`); assert.ok(Math.max(p.a, p.b, p.h) < 255 * UNIT);
      const [off, top, foot] = beside(row, p.x, p.z); assert.ok(off < 0.35, `${off} m from the line`); assert.ok(p.y < top + 0.35 && p.y > foot - 0.1, `${p.y} in ${foot} to ${top}`);
    }
  }
});

test('its faces have no holes to speak of, and it is laid the same every time', () => {
  const row = [0, 0, 0, 115, -40, 6, 300, 0, 115, -40, 6], stones = layStones(row); assert.deepEqual(stones, layStones(row)); // 30 m, 11.5 m up in the air: the foot is 0.4 m under the ground
  const flat = [0, 0, 0, 12, -4, 6, 300, 0, 12, -4, 6], laid = layStones(flat); let on = 0, n = 0;
  for (const side of [-1, 1]) for (let x = 0.5; x < 29.5; x += 0.07) for (let y = 0.05; y < 1.0; y += 0.07) { n++; if (laid.some((p) => p.z * side > -0.12 && (Math.abs(x - p.x) / p.a) ** 4 + (Math.abs(y - p.y) / p.h) ** 4 < 1)) on++; }
  assert.ok(on / n > 0.96, `${on / n} of its faces`);
});

test('every stone is in one square, and in one run of it at each size', () => {
  const walls = new FieldWalls(some), squares = walls.keys().map((k) => [k, walls.build(k)]); let n = 0;
  for (const [key, { at, look, tree }] of squares) {
    const count = at.length / 4; assert.equal(look.length, count * 8); n += count; if (!count) { assert.equal(tree, null); continue; }
    assert.ok(at.byteLength + look.byteLength < 1e6, key); // as much as is sent to the graphics card in one frame
    const walk = (t) => { assert.ok(t.count > 0 && t.side >= SMALLEST); for (let i = t.first; i < t.first + t.count; i++) assert.ok(at[i * 4] >= t.x * 100 - 1 && at[i * 4] <= (t.x + t.side) * 100 + 1 && at[i * 4 + 1] >= t.z * 100 - 1 && at[i * 4 + 1] <= (t.z + t.side) * 100 + 1); let next = t.first; for (const k of t.kids) { assert.equal(k.first, next); next += k.count; walk(k); } if (t.kids.length) assert.equal(next, t.first + t.count); };
    assert.equal(tree.side, SQUARE); assert.equal(tree.count, count); walk(tree);
  }
  assert.equal(n, some.reduce((s, r) => s + layStones(r).length, 0));
});

test('the strip behind the stones draws in at every corner, and sinks at the top', () => {
  const m = new Mesh(); addWall(m, [0, 0, 0, 12, -4, 6, 300, 0, 12, -4, 6]);
  for (let i = 0; i < m.vertices; i++) {
    assert.equal(m.kind[i * 4 + 3], HEART); const top = m.face[i * 2] > TOP_ / 2, dx = m.face[i * 2] - (top ? TOP_ : 0), dz = m.face[i * 2 + 1], [x, y, z] = m.position.slice(i * 3, i * 3 + 3);
    assert.equal(top, y > 0); assert.ok(dz * z < 0 && Math.abs(dz) > 0.99); if (x < 0.1) assert.ok(dx > 0.99); else if (x > 29.9) assert.ok(dx < -0.99); else assert.ok(Math.abs(dx) < 1e-6);
  }
});

test('as triangles a stone is closed, faces outwards and fills the room it was given', () => {
  for (const p of layStones(rows[40]).slice(0, 60)) {
    const { position, normal, index } = stoneMesh(p, [2, 2]), P = (i) => position.slice(i * 3, i * 3 + 3), edges = new Map(); let volume = 0, out = 0; assert.ok([...position, ...normal].every(Number.isFinite));
    for (let i = 0; i < index.length; i += 3) {
      const t = index.slice(i, i + 3), [a, b, c] = t.map((k) => P(k).map((v, j) => v - [p.x, p.y, p.z][j])), n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
      volume += (a[0] * n[0] + a[1] * n[1] + a[2] * n[2]) / 6; if (n[0] * normal[t[0] * 3] + n[1] * normal[t[0] * 3 + 1] + n[2] * normal[t[0] * 3 + 2] > 0) out++; t.forEach((k, j) => { const e = [k, t[(j + 1) % 3]].sort((x, y) => x - y).join(); edges.set(e, (edges.get(e) ?? 0) + 1); });
    }
    assert.ok([...edges.values()].every((n) => n === 2)); assert.ok(out > (index.length / 3) * 0.9); const share = volume / (8 * p.a * p.b * p.h); assert.ok(share > 0.3 && share < 0.95, `${share}`);
  }
  const m = new Mesh(); addHeart(m, rows[40]); assert.ok(m.vertices > 10 && m.position.every(Number.isFinite) && m.face.length === m.vertices * 2);
});
