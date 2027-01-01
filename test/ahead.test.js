import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Ahead, needOf, tiny } from '../src/app/ahead.js';

// A renderer that builds a program a moment after it is asked to.
function pretend() {
  const kept = new Map(), did = [], drawn = [], scene = new THREE.Scene(), gl = { fenceSync: () => 1, flush() {}, clientWaitSync: () => 0, deleteSync() {} };
  const get = (k) => { if (!kept.has(k)) kept.set(k, {}); return kept.get(k); };
  const renderer = { properties: { get }, getRenderTarget: () => null, setRenderTarget() {}, getContext: () => gl, shadowMap: { autoUpdate: true, needsUpdate: false }, render(s) { drawn.push(...s.children.filter((o) => !o.isLight)); }, initTexture(t) { did.push(t); get(t).__version = t.version; },
    compile(scene) { scene.traverse((o) => { did.push(o.material); const p = { done: false, id: o.material.id, isReady() { return this.done; } }; get(o.material).programs = new Map([[1, p]]); setTimeout(() => { p.done = true; }, 40); }); } };
  return { ahead: new Ahead({ renderer, scene, camera: new THREE.Camera() }), did, drawn, get };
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

test('behind the loading card all is built and drawn with once, a triangle of no size, and the world is left as it was', async () => {
  const { ahead, drawn } = pretend(), { scene } = ahead, sun = new THREE.DirectionalLight(), a = thing(), b = new THREE.InstancedMesh(box, a.material, 500), child = thing(), told = []; a.visible = false; a.add(child); scene.add(sun, a, b); const were = scene.children;
  await ahead.prepare({ told: (d) => told.push(d) });
  assert.equal(drawn.length, 3); assert.equal(ahead.brewing.length, 0); assert.equal(scene.children, were); assert.equal(told.at(-1), 1); assert.equal(ahead.renderer.shadowMap.autoUpdate, true);
  const d = drawn.find((o) => o.isInstancedMesh); assert.equal(d.count, 1); assert.equal(b.count, 500); assert.equal(b.instanceMatrix.count, 500); assert.ok(d.visible); assert.equal(d.geometry.attributes.position.count, 3); assert.equal(a.children.length, 1);
});

test('what cannot be done while the card is up goes on after it', async () => {
  const { ahead, drawn } = pretend(); ahead.scene.add(thing(), thing()); await ahead.prepare({ most: 20 }); assert.equal(drawn.length, 0); while (ahead.waiting.length) await new Promise((r) => setTimeout(r, 20)); assert.equal(drawn.length, 2);
});

test('the triangle has the same sorts of numbers as the shape, as a program is finished for those', () => {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Int16Array(40), 4)); g.setAttribute('face', new THREE.Float16BufferAttribute(new Uint16Array(20), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(40), 4, true)); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Int16Array(400), 4));
  g.setAttribute('both', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Float32Array(60), 6), 3, 2));
  const { position, face, color, at, both } = tiny(g).attributes; assert.ok(position.array instanceof Int16Array && position.count === 3 && !position.normalized); assert.ok(face.isFloat16BufferAttribute); assert.ok(color.normalized); assert.ok(at.isInstancedBufferAttribute && at.count === 1); assert.equal(both.itemSize, 3);
});
