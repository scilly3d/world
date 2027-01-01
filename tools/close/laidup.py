# More of what is laid up on the grass beside the toilet block at St Martin's campsite, from the photograph of about 2010 (P777): python laidup.py NAME [look]. Aft is x = 0, the
# bow is towards x, the ground 0. Covers and sheets lie taut from a ridge to the gunwales and hang from there, with creases (laid).
# Paint in pure green takes the colour given where each is placed (close.js, `dye`). What lies under the covers, and every far side, is judged.
import random
from store import *

from mathutils import noise
def crease(x, y, seed, run=0.9):  # how far the cloth stands off where it would lie, m for a big fold: a few long sharp folds aslant, with small ones among them
    d = V((x * 1.5 + y * run, y * 2.3 - x * 0.35 * run, seed)); w = noise.noise(d * 0.8) * 0.9; k = lambda p: (1 - abs(noise.noise(p))) ** 5
    return 0.55 * k(V((d.x * 1.1 + w, d.y * 0.55, seed + 7))) + 0.3 * k(V((d.x * 2.6 + w * 2, d.y * 1.1 + w, seed + 3))) + 0.3 * noise.noise(d * 0.9)
def laid(m, h, lift, ridge, hem, seed, x0=-0.05, x1=0.1, mat='cover', sag=0.045, deep=0.04, fold=0.05, loose=0.03, under=0.0, n=150):  # a sheet laid over a boat: taut from a ridge down to her gunwales, then hanging. lift(x): her keel off the ground; ridge(x): how high it stands over her gunwale there; hem(x, side): how far it hangs below it
    wide, rows = lambda x: max(0.03, h.at(min(0.999, max(0, x / h.L)), 1).y if x < h.L else 0.03), []
    for x in np.linspace(x0, h.L + x1, n):
        t = min(0.999, max(0.0, x / h.L)); w = wide(x) + loose; gz = h.at(t, 1).z + lift(x) + 0.035; r = ridge(x) * min(1, w / 0.3); row = []; end = min(1, (x - x0) / 0.12, (h.L + x1 - x) / 0.12)
        for q in (1, -1):
            top = [(s * w, gz + r * (1 - s) ** 1.15 - sag * math.sin(math.pi * s) * (1 - s ** 6) * (0.6 + 0.8 * noise.noise((x * 1.3, q * 2.0, seed)))) for s in np.linspace(0, 1, 15)[(0 if q > 0 else 1):]]; side = []; D = hem(x, q); D *= 1 + 0.10 * noise.noise((x * 2.2, q * 5.0, seed + 11))
            for s in np.linspace(0, 1, 15)[1:]:
                z = gz - D * s; v = max(0.0, 1 - D * s / max(0.3, h.top(t))); hull = h.at(t, v).y if x < h.L else 0.0; y = max(w - under * s * s - 0.02, hull + 0.02) if s > 0.1 else w; y += fold * s * (noise.noise((x * 3.1 + 0.5 * s, 0.4 * s, seed + q * 9)) + 0.5 * noise.noise((x * 7.0, s * 0.6, seed + q * 4))); side.append((max(0.004, y), z))
            pts = [(x, q * y, z) for y, z in top + side]; row = pts[::-1] + row if q > 0 else row + pts
        out = []
        for i, (a, y, z) in enumerate(row):
            k = crease(a, y + (gz - z) * (1 if y > 0 else -1), seed) * deep * (0.35 + 0.65 * end); near = abs(y) / w if w > 0.05 else 1; e = min(1, abs(near - 1) * 4 + 0.35) if z > gz - 0.03 else 1
            out.append((a, y + (k * e * (1 if y > 0 else -1) if z < gz - 0.02 else 0), z + (k * e if z >= gz - 0.02 else 0)))
        rows.append(out)
    m.sheet(rows, mat, 0.006, flip=False)
    for row, flip in ((rows[0], True), (rows[-1], False)):  # the ends hang down too, gathered
        k = len(row) // 2; c = len(row); hang = [[(p[0] + (-1 if flip else 1) * (0.012 * s + 0.025 * s * noise.noise((p[1] * 6, s, seed))), p[1], p[2] + (min(p[2], row[0][2] + 0.03 * noise.noise((p[1] * 4, 1, seed))) - p[2]) * s) for p in row] for s in np.linspace(0, 1, 10)]; m.sheet(hang, mat, 0, flip=not flip); m.sheet([[(p[0] + (0.012 if flip else -0.012), p[1], p[2]) for p in l] for l in hang], mat, 0, flip=flip)
    return rows
