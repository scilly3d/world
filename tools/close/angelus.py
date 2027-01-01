# Angelus, SC6, a fishing boat of St Mary's: 7.25 m, built in plastic in 1996 (the government's list of fishing vessels, December 2026). One photograph, of her port side in St Mary's Pool on 8 August 2025 (Mark Underwood, flickr.com/photos/194746010@N06/54709756671).
# The list gives no beam; 3.0 m comes from its engine units (length x beam + 0.45 x kilowatts). Where the photograph was taken from was worked out with the boat, from her rail, band, paint line, stem, stern, wheelhouse, her length and the lens: under 1 pixel, about 1 cm.
# Measured: her port side above the water, wheelhouse and its windows, rails, mast, sail, letters, haulers. Judged: her starboard side (taken as the port), how far across the boat the net hauler stands, the wheelhouse's width (1.44 m) and front, her deck, inside and everything under water. x runs from her stern to her bow, y to port, 0 is the water.
from gallos import *
from karenza import heap, tub
AX = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 6.9]; O = 0.03
ZT, ZL = (lambda x: 0.9714 - 0.076 * x + 0.0206 * x * x), (lambda x: 0.8172 - 0.0733 * x + 0.0188 * x * x)
def shape(v, a, af, fo, n): v = min(1, max(0, v)); return (a + (1 - a) * math.sin(math.pi / 2 * min(1, v / af))) * (1 - max(0, (v - fo) / (1 - fo)) ** n)
GUN = [1.5 * shape(x / 7.25, 0.7787, 0.3325, 0.3286, 2.3153) - O for x in AX]; LINE = [1.4775 * shape(x / 7.1657, 0.7787, 0.3325, 0.3286, 2.3153) - O for x in AX]
BX = [0.056, 0.6, 1.2, 2.0, 2.8, 3.6, 4.4, 5.2, 5.8, 6.3]; RED = [1.1935 * shape((x - 0.0564) / (6.7422 - 0.0564), 0.8867, 0.4659, 0.3893, 2.1121) for x in BX]
S = Shape(AX, LINE, [ZL(x) for x in AX] + [ZL(7.1657)], GUN, [ZT(x) for x in AX] + [ZT(7.25)], BX, RED, [0.175, 0.117], (6.742, 7.1657, 7.25), [0.0, 0.75, 3.0, 5.2, 6.1, 6.5, 6.742], [-0.72, -0.72, -0.66, -0.56, -0.44, -0.26, 0.05], [0.056, 1.2, 2.8, 4.4, 5.6, 6.3, 6.742], [-0.20, -0.33, -0.42, -0.40, -0.30, -0.16, 0.06])
F, FORE, HW, TOP = 0.30, 5.35, 0.72, 2.10; XF = lambda z: 2.42 + 0.10 * (z - 1.485) / 0.615; gun = lambda x: float(S.gy(x)); rail = lambda x: float(S.gz(x))

def decks(m):
    # her foredeck, pale between broad varnished edges, and the step down from it
    xs = np.concatenate([np.linspace(FORE, 6.5, 16), np.linspace(6.55, 7.2, 12)]); y = lambda x: max(0.01, gun(x) - 0.03)
    m.sheet([[(x, y(x) * t, rail(x) - 0.012 + 0.03 * (1 - t * t)) for t in np.linspace(-1, 1, 11)] for x in xs], 'cream', smooth=True)
    for q in (1, -1): m.sheet([[(x, q * max(0.0, y(x) - o), rail(x) + h) for o, h in ((-0.055, -0.012), (-0.055, 0.012), (-0.045, 0.02), (0.085, 0.022), (0.095, 0.012), (0.095, -0.01))] for x in xs], 'varnish', flip=q > 0)
    b = y(FORE); g = within(S, FORE, F) - 0.02; m.slab([(FORE, -g, F), (FORE, g, F), (FORE, b, rail(FORE)), (FORE, -b, rail(FORE))], (0.02, 0, 0), 'cream', 0); m.box((FORE - 0.012, FORE), (-0.28, 0.28), (F + 0.08, F + 0.68), 'varnish', 0.008); m.box((FORE - 0.03, FORE + 0.05), (-b + 0.02, b - 0.02), (rail(FORE) + 0.016, rail(FORE) + 0.032), 'varnish', 0.006)
    cap = [u for u in U if u * 7.25 < FORE + 0.02]
    for q in (1, -1): m.sheet([[flip(S.top(u, o) + V((0, 0, h)), q) for o, h in ((0.022, 0.012), (0.018, 0.026), (-0.05, 0.026), (-0.06, 0.018), (-0.06, -0.03))] for u in cap], 'varnish', flip=q > 0)
    # a locker at the foot of the net hauler
    m.box((5.42, 5.78), (-0.24, 0.24), (rail(5.6), rail(5.6) + 0.15), 'white', 0.02)
    # samson post with her mooring turned round it, a roller on the stem (the game draws the mooring ropes)
    m.beam((6.455, 0, 1.25), (6.465, 0, 1.655), 0.135, 0.135, 'post', (1, 0, 0)); m.tube([(6.46, -0.17, 1.56), (6.46, 0.17, 1.56)], 0.014, 'steel', 10)
    for k in range(5): m.tube([(6.46 + 0.108 * math.cos(t), 0.108 * math.sin(t), 1.36 + 0.027 * k + 0.008 * math.sin(2 * t + k)) for t in np.linspace(0, 6.2832, 24)], 0.014, 'rope', 7)
    hose(m, [(6.56, 0.03, 1.42), (6.80, 0.02, 1.47), (7.05, 0.01, 1.52), (7.24, 0.0, 1.565), (7.325, 0.0, 1.53)], 0.016, 'rope'); hose(m, [(6.54, -0.05, 1.45), (6.78, -0.09, 1.43), (6.98, -0.05, 1.49), (7.2, 0.0, 1.55)], 0.012, 'dark')
    for q in (1, -1): m.slab([(7.02, q * 0.055, 1.44), (7.31, q * 0.055, 1.50), (7.33, q * 0.055, 1.60), (7.26, q * 0.055, 1.62), (7.02, q * 0.055, 1.50)], (0, q * 0.008, 0), 'steel', 0.002)
    m.turned([(-0.05, 0.02), (-0.048, 0.04), (0, 0.028), (0.048, 0.04), (0.05, 0.02)], (7.29, 0, 1.55), (0, 1, 0), 'dark', 18)
    # the boathook and a pole lying against the post, and a fairlead on the port rail
    m.tube([(6.13, 0.50, 1.30), (6.40, 0.27, 1.60)], 0.017, 'wood', 10); m.tube([(6.40, 0.27, 1.60), (6.66, 0.05, 1.89)], 0.018, 'dark', 10); m.tube([(6.66, 0.05, 1.89), (6.70, 0.02, 1.93), (6.68, -0.02, 1.96)], 0.008, 'steel', 7)
    for q in (1, -1): x = 6.12; z = rail(x) + 0.02; w = q * (gun(x) - 0.03); m.rail([(x + 0.10, w, z), (x + 0.07, w, z + 0.07), (x - 0.09, w * 1.07, z + 0.07), (x - 0.12, w * 1.07, z)], 0.014, 0.03, 'steel'); coil(m, V((x - 0.02, w * 0.93, z + 0.01)), 0.07, 4, (0, 0, 1), 0.8)
    # the deck's edge, and a hatch in the well
    m.box((3.05, 3.75), (-0.42, 0.32), (F, F + 0.06), 'grey', 0.015); m.turned([(0, 0.05), (0.008, 0.05), (0.01, 0)], (3.4, -0.05, F + 0.06), (0, 0, 1), 'steel', 16)

