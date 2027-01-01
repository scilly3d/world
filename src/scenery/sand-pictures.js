// The three pictures sand.js lays: what each is, is told there. No three.js here, as a worker makes them.
export const SIZE = [0.5, 8, 4], STEEP = [1.2, 0.9, 0.35]; // m a picture covers, each a power of two; the slope that red or green 0 and 255 stand for

function dice(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Smooth noise that meets itself at the edges, p lumps across.
function lumps(n, p, seed) {
  const r = dice(seed), g = Float32Array.from({ length: p * p }, r), out = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * p, v = y / n * p, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), i1 = (i + 1) % p, j1 = (j + 1) % p;
    out[y * n + x] = (g[j * p + i] * (1 - s) + g[j * p + i1] * s) * (1 - t) + (g[j1 * p + i] * (1 - s) + g[j1 * p + i1] * s) * t - 0.5;
  }
  return out;
}

// Heights (m), lightness and alpha into bytes, the lightness held to a mean of a half.
function pack(out, at, n, size, steep, high, light, extra) {
  const e = n / size / 2; let mean = 0; for (const v of light) mean += v; mean /= light.length;
  const byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, o = at + i * 4, up = ((y + n - 1) % n) * n, down = ((y + 1) % n) * n;
    out[o] = byte(127.5 + 127.5 * (high[y * n + (x + 1) % n] - high[y * n + (x + n - 1) % n]) * e / steep);
    out[o + 1] = byte(127.5 + 127.5 * (high[down + x] - high[up + x]) * e / steep);
    out[o + 2] = byte(127.5 * light[i] / mean); out[o + 3] = byte(255 * extra[i]);
  }
}

// share, lightness, how much larger than the rest
const KINDS = [[0.47, 1.08, 1], [0.20, 0.80, 1], [0.12, 0.93, 1], [0.112, 0.98, 1], [0.07, 1.25, 1.5], [0.028, 0.2, 1]];

