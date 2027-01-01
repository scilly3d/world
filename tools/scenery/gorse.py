"""Gorse on the heaths: the bushes of 0.5 to 1.5 m that plants.py leaves out, where the LiDAR's surface stands clear of its ground.

usage: gorse.py DTM.tif DSM.tif SCENERYDIR TREES.bin   run after plants.py and rocks.py; changes TREES.bin (tools/scenery/base/trees.bin,
then own.mjs), and may be run again
Kind 4 in trees.bin is gorse. On heath and among bracken the taller bushes plants.py found are made gorse too.
"""
import json
import os
import sys

import numpy as np
import rasterio
from PIL import Image
from rasterio.features import rasterize
from rasterio.windows import Window
from scipy import ndimage
from scipy.spatial import cKDTree
from shapely.geometry import LineString, Polygon

from cover_grid import CELL, CLASSES, SIZE, X0, Z0

DTM, DSM, OUT, TREES = sys.argv[1:5]
BUSH, GORSE, TALL = 2, 4, 15  # TALL: decimetres, where plants.py begins


def read(path):
    return rasterio.open(path).read(1, window=Window(X0 + 10000, Z0 + 10000, SIZE, SIZE)).astype("f4")


dtm, dsm = read(DTM), read(DSM)
tall = np.where((dtm > 100) & (dsm > -30000), dsm - dtm, 0).clip(0, 3000) / 100
cover = np.kron(np.array(Image.open(f"{OUT}/cover.png")), np.ones((CELL, CELL), "u1"))
heath = np.isin(cover, [CLASSES.index("heath"), CLASSES.index("bracken")])
heather = cover == CLASSES.index("heath")
cells = lambda x, z: (np.clip((z - Z0).astype(int), 0, SIZE - 1), np.clip((x - X0).astype(int), 0, SIZE - 1))

# What else stands that high: stones, field walls and hedges.
taken = np.zeros((SIZE, SIZE), bool)
stones = np.fromfile(f"{OUT}/rocks.bin", "<i2").reshape(-1, 5)
yy, xx = np.mgrid[-6:7, -6:7]
for a, b in zip(yy.ravel(), xx.ravel()):
    k = np.hypot(a, b) < stones[:, 4] / 10 + 1
    j, i = cells(stones[k, 0] / 2 + b, stones[k, 1] / 2 + a)
    taken[j, i] = True
lines = []
d, k = np.fromfile(f"{OUT}/hedges.bin", "<i2"), 0
while k < len(d):
    n = int(d[k])
    lines.append(d[k + 1:k + 1 + n * 5].reshape(-1, 5)[:, :2] / 2)
    k += 1 + n * 5
lines += [np.array(w[1:]).reshape(-1, 5)[:, :2] / 10 for w in json.load(open(f"{OUT}/walls.json"))["walls"]]
taken |= rasterize([(LineString([(x - X0, z - Z0) for x, z in l]).buffer(2), 1) for l in lines if len(l) > 1], taken.shape, dtype="u1") > 0
# Nor on a path, and not so near that the leaves would hang over it.
taken |= rasterize([(LineString(np.array(w[2:]).reshape(-1, 2) / 10 - [X0, Z0]).buffer(w[1] / 10 + 1.2), 1) for w in json.load(open(f"{OUT}/paths.json"))["paths"] if w[0] != 5 and len(w) > 5], taken.shape, dtype="u1") > 0

low = np.where(heath & ~taken, tall, 0)
# A lone knob is as likely a boulder: bushes come in patches. The laser sees some way into gorse, and what P2040 shows waist high it has at
# 0.2 to 0.5 m: on heath less will do, and it is drawn half as tall again. Among bracken less would be last year's fronds.
least = np.where(heather, 0.22, 0.35)
patch, _ = ndimage.label((low > least) & (low < 4))
wide = np.bincount(patch.ravel())
low[wide[patch] < 10] = 0
smooth = ndimage.gaussian_filter(low, 0.7)
# A patch is filled: one bush to every 5 m2 or so, where by chance, leaning to the higher spots.
pick = smooth + np.random.default_rng(7).random(smooth.shape, "f4") * 0.5
top = (pick == ndimage.maximum_filter(pick, 3)) & (smooth > np.where(heather, 0.26, 0.42)) & (smooth < TALL / 10)
# And where a photograph shows it but the survey took it for ground: `gorse` in ground_traced.json is how high it stands.
shown = np.zeros_like(low)
for a in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ground_traced.json")))["areas"]:
    if "gorse" in a:
        shown[rasterize([(Polygon([(x - X0, z - Z0) for x, z in a["ring"]]), 1)], low.shape, dtype="u1") > 0] = a["gorse"]
top = np.where(shown > 0, (pick == ndimage.maximum_filter(pick, 3)) & ~taken, top)
j, i = np.nonzero(top)
full = ndimage.uniform_filter(((low > least) | (shown > 0)).astype("f4"), 5)[j, i]      # how much of the 5 m round it is bush
high = (ndimage.maximum_filter(low, 3)[j, i] * np.where(heather[j, i], 1.5, 1.2)).clip(0.5, TALL / 10 - 0.1)
high = np.where(shown[j, i] > 0, shown[j, i] * (0.75 + 0.35 * pick[j, i] * 2), high).clip(0.5, TALL / 10 - 0.1)
new = np.column_stack([(i + 0.5 + X0) * 2, (j + 0.5 + Z0) * 2, (dtm[j, i] - 29) / 10, high * 10, (0.8 + 1.3 * full) * 10, np.full(len(i), GORSE)])

old = np.fromfile(TREES, "<i2").reshape(-1, 6)
old = old[~((old[:, 5] == GORSE) & (old[:, 3] < TALL))]
apart = cKDTree(old[:, :2] / 2).query(new[:, :2] / 2)[0]  # nor where plants.py has one already
new = new[apart > 1.2]
j, i = cells(old[:, 0] / 2, old[:, 1] / 2)
bush = np.isin(old[:, 5], (BUSH, GORSE)) & (old[:, 3] >= TALL)  # shorter ones were put there by hand
old[bush, 5] = np.where(heath[j, i], GORSE, BUSH)[bush]
print(len(new), "low bushes of gorse;", int((old[:, 5] == GORSE).sum()), "taller ones made gorse; height", np.percentile(new[:, 3] / 10, [10, 50, 90]), "radius", np.percentile(new[:, 4] / 10, [10, 50, 90]))
np.concatenate([old, new.round().astype("<i2")]).astype("<i2").tofile(TREES)