def house(m):
    w, t = HW, 0.04; zs = (1.485, TOP)
    for q in (1, -1):
        P = lambda x, z, o=0.0: V((x, q * (w + o), z)); r = (lambda c: c) if q < 0 else (lambda c: [c[1], c[0], c[3], c[2]])
        m.slab([P(x, z) for x, z in ((1.13, 1.30), (2.233, 1.30), (2.42, 1.485), (1.13, 1.485))][::-q], (0, -q * t, 0), 'white', 0)
        wall(m, r([P(1.865, zs[0]), P(XF(zs[0]), zs[0]), P(XF(TOP), TOP), P(1.865, TOP)]), r([P(1.945, 1.525), P(2.29, 1.525), P(2.37, 2.045), P(1.93, 2.045)]), 0.07, t); wall(m, r([P(1.13, zs[0]), P(1.865, zs[0]), P(1.865, TOP), P(1.13, TOP)]), r([P(1.325, 1.53), P(1.79, 1.53), P(1.785, 2.045), P(1.32, 2.045)]), 0.07, t)
        m.beam(P(1.12, 1.300, 0.004), P(2.24, 1.300, 0.004), 0.018, 0.02, 'varnish', P(0, 0, 1) - P(0, 0)); m.slab([P(x, z, -0.02) for x, z in ((1.13, F), (2.215, F), (2.215, 1.30), (1.13, 1.30))][::-q], (0, -q * t, 0), 'white', 0)
        m.beam(P(1.20, 1.235, -0.005), P(2.12, 1.235, -0.005), 0.012, 0.02, 'dark', P(0, 0, 1) - P(0, 0))
    # her front: the lower half upright and weathered, a slope, then three lights leaning out under the roof
    W = lambda y, z: V((XF(z), y, z)); m.slab([(2.233, y, z) for y, z in ((-w + 0.032, F), (w - 0.032, F), (w - 0.032, 1.305), (-w + 0.032, 1.305))], (-t, 0, 0), 'worn', 0.006); m.slab([(2.236, -w + 0.012, 1.30), (2.236, w - 0.012, 1.30), (2.423, w - 0.012, 1.485), (2.423, -w + 0.012, 1.485)], (-t * 0.7, 0, t * 0.7), 'worn', 0)
    for a, b, c, d in ((-w, -0.24, -w + 0.06, -0.275), (-0.24, 0.24, -0.20, 0.20), (0.24, w, 0.275, w - 0.06)): wall(m, [W(a, zs[0]), W(b, zs[0]), W(b, TOP), W(a, TOP)], [W(c, 1.535), W(d, 1.535), W(d, 2.035), W(c, 2.035)], 0.06, t)
    m.beam(W(0.13, 1.55) + V((0.03, 0, 0)), W(-0.06, 1.86) + V((0.035, 0, 0)), 0.014, 0.01, 'dark', (1, 0, 0))
    # her back: a light to port, the way in to starboard
    m.box((1.13, 1.17), (0.02, w), (F, 1.50), 'white', 0); m.box((1.13, 1.17), (0.02, w), (2.03, TOP), 'white', 0); wall(m, [(1.13, w, 1.50), (1.13, 0.02, 1.50), (1.13, 0.02, 2.03), (1.13, w, 2.03)], [(1.13, w - 0.10, 1.55), (1.13, 0.12, 1.55), (1.13, 0.12, 2.0), (1.13, w - 0.10, 2.0)], 0.06, t); m.box((1.13, 1.17), (-w, -0.60), (F, TOP), 'white', 0); m.box((1.13, 1.17), (-0.60, 0.02), (1.98, TOP), 'white', 0)
    for q in (1, -1): m.box((1.118, 1.16), sorted((q * (w - 0.05), q * (w + 0.003))), (F, TOP), 'white', 0.006); m.beam((XF(1.485) - 0.012, q * (w - 0.014), 1.485), (XF(TOP) - 0.012, q * (w - 0.014), TOP), 0.032, 0.034, 'white', (0, 1, 0))
    # inside: sole, dash with the wheel, screens, a seat
    m.box((1.15, 2.2), (-w + 0.05, w - 0.05), (F - 0.01, F + 0.01), 'deck', 0); m.box((2.02, 2.20), (-w + 0.06, w - 0.06), (F, 1.43), 'inside', 0.01); m.box((2.0, 2.36), (-w + 0.06, w - 0.06), (1.43, 1.47), 'dark', 0.01); c = V((1.98, 0.30, 1.30)); m.tube([c + V((0, 0.17 * math.cos(a), 0.17 * math.sin(a))) for a in np.linspace(0, 6.2832, 30)], 0.012, 'dark', 8); [m.tube([c + V((0.03, 0, 0)), c + V((0, 0.17 * math.cos(a), 0.17 * math.sin(a)))], 0.008, 'steel', 6) for a in (0.5, 2.6, 4.7)]
    for y, s in ((0.42, 0.15), (0.02, 0.17), (-0.40, 0.13)): m.box((2.14, 2.25), (y - s, y + s), (1.49, 1.49 + s * 1.4), 'dark', 0.015)
    m.box((1.9, 2.12), (-0.62, -0.42), (1.47, 1.80), 'white', 0.02)
    # the roof: flat and grey, with a deep edge that leans in, long over the after deck
    lo = [(2.645, 0.0), (2.645, 0.66), (2.60, 0.80), (1.10, 0.80), (0.74, 0.74), (0.74, 0.0)]; hi = [(2.56, 0.0), (2.56, 0.60), (2.52, 0.715), (1.10, 0.715), (0.74, 0.70), (0.74, 0.0)]; zl = [2.105, 2.105, 2.105, 2.10, 2.155, 2.155]; zh = [2.305, 2.305, 2.30, 2.235, 2.195, 2.195]
    for q in (1, -1): a, b = [(x, q * y, z) for (x, y), z in zip(lo, zl)], [(x, q * y, z) for (x, y), z in zip(hi, zh)]; m.sheet([a, b], 'roof', smooth=False, flip=q < 0); m.sheet([b, [(p[0], 0, p[2] + 0.03) for p in b]], 'roof', smooth=False, flip=q < 0); m.sheet([a, [(p[0], 0, p[2] + 0.003) for p in a]], 'white', smooth=False, flip=q > 0); m.tube(a, 0.010, 'roof', 8); m.tube(b, 0.010, 'roof', 8); m.beam((2.62, q * 0.1, 2.075), (2.60, q * 0.66, 2.075), 0.05, 0.05, 'dark')
    for q in (1, -1):  # the pole each side from her rail to the roof
        m.tube([(1.925, q * (gun(1.9) - 0.02), rail(1.9)), (1.93, q * (gun(1.9) - 0.03), 1.45), (1.94, q * 0.835, 2.20)], 0.022, 'pipe', 12); m.tube([(1.94, q * 0.835, 2.18), (1.945, q * 0.72, 2.245)], 0.02, 'pipe', 10); m.turned([(-0.02, 0.0), (-0.02, 0.045), (0.02, 0.045), (0.02, 0)], (1.945, q * 0.80, 2.235), (1, 0, 0), 'pipe', 16)

