// The pictures the exported materials share, once for all the islands: each scanned surface as colour, normal and occlusion-roughness-metal, the sheet of plain colours, and the window panes.
import fs from 'node:fs';
import sharp from 'sharp';
import { LAYERS, NAMES, hash1, levelOf, smooth } from './look.mjs';
import { makeTextures, LAYER } from '../../src/scenery/textures.js';

const S = 1024, W = S * 2; // pixels: a scan, and a picture, which holds two tiles each way with patches of the scan slid along laid over it, so that it is slower to repeat
const toLinear = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const toByte = (v) => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); };
export const slug = (layer) => NAMES[layer].replace(/ /g, '-');

const raw = async (f) => (await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })).data;
const save = (data, width, height, file) => { const s = sharp(data, { raw: { width, height, channels: 3 } }); return (file.endsWith('.jpg') ? s.jpeg({ quality: 93, chromaSubsampling: '4:4:4' }) : s.png({ compressionLevel: 9 })).toFile(file); };

// Uneven ground from 0 to 1 that repeats every `n` of its own steps.
const lump = (x, y, n) => { const i = Math.floor(x), j = Math.floor(y), e = (t) => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j), h = (a, b) => hash1(((a % n) + n) % n * 17.3 + (((b % n) + n) % n) * 91.7 + 3); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };

async function scanned(layer, scans, out) {
  const c = await raw(`${scans}/${layer}-c.webp`), s = await raw(`${scans}/${layer}-s.webp`), T = 3 * S, loose = ['dry', 'limewash', 'render', 'concrete'].includes(layer), dx = Math.round(0.437 * S), dy = loose ? Math.round(0.361 * S) : 0;
  const colour = Buffer.alloc(W * W * 3), normal = Buffer.alloc(W * W * 3), orm = Buffer.alloc(W * W * 3), lin = new Float32Array(W * W * 3), many = new Uint32Array(4096);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const a = (y % S) * S + (x % S), b = ((y + dy) % S) * S + ((x + dx) % S), sheet = (p, q) => s[(Math.floor(p / S) * T + (p % S)) * 4 + q]; // q: how far along the sheet, in bytes
    const low = S * T * 4, u = (x / W) * 7, v = (y / W) * 7, two = layer === 'sheet' ? 0 : smooth(0.5, 0.8, lump(u, v, 7) * 0.65 + lump(u * 3, v * 3, 21) * 0.35);
    const k = two > 0 ? smooth(0.4, 0.6, two + ((sheet(b, low) - sheet(a, low)) / 255) * 0.35) : 0, m = (f) => f(a) * (1 - k) + (k ? f(b) * k : 0), o = (y * W + x) * 3;
    for (let i = 0; i < 3; i++) { const l = m((p) => toLinear[c[p * 4 + i]]) * 2; lin[o + i] = l; many[Math.min(4095, Math.floor(l * 1024))]++; }
    normal[o] = m((p) => sheet(p, 0)); const g = m((p) => sheet(p, S * 4)); normal[o + 1] = 255 - g; // glTF has green up the picture, the scans down it
    const nx = normal[o] / 127.5 - 1, ny = normal[o + 1] / 127.5 - 1; normal[o + 2] = Math.round(127.5 + 127.5 * Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny)));
    orm[o] = m((p) => sheet(p, low + S * 4)); orm[o + 1] = m((p) => sheet(p, S * 8)); orm[o + 2] = 0;
  }
  let left = W * W * 3 * 0.002, top = 4095; while (top > 0 && (left -= many[top]) > 0) top--; const white = (top + 1) / 1024; // the picture is brought up to fill its range, and the material's colour holds what that took
  for (let i = 0; i < lin.length; i++) colour[i] = toByte(lin[i] / white);
  const name = slug(layer); await Promise.all([save(colour, W, W, `${out}/${name}.colour.jpg`), save(normal, W, W, `${out}/${name}.normal.png`), save(orm, W, W, `${out}/${name}.orm.png`)]);
  return white;
}

