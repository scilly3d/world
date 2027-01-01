import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { HIGH, SPREAD, WRACK_GLSL } from '../src/scenery/wrack.js';

test('the ropes of weed are painted and planted by the same sums, and no rope lies further out than tufts are put', async () => {
  const read = (f) => readFile(new URL(`../src/scenery/${f}.js`, import.meta.url), 'utf8'), [ground, stones] = [await read('ground'), await read('stones')];
  for (const s of [ground, stones]) { assert.match(s, /\$\{WRACK_GLSL\}/); assert.match(s, /wrackOff\(/); assert.match(s, /wrackFull\(mid, broad, xz\)/); }
  const ropes = [...WRACK_GLSL.matchAll(/abs\(off - ([\d.]+) \/ rise - \((-?[\d.]+)\)\) \/ \(([\d.]+)/g)].map((m) => m.slice(1).map(Number));
  assert.ok(ropes.length >= 4); for (const [high, aside, width] of ropes) { assert.ok(HIGH.includes(high)); assert.ok(Math.abs(aside) + width * 1.3 <= SPREAD, `${high} ${aside}`); }
});