def roof(m):
    # the radar on a raked stool, two lamps, a small aerial, a black box
    m.tube([(2.14, 0, 2.28), (2.27, 0, 2.60)], 0.035, 'pipe', 14); m.tube([(2.0, 0.0, 2.27), (2.20, 0, 2.47)], 0.015, 'pipe', 8); m.turned([(0, 0.05), (0.02, 0.11), (0.05, 0.14), (0.052, 0)], (2.26, 0, 2.585), (0, 0, 1), 'pipe', 26)
    m.turned([(0, 0.17), (0.015, 0.205), (0.05, 0.218), (0.10, 0.222), (0.105, 0.226), (0.11, 0.222), (0.165, 0.215), (0.20, 0.195), (0.22, 0.14), (0.226, 0.0)], (2.26, 0, 2.63), (0, 0, 1), 'marks', 44)
    for q in (1, -1): k = len(m.parts); m.words('JRC', (2.26, 0, 2.735), (-q, 0, 0), (0, 0, 1), 0.085, 'red', FONT, 1.05); m.bend(k, lambda p, q=q: (lambda a, r: V((2.26 + r * math.sin(a), q * r * math.cos(a), p.z)))((p.x - 2.26) / 0.222, 0.220 + abs(p.y)))
    for x, y, z in ((2.46, 0.30, 2.42), (2.44, -0.30, 2.42)): m.tube([(x - 0.02, y, 2.29), (x - 0.02, y, z)], 0.010, 'dark', 7); lamp(m, (x + 0.05, y, z), (1, 0.15 * np.sign(y), -0.15), 0.05, 0.09, 'dark')
    m.turned([(0, 0.02), (0.05, 0.022), (0.055, 0.05), (0.09, 0.048), (0.11, 0.0)], (2.03, -0.28, 2.29), (0, 0, 1), 'marks', 20); m.box((1.34, 1.46), (-0.04, 0.10), (2.27, 2.40), 'black', 0.01)
    # the mast: pipe, with a red lamp at its head, arms with lamps before it and a whip aerial behind
    at = lambda z: V((1.14 - 0.02 * (z - 2.28) / 3.5, 0, z)); m.turned([(0, 0.07), (0.012, 0.07), (0.014, 0.0)], at(2.22), (0, 0, 1), 'pipe', 20); m.tube([at(2.2), at(4.36)], 0.036, 'pipe', 16); m.tube([at(4.3), at(5.74)], 0.029, 'pipe', 14); m.turned([(-0.01, 0.03), (0, 0.045), (0.012, 0.045), (0.014, 0.04), (0.09, 0.04), (0.095, 0.045), (0.11, 0.045), (0.115, 0.0)], at(5.74), (0, 0, 1), 'redlamp', 22)
    for z in (4.55, 5.0, 5.3): m.turned([(0, 0.034), (0.02, 0.034)], at(z), (0, 0, 1), 'dark', 14)
    for z in (4.31, 4.80):
        p = at(z) + V((0.16, 0, 0)); m.rail([at(z - (0.04 if z > 4.5 else 0)), p - V((0.0, 0, 0.04 if z > 4.5 else 0)), p], 0.010, 0.04, 'dark')
        if z > 4.5: m.turned([(-0.03, 0.02), (-0.02, 0.045), (0.02, 0.045), (0.03, 0.03), (0.09, 0.03), (0.10, 0.045), (0.13, 0.045), (0.14, 0)], p, (0, 0, 1), 'dark', 18); m.turned([(0.03, 0.034), (0.095, 0.034)], p, (0, 0, 1), 'glasslamp', 18)
        else: m.box((p.x - 0.03, p.x + 0.06), (-0.06, 0.06), (z - 0.06, z + 0.07), 'dark', 0.015); m.box((p.x + 0.058, p.x + 0.066), (-0.045, 0.045), (z - 0.045, z + 0.055), 'glasslamp', 0.002)
    m.rail([at(5.12), at(5.12) + V((0.07, 0, 0)), at(4.95) + V((0.07, 0, 0)), at(4.95)], 0.007, 0.02, 'steel'); m.box((1.09, 1.18), (-0.03, 0.03), (4.90, 4.97), 'dark', 0.01)
    f = at(4.98) + V((-0.07, 0, 0)); m.tube([at(5.14), f + V((0, 0, 0.16))], 0.012, 'steel', 8); m.tube([at(5.0), f + V((0, 0, 0.02))], 0.012, 'steel', 8); m.turned([(0, 0.016), (0.25, 0.016), (0.26, 0.009), (1.0, 0.006), (1.72, 0.003)], f, (-0.012, 0, 1), 'marks', 8)
    # stays to the roof and the rails, and her flag, furled down the fore stay
    hd = at(4.22); m.tube([hd, (1.97, 0.0, 2.33)], 0.007, 'dark', 6); [m.tube([at(4.20), (x, q * 0.66, 2.27)], 0.0045, 'wire', 5) for x, q in ((1.75, 1), (1.75, -1))]; [m.tube([at(4.38), (-1.0, q * 0.5, 1.66)], 0.006, 'dark', 5) for q in (1, -1)]
    lie = lambda u, v: V((lerp(1.085, 1.42, u) + 0.10 * (v - 0.3) * (0.4 + u), 0.05 * math.sin(7 * v + 3 * u) * (0.5 + u) + 0.03 * math.sin(13 * v), lerp(4.17, 3.55, u) + 0.17 * (v - 0.35) * (0.3 + u)))
    for o in (0, 1): m.sheet([[lie(u, v) + V((0, 0.003 * (1 - 2 * o), 0)) for v in np.linspace(0, 1, 15)] for u in np.linspace(0, 1, 15)], 'flag', flip=o > 0, face=lambda i, j: 'flagyellow' if 8 <= j < 10 and i > 2 else 'flag')