COVERS = {'cover': L.gloss(DYE, 0.25, 0.08, 0.06, (0.3, 0.3, 0.27), 0.5), 'cord': L.black, 'white': L.white, 'galv': L.galv, 'rubber': L.rubber, 'grip': L.black, 'timber': L.timber}
def cover(name, ridge, hang, seed, beam=1.55, long=4.3, mast=True):  # a dinghy on its trolley, her stern let down near the grass, under a cover with her mast lying along her as its ridge
    m = Model(name); K, UP = 0.13, 0.075; h = Hull(long, beam, 0.88, (0.46, 0.42, 0.58), 0.12, 0.3, 2.3, 0.55); m.at = Matrix.Translation((0, 0, K)) @ Matrix.Rotation(-UP, 4, 'Y'); skin(m, h, 'white', 'white', 0.02, n=48); transom(m, h, 'white', 'white', 0.03)
    laid(m, h, lambda x: 0, lambda x: ridge * (0.55 + 0.45 * math.sin(math.pi * min(1, max(0, x / long)) ** 0.7)), lambda x, q: hang * (1 - 0.45 * max(0, x / long - 0.72) / 0.28), seed); r = random.Random(seed)
    for t in (0.12, 0.38, 0.64):  # cords from hem to hem under her
        pts = [off(h.at(t, v, 0.016)) for v in np.linspace(1 - hang / h.top(t), 0, 12)]; m.tube(pts + [(a, -b, c) for a, b, c in pts[::-1]], 0.005, 'cord', 6)
    m.at = Matrix(); jockey(m, h, K + 1.7 * UP, 1.7, long, 'galv'); return m.done(COVERS)
def cover1(): return cover('cover1', 0.17, 0.34, 3)
def cover2(): return cover('cover2', 0.07, 0.26, 8)
def cover3(): return cover('cover3', 0.24, 0.38, 15)

def tarped():  # a cabin boat on a two-wheeled trailer, a big blue tarpaulin thrown over her and hanging in points (P777, the left end of the row)
    m = Model('tarped'); K = 0.5; h = Hull(4.7, 1.9, 0.9, (0.75, 0.72, 0.95), 0.15, 0.5, 2.3, 0.6); m.at = Matrix.Translation((0, 0, K)); skin(m, h, 'navy', 'white', 0.03, n=50); transom(m, h, 'navy', 'white', 0.04); b = [off(h.at(0, v, 0.0), 1) for v in (0.25, 0.97)]; m.slab([(-0.006, -0.3, b[0][2]), (-0.006, 0.3, b[0][2]), (-0.006, 0.34, b[1][2]), (-0.006, -0.34, b[1][2])], (-0.008, 0, 0), 'white', 0.003)
    top = lambda x: float(np.interp(x, [0.0, 0.5, 1.5, 1.9, 2.9, 3.4, 4.7], [0.12, 0.2, 0.34, 0.50, 0.50, 0.22, 0.05])); point = lambda x, c, w, d: d * max(0, 1 - abs(x - c) / w)
    rows = laid(m, h, lambda x: 0, top, lambda x, q: 0.50 + (point(x, 0.75, 0.45, 0.52) + point(x, 3.6, 0.6, 0.2) if q < 0 else point(x, 1.1, 0.5, 0.4) + point(x, 3.2, 0.5, 0.3)) - 0.28 * max(0, 1 - x / 0.4), 4, x0=0.10, deep=0.075, sag=0.07, fold=0.09, loose=0.05); m.at = Matrix()
    light_trailer(m, h, K); return m.done({**COVERS, 'navy': L.gloss((0.02, 0.03, 0.12), 0.3, 0.3, 0.3), 'mud': L.rubber, 'roller': L.black, 'lamp': L.gloss((0.4, 0.02, 0.02), 0.1, 0.1, 0.1), 'blue': L.galv, 'rust': L.rust, 'strap': L.black, 'red': L.gloss((0.4, 0.02, 0.02), 0.1, 0.1, 0.1)})

