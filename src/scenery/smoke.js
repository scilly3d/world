// Smoke from the chimneys: which are smoking on a day and at an hour, and the plume of each: soft puffs, one after another, that rise, lean over in the one wind (src/app/wind.js), swell and thin away.
// A plume was one flat ribbon at first: it folded into hard triangles where it ran away from the eye. Each puff here faces the eye by itself, so nothing can fold.
// Nobody has counted them: how many fires are lit (LIT, HOURS) is judged, and which houses have one is by chance, always the same ones on the same day. The tops of the chimneys are where the
// houses are drawn with pots (tools/scenery/flues.mjs).
//
// createSmoke(ctx) gives { update(camera, dt, sea) }. It goes among what the sea draws after the water (sea.over), as it is seen through. No day, as on the photo map: no smoke.
import * as THREE from 'three';
import { WIND, windUniforms } from '../app/wind.js';
import { lumps } from '../sea/spray.js';
import FLUES from './made/flues.gen.js';

export const WIDE = 6; // numbers a chimney in flues.gen.js: x, y, z, from, to, house
const MANY = 56, PUFFS = 24, LIFE = 18, FAR = 1100, LOOK = 1; // plumes drawn at most; puffs to each; s that one lasts; m; s between looks for the nearest
const LIT = [0.5, 0.48, 0.4, 0.27, 0.14, 0.06, 0.03, 0.03, 0.07, 0.2, 0.36, 0.48]; // the share of chimneys that smoke on an evening of each month
const HOURS = [[0, 0.3], [5, 0.15], [7, 0.55], [9, 0.7], [12, 0.45], [15, 0.5], [18, 1], [21, 1], [24, 0.3]]; // and what share of those do at each hour