def sail(m):
    # tan, loose between a gaff that stands up steeply and a boom that runs aft to a frame over her stern; her number shows through from the other side
    lo, hi = [V((0.98, 0, 2.47)), V((-0.22, 0, 2.45))], [V((0.955, 0, 3.60)), V((-0.10, 0, 4.13))]
    out = lambda u, v: 0.05 * math.sin(math.pi * u) * math.sin(math.pi * v) + 0.018 * math.sin(11 * (u - v * 0.5)) * u * (1 - v) + 0.008 * math.sin(19 * u + 4 * v) * (1 - v)
    edge = lambda u, v: V((-0.045 * math.sin(math.pi * v) * -u, 0, -0.02 * math.sin(math.pi * u) * (1 - v) * -1)); P = lambda u, v, o=0.0: lo[0].lerp(lo[1], u).lerp(hi[0].lerp(hi[1], u), v) + edge(u, v) + V((0, out(u, v) + o, 0))
    for o, f in ((0.003, False), (-0.003, True)): m.sheet([[P(u, v, o) for v in np.linspace(0, 1, 27)] for u in np.linspace(0, 1, 25)], 'sail', flip=f)
    m.tube([P(u, 0) for u in np.linspace(0, 1, 22)] + [P(1, v) for v in np.linspace(0.05, 1, 20)] + [P(u, 1) for u in np.linspace(1, 0, 20)] + [P(0, v) for v in np.linspace(1, 0, 20)], 0.006, 'hem', 6)
    m.tube([(1.05, 0, 3.625), (0.4, 0, 3.965), (-0.29, 0, 4.285)], 0.020, 'pipe', 12); m.turned([(0, 0.05), (0.05, 0.05)], (1.125, 0, 3.60), (0, 0, 1), 'pipe', 16); m.tube([(0.98, 0, 2.375), (-0.57, 0, 2.375)], 0.020, 'pipe', 12); [m.tube([(P(u, 0).x, 0, 2.375), P(u, 0.015)], 0.005, 'rope', 5) for u in np.linspace(0.05, 0.97, 7)]; [m.tube([(1.12, 0, P(0, v).z), P(0.01, v)], 0.005, 'rope', 5) for v in np.linspace(0.04, 0.97, 9)]; [m.tube([P(u, 0.985), P(u, 1) + V((0, 0, 0.045))], 0.005, 'rope', 5) for u in np.linspace(0.05, 0.95, 6)]
    m.turned([(-0.02, 0.0), (-0.02, 0.05), (0.02, 0.05), (0.02, 0)], (0.94, 0, 4.17), (0, 1, 0), 'dark', 16); m.tube([(1.12, 0, 4.20), (0.94, 0, 4.17), (0.22, 0, 4.06)], 0.009, 'dark', 6); m.turned([(-0.02, 0.0), (-0.02, 0.03), (0.02, 0.03), (0.02, 0)], (0.24, 0, 4.07), (0, 1, 0), 'dark', 14)
    for x1, z1 in ((0.88, 3.72), (0.80, 3.76)): m.tube([(0.94, 0, 4.15), (x1, 0, z1)], 0.005, 'dark', 5)
    def lay(k, q, cx, cz, o, back=1):  # letters from flat on to the cloth
        def put(p): x, z = p.x + cx, p.z + cz; u = min(1, max(0, (0.97 - x) / 1.14)); z0, z1 = P(u, 0).z, P(u, 1).z; return V((x, P(u, min(1, max(0, (z - z0) / (z1 - z0)))).y + q * (back * abs(p.y) * 0.5 + o), z))
        m.bend(k, put)
    for q in (1, -1): k = len(m.parts); m.words('SC6', (0, 0, -0.125), (-q, 0, 0), (0, 0, 1), 0.25, 'sailmarks', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 1.0); vs, hs = [[v.co[i] for o in m.parts[k:] for v in o.vertices] for i in (0, 2)]; g, h = 0.56 / (max(vs) - min(vs)), 0.262 / (max(hs) - min(hs)); m.bend(k, lambda p, g=g, h=h, b=min(hs): V((p.x * g, p.y, (p.z - b) * h - 0.131))); lay(k, q, 0.245, 3.48, 0.009)
    for q in (1, -1): k = len(m.parts); m.words('SC6', (0, 0, -0.12), (q, 0, 0), (0, 0, 1), 0.24, 'ghost', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 1.0); vs, hs = [[v.co[i] for o in m.parts[k:] for v in o.vertices] for i in (0, 2)]; g, h = 0.56 / (max(vs) - min(vs)), 0.262 / (max(hs) - min(hs)); m.bend(k, lambda p, g=g, h=h, b=min(hs): V((p.x * g, p.y, (p.z - b) * h - 0.131))); lay(k, q, 0.20, 3.17, 0.0085, -1)
    for q in (1, -1): c = P(0.10, 0.07); m.turned([(0.0035, 0.055), (0.005, 0.055), (0.0055, 0.0)], c, (0, q, 0), 'sailmarks', 26); m.turned([(0.0058, 0.032), (0.006, 0.0)], c, (0, q, 0), 'grey', 20)
    # the frame the boom ends on
    m.tube([(-0.545, 0, 2.375), (-0.545, 0, 1.20)], 0.018, 'pipe', 10)
    for q in (1, -1): m.tube([(-0.43, q * 0.02, 2.37), (-0.33, q * 0.16, 1.21)], 0.014, 'pipe', 10)

