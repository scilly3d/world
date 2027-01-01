// The field walls' stones (src/scenery/fieldwalls.js). There are three million of them, each a little different, so they are not written out one by one: some hundreds of stones are
// made in full, and every stone in a wall is the one most like it, turned and stretched to its own size. What a stone's skin looks like is fieldstones.js's COLOUR, drawn here as a picture.
import sharp from 'sharp';
import { box, hash1, noise3, stoneMesh } from '../../src/scenery/stoneshape.js';

const ROUNDS = [[0.6, 0.45], [0.82, 0.74], [Infinity, 0.9]], LONGS = [[1.35, 1.15], [1.9, 1.55], [Infinity, 2.2]], DEEPS = [[0.85, 0.65], [1.5, 1.15], [Infinity, 1.9]]; // up to where, and the one made: how worn, and how long and how deep for its height
const EACH = 12, HIGH = 0.15, FINE = [5, 4]; // stones of every sort; half the height of those made, m; as in stoneMesh
export const SHAPES = ROUNDS.length * LONGS.length * DEEPS.length * EACH, SKINS = 32;
export const MADE_OF = { name: 'lichened granite.dry laid', surface: 'lichened granite', picture: 'lichened granite', rough: 1 };
const PICTURE = 'lichened-granite', TILE = 256, EDGE = 8, ACROSS = 16, W = TILE * ACROSS, H = TILE * ((SKINS * 6) / ACROSS); // pixels; EDGE: how much of its neighbour's ground each side of a stone has round it, so that no seam shows
export const SKIN = ['colour.jpg', 'orm.png', 'normal.png'].map((f) => `${PICTURE}.${f}`);

const sort = (list, v) => list.findIndex(([to]) => v < to);
export const shapeOf = (s) => ((sort(ROUNDS, s.round) * LONGS.length + sort(LONGS, s.a / s.h)) * DEEPS.length + sort(DEEPS, s.b / s.h)) * EACH + (s.id % EACH);
export function shape(n) { const sortOf = Math.floor(n / EACH), deep = sortOf % DEEPS.length, long = Math.floor(sortOf / DEEPS.length) % LONGS.length, round = Math.floor(sortOf / DEEPS.length / LONGS.length); return { x: 0, y: 0, z: 0, a: HIGH * LONGS[long][1], b: HIGH * DEEPS[deep][1], h: HIGH, turn: 0, along: 0, across: 0, round: ROUNDS[round][1], id: (n * 37) % 256 }; }

const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// Where the shape shapeOf(s) goes to be stone s, by columns: it leans and turns as in stoneMesh.
export function matrixOf(s) {
  const m = shape(shapeOf(s)), u = unit([1, s.along, 0]), up = unit(cross([0, s.across, 1], u)), v = cross(u, up), c = Math.cos(s.turn), n = Math.sin(s.turn), turned = ([x, y, z], k) => [(c * x - n * z) * k, y * k, (n * x + c * z) * k, 0];
  return [...turned(u, s.a / m.a), ...turned(up, s.h / m.h), ...turned(v, s.b / m.b), s.x, s.y, s.z, 1];
}