def netted():  # the biggest, against the hedge: a grey-white hull with pale green netting over all that is in her
    m = Model('netted'); K = 0.62; h = Hull(5.6, 2.1, 0.88, (0.85, 0.82, 1.1), 0.2, 0.6, 2.3, 0.6); m.at = Matrix.Translation((0, 0, K)); skin(m, h, 'pale', 'white', 0.03, n=50); transom(m, h, 'pale', 'white', 0.04); lumps = lambda x: float(np.interp(x, [0, 0.6, 0.95, 1.5, 2.3, 2.8, 3.4, 4.9, 5.6], [0.1, 0.3, 0.36, 0.2, 0.5, 0.56, 0.3, 0.22, 0.05]))
    laid(m, h, lambda x: 0, lumps, lambda x, q: 0.46 + 0.1 * math.sin(x * 2.1 + q), 6, x0=-0.06, deep=0.05, sag=0.10, fold=0.07, mat='net'); m.at = Matrix()
    for x in (0.9, 3.4): m.beam((x, -0.75, 0.2), (x, 0.75, 0.2), 0.22, 0.4, 'timber'); m.beam((x, -0.6, 0.48), (x, 0.6, 0.48), 0.16, 0.14, 'timber')
    return m.done({**COVERS, 'pale': L.gloss((0.5, 0.52, 0.52), 0.5, 0.3, 0.3), 'net': L.cloth((0.16, 0.36, 0.27))})

class Chine:  # a flat-floored dinghy of plywood: half breadth and height of the gunwale, the chine and the keel along her
    def __init__(s, long, beam): s.L, s.B = long, beam / 2
    def lines(s, t):
        g = s.B * (1 - 0.2 * max(0, 1 - t / 0.5) ** 2) * max(0.0, 1 - max(0, (t - 0.42) / 0.58) ** 2.4); c = g * 0.8 * max(0, 1 - max(0, (t - 0.5) / 0.5) ** 2.2); H = 0.5 + 0.05 * (1 - t) ** 2 + 0.2 * max(0, (t - 0.35) / 0.65) ** 2; k = 0.03 * (1 - t) + 0.3 * max(0, (t - 0.55) / 0.45) ** 2.2; ck = k + 0.12 + 0.12 * max(0, (t - 0.5) / 0.5) ** 1.5; return (t * s.L, 0.008, k), (t * (s.L + 0.05), max(0.01, c), min(ck, H - 0.02)), (t * (s.L + 0.14), max(0.012, g), H)
def bluedinghy():  # light blue, white along the gunwale and inside, on her keel on the grass
    m = Model('bluedinghy'); h = Chine(4.0, 1.55); ts = np.linspace(0, 1, 46); dig = 0.06; m.at = Matrix.Translation((0, 0, -0.04)) @ Matrix.Rotation(0.13, 4, 'X')
    for q in (1, -1):
        for k in (0, 1): m.sheet([[(lambda a, b: (a[0] + (b[0] - a[0]) * u, q * (a[1] + (b[1] - a[1]) * u + 0.018 * math.sin(math.pi * u) * k), a[2] + (b[2] - a[2]) * u))(h.lines(t)[k], h.lines(t)[k + 1]) for u in np.linspace(0, 1, 6)] for t in ts], 'dye', 0.012, flip=q > 0); m.sheet([[(lambda a, b: (a[0] * 0.985 + 0.02, q * max(0, a[1] + (b[1] - a[1]) * u - 0.02), a[2] + (b[2] - a[2]) * u + (0.016 if k == 0 else 0)))(h.lines(t)[k], h.lines(t)[k + 1]) for u in np.linspace(0, 1, 6)] for t in ts], 'white', 0, flip=q < 0)
        g = [h.lines(t)[2] for t in ts]; m.sheet([[(p[0] - 0.01, q * (p[1] + a), p[2] + b) for a, b in ((-0.035, -0.012), (0.03, -0.012), (0.034, 0.004), (0.03, 0.018), (-0.035, 0.018), (-0.035, -0.012))] for p in g], 'white', 0.0, flip=q > 0)
    a, b, c = h.lines(0); m.slab([(0, -c[1], c[2]), (0, -b[1], b[2]), (0, 0, a[2]), (0, b[1], b[2]), (0, c[1], c[2])], (0.022, 0, 0), 'dye', 0.003)
    for t0, t1, z in ((0.03, 0.12, 0.36), (0.36, 0.44, 0.34), (0.62, 0.7, 0.38)): half = lambda t: h.lines(t)[2][1] * 0.9; m.slab([(t0 * 4, -half(t0), z), (t1 * 4.02, -half(t1), z), (t1 * 4.02, half(t1), z), (t0 * 4, half(t0), z)], (0, 0, 0.02), 'white', 0.004)
    m.beam((1.0, 0, 0.09), (1.9, 0, 0.09), 0.09, 0.2, 'white')
    return m.done({'dye': L.gloss(DYE, 0.3, 0.15, 0.2, (0.45, 0.45, 0.42), 0.3), 'white': L.white})