def rails(m):
    R = lambda x, z, q=1, i=0.02: V((x, q * (gun(x) - i), z))
    for q, z0, z1, xa, xb in ((1, 1.335, 1.40, 3.70, 0.12), (-1, 1.335, 1.60, 3.70, 0.12)):
        Z = lambda x: lerp(z1, z0, soft(x, 0.0, 1.6)); xs = np.linspace(xa - 0.22, xb, 24); m.tube([R(xa, rail(xa), q), R(xa, Z(xa) - 0.17, q), R(xa - 0.03, Z(xa) - 0.07, q), R(xa - 0.10, Z(xa) - 0.015, q)] + [R(x, Z(x), q) for x in xs], 0.019, 'pipe', 12); m.tube([R(x, lerp(rail(x), Z(x), 0.48), q) for x in np.linspace(xa, xb, 24)], 0.013, 'pipe', 10)
        for x in (3.22, 2.75, 0.95, 0.33): m.tube([R(x, rail(x), q), R(x, Z(x), q)], 0.016, 'pipe', 10); m.turned([(0, 0.035), (0.008, 0.035), (0.01, 0.018)], R(x, rail(x) + 0.016, q), (0, 0, 1), 'pipe', 14)
    rng = np.random.default_rng(6)
    for k, x in enumerate((3.49, 3.42, 3.34, 3.27)):  # white lines looped over the rail
        for j in range(3): d = rng.uniform(-0.012, 0.012); l = rng.uniform(0.28, 0.40); m.tube([R(x + d + 0.012 * math.sin(t) + 0.006 * math.sin(5 * t + j), 1.355 - l * math.sin(t / 2) ** 1.0 - 0.0, 1, 0.02 + 0.03 * math.cos(t)) for t in np.linspace(0, 6.2832, 20)], 0.008, 'whiterope', 6)
        m.tube([R(x + 0.035 * math.cos(t), 1.345 + 0.02 * math.sin(2 * t), 1, 0.02 + 0.032 * math.sin(t)) for t in np.linspace(0, 6.2832, 14)], 0.011, 'whiterope', 6)
    for k in range(9): x = 1.28 + 0.065 * k + rng.uniform(-0.01, 0.01); m.tube([V((x, HW - 0.008, 1.225)), V((x + rng.uniform(-0.05, 0.03), HW + 0.012, 1.225 - rng.uniform(0.10, 0.16))), V((x + rng.uniform(-0.03, 0.03), HW + 0.002, 1.225 - rng.uniform(0.25, 0.42)))], 0.007, 'whiterope', 6)
    # four buoys hung along her port rail
    for x, z, r, k in ((1.55, 0.99, 0.148, 0), (1.27, 0.90, 0.140, 1), (0.98, 0.88, 0.130, 2), (0.70, 0.89, 0.148, 3)): y = gun(x) + 0.035 + r; buoy(m, (x, y, z), r, 'buoy', (0.1 * (k - 1.5), -0.35, 1), 'navy'); t = V((x, y, z)) + V((0.1 * (k - 1.5), -0.35, 1)).normalized() * r * 1.25; m.tube([t, R(x - 0.02, 1.345, 1, 0.0)], 0.007, 'greenrope' if k % 2 else 'whiterope', 6); m.turned([(-0.03, 0.03), (0.03, 0.03)], R(x - 0.02, 1.35, 1, 0.02), (1, 0, 0), 'greenrope', 12)
    for x, l, mat in ((0.34, 0.27, 'bluebag'), (-0.13, 0.34, 'bluebag')):  # two blue oilskin jackets over the starboard rail
        w = 0.20; y = -(gun(max(0.02, x)) - 0.02) if x > 0 else -0.80; Z = 1.62 if x > 0 else 1.67; fold = lambda u, v, s: V((x + lerp(-w, w, u) * (1 - 0.1 * v), y + s * (0.024 + 0.07 * math.sin(2.6 * v) * math.sin(3.14 * u) ** 0.5 + 0.014 * math.sin(11 * u + 4 * v) + 0.010 * math.sin(17 * v - 6 * u)), Z + 0.02 - l * v - 0.015 * math.sin(5 * u))); [m.sheet([[fold(u, v, s) for v in np.linspace(0, 1, 9)] for u in np.linspace(0, 1, 13)], mat, flip=s > 0) for s in (1, -1)]; m.sheet([[fold(u, 0, s) for s in (-1, 1)] for u in np.linspace(0, 1, 13)], mat)

def hauler(m):
    # the net hauler: a black roller between tall guides, its blue casing, and the wheel that pulls the net, on a post; the post's place across the boat is judged
    y = -0.02; B = lambda c, d, mat, r=0.012: m.slab([(x, y - d / 2, z) for x, z in c], (0, d, 0), mat, r)
    m.turned([(0, 0.10), (0.015, 0.10), (0.017, 0.05), (0.06, 0.045), (0.36, 0.045)], (5.55, y, 1.10 + 0.1), (0, 0, 1), 'pipe', 22); m.turned([(0, 0.075), (0.06, 0.075)], (5.55, y, 1.44), (0, 0, 1), 'steel', 22)
    m.rail([(5.765, y, 2.53), (6.005, y, 1.90), (6.015, y, 1.55), (5.90, y, 1.425), (5.60, y, 1.425), (5.60, y, 1.85), (5.625, y, 2.28)], 0.024, 0.09, 'pipe'); m.tube([(5.68, y - 0.12, 1.45), (5.69, y - 0.16, 2.30)], 0.03, 'pale', 12)  # its frame: a bent pipe, the roller between its two sides with its axle fore and aft
    m.turned([(-0.175, 0.0), (-0.175, 0.19), (-0.15, 0.185), (0.15, 0.185), (0.175, 0.19), (0.175, 0.0)], (5.81, y, 1.72), (1, 0, 0), 'rubber', 40); m.tube([(6.04, y, 1.72), (5.56, y, 1.72)], 0.03, 'steel', 14); [m.turned([(-0.006, 0.0), (-0.006, 0.20), (0.006, 0.20), (0.006, 0.0)], (x, y, 1.72), (1, 0, 0), 'steel', 34) for x in (5.625, 5.988)]
    for d in (-0.13, 0.13): m.slab([(5.60, y + d, 1.46), (5.575, y + d, 2.02), (5.55, y + d, 2.24), (5.52, y + d, 2.25), (5.44, y + d, 2.05), (5.40, y + d, 1.90), (5.34, y + d, 1.46)], (0, -np.sign(d) * 0.014, 0), 'blue', 0.003)
    m.slab([(5.545, y - 0.13, 2.25), (5.545, y + 0.13, 2.25), (5.40, y + 0.13, 1.90), (5.40, y - 0.13, 1.90)], (-0.012, 0, 0), 'blue', 0); m.slab([(5.96, y - 0.21, 1.50), (5.98, y - 0.21, 1.95), (5.90, y - 0.21, 2.21), (5.84, y - 0.21, 2.17), (5.78, y - 0.21, 1.90), (5.80, y - 0.21, 1.50)], (0, 0.014, 0), 'blue', 0.003)
    B([(5.64, 1.40), (5.64, 1.92), (5.40, 1.93), (4.86, 1.74), (4.80, 1.62), (4.82, 1.40), (4.98, 1.33), (5.45, 1.34)], 0.24, 'blue', 0.02); m.turned([(0, 0.0), (0, 0.12), (0.02, 0.135), (0.14, 0.135), (0.16, 0.12), (0.17, 0.05), (0.20, 0.05), (0.2, 0)], (5.20, y + 0.11, 1.66), (0, 1, 0), 'blue', 30); m.turned([(0, 0.10), (0.10, 0.10), (0.12, 0.08), (0.12, 0)], (5.42, y + 0.11, 1.66), (0, 1, 0), 'blue', 24)
    m.turned([(-0.03, 0.05), (-0.03, 0.125), (0.03, 0.125), (0.03, 0.05), (-0.03, 0.05)], (4.955, y + 0.15, 1.395), (0, 1, 0), 'blue', 30); m.turned([(0, 0.0), (0.0, 0.05), (0.04, 0.045), (0.05, 0)], (4.955, y + 0.15, 1.395), (0, 1, 0), 'steel', 18)
    for k in range(18): a = k * 2 * math.pi / 18; c = V((4.955 + 0.13 * math.cos(a), y + 0.15, 1.395 + 0.13 * math.sin(a))); m.box((c.x - 0.012, c.x + 0.012), (c.y - 0.025, c.y + 0.025), (c.z - 0.012, c.z + 0.012), 'blue', 0.003)
    for d in (-0.085, 0.085): m.beam((4.86, y + 0.15 + d, 1.60), (4.56, y + 0.15 + d, 1.40), 0.05, 0.012, 'blue', (0, 1, 0))
    c = V((4.60, y + 0.15, 1.455)); m.turned([(-0.05, 0.085), (-0.058, 0.11), (-0.06, 0.15), (-0.045, 0.178), (-0.02, 0.186), (0.02, 0.186), (0.045, 0.178), (0.06, 0.15), (0.058, 0.11), (0.05, 0.085)], c, (0, 1, 0), 'rubber', 44); m.turned([(-0.05, 0.088), (-0.03, 0.08), (-0.02, 0.03), (-0.06, 0.025), (-0.06, 0)], c, (0, 1, 0), 'hub', 28); m.turned([(0.05, 0.088), (0.03, 0.08), (0.02, 0.03), (0.06, 0.025), (0.06, 0)], c, (0, 1, 0), 'hub', 28); m.tube([c - V((0, 0.10, 0)), c + V((0, 0.10, 0))], 0.014, 'steel', 12)
    for k in range(4): d = 0.03 * k; hose(m, [(5.34 - d, y + 0.10 - d, 1.40), (5.50 - d, y + 0.16 - d, 1.28 - d * 0.4), (5.66 + d * 0.5, y + 0.18 - d, 1.22), (5.80 - d, y + 0.1 - d, 1.33 + d)] if k % 2 else [(5.72 + d, y + 0.12 - d, 1.44), (5.68 + d, y + 0.2, 1.30), (5.58, y + 0.24 + d, 1.20), (5.46 - d, y + 0.2, 1.16)], 0.014, 'rubber', 24)
    hose(m, [(5.10, y + 0.15, 1.52), (4.98, y + 0.24, 1.60), (4.90, y + 0.24, 1.52), (4.95, y + 0.2, 1.44)], 0.010, 'steel', 20)

