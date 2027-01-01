# Hustler, SC66, a fishing boat that lay at Higher Town Quay on St Martin's. One photograph, from the hill behind the quay on 1 October 1993 (John Luxton, flickr.com/photos/jhluxton/46249212884); she is in neither list of fishing vessels we have (2017, 2026), so her length is not on paper.
# The camera's place was known from the quay and the land round it, and her length from the quay she lies against: her port side can only be just clear of its face, about 60 m off, which makes her 9.4 m long, give or take 0.3 m. Everything else was worked out with her from the rail, the dark band, the water's edge, the stem and the corners of her wheelhouse: 1 pixel, about 3 cm.
# Measured: her starboard side above the water, wheelhouse, windows, roof, mast, stays, boom, flags, letters. Judged: her port side (taken as the starboard), her stern, deck and wheelhouse inside, the colour of her bottom, and how far across the boat each thing on deck stands. The people aboard are left out. x runs from her stern to her bow, y to port, 0 is the water. Everything below is a little too big, as if she lay further off; K brings her to her true size at the end.
from karenza import *
K, O = 0.93, 0.03; X = [0, .6, 1.2, 2, 3, 4, 5, 6, 7, 7.8, 8.5, 9.1, 9.6, 9.95]
TOP_Y = [1.29, 1.388, 1.479, 1.579, 1.654, 1.665, 1.653, 1.574, 1.399, 1.174, .91, .628, .353, .137]; TOP_Z = [.892, .883, .875, .868, .872, .898, .957, 1.056, 1.206, 1.368, 1.544, 1.724, 1.895, 2.027, 2.111]
BX = [.067, .6, 1.2, 2, 3, 4, 5, 6, 7, 7.8, 8.5, 9.1, 9.5]; BY = [1.13, 1.20, 1.27, 1.345, 1.40, 1.41, 1.395, 1.315, 1.15, .945, .70, .435, .235]
S = Shape(X, [y * 0.985 - O for y in TOP_Y], [z - 0.156 for z in TOP_Z], [y - O for y in TOP_Y], TOP_Z, BX, BY, [0, 0], (9.915, 10.12, 10.158), [0, .9, 4, 7.5, 8.9, 9.5, 9.8, 9.915], [-1.05, -1.05, -.98, -.86, -.74, -.55, -.2, .5], [0, 1.4, 3.6, 5.8, 7.4, 8.7, 9.5, 9.915], [-.06, -.30, -.52, -.60, -.58, -.46, -.18, .5])
S.bz = Curve([0.067, 2, 5, 6.4, 7.2, 8, 9, 9.915], [-.07, -.08, -.07, -.04, .07, .19, .351, .5])  # her pale bottom shows as a wedge that rises to the stem
F, FORE, HW, A, B = 0.30, 9.62, 0.843, 6.49, 8.70; gun = lambda x: float(S.gy(x)); rail = lambda x: float(S.gz(x)); FD = lambda x: rail(x) - 0.34
LO, HI, T = (lambda x: 1.70 + .047 * (x - 6.58)), (lambda x: 2.15 + .058 * (x - 6.58)), (lambda x: 2.23 + .05 * (x - 6.49))

