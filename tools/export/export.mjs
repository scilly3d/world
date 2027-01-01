// Writes what the browser's code builds on the islands as GLB files in full detail, for programs that cannot run it, such as photo mode. docs/export.md.
//
//   node tools/export/export.mjs [--out DIR] [--place par-beach | --box x0,z0,x1,z1 | --all] [--year 2027] [--season SUMMER] [--workers N] [--measure]
//
// Run again, it writes only the squares that have changed. --measure writes no models, and says how big they would be.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { METALS } from './stuff.mjs';
import { writeGlb } from './glb.mjs';

// after stuff.mjs, which listens to what they load
const { MADE_OF, SHAPES, SKIN, drawSkins, laid, saveSkins, shapes } = await import('./stones.mjs');
const { CLOSE, NEAR, WIDE } = await import('../../src/scenery/squares.js'), { gather, reader, sortOut, fewer, joined } = await import('./build.mjs'), { NAMES } = await import('./look.mjs'), { BUOYS } = await import('../../src/scilly/marks-data.js'), { fromGrid } = await import('../../src/app/grid.js'), { BUOY_LAMP, CARDINAL_LAMP } = await import('../../src/scenery/made/seamarks.js'), { makePictures, slug } = await import('./pictures.mjs');

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PLACES = { 'par-beach': [2700, -5600, 3350, -5000] };
const read = (n) => JSON.parse(fs.readFileSync(`${ROOT}public/scenery/${n}.json`)), hashOf = (...parts) => { const h = createHash('sha256'); for (const p of parts) h.update(p); return h.digest('hex').slice(0, 20); };

