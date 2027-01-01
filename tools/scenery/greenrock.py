"""Ground the map of kinds has for bare rock, where the laser survey finds it smooth and the satellite finds it green in June: bracken, heath or turf.

  greenrock.py find WORKDIR DTM.tif   WORKDIR/season.npy is satellite.py's. Writes greenrock.json: [row, first column, how many, kind] in cells of cover.png
  greenrock.py put OUTDIR             puts them into OUTDIR/cover.png, where that has rock (base/, then own.mjs). Run it after cover.py
  greenrock.py close DTM.tif PUBLIC   takes the made-up rock there out of the 1 m squares and rocks.bin; what stands out of the slope by over 0.4 m stays. Run it once, from squares it has not been run on

Rough bare rock has a greenness (NDVI) under 0.38 in June, 95 cells in 100; the heath and turf of the map over 0.46. Where photographs show a place it picks (P2016, P2049, P1996, P1989) there is green ground.
"""
import gzip
import json
import os
import re
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

from cover_grid import CELL, CLASSES, X0, Z0

HERE = os.path.dirname(os.path.abspath(__file__))
FILE = f"{HERE}/greenrock.json"
GREEN, SMOOTH, LOW, PIECE = 0.5, 0.6, 3, 6  # NDVI in June; m the survey strays from a plane over 7 m; m above the sea; cells in a piece
KIND = {c: CLASSES.index(c) for c in ("rock", "heath", "rough", "grass", "bracken", "turf", "dune")}


def drawn(rings, shape):
    """The cells inside these rings."""
    from PIL import ImageDraw
    flat = Image.new("L", shape[::-1])
    for r in rings:
        ImageDraw.Draw(flat).polygon([((x - X0) / CELL - 0.5, (z - Z0) / CELL - 0.5) for x, z in r], fill=1)
    return np.array(flat) > 0