def davit(m):
    # the pot hauler on its davit, just inside her port rail
    x, y = 2.955, 1.06; m.rail([(x, y, F), (x, y, 1.885), (3.20, y, 1.885)], 0.05, 0.10, 'pipe'); m.turned([(0, 0.11), (0.014, 0.11), (0.016, 0.05)], (x, y, F), (0, 0, 1), 'pipe', 20)
    for d in (0.06, 0.115): m.slab([(3.24 + (0.13 if c > 0 else -0.14) + 0.118 * math.cos(a), y + d, 1.53 + 0.118 * math.sin(a)) for c, a in [(1, a) for a in np.linspace(-1.571, 1.571, 9)] + [(-1, a) for a in np.linspace(1.571, 4.712, 9)]], (0, 0.012, 0), 'plate', 0.003)
    for bx, bz in ((3.42, 1.53), (3.05, 1.53), (3.30, 1.60), (3.24, 1.46)): m.turned([(0, 0.014), (0.01, 0.014), (0.012, 0.0)], (bx, y + 0.127, bz), (0, 1, 0), 'steel', 10)
    m.turned([(-0.03, 0.06), (-0.03, 0.10), (-0.008, 0.07), (0.008, 0.07), (0.03, 0.10), (0.03, 0.06)], (3.36, y + 0.09, 1.53), (0, 1, 0), 'steel', 28)
    a = V((2.90, y + 0.02, 1.66)); d = V((-0.55, 0.0, -0.62)).normalized(); m.turned([(0.16, 0.0), (0.15, 0.06), (0.10, 0.13), (0.02, 0.175), (0.0, 0.18), (-0.012, 0.17), (0.0, 0.10), (0.02, 0.0)], a, d, 'rubber', 36); m.turned([(-0.005, 0.176), (0.012, 0.188), (0.03, 0.176)], a, d, 'steel', 36)
    for k in range(4): hose(m, [(3.10 + 0.03 * k, y + 0.02, 1.86), (3.20 + 0.03 * k, y + 0.05, 1.80 - 0.01 * k), (3.24 - 0.05 * k, y + 0.08, 1.70), (3.20 - 0.05 * k, y + 0.07, 1.62)], 0.011, 'greenrope' if k == 0 else 'whiterope', 16)
    for k in range(3): hose(m, [(2.93 - 0.02 * k, y - 0.03 * k, 1.50), (2.86, y - 0.05 - 0.02 * k, 1.30), (2.88 + 0.03 * k, y - 0.05, 1.0), (3.02 + 0.03 * k, y - 0.04, 0.70), (3.06, y - 0.05 * k, F + 0.05)], 0.016, 'rubber', 26)
    for k in range(3): m.tube([(3.10 + 0.05 * math.cos(t), y + 0.055 * math.sin(t), 1.90 + 0.01 * k + 0.015 * math.sin(3 * t)) for t in np.linspace(0, 6.28, 14)], 0.012, 'greenrope', 6)