def keelup():  # a dinghy lying keel up: her sheer runs down to a pointed bow, she stands on that and her stern's corners, with a long keel and bilge strips
    m = Model('keelup'); h = Hull(3.9, 1.5, 0.84, (0.5, 0.42, 0.74), 0.17, 0.55, 2.0, 0.62); K = 0.8; m.at = Matrix.Translation((0, 0, K)) @ Matrix.Rotation(math.pi, 4, 'X') @ Matrix.Rotation(0.03, 4, 'Y')
    skin(m, h, 'paint', 'inside', 0.02, strakes=0, n=60); transom(m, h, 'paint', 'inside', 0.03)
    for q in (1, -1):
        rail(m, h, 0.02, 'rail', q, dz=-0.004, out=0.014)
        for v in (0.3, 0.5): m.tube([off(h.at(t, v, 0.01), q) for t in np.linspace(0.03, 0.66, 30)], 0.012, 'paint', 8)
    stem = [(h.at(1, v).x - 0.004, 0, h.at(1, v).z) for v in np.linspace(0, 1, 26)]; m.tube(stem, 0.022, 'paint', 10); low = [h.at(t, 0) for t in np.linspace(0, 0.99, 30)]
    m.slab([(p.x, -0.016, p.z - 0.045 * min(1, (1 - p.x / 3.9) * 5)) for p in low] + [(p.x, -0.016, p.z + 0.01) for p in low[::-1]], (0, 0.032, 0), 'paint', 0.005)
    m.at = Matrix(); m.beam((0.5, -0.9, 0.09), (0.45, 0.9, 0.1), 0.13, 0.17, 'timber'); m.beam((2.6, -0.8, 0.12), (2.7, 0.8, 0.11), 0.14, 0.22, 'timber')
    return m.done({'paint': L.gloss(DYE, 0.3, 0.12, 0.25, (0.5, 0.48, 0.42), 0.32), 'inside': L.inside((0.5, 0.5, 0.47)), 'rail': L.timber, 'timber': L.timber})

def openboat():  # white and open, one black outboard tipped up on her stern, on a light trailer against the hedge
    m = Model('openboat'); K = 0.5; h = Hull(4.3, 1.7, 0.88, (0.62, 0.58, 0.85), 0.14, 0.5, 2.3, 0.6); m.at = Matrix.Translation((0, 0, K)); skin(m, h, 'white', 'inside', 0.03, strakes=5, step=0.008, n=56); transom(m, h, 'white', 'inside', 0.045, dip=0.08)
    for q in (1, -1): rail(m, h, 0.02, 'grey', q, dz=0.004, out=0.014)
    for x0, x1, z in ((0.1, 0.5, 0.4), (1.7, 2.0, 0.4), (2.9, 3.3, 0.46)): m.sheet([[(x, width(h, x, z, 0.03) * w, z) for w in np.linspace(-1, 1, 9)] for x in np.linspace(x0, x1, 5)], 'inside', 0.02, flip=False)
    m.at = Matrix.Translation((-0.02, 0, K + h.top(0) - 0.05)) @ Matrix.Rotation(-0.9, 4, 'Y'); outboard(m); m.at = Matrix(); light_trailer(m, h, K)
    return m.done({'white': L.white, 'inside': L.inside((0.6, 0.6, 0.56)), 'grey': L.gloss((0.25, 0.26, 0.27), 0.3, 0.2, 0.2), 'black': L.dullblack, 'cowl': L.dullblack, 'galv': L.galv, 'rubber': L.rubber, 'timber': L.timber, 'steel': L.steel, 'rust': L.rust, 'decal': L.white, 'strap': L.black, 'lamp': L.gloss((0.4, 0.02, 0.02), 0.1, 0.1, 0.1), 'roller': L.black, 'red': L.gloss((0.4, 0.02, 0.02), 0.1, 0.1, 0.1), 'blue': L.galv, 'mud': L.rubber})

