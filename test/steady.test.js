// The names in a build (steady.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAst } from 'rollup/parseAst';
import { tagOf, tagged } from '../steady.js';

const run = async (code) => import(`data:text/javascript,${encodeURIComponent(code)}`);

test('every use of a top-level name gets the tag, and what the file gives and does stays the same', async () => {
  const code = `import * as path from 'node:path';
    const wall = 2, { a, b: [c = wall], ...rest } = { a: 1, b: [], wall: 9 }; let count = 0;
    export const twice = (x) => x * wall, both = { wall, twice, count: 1 };
    export function shade(wall) { return { wall, c }; }
    export class Gate { wall = wall; static count = 5; twice() { return this.wall + twice(wall); } }
    export let live = 1; export const grow = () => { live++; count += 1; return count; };
    function opts({ wall = 7, c: k = c } = {}) { wall: for (;;) { break wall; } return [wall, k, rest.wall, both['wall'], path.sep.length]; }
    export { opts as choose, rest }; export default ({ wall, [\`k\${wall}\`]: a });`;
  const out = tagged(code, parseAst(code), 'x1Y'); assert.ok(out.includes(';const {') && out.includes(';const both$x1Y'), 'each by itself'); for (const n of ['wall', 'twice', 'Gate', 'path', 'count']) assert.ok(out.includes(`${n}$x1Y`), n);
  const is = async (m) => { const g = new m.Gate(); return JSON.stringify([m.twice(4), m.both, m.shade(3), g.wall, g.twice(), m.Gate.count, m.choose(), m.choose({ wall: 1 }), m.rest, m.default, m.grow(), m.grow(), m.live, Object.keys(m).sort()]); };
  assert.equal(await is(await run(out)), await is(await run(code)));
});

test('a file has the same tag wherever it is built, and the libraries too', () => { assert.equal(tagOf('src/a.js'), tagOf('src\\a.js')); assert.equal(tagOf('../node_modules/three/x.js'), tagOf('node_modules/three/x.js')); assert.notEqual(tagOf('src/a.js'), tagOf('src/b.js')); });
