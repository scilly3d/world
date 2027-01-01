// The full-detail export (tools/export): the same things as the browser builds, whole, and called by the right names.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import test from 'node:test';
import { METALS, stuffOf, told } from '../tools/export/stuff.mjs';
import { writeGlb } from '../tools/export/glb.mjs';

const { FINE, CLOSE } = await import('../src/scenery/squares.js'), { Told, fewer, gather, reader, sortOut } = await import('../tools/export/build.mjs'), { LAYER } = await import('../src/scenery/textures.js');
const read = (n) => JSON.parse(fs.readFileSync(new URL(`../public/scenery/${n}.json`, import.meta.url))), squares = reader(read), white = new Proxy({}, { get: () => 1 });
const key = '48,-83', want = { kind: 'built', key, side: CLOSE, year: 2027 }; // by Higher Town Quay

test('a square is exported with everything the browser builds in it', () => {
  const { leaves } = Told.prototype; Told.prototype.leaves = undefined; // what only the export adds
  try {
    for (const k of [key, '46,-89']) {
      const m = gather(squares, { ...want, key: k }), b = squares.build({ ...want, key: k, level: FINE });
      assert.ok(m.vertices > 100, k); assert.equal(m.index.length, b.index.length); assert.equal(m.stuff.length, m.vertices, 'every point is told of');
    }
  } finally { Told.prototype.leaves = leaves; }
});

test('its triangles come out with places, normals and names a plain reader can use, in a file that holds together', () => {
  const at = [3031, 0, -5156], parts = fewer(sortOut(gather(squares, want), { at, white, sizes: {} })), names = parts.map((p) => p.material.name);
  assert.equal(new Set(names).size, names.length, 'no two materials of one name');
  for (const p of parts) {
    const n = p.position.length / 3; assert.ok(p.index.every((i) => i < n)); assert.equal(p.uv.length, n * 2); assert.ok(p.position.every(Number.isFinite) && p.uv.every(Number.isFinite));
    for (let i = 0; i < p.normal.length; i += 3) assert.ok(Math.abs(Math.hypot(p.normal[i], p.normal[i + 1], p.normal[i + 2]) - 1) < 0.02, p.material.name);
  }
  const file = `${fs.mkdtempSync(`${os.tmpdir()}/export-`)}/one.glb`, bytes = writeGlb(file, { name: 'one', at, parts: parts.map((p, i) => ({ ...p, material: i })), materials: parts.map((p) => ({ name: p.material.name })), textures: [] }), b = fs.readFileSync(file);
  assert.equal(b.length, bytes); assert.equal(b.readUInt32LE(8), bytes); const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))); assert.equal(json.meshes[0].primitives.length, parts.length); assert.deepEqual(json.nodes[0].translation, at);
});

test('a window drawn by rule has glass, and a frame with some size to it', () => {
  const m = new Told(); m.poly([[0, 0, 0], [6, 0, 0], [6, 2.5, 0], [0, 2.5, 0]], { layer: LAYER.render, color: [200, 200, 200], uv: (p) => [p[0], p[1]], face: [6, 2.5], open: 3, seed: 7, door: 0 });
  const parts = sortOut(m, { at: [0, 0, 0], white, sizes: {} }), of = (s) => parts.find((p) => p.material.surface === s); assert.ok(of('window glass')); const f = of('window frame');
  let area = 0; for (let i = 0; i < f.index.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => f.position.subarray(f.index[i + k] * 3, f.index[i + k] * 3 + 3)), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]); area += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; }
  assert.ok(area > 0.5, `${area} m2 of frame`);
});

test('things are called after the names their makers gave them', () => {
  for (const [n, s] of [['GALVANISED', 'galvanised steel'], ['LEAD', 'lead'], ['LEADS', 'lead'], ['OAK', 'wood'], ['UPVC', 'plastic'], ['RUSTY', 'rusty iron'], ['CLAY', 'terracotta'], ['CUT', undefined], ['WHITE', undefined], ['LEAF', undefined], ['LEDGE', undefined]]) assert.equal(stuffOf(n), s, n);
  assert.ok(METALS.has('brass') && !METALS.has('iron'));
  const code = told("const A1 = 1, IRON = { layer: 0 };\nexport function slated(m, f) {}\n"); assert.match(code, /mark\('IRON', IRON\)/); assert.match(code, /slated = scenerySays\.within\('slate', slated\)/);
  const parts = sortOut(gather(squares, want), { at: [0, 0, 0], white, sizes: {} }), surfaces = new Set(parts.map((p) => p.material.surface)); assert.ok(surfaces.size > 3, [...surfaces].join());
});