const TOOL = hashOf(...['stuff.mjs', 'build.mjs', 'glb.mjs', 'look.mjs', 'export.mjs', 'stones.mjs', '../../src/scenery/stoneshape.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url)))); // another tool, other files
const PICTURES = { plain: ['plain.colour.png'], window: ['window.colour.png'], glasshouse: ['glasshouse-glass.colour.png'], [MADE_OF.picture]: SKIN };
const picturesOf = (p) => PICTURES[p] ?? (p.startsWith('coat ') ? [`${p.slice(5)}.colour.jpg`] : null) ?? [`${slug(p)}.colour.jpg`, `${slug(p)}.orm.png`, `${slug(p)}.normal.png`];

// The glTF materials of a file, and the pictures they use between them.
function dress(parts) {
  const textures = [], at = (f) => { const n = `textures/${f}`; if (!textures.includes(n)) textures.push(n); return { index: textures.indexOf(n) }; };
  const materials = parts.map(({ material: m }) => {
    const [colour, orm, normal] = picturesOf(m.picture), smooth = m.picture === 'glasshouse' ? 0.15 : m.rough;
    return { name: m.name, doubleSided: m.surface === 'foliage' || m.surface === 'cloth' || m.surface === 'leaves', extras: { surface: m.surface },
      pbrMetallicRoughness: { baseColorTexture: at(colour), ...(m.tint && { baseColorFactor: [...m.tint, 1] }), metallicFactor: METALS.has(m.surface) ? 1 : 0, roughnessFactor: orm ? 1 : smooth, ...(orm && { metallicRoughnessTexture: at(orm) }) },
      ...(orm && { occlusionTexture: at(orm), normalTexture: at(normal) }) };
  });
  return { materials, textures };
}

// One file: 250 m square of built things, or 1 km of field walls. Its places are counted from its own middle, on the sea's level.
function one(squares, { file, kind, keys, side, x, z, wide, year, season }, { out, sizes, white, was, measure }) {
  const at = kind === 'buoy' ? [0, 0, 0] : [x + wide / 2, 0, z + wide / 2], make = (key) => gather(squares, { kind, key, side, year, season }), sum = () => createHash('sha256').update(TOOL).update(JSON.stringify(white));
  const count = (h, m) => { for (const k of ['position', 'normal', 'uv', 'face']) h.update(new Float32Array(m[k])); h.update(new Uint8Array(m.color)).update(new Uint8Array(m.kind)).update(new Uint32Array(m.index)).update(JSON.stringify(m.stuff.filter((s, i) => s !== m.stuff[i - 1]))); };
  if (was && (measure || fs.existsSync(`${out}/${file}`))) { const h = sum(); for (const key of keys) count(h, make(key)); if (h.digest('hex').slice(0, 20) === was.same) return { ...was, kept: true }; }
  const all = new Map(), h = sum(); // the parts of its small squares, those of one material together; one square at a time, as a town's take gigabytes
  for (const key of keys) { const m = make(key); count(h, m); for (const p of sortOut(m, { at, white, sizes, ...(kind === 'field' && { longest: 1.5 }) })) { const k = p.material.name; if (!all.has(k)) all.set(k, []); all.get(k).push(measure ? { material: p.material, bytes: ['position', 'normal', 'tangent', 'uv', 'index'].reduce((t, k) => t + (p[k]?.byteLength ?? 0), 0), index: { length: p.index.length }, broad: p.broad } : p); } }
  const same = h.digest('hex').slice(0, 20);
  const parts = fewer([...all.values()].map(joined));
  if (!parts.length) return null;
  const lo = [Infinity, Infinity, Infinity], hi = lo.map((v) => -v); if (!measure) for (const p of parts) for (let i = 0; i < p.position.length; i++) { const k = i % 3, v = p.position[i] + at[k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const looks = dress(parts), sheets = parts.map((p, i) => ({ ...p, material: i })), surfaces = {}; for (const p of parts) surfaces[p.material.surface] = (surfaces[p.material.surface] ?? 0) + p.index.length / 3;
  const bytes = measure ? parts.reduce((s, p) => s + p.bytes, 0) : writeGlb(`${out}/${file}`, { name: file.replace(/^.*\/|\.glb$/g, ''), at, parts: sheets, ...looks });
  return { file, kind, ...(kind === 'buoy' && { name: keys[0].name, floats: [x, z], ...(keys[0].light && !(keys[0].litFrom > year) && { light: keys[0].light, lamp: BUOY_LAMP[keys[0].kind] ?? CARDINAL_LAMP }) }), origin: at, ...(!measure && { min: lo.map((v) => +v.toFixed(2)), max: hi.map((v) => +v.toFixed(2)) }), triangles: parts.reduce((s, p) => s + p.index.length / 3, 0), materials: parts.length, bytes, surfaces, same };
}

// The field walls' stones in a 250 m square: a file of 4 x 4 matrices, by columns, one a stone, those of the first shape in stones.glb first. `many`: how many there are of each.
function stonesOf(squares, { file, keys, x, z, wide }, { out, was, measure }) {
  const { many, matrices } = laid(squares.stones, keys, CLOSE), data = Buffer.from(matrices.buffer), same = hashOf(TOOL, data); if (!matrices.length) return null; if (was?.same === same && (measure || fs.existsSync(`${out}/${file}`))) return { ...was, kept: true };
  if (!measure) { fs.writeFileSync(`${out}/${file}.part`, data); fs.renameSync(`${out}/${file}.part`, `${out}/${file}`); }
  return { file, kind: 'stones', model: 'stones.glb', square: [x, z, x + wide, z + wide], stones: matrices.length / 16, many, triangles: 0, materials: 0, bytes: data.length, surfaces: { [MADE_OF.surface]: 0 }, same };
}

if (!isMainThread && workerData.skins) { const { of, part } = workerData.skins, from = (n) => Math.round((SHAPES * n) / of); parentPort.postMessage({ tiles: drawSkins(part, of), made: shapes(from(part), from(part + 1)) }); }
else if (!isMainThread) {
  const squares = reader(read);
  parentPort.on('message', ({ job, was }) => { try { parentPort.postMessage({ done: (job.kind === 'stones' ? stonesOf : one)(squares, job, { ...workerData, was }) }); } catch (e) { parentPort.postMessage({ error: `${job.file}: ${e.stack}` }); } });
} else await main();

async function main() {
  const args = process.argv.slice(2), flag = (n) => args.includes(`--${n}`), value = (n, d) => (flag(n) ? args[args.indexOf(`--${n}`) + 1] : d);
  const out = path.resolve(value('out', `${ROOT}../export`)), year = +value('year', new Date().getFullYear()), season = value('season', ''), measure = flag('measure');
  const box = flag('all') ? [-1e6, -1e6, 1e6, 1e6] : flag('box') ? value('box').split(',').map(Number) : PLACES[value('place', 'par-beach')];
  if (!box || box.length !== 4 || box.some(Number.isNaN)) throw new Error(`which part? --place ${Object.keys(PLACES).join(' | ')}, --box x0,z0,x1,z1 or --all`);
  fs.mkdirSync(out, { recursive: true });
  const listed = `${out}/manifest.json`, old = fs.existsSync(listed) ? JSON.parse(fs.readFileSync(listed)) : null, files = new Map((old?.year === year && old.season === season && !!old.measured === measure ? old.files : []).map((f) => [f.file, f]));

  const scans = JSON.parse(fs.readFileSync(`${ROOT}public/scenery/scans/scans.json`)), sizes = Object.fromEntries(Object.entries(scans).map(([k, v]) => [k, v.size]));
  const own = ['pictures.mjs', 'look.mjs', '../../src/scenery/textures.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url))), pictured = hashOf(...own, ...fs.readdirSync(`${ROOT}public/scenery/scans`).sort().map((f) => `${f} ${fs.statSync(`${ROOT}public/scenery/scans/${f}`).size}`));
  const white = old?.pictured === pictured && fs.existsSync(`${out}/textures/plain.colour.png`) ? old.white : await makePictures(ROOT, `${out}/textures`);

  const { built, field, stones } = reader(read).keys(year, season), touches = (x, z, s) => x + s > box[0] && x < box[2] && z + s > box[1] && z < box[3], jobs = [], by = new Map();
  for (const key of built[CLOSE]) { const [i, j] = key.split(',').map(Number), a = Math.floor((i * CLOSE) / NEAR), b = Math.floor((j * CLOSE) / NEAR), k = `${a},${b}`; if (!by.has(k)) by.set(k, { file: `built_${a}_${b}.glb`, kind: 'built', keys: [], side: CLOSE, x: a * NEAR, z: b * NEAR, wide: NEAR, year, season }); by.get(k).keys.push(key); }
  for (const key of field) { const [a, b] = key.split(',').map(Number); by.set(`field ${key}`, { file: `walls_${a}_${b}.glb`, kind: 'field', keys: [key], side: WIDE, x: a * WIDE, z: b * WIDE, wide: WIDE, year, season }); }
  for (const key of stones) { const [a, b] = key.split(',').map((v) => Math.floor((v * CLOSE) / NEAR)), k = `stones ${a},${b}`; if (!by.has(k)) by.set(k, { file: `stones_${a}_${b}.bin`, kind: 'stones', keys: [], x: a * NEAR, z: b * NEAR, wide: NEAR }); by.get(k).keys.push(key); }
  for (const b of BUOYS) { const { x, z } = fromGrid(b.e, b.n); if (!(b.from > year)) by.set(`buoy ${b.id}`, { file: `buoy_${b.id}.glb`, kind: 'buoy', keys: [b], x, z, wide: 0, year, season }); }
  const standing = new Set([...by.values()].map((j) => j.file)); for (const f of [...files.keys()]) if (!standing.has(f) && !f.startsWith('coat_') && f !== 'stones.glb') { files.delete(f); fs.rmSync(`${out}/${f}`, { force: true }); } // what has gone from the islands
  if (!measure && !(files.get('stones.glb')?.same === TOOL && fs.existsSync(`${out}/stones.glb`) && SKIN.every((f) => fs.existsSync(`${out}/textures/${f}`)))) files.set('stones.glb', await makeStones(out));
  if (!measure) for (const f of await coats(out, box, year)) files.set(f.file, f);
  for (const j of by.values()) if (touches(j.x, j.z, j.wide)) jobs.push(j);
  jobs.sort((p, q) => q.keys.length - p.keys.length);

  const things = measure ? null : await (await import('./placed.mjs')).placeModels({ models: `${ROOT}public/models/close`, out, box, year, was: old?.models, stood: old?.placed, tool: fs.readFileSync(new URL('placed.mjs', import.meta.url)) });
  const todo = jobs.slice(), failed = []; let wrote = 0, kept = 0;
  const save = () => { const list = [...files.values()].sort((a, b) => (a.file < b.file ? -1 : 1)); fs.writeFileSync(`${listed}.part`, JSON.stringify({ about: 'docs/export.md in scilly3d/world', units: 'metres; y up, +x east, -z north; x = E - 90000, z = 10000 - N', year, season, ...(measure && { measured: true }), surfaces: surfacesOf(list, scans), models: things?.models ?? old?.models ?? {}, placed: things?.placed ?? old?.placed ?? [], pictured, white, files: list }, null, 1)); fs.renameSync(`${listed}.part`, listed); };
  await Promise.all(Array.from({ length: Math.min(todo.length, +value('workers', Math.max(1, Math.min(8, os.cpus().length, Math.floor(os.totalmem() / 4e9))))) }, () => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { out, sizes, white, measure }, resourceLimits: { maxOldGenerationSizeMb: 12000 } });
    let job; const next = () => { job = todo.shift(); if (!job) { w.terminate(); ok(); return; } w.postMessage({ job, was: files.get(job.file) }); };
    w.on('message', ({ done, error }) => { if (error) { failed.push(error); console.error(error); } else if (done) { const { kept: still, ...f } = done; files.set(f.file, f); if (still) kept++; else { wrote++; save(); console.log(`${f.file}  ${f.stones ? `${f.stones} stones` : `${(f.triangles / 1e6).toFixed(2)} M triangles, ${f.materials} materials`}, ${(f.bytes / 1e6).toFixed(0)} MB`); } } next(); });
    w.on('error', no); next();
  })));
  save(); const list = jobs.map((j) => files.get(j.file)).filter(Boolean), sum = (k) => list.reduce((s, f) => s + f[k], 0);
  console.log(`${list.length} files, ${(sum('triangles') / 1e6).toFixed(1)} M triangles, ${(sum('bytes') / 1e9).toFixed(2)} GB and ${(fs.readdirSync(`${out}/textures`).reduce((s, f) => s + fs.statSync(`${out}/textures/${f}`).size, 0) / 1e6).toFixed(0)} MB of pictures. ${wrote} ${measure ? 'measured' : 'written'}, ${kept} as they were${failed.length ? `, ${failed.length} FAILED` : ''}.`);
  const walls = list.filter((f) => f.stones); if (walls.length) console.log(`${walls.reduce((s, f) => s + f.stones, 0)} stones in field walls, of ${SHAPES} shapes.`);
  if (things) console.log(`${things.placed.length} modelled things of ${Object.keys(things.models).length} kinds, ${(Object.values(things.models).reduce((s, m) => s + m.bytes, 0) / 1e6).toFixed(0)} MB, ${things.wrote} written.`);
  if (failed.length) process.exitCode = 1;
}

// The stones that every wall is laid of, and their skins: once for all the islands.
async function makeStones(out) {
  const of = Math.max(1, Math.min(8, os.cpus().length)), done = await Promise.all(Array.from({ length: of }, (_, part) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { skins: { part, of } } }); w.on('message', ok); w.on('error', no); })));
  await saveSkins(done.flatMap((d) => d.tiles), `${out}/textures`); const parts = done.flatMap((d) => d.made).map((p) => ({ ...p, material: 0 }));
  const bytes = writeGlb(`${out}/stones.glb`, { name: 'stones', at: [0, 0, 0], apart: true, parts, ...dress([{ material: MADE_OF }]) });
  return { file: 'stones.glb', kind: 'shapes', shapes: parts.length, each: parts[0].index.length / 3, triangles: parts.reduce((s, p) => s + p.index.length / 3, 0), materials: 1, bytes, surfaces: { [MADE_OF.surface]: parts.reduce((s, p) => s + p.index.length / 3, 0) }, same: TOOL };
}