const chance = (n) => { const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
// The share of chimneys smoking on a day and at a time: 'YYYY-MM-DD', 'HH:MM'.
export function share(date, time) {
  const month = +date.slice(5, 7) - 1 + (+date.slice(8, 10) - 15) / 30.5, i = Math.floor(month), t = month - i, [h, m] = time.split(':').map(Number), at = h + m / 60, k = HOURS.findIndex(([q]) => q > at), [a, p] = HOURS[k - 1], [b, q] = HOURS[k];
  return (LIT[(i + 12) % 12] * (1 - t) + LIT[(i + 13) % 12] * t) * (p + ((q - p) * (at - a)) / (b - a));
}
// The chimneys that smoke: [x, y, z, how thick, 0 to 1].
export function smoking(date, time, year = 9999) {
  const much = share(date, time), day = Math.round(Date.parse(`${date}T00:00Z`) / 864e5), out = [];
  for (let i = 0; i < FLUES.length; i += WIDE) { const [x, y, z, from, to, id] = FLUES.slice(i, i + WIDE); if ((from && year < from) || (to && year >= to)) continue; const k = chance((id % 9973) * 1.37 + i * 0.61 + (day % 4001) * 7.77); if (k < much) out.push([x, y, z, 0.45 + 0.55 * chance(i + day % 977)]); }
  return out;
}

// How fast a plume drifts, m/s, in a wind of so many m/s: well under the wind itself, which looked hurried over the roofs (judged by eye).
export const drift = (wind) => 0.45 + 1.9 * (1 - Math.exp(-wind / 9));

const VERT = /* glsl */ `in vec4 flue; in vec2 which; uniform vec2 uRes; uniform float uNow, uDrift;
out vec2 vQ; out vec2 vN; out float vA; out float vD; out float vAge; out float vR; out vec2 vWay;
${WIND}
vec3 path(float t, float born, float i) { // where a puff is, t seconds after it left the pot
  vec2 way = length(uWind.xy) > 0.01 ? normalize(uWind.xy) : vec2(1.0, 0.0);
  float s = uDrift * (t - 1.5 * (1.0 - exp(-t / 1.5))), w = 0.10 * s + 0.12 * min(t, 3.0);
  float side = w * (sin(born * 0.55 + i) * 0.7 + sin(born * 1.43 + i * 1.7) * 0.4), up = (2.2 + 7.0 / (1.0 + 0.16 * uWind.z)) * (1.0 - exp(-t / 4.5)) + 0.22 * t + w * 0.55 * sin(born * 0.83 + i * 2.3);
  return flue.xyz + vec3(way.x * s - way.y * side, up, way.y * s + way.x * side);
}
void main() {
  float i = which.y * 40.0, k = float(gl_InstanceID % ${PUFFS}), turn = uNow / ${LIFE}.0 + k / ${PUFFS}.0 + which.y, n = floor(turn), age = turn - n, t = ${LIFE}.0 * pow(age, 1.25), born = uNow - age * ${LIFE}.0;
  float a = fract(sin(mod(n, 97.0) * 12.99 + k * 78.23 + i) * 437.58), b = fract(a * 91.7);
  vec3 p = path(t, born, i), q = path(t + 0.3, born, i);
  vec4 v = viewMatrix * vec4(p, 1.0); vec2 way = (mat3(viewMatrix) * (q - p)).xy / 0.3; float fast = length(way); way = fast > 1e-3 ? way / fast : vec2(0.0, 1.0);
  float pix = projectionMatrix[1][1] * uRes.y * 0.5 / max(-v.z, 0.3), r = (0.26 + 0.44 * pow(t, 0.88)) * (0.75 + 0.5 * a), R = max(r, 0.9 / pix);
  float gap = fast * ${(LIFE / PUFFS).toFixed(3)} * 1.25 * pow(max(age, 0.02), 0.25), longer = clamp(gap * 1.3 / R, 1.0, 3.0); // long enough to reach the next one, so that the plume holds together by the pot
  v.xy += (way * position.y * longer + vec2(way.y, -way.x) * position.x) * R;
  vQ = position.xy; vN = vec2(a, b); vR = r; vD = -v.z; vAge = age; vWay = way;
  vA = flue.w * which.x * (r / R) * smoothstep(0.0, 0.05, age) * pow(1.0 - age, 1.6) * smoothstep(1.0, 5.0, vD);
  gl_Position = vA < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; }`;
const FRAG = /* glsl */ `precision highp float; in vec2 vQ; in vec2 vN; in float vA; in float vD; in float vAge; in float vR; in vec2 vWay; out vec4 o;
uniform vec3 uSunDir, uSunColor, uSkyE, uFogColor; uniform float uFogDensity; uniform vec2 uRes; uniform sampler2D uLumps; uniform sampler2D uDepth; uniform mat4 projectionMatrix;
void main() {
  float r2 = dot(vQ, vQ); if (r2 > 1.0) discard;
  vec2 at = vQ * (0.13 + 0.07 * vAge) + vN + vAge * vec2(0.05, -0.08); float n = texture(uLumps, at).r * 0.65 + texture(uLumps, at * 2.1 + 0.37).g * 0.35;
  float body = (1.0 - r2) * (1.0 - 0.6 * r2), c = vA * body * smoothstep(0.30 + 0.12 * vAge, 0.66, n + 0.22 * body);
  float solid = projectionMatrix[3][2] / (texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r * 2.0 - 1.0 + projectionMatrix[2][2]); c *= smoothstep(0.0, 0.3 + vR, solid - vD); // it sinks softly into a roof behind it
  c *= 0.85; if (c < 0.003) discard;
  vec3 V = normalize(vec3((gl_FragCoord.xy / uRes * 2.0 - 1.0) / vec2(projectionMatrix[0][0], projectionMatrix[1][1]), -1.0)), S = (viewMatrix * vec4(uSunDir, 0.0)).xyz; float through = pow(max(dot(V, S), 0.0), 4.0) * 0.7;
  vec2 f2 = vWay * vQ.y + vec2(vWay.y, -vWay.x) * vQ.x; float lit = 0.5 + 0.5 * dot(vec3(f2, sqrt(1.0 - r2)), S); // rounder: lighter towards the sun
  vec3 k = vec3(0.74, 0.77, 0.82) * 0.31831 * (uSunColor * (0.10 + 0.66 * lit + 0.12 * n + through) * smoothstep(-0.05, 0.1, uSunDir.y) + uSkyE); float f = vD * uFogDensity;
  o = vec4(mix(uFogColor, k, exp(-1.978 * f)), c);
#ifdef TONE_MAPPING
  o.rgb = toneMapping(o.rgb);
#endif
  o = linearToOutputTexel(o); }`;

export function createSmoke(ctx) {
  let mesh = null, wait = 0, when = '', fires = [], clock = 0; const at = new THREE.Vector3(Infinity);
  const make = (sea) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0;
    g.setAttribute('flue', new THREE.InstancedBufferAttribute(new Float32Array(MANY * 4), 4, false, PUFFS)); g.setAttribute('which', new THREE.InstancedBufferAttribute(new Float32Array(MANY * 2), 2, false, PUFFS)); // the same for all the puffs of a plume
    const u = sea.surface.uniforms, uniforms = { ...ctx.env.uniforms, ...windUniforms(ctx.env), uSkyE: u.uSkyE, uRes: u.uRes, uDepth: u.uDepth, uLumps: { value: lumps() }, uNow: { value: 0 }, uDrift: { value: 1 } };
    mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, uniforms, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FRAG })); mesh.name = 'smoke'; mesh.frustumCulled = false; mesh.visible = false; sea.over.add(mesh);
  };
  return { get fires() { return fires; }, update(camera, dt, sea) {
    const now = sea?.conditions, key = now?.date ? `${now.date} ${now.time} ${ctx.year}` : ''; if (key !== when) { when = key; fires = key ? smoking(now.date, now.time ?? '12:00', ctx.year ?? 9999) : []; wait = 0; }
    if (!fires.length) { if (mesh) mesh.visible = false; return; }
    if (!mesh) make(sea);
    clock = (clock + dt) % (LIFE * 485); mesh.material.uniforms.uNow.value = clock; mesh.material.uniforms.uDrift.value = drift(ctx.env.wind.speed); wait -= dt;
    if (wait > 0 && at.distanceTo(camera.position) < 25) return; wait = LOOK; at.copy(camera.position);
    const far = fires.map((f) => [Math.hypot(f[0] - at.x, f[1] - at.y, f[2] - at.z), f]).filter(([d]) => d < FAR).sort((a, b) => a[0] - b[0]), edge = far[MANY]?.[0] ?? FAR, g = mesh.geometry, { flue, which } = g.attributes, n = Math.min(MANY, far.length);
    for (let i = 0; i < n; i++) { const [d, f] = far[n - 1 - i]; flue.array.set(f, i * 4); which.array[i * 2] = Math.min(1, (edge - d) / (edge * 0.2)); which.array[i * 2 + 1] = chance(f[0] * 1.3 + f[2] * 0.7); } // the farthest first, as one is seen through another
    flue.needsUpdate = which.needsUpdate = true; g.instanceCount = n * PUFFS; mesh.visible = n > 0;
  } };
}
