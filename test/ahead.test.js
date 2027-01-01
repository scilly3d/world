import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Ahead, needOf } from '../src/app/ahead.js';

// A renderer that builds a program a moment after it is asked to.
function pretend() {
  const kept = new Map(), did = [], get = (k) => { if (!kept.has(k)) kept.set(k, {}); return kept.get(k); };
  const renderer = { properties: { get }, getRenderTarget: () => null, setRenderTarget() {}, initTexture(t) { did.push(t); get(t).__version = t.version; },
    compile(scene) { scene.traverse((o) => { did.push(o.material); const p = { done: false, isReady() { return this.done; } }; get(o.material).programs = new Map([[1, p]]); setTimeout(() => { p.done = true; }, 40); }); } };
  return { ahead: new Ahead({ renderer, scene: new THREE.Scene(), camera: new THREE.Camera() }), did, get };
}
const box = new THREE.BoxGeometry(), thing = (m = new THREE.MeshStandardMaterial()) => new THREE.Mesh(box, m);

test('before the first frame nothing is waited for', () => { assert.equal(pretend().ahead.ready(thing()), null); });

test('a hidden thing is ready once its programs are built and its pictures sent', async () => {
  const { ahead, did, get } = pretend(), map = new THREE.DataTexture(new Uint8Array(4), 1, 1); map.needsUpdate = true; ahead.begin();
  const o = new THREE.Group(), a = thing(new THREE.MeshStandardMaterial({ map })); o.add(a, thing(a.material)); o.visible = false;
  await ahead.ready(o);
  assert.deepEqual(did.filter((m) => m === a.material).length, 1, 'two things of one sort want one program'); assert.ok(did.includes(map)); assert.ok(get(a.material).programs.get(1).done);
});

test('what is about to be seen goes before what merely stands there, and all of that is done in the end', async () => {
  const { ahead, did } = pretend(), old = [1, 2, 3, 4].map(() => thing()), sample = thing(), late = thing(); ahead.scene.add(...old); ahead.also(sample); ahead.begin(); await ahead.ready(late);
  assert.ok(did.indexOf(late.material) <= 1); while (ahead.waiting.length) await new Promise((r) => setTimeout(r, 20));
  for (const o of [...old, sample]) assert.ok(did.includes(o.material)); assert.equal(ahead.timer, 0);
});

test('a fault leaves it to be built when it is drawn', async () => {
  const { ahead } = pretend(); ahead.begin(); const warn = console.warn; console.warn = () => {}; ahead.renderer.compile = () => { throw new Error('no'); };
  try { await ahead.ready(thing()); } finally { console.warn = warn; }
});

test('the same material wants a program more where it is drawn many times over', () => {
  const m = new THREE.MeshStandardMaterial(), many = new THREE.InstancedMesh(box, m, 2), a = needOf(thing(m), m), b = needOf(many, m); assert.notEqual(a, b);
  many.setColorAt(0, new THREE.Color()); assert.notEqual(b, needOf(many, m));
});
