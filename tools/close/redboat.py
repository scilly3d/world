# The red fishing boat that lay dried out on Town Beach, St Mary's, on 27 July 2012. One photograph, from ahead on her starboard side (Nicholas Kaye, flickr.com/photos/nickkaye/7902898978). The name on her quarter cannot be read, and she shows no number.
# The camera is the one the photo map found from the buildings behind. Her place before it was worked out from the corners of her wheelhouse, both her rails, her paint line, stem, keel, leg and gantry: 2 pixels off, about 4 cm. The distance, and so her size, rests on somebody standing on the next boat and on the height of the sand: 9.5 m, good to about 0.5 m.
# Seen: her starboard side, stem, round stern, the black band and the step in it, wheelhouse, gantry, mast, exhaust, winch, rails and leg. Judged: her port side (taken as the starboard), the back of the wheelhouse, the deck, and what is under water. x runs from the stern to the bow, y to port, 0 is the line between her red and her bottom paint.
from gallos import *
L_ = 9.49
RAIL = Curve([0.0, 2.9, 4.4, 5.6, 6.68, 6.70, 7.4, 8.3, 9.06, 9.50], [0.81, 0.90, 0.955, 1.00, 1.05, 1.44, 1.51, 1.63, 1.715, 1.78]); AFTRAIL = Curve([0.0, 2.9, 4.4, 5.6, 7.3], [0.81, 0.90, 0.955, 1.00, 1.065])
STEM = Curve([-0.90, -0.80, -0.73, -0.6, -0.35, 0.0, 0.9, 1.9], [7.1, 7.6, 7.92, 8.24, 8.55, 8.83, 9.18, 9.52]); AFT = Curve([-0.9, -0.6, -0.3, 0.0, 0.18, 0.35, 0.55, 0.9, 1.9], [2.3, 1.75, 1.15, 0.62, 0.30, 0.11, 0.02, 0.0, 0.0])
WIDE = Curve([-0.95, -0.78, -0.62, -0.42, -0.2, 0.0, 0.45, 0.9, 1.9], [0.05, 0.10, 0.45, 0.92, 1.20, 1.31, 1.40, 1.43, 1.45])
def half(x, z):  # half her width at a place on her side
    a, f = float(AFT(z)), float(STEM(z)); v = min(1, max(0, (x - a) / (f - a))); w = soft(z, -0.5, 0.9); return float(WIDE(z)) * (1 - (1 - min(1, v / lerp(0.45, 0.35, w))) ** lerp(1.8, 2.3, w)) ** 0.5 * (1 - max(0, (v - 0.42) / 0.58) ** lerp(1.9, 2.6, w))
K = np.concatenate([0.12 * np.linspace(0, 1, 13)[:-1] ** 1.9, np.linspace(0.12, 0.90, 42), 1 - 0.10 * np.linspace(0.94, 0, 12) ** 1.4])
def on(v, z, o=0.0, q=1):  # a place on her side: v from her stern to her stem along the line z, a curve or a height; o: further out
    f = z if callable(z) else (lambda x: z); x = L_ * v
    for _ in range(12): h = float(f(x)); x = lerp(float(AFT(h)), float(STEM(h)), v)
    return V((x, q * max(0, half(x, h) + o * min(1, 7 * min(v, 1 - v) + 0.25)), h))
mid = lambda a, b, t: (lambda x: lerp(float(a(x)), float(b(x)), t)); flat_ = lambda h: (lambda x: h)
def high(x): return float(Curve([6.0, 7.4, 8.3, 9.06, 9.50], [1.36, 1.51, 1.63, 1.715, 1.78])(x))
FL = 0.35  # her deck in the well

