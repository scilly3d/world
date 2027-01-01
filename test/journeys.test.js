// The journeys round the islands: rings with water under them, and places called on the side they are on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Course } from '../src/scilly/courses.js';
import { JOURNEYS, journeyById, journeyCourse } from '../src/scilly/journeys.js';
import { OUTLINE } from '../src/scilly/outline.js';
import { Heights } from '../src/scilly/heights.js';
import { HOMES } from '../src/scenery/moorings.js';
import MADE from '../src/scenery/made/harbours.gen.js';
import { LOWEST } from '../src/sea/when.js';

test('each journey is a ring that is rowed twice, with its places in the order they come', () => {
  for (const j of JOURNEYS) {
    const { def, lap, places } = journeyCourse(j), c = new Course(def), a = c.at(0), b = c.at(lap), e = c.at(2 * lap);
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.1 && Math.hypot(a.x - e.x, a.z - e.z) < 0.1, j.id); assert.ok(Math.abs(c.length - 2 * lap) < 0.1);
    assert.ok(places.length > 4 && places.every((p) => p.s > 0 && p.s < lap && p.away < 1200), j.id);
  }
  const home = journeyCourse(journeyById('st-marys')); assert.ok(home.lap > 12000 && home.lap < 15000);
  assert.ok(home.places.slice(1, 5).every((p) => p.side === 'port'), 'St Mary’s is to port all the way round');
  assert.equal(journeyCourse(journeyById('tresco-bryher')).places.find((p) => p.name === 'Teän Sound').side, null); assert.equal(journeyById('nowhere'), null);
  assert.match(OUTLINE, /^(M-?\d+ -?\d+l[-\d ]+z)+$/);
});

test('every journey has water under it at the lowest tide raced on, right across', async () => {
  const map = await Heights.load(async (name) => new Response(await readFile(new URL(`../../data/public/scilly/${name}`, import.meta.url))));
  for (const j of JOURNEYS) {
    const { def, lap } = journeyCourse(j), c = new Course(def);
    for (let from = 0; from <= lap; from += 300) {
      const mid = c.at(from + 150); for (let k = 0; k < 4; k++) await map.want(mid.x, mid.z, 450); // the 2 m map: the 8 m one can miss a rock
      for (let s = from; s < from + 300; s += 3) for (let lane = -1; lane <= 1.01; lane += 0.2) { const p = c.at(s, lane), h = map.at(p.x, p.z); assert.ok(h <= LOWEST - 0.5, `${j.id} at ${s} m, lane ${lane.toFixed(1)}: seabed at ${h.toFixed(2)} m, ${Math.round(p.x + 90000)} ${Math.round(10000 - p.z)}`); }
    }
  }
});

test('no journey goes through the boats moored in the harbours and the sounds', () => {
  const moored = [...Object.entries(MADE).filter(([k]) => !['launches', 'floats', 'buoys'].includes(k)).flatMap(([, l]) => l.map(([x, z]) => [x, z])), ...Object.values(HOMES).flat().map((h) => [h.x, h.z])]; assert.ok(moored.length > 200);
  for (const j of JOURNEYS) { const { def, lap } = journeyCourse(j), c = new Course(def); for (let s = 0; s < lap; s += 4) { const p = c.at(s); for (const [x, z] of moored) assert.ok(Math.hypot(p.x - x, p.z - z) > 20, `${j.id} at ${s} m: ${Math.round(x)} ${Math.round(z)}`); } }
});