def airboat():  # a small white inflatable, half let down, its oars lying in it
    m = Model('airboat'); r = random.Random(3); ring = []; n = 72
    for k in range(n + 1):
        a = 2 * math.pi * k / n; c, s = math.cos(a), math.sin(a); x, y = 0.8 * math.copysign(abs(c) ** 0.7, c) + 0.12 * max(0, c) ** 4, 0.44 * math.copysign(abs(s) ** 0.75, s); f = 0.72 + 0.16 * math.sin(a * 3 + 1) + 0.08 * math.sin(a * 7); ring.append(((x, y, 0.13 * f + 0.02), 0.15 * f, V((c, s, 0)).normalized()))
    m.sheet([[tuple(V(p) + d * (math.cos(g) * q) + V((0, 0, math.sin(g) * q * 0.86 + 0.008 * math.sin(g * 5 + k * 0.9)))) for g in np.linspace(0, 2 * math.pi, 17)] for k, (p, q, d) in enumerate(ring)], 'pvc', flip=False)
    m.sheet([[(0.76 * u * (1.0), 0.42 * w, 0.05 + 0.012 * math.sin(u * 14) + 0.01 * math.sin(w * 9 + u * 5)) for w in np.linspace(-1, 1, 12)] for u in np.linspace(-1, 1, 26)], 'pvc', 0.004, flip=False)
    m.sheet([[tuple(V(p) + d * (q * math.cos(g)) * 1.02 + V((0, 0, q * 0.86 * math.sin(g) * 1.02))) for g in (-0.25, 0.0, 0.2)] for p, q, d in ring], 'navy', 0, flip=False)
    for (a, b) in (((-0.75, 0.3, 0.3), (0.85, -0.12, 0.27)), ((-0.6, -0.34, 0.3), (0.95, 0.1, 0.31))):
        a, b = V(a), V(b); d = (b - a).normalized(); m.tube([a, b], 0.017, 'oar', 10); s = d.cross(V((0, 0, 1))).normalized(); m.slab([a - s * 0.03, a - d * 0.1 - s * 0.075, a - d * 0.42 - s * 0.07, a - d * 0.42 + s * 0.07, a - d * 0.1 + s * 0.075, a + s * 0.03], (0, 0, 0.01), 'oar', 0.003)
    return m.done({'pvc': L.gloss((0.6, 0.61, 0.6), 0.25, 0.2, 0.05, rough=0.4), 'navy': L.gloss((0.03, 0.04, 0.12), 0.2, 0.2, 0.05), 'oar': L.white})

def sailboards():  # two short boards to be towed on, stood on end against the trailer: a blue one edged white, leaning over, and a white and purple one with its foot straps
    m = Model('sailboards'); half = lambda t: 0.235 * (math.sin(math.pi * min(1, 0.10 + 0.80 * t)) ** 0.5)
    for (x, y, lean, tilt, a, b, l, side) in ((0.0, 0.0, 0.28, 0.38, 'white', 'white', 1.35, 1), (0.66, -0.12, 0.16, -0.04, 'white', 'purple', 1.42, -1)):
        m.at = Matrix.Translation((x, y, 0.02)) @ Matrix.Rotation(tilt, 4, 'Y') @ Matrix.Rotation(-lean, 4, 'X')
        edge = lambda t: min(1, 9 * t + 0.25, 9 * (1 - t) + 0.25)
        for d, look in ((-0.022, a), (0.022, b)): m.sheet([[(half(t) * u, d * (1 - abs(u) ** 5) * edge(t), t * l) for u in np.linspace(-1, 1, 15)] for t in np.linspace(0, 1, 40)], look, 0, flip=d < 0)
        for d in (-0.0245, 0.0245): m.sheet([[(half(t) * u * 0.74, d * edge(t), t * l) for u in np.linspace(-1, 1, 9)] for t in np.linspace(0.07, 0.92, 24)] if side > 0 else [[(half(t) * u * 0.8, d * edge(t), t * l) for u in np.linspace(-1, 1, 9)] for t in np.linspace(0.62, 0.95, 14)], 'blue' if side > 0 else 'purple', 0, flip=d < 0)
        if side < 0:
            for t in (0.33, 0.66):
                m.slab([(-0.12, -0.026, t * l - 0.06), (0.12, -0.026, t * l - 0.06), (0.12, -0.026, t * l + 0.06), (-0.12, -0.026, t * l + 0.06)], (0, -0.012, 0), 'black', 0.004)
                for dz in (-0.03, 0.03): m.sheet([[(0.11 * math.cos(g), -0.03 - 0.10 * math.sin(g), t * l + dz + w) for w in (-0.022, 0.022)] for g in np.linspace(0, math.pi, 14)], 'black', 0.008)
    m.at = Matrix(); return m.done({'blue': L.gloss((0.02, 0.04, 0.2), 0.2, 0.2, 0.15), 'white': L.white, 'purple': L.gloss((0.24, 0.16, 0.42), 0.3, 0.3, 0.1), 'black': L.black})

