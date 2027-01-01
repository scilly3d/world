#!/usr/bin/env python3
"""Takes rock out of the 1 m ground, and the stones out of rocks.bin, inside one `clear` ring of src/scilly/shores.js, without making all the land again:

  python3 tools/scilly/clear_close.py DTM.tif PUBLIC NUMBER      NUMBER: which entry of shores.js, from 0

build_close.py and rocks.py do the same when everything is built, but for the last of this. Inside the ring the ground is the survey's bare ground: boats and boulders on it are
taken off. Where the entry has its own `stones` and `walls`, the survey's humps of them are filled in from the ground beside, or they would stand on themselves in sand. `down`: [[ring, height], ...], where the ground may stand no higher, or "FILE N": list N of a file beside this one."""
import gzip, json, os, re, sys
import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.windows import Window
from scipy.interpolate import LinearNDInterpolator

HERE = os.path.dirname(os.path.abspath(__file__)); DTM, OUT, WHICH = sys.argv[1], sys.argv[2], int(sys.argv[3]); N = 258
exec(re.search(r'def pack\(.*?\n\n\n', open(f'{HERE}/build_close.py').read(), re.S)[0])
ring = json.loads(open(f'{HERE}/../../src/scilly/shores.js').read().split('default ')[1].strip().rstrip(';'))[WHICH]; down = ring.get('down', []); down = json.load(open(f'{HERE}/{down.split()[0]}'))[int(down.split()[1])] if isinstance(down, str) else down; stones, walls, carn, level, ring = ring['stones'], ring.get('walls', []), ring.get('carn'), ring.get('level', []), ring['clear']
burn = lambda x0, z0, w, h: rasterize([({'type': 'Polygon', 'coordinates': [[(x - x0, z - z0) for x, z in ring + ring[:1]]]}, 1)], (h, w), dtype='u1') > 0
m, step = json.load(open(f'{OUT}/scilly/map.json')), json.load(open(f'{OUT}/scilly/close.json'))['step']
for i, j in json.load(open(f'{OUT}/scilly/close.json'))['patches']:
    x0, z0 = m['x0'] + i * 256 - 1, m['z0'] + j * 256 - 1; on = burn(x0, z0, N, N)
    if not on.any(): continue
    path = f'{OUT}/scilly/close/{i}_{j}.bin'; b = np.frombuffer(gzip.open(path).read(), 'u1'); n = N * N; z = b[:n].astype('i4') | b[n:2 * n].astype('i4') << 8; e = np.where(z & 1, -(z + 1) // 2, z // 2).reshape(N, N); q = np.zeros((N, N), 'i4')
    for r in range(N):
        for c in range(N): a, u = q[r, c - 1] if c else 0, q[r - 1, c] if r else 0; q[r, c] = e[r, c] + (a if not r else u if not c else max(min(a, u), min(max(a, u), a + u - q[r - 1, c - 1])))
    stony = np.unpackbits(b[2 * n:])[:n].reshape(N, N) > 0; assert pack(q, stony) and np.array_equal(np.frombuffer(gzip.decompress(pack(q, stony)), 'u1'), b)
    ground = np.round((rasterio.open(DTM).read(1, window=Window(x0 + 10000, z0 + 10000, N, N)).astype('f4') / 100 - 0.29) / step).astype('i4')
    zz, xx = np.mgrid[:N, :N] + 0.5; hump = np.zeros((N, N), bool)
    for x, z, a in level: hump |= np.hypot(xx + x0 - x, zz + z0 - z) < a
    if walls or level: # only entries made since this was; the older ones were levelled without it
        for x, z, a, *_ in stones if walls else []: hump |= np.hypot(xx + x0 - x, zz + z0 - z) < a + 1.2
        for line, _, size in walls:
            for (ax, az), (bx, bz) in zip(line, line[1:]):
                t = np.clip(((xx + x0 - ax) * (bx - ax) + (zz + z0 - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); hump |= np.hypot(xx + x0 - ax - t * (bx - ax), zz + z0 - az - t * (bz - az)) < 1.6 + size
        near = on & ~hump; fill = LinearNDInterpolator(np.argwhere(near), ground[near])(np.argwhere(hump & on)); ground[hump & on] = np.where(np.isnan(fill), ground[hump & on], np.minimum(np.round(np.nan_to_num(fill)), ground[hump & on]))
    if carn: # its stones stand for the survey's own rock: that is let down 5 m (or `let`), to fill the joints and not show at the foot
        tor = rasterize([({'type': 'Polygon', 'coordinates': [[(x - x0, z - z0) for x, z in carn['ring'] + carn['ring'][:1]]]}, 1)], (N, N), dtype='u1') > 0; near = ~tor & ~hump; fill = LinearNDInterpolator(np.argwhere(near), q[near])(np.argwhere(tor)); q[tor] = np.minimum(q[tor], np.maximum(np.round(fill), q[tor] - round(carn.get('let', 5) / step)))
    for shape, y in down: # where the survey has the thing that stands there for rock: no higher than photographs have the ground
        low = rasterize([({'type': 'Polygon', 'coordinates': [[(x - x0, z - z0) for x, z in shape + shape[:1]]]}, 1)], (N, N), dtype='u1') > 0; ground[low] = np.minimum(ground[low], round(y / step))
    print(i, j, int((stony & on).sum()), 'm2 of rock out,', int((on & (q > ground + 3)).sum()), 'm2 lowered to the bare ground')
    open(path, 'wb').write(pack(np.where(on & (ground > 0), np.minimum(q, ground), q), stony & ~on))
s = np.fromfile(f'{OUT}/scenery/rocks.bin', '<i2').reshape(-1, 5); x, z = (np.floor(s[:, k] / 2).astype(int) + 10000 for k in (0, 1)); inside = burn(-10000, -10000, 20000, 20000)[np.clip(z, 0, 19999), np.clip(x, 0, 19999)]
s[~inside].tofile(f'{OUT}/scenery/rocks.bin'); print(int(inside.sum()), 'stones out')