def decks(m):
    xs = np.linspace(6.7, 9.75, 26); m.sheet([[(x, t * within(S, x, FD(x), max(0.02, gun(x) - 0.10)), FD(x) + 0.02 * (1 - t * t)) for t in np.linspace(-1, 1, 9)] for x in xs], 'deck', smooth=True)
    g, h = within(S, 6.7, F + .02, gun(6.7) - .1), within(S, 6.7, FD(6.7), gun(6.7) - .10); m.slab([(6.7, -g, F), (6.7, g, F), (6.7, h, FD(6.7) + .005), (6.7, -h, FD(6.7) + .005)], (0.03, 0, 0), 'inside', 0)
    b = [V((x, max(0.0, gun(x) + 0.02), rail(x) + 0.008)) for x in np.linspace(9.5, 10.15, 14)]; m.sheet([[V((p.x, p.y * t, p.z + 0.004)) for t in np.linspace(-1, 1, 5)] for p in b], 'belt', smooth=False)
    # the stem: a varnished edge down it, and its dark head standing over the rail
    path = [S.side(1, t) for t in np.linspace(0, 1, 9)] + [V((10.158, 0, 2.11))]
    for p, q in zip(path, path[1:]): m.beam(p + V((0.005, 0, 0)), q + V((0.005, 0, 0.004)), 0.06, 0.035, 'stem', (0, 1, 0))
    m.beam((10.11, 0, 1.98), (10.135, 0, 2.15), 0.085, 0.11, 'stem', (0, 1, 0)); m.box((10.065, 10.205), (-0.055, 0.055), (2.13, 2.235), 'dark', 0.03)
    # samson post with a rope round it, a cleat on each side
    m.beam((9.25, 0, 1.35), (9.25, 0, 2.02), 0.12, 0.12, 'stem', (1, 0, 0)); m.tube([(9.25, -0.17, 1.92), (9.25, 0.17, 1.92)], 0.015, 'steel', 10)
    for k in range(4): m.tube([(9.25 + 0.10 * math.cos(t), 0.10 * math.sin(t), 1.74 + 0.028 * k + 0.008 * math.sin(2 * t + k)) for t in np.linspace(0, 6.2832, 22)], 0.014, 'hemp', 7)
    coil(m, V((8.95, 0.22, FD(8.95) + 0.05)), 0.17, 5, (0, 0, 1), 0.8, 'hemp')
    for x, l in ((8.9, 0.24), (0.55, 0.24)):
        for q in (1, -1): y = q * (gun(x) - 0.02); z = rail(x) + 0.016; [m.box((x + d - 0.02, x + d + 0.02), (y - 0.018, y + 0.018), (z, z + 0.05), 'steel', 0.006) for d in (-0.05, 0.05)]; m.tube([(x - l / 2, y, z + 0.06), (x + l / 2, y, z + 0.06 + 0.1 * l * (x > 5))], 0.015, 'steel', 8)
    # the hatch over her engine and a hatch in the after deck
    m.box((4.75, 6.3), (-0.50, 0.42), (F, F + 0.42), 'grey', 0.03); m.box((4.72, 6.33), (-0.53, 0.45), (F + 0.42, F + 0.46), 'deck', 0.012); m.box((0.35, 0.85), (-0.35, 0.35), (F, F + 0.05), 'grey', 0.012)
    for q in (1, -1):  # freeing ports
        for x in (2.3, 4.4): m.slab([flip(V((x + a, 0, 0)) + V((0, float(S.ly(x + a)) + 0.006, 0.60 + h)), q) for a, h in ((-.15, -.035), (.15, -.035), (.15, .035), (-.15, .035))][::-q], (0, q * 0.008, 0), 'black', 0.004)