test('no quay is left without its stains', async () => {
  const { COATS } = await import('../tools/export/coats.mjs'), page = fs.readFileSync(new URL('../src/scenery/index.js', import.meta.url), 'utf8');
  const worn = [...page.matchAll(/coat\([^;]*?'([\w-]+)\.webp'/g)].map((m) => m[1]); assert.ok(worn.length > 2); for (const w of worn) assert.ok(COATS[w], `${w}: add it to tools/export/coats.mjs`);
  for (const [name, make] of Object.entries(COATS)) for (const c of make(2027, read('quays'))) { assert.ok(c.position.length > 9, name); assert.equal(c.position.length / 3, c.uv.length / 2); }
});

test('every stone of a field wall is one of those made, put where the browser has it and of its size', async () => {
  const { SHAPES, SKIN, drawSkins, laid, matrixOf, shapeOf, shapes } = await import('../tools/export/stones.mjs'), { stoneMesh } = await import('../src/scenery/stoneshape.js');
  const all = squares.stones.stones(0), key = `${Math.floor(all[0].x / CLOSE)},${Math.floor(all[0].z / CLOSE)}`, { many, matrices } = laid(squares.stones, [key], CLOSE); assert.equal(matrices.length / 16, squares.stones.build(key).at.length / 4); assert.equal(many.length, SHAPES); assert.equal(many.reduce((a, b) => a + b), matrices.length / 16);
  for (const s of all.slice(0, 12)) {
    const n = shapeOf(s), [p] = shapes(n, n + 1), m = matrixOf(s), real = stoneMesh(s, [4, 3]).position, span = (a) => [0, 1, 2].map((k) => { let lo = Infinity, hi = -Infinity; for (let i = k; i < a.length; i += 3) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } return [lo, hi]; }), put = [];
    for (let i = 0; i < p.position.length; i += 3) for (const k of [0, 1, 2]) put.push(m[k] * p.position[i] + m[4 + k] * p.position[i + 1] + m[8 + k] * p.position[i + 2] + m[12 + k]);
    const a = span(put), b = span(real), most = Math.max(s.a, s.b, s.h); for (const k of [0, 1, 2]) for (const e of [0, 1]) assert.ok(Math.abs(a[k][e] - b[k][e]) < most * 0.6, `${a[k]} for ${b[k]}`);
    assert.ok(p.uv.every((v) => v > 0 && v < 1) && p.tangent.every(Number.isFinite));
    let out = 0; for (let i = 0; i < p.index.length; i += 3) { const [x, y, z] = [0, 1, 2].map((k) => p.position.subarray(p.index[i + k] * 3, p.index[i + k] * 3 + 3)), u = y.map((v, k) => v - x[k]), v = z.map((w, k) => w - x[k]), g = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (g[0] * x[0] + g[1] * x[1] + g[2] * x[2] > 0) out++; } assert.ok(out > p.index.length / 3 * 0.97, 'its faces look outward');
  }
  assert.equal(SKIN.length, 3); assert.ok(drawSkins(5, 192)[0].pictures[0].some((v) => v > 60));
});

test('a buoy is made about its own middle, half in the water', async () => {
  const { BUOYS } = await import('../src/scilly/marks-data.js');
  for (const b of BUOYS) { const m = gather(squares, { kind: 'buoy', key: b, year: 2027 }), y = m.position.filter((_, i) => i % 3 === 1), x = m.position.filter((_, i) => i % 3 === 0); assert.ok(Math.min(...y) < 0 && Math.max(...y) > 0.3, b.id); assert.ok(Math.max(...x.map(Math.abs)) < 6, b.id); assert.equal(m.stuff.length, m.vertices); }
});