def hull(m):
    for q in (1, -1):
        skin = lambda a, b, n, mat, o=0.0, vs=K: m.sheet([[on(v, mid(a, b, t), o, q) for t in np.linspace(0, 1, n)] for v in vs], mat, flip=q > 0)
        for lo, hi, n in ((-0.90, -0.62, 4), (-0.62, -0.30, 5), (-0.30, -0.12, 3)): skin(flat_(lo), flat_(hi), n, 'foul')
        skin(flat_(-0.12), flat_(0.0), 3, 'weed'); skin(flat_(0.0), lambda x: float(AFTRAIL(min(x, 7.3))) - 0.08 + 0.02 * max(0, x - 7.3), 12, 'hull')
        # the black band along her after rail, run on past the step; the raised side forward of it with its own band
        low = lambda x: float(AFTRAIL(min(x, 7.3))) - 0.08 + 0.02 * max(0, x - 7.3); vs = [v for v in K if v * L_ < 7.0];
        m.sheet([[on(v, low, 0.0, q), on(v, low, 0.035, q), on(v, mid(low, AFTRAIL, 0.5), 0.045, q), on(v, AFTRAIL, 0.035, q), on(v, AFTRAIL, 0.02, q) + V((0, 0, 0.012)), on(v, AFTRAIL, -0.09, q) + V((0, 0, 0.012)), on(v, AFTRAIL, -0.10, q) + V((0, 0, -0.02))] for v in vs], 'band', flip=q > 0); e = [on(vs[-1], low, 0.0, q), on(vs[-1], low, 0.035, q), on(vs[-1], AFTRAIL, 0.035, q), on(vs[-1], AFTRAIL, 0.0, q)]; m.slab(e, (-0.01, 0, 0), 'band', 0)
        fs = [v for v in K if v * L_ > 6.75]; fs = [6.70 / L_] + fs; hb = lambda x: high(x) - 0.13; m.sheet([[on(v, mid(low, hb, t), 0.0, q) for t in np.linspace(0, 1, 7)] for v in fs], 'hull', flip=q > 0)
        m.sheet([[on(v, hb, 0.0, q), on(v, hb, 0.03, q), on(v, mid(hb, high, 0.5), 0.038, q), on(v, high, 0.03, q), on(v, high, 0.015, q) + V((0, 0, 0.012)), on(v, high, -0.08, q) + V((0, 0, 0.012)), on(v, high, -0.085, q) + V((0, 0, -0.07))] for v in fs], 'band', flip=q > 0)
        p = [on(fs[0], low, 0.036, q), on(fs[0], high, 0.03, q)]; m.slab([p[0], p[1], p[1] - V((0, q * 0.11, 0)), p[0] - V((0, q * 0.11, 0))], (-0.03, 0, 0), 'hull', 0.006)
        # inside her rail: the after deck lies high, then a well
        m.sheet([[on(v, (lambda x, d=d: float(AFTRAIL(x)) - d), -0.095, q) for d in (0.0, 0.12, 0.3, 0.45, 0.62)] for v in vs], 'inside', flip=q < 0)
        m.sheet([[on(v, flat_(z), 0.004, q) for z in (-0.012, 0.012)] for v in K], 'weed', flip=q > 0)
    edge = lambda f, d, a, b: [on(v, f, -0.09) + V((0, 0, -d)) for v in K if a < v * L_ < b]
    m.sheet([[(p.x, p.y * t, p.z + 0.03 * (1 - t * t)) for t in np.linspace(-1, 1, 13)] for p in edge(AFTRAIL, 0.13, 0.05, 3.3)], 'deck'); p = edge(AFTRAIL, 0.13, 0.05, 3.3)[-1]; b = half(p.x, FL) - 0.07; m.slab([(p.x, -b, FL), (p.x, b, FL), (p.x, p.y, p.z), (p.x, -p.y, p.z)], (0.03, 0, 0), 'inside', 0)
    m.sheet([[(x, t * (half(x, FL) - 0.07), FL) for t in np.linspace(-1, 1, 9)] for x in np.linspace(3.2, 6.75, 12)], 'deck', smooth=False)
    m.sheet([[(p.x, p.y * t, p.z + 0.05 * (1 - t * t)) for t in np.linspace(-1, 1, 11)] for p in edge(high, 0.07, 6.7, 9.5)], 'foredeck'); p = edge(high, 0.07, 6.7, 9.5)[0]; b = half(p.x, FL) - 0.07; m.slab([(p.x, -b, FL), (p.x, b, FL), (p.x, p.y, p.z + 0.01), (p.x, -p.y, p.z + 0.01)], (0.02, 0, 0), 'inside', 0)
    # keel, stem, rudder, propeller
    m.slab([(1.55, -0.055, -1.03), (1.55, -0.055, -0.72), (7.3, -0.055, -0.72), (7.3, -0.055, -0.90), (5.0, -0.055, -0.97)], (0, 0.11, 0), 'foul', 0.012)
    for zs, mat in ((np.linspace(-0.92, 0.0, 14), 'foul'), (np.linspace(0.0, 1.70, 14), 'hull')): m.sheet([[(float(STEM(z)) + dx, y, z) for dx, y in ((-0.10, -0.055), (0.015, -0.05), (0.04, -0.025), (0.04, 0.025), (0.015, 0.05), (-0.10, 0.055))] for z in zs], mat)
    m.slab([(0.95, -0.025, -0.95), (1.42, -0.025, -0.95), (1.36, -0.025, -0.05), (1.10, -0.025, -0.05)], (0, 0.05, 0), 'foul', 0.012); c = V((1.52, 0, -0.52)); m.tube([c, c + V((0.5, 0, 0.03))], 0.03, 'steel', 12)
    for k in range(3): a = k * 2.094; u, w = V((0, math.cos(a), math.sin(a))), V((0, -math.sin(a), math.cos(a))); m.slab([c + u * 0.04 - w * 0.03, c + u * 0.22 - w * 0.09 + V((0.03, 0, 0)), c + u * 0.27, c + u * 0.2 + w * 0.08 - V((0.03, 0, 0)), c + u * 0.04 + w * 0.03], (0.008, 0, 0), 'bronze', 0.002)
    for q in (1, -1):  # holes and pipes through her side
        tree = m.wall(); hit = lambda x, z: tree.ray_cast(V((x, q * 4, z)), V((0, -q, 0)))[:2]
        for x, z, r in ((7.42, 0.87, 0.06), (8.38, 1.0, 0.055), (6.99, 0.51, 0.03), (6.51, 0.48, 0.03)): h, n = hit(x, z); n = n * (1 if n.y * q > 0 else -1); m.turned([(-0.03, r), (0.008, r), (0.012, r * 0.8), (0.004, r * 0.72)], h, n, 'iron', 18); m.turned([(0.006, r * 0.75), (0.007, 0)], h, n, 'black', 18)
        for v, z in ((0.035, 0.47), (0.075, 0.45), (0.15, 0.43)): p = on(v, z, 0, q); n = (on(v + 0.01, z, 0, q) - on(v - 0.01, z, 0, q)).cross(V((0, 0, 1))) * -q; n.normalize(); m.tube([p - n * 0.03, p + n * 0.05], 0.022, 'white', 12)
        x = 4.40; z1 = float(AFTRAIL(x)) - 0.10; y = half(x, 0.7) + 0.02; m.box((x - 0.075, x + 0.075), sorted((q * y, q * (y + 0.085))), (-0.90, z1), 'leg', 0.012); [m.turned([(0, 0.03), (0.02, 0.026), (0.026, 0)], (x, q * (y + 0.085), z), (0, q, 0), 'iron', 12) for z in (0.70, 0.30)]