def cabin(m):
    w, t = HW, 0.035; ed = [A, 7.01, 7.57, 8.13, B]; wins = [(6.585, 6.915), (7.11, 7.47), (7.66, 8.01), (8.24, 8.60)]
    for q in (1, -1):
        P = lambda x, z, o=0.0: V((x, q * (w + o), z)); r = (lambda c: c) if q < 0 else (lambda c: [c[1], c[0], c[3], c[2]]); a = lambda x: LO(x) - 0.07; b = lambda x: HI(x) + 0.03
        foot = lambda x, z: min(w, within(S, x, z, gun(x) - 0.10)) if z < rail(x) + 0.012 else w
        m.sheet([[V((x, q * foot(x, z), z)) for z in (lerp(FD(x), F, 1 - soft(x, 6.5, 6.9)), rail(x) + 0.011, rail(x) + 0.013, a(x))] for x in np.linspace(A, B, 14)], 'white', smooth=False, flip=q > 0); m.slab([P(A, b(A)), P(B, b(B)), P(B, T(B) + 0.04), P(A, T(A) + 0.04)][::-q], (0, -q * t, 0), 'white', 0)
        for (x0, x1), e0, e1 in zip(wins, ed, ed[1:]): wall(m, r([P(e0, a(e0)), P(e1, a(e1)), P(e1, b(e1)), P(e0, b(e0))]), r([P(x0, LO(x0)), P(x1, LO(x1)), P(x1, HI(x1)), P(x0, HI(x0))]), 0.06, t, seal=0.4)
        # the roof runs on aft over a half wall with an opening above its sill
        m.beam(P(6.10, T(6.1) - 0.30 - 0.14), P(A, T(A) - 0.30 - 0.14), 0.07, 0.05, 'white', (0, 0, 1)); m.beam(P(6.11, F), P(6.11, T(6.1)), 0.06, 0.05, 'white', (1, 0, 0)); m.slab([P(6.11, F, -0.02), P(A, F, -0.02), P(A, 1.18, -0.02), P(6.11, 1.18, -0.02)][::-q], (0, -q * 0.02, 0), 'grey', 0)
        m.box((A - 0.006, A + 0.05), sorted((q * (w - 0.05), q * (w + 0.004))), (F, T(A)), 'white', 0.006); m.box((B - 0.05, B + 0.004), sorted((q * (w - 0.05), q * (w + 0.004))), (rail(B) + 0.014, T(B) + .05), 'white', 0.006)
    # her front: three lights, and over them a white board leaning out
    z0, z1 = 1.86, 2.385
    for a, b, c, d in ((-w, -0.22, -0.575, -0.305), (-0.22, 0.22, -0.135, 0.135), (0.22, w, 0.305, 0.575)): wall(m, [(B, a, z0), (B, b, z0), (B, b, z1), (B, a, z1)], [(B, c, 1.93), (B, d, 1.93), (B, d, 2.335), (B, c, 2.335)], 0.06, t, seal=0.4)
    m.slab([(B, -w, rail(B) + .013), (B, w, rail(B) + .013), (B, w, z0), (B, -w, z0)], (-t, 0, 0), 'white', 0); g = gun(B) - 0.10; m.slab([(B, -g + .03, FD(B) - .05), (B, g - .03, FD(B) - .05), (B, g, rail(B) + .02), (B, -g, rail(B) + .02)], (-t, 0, 0), 'white', 0); m.slab([(B, -w, z1), (B, w, z1), (8.79, w + 0.01, 2.545), (8.79, -w - 0.01, 2.545)], (-t, 0, 0.01), 'white', 0); m.beam((8.785, -w - 0.015, 2.55), (8.785, w + 0.015, 2.55), 0.05, 0.03, 'white', (1, 0, 0)); m.sheet([[(x, y_, z) for y_ in (-w, w)] for x, z in ((8.5, 2.5), (8.79, 2.55))], 'white', smooth=False)
    for q in (1, -1): m.slab([(8.60, q * w, T(8.6)), (B + 0.01, q * w, 2.33), (8.79, q * (w + 0.01), 2.55), (8.56, q * (w - .06), 2.54)][::-q], (0, -q * 0.03, 0), 'white', 0)
    # the blue roof, its deep edge leaning in, long over the after deck
    lo = [(8.64, 0.0), (8.64, w + 0.03), (7.4, w + 0.045), (5.98, w + 0.03), (5.95, 0.0)]; hi = [(8.56, 0.0), (8.56, 0.74), (7.4, 0.74), (6.10, 0.73), (6.07, 0.0)]
    for q in (1, -1):
        a, b = [V((x, q * y, T(x))) for x, y in lo], [V((x, q * y, T(x) + 0.19)) for x, y in hi]; m.sheet([a, b], 'roof', smooth=False, flip=q < 0); m.sheet([b, [V((p.x, p.y * .5, p.z + .03)) for p in b], [V((p.x, 0, p.z + 0.04)) for p in b]], 'roof', smooth=False, flip=q < 0); m.sheet([a, [V((p.x, 0, p.z + 0.003)) for p in a]], 'white', smooth=False, flip=q > 0); m.tube(a, 0.012, 'roof', 8); m.tube(b, 0.011, 'roof', 8)
        m.box((8.30, 8.42), sorted((q * (w + 0.02), q * (w + 0.09))), (T(8.3) + 0.03, T(8.3) + 0.13), 'black', 0.012); m.turned([(0, 0.032), (0.01, 0.03)], (8.36, q * (w + 0.09), T(8.3) + 0.08), (0, q, 0), 'greenlight' if q < 0 else 'redlight', 16)
    # inside: sole, dash, wheel, a screen; her back has a way in to starboard and a light to port
    m.sheet([[(x, t_ * (within(S, x, F + .2, w - .05)), F + .04) for t_ in (-1, 1)] for x in np.linspace(A, 8.3, 8)], 'deck', smooth=False); m.box((8.28, 8.66), (-0.66, 0.66), (1.25, 1.74), 'inside', 0.02); m.box((8.28, 8.66), (-w + .05, w - .05), (1.60, 1.745), 'inside', 0.02); m.box((8.30, 8.48), (-0.15, 0.18), (1.74, 1.98), 'dark', 0.015); m.box((8.32, 8.5), (0.35, 0.62), (1.74, 1.90), 'dark', 0.015); c = V((8.18, -0.32, 1.62)); m.tube([c + V((0, 0.2 * math.cos(a), 0.2 * math.sin(a))) for a in np.linspace(0, 6.2832, 28)], 0.013, 'dark', 8); [m.tube([c + V((0.04, 0, 0)), c + V((0, 0.2 * math.cos(a), 0.2 * math.sin(a)))], 0.008, 'steel', 6) for a in (0.5, 2.6, 4.7)]
    m.box((A, A + 0.03), (0.0, w - 0.02), (F, 1.62), 'white', 0); m.box((A, A + 0.03), (0, w - 0.02), (2.12, T(A) + .01), 'white', 0); wall(m, [(A, w - 0.01, 1.62), (A, 0.0, 1.62), (A, 0.0, 2.12), (A, w - 0.01, 2.12)], [(A, w - 0.12, 1.68), (A, 0.12, 1.68), (A, 0.12, 2.07), (A, w - 0.12, 2.07)], 0.07, 0.03); m.box((A, A + 0.03), (-w + 0.02, -0.66), (F, T(A) + .01), 'white', 0); m.box((A, A + 0.03), (-0.66, 0.0), (2.14, T(A) + .01), 'white', 0)

