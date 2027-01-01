// Draws the field walls' stones (fieldwalls.js) near the eye. A stone is the same worn box as a block on the shore (stones.js), given its size and its broken
// corners on the graphics card, so a square of walls is a list of 16 bytes a stone, the same whatever its level of detail. Further off than `reach` a wall is
// the plain strip of walls.js. Between the two nothing pops: stones grow out of the strip as it draws in behind them (uWalls in material.js).
//
// new FieldStones({ env, looks, ask, squares, tall }): looks from createStones; ask as in stream.js; tall(): the picture's height in pixels, times the detail
//   group, update(camera), settle(camera)
import * as THREE from 'three';
import { mirror } from './close.js';
import { SQUARE, UNIT } from './fieldwalls.js';
import { GRAINED, TILE, grain } from './granite.js';
import { LOOKS, PLACE, SHAPE, box } from './stones.js';

const LEVELS = [[4, 3], [2, 2], [1, 1], [1, 0]]; // as in stones.js
// Each serves out to where so much of a metre is a pixel, and no further than so many metres; on a phone no further than the last
const SERVES = [[0.004, 9, 0], [0.013, 42, 6], [0.040, 120, 15], [0.11, 260, 75]], LEAST = 35; // m: of the last
export const PHOTO = [7, 18, 50, 150]; // m: the same for the photo button, which takes every triangle within some 100 m off the graphics card to trace the light among them
const LET_GO = 1.6, AT_ONCE = 2;

const sized = (glsl, axis, was) => { if (!glsl.includes(axis + was)) throw new Error(`fieldstones: stones.js no longer has ${axis}${was}`); return glsl.replace(axis + was, axis + UNIT); };
const shape = sized(SHAPE, 'look.xzy * ', '0.0322'), place = sized(PLACE, 'look.z * ', '0.03'); // finer steps than the shore's