def house(m):
    w, T, xa = 0.84, 2.38, 6.41; xf = lambda z: 7.66 + 0.20 * (z - 1.35) / 1.04; t = 0.045
    for q in (1, -1):
        wall = lambda a, b, mat='white': m.slab([(x, q * w, z) for x, z in a], (0, -q * t, 0), mat, 0.004)
        wall([(xa, FL), (6.49, FL), (6.49, T), (xa, T)], 0); wall([(6.49, FL), (6.73, FL), (6.73, 1.72), (6.49, 1.72)], 0); wall([(6.49, 2.27), (6.73, 2.27), (6.73, T), (6.49, T)], 0); wall([(6.73, FL), (6.79, FL), (6.79, T), (6.73, T)], 0)
        wall([(6.79, 2.27), (7.11, 2.27), (7.11, T), (6.79, T)], 0); wall([(7.11, 1.3), (7.23, 1.3), (7.23, T), (7.11, T)], 0); wall([(7.23, 1.3), (xf(1.3), 1.3), (xf(1.70), 1.70), (7.23, 1.70)], 0); wall([(7.23, 2.30), (xf(2.30) - 0.06, 2.30), (xf(T) - 0.06, T), (7.23, T)], 0); wall([(xf(1.70) - 0.07, 1.70), (xf(1.70), 1.70), (xf(T), T), (xf(T) - 0.06, T)], 0)
        if q < 0: m.slab([(7.23, -w + 0.012, 1.70), (xf(1.7) - 0.07, -w + 0.012, 1.70), (xf(2.3) - 0.06, -w + 0.012, 2.30), (7.23, -w + 0.012, 2.30)], (0, 0.012, 0), 'ply', 0)
        else: m.slab([(7.23, w - 0.015, 1.70), (xf(1.7) - 0.07, w - 0.015, 1.70), (xf(2.3) - 0.06, w - 0.015, 2.30), (7.23, w - 0.015, 2.30)], (0, -0.008, 0), 'glass', 0)
        m.slab([(6.49, q * (w - 0.015), 1.72), (6.73, q * (w - 0.015), 1.72), (6.73, q * (w - 0.015), 2.27), (6.49, q * (w - 0.015), 2.27)], (0, -q * 0.008, 0), 'glass', 0)
        # the door: dark below, a light above
        m.box((6.80, 7.10), sorted((q * (w - 0.045), q * (w - 0.015))), (1.28, 1.72), 'navy', 0.004); [m.box(a, sorted((q * (w - 0.045), q * (w - 0.015))), b, 'navy', 0.004) for a, b in (((6.80, 6.85), (1.72, 2.26)), ((7.05, 7.10), (1.72, 2.26)), ((6.85, 7.05), (2.20, 2.26)))]; m.slab([(6.85, q * (w - 0.03), 1.72), (7.05, q * (w - 0.03), 1.72), (7.05, q * (w - 0.03), 2.20), (6.85, q * (w - 0.03), 2.20)], (0, -q * 0.006, 0), 'glass', 0)
        # corner posts, a little proud of the boards
        m.slab([(xf(z) + d, q * (w + 0.006), z) for z, d in ((1.32, -0.06), (1.32, 0.006), (T, 0.006), (T, -0.06))], (0, -q * 0.066, 0), 'white', 0.006); m.box((xa - 0.006, xa + 0.055), sorted((q * (w - 0.055), q * (w + 0.006))), (FL, T), 'white', 0.006)
    # her front, leaning forward: two big panes with a post between, a white board below
    F = lambda y, z: V((xf(z), y, z)); slabf = lambda c, mat, o=0.0: m.slab([F(y, z) + V((o, 0, 0)) for y, z in c], (-t, 0, 0), mat, 0.004)
    slabf([(-w, 1.45), (w, 1.45), (w, 1.70), (-w, 1.70)], 'white'); slabf([(-w, 2.28), (w, 2.28), (w, T), (-w, T)], 'white'); [slabf([(a, 1.70), (b, 1.70), (b, 2.28), (a, 2.28)], 'white') for a, b in ((-w, -w + 0.07), (-0.05, 0.05), (w - 0.07, w))]
    for a, b in ((-w + 0.07, -0.05), (0.05, w - 0.07)): m.slab([F(y, z) + V((-0.02, 0, 0)) for y, z in ((a, 1.70), (b, 1.70), (b, 2.28), (a, 2.28))], (-0.008, 0, 0), 'glass', 0)
    # her back: boards with a light to port and the way in
    for a, b, c, d in ((-w, -0.28, FL, T), (0.34, w, FL, 1.72), (0.34, w, 2.27, T), (-0.28, 0.34, 2.20, T), (0.34, 0.42, 1.72, 2.27), (w - 0.07, w, 1.72, 2.27)): m.box((xa, xa + t), (a, b), (c, d), 'white', 0.004)
    m.slab([(xa + 0.02, 0.42, 1.72), (xa + 0.02, w - 0.07, 1.72), (xa + 0.02, w - 0.07, 2.27), (xa + 0.02, 0.42, 2.27)], (0.008, 0, 0), 'glass', 0)
    m.box((xa + 0.02, 6.95), (-w + 0.08, w - 0.08), (FL - 0.01, FL + 0.01), 'deck', 0); m.box((7.3, xf(1.6) - 0.05), (-w + 0.05, w - 0.05), (1.30, 1.62), 'dash', 0.01); c = V((7.27, 0.0, 1.55)); m.tube([c + V((0, 0.19 * math.cos(a), 0.19 * math.sin(a))) for a in np.linspace(0, 6.2832, 30)], 0.013, 'brown', 8); [m.tube([c, c + V((0, 0.19 * math.cos(a), 0.19 * math.sin(a)))], 0.009, 'brown', 6) for a in (0.5, 2.6, 4.7)]
    # the roof, a pale board edge all round; a rack of dark bars on it, a red can, aerials
    R = lambda x, y: T + 0.085 - 0.05 * (y / 0.9) ** 2; m.sheet([[(x, y, R(x, y)) for y in np.linspace(-0.90, 0.90, 11)] for x in np.linspace(6.33, 7.98, 7)], 'roof', 0.05, smooth=False); [m.box((6.33, 7.99), sorted((q * 0.875, q * 0.91)), (T - 0.03, T + 0.055), 'roof', 0.008) for q in (1, -1)]; m.box((7.965, 8.0), (-0.9, 0.9), (T - 0.03, T + 0.055), 'roof', 0.008); m.box((6.32, 6.35), (-0.9, 0.9), (T - 0.03, T + 0.055), 'roof', 0.008)
    for y in (-0.66, 0.66):
        for a, b in ((6.75, 7.30), (7.36, 7.90)): m.box((a, b), (y - 0.025, y + 0.025), (T + 0.105, T + 0.14), 'black', 0.006); [m.box((x - 0.02, x + 0.02), (y - 0.02, y + 0.02), (T + 0.02, T + 0.14), 'black', 0.003) for x in np.linspace(a + 0.04, b - 0.04, 4)]
    m.turned([(0, 0.09), (0.16, 0.09), (0.19, 0.06), (0.20, 0.03), (0.23, 0.03), (0.235, 0)], (7.54, 0, T + 0.07), (0, 0, 1), 'red', 24)
    mx = 6.82; m.tube([(mx, 0, T + 0.04), (mx + 0.01, 0, 3.93)], 0.034, 'spar', 14); m.tube([(mx, -0.17, 3.84), (mx, 0.17, 3.84)], 0.014, 'spar', 8); [m.tube([(mx, y, 3.80), (mx, y, 3.97)], 0.012, 'galv', 8) for y in (-0.16, 0.16)]; m.turned([(0, 0.045), (0.09, 0.045), (0.10, 0)], (mx + 0.01, 0, 3.92), (0, 0, 1), 'dark', 16); m.tube([(mx, 0, 3.2), (mx, 0.20, 3.25), (mx, 0.20, 3.62)], 0.010, 'galv', 8)
    for z, c in ((2.95, 'marks'), (3.30, 'red')): m.turned([(0, 0.0), (0.0, 0.05), (0.09, 0.05), (0.11, 0.02), (0.12, 0)], (mx + 0.07, 0, z), (0, 0, 1), c, 18)
    m.tube([(6.45, -0.75, T + 0.04), (6.45, -0.75, T + 0.16)], 0.012, 'dark', 8); m.turned([(-0.04, 0.02), (0, 0.045), (0.04, 0.02)], (6.45, -0.75, T + 0.19), (0, 0, 1), 'dark', 16)
    m.tube([(mx, 0, 3.7), (9.50, 0.0, 2.50)], 0.007, 'wire', 5); [m.tube([(mx, 0, 3.7), (6.5, q * 0.85, T + 0.05)], 0.006, 'wire', 5) for q in (1, -1)]

