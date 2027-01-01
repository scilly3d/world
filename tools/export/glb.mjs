// Writes a plain GLB: float positions, normals, tangents and uvs, 32-bit indices, no compression, for programs that read only the basics.
import fs from 'node:fs';

// apart: every part is a thing of its own, by its `name`.
// parts: [{ material, position, normal, tangent?, uv, index }] of typed arrays; materials: glTF materials; textures: file names beside the GLB (materials count into them); at: where its origin stands.
export function writeGlb(file, { name, at, parts, materials, textures, apart = false }) {
  const views = [], accessors = [], chunks = []; let size = 0;
  const put = (a, type, componentType, target, more = {}) => {
    const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); chunks.push(b); views.push({ buffer: 0, byteOffset: size, byteLength: b.length, target }); size += b.length;
    accessors.push({ bufferView: views.length - 1, componentType, count: a.length / { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[type], type, ...more }); return accessors.length - 1;
  };
  const primitives = parts.map((p) => {
    const min = [Infinity, Infinity, Infinity], max = min.map((v) => -v); p.position.forEach((v, i) => { const k = i % 3; if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v; });
    const attributes = { POSITION: put(p.position, 'VEC3', 5126, 34962, { min, max }), NORMAL: put(p.normal, 'VEC3', 5126, 34962) };
    if (p.tangent) attributes.TANGENT = put(p.tangent, 'VEC4', 5126, 34962);
    attributes.TEXCOORD_0 = put(p.uv, 'VEC2', 5126, 34962);
    return { attributes, indices: put(p.index, 'SCALAR', 5125, 34963), material: p.material, mode: 4 };
  });
  const meshes = apart ? parts.map((p, i) => ({ name: p.name, primitives: [primitives[i]] })) : [{ name, primitives }];
  const json = {
    asset: { version: '2.0', generator: 'scilly3d world tools/export' }, scene: 0, scenes: [{ nodes: meshes.map((_, i) => i) }], nodes: meshes.map((m, mesh) => ({ name: m.name, mesh, translation: at })), meshes, materials,
    ...(textures.length && { textures: textures.map((_, source) => ({ source, sampler: 0 })), images: textures.map((uri) => ({ uri, name: uri.replace(/^.*\/|\.\w+$/g, '') })), samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }] }),
    accessors, bufferViews: views, buffers: [{ byteLength: size }],
  };
  let text = Buffer.from(JSON.stringify(json)); text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)]);
  const head = Buffer.alloc(20); [0x46546c67, 2, 28 + text.length + size, text.length, 0x4e4f534a].forEach((v, i) => head.writeUInt32LE(v, i * 4));
  const next = Buffer.alloc(8); next.writeUInt32LE(size, 0); next.writeUInt32LE(0x004e4942, 4);
  const f = fs.openSync(`${file}.part`, 'w'); for (const b of [head, text, next, ...chunks]) fs.writeSync(f, b); fs.closeSync(f); fs.renameSync(`${file}.part`, file); // never half a file
  return 28 + text.length + size;
}