// Old dry walls: coarse grey granite, its white crystals standing out, under pale grey-green lichen in crusts and freckles, a little gold, moss low down and on
// their tops, and dark between the stones (P952, P745, P820, P834).
const ROUGH = /* glsl */ `${GRAINED}
vec4 gritty(vec3 p, vec3 w, out vec3 turned) { // the grain from three sides, and how it turns the face
  vec4 x = texture(uGrain, p.zy), y = texture(uGrain, p.xz), z = texture(uGrain, p.xy);
  turned = (vec3(0.0, x.ab - 0.5) * w.x + vec3(y.b - 0.5, 0.0, y.a - 0.5) * w.y + vec3(z.ba - 0.5, 0.0) * w.z) * 2.0; return x * w.x + y * w.y + z * w.z;
}`;
const COLOUR = /* glsl */ `
  float far = length(vWorld - cameraPosition), id = floor(vBlock.x + 0.5), over = vBlock.z; vec3 own = vOwn + id * vec3(1.37, 2.11, 0.73) + floor(vWorld.x * 0.07) * 0.31, ownN = normalize(vOwnN); gBump = vec3(0.0); gRough = 0.92;
  float mid = texture2D(uNoise, vWorld.xz * 0.043 + 0.3).b, wide = noise3(own * 3.1), fine = noise3(own * 8.3 + 5.0), small = noise3(own * 23.0 + 9.0), pixel = length(fwidth(own));
  float up = normalize((vec4(vNormal, 0.0) * viewMatrix).xyz).y, own1 = hash1(id), own2 = hash1(id + 9.0), own3 = hash1(id + 21.0);
  vec4 grain = vec4(1.0, 1.0, 1.0, 0.5); vec3 turned = vec3(0.0); float worn = 0.9, close = 1.0 - smoothstep(60.0, 130.0, far);
  if (uScans > 0.5 && close > 0.0) { grain = scan(0.0, own, ownN, 1.9, turned, worn); grain = mix(vec4(1.0, 1.0, 1.0, 0.5), mix(grain, vec4(vec3(dot(grain.rgb, vec3(0.333))), grain.a), 0.6), 0.6 * close); }
  vec3 c = mix(vec3(0.150, 0.142, 0.124), vec3(0.200, 0.192, 0.172), own1) * (0.76 + 0.44 * own2) * grain.rgb; c = mix(c, c * vec3(1.16, 0.97, 0.78), 0.7 * step(0.78, own3)); // one in five browner
  float show = 1.0 - smoothstep(0.004, 0.016, pixel), bits = noise3(own * vec3(150.0, 185.0, 165.0)), dots = noise3(own.zxy * 330.0), coarse = show * (0.6 * bits + 0.4 * noise3(own * 62.0 + 3.0) - 0.5); // crystals of a centimetre or so; further off only their mean
  c *= mix(1.10, 0.52 + 0.80 * smoothstep(0.40, 0.85, bits) + 0.62 * dots, show) * (1.0 + 0.5 * coarse);
  float crust = smoothstep(0.50, 0.62, 0.28 * coarse + wide * 0.34 + fine * 0.30 + small * 0.16 + mid * 0.12 + 0.13 * own3 + 0.06 * up); c = mix(c, mix(vec3(0.205, 0.225, 0.160), vec3(0.30, 0.315, 0.245), small) * (0.60 + 0.5 * mix(0.5, dots, show) + 0.6 * mix(0.25, smoothstep(0.5, 0.8, bits), show)), crust * 0.72);
  float freckle = smoothstep(0.64, 0.74, small * 0.7 + fine * 0.3 + 0.3 * coarse); c = mix(c, vec3(0.37, 0.375, 0.325), freckle * 0.5);
  float gold = smoothstep(0.70, 0.78, 0.3 * coarse + noise3(own * 6.1 + 31.0) * 0.7 + small * 0.25 + 0.08 * up); c = mix(c, vec3(0.245, 0.215, 0.065), gold * 0.5);
  float moss = smoothstep(0.56, 0.68, 0.3 * coarse + fine * 0.5 + mid * 0.28 + 0.16 * up + 0.14 * (1.0 - smoothstep(0.0, 0.45, over))); c = mix(c, vec3(0.072, 0.086, 0.028) * (0.6 + 0.9 * small), moss * 0.6);
  vec3 side = ownN * ownN; side *= side; side /= side.x + side.y + side.z; vec3 small_, broad_; vec4 grit = gritty(own / ${TILE}, side, small_), lump = gritty(own.yzx * 0.23 / ${TILE} + 0.37, side.yzx, broad_); // rough all over (granite.js)
  c *= grained(vec4(grit.r, mix(0.5, grit.g, 0.6), grit.ba), lump.r, 1.0);
  // Towards the middle of the wall, and under a stone's own brow, little of the sky is seen.
  float out_ = smoothstep(0.05, 0.70, abs(vBlock.y)), open = max(out_, smoothstep(0.35, 0.9, up) * smoothstep(0.3, 0.8, over)) * mix(0.45, 1.0, smoothstep(-0.75, 0.25, up)); c *= mix(0.12, 1.0, open) * mix(0.55, 1.0, smoothstep(-0.05, 0.45, over));
  gBump = turned * 0.9 * close + small_ * 1.7 + broad_.zxy * 1.0; gRough = mix(0.92, 0.75 + 0.25 * worn, close);
  diffuseColor.rgb = c;`;

const GROW = `vec3 heart = vec3(at.x, at.z, at.y) * 0.01 - way * vec3(0.0, tall, 0.0);
  float grown = 1.0 - smoothstep(0.84 * uWalls, uWalls, distance((modelMatrix * vec4(heart, 1.0)).xyz, cameraPosition)); transformed = mix(heart, transformed, grown);`;