// The stones made, from one to before another, one mesh each, with places on the picture.
export function shapes(first = 0, last = SHAPES) {
  const { points, index } = box(...FINE), per = index.length / 6, out = []; // index goes side by side of the box, as `corner` below has them
  for (let n = first; n < last; n++) {
    const m = stoneMesh(shape(n), FINE), position = [], normal = [], uv = [], tangent = [], own = [];
    for (let side = 0; side < 6; side++) {
      const from = position.length / 3, at = new Map(), a = side >> 1, T = [], tile = (n % SKINS) * 6 + side;
      for (let i = side * per; i < (side + 1) * per; i++) { let k = at.get(index[i]); if (k === undefined) { at.set(index[i], k = position.length / 3); const o = index[i], q = points[o]; for (const d of [0, 1, 2]) { position.push(m.position[o * 3 + d]); normal.push(m.normal[o * 3 + d]); } uv.push(...[q[(a + 1) % 3], q[(a + 2) % 3]].map((v, j) => ((j ? Math.floor(tile / ACROSS) : tile % ACROSS) * TILE + TILE / 2 + v * (TILE / 2 - EDGE)) / (j ? H : W))); T.push([0, 0, 0], [0, 0, 0]); } own.push(k); }
      const P = (i) => position.slice(i * 3, i * 3 + 3), less = (p, q) => p.map((v, i) => v - q[i]); // which way the picture runs at each point: from the triangles round it
      for (let i = side * per; i < (side + 1) * per; i += 3) { const [x, y, z] = own.slice(i, i + 3), e = less(P(y), P(x)), f = less(P(z), P(x)), [a1, b1, a2, b2] = [uv[y * 2] - uv[x * 2], uv[y * 2 + 1] - uv[x * 2 + 1], uv[z * 2] - uv[x * 2], uv[z * 2 + 1] - uv[x * 2 + 1]], d = a1 * b2 - a2 * b1; for (const k of [x, y, z]) for (const j of [0, 1, 2]) { T[(k - from) * 2][j] += (e[j] * b2 - f[j] * b1) / d; T[(k - from) * 2 + 1][j] += (f[j] * a1 - e[j] * a2) / d; } }
      for (let k = from; k < position.length / 3; k++) { const N = normal.slice(k * 3, k * 3 + 3), [t, b] = T.slice((k - from) * 2, (k - from) * 2 + 2), l = dot(t, N), g = unit(t.map((v, i) => v - N[i] * l)); tangent.push(...g, dot(cross(N, g), b) > 0 ? -1 : 1); }
    }
    out.push({ name: `stone_${String(n).padStart(3, '0')}`, position: new Float32Array(position), normal: new Float32Array(normal), tangent: new Float32Array(tangent), uv: new Float32Array(uv), index: new Uint32Array(own) });
  }
  return out;
}

const smooth = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, each = (a, b, t) => a.map((v, i) => v + ((b[i] ?? b) - v) * t);
// Crystals lie aslant and bent, as a picture this close shows the squares that the shader's would fall in.
// COLOUR in fieldstones.js, but for what the light itself does here: the dark between the stones. own: a place on the stone, m; up: how much it looks to the sky.
function skin(own, up, id) {
  const at = (k, o = 0) => noise3([own[0] * k + o, own[1] * k + o, own[2] * k + o]), [one, two, three] = [hash1(id), hash1(id + 9), hash1(id + 21)], mid = hash1(id + 33), wide = at(3.1), fine = at(8.3, 5), small = at(23, 9), [a, b, d] = [0, 7, 15].map((o, k) => own[k] + 0.007 * at(95, o)), slant = [0.8 * a + 0.6 * b, 0.48 * a - 0.64 * b + 0.6 * d, 0.36 * a - 0.48 * b - 0.8 * d], bits = noise3([slant[0] * 150, slant[1] * 185, slant[2] * 165]), dots = noise3(slant.map((v) => v * 330 + 3)), coarse = 0.6 * bits + 0.4 * at(62, 3) - 0.5;
  let c = each([0.150, 0.142, 0.124], [0.200, 0.192, 0.172], one).map((v) => v * (0.76 + 0.44 * two)); if (three > 0.78) c = [c[0] * 1.112, c[1] * 0.979, c[2] * 0.846];
  const k = (0.52 + 0.80 * smooth(0.40, 0.85, bits) + 0.62 * dots) * (1 + 0.5 * coarse); c = c.map((v) => v * k);
  const crust = smooth(0.50, 0.62, 0.28 * coarse + wide * 0.34 + fine * 0.30 + small * 0.16 + mid * 0.12 + 0.13 * three + 0.06 * up), pale = 0.60 + 0.5 * dots + 0.6 * smooth(0.5, 0.8, bits); c = each(c, each([0.205, 0.225, 0.160], [0.30, 0.315, 0.245], small).map((v) => v * pale), crust * 0.72);
  c = each(c, [0.37, 0.375, 0.325], smooth(0.64, 0.74, small * 0.7 + fine * 0.3 + 0.3 * coarse) * 0.5); c = each(c, [0.245, 0.215, 0.065], smooth(0.70, 0.78, 0.3 * coarse + at(6.1, 31) * 0.7 + small * 0.25 + 0.08 * up) * 0.5);
  const moss = smooth(0.56, 0.68, 0.3 * coarse + fine * 0.5 + mid * 0.28 + 0.16 * up); c = each(c, [0.072, 0.086, 0.028].map((v) => v * (0.6 + 0.9 * small)), moss * 0.6);
  return { colour: c, high: 0.0035 * at(61, 17) + 0.0012 * bits + 0.0015 * crust + 0.002 * moss, rough: mix(0.88, 0.97, Math.max(crust, moss)) };
}