def gantry(m):
    X, Y, Zt = 2.30, 1.10, 2.20
    for q in (1, -1):
        y0 = half(X, 0.9) - 0.06; f = V((X, q * y0, float(AFTRAIL(X)))); m.tube([f, (X, q * Y, Zt)], 0.045, 'gantry', 14); g = V((X - 0.34, q * (half(X - 0.34, 0.9) - 0.06), float(AFTRAIL(X - 0.34)))); m.tube([g, (X - 0.26, q * Y, Zt)], 0.034, 'gantry', 12); m.tube([(X - 0.30, q * Y, Zt), (X + 0.14, q * Y, Zt)], 0.036, 'gantry', 12); m.tube([g.lerp(V((X - 0.26, q * Y, Zt)), 0.48), f.lerp(V((X, q * Y, Zt)), 0.48)], 0.02, 'gantry', 10); m.box((X - 0.07, X + 0.07), sorted((f.y - 0.06, f.y + 0.06)), (f.z + 0.005, f.z + 0.025), 'gantry', 0.004)
        b = V((X, q * 0.55, Zt - 0.10)); m.tube([(X + 0.0, q * (Y + 0.18), Zt), (X, q * (Y - 0.02), Zt)], 0.04, 'gantry', 12); hoop = [V((X + 0.05, q * (Y + 0.10) + 0.07 * math.cos(a), Zt - 0.12 + 0.11 * math.sin(a))) for a in np.linspace(0, 6.2832, 20)]; m.tube(hoop, 0.012, 'twine', 7)
    m.tube([(X, -Y - 0.02, Zt), (X, Y + 0.02, Zt)], 0.045, 'gantry', 14); m.tube([(X, -Y, Zt - 0.02), (X, 0, Zt + 0.16), (X, Y, Zt - 0.02)], 0.022, 'gantry', 10); m.tube([(X + 0.02, 0.45, 1.72), (X + 0.02, 1.14, 1.72)], 0.03, 'gantry', 12)
    # blocks and hanks of rope hung from it to port, as they were
    rng = np.random.default_rng(4)
    for y, l, c in ((0.28, 0.95, 'twine'), (0.38, 1.10, 'line'), (0.50, 0.80, 'twine'), (0.62, 1.15, 'twine'), (0.70, 0.70, 'line')): a = V((X + 0.05, y, Zt - 0.03)); m.tube([a, a + V((0.03, 0.02, -l * 0.5)), a + V((0.02, -0.02, -l))], 0.010, c, 6)
    for k in range(13):  # loops of rope, each hanging at its own length
        y, l, w, c = rng.uniform(0.25, 0.72) if k < 9 else rng.uniform(0.98, 1.12), rng.uniform(0.35, 1.05), rng.uniform(0.03, 0.08), 'twine' if k % 3 else 'line'; x = X + rng.uniform(-0.05, 0.07); top = Zt - 0.03 if k < 9 else 1.72; l = l if k < 9 else l * 0.7
        m.tube([(x + 0.02 * math.sin(3 * t), y + w * math.sin(t) * (1 + 0.5 * math.sin(t / 2)), top - l * math.sin(t / 2) ** 1.0) for t in np.linspace(0, 2 * math.pi, 26)], 0.010, c, 6)
    for q in (1, -1): c = V((X + 0.02, q * 0.18, Zt - 0.14)); m.turned([(-0.03, 0.03), (-0.022, 0.07), (0.022, 0.07), (0.03, 0.03)], c, (1, 0, 0), 'dark', 18); m.tube([c, c + V((0, 0, 0.12))], 0.010, 'galv', 6)
    for k in range(7): a = V((X - 0.02, -Y - 0.04, 1.15 + 0.045 * k)); m.tube([a + V((0.06 * math.cos(t), 0.06 * math.sin(t), 0.012 * math.sin(3 * t + k))) for t in np.linspace(0, 6.2832, 14)], 0.013, 'twine', 6)
    # the mast, white at its foot and varnished above, stepped on the gantry
    spar = lambda z0, z1, r0, r1, mat: m.turned([(0, 0), (0, r0), (z1 - z0, r1), (z1 - z0, 0)], (lerp(X, 2.47, (z0 - Zt) / 3.8), 0, z0), V((0.045, 0, 1)), mat, 20)
    spar(Zt - 0.1, 4.15, 0.055, 0.052, 'spar'); spar(4.15, 5.95, 0.054, 0.045, 'varnish'); m.turned([(0, 0.05), (0.02, 0.065), (0.09, 0.065), (0.12, 0.03), (0.13, 0)], (2.465, 0, 5.93), (0, 0, 1), 'dark', 18); m.tube([(X - 0.01, 0, Zt - 0.1), (X, 0, 1.0)], 0.022, 'gantry', 10)
    for e in ((X, -Y, Zt + 0.03), (X, Y, Zt + 0.03), (6.45, 0.80, 2.45), (6.45, -0.80, 2.45)): m.tube([(2.46, 0, 5.8), e], 0.006, 'wire', 5)