// Plain colours: a row a hue, its brightness across, so that a leaf can be lighter at one corner than another. Hues lie evenly on green against red and against blue.
export const HUES = 64, TONES = 1024, LIGHTEST = 1, RATIO = 6;
const ratio = (i) => RATIO ** ((i / (HUES - 1)) * 2 - 1), index = (r) => Math.min(HUES - 1, Math.max(0, Math.round(((Math.log(Math.max(1e-4, r)) / Math.log(RATIO) + 1) / 2) * (HUES - 1))));
export const hueOf = ([r, g, b]) => { const f = Math.max(g, 1e-4); return [index(r / f), index(b / f)]; };
const COLS = 8; // columns of hues, as a picture has no more rows than it should
export function plainUv([r, g, b], [i, j]) { // where a colour of this hue lies
  const m = Math.max(ratio(i), 1, ratio(j)), v = Math.min(1, Math.max(r, g, b, 0) * (m / m)), t = toByte(v) / 255, n = TONES / COLS, row = j + HUES * Math.floor(i / COLS), col = i % COLS;
  return [(col * n + 1.5 + t * (n - 3)) / TONES, (row + 0.5) / (HUES * (HUES / COLS))];
}
async function plain(out) {
  const H = HUES * (HUES / COLS), d = Buffer.alloc(TONES * H * 3), n = TONES / COLS;
  for (let y = 0; y < H; y++) for (let x = 0; x < TONES; x++) {
    const i = Math.floor(y / HUES) * COLS + Math.floor(x / n), c = [ratio(i), 1, ratio(y % HUES)], m = Math.max(...c), t = Math.min(1, Math.max(0, ((x % n) - 1) / (n - 3)));
    c.forEach((v, k) => { d[(y * TONES + x) * 3 + k] = toByte(toLinear[Math.round(t * 255)] * (v / m)); });
  }
  await save(d, TONES, H, `${out}/plain.colour.png`);
}

// Window panes: a dark room, in most with curtains drawn back to each side (the shader's own). PANES of them, 8 across.
export const PANES = 32;
async function panes(out) {
  const C = 256, w = C * 8, h = C * 4, d = Buffer.alloc(w * h * 3);
  for (let n = 0; n < PANES; n++) for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) {
    const px = x / C, py = y / C, side = Math.min(px, 1 - px), full = 0.12 + 0.2 * hash1(n + 2), fold = 0.75 + 0.25 * Math.sin(px * 55), wide = hash1(n + 4) > 0.3 ? 1 - smooth(full - 0.03, full + 0.03, side + 0.05 * Math.sin(py * 2.4)) : 0, deep = 1 - 0.6 * smooth(0.75, 1, py);
    [[0.015, 0.3], [0.02, 0.29], [0.025, 0.26]].forEach(([room, cloth], k) => { d[((Math.floor(n / 8) * C + y) * w + (n % 8) * C + x) * 3 + k] = toByte((room + (cloth * fold - room) * wide) * deep); });
  }
  await save(d, w, h, `${out}/window.colour.png`);
}

// A glasshouse's panes, from the drawn layer: bars pale, glass dark and greenish.
async function glasshouse(out) {
  const { data } = makeTextures().image, N = 512, d = Buffer.alloc(N * N * 3), at = LAYER.glasshouse * N * N * 4, l = levelOf(LAYER.glasshouse);
  let sum = 0; for (let i = 0; i < N * N; i++) sum += data[at + i * 4]; const mean = sum / (N * N);
  for (let i = 0; i < N * N; i++) for (let k = 0; k < 3; k++) d[i * 3 + k] = toByte((data[at + i * 4] / mean) * 0.5);
  await save(d, N, N, `${out}/glasshouse-glass.colour.png`); return 2;
}

// Returns { layer: how much brighter than its picture each surface is }.
export async function makePictures(root, out) {
  fs.mkdirSync(out, { recursive: true }); const white = {};
  for (const l of LAYERS) white[l] = l === 'glasshouse' ? await glasshouse(out) : await scanned(l, `${root}/public/scenery/scans`, out);
  await plain(out); await panes(out); return white;
}
