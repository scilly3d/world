// Boulders and carns: a stone on every knob of rock the LiDAR found (tools/scenery/rocks.py), drawn with the ground's
// own material so that weed, lichen and colour run on from the land they stand on.
import * as THREE from 'three';

const WIDE = 4, WIDE_FROM = 1600; // farther off than this, past any the survey's own blocks take the place of (scilly/close.js, FAREST), so many blocks by so many are drawn as one
const ONE_FROM = 450; // and than this, the four kinds of one block
const CELL = 256, FAR = 3200; // m: size of the blocks they are drawn in, and where the last of them stop
const rand = (n) => { const s = Math.sin(n * 78.233) * 43758.5453; return s - Math.floor(s); };

// A weathered granite block: a ball pushed out towards a cube, cut by a few joint planes, and knocked about.
function stone(seed, detail) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3();
  const cuts = Array.from({ length: 8 }, (_, i) => new THREE.Vector4(rand(seed + i) - 0.5, (rand(seed + i + 9) - 0.35) * 0.9, rand(seed + i + 18) - 0.5, 0.68 + 0.24 * rand(seed + i + 27)));
  for (const c of cuts) { const l = Math.hypot(c.x, c.y, c.z); c.x /= l; c.y /= l; c.z /= l; }
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const cube = 1 / Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)); v.multiplyScalar(0.45 + 0.55 * Math.min(cube, 1.45));
    for (const c of cuts) { const over = v.x * c.x + v.y * c.y + v.z * c.z - c.w; if (over > 0) { v.x -= c.x * over; v.y -= c.y * over; v.z -= c.z * over; } }
    const k = 1 + 0.07 * Math.sin(v.x * 5 + seed) * Math.sin(v.y * 6 + seed * 2) + 0.05 * Math.sin(v.z * 7 + seed * 3); v.multiplyScalar(k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute('uv'); g.computeVertexNormals(); // faceted: an icosahedron here has no shared corners
  g.computeBoundingBox(); const t = g.boundingBox.max.y; g.translate(0, 1 - t, 0); // its top at 1
  return g;
}