def gear(m):
    # the exhaust: a bent pipe, rusty, up through the deck by the wheelhouse door
    hose(m, [(6.60, -0.92, FL + 0.25), (6.66, -0.98, 1.05), (6.67, -1.0, 1.60), (6.60, -1.0, 1.90), (6.44, -1.0, 2.08), (6.18, -1.0, 2.21), (5.88, -1.0, 2.30), (5.62, -1.0, 2.34)], 0.055, 'pipe'); c = V((5.62, -1.0, 2.34)); m.turned([(-0.01, 0.0), (0.0, 0.045), (0.004, 0.06), (-0.05, 0.062)], c, (-1, 0, 0.14), 'black', 18); m.turned([(0, 0.07), (0.03, 0.07)], (6.67, -1.0, 1.28), (0, 0, 1), 'rusty', 18)
    # the winch: two rusty drums on a frame
    w = V((6.02, -0.80, 1.18)); m.turned([(-0.30, 0), (-0.30, 0.20), (-0.27, 0.22), (-0.25, 0.10), (-0.02, 0.10), (0.0, 0.22), (0.03, 0.22), (0.05, 0.09), (0.20, 0.07), (0.24, 0.13), (0.27, 0.13), (0.28, 0)], w, (0.25, 1, 0), 'rusty', 30); [m.beam((6.02 + dx, -0.76 + dy * 0.6, FL), (6.02 + dx * 0.4, -0.80 + dy, 1.2), 0.07, 0.06, 'rusty') for dx in (-0.2, 0.2) for dy in (-0.33, 0.33)]; m.box((5.84, 6.2), (-0.62, -0.50), (0.95, 1.38), 'rusty', 0.02); m.box((5.78, 6.26), (-1.0, -0.5), (FL, FL + 0.08), 'rusty', 0.01); coil(m, w + V((-0.03, -0.14, 0)), 0.12, 6, (0.25, 1, 0), 1.0, 'twine')
    # the engine's box, red, and what lies in the well
    m.box((3.72, 4.95), (-0.40, 0.55), (FL, 0.90), 'hull', 0.025); m.box((3.66, 5.01), (-0.46, 0.61), (0.90, 0.95), 'redtop', 0.015); heap(m, 3.45, 0.85, FL, 0.35, 0.40, 0.45, ('twine', 'line', 'dark'), 7, 60); tub(m, 5.35, 0.55, 0.62, 0.42, FL, 0.32, 'tubblue'); tub(m, 5.35, -0.15, 0.62, 0.42, FL, 0.32, 'tubgrey'); m.beam((3.1, -0.9, 0.90), (5.0, -1.0, 0.99), 0.09, 0.05, 'leg')
    # on the after deck: pale boards, a cleat each side, a hatch
    m.box((0.9, 1.6), (-0.42, 0.42), (0.74, 0.83), 'deck', 0.02); m.beam((1.9, -0.75, 0.80), (3.0, -0.35, 0.83), 0.12, 0.03, 'white'); m.beam((1.7, -0.95, 0.79), (2.1, -0.85, 0.80), 0.10, 0.05, 'white')
    for q in (1, -1): p = on(0.07, AFTRAIL, -0.05, q) + V((0, 0, 0.012)); m.turned([(0, 0.05), (0.02, 0.035), (0.16, 0.035), (0.18, 0.05), (0.19, 0)], p, (0, 0, 1), 'iron', 16); [m.tube([p + V((0.05 * math.cos(t), 0.05 * math.sin(t), 0.05 + 0.02 * k)) for t in np.linspace(0, 6.28, 14)], 0.011, 'line', 6) for k in range(4)]
    # rails: pipe along each side of the well from the gantry to the wheelhouse, as seen to port
    P = lambda x, z: V((x, half(x, 0.9) - 0.05, z)); [m.tube([P(x, float(AFTRAIL(x))), P(x, 1.80)], 0.016, 'galv', 10) for x in (2.75, 3.7, 4.6, 5.6)]; [m.tube([P(x, z) for x in np.linspace(2.75, 5.6, 9)], 0.016, 'galv', 10) for z in (1.80, 1.36)]
    # forward: a samson post, the pulpit, and warps
    m.beam((9.20, 0, 1.55), (9.27, 0, 1.97), 0.13, 0.13, 'post', (1, 0, 0)); m.tube([(9.24, -0.20, 1.83), (9.24, 0.20, 1.83)], 0.02, 'iron', 10)
    for k in range(4): m.tube([(9.235 + 0.10 * math.cos(t), 0.10 * math.sin(t), 1.70 + 0.026 * k) for t in np.linspace(0, 6.28, 18)], 0.014, 'twine' if k % 2 else 'line', 7)
    pr = lambda x, q, z: V((x, q * max(0.03, half(x, high(x)) - 0.05), z)); R = [pr(8.35, q, 2.28) for q in (-1,)] + [pr(8.9, -1, 2.33), pr(9.3, -1, 2.38), V((9.56, 0, 2.42)), pr(9.3, 1, 2.38), pr(8.9, 1, 2.33), pr(8.35, 1, 2.28)]; m.rail(R, 0.016, 0.09, 'galv'); [m.tube([pr(x, q, high(x)), pr(x, q, z)], 0.015, 'galv', 10) for q in (1, -1) for x, z in ((8.35, 2.28), (8.92, 2.33))]; m.tube([(9.45, 0, 1.79), (9.54, 0, 2.42)], 0.015, 'galv', 10)
    for q in (1, -1): x = 8.55; y = q * (half(x, high(x)) - 0.14); m.box((x - 0.10, x + 0.10), (y - 0.025, y + 0.025), (high(x) + 0.0, high(x) + 0.07), 'galv', 0.008); coil(m, V((x - 0.10, y * 0.72, high(x) + 0.05)), 0.15, 6, (0, 0, 1), 0.9, 'line' if q > 0 else 'twine')

