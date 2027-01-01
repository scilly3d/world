// Takes the view out of the game for the path tracer: every triangle as the graphics card placed it (grass bent, leaves hung, waves
// raised), and pictures of each point's own colour, the way it faces and its distance, as the game's own shaders make them but unlit.
// Everything is put back as it was. The path tracer cannot read our shaders, so it is given their answers.
import * as THREE from 'three';
import { air } from '../app/air.js';
import { BRIGHT, GLOW } from '../app/lamps.js';
import { EACH } from '../scenery/windows.js';
import { SEA } from './build.js';

const VERT = '\nvarying vec3 vCapP; varying vec3 vCapN; varying vec4 vCapC; varying vec2 vCapU;', FRAG = '\nuniform float uCap;';
const swap = (code, from, to) => { if (!code.includes(from)) throw new Error(`the photo button no longer knows this shader: ${from}`); return code.replace(from, to); };
const pause = () => new Promise((r) => setTimeout(r, 0));

// While on, each draw by a program that gives vCapP is run once more into a buffer, which is read back and handed to take().
// mine: those programs. Kept from one photograph to the next, since three.js keeps the programs too and does not link them again.
const mine = new WeakMap(); let taken = 0;
function listen(gl, take) {
  const code = new WeakMap(), was = {}, tf = gl.createTransformFeedback(), buf = gl.createBuffer(); let cur = null, on = false;
  const over = (name, f) => { was[name] = Object.hasOwn(gl, name) ? gl[name] : null; const real = gl[name].bind(gl); gl[name] = f(real); };
  over('shaderSource', (real) => (s, t) => { code.set(s, t); real(s, t); });
  over('attachShader', (real) => (p, s) => { if (/(out|varying) vec3 vCapP;/.test(code.get(s)) && /gl_Position/.test(code.get(s))) mine.set(p, true); real(p, s); });
  over('linkProgram', (real) => (p) => { if (mine.get(p)) gl.transformFeedbackVaryings(p, ['vCapP', 'vCapN', 'vCapC', 'vCapU'], gl.INTERLEAVED_ATTRIBS); real(p); });
  over('useProgram', (real) => (p) => { cur = p; real(p); });
  const draws = { drawElements: (a) => a[1], drawArrays: (a) => a[2], drawElementsInstanced: (a) => a[1] * a[4], drawArraysInstanced: (a) => a[2] * a[3] };
  for (const [name, count] of Object.entries(draws)) over(name, (real) => (...a) => {
    if (!on || !mine.get(cur) || a[0] !== gl.TRIANGLES) return real(...a);
    const n = count(a); if (!n) return undefined;
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, buf); gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, n * 48, gl.STREAM_READ); gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, null);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, buf);
    gl.enable(gl.RASTERIZER_DISCARD); gl.beginTransformFeedback(gl.TRIANGLES); real(...a); gl.endTransformFeedback(); gl.disable(gl.RASTERIZER_DISCARD);
    const d = new Float32Array(n * 12); gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, d);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
    take(d); return undefined;
  });
  return { set on(v) { on = v; }, end() { for (const [k, f] of Object.entries(was)) { if (f) gl[k] = f; else delete gl[k]; } gl.deleteTransformFeedback(tf); gl.deleteBuffer(buf); } };
}

// The lamps and lit windows round the eye as lights for the tracer, the lamps and then the nearest windows (each light costs time at every step of every ray): [x, y, z from the eye, way it shines x, z (0, 0: all round), r, g, b]. As strong as the game has them (app/lamps.js).
export function lampsNear({ windows, marks }, { x: ex, y: ey, z: ez }, lit, { far = 600, most = 160 } = {}) {
  const out = [], night = lit.z; if (!(night > 0)) return out;
  const near = (x, y, z, reach) => Math.hypot(x - ex, y - ey, z - ez) < reach;
  if (windows) { const d = windows.attributes.place.data.array;
    for (let o = 0; o < windows.count * EACH; o += EACH) {
      const [x, y, z, wx, wz, wide, tall, turn] = d.subarray(o, o + 8); if (!(turn < lit.x) || !near(x, y, z, far)) continue;
      const k = BRIGHT * wide * tall * night; out.push([x - ex + wx * 0.25, y - ey, z - ez + wz * 0.25, wx, wz, ...GLOW.map((c) => c * k)]);
    } }
  if (marks) { const { spot, color, lamp } = marks.attributes;
    for (let i = 0; i < marks.count; i++) {
      const on = lamp.array[i * 3], x = spot.array[i * 3], y = spot.array[i * 3 + 1], z = spot.array[i * 3 + 2], r = lamp.array[i * 3 + 1] + 0.3; if (!(on > 0) || !near(x, y, z, far * 3)) continue;
      const k = on * 2.5 * lamp.array[i * 3 + 2] ** 5 * night / 4; // four of a quarter each round the glass, or its own frame would hide it
      for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) out.push([x - ex + a, y - ey, z - ez + b, 0, 0, ...[0, 1, 2].map((q) => color.array[i * 3 + q] * k)]);
    } }
  const size = (l) => (l[3] || l[4] ? l[0] ** 2 + l[1] ** 2 + l[2] ** 2 : -1); // the lamps are few and show for miles, so none is left out for a window
  return out.sort((a, b) => size(a) - size(b)).slice(0, most);
}