def stern(m):
    # a platform of pipe out over her stern, held by stays, with fish boxes stood on it
    Y, x1, z0, z1, z2 = 0.78, -1.02, 1.20, 1.45, 1.66
    for z, r in ((z0, 0.022), (z1, 0.013), (z2, 0.019)): m.rail([(0.03, Y, z), (x1, Y, z), (x1, -Y, z), (0.03, -Y, z)], r, 0.05, 'pipe')
    for q in (1, -1): [m.tube([(x, q * Y, z0), (x, q * Y, z2)], 0.015, 'pipe', 10) for x in (0.03, -0.55, x1)]; m.tube([(x1 + 0.04, q * Y, z0), (-0.01, q * 0.72, 0.30)], 0.020, 'pipe', 12); m.tube([(-0.62, q * Y, z0), (-0.02, q * 0.74, 0.76)], 0.020, 'pipe', 12); m.tube([(0.03, q * Y, z0), (0.05, q * 0.86, rail(0))], 0.02, 'pipe', 12); m.box((-0.03, -0.002), sorted((q * 0.66, q * 0.78)), (0.24, 0.36), 'steel', 0.004)
    m.tube([(x1, 0, z0), (x1, 0, z2)], 0.015, 'pipe', 10); [m.beam((x, -Y, z0 + 0.012), (x, Y, z0 + 0.012), 0.07, 0.015, 'grey') for x in np.arange(-0.96, 0.0, 0.12)]
    for y in (0.37, -0.37):
        bx = lambda x, l, w, z, h, mat: m.sheet([[(x + sx * (l / 2 + o), y + sy * (w / 2 + o), z + h * t) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))] for t, o in ((0, -0.25), (0, -0.02), (0.9, 0), (0.9, 0.018), (1, 0.018), (1, -0.012), (0.06, -0.03), (0.06, -0.25))], mat, smooth=False)
        bx(-0.785, 0.40, 0.68, z0 + 0.03, 0.45, 'white'); bx(-0.785, 0.37, 0.66, z0 + 0.485, 0.26, 'white'); m.box((-0.95, -0.62), (y - 0.29, y + 0.29), (z0 + 0.66, z0 + 0.68), 'worn', 0)
    # white and blue rope hung on the near corner, a blue bag, an orange hank on the far one
    rng = np.random.default_rng(12)
    for k in range(20): x, l, w = -0.16 - rng.uniform(0, 0.16), rng.uniform(0.30, 0.52), rng.uniform(0.04, 0.10); m.tube([(x + w * math.sin(t), Y + 0.045 + 0.03 * math.cos(t * 2 + k), z2 + 0.03 - l * (0.5 - 0.5 * math.cos(t))) for t in np.linspace(0, 6.2832, 24)], 0.008, 'whiterope', 6)
    hose(m, [(-0.30, Y + 0.07, 1.58), (-0.06, Y + 0.10, 1.66), (0.10, Y + 0.12, 1.50), (0.06, Y + 0.10, 1.30), (-0.10, Y + 0.08, 1.20)], 0.013, 'whiterope', 26); m.sheet([[V((-0.02 - 0.17 * u, Y + 0.03 + 0.03 * math.sin(3.14 * v) + 0.01 * math.sin(9 * u), 1.70 - 0.42 * v)) for v in np.linspace(0, 1, 9)] for u in np.linspace(0, 1, 9)], 'tealbag'); m.sheet([[V((-0.02 - 0.17 * u, Y + 0.02, 1.70 - 0.42 * v)) for v in np.linspace(0, 1, 9)] for u in np.linspace(0, 1, 9)], 'tealbag', flip=True)
    for k in range(7): x = x1 - 0.01 - 0.008 * k; m.tube([(x + 0.018 * math.cos(t * 3 + k), -Y + 0.05 + 0.05 * math.sin(t + k * 0.5) + 0.01 * k, z2 - 0.02 - (0.36 + 0.015 * k) * (0.5 - 0.5 * math.cos(t))) for t in np.linspace(0, 6.2832, 20)], 0.009, 'orangerope', 6)
    # a bare wooden patch at each after corner of her band
    for q in (1, -1): c = [S.top(u, 0.034) for u in (0.0, 0.012, 0.022)]; d = [S.side(u, 1) + V((0, 0.034 * min(1, (1 - u) * 14), 0.0)) for u in (0.0, 0.012, 0.022)]; m.sheet([[flip(a, q), flip(b + V((0, 0, 0.02)), q)] for a, b in zip(c, d)], 'bare', flip=q < 0); m.beam((0.07, q * 1.10, rail(0)), (0.07, q * 1.10, rail(0) + 0.19), 0.10, 0.10, 'bare', (1, 0, 0))
    # nets and tubs on her after deck
    heap(m, 0.55, 0.28, F, 0.42, 0.62, 0.42, ('net', 'greenrope', 'netline', 'whiterope'), 9, 80); tub(m, 0.62, -0.72, 0.60, 0.44, F, 0.34, 'bluebag'); tub(m, 4.35, -0.45, 0.62, 0.44, F, 0.30, 'bluebag'); tub(m, 4.35, 0.25, 0.62, 0.44, F, 0.30, 'white')

def numbers(m):
    for q in (1, -1):
        tree = m.wall()
        for a0, a1, b0, b1 in (((6.686, 1.102), (6.202, 1.019), (6.616, 0.831), (6.189, 0.763)), ((1.074, 0.703), (0.549, 0.712), (1.024, 0.439), (0.554, 0.468))):  # the corners of her number as measured to port: tops, then feet, fore end first
            c = [(a0, a1), (b0, b1)] if q > 0 else [(a1, a0), (b1, b0)]
            for mat, dx, dz, o in (('shade', -0.013, -0.011, 0.003), ('ink', 0, 0, 0.0055)):
                k = len(m.parts); m.words('SC6', (0, 0, 0), (1, 0, 0), (0, 0, 1), 1.0, mat, FONT, 1.0); vs = [v.co for g in m.parts[k:] for v in g.vertices]; x0, x1, z0, z1 = min(v.x for v in vs), max(v.x for v in vs), min(v.z for v in vs), max(v.z for v in vs)
                def laid(p):
                    u, v = (p.x - x0) / (x1 - x0), (p.z - z0) / (z1 - z0); t, f = [[lerp(e[0][i], e[1][i], u) for i in (0, 1)] for e in c]; x, z = lerp(f[0], t[0], v) + dx * q, lerp(f[1], t[1], v) + dz; h = tree.ray_cast(V((x, q * 4, z)), V((0, -q, 0)))[0]; return h + V((0, q * o, 0))
                m.bend(k, laid)
        # drains with slats, and two pipes
        for x0, x1, z0, z1 in ((2.61, 2.33, 0.405, 0.265), (1.865, 1.59, 0.435, 0.295)):
            g = lambda x, z, o=0.0: tree.ray_cast(V((x, q * 4, z)), V((0, -q, 0)))[0] + V((0, q * o, 0)); m.sheet([[g(lerp(x0, x1, u), lerp(z0, z1, v), 0.006) for v in np.linspace(0, 1, 4)] for u in np.linspace(0, 1, 6)], 'vent', flip=q > 0); m.tube([g(x, z, 0.006) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1), (x0, z0))], 0.009, 'steel', 6)
            for k in range(1, 6): x = lerp(x0, x1, k / 6); m.tube([g(x, z0, 0.008), g(x, z1, 0.008)], 0.007, 'steel', 6)
        for x, z, r in ((4.22, 0.32, 0.028), (0.13, 0.715, 0.03)): h, n = tree.ray_cast(V((x, q * 4, z)), V((0, -q, 0)))[:2]; n = n * (1 if n.y * q > 0 else -1); m.turned([(-0.02, r), (0.01, r), (0.014, r * 0.8), (0.004, r * 0.7)], h, n, 'dark', 18); m.turned([(0.006, r * 0.75), (0.007, 0)], h, n, 'black', 16)