from karenza import heap, tub
def redboat():
    m = Vessel('redboat'); [f(m) for f in (hull, house, gantry, gear)]; flat = lambda c, r=0.4, k=0.0: (lambda p: (c, r, k, 0.0)); d = looks()
    weed = lambda p: (p.mix(p.ramp(p.noise(7, 7, 0.75, (0.5, 1, 1)), 0.38, 0.62), (0.060, 0.035, 0.018), (0.19, 0.155, 0.10)), 0.9, 0.0, p.m('MULTIPLY', p.noise(40, 5, 0.7), 0.003))
    foul = lambda p: (p.mix(p.ramp(p.noise(4, 8, 0.75), 0.42, 0.66), (0.022, 0.017, 0.014), (0.085, 0.035, 0.020)), 0.85, 0.0, p.m('MULTIPLY', p.noise(50, 5, 0.7), 0.002))
    d.update({'hull': L.gloss((0.43, 0.014, 0.007), 0.35, 0.10, 0.05, (0.20, 0.09, 0.05), 0.35), 'redtop': L.gloss((0.55, 0.07, 0.07), 0.2, 0.5, 0.05, rough=0.5), 'weed': weed, 'foul': foul, 'band': L.gloss((0.018, 0.018, 0.020), 0.3, 0.35, 0.10, (0.13, 0.11, 0.09), 0.5), 'inside': L.gloss((0.05, 0.05, 0.055), 0.4, 0.4, 0.1, rough=0.6), 'deck': L.gloss((0.24, 0.225, 0.26), 0.3, 0.4, 0.12, (0.14, 0.11, 0.09), 0.7), 'foredeck': L.gloss((0.17, 0.17, 0.18), 0.3, 0.4, 0.1, rough=0.7), 'white': L.gloss((0.66, 0.66, 0.70), 0.35, 0.15, 0.05, (0.35, 0.28, 0.2), 0.35), 'roof': L.gloss((0.60, 0.55, 0.52), 0.35, 0.3, 0.12, (0.42, 0.20, 0.14), 0.5), 'leg': L.timber, 'post': L.gloss((0.085, 0.032, 0.018), 0.4, 0.3, 0.2, rough=0.7), 'brown': flat((0.14, 0.06, 0.025), 0.5), 'varnish': L.gloss((0.21, 0.075, 0.028), 0.35, 0.3, 0.1, rough=0.45), 'spar': L.gloss((0.50, 0.49, 0.44), 0.4, 0.3, 0.1, rough=0.5), 'gantry': L.gloss((0.46, 0.50, 0.47), 0.5, 0.35, 0.12, (0.17, 0.10, 0.06), 0.55), 'iron': L.gloss((0.05, 0.045, 0.042), 0.4, 0.4, 0.2, (0.17, 0.065, 0.025), 0.65), 'galv': L.galv, 'dark': flat((0.03, 0.03, 0.033), 0.5), 'black': flat((0.008, 0.008, 0.009), 0.8), 'navy': flat((0.012, 0.016, 0.034), 0.4), 'ply': L.gloss((0.115, 0.070, 0.035), 0.4, 0.3, 0.2, rough=0.6), 'rusty': L.rust, 'pipe': lambda p: (p.mix(p.ramp(p.noise(6, 7, 0.75), 0.35, 0.65), (0.26, 0.11, 0.045), (0.42, 0.30, 0.20)), 0.8, 0.1, p.m('MULTIPLY', p.noise(60, 4), 0.001)),
        'twine': L.twine((0.42, 0.44, 0.40), (0.24, 0.30, 0.26)), 'line': L.twine((0.05, 0.22, 0.20), (0.10, 0.33, 0.30)), 'wire': flat((0.22, 0.22, 0.22), 0.5), 'red': flat((0.45, 0.02, 0.016), 0.45), 'tubblue': L.gloss((0.03, 0.10, 0.30), 0.1, 0.4, 0.05, rough=0.5), 'tubgrey': L.gloss((0.30, 0.31, 0.32), 0.2, 0.3, 0.05, rough=0.5), 'dash': flat((0.10, 0.075, 0.055), 0.7), 'steel': L.steel, 'bronze': flat((0.33, 0.20, 0.08), 0.4, 0.9)})
    return m.done(d)

