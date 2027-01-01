// What the old address sends on is taken in once, and never over what is here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { takeIn } from '../src/app/carry.js';

const store = (d = {}) => ({ d, getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = v; } });
const hashOf = (o, before = '#') => `${before}carried=${encodeURIComponent(JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]))))}`;
const ann = { id: 'a1', name: "Ann O'Neil", age: 40, steadyWatts: 150, intensity: 100 }, bob = { id: 'b2', name: 'Bob', age: 9, steadyWatts: 60, intensity: 90 };

test('riders, sessions and settings come over whole, and the address is left clean', () => {
  const s = store(), rows = [{ reps: 4, by: 'time', amount: 240, effort: 'hard', rest: 60 }], race = { course: 'nut-rock', year: 1975, saved: 3, sea: 'live' };
  const rest = takeIn(hashOf({ 'white-water.riders': { list: [ann, bob], last: 'b2' }, 'white-water.custom': [{ id: 'custom-1', rows }], 'scilly-gigs.race': race, 'scilly.sound': 'off' }, '#sea=light&'), s);
  assert.equal(rest, '#sea=light');
  assert.deepEqual(JSON.parse(s.d['white-water.riders']), { list: [ann, bob], last: 'b2' });
  assert.deepEqual(JSON.parse(s.d['white-water.custom']), [{ id: 'custom-1', rows }]);
  assert.deepEqual(JSON.parse(s.d['scilly-gigs.race']), race); assert.equal(s.d['scilly.sound'], 'off');
  assert.equal(takeIn(hashOf({}), store()), ''); assert.equal(takeIn('#a=1', store()), '#a=1');
});

test('what is here stays, and a second visit brings nothing back', () => {
  const s = store({ 'white-water.riders': JSON.stringify({ list: [{ ...ann, steadyWatts: 200 }], last: 'a1' }), 'scilly.sound': 'on' }), link = hashOf({ 'white-water.riders': { list: [ann, bob], last: 'b2' }, 'scilly.sound': 'off' });
  takeIn(link, s);
  assert.deepEqual(JSON.parse(s.d['white-water.riders']), { list: [{ ...ann, steadyWatts: 200 }, bob], last: 'a1' }); assert.equal(s.d['scilly.sound'], 'on');
  s.setItem('white-water.riders', JSON.stringify({ list: [ann], last: 'a1' })); takeIn(link, s);
  assert.equal(JSON.parse(s.d['white-water.riders']).list.length, 1);
});

test('a link made by someone else brings in no markup', () => {
  const s = store(); takeIn(hashOf({ 'white-water.riders': { list: [{ ...ann, id: '"><img src=x>' }, { ...bob, age: '<b>' }] }, 'scilly-gigs.race': { course: '<script>', year: 1970 }, 'other.key': 'x' }), s);
  assert.deepEqual(JSON.parse(s.d['white-water.riders']).list.map((r) => [r.id, r.age]), [['b2', undefined]]);
  assert.deepEqual(JSON.parse(s.d['scilly-gigs.race']), { year: 1970 }); assert.equal(s.d['other.key'], undefined);
  takeIn('#carried=%7Bcut', s);
});