def paint():
    d = looks(); flat = lambda c, r=0.4, k=0.0: (lambda p: (c, r, k, 0.0)); pipe = lambda p: (p.mix(p.ramp(p.noise(6, 6), 0.35, 0.7), (0.36, 0.355, 0.34), (0.50, 0.495, 0.48)), 0.42, 0.6, p.m('MULTIPLY', p.noise(60, 3), 0.0002))
    cloth = lambda a, b, r=0.85: (lambda p: (p.mix(p.ramp(p.noise(2.2, 5), 0.35, 0.7), a, b), r, 0.0, p.m('MULTIPLY', p.noise(5, 4), 0.004)))
    d.update({'hull': L.gloss((0.66, 0.645, 0.575), 0.2, 0.22, 0.03, (0.45, 0.36, 0.22), 0.3), 'boot': L.gloss((0.25, 0.012, 0.028), 0.25, 0.25, 0.05, rough=0.4), 'foul': L.gloss((0.018, 0.030, 0.026), 0.4, 0.5, 0.1, (0.05, 0.06, 0.03), 0.8), 'belt': L.gloss((0.235, 0.265, 0.285), 0.2, 0.25, 0.05, rough=0.45), 'trim': L.gloss((0.40, 0.42, 0.43), 0.3, 0.3, 0.05, rough=0.45), 'inside': L.gloss((0.115, 0.042, 0.026), 0.35, 0.3, 0.06, rough=0.45), 'varnish': L.gloss((0.20, 0.082, 0.045), 0.35, 0.3, 0.06, (0.30, 0.20, 0.13), 0.35), 'cream': L.gloss((0.60, 0.57, 0.50), 0.3, 0.3, 0.06, rough=0.5),
        'white': L.gloss((0.68, 0.68, 0.655), 0.2, 0.25, 0.04, (0.45, 0.36, 0.24), 0.35), 'worn': L.gloss((0.33, 0.31, 0.275), 0.5, 0.5, 0.12, (0.20, 0.15, 0.09), 0.6), 'roof': L.gloss((0.29, 0.32, 0.325), 0.2, 0.25, 0.05, rough=0.5), 'deck': L.gloss((0.30, 0.32, 0.32), 0.3, 0.3, 0.05, rough=0.7), 'pipe': pipe, 'post': L.gloss((0.075, 0.040, 0.026), 0.4, 0.4, 0.1, rough=0.8), 'bare': L.gloss((0.42, 0.33, 0.17), 0.4, 0.4, 0.1, (0.30, 0.25, 0.18), 0.7), 'frame': flat((0.24, 0.25, 0.29), 0.4, 0.5), 'pale': flat((0.55, 0.55, 0.53), 0.5), 'wood': flat((0.36, 0.30, 0.22), 0.7), 'plate': L.gloss((0.33, 0.30, 0.22), 0.3, 0.3, 0.05, rough=0.5),
        'blue': L.gloss((0.012, 0.155, 0.46), 0.25, 0.3, 0.06, (0.10, 0.10, 0.10), 0.35), 'rubber': flat((0.018, 0.018, 0.020), 0.7), 'hub': flat((0.42, 0.25, 0.25), 0.6), 'sail': cloth((0.235, 0.048, 0.034), (0.31, 0.070, 0.048)), 'hem': flat((0.20, 0.042, 0.030), 0.85), 'sailmarks': flat((0.72, 0.68, 0.64), 0.8), 'ghost': flat((0.19, 0.040, 0.030), 0.85), 'flag': cloth((0.035, 0.038, 0.045), (0.075, 0.08, 0.09)), 'flagyellow': cloth((0.33, 0.27, 0.08), (0.42, 0.35, 0.12)), 'ink': flat((0.008, 0.010, 0.030), 0.35), 'shade': flat((0.42, 0.42, 0.46), 0.5), 'vent': flat((0.10, 0.11, 0.115), 0.6), 'buoy': L.gloss((0.78, 0.085, 0.045), 0.2, 0.3, 0.0, rough=0.4),
        'whiterope': L.twine((0.55, 0.55, 0.54), (0.66, 0.66, 0.64)), 'rope': L.twine((0.36, 0.33, 0.27), (0.24, 0.22, 0.18)), 'greenrope': L.twine((0.05, 0.25, 0.20), (0.10, 0.36, 0.30)), 'orangerope': L.twine((0.48, 0.25, 0.15), (0.40, 0.22, 0.14)), 'wire': flat((0.25, 0.25, 0.25), 0.5, 0.5), 'bluebag': L.gloss((0.018, 0.05, 0.30), 0.3, 0.4, 0.02, rough=0.55), 'tealbag': cloth((0.012, 0.09, 0.17), (0.02, 0.13, 0.22)), 'redlamp': flat((0.22, 0.008, 0.02), 0.2), 'glasslamp': flat((0.55, 0.58, 0.58), 0.15), 'red': flat((0.42, 0.02, 0.03), 0.4)})
    return d

def angelus():
    m = Vessel('angelus'); shell(m, S, band=0.095, belt=O, thick=0.072, floor=F, fore=FORE, snug=True); k = m.mats['inside'] if 'inside' in m.mats else -1; m.bend(0, lambda p: V((max(p.x, 0.065), p.y, p.z)), lambda me: any(f.material_index != k for f in me.polygons)); numbers(m); [f(m) for f in (decks, house, roof, sail, rails, hauler, davit, stern)]; return m.done(paint())

SHOTS = [('A', [3.389, 9.6044, 1.8829, 2.4506, 0.6644, 1.4398, 6.6173, 546, 409.5, 0.0223], (130, 0, 850, 560)), ('B', [3.389, 9.6044, 1.8829, 2.4506, 0.6644, 1.4398, 6.6173, 546, 409.5, 0.0223], (430, 250, 850, 560)), ('C', [3.389, 9.6044, 1.8829, 2.4506, 0.6644, 1.4398, 6.6173, 546, 409.5, 0.0223], (130, 300, 540, 560))]
if __name__ == '__main__':
    o = angelus(); print('triangles', sum(len(p.vertices) - 2 for p in o.data.polygons)); big = 'big' in sys.argv
    if 'photos' in sys.argv: photos(o, SHOTS, o.name)
    elif 'look' in sys.argv:
        for n, eye, to, lens in (('port', (8.6, 10.5, 2.8), (3.3, 0, 1.9), 40), ('bow', (15, -5, 3.4), (3.6, 0, 1.9), 52), ('aft', (-6.0, 5.8, 4.2), (2.4, 0, 1.6), 42), ('well', (6.6, 3.2, 4.2), (2.6, 0, 1.0), 32), ('low', (9, 6, -1.2), (3.4, 0, 0.3), 45), ('star', (1.5, -11, 2.6), (3.2, 0, 1.9), 40)):
            if n in sys.argv[2:]: picture(o, f'/tmp/s/{o.name}_{n}.png', eye, to, lens, *((1500, 850, 12) if big else (900, 510, 6)))
    else:
        bake(o, int(os.environ.get('SIZE', 4096))); o.matrix_world = Matrix.Rotation(-math.pi / 2, 4, 'Z') @ Matrix.Translation((-3.625, 0, 0)); bpy.ops.export_scene.gltf(filepath=f'/tmp/close/{o.name}.glb', use_selection=True, export_yup=True, export_image_format='AUTO', export_tangents=False)