SHOTS = [('A', [22.035, -14.516, 3.262, 5.875, 4.547, 3.930, math.log(1450.0), 614, 409.5, 0.0], (150, 260, 640, 770))]
if __name__ == '__main__':
    o = redboat(); print('triangles', sum(len(p.vertices) - 2 for p in o.data.polygons)); big = 'big' in sys.argv
    if 'photos' in sys.argv: photos(o, SHOTS, 'redboat')
    elif 'look' in sys.argv:
        for n, eye, to, lens in (('port', (17, 12, 4.5), (5, 0, 1.6), 42), ('star', (-4, -11, 4.5), (4.6, 0, 1.3), 38), ('well', (1.5, -4.2, 5.2), (5.0, 0, 0.9), 32), ('bow', (16, -6, 2.6), (7, 0, 1.3), 46), ('aft', (-7, 5, 3.4), (3, 0, 1.3), 42)):
            if n in sys.argv[2:]: picture(o, f'/tmp/s/redboat_{n}.png', eye, to, lens, *((1500, 850, 12) if big else (900, 510, 6)))
    else:
        bake(o, int(os.environ.get('SIZE', 4096))); o.matrix_world = Matrix.Rotation(-math.pi / 2, 4, 'Z') @ Matrix.Translation((-L_ / 2, 0, 0)); bpy.ops.export_scene.gltf(filepath='/tmp/close/redboat.glb', use_selection=True, export_yup=True, export_image_format='AUTO', export_tangents=False)
