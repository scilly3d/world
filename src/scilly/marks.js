// Draws what moves among the sea marks: the buoys, riding the sea, and every light with its own rhythm. How a buoy looks, and the beacons on their rocks, which are
// landmarks (scenery/landmarks.js), are in scenery/made/seamarks.js.
import * as THREE from 'three';
import { fromGrid } from '../app/grid.js';
import { Mesh } from '../scenery/mesh.js';
import { BUOY_LAMP, buoy, CARDINAL_LAMP, poleTop } from '../scenery/made/seamarks.js';
import { rhythm, shine } from './lights.js';
import { BUOYS, BEACONS, LAMPS } from './marks-data.js';

const LIT = { white: 0xfff4d8, red: 0xff3b2a, green: 0x35ff8a, yellow: 0xffc83a };
const UP = new THREE.Vector3(0, 1, 0);

// How near the camera is, in metres, for each level of a buoy's detail; closer than the first it is whole. One mesh a buoy whatever its level, so none of this is another thing to draw.
const NEAR = [[45, 3], [180, 2], [700, 1], [Infinity, 0.5]];
// A buoy's shape at a level, made when it is first wanted. The scenery's colours are linear light in bytes; its gloss is a byte too, kept in `kind`.
function buoyShape(mark, level) {
  const m = new Mesh(level > 1 ? 0 : level > 0.5 ? 0.02 : 0.05); buoy(mark)(m, level); const a = m.arrays(), g = new THREE.BufferGeometry(), n = a.position.length / 3, color = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) color[i] = a.color[i] / 255;
  g.setAttribute('position', new THREE.BufferAttribute(a.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(a.normal, 3)); g.setAttribute('color', new THREE.BufferAttribute(color, 3)); g.setIndex(new THREE.BufferAttribute(a.index, 1)); return g;
}

// Lamps are points that never shrink below a couple of pixels, so a light carries as far at sea as it should.
function lampMaterial(env) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uFogDensity: env.uniforms.uFogDensity, uDay: { value: 1 }, uPixel: { value: 1 } },
    vertexShader: `attribute vec3 color; attribute vec3 lamp; varying vec3 vC; uniform float uFogDensity, uDay, uPixel;
void main() {
  vec4 p = modelViewMatrix * vec4(position, 1.0); float d = length(p.xyz);
  p.xyz *= max(0.0, d - lamp.y) / d; // out through the glass
  float air = exp(-0.6 * uFogDensity * d * uFogDensity * d);
  vC = color * lamp.x * air * mix(1.0, 0.3, uDay);
  gl_Position = projectionMatrix * p;
  gl_PointSize = lamp.x <= 0.0 ? 0.0 : uPixel * (clamp(500.0 / d, 0.0, 26.0) + mix(6.0, 2.5, uDay) * lamp.z);
}`,
    fragmentShader: `varying vec3 vC;
void main() { float r = 2.0 * length(gl_PointCoord - 0.5); if (r > 1.0) discard;
  float core = smoothstep(0.35, 0.0, r), halo = pow(1.0 - r, 3.0); gl_FragColor = vec4(vC * (core * 2.0 + halo * 0.7), 1.0); }`,
  });
}

const stands = (m, year) => year >= (m.from ?? 0) && year <= (m.to ?? Infinity);
const at = (m) => (m.e === undefined ? { x: m.x, z: m.z } : fromGrid(m.e, m.n));

export function createMarks({ year, env, renderer }) {
  const group = new THREE.Group(); group.name = 'sea marks';
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0 });
  const places = {}, lamps = [], afloat = [], s = {};
  const lamp = (m, y, x, z, more) => { if (m.light && year >= (m.litFrom ?? 0)) lamps.push({ x, z, y: m.light[2] ?? y, rhythm: rhythm(m.light[0], m.light[3]), colour: new THREE.Color(LIT[m.light[1]]), r: m.r ?? 0.35, power: m.power ?? 1, late: (m.id.length * 7.3 + x * 0.013) % 20, ...more }); };
  for (const m of [...BUOYS, ...BEACONS, ...LAMPS]) {
    if (!stands(m, year)) continue;
    const { x, z } = at(m);
    if (m.name) places[m.id] = { name: m.name, x, z };
    if (BUOYS.includes(m)) {
      const y = BUOY_LAMP[m.kind] ?? CARDINAL_LAMP, shapes = {}, mesh = new THREE.Mesh(shapes[0.5] = buoyShape(m, 0.5), material);
      mesh.position.set(x, 0, z); mesh.rotation.y = (x * 0.7) % 6.28; mesh.castShadow = mesh.receiveShadow = true; mesh.name = m.name; mesh.userData = { mark: m, shapes };
      group.add(mesh); afloat.push(mesh);
      lamp(m, y, x, z, { mesh, up: y });
    } else lamp(m, m.kind ? poleTop(m.ground) - 0.1 : 0, x, z);
  }

  const n = lamps.length, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), info = new Float32Array(n * 3), col = new Float32Array(n * 3);
  lamps.forEach((l, i) => { pos.set([l.x, l.y, l.z], i * 3); info.set([0, l.r, l.power], i * 3); l.colour.toArray(col, i * 3); });
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('lamp', new THREE.BufferAttribute(info, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const each = { spot: new THREE.InstancedBufferAttribute(pos, 3), lamp: new THREE.InstancedBufferAttribute(info, 3), color: new THREE.InstancedBufferAttribute(col, 3) }; (env.lights ??= {}).marks = { attributes: each, count: n }; // for their streaks on the sea (sea/streaks.js)
  const points = new THREE.Points(g, lampMaterial(env));
  points.frustumCulled = false; points.renderOrder = 6; points.name = 'lights'; group.add(points);

  const tip = new THREE.Vector3(), lean = new THREE.Quaternion(), normal = new THREE.Vector3(), turn = new THREE.Quaternion();
  return {
    group, places, lamps,
    dispose() { for (const b of afloat) for (const g of Object.values(b.userData.shapes)) g.dispose(); points.geometry.dispose(); material.dispose(); points.material.dispose(); },
    // sea and t may be missing (a tool with no sea): the buoys then sit at mean sea level.
    update(camera, sea, t = 0) {
      for (const b of afloat) {
        const d = b.position.distanceTo(camera.position), level = NEAR.find(([far]) => d < far)[1], { mark, shapes } = b.userData; b.geometry = shapes[level] ??= buoyShape(mark, level);
        if (!sea || b.position.distanceToSquared(camera.position) > 3000 ** 2) { b.position.y = sea?.waves?.level ?? 0; continue; }
        const w = sea.sample(b.position.x, b.position.z, t, s);
        b.position.y = w.y;
        // A wide float leans with the water's slope, a little short of all of it.
        lean.setFromUnitVectors(UP, normal.set(w.nx * 0.7, 1, w.nz * 0.7).normalize());
        b.quaternion.copy(lean).multiply(turn.setFromAxisAngle(UP, (b.position.x * 0.7) % 6.28));
      }
      points.material.uniforms.uDay.value = env.uniforms.uNight ? 1 - env.uniforms.uNight.value : 1;
      points.material.uniforms.uPixel.value = renderer?.getPixelRatio() ?? 1;
      lamps.forEach((l, i) => {
        info[i * 3] = shine(l.rhythm, t + l.late);
        if (l.mesh) { tip.set(0, l.up, 0).applyQuaternion(l.mesh.quaternion).add(l.mesh.position).toArray(pos, i * 3); }
      });
      g.attributes.lamp.needsUpdate = g.attributes.position.needsUpdate = each.lamp.needsUpdate = each.spot.needsUpdate = true;
    },
  };
}
