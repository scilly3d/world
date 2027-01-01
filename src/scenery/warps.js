// The ropes that hold a boat against a quay: from a cleat on her to a ring or bollard ashore, slack between, drawn again as she rises and falls with the tide.
import * as THREE from 'three';

const LONG = 12, ROUND = 6, EASE = 0.03; // pieces, sides; how much longer than the straight line at its longest
const RING = new THREE.TorusGeometry(0.085, 0.014, 8, 20).rotateX(1.35), IRON = new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: 0.8, metalness: 0.3 }); // where it is made fast ashore
// The middle of a rope between a and b, `long` metres of it, at u from 0 to 1: a parabola as deep as its slack lets it hang.
export const hang = (a, b, long, u, out = new THREE.Vector3()) => { const d = a.distanceTo(b), sag = Math.sqrt(Math.max(0, (3 / 8) * d * (long - d))); out.lerpVectors(a, b, u); out.y -= 4 * sag * u * (1 - u); return out; };

export class Warps {
  // ropes: [[x, y, z] on her, to port, up and forward of her middle; [x, y, z] ashore], tide: the lowest and highest she floats at, m: she takes the ground before low water
  constructor(ropes, home, material, tide = [-1.2, 2.9]) {
    this.group = new THREE.Group(); this.a = new THREE.Vector3(); this.p = new THREE.Vector3(); this.way = new THREE.Vector3(); this.side = new THREE.Vector3(); this.up = new THREE.Vector3();
    const s = Math.sin(home.heading), c = Math.cos(home.heading), idx = []; for (let i = 0; i < LONG; i++) for (let k = 0; k < ROUND; k++) { const a = i * (ROUND + 1) + k, b = a + ROUND + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    this.ropes = ropes.map(([on, to]) => {
      const g = new THREE.BufferGeometry(), n = (LONG + 1) * (ROUND + 1) * 3; for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
      const mesh = new THREE.Mesh(g, material); mesh.frustumCulled = false; mesh.castShadow = true; const b = new THREE.Vector3(...to), ring = new THREE.Mesh(RING, IRON); ring.position.copy(b); ring.castShadow = true; this.group.add(mesh, ring); const at = (y) => this.a.set(home.x + on[0] * c + on[2] * s, y + on[1], home.z - on[0] * s + on[2] * c).distanceTo(b);
      return { on: new THREE.Vector3(...on), to: b, was: new THREE.Vector3(1e9, 0, 0), long: Math.max(...tide.map(at)) * (1 + EASE), g };
    });
  }
  lay(matrix, r = 0.014) {
    for (const o of this.ropes) {
      const a = this.a.copy(o.on).applyMatrix4(matrix); if (a.distanceToSquared(o.was) < 1e-5) continue; o.was.copy(a);
      const at = o.g.attributes.position, nm = o.g.attributes.normal, { way, side, up, p } = this; let v = 0;
      for (let i = 0; i <= LONG; i++) {
        const u = i / LONG; hang(a, o.to, o.long, Math.min(1, u + 0.02), way).sub(hang(a, o.to, o.long, Math.max(0, u - 0.02), p)).normalize(); hang(a, o.to, o.long, u, p); side.set(-way.z, 0, way.x).normalize(); up.crossVectors(side, way);
        for (let k = 0; k <= ROUND; k++, v++) { const t = (k / ROUND) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), x = side.x * c + up.x * s, y = side.y * c + up.y * s, z = side.z * c + up.z * s; nm.setXYZ(v, x, y, z); at.setXYZ(v, p.x + x * r, p.y + y * r, p.z + z * r); }
      }
      at.needsUpdate = nm.needsUpdate = true;
    }
  }
}