def roof(m):
    R = lambda x: T(x) + 0.215
    # the radar on a raked post with a strut, a red cover at its foot, a round buoy, a white box behind the front board
    m.tube([(7.37, 0, R(7.37)), (7.19, 0, 3.42)], 0.045, 'pinkpost', 14); m.tube([(6.95, 0, R(6.95)), (7.24, 0, 3.05)], 0.016, 'steel', 8); m.turned([(0, 0.06), (0.03, 0.10), (0.06, 0.11), (0.062, 0)], (7.19, 0, 3.39), (0, 0, 1), 'dark', 24); m.turned([(0, 0.19), (0.015, 0.28), (0.05, 0.318), (0.12, 0.325), (0.125, 0.33), (0.135, 0.325), (0.22, 0.308), (0.26, 0.265), (0.28, 0.14), (0.285, 0)], (7.19, 0, 3.445), (0, 0, 1), 'marks', 44)
    for c, l, w, h, mat, sd in (((7.03, -0.06), 0.36, 0.26, 0.15, 'redcover', 2), ((6.25, -0.22), 0.36, 0.34, 0.10, 'bluecover', 5)):
        g = lambda u, v: V((c[0] + l * u, c[1] + w * v, R(c[0] + l * u) - 0.02 + h * max(0, (1 - abs(u) ** 3) * (1 - abs(v) ** 3)) ** 0.6 * (0.86 + 0.14 * math.sin(5 * u + sd) * math.cos(4 * v + sd)))); m.sheet([[g(u, v) for v in np.linspace(-1, 1, 15)] for u in np.linspace(-1, 1, 19)], mat, flip=True)
    buoy(m, (7.70, 0.02, R(7.7) + 0.11), 0.13, 'marks', (-0.8, -0.4, 0.2), 'pink'); m.box((8.30, 8.58), (-0.42, 0.10), (R(8.3) - 0.02, 2.77), 'marks', 0.03); m.box((8.29, 8.59), (-0.43, 0.11), (2.70, 2.715), 'grey', 0.004); m.turned([(0, 0.035), (0.11, 0.04), (0.17, 0.075), (0.175, 0.06)], (8.10, 0.22, 2.66), (1, 0, 0), 'redcover', 18); m.tube([(8.14, 0.22, R(8.1) - .02), (8.14, 0.22, 2.63)], 0.012, 'steel', 8)
    # the aerial on its stand with a ball at its foot, and a bar with two lamps
    m.tube([(8.02, 0, R(8.0)), (8.02, 0, 3.10)], 0.022, 'dark', 10); m.tube([(8.0, -0.30, 2.92), (8.0, 0.30, 2.92)], 0.014, 'dark', 8); [lamp(m, (8.05, y, 2.92), (1, 0, -0.1), 0.055, 0.09, 'dark') for y in (-0.28, 0.28)]; m.turned([(-0.09, 0.0), (-0.078, 0.045), (-0.04, 0.08), (0, 0.09), (0.04, 0.08), (0.078, 0.045), (0.09, 0.018)], (8.02, 0, 3.17), (0, 0, 1), 'marks', 24); m.turned([(0, 0.016), (0.3, 0.015), (0.32, 0.009), (1.25, 0.004)], (8.02, 0, 3.32), (-0.05, 0, 1), 'marks', 8)

