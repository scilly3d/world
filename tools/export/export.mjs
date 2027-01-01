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
import { CLOSE, NEAR, WIDE } from '../../src/scenery/squares.js';
import { gather, reader, sortOut } from './build.mjs';
import { writeGlb } from './glb.mjs';
import { NAMES } from './look.mjs';
import { makePictures, slug } from './pictures.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PLACES = { 'par-beach': [2700, -5600, 3350, -5000] };
const read = (n) => JSON.parse(fs.readFileSync(`${ROOT}public/scenery/${n}.json`)), hashOf = (...parts) => { const h = createHash('sha256'); for (const p of parts) h.update(p); return h.digest('hex').slice(0, 20); };

const TOOL = hashOf(...['build.mjs', 'glb.mjs', 'look.mjs', 'export.mjs'].map((f) => fs.readFileSync(new URL(f, import.meta.url)))); // another tool, other files
const PICTURES = { plain: ['plain.colour.png'], window: ['window.colour.png'], glasshouse: ['glasshouse-glass.colour.png'] };
const picturesOf = (p) => PICTURES[p] ?? [`${slug(p)}.colour.jpg`, `${slug(p)}.orm.png`, `${slug(p)}.normal.png`];

// The glTF materials of a file, and the pictures they use between them.
function dress(parts) {
  const textures = [], at = (f) => { const n = `textures/${f}`; if (!textures.includes(n)) textures.push(n); return { index: textures.indexOf(n) }; };
  const materials = parts.map(({ material: m }) => {
    const [colour, orm, normal] = picturesOf(m.picture), smooth = m.picture === 'glasshouse' ? 0.15 : m.rough;
    return { name: m.name, doubleSided: m.surface === 'foliage' || m.surface === 'cloth' || m.surface === 'leaves', extras: { surface: m.surface },
      pbrMetallicRoughness: { baseColorTexture: at(colour), ...(m.tint && { baseColorFactor: [...m.tint, 1] }), metallicFactor: m.surface === 'metal' ? 1 : 0, roughnessFactor: orm ? 1 : smooth, ...(orm && { metallicRoughnessTexture: at(orm) }) },
      ...(orm && { occlusionTexture: at(orm), normalTexture: at(normal) }) };
  });
  return { materials, textures };
}