function material(env, { noise, pictures, on }) {
  const m = mirror(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }), env), before = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    before(s); Object.assign(s.uniforms, { uNoise: { value: noise }, uGrain: { value: grain() }, uTime: env.uniforms.uTime, uSkyHorizon: env.uniforms.uSkyHorizon, uTide: env.uniforms.uTide, uSurge: env.uniforms.uSurge, uSurgeAt: env.uniforms.uSurgeAt, uScanColour: pictures.uScanColour, uScanShape: pictures.uScanShape, uScans: on, uWalls: env.uniforms.uWalls });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${shape}\nuniform float uWalls;`)
      .replace('#include <beginnormal_vertex>', `${place}${GROW} vec3 objectNormal = way * ownN;`)
      .replace('#include <begin_vertex>', `vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz; vOwn = own; vOwnN = ownN; vBlock = vec4(lie.w, own.z / (look.y * ${UNIT}), at.w * 0.01 + transformed.y - heart.y, look.w / 255.0); vAlong = way[0]; vUp = way[1];`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${LOOKS}${ROUGH}`).replace('#include <color_fragment>', COLOUR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRough, 0.2, 1.0);')
      .replace('#include <normal_fragment_maps>', `{ vec3 n = normalize(vOwnN), g = gBump - n * dot(gBump, n); normal = normalize(normal + (viewMatrix * vec4(mat3(vAlong, vUp, cross(vAlong, vUp)) * g, 0.0)).xyz); }`)
      .replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * vec3(1.0, 0.9, 0.76) * dot(uSkyHorizon, vec3(0.333)) * 0.3; // as in ground.js
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'field stones';
  m.shade = new THREE.MeshDepthMaterial({ depthPacking: THREE.BasicDepthPacking });
  m.shade.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${shape}`).replace('#include <begin_vertex>', `${place} vWorld = vOwn = vOwnN = vec3(0.0); vBlock = vec4(0.0); vAlong = vUp = vec3(0.0);`); };
  m.shade.customProgramCacheKey = () => 'field stones shade';
  return m;
}

export class FieldStones {
  constructor({ env, looks, ask, squares, tall, phone = false }) {
    Object.assign(this, { env, ask, tall, phone }); this.stuff = material(env, looks); this.shapes = LEVELS.map((l) => box(...l)); this.group = new THREE.Group(); this.group.name = 'field stones'; this.busy = 0; this.reach = 0;
    this.squares = squares.map((key) => { const [i, j] = key.split(',').map(Number); return { key, x: i * SQUARE, z: j * SQUARE, asked: false, here: false, low: 0, high: 0 }; });
  }

  sample() { const m = new THREE.Mesh(this.shapes[0], this.stuff); Object.assign(m, { castShadow: true, receiveShadow: true, customDepthMaterial: this.stuff.shade }); return m; } // for the graphics card to make ready before any is seen (app/ahead.js)

  put(s, { at, look, tree }) {
    const A = new THREE.InstancedInterleavedBuffer(at, 4), B = new THREE.InstancedInterleavedBuffer(look, 8);
    s.make = ({ first, count, x, z, side, low, high }, l) => {
      const g = new THREE.InstancedBufferGeometry(), base = this.shapes[l]; g.setIndex(base.index); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]);
      g.setAttribute('at', new THREE.InterleavedBufferAttribute(A, 4, first * 4)); g.setAttribute('look', new THREE.InterleavedBufferAttribute(B, 4, first * 8)); g.setAttribute('lie', new THREE.InterleavedBufferAttribute(B, 4, first * 8 + 4)); g.instanceCount = count;
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x + side / 2, (low + high) / 2, z + side / 2), Math.hypot(side * 0.71 + 0.5, (high - low) / 2));
      const m = new THREE.Mesh(g, this.stuff); Object.assign(m, { name: 'field stones', castShadow: true, receiveShadow: true, customDepthMaterial: this.stuff.shade, visible: false, matrixAutoUpdate: false }); m.position.set(s.x, 0, s.z); m.updateMatrix(); m.updateMatrixWorld(true); this.group.add(m); return m;
    };
    s.tree = tree; s.here = true; s.low = tree?.low ?? 0; s.high = tree?.high ?? 0; s.drawn = new Map(); s.fresh = true; // what of it has been drawn, by where it is in the list and at which level
  }
  drop(s) { for (const m of s.drawn.values()) { this.group.remove(m); m.geometry.dispose(); } s.here = false; s.tree = s.drawn = s.make = null; }

  // Each part of a square at its own level, and the biggest parts that are all at one: near the eye small pieces, further off the whole square as one thing to draw.
  choose(s, ends, p) {
    const on = new Set(), at = (d) => { const l = ends.findIndex((v) => d < v); return l < 0 ? LEVELS.length : l; };
    const go = (t) => {
      const dx = [s.x + t.x - p.x, p.x - s.x - t.x - t.side], dz = [s.z + t.z - p.z, p.z - s.z - t.z - t.side], dy = Math.max(0, p.y - t.high, t.low - p.y), key = t.first * 1e6 + t.count, now = t.at;
      const near = Math.hypot(Math.max(0, ...dx), dy, Math.max(0, ...dz)), most = Math.hypot(Math.max(-dx[0], -dx[1]), dy, Math.max(-dz[0], -dz[1])); let l = at(near); if (l > now && near < ends[now] * 1.12) l = now; t.at = l; // held a little past its end, so that it does not flicker between two
      if (l >= LEVELS.length) return;
      if (t.kids.length && at(most) > l && (l < 2 || (l === 2 && t.side > 20))) { t.kids.forEach(go); return; }
      const k = key * 4 + l; on.add(k); if (!s.drawn.has(k)) s.drawn.set(k, s.make(t, l));
    };
    if (s.tree) go(s.tree);
    for (const [k, m] of s.drawn) m.visible = on.has(k);
  }

  // Returns how many squares are still to come. limits: no further than these, metres for each level.
  update(camera, most = AT_ONCE, limits = null) {
    const p = camera.position, pixel = this.tall() / (2 * Math.tan((camera.fov * Math.PI) / 360)), ends = SERVES.map(([size, far, phone]) => Math.min(size * pixel, this.phone ? phone : far)); ends[3] = Math.max(LEAST, ends[3]); limits?.forEach((v, i) => { ends[i] = Math.min(ends[i], v); });
    const far = ends[3], wanted = [], moved = !this.last || this.last.distanceToSquared(p) > 0.25 || this.was !== ends.join(); if (moved) { this.last = p.clone(); this.was = ends.join(); } let reach = far;
    for (const s of this.squares) {
      const d = Math.hypot(Math.max(s.x - p.x, 0, p.x - s.x - SQUARE), s.high > s.low ? Math.max(0, p.y - s.high, s.low - p.y) : 0, Math.max(s.z - p.z, 0, p.z - s.z - SQUARE));
      if (!s.here) { if (d < far * 1.1) { wanted.push([d, s]); reach = Math.min(reach, d); } } else if (d > far * LET_GO) this.drop(s); else if (moved || s.fresh) { s.fresh = false; this.choose(s, ends, p); }
    }
    this.reach = reach < this.reach || most === Infinity ? reach : Math.min(reach, this.reach + Math.max(1, (reach - this.reach) * 0.06)); this.env.uniforms.uWalls.value = this.reach; // no further than where every stone is here
    wanted.sort((a, b) => a[0] - b[0]);
    for (const [, s] of wanted) { if (this.busy >= most) break; if (s.asked) continue; s.asked = true; this.busy++; this.ask({ job: { kind: 'stones', key: s.key } }).then((a) => this.put(s, a)).finally(() => { s.asked = false; this.busy--; }); }
    return wanted.length;
  }
  async settle(camera) { while (this.update(camera, Infinity)) await new Promise((r) => { setTimeout(r, 4); }); }
}
