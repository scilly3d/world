import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FINE, GRIT, makeGrain } from '../src/scenery/granite.js';
import { ashlar } from '../src/scenery/kit.js';
import { Mesh } from '../src/scenery/mesh.js';
import { Frame, Maker } from '../src/scenery/parts.js';
import { LAYER } from '../src/scenery/textures.js';
import { HEART } from '../src/scenery/walls.js';

test('the grain is rough, tiles, and leaves a stone the brightness and the lean it had', () => {
  const n = 256, { data } = makeGrain(n).image, sum = [0, 0, 0, 0]; let lean = 0, across = 0, seam = 0;
  for (let i = 0; i < data.length; i++) sum[i % 4] += data[i]; sum.forEach((v, k) => assert.ok(Math.abs(v / (n * n) - 127.5) < 4, `${'rgba'[k]} ${v / (n * n)}`));
  for (let i = 2; i < data.length; i += 4) lean += (data[i] / 127.5 - 1) ** 2; lean = Math.sqrt(lean / (n * n)); assert.ok(lean > 0.15 && lean < 0.45, `${lean}`);
  for (let j = 0; j < n; j++) { seam += Math.abs(data[j * n * 4] - data[(j * n + n - 1) * 4]); across += Math.abs(data[(j * n + 100) * 4] - data[(j * n + 101) * 4]); } assert.ok(seam < across * 1.6, `${seam}, ${across}`);
});

test('stones of a kit wall are marked as granite, its mortar and a concrete band are not', () => {
  assert.equal(new Set([FINE, GRIT, HEART]).size, 3);
  const doors = (how) => { const m = new Maker(new Mesh(), 3), look = { layer: LAYER.concrete, color: [0.3, 0.3, 0.3] }; ashlar(m, new Frame(0, 0, 1, 0), { u0: 0, u1: 3, y0: 0, top: [[0, 2], [3, 2]] }, { look, mortar: look, ...how }); const { kind } = m.mesh.arrays(), all = new Set(); for (let i = 3; i < kind.length; i += 4) all.add(kind[i]); return [...all].sort(); };
  assert.deepEqual(doors({ tones: [[0.3, 0.3, 0.3], [0.4, 0.4, 0.4]] }), [0, GRIT]); assert.deepEqual(doors({ tones: [[0.3, 0.3, 0.3]] }), [0]);
});