// One file: 250 m square of built things, or 1 km of field walls. Its places are counted from its own middle, on the sea's level.
function one(squares, { file, kind, keys, side, x, z, wide, year, season }, { out, sizes, white, was, measure }) {
  const at = [x + wide / 2, 0, z + wide / 2], whole = keys.map((key) => gather(squares, { kind, key, side, year, season }));
  const same = hashOf(TOOL, ...whole.flatMap((m) => [...['position', 'normal', 'uv', 'face'].map((k) => new Float32Array(m[k])), new Uint8Array(m.color), new Uint8Array(m.kind), new Uint32Array(m.index), JSON.stringify(m.stuff.filter((s, i) => s !== m.stuff[i - 1]))]), JSON.stringify(white));
  if (was?.same === same && (measure || fs.existsSync(`${out}/${file}`))) return { ...was, kept: true };
  const all = new Map(); // the parts of its small squares, those of one material together
  for (const m of whole) for (const p of sortOut(m, { at, white, sizes, ...(kind === 'field' && { longest: 1.5 }) })) { const k = p.material.name; if (!all.has(k)) all.set(k, []); all.get(k).push(p); }
  const join = (list, k) => { const a = new Float32Array(list.reduce((s, p) => s + p[k].length, 0)); let o = 0; for (const p of list) { a.set(p[k], o); o += p[k].length; } return a; };
  const parts = [...all.values()].map((l) => { const index = new Uint32Array(l.reduce((s, p) => s + p.index.length, 0)); let o = 0, v = 0; for (const p of l) { for (const i of p.index) index[o++] = i + v; v += p.position.length / 3; } return { material: l[0].material, position: join(l, 'position'), normal: join(l, 'normal'), ...(l[0].tangent && { tangent: join(l, 'tangent') }), uv: join(l, 'uv'), index }; });
  if (!parts.length) return null;
  const lo = [Infinity, Infinity, Infinity], hi = lo.map((v) => -v); for (const p of parts) for (let i = 0; i < p.position.length; i++) { const k = i % 3, v = p.position[i] + at[k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const looks = dress(parts), sheets = parts.map((p, i) => ({ ...p, material: i })), surfaces = {}; for (const p of parts) surfaces[p.material.surface] = (surfaces[p.material.surface] ?? 0) + p.index.length / 3;
  const bytes = measure ? parts.reduce((s, p) => s + ['position', 'normal', 'tangent', 'uv', 'index'].reduce((t, k) => t + (p[k]?.byteLength ?? 0), 0), 0) : writeGlb(`${out}/${file}`, { name: file.replace(/^.*\/|\.glb$/g, ''), at, parts: sheets, ...looks });
  return { file, kind, origin: at, min: lo.map((v) => +v.toFixed(2)), max: hi.map((v) => +v.toFixed(2)), triangles: parts.reduce((s, p) => s + p.index.length / 3, 0), materials: parts.length, bytes, surfaces, same };
}

if (!isMainThread) {
  const squares = reader(read);
  parentPort.on('message', ({ job, was }) => { try { parentPort.postMessage({ done: one(squares, job, { ...workerData, was }) }); } catch (e) { parentPort.postMessage({ error: `${job.file}: ${e.stack}` }); } });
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

  const { built, field } = reader(read).keys(year, season), touches = (x, z, s) => x + s > box[0] && x < box[2] && z + s > box[1] && z < box[3], jobs = [], by = new Map();
  for (const key of built[CLOSE]) { const [i, j] = key.split(',').map(Number), a = Math.floor((i * CLOSE) / NEAR), b = Math.floor((j * CLOSE) / NEAR), k = `${a},${b}`; if (!by.has(k)) by.set(k, { file: `built_${a}_${b}.glb`, kind: 'built', keys: [], side: CLOSE, x: a * NEAR, z: b * NEAR, wide: NEAR, year, season }); by.get(k).keys.push(key); }
  for (const key of field) { const [a, b] = key.split(',').map(Number); by.set(`field ${key}`, { file: `walls_${a}_${b}.glb`, kind: 'field', keys: [key], side: WIDE, x: a * WIDE, z: b * WIDE, wide: WIDE, year, season }); }
  const standing = new Set([...by.values()].map((j) => j.file)); for (const f of [...files.keys()]) if (!standing.has(f)) { files.delete(f); fs.rmSync(`${out}/${f}`, { force: true }); } // what has gone from the islands
  for (const j of by.values()) if (touches(j.x, j.z, j.wide)) jobs.push(j);
  jobs.sort((p, q) => q.keys.length - p.keys.length);

  const todo = jobs.slice(), failed = []; let wrote = 0, kept = 0;
  const save = () => { const list = [...files.values()].sort((a, b) => (a.file < b.file ? -1 : 1)); fs.writeFileSync(`${listed}.part`, JSON.stringify({ about: 'docs/export.md in scilly3d/world', units: 'metres; y up, +x east, -z north; x = E - 90000, z = 10000 - N', year, season, ...(measure && { measured: true }), surfaces: surfacesOf(list, scans), pictured, white, files: list }, null, 1)); fs.renameSync(`${listed}.part`, listed); };
  await Promise.all(Array.from({ length: Math.min(todo.length, +value('workers', Math.max(1, Math.min(8, os.cpus().length, Math.floor(os.totalmem() / 4e9))))) }, () => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { out, sizes, white, measure }, resourceLimits: { maxOldGenerationSizeMb: 12000 } });
    let job; const next = () => { job = todo.shift(); if (!job) { w.terminate(); ok(); return; } w.postMessage({ job, was: files.get(job.file) }); };
    w.on('message', ({ done, error }) => { if (error) { failed.push(error); console.error(error); } else if (done) { const { kept: still, ...f } = done; files.set(f.file, f); if (still) kept++; else { wrote++; console.log(`${f.file}  ${(f.triangles / 1e6).toFixed(2)} M triangles, ${f.materials} materials, ${(f.bytes / 1e6).toFixed(0)} MB`); } } next(); });
    w.on('error', no); next();
  })));
  save(); const list = jobs.map((j) => files.get(j.file)).filter(Boolean), sum = (k) => list.reduce((s, f) => s + f[k], 0);
  console.log(`${list.length} files, ${(sum('triangles') / 1e6).toFixed(1)} M triangles, ${(sum('bytes') / 1e9).toFixed(2)} GB and ${(fs.readdirSync(`${out}/textures`).reduce((s, f) => s + fs.statSync(`${out}/textures/${f}`).size, 0) / 1e6).toFixed(0)} MB of pictures. ${wrote} ${measure ? 'measured' : 'written'}, ${kept} as they were${failed.length ? `, ${failed.length} FAILED` : ''}.`);
  if (failed.length) process.exitCode = 1;
}

// Every surface by name, for whoever wants to put a richer material in its place: how many metres one repeat of its picture covers.
function surfacesOf(files, scans) {
  const layers = Object.fromEntries(Object.entries(NAMES).map(([l, n]) => [n, l])), out = {};
  for (const f of files) for (const [n, t] of Object.entries(f.surfaces)) { const l = layers[n]; out[n] ??= { triangles: 0, ...(l && { metres: scans[l]?.size ?? [4, 4], deep: scans[l]?.deep ?? 0 }) }; out[n].triangles += t; }
  return out;
}