def bigheap():  # the heap at the right of the row: pallets, long timbers and spars one over another, some of them sound, most of them not
    m = Model('bigheap'); r = random.Random(21)
    for k in range(7):  # pallets lying about at all angles
        t = r.uniform(-0.6, 0.6); u, v = V((math.cos(t), math.sin(t), r.uniform(-0.12, 0.12))).normalized(), V((-math.sin(t), math.cos(t), r.uniform(-0.1, 0.1))).normalized(); c = V((r.uniform(-1.5, 1.6), r.uniform(-0.8, 0.8), 0.06 + 0.075 * k))
        for a in (-0.5, 0, 0.5): m.beam(c + v * a - u * 0.6, c + v * a + u * 0.6, 0.095, 0.09, 'old')
        for a in np.linspace(-0.55, 0.55, 7): (m.beam(c + u * a - v * 0.55 + V((0, 0, 0.055)), c + u * a + v * 0.55 + V((0, 0, 0.055)), 0.095, 0.018, r.choice(('plank', 'new', 'old'))) if r.random() > 0.2 else None)
    for k in range(46):
        t = r.gauss(0.1, 0.3) + (math.pi / 2 if r.random() < 0.15 else 0); l = r.uniform(1.2, 3.4); x, y = r.uniform(-1.7, 1.7), r.uniform(-1.0, 1.0); z = 0.2 + 0.009 * k + 0.12 * (1 - abs(y)) + r.uniform(0, 0.05); d = V((math.cos(t), math.sin(t), r.uniform(-0.09, 0.09))) * l / 2; a, b = V((x, y, z)) - d, V((x, y, z)) + d; a.z, b.z = max(0.04, a.z), max(0.04, b.z)
        m.beam(a, b, r.uniform(0.05, 0.2), r.uniform(0.02, 0.06), r.choice(('plank', 'old', 'red', 'plank', 'new')), (r.uniform(-0.3, 0.3), r.uniform(-0.3, 0.3), 1))
    for a, b, w, q in (((-2.6, -0.5, 0.35), (2.4, 0.5, 0.95), 0.04, 'spar'), ((-2.3, -0.2, 0.3), (2.7, 0.75, 0.85), 0.035, 'spar'), ((-2.0, 0.6, 0.5), (1.9, -0.3, 0.72), 0.03, 'galv')): m.tube([a, b], w, q, 12)
    m.slab([(-1.9, 0.5, 0.62), (-0.9, 0.85, 0.75), (-0.8, 0.55, 0.78), (-1.6, 0.2, 0.66)], (0, 0, 0.02), 'white', 0.006)
    return m.done({'plank': L.silver(1.5), 'old': L.silver(0.9), 'new': L.sawn if hasattr(L, 'sawn') else L.silver(2.0), 'red': L.timber, 'spar': L.gloss((0.2, 0.085, 0.04), 0.4, 0.3, 0.4), 'galv': L.galv, 'white': L.white})

ALL = {f.__name__: f for f in (cover1, cover2, cover3, tarped, netted, bluedinghy, keelup, openboat, airboat, sailboards, bigheap)}
if __name__ == '__main__':
    for name in sys.argv[1].split(','):
        o = ALL[name]()
        if 'look' in sys.argv: picture(o, f'/tmp/s/{name}.png', (7.5, 5.5, 3.6) if name not in ('airboat', 'sailboards') else (2.6, -3.4, 2.0), (1.9 if name not in ('airboat', 'bigheap', 'sailboards') else 0, 0, 0.6), 50, 900, 600)
        else: bake(o, int(os.environ.get('SIZE', 2048)))
