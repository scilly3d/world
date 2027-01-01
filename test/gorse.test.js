import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { dayOf, seasonOf } from '../src/scenery/season.js';

test('gorse stands low on the heaths, is never doubled, and flowers in spring only', () => {
  const t = new Int16Array(readFileSync(new URL('../public/scenery/trees.bin', import.meta.url)).buffer.slice(0)), at = new Set(); let n = 0;
  for (let i = 0; i < t.length; i += 6) if (t[i + 5] === 4) {
    n++; const key = `${t[i]},${t[i + 1]}`; assert.ok(!at.has(key), `two at ${key}`); at.add(key);
    assert.ok(t[i + 3] >= 5 && t[i + 3] <= 27 && t[i + 4] >= 6 && t[i + 4] <= 30, `a bush ${t[i + 3]} dm high, ${t[i + 4]} dm across`);
  }
  assert.ok(n > 20000, `${n} bushes`);
  assert.equal(seasonOf(null).gorse, 0); assert.equal(seasonOf('2026-05-06').gorse, 1); assert.equal(seasonOf('2026-06-20').gorse, 0); assert.ok(dayOf('05-06') > 0 && seasonOf('2026-02-10').gorse > 0.2);
});