def rig(m):
    at = lambda z: V((1.135 - 0.0557 * (z - F), 0, z)); m.turned([(0, 0.085), (0.9, 0.082), (3.0, 0.074), (6.3, 0.060), (6.66, 0.056)], at(F), (-0.0557, 0, 1), 'mast', 22); up = at(7.0); m.turned([(0, 0.058), (0.9, 0.05), (1.3, 0.042), (1.36, 0.02), (1.37, 0.0)], up, (-0.0557, 0, 1), 'marks', 18); m.box((1.02, 1.25), (-0.16, 0.16), (F, F + 0.10), 'grey', 0.01)
    for z in (6.72, 7.05, 7.25): m.turned([(0, 0.066), (0.02, 0.07), (0.05, 0.07), (0.07, 0.066)], at(z), (-0.0557, 0, 1), 'steel', 18)
    c = at(7.84); m.tube([c + V((-0.17, 0, 0.01)), c + V((0.14, 0, 0.0))], 0.014, 'dark', 8); m.turned([(-0.05, 0.03), (-0.045, 0.055), (0.05, 0.055), (0.055, 0.03)], c + V((-0.17, 0, 0.05)), (0, 0, 1), 'dark', 16); m.turned([(-0.04, 0.03), (-0.035, 0.045), (0.04, 0.045), (0.045, 0.0)], c + V((0.13, 0, 0.05)), (0, 0, 1), 'glasslamp', 16); m.turned([(0, 0.008), (0.55, 0.003)], at(8.33), (-0.05, 0, 1), 'dark', 6)
    hd = at(7.03); m.tube([hd, (6.62, 0, 2.66)], 0.021, 'whiterope', 8); m.turned([(0, 0.03), (0.02, 0.035), (0.06, 0.02)], (6.62, 0, 2.60), (0, 0, 1), 'steel', 12)
    for q in (1, -1):
        for x in (1.20, 0.72)[:2 if q < 0 else 1]: y = gun(x) + 0.005; z = rail(x); m.tube([at(6.95), (x, q * y, z + 0.32)], 0.017, 'whiterope', 8); m.tube([(x, q * y, z + 0.36), (x, q * (y + .03), z - 0.10)], 0.014, 'steel', 8); m.box((x - 0.02, x + 0.02), sorted((q * (y + 0.02), q * (y + 0.035))), (z - 0.14, z - 0.01), 'steel', 0.003)
    # one long pole from her mast to the wheelhouse roof; aft, a boom over her stern with a pale sail rolled on it
    m.tube([(1.02, -0.10, 2.46), (4.2, -0.06, 2.46), (7.3, 0, 2.52)], 0.026, 'marks', 12); m.tube([(4.62, -0.5, 2.21), (6.3, -0.5, 2.50)], 0.034, 'marks', 12); m.tube([(4.66, -0.5, 2.19), (4.66, -0.5, F + .4)], 0.02, 'steel', 8)
    a, b = V((1.0, 0, 2.47)), V((-1.66, 0, 2.66)); m.tube([a, b], 0.028, 'marks', 12); m.turned([(-0.05, 0.10), (0.05, 0.10)], at(2.47), (0, 0, 1), 'steel', 20)
    rows = []
    for u in np.linspace(0.45, 0.99, 40): p = a.lerp(b, u); w = 0.055 + 0.030 * soft(u, 0.45, 0.8) + 0.012 * abs(math.sin(u * 30)); rows.append([p + V((0, w * math.cos(t) * (1 + .1 * math.sin(4 * t + u * 20)), 0.05 + w * 1.15 * math.sin(t) * (1 + .1 * math.sin(3 * t - u * 25)))) for t in np.linspace(0, 2 * math.pi, 21)])
    m.sheet(rows, 'palesail', flip=True); [m.sheet([[sum(r, V()) / len(r) for _ in r], r], 'palesail', smooth=False, flip=k > 0) for k, r in enumerate((rows[0], rows[-1]))]
    for u in (0.52, 0.64, 0.76, 0.88, 0.96): p = a.lerp(b, u) + V((0, 0, 0.045)); m.tube([p + V((0, 0.105 * math.cos(t), 0.12 * math.sin(t))) for t in np.linspace(0, 6.2832, 20)], 0.007, 'hemp', 6)

def dan(m, foot, tip, mat, size=(0.42, 0.34), other=None, n=0):  # a marker for her nets: a pole with its flag
    a, b = V(foot), V(tip); d = b - a; m.tube([a, b + d.normalized() * 0.05], 0.014, 'pole', 8); u = d.normalized(); L_, H_ = size
    f = lambda s, t: b - u * (H_ * t) + V((-L_ * s * 0.75, -L_ * s * 0.25, -abs(L_) * s * (0.45 + .2 * s))) + V((0.0, 0.045 * math.sin(6 * s + 2 * t + n) * s, 0))
    for o in (0, 1): m.sheet([[f(s, t) + V((0, 0.003 * (1 - 2 * o), 0)) for t in np.linspace(0, 1, 9)] for s in np.linspace(0, 1, 11)], mat, flip=o > 0, face=(lambda i, j: other if i >= 5 else mat))if other else m.sheet([[f(s, t) + V((0, 0.003 * (1 - 2 * o), 0)) for t in np.linspace(0, 1, 9)] for s in np.linspace(0, 1, 11)], mat, flip=o > 0)

