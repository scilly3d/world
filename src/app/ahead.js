// Gets what is about to be seen ready for the graphics card before it is drawn. Left to itself three.js builds a material's program the first time it is drawn and waits for it, and sends
// its pictures then too: on a fast PC that stopped the picture for 0.1 to 1.6 s whenever something of a new kind came into sight. The browser can build programs beside the page if nobody asks
// for them too soon, so here they are begun early, one thing at a time between frames, and whoever shows the thing waits until they are done:
//   const s = await load(url); await ctx.ahead.ready(s); show(s);
// Built is not all: on Windows the browser and the driver finish a program only when something is first drawn with it, 50 to 300 ms each on a fast PC, and for a shape with whole numbers in
// it that are not squeezed to 0 to 1 a good part of it again. They remember, so it is worst on the first visit after a change. So each is also drawn once here: a triangle of no size with the
// same sorts of numbers, in the picture and in a shadow map, out of sight. Most of that is done behind the loading card (prepare), the rest before the thing is shown.
// What is missed still works, as it always did, with the wait.
import * as THREE from 'three';

const BETWEEN = 12, PATIENCE = 15000; // ms: between two things, and how long to wait for the programs at most once all are begun
const SETTLE = 300; // ms from a program being built to drawing with it: the driver goes on with it beside the page, and to draw sooner is to wait for that
const QUICK = 60; // ms: one built sooner than this was remembered from another visit, and there is nothing to let settle
const WAIT = 20000; // ms: as long as the loading card stays up for all this at most

const pictures = (m) => Object.values(m).filter((t) => t?.isTexture && !t.isRenderTargetTexture && !t.isFramebufferTexture && t.version > 0 && t.image);
const arrayOf = (a) => a.isInterleavedBufferAttribute ? a.data.array : a.array, perThing = (a) => !!(a.isInstancedBufferAttribute || a.data?.isInstancedInterleavedBuffer);
// The sorts of numbers a shape is made of
const sortOf = (g) => g?.attributes ? [!!g.isInstancedBufferGeometry, Object.keys(g.attributes).sort().map((k) => { const a = g.attributes[k]; return [k, arrayOf(a).constructor.name, !!a.isFloat16BufferAttribute, a.itemSize, !!a.normalized, a.gpuType, perThing(a)]; }), Object.keys(g.morphAttributes).map((k) => k + g.morphAttributes[k].length), g.morphTargetsRelative].join() : '';
// Things drawn with one material may still need programs of their own, by what they are and what their shapes hold.
const kindOf = (o) => [o.type, o.isInstancedMesh && (o.instanceColor ? 2 : 1), !!o.morphTexture, !!o.isSkinnedMesh, !!o.castShadow, sortOf(o.geometry)].join();
export const needOf = (o, m) => [m.uuid, m.version, kindOf(o)].join();

// A shape of three corners, all in one place, with the same sorts of numbers.
export function tiny(g) {
  const t = g.isInstancedBufferGeometry ? Object.assign(new THREE.InstancedBufferGeometry(), { instanceCount: 1 }) : new THREE.BufferGeometry();
  const like = (a) => {
    const own = perThing(a), to = new (own ? THREE.InstancedBufferAttribute : THREE.BufferAttribute)(new (arrayOf(a).constructor)(a.itemSize * (own ? 1 : 3)), a.itemSize, a.normalized);
    if (a.gpuType !== undefined) to.gpuType = a.gpuType; if (a.isFloat16BufferAttribute) to.isFloat16BufferAttribute = true; return to;
  };
  for (const [k, a] of Object.entries(g.attributes)) t.setAttribute(k, like(a));
  for (const [k, l] of Object.entries(g.morphAttributes)) t.morphAttributes[k] = l.map(like);
  t.morphTargetsRelative = g.morphTargetsRelative; t.boundingSphere = new THREE.Sphere(); t.boundingBox = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3()); return t;
}
const nothing = () => {}, soon = (ms) => new Promise((r) => setTimeout(r, ms));