export async function capture({ ctx, sea, scenery, geography }, { width: W, height: H, say = () => {} }) {
  const { renderer: r, scene, camera: c, env } = ctx, gl = r.getContext(), u = { value: 0 }, undo = [], keep = (o, k, v) => { const old = o[k]; undo.push(() => { o[k] = old; }); o[k] = v; };
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('this graphics card cannot draw to half-float pictures');
  c.updateMatrixWorld(); taken++; scenery.plainer?.(c); // millions of triangles of rock at full detail would not fit
  const P = c.projectionMatrix.elements, V = c.matrixWorldInverse.elements;

  // Only what the picture shows, and what stands near enough to it to throw a shadow or a colour.
  let tag = ''; const soups = {}, parts = {}, NEAR = { grass: 0, land: 400, rocks: 100, water: 60 };
  const take = (d) => {
    const near = NEAR[tag] ?? 220; let k = 0;
    for (let o = 0; o < d.length; o += 36) {
      let inside = false, best = Infinity;
      for (let q = o; q < o + 36; q += 12) {
        const x = d[q], y = d[q + 1], z = d[q + 2], vz = -(V[2] * x + V[6] * y + V[10] * z); best = Math.min(best, x * x + y * y + z * z);
        if (vz > -5 && Math.abs(V[0] * x + V[4] * y + V[8] * z) * P[0] < (vz + 3) * 1.12 && Math.abs(V[1] * x + V[5] * y + V[9] * z) * P[5] < (vz + 3) * 1.12) inside = true;
      }
      if (!(inside || best < near * near) || d[o + 1] < -5000) continue;
      const e = Math.abs(d[o] - d[o + 12]) + Math.abs(d[o + 1] - d[o + 13]) + Math.abs(d[o + 2] - d[o + 14]) + Math.abs(d[o] - d[o + 24]) + Math.abs(d[o + 1] - d[o + 25]) + Math.abs(d[o + 2] - d[o + 26]);
      if (!(e > 1e-5 && e < 1e5)) continue; // folded away
      if (k !== o) d.copyWithin(k, o, o + 36);
      k += 36;
    }
    if (k) (parts[tag] ??= []).push(k === d.length ? d : d.slice(0, k));
  };

  // Every look's roughness is under 1. One of three.js's own standard materials adds a whole number: 1, and up to 6 more the more it is metal.
  // Teach every look to give up its colour and its triangles.
  const seen = new Set(), skipped = new Set(), copies = [];
  const teach = (m) => {
    if (seen.has(m)) return; seen.add(m);
    if (m.isShaderMaterial || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) { skipped.add(m); return; }
    const old = m.onBeforeCompile, had = Object.hasOwn(m, 'onBeforeCompile'), key = m.customProgramCacheKey, ownKey = Object.hasOwn(m, 'customProgramCacheKey'), name = key.call(m), turn = taken;
    m.onBeforeCompile = (s, x) => {
      old.call(m, s, x); s.uniforms.uCap = u;
      const own = m.isMeshStandardMaterial, head = own ? `\nuniform vec3 uCapTint;${m.map ? ' uniform sampler2D map;' : ''}` : ''; if (own) s.uniforms.uCapTint = { value: m.color };
      const grass = s.vertexShader.includes('vBlade ='), leaf = s.vertexShader.includes('vLeaf =');
      s.vertexShader = swap(swap(s.vertexShader, '#include <common>', '#include <common>' + VERT + head), '#include <fog_vertex>', `#include <fog_vertex>
        vCapP = transpose(mat3(viewMatrix)) * mvPosition.xyz; vCapN = normalize(transpose(mat3(viewMatrix)) * transformedNormal);
        vCapU = ${leaf ? 'uv' : 'vec2(0.0)'}; vCapC = vec4(${grass ? 'vBlade' : 'vec3(1.0)'}, ${leaf ? 'vLeaf' : '0.0'});
        #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR )
          vCapC.rgb *= vColor.rgb;
        #endif${own ? '\nvCapC.rgb *= uCapTint;' + (m.map ? '\nvCapC.rgb *= textureLod(map, vMapUv, 3.0).rgb;' : '') : ''}`);
      const rough = m.isMeshStandardMaterial ? '(min(roughnessFactor, 0.99) + 1.0 + floor(metalnessFactor * 6.0 + 0.5))' : s.fragmentShader.includes('float shine = 0.0;') ? 'mix(0.85, 0.04, shine)' : '0.85';
      s.fragmentShader = swap(swap(s.fragmentShader, '#include <common>', '#include <common>' + FRAG), '#include <dithering_fragment>', `#include <dithering_fragment>
        if (uCap > 0.5 && uCap < 1.5) gl_FragColor = vec4(diffuseColor.rgb, length(vViewPosition));
        if (uCap > 1.5 && uCap < 2.5) gl_FragColor = vec4(inverseTransformDirection(normal, viewMatrix), ${rough});
        if (uCap > 2.5) gl_FragColor = vec4((totalEmissiveRadiance${s.fragmentShader.includes('vec3 glow = vec3(0.0);') ? ' + glow' : ''}) * exp(-length(vViewPosition) * ${(1.978 * env.uniforms.uFogDensity.value).toFixed(9)}), 1.0);`);
    };
    m.customProgramCacheKey = () => `photo ${turn} ${name}`; // its own each time: for a key it knows, three.js would not call the above, and uCap would stay the last photograph's
    m.needsUpdate = true;
    undo.push(() => { if (had) m.onBeforeCompile = old; else delete m.onBeforeCompile; if (ownKey) m.customProgramCacheKey = key; else delete m.customProgramCacheKey; m.needsUpdate = true; });
  };

  const ear = listen(gl, take), target = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
  const clear = r.getClearColor(new THREE.Color()), clearA = r.getClearAlpha(), w = sea.surface.material;
  undo.push(() => { r.setRenderTarget(null); r.setClearColor(clear, clearA); });
  keep(r, 'autoClear', r.autoClear); keep(r.shadowMap, 'autoUpdate', false); keep(scene, 'background', null);
  let under = null;
  try {
    say('Taking the sky…'); await pause();
    await sea.sky.still(c, target, { pause }); const behind = new Uint16Array(W * H * 4); r.readRenderTargetPixels(target, 0, 0, W, H, behind);
    // What stands beneath the water and behind it, without the water, which reads its depth and its foam off it. The game's own picture of that will not do: where
    // edges are smoothed the water has since been drawn into it, and every sea then looks a hand deep and white.
    under = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
    r.setRenderTarget(under); r.render(scene, c); keep(sea.surface.uniforms.uScene, 'value', under.texture); keep(sea.surface.uniforms.uDepth, 'value', under.depthTexture);

    scene.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) teach(m); });
    keep(w, 'vertexShader', swap(swap(w.vertexShader, 'out vec3 vP;', 'out vec3 vCapP; out vec3 vCapN; out vec4 vCapC; out vec2 vCapU;\nout vec3 vP;'), 'gl_Position =',
      'vCapP = vP - cameraPosition; vCapN = vec3(0.0, 1.0, 0.0); vCapC = vec4(0.02, 0.08, 0.09, 0.0); vCapU = vec2(0.0);\ngl_Position ='));
    // The sea's own colour: the light that comes back out of the water, over the light that falls on it, with its foam. Its mirror is left to the path tracer.
    const FOAM = 'col = mix(col, white, min(k, 1.0) * 0.94);';
    keep(w, 'fragmentShader', swap(swap(swap(swap(w.fragmentShader, 'void main() {', 'uniform float uCap; vec4 capFoam = vec4(0.0);\nvoid main() {'), 'col += refl * F;', 'vec3 own = (body + bed * T * 0.95); col += refl * F;'),
      FOAM, `capFoam = vec4(vec3(0.78, 0.80, 0.80) * (0.80 + 0.25 * mix(fine, pit, close_)) * mix(0.74 + 0.36 * torn, 0.60 + 0.62 * pit, close_), min(k, 1.0) * 0.94);\n    ${FOAM}`), '// Haze: toward',
      `if (uCap > 2.5) { o = vec4(uStreakOn > 0.0 ? streaks(V, slope, uv) * (1.0 - 0.9 * min(foam, 1.0)) * exp(-1.978 * dist * uFogDensity) : vec3(0.0), 1.0); return; }
      if (uCap > 0.5) { vec3 Ein = sun * max(uSunDir.y, 0.0) + uSkyE; vec3 a = mix(own * 3.14159 / Ein, capFoam.rgb, capFoam.a);
        o = uCap < 1.5 ? vec4(a, dist) : vec4(N, mix(clamp(pow(var, 0.25), 0.03, 0.6), 0.9, capFoam.a) + ${SEA}.0); return; }
      // Haze: toward`));
    w.uniforms.uCap = u; w.needsUpdate = true; undo.push(() => { delete w.uniforms.uCap; w.needsUpdate = true; });

    say('Taking the colours…'); await pause();
    const night = env.uniforms.uNight.value > 0.01, points = []; scene.traverseVisible((o) => { if (o.material && (o.name === 'lights' || o.parent?.name === 'lit windows')) points.push(o); }); // lamps and far windows, which are points
    scene.traverse((o) => { if ((o.isMesh && [].concat(o.material).some((m) => skipped.has(m))) || o.isPoints || o.isSprite || o.isLine) keep(o, 'visible', false); });
    const res = sea.surface.uniforms.uRes.value, res0 = res.clone(); undo.push(() => res.copy(res0)); res.set(W, H);
    r.setClearColor(0, 0);
    const shot = [];
    for (const k of [1, 2]) {
      u.value = k; r.autoClear = true; r.setRenderTarget(target); r.render(scene, c); r.autoClear = false; r.render(sea.surface.scene, c);
      const px = new Uint16Array(W * H * 4); r.readRenderTargetPixels(target, 0, 0, W, H, px); shot.push(px);
    }
    // What shines of itself after dark: the lit panes, the lamps, and their streaks on the water.
    let glow = null;
    if (night) {
      const all = env.lights?.marks; // most of them flash, and a photograph is held open long enough to have a flash in it: every one is lit. The next frame sets them again
      if (all) { for (let i = 0; i < all.count; i++) all.attributes.lamp.array[i * 3] = 1; all.attributes.lamp.needsUpdate = true; for (const o of points) if (o.geometry.attributes.lamp) o.geometry.attributes.lamp.needsUpdate = true; }
      sea.streaks.render(r, c, r.domElement.width, r.domElement.height);
      u.value = 3; r.autoClear = true; r.setRenderTarget(target); r.render(scene, c); r.autoClear = false; r.render(sea.surface.scene, c);
      const only = new THREE.Scene(), high = H / r.domElement.height; only.matrixWorldAutoUpdate = false; only.children = points;
      for (const o of points) { const { uTall, uPixel } = o.material.uniforms; if (uTall) keep(uTall, 'value', H); if (uPixel) keep(uPixel, 'value', uPixel.value * high); o.visible = true; }
      r.render(only, c); for (const o of points) o.visible = false;
      glow = new Uint16Array(W * H * 4); r.readRenderTargetPixels(target, 0, 0, W, H, glow);
    }
    u.value = 0; r.autoClear = true;

    // Triangles. A buffer can only be filled by draws without an index, so each shape is laid out in full for the while.
    const loose = new Map(), laid = (geo) => {
      if (!geo.index) return geo; if (loose.has(geo)) return loose.get(geo);
      const ix = geo.index, n = ix.count, out = geo.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry();
      if (geo.isInstancedBufferGeometry) out.instanceCount = geo.instanceCount;
      for (const [k, a] of Object.entries(geo.attributes)) {
        if (a.isInstancedBufferAttribute || a.data?.isInstancedInterleavedBuffer) { out.setAttribute(k, a); continue; }
        const z = a.itemSize, d = new Float32Array(n * z), half = a.isFloat16BufferAttribute ? THREE.DataUtils.fromHalfFloat : (v) => v; for (let i = 0; i < n; i++) { const v = ix.getX(i); for (let q = 0; q < z; q++) d[i * z + q] = half(a.getComponent(v, q)); } // three.js hands half floats over as they are stored
        out.setAttribute(k, new THREE.BufferAttribute(d, z));
      }
      out.groups = geo.groups; out.drawRange = geo.drawRange; loose.set(geo, out); copies.push(out); return out;
    };
    const stage = new THREE.Scene(); stage.fog = scene.fog; stage.matrixWorldAutoUpdate = false;
    const lights = []; scene.traverse((o) => { if (o.isLight) lights.push(o); });
    const draw = async (root, name) => {
      if (!root.visible) return;
      root.traverse((o) => { if (o.isMesh && o.visible) { keep(o, 'geometry', laid(o.geometry)); keep(o, 'frustumCulled', false); } });
      tag = name; stage.children = [root, ...lights]; r.setRenderTarget(target); ear.on = true; r.render(stage, c); ear.on = false;
      for (const g of copies.splice(0)) { g.dispose(); loose.clear(); } await pause();
    };
    say('Taking the shapes…');
    const names = { grass: 'grass', rocks: 'rocks', 'field stones': 'rocks', plants: 'plants', land: 'land' };
    for (const o of [...scene.children]) {
      if (o.isLight) continue;
      if (o === scenery.group || o === geography.group) for (const q of [...o.children]) await draw(q, names[q.name] ?? 'built');
      else await draw(o, 'built');
    }
    for (const o of sea.surface.scene.children) if (o.isMesh) await draw(o, 'water');
    for (const k in parts) {
      let n = 0; for (const p of parts[k]) n += p.length;
      const all = soups[k] = new Float32Array(n); let at = 0; for (const p of parts[k]) { all.set(p, at); at += p.length; }
      delete parts[k];
    }

    if (!soups.land && !soups.water) throw new Error('nothing was found in the view'); // better than a picture of haze

    // The sky's upper half, evenly in height, for its light and for what mirrors it.
    const w1 = 4096, h1 = 1024, sky = new THREE.WebGLRenderTarget(w1, h1, { type: THREE.HalfFloatType, depthBuffer: false }), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: { ...sea.sky.uniforms },
      vertexShader: 'out vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uSkyA; uniform sampler2D uSkyB; uniform float uSkyMix;
        void main() { vec2 uv = vec2(vU.x, sqrt(vU.y) * 0.998 + 0.001); o = mix(textureLod(uSkyA, uv, 0.0), textureLod(uSkyB, uv, 0.0), uSkyMix); }` }));
    quad.frustumCulled = false; stage.children = [quad]; stage.fog = null; r.setRenderTarget(sky); r.render(stage, c);
    const skyPx = new Uint16Array(w1 * h1 * 4); r.readRenderTargetPixels(sky, 0, 0, w1, h1, skyPx);
    quad.geometry.dispose(); quad.material.dispose(); sky.dispose();

    const turn = new THREE.Matrix4().makeRotationFromQuaternion(c.getWorldQuaternion(new THREE.Quaternion())).invert(); // the eye is at nought
    return { W, H, soups, behind, glow, lights: lampsNear(env.lights ?? {}, c.position, env.uniforms.uLit.value), albedo: shot[0], normal: shot[1], sky: skyPx, w: w1, h: h1, clip: new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, turn).toArray(),
      camera: { turn: c.getWorldQuaternion(new THREE.Quaternion()).toArray(), fov: c.fov }, sunDir: env.uniforms.uSunDir.value.toArray(), sunColor: env.uniforms.uSunColor.value.toArray(),
      fog: env.uniforms.uFogDensity.value, fogColor: env.uniforms.uFogColor.value.toArray(), fogGlow: [...air.glow], exposure: r.toneMappingExposure,
      lift: 1 + (Math.max(1, sea.sky.open / r.toneMappingExposure) - 1) * sea.sky.low }; // how much more the land needs than the sky, when the eye has closed to a low sun (Sky.meter)
  } finally {
    ear.on = false; ear.end(); for (const f of undo.reverse()) f(); for (const g of copies) g.dispose();
    target.depthTexture.dispose(); target.dispose(); under?.depthTexture.dispose(); under?.dispose();
  }
}
