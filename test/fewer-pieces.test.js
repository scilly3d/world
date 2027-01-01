// What keeps the frames short: planting shared out over them, and things drawn together.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Growing } from '../src/scenery/growing.js';
import { runsOf } from '../src/scenery/stones.js';
import { offStands, standNear } from '../src/scenery/close.js';

test('planting goes on over several frames, and all at once for a still', () => {
  let time = 0; const made = [], g = new Growing(() => (time += 0.5)), left = [1, 2, 3], steps = function* (n) { for (let i = 0; i < 4; i++) yield; return n * 10; };
  const next = () => (left.length ? { n: left.shift(), steps: steps(n_(left)) } : null), n_ = (l) => 3 - l.length, done = (job, v) => made.push([job.n, v]);
  g.run(false, next, done); assert.equal(made.length, 0, 'the first frame does not finish a square');
  let frames = 1; while (made.length < 1) { g.run(false, next, done); frames++; } assert.ok(frames > 1); assert.deepEqual(made[0], [1, 10]);
  g.run(true, next, done); assert.deepEqual(made.map((m) => m[0]), [1, 2, 3]); assert.equal(g.job, null);
});

test('a square no longer wanted is let go of half planted', () => {
  let time = 0; const g = new Growing(() => (time += 5)), job = { n: 1, steps: (function* () { yield; yield; })() };
  g.run(false, () => job, () => assert.fail('done')); assert.equal(g.job, job); g.stop((j) => j.n === 1); assert.equal(g.job, job); g.stop(); assert.equal(g.job, null);
});

test('neighbours at one level are drawn as one, every stone once', () => {
  const tiles = [10, 20, 30, 40, 50, 60].map((count) => ({ count })), runs = (want, most = [300, 300]) => runsOf(tiles, want, most).map((r) => [r.l, r.first, r.last, r.n]);
  assert.deepEqual(runs([[0, 10], [0, 20], [1, 30], [1, 40], [-1, 50], [1, 60]]), [[0, 0, 1, 30], [1, 2, 3, 70], [1, 5, 5, 60]]);
  assert.deepEqual(runs([[0, 10], [0, 15], [0, 10], [0, 40], [0, 0], [0, 60]]), [[0, 0, 2, 40], [0, 3, 3, 40], [0, 5, 5, 60]], 'one that leaves out few is whole; one that leaves out many is the last of its run');
  assert.deepEqual(runs([[0, 10], [0, 1], [0, 10], [-1, 0], [-1, 0], [-1, 0]], [10, 10]), [[0, 0, 2, 60]], 'nor is a tile cut short to save a few triangles');
  assert.equal(runs(tiles.map((t) => [0, t.count]), [1000, 1]).length, 4, 'a run has an end');
});

test('the sorted stands say the same as going through them all', () => {
  const stands = Array.from({ length: 60 }, (_, i) => { const t = i * 1.7; return { x: Math.sin(i * 12.9) * 90, z: Math.cos(i * 7.3) * 90, u: [Math.cos(t), Math.sin(t)], a: 0.5 + (i % 9), b: 0.4 + (i % 4) }; }); let near = 0;
  for (let i = 0; i < 4000; i++) { const x = Math.sin(i * 3.1) * 100, z = Math.cos(i * 5.7) * 100, all = offStands(stands, x, z), d = standNear(stands, x, z); if (all < 1) { near++; assert.equal(d, all); } else assert.ok(d >= 1); }
  assert.ok(near > 300);
});