export class Ahead {
  constructor({ renderer, scene, camera, env }) {
    Object.assign(this, { renderer, scene, camera, env, on: false, samples: [] }); this.done = new Set(); this.soon = []; this.later = []; this.waiting = []; this.brewing = []; this.shapes = new Map(); this.drew = new Set(); this.timer = 0;
    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }); // the world is drawn into a picture, and the programs for that are not those for the screen
  }

  // From the first frame on. Before that nobody sees a wait. Tools never call it: they draw when they like, and have the time.
  // What already stands in the world but has not been looked at is got ready too, after all else. Its pictures are left: most will never be seen.
  begin() {
    this.on = true; const group = new THREE.Group(); group.children = this.samples; this.samples = [];
    for (const o of [group, this.scene]) this.ready(o, { now: false, maps: false });
  }

  // Behind the loading card, before the first frame: all that begin() would do, begun at once, as browsers build several programs side by side and the first frame alone would ask for them one
  // after another. What is not done in `most` ms goes on afterwards. told(share): how far it is, 0 to 1.
  async prepare({ told = nothing, most = WAIT } = {}) {
    const until = performance.now() + most, over = () => performance.now() > until; this.begin(); clearTimeout(this.timer); this.timer = -1; // wake() leaves it alone meanwhile
    try {
      const all = this.later.length || 1; let pause = performance.now();
      while (this.later.length && !over()) { this.step(false); if (performance.now() - pause > 30) { told(0.3 * (1 - this.later.length / all)); await soon(0); pause = performance.now(); } }
      const many = this.brewing.length || 1;
      while (this.brewing.length && !over()) {
        const at = performance.now(); let n = 0; while (n < 4 && this.taste(at)) n++;
        if (n) await this.drawn(until); else await soon(20);
        told(0.3 + 0.7 * (1 - this.brewing.length / many));
      }
    } finally { this.timer = 0; this.wake(); }
  }

  // When the graphics card has done all it has been asked so far
  async drawn(until) {
    const gl = this.renderer.getContext(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    while (performance.now() < until && gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED) await soon(4);
    gl.deleteSync(f);
  }

  // For a group that lists only what shows, or makes its meshes as it goes: one of each sort it may show. They are never drawn.
  also(...meshes) { this.samples.push(...meshes); }

  // Resolves when all in `object`, shown or not, can be drawn without a wait; null when there is nothing to wait for. It never fails.
  ready(object, { now = true, maps = true } = {}) {
    if (!this.on) return null;
    const jobs = [], sent = new Set();
    object.traverse((o) => {
      if (!o.material || !o.geometry && !o.isSprite) return;
      for (const m of [o.material].flat()) {
        const need = needOf(o, m); if (!this.done.has(need)) { this.done.add(need); jobs.push({ o, m }); }
        if (maps) for (const t of pictures(m)) if (!sent.has(t)) { sent.add(t); if (this.renderer.properties.get(t).__version !== t.version) jobs.push({ t }); }
      }
    });
    return new Promise((end) => { const one = { left: jobs.length, end }; for (const j of jobs) { j.of = one; (now ? this.soon : this.later).push(j); } this.waiting.push(one); this.wake(); });
  }

  wake() { this.timer ||= setTimeout(() => { this.timer = 0; this.step(); if (this.waiting.length || this.soon.length || this.later.length || this.brewing.length) this.wake(); }, BETWEEN); }

  // One thing: a program begun, a picture sent, or a drawing made with what has been built
  step(draw = true) {
    const at = performance.now(), job = !(draw && this.taste(at)) && (this.soon.shift() ?? this.later.shift());
    if (job) {
      try { if (job.t) this.renderer.initTexture(job.t); else { this.build(job); job.begun = performance.now(); job.until = at + PATIENCE; this.brewing.push(job); } } catch (e) { console.warn('not ready ahead of time', e); job.of.left--; } // it is done when it is drawn
      if (job.t) job.of.left--;
    }
    this.waiting = this.waiting.filter((w) => { if (w.left > 0) return true; w.end(); return false; });
  }

  // Draws with the first program that has been built for long enough. False when there is none yet.
  taste(at) {
    for (const j of this.brewing) if (!j.ripe && (at > j.until || (this.built(j.m) && (!j.o.castShadow || !j.o.customDepthMaterial || this.built(j.o.customDepthMaterial))))) j.ripe = at + (at - j.begun < QUICK ? 0 : SETTLE);
    const i = this.brewing.findIndex((j) => at >= j.ripe); if (i < 0) return false;
    const [job] = this.brewing.splice(i, 1), { o, m } = job, of = (q) => [...this.renderer.properties.get(q).programs?.values() ?? []].map((p) => p.id); job.of.left--;
    // Many materials share their programs, and a program wants only one drawing for each sort of shape.
    const key = [of(m), m.side, m.transparent, kindOf(o), o.castShadow && (o.customDepthMaterial ? of(o.customDepthMaterial) : [m.side, m.shadowSide, m.alphaTest > 0 && !!m.map, !!m.alphaMap, !!m.displacementMap, m.clipShadows])].flat(3).join();
    if (this.drew.has(key)) return true; this.drew.add(key);
    try { this.draw(job); } catch (e) { console.warn('not ready ahead of time', e); } return true;
  }

  // The thing alone, without what hangs on it
  build({ o, m }) {
    const { renderer } = this, was = renderer.getRenderTarget(), all = [this.double(o, m)]; if (o.castShadow && o.customDepthMaterial) all.push(this.double(o, o.customDepthMaterial)); renderer.setRenderTarget(this.target);
    try { renderer.compile({ traverse: (f) => all.forEach(f), traverseVisible() {} }, this.camera, this.scene); } finally { renderer.setRenderTarget(was); }
  }

  built(m) { const p = this.renderer.properties.get(m).programs; return !p || [...p.values()].every((q) => q.isReady()); }

  // What passes for the thing where three.js looks at it, of no size and with one material.
  double(o, m) {
    const d = Object.create(o), one = (v) => ({ value: v, writable: true }); let shape = o.geometry;
    if (shape && !o.isSprite && !o.isBatchedMesh) { const k = sortOf(shape); if (!this.shapes.has(k)) this.shapes.set(k, tiny(shape)); shape = this.shapes.get(k); }
    Object.defineProperties(d, { children: one([]), visible: one(true), frustumCulled: one(false), layers: one(new THREE.Layers()), material: one(m), geometry: one(shape), onBeforeRender: one(nothing), onAfterRender: one(nothing), onBeforeShadow: one(nothing), onAfterShadow: one(nothing) });
    if (o.isInstancedMesh) { d.count = 1; d.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(16), 16); if (o.instanceColor) d.instanceColor = new THREE.InstancedBufferAttribute(new (o.instanceColor.array.constructor)(o.instanceColor.itemSize), o.instanceColor.itemSize, o.instanceColor.normalized); }
    return d;
  }

  // By the world's own lights, as the programs go by how many there are.
  draw({ o, m }) {
    if (o.isBatchedMesh) return;
    const { renderer, scene, camera } = this, d = this.double(o, m), all = scene.children, was = renderer.getRenderTarget(), { shadowMap } = renderer, auto = shadowMap.autoUpdate, want = shadowMap.needsUpdate, layers = camera.layers.mask, moves = scene.matrixWorldAutoUpdate;
    scene.children = [...all.filter((c) => c.isLight), d]; shadowMap.autoUpdate = shadowMap.needsUpdate = false; camera.layers.mask = 1; scene.matrixWorldAutoUpdate = false; renderer.setRenderTarget(this.target);
    try { renderer.render(scene, camera); } finally { scene.children = all; shadowMap.autoUpdate = auto; shadowMap.needsUpdate = want; camera.layers.mask = layers; scene.matrixWorldAutoUpdate = moves; renderer.setRenderTarget(was); }
    if (o.castShadow && o.isMesh) this.env?.shade?.taste(renderer, d);
  }
}