def gear(m):
    dan(m, (0.74, -1.0, F + .2), (0.39, -1.0, 4.50), 'claret', (0.26, 0.38), n=1); dan(m, (2.30, 0.5, F + .1), (1.88, 0.5, 3.93), 'flagwhite', (-0.55, 0.34), 'flagred', n=2); dan(m, (2.02, 0.5, F + .1), (2.79, 0.5, 4.42), 'flagblack', (0.26, 0.40), n=3); [m.tube([(x, 0.56, F + .1), (x + d, 0.52, z)], 0.013, 'pole', 8) for x, d, z in ((2.22, 0.02, 3.15), (2.36, 0.08, 3.0))]
    m.turned([(0, 0.17), (0.45, 0.19), (0.46, 0.17), (0.44, 0.16), (0.1, 0.15), (0.1, 0)], (2.2, 0.52, F), (0, 0, 1), 'bluetub', 24)
    # a red buoy on a staff at her quarter, two pink ones on the rail
    buoy(m, (0.22, -0.72, 1.95), 0.20, 'redbuoy', (0, 0, -1), 'redbuoy'); m.tube([(0.22, -0.72, 1.72), (0.12, -0.72, F)], 0.016, 'pole', 8)
    for x, r in ((0.93, 0.14), (1.50, 0.095)): buoy(m, (x, -gun(x) + 0.0, rail(x) + 0.02 + r), r, 'pink', (0.5, 0.6, 0.5), 'pink')
    # a big board stood on her starboard rail, where the pots come aboard
    y = lambda x: -gun(x) + 0.02; B_ = [(3.72, 0.885), (5.25, 0.99), (5.25, 1.555), (3.72, 1.275)]; m.slab([(x, y(x), z) for x, z in B_], (0, 0.025, 0), 'ply', 0.004); [m.beam((x, y(x) + 0.05, F + .3), (x, y(x) + 0.05, z), 0.05, 0.05, 'ply', (1, 0, 0)) for x, z in ((3.95, 1.25), (5.0, 1.45))]
    for x in (4.15, 4.75): m.turned([(0, 0.02), (0.006, 0.018), (0.008, 0)], (x, y(x) - 0.001, 1.12), (0, -1, 0), 'steel', 12)
    # the trough the nets run over, pale green, on trestles; nets and rope heaped aft of it
    prof = [(-0.20, 0.16), (-0.19, 0.17), (-0.15, 0.02), (0.15, 0.02), (0.19, 0.17), (0.20, 0.16), (0.16, 0.0), (-0.16, 0.0), (-0.20, 0.16)]; m.sheet([[(x, -0.75 + a, 1.04 + 0.02 * (x - 2) + b) for a, b in prof] for x in np.linspace(1.9, 3.75, 9)], 'trough', smooth=False); [m.beam((x, -0.75 + d, F), (x, -0.75 + d * .7, 1.06), 0.05, 0.04, 'pole', (1, 0, 0)) for x in (2.1, 3.5) for d in (-0.15, 0.15)]
    tub(m, 1.42, -0.70, 1.02, 0.72, F, 0.46, 'bluetub'); heap(m, 1.42, -0.70, F + 0.44, 0.52, 0.40, 0.58, ('tannet', 'hemp', 'tannet', 'whiterope'), 9, 150); heap(m, 1.55, 0.65, F, 0.6, 0.5, 0.5, ('net', 'greenrope', 'netline', 'hemp'), 4, 90)
    heap(m, 0.50, -0.55, F, 0.32, 0.45, 0.85, ('tancloth', 'hemp', 'tannet'), 7, 46)
    # the net hauler amidships under a blue cover, and the white hose that comes from it
    c = V((3.87, 0.30, 0)); sec = [(-1, 0.0), (-1, 0.5), (-0.97, 0.84), (-0.80, 0.97), (-0.35, 1.03), (0.35, 1.03), (0.80, 0.97), (0.97, 0.84), (1, 0.5), (1, 0.0)]; rows = []
    for u in np.linspace(-1, 1, 22): k_ = (1 - abs(u) ** 6) ** 0.5 if abs(u) < 1 else 0; rows.append([c + V((0.66 * u + 0.015 * math.sin(9 * a + 4 * u), 0.46 * a * (0.90 + 0.10 * k_) * (1 + 0.03 * math.sin(8 * u + 5 * b)), 1.10 + 1.03 * b * (0.82 + 0.18 * k_) - 0.03 * math.sin(6 * u) * b)) for a, b in sec])
    m.sheet(rows, 'bluecover', flip=True); [m.sheet([[V((p.x, c.y + (p.y - c.y) * w, p.z)) for p in r] for w in (0, 1)], 'bluecover', smooth=False, flip=k > 0) for k, r in enumerate((rows[0], rows[-1]))]
    m.box((3.3, 4.45), (0.0, 0.6), (F, 1.14), 'grey', 0.03); hose(m, [(3.52, -0.22, 2.05), (3.48, -0.42, 1.85), (3.34, -0.58, 1.60), (3.05, -0.68, 1.42), (2.75, -0.74, 1.25), (2.3, -0.75, 1.15)], 0.022, 'whiterope')
    # the pot hauler: a post at the rail with its plate wheel; fish boxes, pots
    m.beam((4.72, -1.22, F), (4.72, -1.22, 1.36), 0.11, 0.11, 'grey', (1, 0, 0)); m.turned([(-0.06, 0.05), (-0.055, 0.19), (-0.02, 0.10), (0.02, 0.10), (0.055, 0.19), (0.06, 0.05)], (4.87, -1.20, 1.16), (1, 0, 0), 'steel', 32)
    tub(m, 2.95, 0.95, 0.75, 0.48, F, 0.34, 'redtub'); tub(m, 2.95, 0.95, 0.75, 0.48, F + 0.33, 0.30, 'bluetub'); tub(m, 0.45, 0.72, 0.6, 0.45, F, 0.34, 'bluetub'); tub(m, 5.55, 0.95, 0.75, 0.48, F, 0.34, 'bluetub'); coil(m, V((5.5, -0.05, F + 0.50)), 0.24, 7, (0, 0, 1), 0.9, 'hemp')

