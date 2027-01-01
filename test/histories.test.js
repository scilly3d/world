// The histories are in the data repository; the buildings and landmarks they stand at are here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { histories } from '../../data/tools/histories.mjs';
import { outside } from '../src/debug/pick.js';
import { unpack } from '../src/scenery/buildings.js';
import { LANDMARKS } from '../src/scenery/landmarks.js';

test('histories stand at their buildings', () => {
  const { buildings } = JSON.parse(readFileSync(new URL('../public/scenery/buildings.json', import.meta.url)));
  for (const p of histories().places) {
    if (p.building) { const row = buildings.find((b) => `w${b[0]}` === p.building); assert.ok(row && outside(unpack(row).outline, ...p.at) < 2, `${p.id} is not at ${p.building}`); }
    if (p.landmark) { const l = LANDMARKS.find((q) => q.name === p.landmark); assert.ok(l && Math.hypot(l.at[0] - p.at[0], l.at[1] - p.at[1]) < 5, p.id); }
  }
});
