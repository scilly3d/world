import test from 'node:test';
import assert from 'node:assert/strict';
import { SIZE, sandPictures } from '../src/scenery/sand-pictures.js';

const N = 128, bytes = sandPictures(N), at = (layer, x, y, c) => bytes[((layer * N + ((y + N) % N)) * N + (x + N) % N) * 4 + c];

test('the sand\'s pictures are level and of middling lightness on average, so that they change neither its colour nor its light from far off', () => {
  assert.equal(bytes.length, N * N * 4 * 3);
  for (let layer = 0; layer < 3; layer++) for (let c = 0; c < 3; c++) {
    let sum = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) sum += at(layer, x, y, c);
    assert.ok(Math.abs(sum / N / N - 127.5) < 1.5, `picture ${layer}, channel ${c}: ${sum / N / N}`);
  }
});

test('they meet themselves at their edges, and fit a whole number of times into the 64 m the shader counts in', () => {
  for (const size of SIZE) assert.equal(64 % size, 0);
  for (const layer of [1, 2]) {
    const step = (x) => { let sum = 0; for (let y = 0; y < N; y++) sum += Math.abs(at(layer, x, y, 2) - at(layer, x - 1, y, 2)); return sum / N; };
    let inside = 0; for (let x = 1; x < N; x++) inside = Math.max(inside, step(x));
    assert.ok(step(0) <= inside * 1.2, `picture ${layer}: ${step(0)} over the edge, ${inside} inside`);
  }
});