export async function createRocks(file, material) {
  const d = new Int16Array(await (await file('rocks.bin')).arrayBuffer()), cells = new Map(), group = new THREE.Group(), blocks = [];
  for (let i = 0; i < d.length; i += 5) {
    const key = `${Math.floor(d[i] / 2 / CELL) + 40}_${Math.floor(d[i + 1] / 2 / CELL) + 40}${d[i + 4] < 9 ? ' loose' : ''}`; // the squares of scilly/close.js; loose stones are not in the survey
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(i);
  }
  const kinds = [3, 11, 24, 38].map((seed) => [2, 1, 0].map((detail) => stone(seed, detail)));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler();
  for (const [name, all] of cells) for (const [kind, shapes] of kinds.entries()) {
    const list = all.filter((i) => Math.floor(rand(i + 6) * kinds.length) === kind); if (!list.length) continue;
    const levels = shapes.map((s) => new THREE.InstancedMesh(s, material, list.length)), size = [];
    list.forEach((i, k) => {
      const proud = d[i + 3] / 10, r = d[i + 4] / 10, h = Math.min(4.5, Math.max(proud * 1.25, r * 0.55));
      P.set(d[i] / 2, d[i + 2] / 10 + 0.1 - h, d[i + 1] / 2); Q.setFromEuler(E.set((rand(i) - 0.5) * 0.3, rand(i + 1) * 6.28, (rand(i + 2) - 0.5) * 0.3));
      // Loose stones are turned over by winter seas, so they are clean and pale.
      S.set(r * (0.9 + 0.35 * rand(i + 3)), h, r * (0.75 + 0.3 * rand(i + 4))); levels[0].setMatrixAt(k, M.compose(P, Q, S)); levels[0].setColorAt(k, r < 0.85 ? C.setRGB(1.75 + 0.7 * rand(i + 5), 1.5 + 0.7 * rand(i + 5), 1.3 + 0.7 * rand(i + 5)) : C.setRGB(1, 1, 1)); size.push(Math.sqrt(proud * r));
    });
    levels[0].computeBoundingSphere();
    for (const l of levels) { l.instanceMatrix = levels[0].instanceMatrix; l.instanceColor = levels[0].instanceColor; l.boundingSphere = levels[0].boundingSphere; group.add(l); }
    blocks.push({ square: name.split(' ')[0], levels, size, at: levels[0].boundingSphere });
  }
  // Some blocks as one, all four kinds in the same shape, as at this distance each is a few pixels; the biggest first, as in the blocks.
  const join = (parts) => {
    const list = parts.flatMap((b) => b.size.map((size, k) => [size, b.levels[0], k])).sort((a, b) => b[0] - a[0]), all = new THREE.InstancedMesh(kinds[0][2], material, list.length);
    list.forEach(([, from, k], i) => { from.getMatrixAt(k, M); all.setMatrixAt(i, M); from.getColorAt(k, C); all.setColorAt(i, C); });
    all.computeBoundingSphere(); all.visible = false; group.add(all); return { parts, all, size: list.map((l) => l[0]), at: all.boundingSphere };
  };
  const sorted = (list, key) => { const m = new Map(); for (const b of list) { const k = key(b); if (!m.has(k)) m.set(k, []); m.get(k).push(b); } return [...m.values()]; };
  const groups = sorted(blocks, (b) => b.square.split('_').map((v) => Math.floor(v / WIDE)).join()).map((parts) => ({ ...join(parts), squares: sorted(parts, (b) => b.square).map(join) }));
  const big = (size, least) => { let n = size.length; if (least > size[n - 1]) { let lo = 0; while (lo < n) { const m = (lo + n) >> 1; if (size[m] >= least) lo = m + 1; else n = m; } } return n; }; // how many are worth drawing
  let looked = null, turn; // where from, and at which turn of the stones, what to show was last settled
  return {
    group,
    // The loose stones in one of those squares, for scilly/blocks.js to lay in their stead: x and z from its corner and radius, cm.
    loose: (name) => { const [x, z] = name.split('_').map((v) => (v - 40) * CELL), all = cells.get(`${name} loose`); return all ? Float32Array.from(all.flatMap((i) => [(d[i] / 2 - x) * 100, (d[i + 1] / 2 - z) * 100, d[i + 4] * 10])) : null; },
    // They are sorted biggest first, so with distance the small ones are left off the end.
    update(camera, stones) {
      if (looked && stones?.turn === turn && looked.distanceToSquared(camera.position) < 4) return; looked = (looked ?? new THREE.Vector3()).copy(camera.position); turn = stones?.turn;
      const on = [];
      for (const g of groups) {
        const off = Math.max(0, g.at.center.distanceTo(camera.position) - g.at.radius), whole = off > WIDE_FROM; g.all.visible = false;
        if (whole) { for (const q of g.squares) { q.all.visible = false; for (const b of q.parts) for (const l of b.levels) l.visible = false; } const n = off > FAR ? 0 : big(g.size, off / 600); if (n) { g.all.visible = true; g.all.count = n; on.push(g.all); } continue; }
        for (const q of g.squares) {
          const away = Math.max(0, q.at.center.distanceTo(camera.position) - q.at.radius), one = away > ONE_FROM, stood = !!stones?.shows(q.parts[0].square), many = one && !stood && away <= FAR ? big(q.size, away / 600) : 0; q.all.visible = many > 0; if (many) { q.all.count = many; on.push(q.all); }
          for (const b of q.parts) {
            const gap = Math.max(0, b.at.center.distanceTo(camera.position) - b.at.radius), want = one || stood ? -1 : gap < 20 ? 0 : gap < 250 ? 1 : 2, n = want < 0 ? 0 : big(b.size, gap / 600);
            b.levels.forEach((l, i) => { l.visible = i === want && n > 0; if (l.visible) { l.count = n; on.push(l); } });
          }
        }
      }
      group.children = on; // three.js goes through a group's list several times a frame, and nearly all of these are away
    },
  };
}