def paint():
    d = paints(); flat = lambda c, r=0.4, k=0.0: (lambda p: (c, r, k, 0.0)); cloth = lambda a, b, r=0.85: (lambda p: (p.mix(p.ramp(p.noise(2.2, 5), 0.35, 0.7), a, b), r, 0.0, p.m('MULTIPLY', p.noise(5, 4), 0.004)))
    d.update({'hull': L.gloss((0.215, 0.005, 0.013), 0.3, 0.12, 0.04, (0.34, 0.14, 0.12), 0.3), 'boot': L.gloss((0.50, 0.53, 0.54), 0.35, 0.35, 0.05, rough=0.5), 'foul': L.gloss((0.44, 0.47, 0.47), 0.4, 0.5, 0.1, (0.10, 0.13, 0.07), 0.7), 'belt': L.gloss((0.055, 0.080, 0.085), 0.35, 0.4, 0.06, (0.20, 0.18, 0.15), 0.5), 'trim': L.gloss((0.075, 0.105, 0.11), 0.4, 0.4, 0.08, (0.22, 0.20, 0.17), 0.55), 'inside': L.gloss((0.20, 0.24, 0.25), 0.4, 0.35, 0.06, rough=0.55), 'deck': L.gloss((0.22, 0.24, 0.24), 0.4, 0.4, 0.06, rough=0.75), 'stem': L.gloss((0.40, 0.20, 0.085), 0.35, 0.3, 0.08, (0.35, 0.28, 0.20), 0.4),
        'white': L.gloss((0.66, 0.68, 0.67), 0.3, 0.25, 0.05, (0.42, 0.33, 0.22), 0.35), 'roof': L.gloss((0.008, 0.045, 0.092), 0.2, 0.12, 0.05, (0.2, 0.25, 0.28), 0.55), 'mast': L.gloss((0.33, 0.245, 0.14), 0.3, 0.3, 0.06, (0.30, 0.26, 0.20), 0.45), 'pole': L.gloss((0.50, 0.49, 0.43), 0.3, 0.3, 0.05, rough=0.6), 'pinkpost': L.gloss((0.62, 0.40, 0.33), 0.3, 0.3, 0.06, rough=0.5), 'bluecover': cloth((0.008, 0.028, 0.13), (0.014, 0.05, 0.20)), 'redcover': cloth((0.42, 0.018, 0.025), (0.55, 0.04, 0.045)), 'palesail': cloth((0.36, 0.38, 0.43), (0.50, 0.52, 0.56)), 'tancloth': cloth((0.50, 0.44, 0.27), (0.62, 0.57, 0.40)), 'ply': L.gloss((0.56, 0.47, 0.25), 0.45, 0.35, 0.10, (0.36, 0.30, 0.18), 0.65), 'trough': L.gloss((0.34, 0.44, 0.40), 0.3, 0.3, 0.05, rough=0.5), 'tannet': L.twine((0.42, 0.36, 0.22), (0.56, 0.50, 0.34)),
        'claret': cloth((0.28, 0.012, 0.05), (0.38, 0.02, 0.07)), 'flagwhite': cloth((0.66, 0.60, 0.58), (0.72, 0.68, 0.66)), 'flagred': cloth((0.62, 0.035, 0.02), (0.72, 0.05, 0.03)), 'flagblack': cloth((0.012, 0.014, 0.022), (0.03, 0.033, 0.045)), 'redbuoy': L.gloss((0.66, 0.05, 0.025), 0.2, 0.35, 0.0, rough=0.4), 'whiterope': L.twine((0.55, 0.57, 0.58), (0.68, 0.70, 0.70)), 'greenrope': L.twine((0.05, 0.25, 0.20), (0.10, 0.36, 0.30)), 'glasslamp': flat((0.55, 0.58, 0.58), 0.15), 'greenlight': flat((0.01, 0.22, 0.08), 0.2), 'redlight': flat((0.35, 0.01, 0.015), 0.2), 'scuff': flat((0.42, 0.20, 0.19), 0.6)}); return d

