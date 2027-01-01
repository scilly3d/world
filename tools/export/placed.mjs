// The things modelled in Blender (src/scenery/close.js, PLACES) for programs that read only plain files: each model once in full, opened up (no meshopt, no quantised numbers, no WebP),
// once more for every paint it is given, and where each stands. The pictures of a painted one have the paint in them, as the browser's shader puts it on (`dyed` in close.js).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize } from '@gltf-transform/functions';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { PLACES, restKey } from '../../src/scenery/close.js';
import RESTS from '../../src/scenery/made/rests.gen.js';

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), LINEAR = Float32Array.from({ length: 256 }, (_, i) => linear(i / 255)), BYTE = Uint8Array.from({ length: 4097 }, (_, i) => { const v = i / 4096; return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); });
const light = (hex) => [16, 8, 0].map((s) => LINEAR[(hex >> s) & 255]), hex = (v) => v.toString(16).padStart(6, '0');
const KINDS = ['tint', 'dye', 'trim', 'drab']; // tint: the whole of it times a colour. dye: paint wherever the picture is pure green, and trim where it is pure magenta. drab: its light and shade on one colour

// What a colour comes out as, in linear light.
export function dressed([r, g, b], { dye, trim = 0, drab }) {
  if (dye !== undefined) { const c = (v) => Math.min(1, Math.max(0, v)), a = c((g - Math.max(r, b)) / 0.7), t = c((Math.min(r, b) - g) / 0.7), D = light(dye), T = light(trim); [r, g, b] = [r - 0.7 * t, g - 0.7 * a, b - 0.7 * t].map((v, i) => Math.max(v, 0) + a * D[i] + t * T[i]); }
  return drab === undefined ? [r, g, b] : light(drab).map((v) => v * Math.max(r, g, b));
}
const fileOf = (p) => `models/${[p.name, ...KINDS.filter((k) => p[k] !== undefined).map((k) => `${k}-${hex(p[k])}`)].join('.')}.glb`;

async function plain(io, from, to, p) {
  const doc = await io.read(from), root = doc.getRoot(); await doc.transform(dequantize());
  const coloured = new Set(root.listMaterials().map((m) => m.getBaseColorTexture())), clear = new Set(root.listMaterials().filter((m) => m.getAlphaMode() !== 'OPAQUE').map((m) => m.getBaseColorTexture()));
  for (const t of root.listTextures()) {
    const see = clear.has(t); let s = sharp(t.getImage()); if (!see) s = s.removeAlpha();
    if (coloured.has(t) && (p.dye !== undefined || p.drab !== undefined)) {
      const { data, info } = await s.raw().toBuffer({ resolveWithObject: true }), n = info.channels, seen = new Map();
      for (let i = 0; i < data.length; i += n) { const k = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]; let c = seen.get(k); if (c === undefined) { c = dressed([LINEAR[data[i]], LINEAR[data[i + 1]], LINEAR[data[i + 2]]], p).map((v) => BYTE[Math.round(Math.min(1, v) * 4096)]); seen.set(k, c); } data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; }
      s = sharp(data, { raw: { width: info.width, height: info.height, channels: n } });
    }
    const photo = coloured.has(t) && !see; t.setImage(photo ? await s.jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer() : await s.png({ compressionLevel: 6 }).toBuffer()).setMimeType(photo ? 'image/jpeg' : 'image/png');
  }
  for (const m of root.listMaterials()) {
    if (p.tint !== undefined) { const f = m.getBaseColorFactor(), c = light(p.tint); m.setBaseColorFactor([f[0] * c[0], f[1] * c[1], f[2] * c[2], f[3]]); }
    m.setName([`${p.name} ${m.getName() || 'material'}`, ...KINDS.filter((k) => p[k] !== undefined).map((k) => `${k}-${hex(p[k])}`)].join('.')); // one name, one material, whichever file it is in
  }
  for (const e of root.listExtensionsUsed()) if (/meshopt|webp|quantization/.test(e.extensionName)) e.dispose();
  fs.writeFileSync(`${to}.part`, await io.writeBinary(doc)); fs.renameSync(`${to}.part`, to);
}

// Writes the models that stand in box [x0, z0, x1, z1] into `out`, those that have changed alone, and says where everything is: [{ model, matrix (4 x 4, by columns), since?, spot? }]
// Lengths of earth cliff are left out: each is bent to the land under it, and is land rather than a thing.
export async function placeModels({ models, out, box, year, was = {}, stood = [], tool }) {
  const here = PLACES.filter((p) => !p.bend && RESTS[restKey(p)] && !(p.since > year) && p.x > box[0] && p.x < box[2] && p.z > box[1] && p.z < box[3]), want = new Map(here.map((p) => [fileOf(p), p])), made = {}, todo = [...want]; let wrote = 0;
  fs.mkdirSync(`${out}/models`, { recursive: true }); await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j = todo.shift(); j; j = todo.shift()) {
    const [file, p] = j, from = `${models}/${p.name}.glb`; if (!fs.existsSync(from)) { console.warn(`${p.name}: no model, so it is left out`); want.delete(file); continue; }
    const same = createHash('sha256').update(tool).update(fs.readFileSync(from)).digest('hex').slice(0, 20); if (was[file]?.same !== same || !fs.existsSync(`${out}/${file}`)) { await plain(io, from, `${out}/${file}`, p); wrote++; }
    made[file] = { bytes: fs.statSync(`${out}/${file}`).size, same };
  } }));
  const inside = ({ matrix: m }) => m[12] > box[0] && m[12] < box[2] && m[14] > box[1] && m[14] < box[3], placed = [...stood.filter((p) => !inside(p)), ...here.filter((p) => want.has(fileOf(p))).map((p) => ({ model: fileOf(p), matrix: RESTS[restKey(p)], ...(p.spot && { spot: p.spot }) }))]; // spot: [whose, of how many places, this one]: it stands in one of them on a day, `spotOn` in close.js
  const all = { ...was, ...made }, used = new Set(placed.map((p) => p.model)); for (const f of Object.keys(all)) if (!used.has(f)) { delete all[f]; fs.rmSync(`${out}/${f}`, { force: true }); }
  return { wrote, models: Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1))), placed };
}