export function sandPictures(n) {
  const out = new Uint8Array(n * n * 4 * 3), N = n * n;
  { // grain
    const r = dice(5), high = new Float32Array(N), light = new Float32Array(N).fill(0.55), flake = new Float32Array(N), mm = n / (SIZE[0] * 1000), heap = lumps(n, 12, 6), bits = lumps(n, 40, 7);
    for (let g = Math.round(N / (mm * mm) * 0.55); g > 0; g--) {
      let w = r(), k = 0; while (k < KINDS.length - 1 && w > KINDS[k][0]) w -= KINDS[k++][0];
      const R = Math.max(0.75, mm * 0.85 * KINDS[k][2] * Math.exp(0.34 * (r() + r() + r() - 1.5) * 2)), cx = r() * n, cy = r() * n, lie = r() * 0.8, tone = KINDS[k][1] * (0.9 + 0.2 * r()), c = Math.ceil(R);
      for (let y = Math.floor(cy) - c; y <= cy + c; y++) for (let x = Math.floor(cx) - c; x <= cx + c; x++) {
        const d = ((x - cx) ** 2 + (y - cy) ** 2) / (R * R); if (d >= 1) continue;
        const i = ((y + n) % n) * n + (x + n) % n, h = (lie + Math.sqrt(1 - d)) * R; if (h > high[i]) { high[i] = h; light[i] = tone * (0.72 + 0.28 * Math.sqrt(1 - d)); }
      }
    }
    for (let i = 0; i < N; i++) { high[i] = high[i] / mm / 1000 * 0.5 + heap[i] * 0.006 + bits[i] * 0.002; light[i] *= 1 + 0.10 * heap[i] + 0.14 * bits[i]; }
    for (let g = 0; g < 70; g++) { const i = Math.floor(r() * n), j = Math.floor(r() * n), v = 0.6 + 0.4 * r(); for (const [a, b] of n > 600 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]]) flake[((j + b) % n) * n + (i + a) % n] = v; }
    pack(out, 0, n, SIZE[0], STEEP[0], high, light, flake);
  }
  { // trod
    const r = dice(11), high = new Float32Array(N), light = new Float32Array(N), weed = new Float32Array(N), m = n / SIZE[1], a = lumps(n, 6, 12), b = lumps(n, 19, 13), c = lumps(n, 64, 14);
    for (let i = 0; i < N; i++) high[i] = a[i] * 0.07 + b[i] * 0.045 + c[i] * 0.016;
    for (let g = 0; g < 900; g++) { // a foot: a hollow with what it pushed out round it. Dry sand runs back in, so the older ones are shallow and wide
      const old = r(), L = (0.12 + 0.09 * old * r()) * m, W = L * (0.5 + 0.45 * old), deep = 0.05 * (1 - 0.7 * old) * (0.5 + 0.5 * r()), t = r() * 6.283, s = Math.sin(t), q = Math.cos(t), cx = r() * n, cy = r() * n, far = Math.ceil(L * 1.7);
      for (let y = -far; y <= far; y++) for (let x = -far; x <= far; x++) {
        const u = (x * q + y * s) / L, v = (y * q - x * s) / W, i = ((Math.floor(cy) + y + n * 2) % n) * n + (Math.floor(cx) + x + n * 2) % n, d = Math.sqrt(u * u + v * v) * (1 + 0.5 * b[i] + 0.5 * c[i]); if (d >= 1.7) continue; // none of them a neat oval
        high[i] += d < 1 ? -deep * (1 - d * d) * (1 - 0.35 * u) + deep * 0.3 * d * d : deep * 0.3 * (1 - (d - 1) / 0.7) ** 2;
      }
    }
    // How far each place lies below the sand round it: hollows see less sky.
    const near = Math.round(0.14 * m), sum = new Float32Array(N), wide = new Float32Array(N);
    for (let y = 0; y < n; y++) { let t = 0; for (let x = -near; x <= near; x++) t += high[y * n + (x + n) % n]; for (let x = 0; x < n; x++) { sum[y * n + x] = t; t += high[y * n + (x + near + 1) % n] - high[y * n + (x - near + n) % n]; } }
    for (let x = 0; x < n; x++) { let t = 0; for (let y = -near; y <= near; y++) t += sum[((y + n) % n) * n + x]; for (let y = 0; y < n; y++) { wide[y * n + x] = t / (2 * near + 1) ** 2; t += sum[((y + near + 1) % n) * n + x] - sum[((y - near + n) % n) * n + x]; } }
    for (let i = 0; i < N; i++) light[i] = Math.max(0.5, Math.min(1.3, 1 + (high[i] - wide[i]) * 15 + 0.05 * c[i]));
    for (let g = 0; g < 750; g++) { // scraps: short curls, most of them a finger long
      let x = r() * n, y = r() * n, t = r() * 6.283; const bend = (r() - 0.5) * 0.5, long = (0.02 + 0.16 * r() ** 4) * m, v = 0.6 + 0.4 * r();
      for (let k = 0; k <= long; k++) { weed[((Math.floor(y) + n) % n) * n + (Math.floor(x) + n) % n] = v; if (long < 0.06 * m) weed[((Math.floor(y) + n) % n) * n + (Math.floor(x) + 1 + n) % n] = v * 0.7; x += Math.cos(t); y += Math.sin(t); t += bend * r(); x = (x + n) % n; y = (y + n) % n; }
    }
    pack(out, N * 4, n, SIZE[1], STEEP[1], high, light, weed);
  }
  { // ripples: a hand apart, wandering, running into one another
    const high = new Float32Array(N), light = new Float32Array(N), a = lumps(n, 3, 21), b = lumps(n, 9, 22), c = lumps(n, 5, 23);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, p = (y / n * 44 + a[i] * 3.2 + b[i] * 1.1) * 6.2832, s = Math.sin(p), h = (0.5 + 0.5 * s) ** 1.5 * (0.55 + 0.9 * (c[i] + 0.5) * 0.9);
      high[i] = h * 0.009; light[i] = 0.9 + 0.2 * h;
    }
    pack(out, N * 8, n, SIZE[2], STEEP[2], high, light, new Float32Array(N));
  }
  return out;
}
