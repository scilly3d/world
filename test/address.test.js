import test from 'node:test';
import assert from 'node:assert/strict';
import { addressOf } from '../src/app/address.js';
import { CONDITIONS, seaFrom, seaWord } from '../src/sea/conditions.js';

test('the address says how things stand, and keeps the switches it does not know', () => {
  const s = addressOf(new URLSearchParams('go&detail=2&race=nut-rock&fly=1,2'), { row: 'train', cam: null, fly: '3.5,2,1', time: '11:30' });
  assert.equal(s, 'detail=2&row=train&fly=3.5,2,1&time=11:30');
  assert.equal(new URLSearchParams(s).get('fly'), '3.5,2,1');
  assert.equal(addressOf(new URLSearchParams(''), {}), '');
});

test('a live sea keeps its day and hour in an address, and so its sun', () => {
  const live = { ...CONDITIONS.fresh, live: true, date: '2026-12-29', time: '13:10' }, c = seaFrom(seaWord(live));
  assert.deepEqual([c.live, c.date, c.time, c.wind, c.swell[0].hs], [true, '2026-12-29', '13:10', { ...live.wind, hs: undefined }, live.swell[0].hs]);
});