// The stained coats quays wear, each a skin of a picture a few millimetres off the wall it is on (tools/export/coats.mjs).
async function coats(out, box, year) {
  const { COATS } = await import('./coats.mjs'), sharp = (await import('sharp')).default, done = [];
  for (const [name, make] of Object.entries(COATS)) {
    const list = make(year, read('quays'));
    const position = list.flatMap((c) => Array.from(c.position)); if (!position.length || !position.some((x, i) => i % 3 === 0 && x > box[0] && x < box[2] && position[i + 2] > box[1] && position[i + 2] < box[3])) continue;
    const at = [Math.round(position[0]), 0, Math.round(position[2])], n = position.length / 3, normal = list.flatMap((c) => Array.from(c.normal)), lo = [0, 1, 2].map((k) => position.reduce((m, v, i) => (i % 3 === k ? Math.min(m, v) : m), Infinity)), hi = [0, 1, 2].map((k) => position.reduce((m, v, i) => (i % 3 === k ? Math.max(m, v) : m), -Infinity));
    for (let i = 0; i < normal.length; i += 3) { const l = Math.hypot(normal[i], normal[i + 1], normal[i + 2]) || 1; for (const k of [0, 1, 2]) normal[i + k] /= l; }
    await sharp(`${ROOT}public/scenery/${name}.webp`).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toFile(`${out}/textures/${name}.colour.jpg`);
    const part = { material: { name: `concrete.${name}`, surface: 'concrete', picture: `coat ${name}`, rough: 0.9 }, position: new Float32Array(position.map((v, i) => v - at[i % 3])), normal: new Float32Array(normal), uv: new Float32Array(list.flatMap((c) => Array.from(c.uv, (v, i) => (i % 2 ? 1 - v : v)))), index: Uint32Array.from({ length: n }, (_, i) => i) };
    const file = `coat_${name}.glb`, bytes = writeGlb(`${out}/${file}`, { name: `coat_${name}`, at, parts: [{ ...part, material: 0 }], ...dress([part]) }); done.push({ file, kind: 'coat', origin: at, min: lo.map((v) => +v.toFixed(2)), max: hi.map((v) => +v.toFixed(2)), triangles: n / 3, materials: 1, bytes, surfaces: { concrete: n / 3 }, same: hashOf(Buffer.from(part.position.buffer)) });
  }
  return done;
}

// Every surface by name, for whoever wants to put a richer material in its place: how many metres one repeat of its picture covers.
function surfacesOf(files, scans) {
  const layers = Object.fromEntries(Object.entries(NAMES).map(([l, n]) => [n, l])), out = {};
  for (const f of files) for (const [n, t] of Object.entries(f.surfaces)) { const l = layers[n]; out[n] ??= { triangles: 0, ...(l && { metres: scans[l]?.size ?? [4, 4], deep: scans[l]?.deep ?? 0 }) }; out[n].triangles += t; }
  return out;
}
