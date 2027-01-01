// Gets what is about to be seen ready for the graphics card before it is drawn. Left to itself three.js builds a material's program the first time it is drawn and waits for it, and sends
// its pictures then too: on a fast PC that stopped the picture for 0.1 to 1.6 s whenever something of a new kind came into sight. The browser can build programs beside the page if nobody asks
// for them too soon, so here they are begun early, one thing at a time between frames, and whoever shows the thing waits until they are done:
//   const s = await load(url); await ctx.ahead.ready(s); show(s);
// What is missed still works, as it always did, with the wait.
import * as THREE from 'three';

const BETWEEN = 12, PATIENCE = 15000; // ms: between two things, and how long to wait for the programs at most once all are begun

const pictures = (m) => Object.values(m).filter((t) => t?.isTexture && !t.isRenderTargetTexture && !t.isFramebufferTexture && t.version > 0 && t.image);
// Things drawn with one material may still need programs of their own, by what they are and what their shapes hold.
export const needOf = (o, m) => [m.uuid, m.version, o.isInstancedMesh && (o.instanceColor ? 2 : 1), !!o.morphTexture, !!o.isSkinnedMesh, !!o.isBatchedMesh, o.type, Object.keys(o.geometry?.attributes ?? {}).filter((k) => /^(color|uv\d?|tangent|normal)$/.test(k)).map((k) => k + o.geometry.attributes[k].itemSize), Object.keys(o.geometry?.morphAttributes ?? {})].join();

export class Ahead {
  constructor({ renderer, scene, camera }) {
    Object.assign(this, { renderer, scene, camera, on: false, samples: [] }); this.done = new Set(); this.soon = []; this.later = []; this.waiting = []; this.timer = 0;
    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }); // the world is drawn into a picture, and the programs for that are not those for the screen
  }

  // From the first frame on. Before that nobody sees a wait, and the sky and the lights that the programs go by are not there yet. Tools never call it: they draw when they like, and have the time.
  // What already stands in the world but has not been looked at is got ready too, after all else. Its pictures are left: most will never be seen.
  begin() {
    this.on = true; const group = new THREE.Group(); group.children = this.samples; this.samples = [];
    for (const o of [group, this.scene]) this.ready(o, { now: false, maps: false });
  }

  // For a group that lists only what shows, or makes its meshes as it goes: one of each sort it may show. They are never drawn.
  also(...meshes) { this.samples.push(...meshes); }

  // Resolves when all in `object`, shown or not, can be drawn without a wait; null when there is nothing to wait for. It never fails.
  ready(object, { now = true, maps = true } = {}) {
    if (!this.on) return null;
    const jobs = [], own = new Set(), sent = new Set();
    object.traverse((o) => {
      if (!o.material || !o.geometry && !o.isSprite) return;
      for (const m of [o.material].flat()) {
        own.add(m); const need = needOf(o, m); if (!this.done.has(need)) { this.done.add(need); jobs.push({ o, m }); }
        if (maps) for (const t of pictures(m)) if (!sent.has(t)) { sent.add(t); if (this.renderer.properties.get(t).__version !== t.version) jobs.push({ t }); }
      }
    });
    return new Promise((end) => { const one = { left: jobs.length, own, end, until: 0 }; for (const j of jobs) { j.of = one; (now ? this.soon : this.later).push(j); } this.waiting.push(one); this.wake(); });
  }

  wake() { this.timer ||= setTimeout(() => { this.timer = 0; this.step(); if (this.waiting.length || this.soon.length || this.later.length) this.wake(); }, BETWEEN); }

  step() {
    const job = this.soon.shift() ?? this.later.shift();
    if (job) {
      try { if (job.t) this.renderer.initTexture(job.t); else this.build(job.o); } catch (e) { console.warn('not ready ahead of time', e); } // it is done when it is drawn
      job.of.left--;
    }
    const at = performance.now();
    this.waiting = this.waiting.filter((w) => { if (w.left) return true; w.until ||= at + PATIENCE; if (at < w.until && ![...w.own].every((m) => this.built(m))) return true; w.end(); return false; });
  }

  // The thing alone, without what hangs on it
  build(o) {
    const { renderer } = this, was = renderer.getRenderTarget(); renderer.setRenderTarget(this.target);
    try { renderer.compile({ traverse: (f) => f(o), traverseVisible() {} }, this.camera, this.scene); } finally { renderer.setRenderTarget(was); }
  }

  built(m) { const p = this.renderer.properties.get(m).programs; return !p || [...p.values()].every((q) => q.isReady()); }
}