def find(work, dtm):
    import rasterio
    from rasterio.windows import Window
    cover = np.array(Image.open(f"{HERE}/base/cover.png"))
    green, spring = (np.kron(a, np.ones((cover.shape[0] // a.shape[0],) * 2, "f4")) for a in np.load(f"{work}/season.npy"))
    ground = rasterio.open(dtm).read(1, window=Window(X0 + 10000, Z0 + 10000, cover.shape[1] * CELL, cover.shape[0] * CELL)).astype("f4") / 100 - 0.29
    q = np.arange(-3, 4); plane = np.stack([np.repeat(q, 7), np.tile(q, 7), np.ones(49)], 1); off = np.eye(49) - plane @ np.linalg.pinv(plane)
    rough, height = np.full(cover.shape, 9.0, "f4"), np.full(cover.shape, -9.0, "f4")
    for r, c in zip(*np.nonzero((cover == KIND["rock"]) & (green > GREEN))):
        z, x = r * CELL + 2, c * CELL + 2
        if 3 < z < ground.shape[0] - 4 and 3 < x < ground.shape[1] - 4:
            g = ground[z - 3:z + 4, x - 3:x + 4].ravel(); rough[r, c], height[r, c] = (off @ g).std(), g.mean()
    shores = json.loads(open(f"{HERE}/../../src/scilly/shores.js").read().split("default ")[1].strip().rstrip(";"))
    areas = json.load(open(f"{HERE}/ground_traced.json"))["areas"]
    kept = drawn([e["carn"]["ring"] for e in shores if "carn" in e] + [a["ring"] for a in areas if a["kind"] == "rock"], cover.shape)  # photographs say rock
    on = (cover == KIND["rock"]) & (green > GREEN) & (rough < SMOOTH) & (height > LOW) & ~kept
    near = ndimage.binary_closing(on, np.ones((3, 3))) & (cover == KIND["rock"]) & (green > GREEN - 0.05) & (height > LOW) & ~kept  # the odd cell between them too
    piece, n = ndimage.label(near, np.ones((3, 3))); big = np.bincount(piece.ravel(), minlength=n + 1) >= PIECE; big[0] = False; near = big[piece]
    wide = lambda a: ndimage.uniform_filter(np.where(near, a, 0).astype("f4"), 5) / np.maximum(ndimage.uniform_filter(near.astype("f4"), 5), 1e-6)
    beside = lambda *k: ndimage.uniform_filter(np.isin(cover, [KIND[i] for i in k]).astype("f4"), 15)  # what grows within 30 m
    heath, grass = beside("heath", "bracken"), beside("rough", "grass", "turf", "dune")
    kind = np.where(wide(spring) > 0.27, KIND["bracken"], np.where((heath > grass) & (heath > 0.04) & (wide(green) > 0.58), KIND["heath"], KIND["turf"]))  # bracken is brown in March
    runs = []
    for r in np.nonzero(near.any(1))[0]:
        k = np.where(near[r], kind[r], 0); edge = np.nonzero(np.diff(np.r_[0, k, 0]))[0]
        runs += [[int(r), int(a), int(b - a), int(k[a])] for a, b in zip(edge, edge[1:]) if k[a]]
    open(FILE, "w").write("[" + ",\n".join(json.dumps(v) for v in runs) + "]\n")
    print(int(near.sum()), "cells:", {c: int((near & (kind == v)).sum()) for c, v in KIND.items() if (near & (kind == v)).any()})


def mask(shape):
    m = np.zeros(shape, "u1")
    for r, c, n, k in json.load(open(FILE)):
        m[r, c:c + n] = k
    return m


def put(out):
    cover = np.array(Image.open(f"{out}/cover.png")); m = mask(cover.shape); on = (m > 0) & (cover == KIND["rock"])
    cover[on] = m[on]; Image.fromarray(cover).save(f"{out}/cover.png", optimize=True); print(int(on.sum()), "cells put in")


def close(dtm, out):
    import rasterio
    from rasterio.windows import Window
    space = {"np": np, "gzip": gzip}; exec(re.search(r"def pack\(.*?\n\n\n", open(f"{HERE}/../scilly/build_close.py").read(), re.S)[0], space); pack = space["pack"]
    m = np.kron(mask(np.array(Image.open(f"{HERE}/base/cover.png")).shape) > 0, np.ones((CELL, CELL), bool)); away = np.zeros(m.shape, bool)
    at, about = json.load(open(f"{out}/scilly/map.json")), json.load(open(f"{out}/scilly/close.json")); N = 258; n = N * N; total = files = 0
    for i, j in about["patches"]:
        x0, z0 = at["x0"] + i * 256 - 1, at["z0"] + j * 256 - 1; r0, c0 = z0 - Z0, x0 - X0
        if r0 < 0 or c0 < 0 or r0 + N > m.shape[0] or c0 + N > m.shape[1] or not m[r0:r0 + N, c0:c0 + N].any():
            continue
        ground = rasterio.open(dtm).read(1, window=Window(x0 + 10000 - 6, z0 + 10000 - 6, N + 12, N + 12)).astype("f4") / 100 - 0.29
        on = m[r0:r0 + N, c0:c0 + N] & ~(ndimage.binary_dilation(ground - ndimage.median_filter(ground, 9) > 0.4)[6:-6, 6:-6]); ground = np.round(ground[6:-6, 6:-6] / about["step"]).astype("i4")
        path = f"{out}/scilly/close/{i}_{j}.bin"; b = np.frombuffer(gzip.open(path).read(), "u1"); z = b[:n].astype("i4") | b[n:2 * n].astype("i4") << 8; e = np.where(z & 1, -(z + 1) // 2, z // 2).reshape(N, N); q = np.zeros((N, N), "i4")
        for r in range(N):
            for c in range(N):
                a, u = q[r, c - 1] if c else 0, q[r - 1, c] if r else 0
                q[r, c] = e[r, c] + (a if not r else u if not c else max(min(a, u), min(max(a, u), a + u - q[r - 1, c - 1])))
        stony = np.unpackbits(b[2 * n:])[:n].reshape(N, N) > 0; assert np.array_equal(np.frombuffer(gzip.decompress(pack(q, stony)), "u1"), b)
        away[r0:r0 + N, c0:c0 + N] |= on; took = int((stony & on)[1:-1, 1:-1].sum())
        open(path, "wb").write(pack(np.where(on & (ground > 0), np.minimum(q, ground), q), stony & ~on)); total += took; files += 1  # also with no rock in it: its edge is the next square's too
    path = f"{out}/scenery/rocks.bin"; s = np.fromfile(path, "<i2").reshape(-1, 5); c, r = (np.floor(s[:, k] / 2).astype(int) - o for k, o in ((0, X0), (1, Z0)))
    good = (r >= 0) & (c >= 0) & (r < m.shape[0]) & (c < m.shape[1]); gone = good & away[np.clip(r, 0, m.shape[0] - 1), np.clip(c, 0, m.shape[1] - 1)]; s[~gone].tofile(path)
    print(total, "m2 of rock out of", files, "squares,", int(gone.sum()), "stones out")


if __name__ == "__main__":
    {"find": find, "put": put, "close": close}[sys.argv[1]](*sys.argv[2:])