def hustler():
    m = Vessel('hustler'); shell(m, S, band=0.30, belt=O, thick=0.07, floor=F, fore=FORE, snug=True); k = m.mats['inside']; m.bend(0, lambda p: V((max(p.x, 0.063), p.y, p.z)), lambda me: any(f.material_index != k for f in me.polygons)); m.bend(0, lambda p: V((min(p.x, 7.4), p.y, p.z)), lambda me: any(f.material_index != m.mats['deck'] for f in me.polygons)); m.bend(0, lambda p: V((p.x, p.y, max(p.z, float(S.bz(min(p.x, 9.9))) + 0.06 if p.x > 6.5 else -9))), lambda me: any(f.material_index != k for f in me.polygons))  # nothing inside her comes lower than the narrow part of her bow
    lettered(m, S, 'SC66', 8.93, 8.19, 1.165, -0.18, 0.245, 'marks', FONT, 'ink'); lettered(m, S, 'SC66', 1.34, 0.54, 0.555, 0.0, 0.25, 'marks', FONT, 'ink')
    [f(m) for f in (decks, cabin, roof, rig, gear)]; m.bend(0, lambda p: p * K); return m.done(paint())

C = [*(v * K for v in (43.872, -52.471, 7.314, 6.837, -2.747, 7.314)), math.log(1928.3), 848, 331, 0]; SHOTS = [('A', C, (700, 290, 990, 560)), ('B', C, (700, 400, 850, 560)), ('C', C, (845, 400, 1000, 560))]
if __name__ == '__main__':
    o = hustler(); print('triangles', sum(len(p.vertices) - 2 for p in o.data.polygons)); big = 'big' in sys.argv
    if 'photos' in sys.argv: photos(o, SHOTS, o.name)
    elif 'look' in sys.argv:
        for n, eye, to, lens in (('port', (13.5, 13, 3.8), (5, 0, 2.2), 40), ('star', (13, -13.5, 4.2), (5, 0, 2.2), 40), ('aft', (-7.5, -8, 5.2), (3.6, 0, 1.8), 40), ('well', (0.2, -4.2, 4.6), (4.2, 0, 1.0), 30), ('low', (14, 8, -1.2), (5, 0, 0.3), 45), ('bow', (15, 2, 4.4), (7, 0, 1.6), 50)):
            if n in sys.argv[2:]: picture(o, f'/tmp/s/{o.name}_{n}.png', eye, to, lens, *((1500, 850, 12) if big else (900, 510, 6)))
    else:
        bake(o, int(os.environ.get('SIZE', 4096))); o.matrix_world = Matrix.Rotation(-math.pi / 2, 4, 'Z') @ Matrix.Translation((-5.08 * K, 0, 0)); bpy.ops.export_scene.gltf(filepath=f'/tmp/close/{o.name}.glb', use_selection=True, export_yup=True, export_image_format='AUTO', export_tangents=False)
