"""Cuts the ground back behind one line of earth cliff in tiles already made, as build_close.py does for all when it runs: after earth.py, and after clear_close.py if the same place is cleared.

  python3 tools/scilly/earth_close.py public NAME      NAME as in earth.py's GUIDES
"""
import gzip, json, os, re, sys
import numpy as np
from rasterio.features import rasterize
from shapely.geometry import LineString

HERE = os.path.dirname(os.path.abspath(__file__)); OUT, NAME = sys.argv[1:3]; N = 258
exec(re.search(r'def pack\(.*?\n\n\n', open(f'{HERE}/build_close.py').read(), re.S)[0])
line = np.array(json.loads(open(f'{HERE}/../../src/scenery/made/earthcliffs.gen.js').read().split('default ')[1].rstrip(';\n'))[NAME])
m, step = json.load(open(f'{OUT}/scilly/map.json')), json.load(open(f'{OUT}/scilly/close.json'))['step']
for i, j in json.load(open(f'{OUT}/scilly/close.json'))['patches']:
    x0, z0 = m['x0'] + i * 256 - 1, m['z0'] + j * 256 - 1; here = LineString(line[:, :2] - [x0, z0]); burn = lambda *s: rasterize([(g, 1) for g in s], (N, N), dtype='u1') > 0
    near = burn(here.buffer(4.5))
    if not near.any(): continue
    path = f'{OUT}/scilly/close/{i}_{j}.bin'; b = np.frombuffer(gzip.open(path).read(), 'u1'); n = N * N; z = b[:n].astype('i4') | b[n:2 * n].astype('i4') << 8; e = np.where(z & 1, -(z + 1) // 2, z // 2).reshape(N, N); q = np.zeros((N, N), 'i4')
    for r in range(N):
        for c in range(N): a, u = q[r, c - 1] if c else 0, q[r - 1, c] if r else 0; q[r, c] = e[r, c] + (a if not r else u if not c else max(min(a, u), min(max(a, u), a + u - q[r - 1, c - 1])))
    stony = np.unpackbits(b[2 * n:])[:n].reshape(N, N) > 0; assert np.array_equal(np.frombuffer(gzip.decompress(pack(q, stony)), 'u1'), b)
    jj, ii = np.nonzero(near); x, z = ii + x0 + 0.5, jj + z0 + 0.5; k = np.hypot(x[:, None] - line[:, 0], z[:, None] - line[:, 1]).argmin(1); d = np.gradient(line[:, :2], axis=0)[k]
    sea = ((z - line[k, 1]) * d[:, 0] - (x - line[k, 0]) * d[:, 1]) / np.hypot(*d.T); on = (k > 0) & (k < len(line) - 1); jj, ii, k, sea = jj[on], ii[on], k[on], sea[on]; was = q[jj, ii] * step
    cut = np.where(sea > 2.6, was, np.where(sea > -1.6, np.minimum(was, line[k, 2]), np.maximum(was, line[k, 3] - 0.3)))
    q[jj, ii] = np.round((was + (cut - was) * np.clip((np.minimum(k, len(line) - 1 - k) - 1) / 5, 0, 1)) / step)
    rock = stony & burn(here.buffer(-5, single_sided=True), here.buffer(1.6)); print(i, j, len(jj), 'm2 cut to the line,', int(rock.sum()), 'm2 of rock out')
    open(path, 'wb').write(pack(q, stony & ~rock))