// The skins, six sides each, side by side. part, of: which share of them, as they are drawn by several at once.
export function drawSkins(part = 0, of = 1) {
  const out = [], size = [HIGH * 1.55 * 0.85, HIGH * 0.85, HIGH * 1.15 * 0.85], byte = (v) => Math.round(255 * Math.min(1, Math.max(0, v))), light = (v) => byte(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), R = TILE / 2 - EDGE;
  for (let tile = part; tile < SKINS * 6; tile += of) {
    const id = Math.floor(tile / 6), side = tile % 6, a = side >> 1, colour = Buffer.alloc(TILE * TILE * 3), orm = Buffer.alloc(TILE * TILE * 3), normal = Buffer.alloc(TILE * TILE * 3), high = new Float32Array(TILE * TILE), [su, sv] = [size[(a + 1) % 3], size[(a + 2) % 3]].map((s) => (s * 2) / R);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const q = [0, 0, 0], i = y * TILE + x; q[a] = side & 1 ? 1 : -1; q[(a + 1) % 3] = (x + 0.5 - TILE / 2) / R; q[(a + 2) % 3] = (y + 0.5 - TILE / 2) / R; for (const o of [1, 2]) { const k = (a + o) % 3, over = Math.abs(q[k]) - 1; if (over > 0) { q[k] = Math.sign(q[k]); q[a] -= Math.sign(q[a]) * over; } } // over the edge, and down the next side
      const s = skin(q.map((v, k) => v * size[k] + id * [1.37, 2.11, 0.73][k]), q[1] / Math.hypot(...q), id); high[i] = s.high; s.colour.forEach((v, k) => { colour[i * 3 + k] = light(v); }); orm[i * 3] = 255; orm[i * 3 + 1] = byte(s.rough);
    }
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const h = (i, j) => high[Math.min(TILE - 1, Math.max(0, j)) * TILE + Math.min(TILE - 1, Math.max(0, i))], n = unit([-(h(x + 1, y) - h(x - 1, y)) / su, (h(x, y + 1) - h(x, y - 1)) / sv, 1]); n.forEach((v, k) => { normal[(y * TILE + x) * 3 + k] = byte(v * 0.5 + 0.5); }); } // glTF has green up the picture
    out.push({ tile, pictures: [colour, orm, normal] });
  }
  return out;
}
export async function saveSkins(tiles, out) {
  await Promise.all(SKIN.map((file, k) => {
    const all = Buffer.alloc(W * H * 3); for (const { tile, pictures } of tiles) { const from = Buffer.from(pictures[k]); for (let y = 0; y < TILE; y++) from.copy(all, ((Math.floor(tile / ACROSS) * TILE + y) * W + (tile % ACROSS) * TILE) * 3, y * TILE * 3, (y + 1) * TILE * 3); }
    const s = sharp(all, { raw: { width: W, height: H, channels: 3 } }); return (file.endsWith('.jpg') ? s.jpeg({ quality: 93, chromaSubsampling: '4:4:4' }) : s.png({ compressionLevel: 6 })).toFile(`${out}/${file}`);
  }));
}

// The stones of some small squares (squares.js, `stones`), sorted by shape: { many: how many of each shape, matrices: 16 numbers a stone, by columns }
export function laid(stones, keys, side) {
  const by = Array.from({ length: SHAPES }, () => []); let n = 0;
  for (const key of keys) for (const w of stones.squares.get(key) ?? []) for (const s of stones.stones(w)) if (`${Math.floor(s.x / side)},${Math.floor(s.z / side)}` === key) { by[shapeOf(s)].push(matrixOf(s)); n++; }
  const matrices = new Float32Array(n * 16); let o = 0; for (const l of by) for (const m of l) { matrices.set(m, o); o += 16; } return { many: by.map((l) => l.length), matrices };
}
