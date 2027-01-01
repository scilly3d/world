// What makes sand look like sand, from a hand's breadth to a mile off: for ground.js, on every machine. Three pictures worked out here as the game starts, in a worker, nothing to fetch:
//   grain   half a metre of it. Milky quartz, amber, pink feldspar, shell, a few dark grains and flakes of mica, in the shares photo mode lays them (photo-mode, prepare/sand.py)
//   trod    eight metres of dry sand walked over: footprints old and new, and scraps of dried weed blown about
//   ripples four metres of wet sand as the tide leaves it
// Each is red, green: how it slopes east and south; blue: how light it is, a half on average; alpha: flakes that catch the sun (grain), scraps of weed (trod).
// Grains are far too small to see from any way off, yet sand never looks like paint: it is uneven at every size. So the grain is laid at the size that shows, twice as large for
// each doubling of the distance, one size melting into the next. It lies still on the ground all the while.
import * as THREE from 'three';
import { tiled } from './granite.js';
import { SIZE, STEEP, sandPictures } from './sand-pictures.js';

// Resolves to the three pictures' bytes, n texels a side.
export const sandBytes = (n) => new Promise((ok, no) => {
  if (typeof Worker === 'undefined') { ok(sandPictures(n)); return; }
  const w = new Worker(new URL('./sand-worker.js', import.meta.url), { type: 'module' });
  w.onmessage = ({ data }) => { w.terminate(); ok(data); }; w.onerror = (e) => { w.terminate(); no(new Error(e.message || 'the sand was not made')); }; w.postMessage(n);
});
export const PICTURES = 3;
// The same with granite's grain behind them (granite.js), for the rock among the sand.
export const rocky = async (n) => { const sand = await sandBytes(n), rock = tiled(n), all = new Uint8Array(sand.length + rock.length); all.set(sand); all.set(rock, sand.length); return all; };
let shared = null; // the light ground's. The scanned one has them behind its scans' shapes (scans.js)
export const sandTexture = (n = 512) => shared ??= rocky(n).then((data) => Object.assign(new THREE.DataArrayTexture(data, n, n, PICTURES + 1), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true }));

// sandAt(rel, gx, gy, xz, much, dry, wet, far, patch_, c, lean, glint): sand's grain laid over the colour c. rel: from the eye, m, in the world's directions (the world's own metres are
// too coarse for grains in 32 bits); gx, gy: how it changes across the screen; much: how much of this is sand; dry: how loose and trodden; wet: as the tide leaves it.
// name, first: the array of pictures they are in and the first one's layer, declared already if it is not uSand.
export const sandShader = (name = 'uSand', first = 0) => /* glsl */ `
${name === 'uSand' ? 'uniform mediump sampler2DArray uSand;' : ''}
vec4 sandy_(vec2 p, vec2 gx, vec2 gy, float size, float layer) { return textureGrad(${name}, vec3(p / size, layer + ${first}.0), gx / size, gy / size); }
void sandAt(vec2 rel, vec2 gx, vec2 gy, vec2 xz, float much, float dry, float wet, float far, float patch_, vec3 V, inout vec3 c, inout vec2 lean, inout float glint) {
  vec2 p = rel + mod(cameraPosition.xz, 64.0); float px = sqrt(max(length(gx) * length(gy), 1e-9)), s = clamp(log2(px * 1000.0), 0.0, 5.99), k = floor(s), size = ${SIZE[0]} * exp2(k);
  vec4 g = mix(sandy_(p, gx, gy, size, 0.0), sandy_(p + 0.37 * size, gx, gy, size * 2.0, 0.0), s - k);
  float speck = max(g.b * 2.0 - 1.0, mix(-1.0, -0.24, smoothstep(0.0, 2.0, s))) * mix(1.0, 0.85, s / 6.0) * mix(1.0, 0.5, wet); // a black grain is a grain: larger, it would be dirt
  vec2 l = (g.rg * 2.0 - 1.0) * ${STEEP[0].toFixed(2)} * mix(0.55, 0.22, smoothstep(0.0, 4.0, s)) * (1.0 - 0.6 * wet);
  vec3 tone = max(vec3(0.05), 1.0 + speck * vec3(0.94, 1.0, 1.16)); // the darker grains are the amber ones
  glint += much * (1.0 - wet) * (1.0 - smoothstep(3.0, 14.0, far)) * smoothstep(0.35, 0.6, g.a) * step(0.72, fract(chance1(floor(p * 24.0)) * 7.0 + dot(V, vec3(5.0, 3.0, 4.0))));
  dry *= 1.0 - smoothstep(90.0, 160.0, far); // from there on a footprint is less than a pixel
  if (dry > 0.01) {
    const mat2 TURN = mat2(0.788, 0.616, -0.616, 0.788); float w = smoothstep(0.42, 0.58, patch_);
    vec4 a = vec4(0.5, 0.5, 0.5, 0.0), b = a; if (w < 1.0) a = sandy_(xz, gx, gy, ${SIZE[1]}.0, 1.0);
    if (w > 0.0) { b = sandy_(TURN * xz + 3.1, TURN * gx, TURN * gy, ${SIZE[1]}.0, 1.0); b.rg = (b.rg - 0.5) * TURN + 0.5; } a = mix(a, b, w); // laid twice, one turned, in patches, or it would show as a tile
    l += (a.rg * 2.0 - 1.0) * ${STEEP[1].toFixed(2)} * 1.3 * dry; tone *= mix(1.0, a.b * 2.0, dry);
    tone = mix(tone, vec3(0.16, 0.13, 0.10), a.a * min(1.0, dry * 1.6) * smoothstep(0.35, 0.7, patch_ * 0.5 + 0.5 * dry));
  }
  if (wet > 0.01) { vec4 a = sandy_(xz, gx, gy, ${SIZE[2]}.0, 2.0); float r = wet * smoothstep(0.5, 0.66, patch_); l += (a.rg * 2.0 - 1.0) * ${STEEP[2].toFixed(2)} * r; tone *= mix(1.0, a.b * 2.0, r); }
  c *= mix(vec3(1.0), tone, much); lean += l * much;
}`;
