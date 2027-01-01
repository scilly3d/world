// The world uses nothing of the apps that show it (row, explore, trainer, editor), nor of the machines: they use it. docs/conventions.md, "The repositories".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(d, e.name)) : /\.m?js$/.test(e.name) ? [join(d, e.name)] : []));
// What a file asks for: import ... from, import(), and new URL(), which is how the workers are started.
const asks = (text) => [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\bnew URL\(\s*)(['"`])((?:\.|@scilly3d)[^'"`]+)\1/g)].map((m) => m[2]);

test('the world asks for nothing outside itself', () => {
  const wrong = [];
  for (const f of files(join(root, 'src'))) for (const a of asks(readFileSync(f, 'utf8'))) if (a.startsWith('@') || relative(join(root, 'src'), resolve(f, '..', a)).startsWith('..')) wrong.push(`${relative(root, f)} uses ${a}`);
  assert.deepEqual(wrong, []);
});

test('the test above sees every way of asking', () => {
  assert.deepEqual(asks("import a from './a.js'; import './b.js'; import('./c.js'); new Worker(new URL('./d.js', import.meta.url)); export { e } from \"../e.js\"; import f from 'three'; import g from '@scilly3d/row/g.js';"), ['./a.js', './b.js', './c.js', './d.js', '../e.js', '@scilly3d/row/g.js']);
});
