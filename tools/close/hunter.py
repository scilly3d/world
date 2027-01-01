# Hunter II, SC56, a fishing boat of St Mary's: 8.2 m, built in wood in 1977 (the government's lists of fishing vessels). One photograph, from the Old Quay on 28 October 1991, of her standing on her legs on Town Beach below the Mermaid (John Luxton, flickr.com/photos/jhluxton/39760227823); it shows her stern and her starboard side, turned well away.
# The camera's place was known from the quay and the buildings. Her own place was worked out with her from the top and the paint line of her stern, her rail and paint line to starboard, the corners of her wheelhouse, the foot of her rudder and her length: 1 pixel, about 3 cm across the picture. Along her length the picture is four times less sure.
# Measured: her stern and its lettering, sheer, wheelhouse and the windows in its back and starboard side, roof, mast, rudder, legs, the pipe davit. Judged: her port side (taken as the starboard), her bow and stem, the front of the wheelhouse, the numbers on her bows, what is on deck beyond what shows over her rail, and the bottom. x runs from her stern to her bow, y to port, 0 is her paint line.
from karenza import *
O, UP = 0.03, 0.05  # UP: how far her paint line stands over the water
X = [0, .6, 1.2, 2, 3, 4, 5, 6, 6.8, 7.4, 7.8, 8.05]; TOP_Y = [1.391, 1.428, 1.461, 1.493, 1.507, 1.455, 1.292, 1.015, .711, .435, .227, .087]; TOP_Z = [.974, .942, .918, .9, .9, .925, .974, 1.047, 1.124, 1.191, 1.241, 1.274, 1.295]
BX = [.02, .6, 1.2, 2, 3, 4, 5, 6, 6.6, 7.1, 7.4]; BY = [1.218, 1.25, 1.28, 1.31, 1.31, 1.23, 1.03, .70, .44, .21, .08]
S = Shape(X, [y * 0.985 - O for y in TOP_Y], [z - 0.13 for z in TOP_Z], [y - O for y in TOP_Y], TOP_Z, BX, BY, [0, 0], (7.56, 8.13, 8.2), [0, .75, 3, 5.5, 6.6, 7.2, 7.56], [-1.10, -1.10, -1.07, -.98, -.80, -.48, 0.0], [0, 1, 2.6, 4.2, 5.6, 6.6, 7.2, 7.56], [-.21, -.36, -.52, -.56, -.52, -.42, -.24, 0.0])
F, FORE, HW, A, B = 0.30, 7.7, 0.715, 2.56, 3.87; gun = lambda x: float(S.gy(x)); rail = lambda x: float(S.gz(x)); FD = lambda x: rail(x) - 0.28
LOW, HIGH = (lambda x: 1.88 - .01 * (x - 2.6)), (lambda x: 2.36 + .02 * (x - 2.6)); TOP = lambda x: 2.47 + 0.055 * (x - A)

def decks(m):
    xs = np.linspace(5.6, 7.85, 22); m.sheet([[(x, t * within(S, x, FD(x), max(0.02, gun(x) - 0.09)), FD(x) + 0.02 * (1 - t * t)) for t in np.linspace(-1, 1, 9)] for x in xs], 'deck', smooth=True)
    g, h = within(S, 5.6, F + .02, gun(5.6) - .09), within(S, 5.6, FD(5.6), gun(5.6) - .09); m.slab([(5.6, -g, F), (5.6, g, F), (5.6, h, FD(5.6) + .005), (5.6, -h, FD(5.6) + .005)], (0.03, 0, 0), 'inside', 0); m.box((5.58, 5.64), (-h + .02, h - .02), (FD(5.6) - .03, FD(5.6) + .02), 'wood', 0.008)
    b = [V((x, max(0.0, gun(x) + 0.02), rail(x) + 0.008)) for x in np.linspace(7.6, 8.19, 12)]; m.sheet([[V((p.x, p.y * t, p.z + 0.004)) for t in np.linspace(-1, 1, 5)] for p in b], 'trim', smooth=False)
    path = [S.side(1, t) for t in np.linspace(0, 1, 9)] + [V((8.2, 0, 1.295))]
    for p, q in zip(path, path[1:]): m.beam(p + V((0.005, 0, 0)), q + V((0.005, 0, 0.004)), 0.07, 0.04, 'hull', (0, 1, 0))
    m.beam((8.15, 0, 1.16), (8.19, 0, 1.40), 0.09, 0.11, 'wood', (0, 1, 0)); m.beam((7.35, 0, .85), (7.35, 0, 1.44), 0.11, 0.11, 'wood', (1, 0, 0)); m.tube([(7.35, -0.15, 1.36), (7.35, 0.15, 1.36)], 0.013, 'steel', 10)
    for k in range(4): m.tube([(7.35 + 0.09 * math.cos(t), 0.09 * math.sin(t), 1.20 + 0.026 * k + 0.008 * math.sin(2 * t + k)) for t in np.linspace(0, 6.2832, 22)], 0.013, 'hemp', 7)
    for q in (1, -1):
        m.slab([(7.90, q * 0.05, rail(7.9) + .02), (8.25, q * 0.05, rail(8.1) + .05), (8.27, q * 0.05, rail(8.1) + .12), (7.95, q * 0.05, rail(7.9) + .07)], (0, q * 0.008, 0), 'steel', 0.002)
        for x in (1.0, 6.3): y = q * (gun(x) - 0.03); z = rail(x) + 0.016; [m.box((x + d - 0.02, x + d + 0.02), (y - 0.018, y + 0.018), (z, z + 0.05), 'steel', 0.006) for d in (-0.05, 0.05)]; m.tube([(x - 0.12, y, z + 0.06), (x + 0.12, y, z + 0.06)], 0.014, 'steel', 8)
        for x in (1.95, 2.9, 3.85): n = min(np.linspace(0, 1, 60), key=lambda t: abs(S.side(x / 8.13, t).z - 0.27)); p = S.side(x / 8.13, n); m.turned([(-0.01, 0.045), (0.008, 0.045), (0.012, 0.03), (0.002, 0.028), (0.002, 0)], flip(p, q), (0, q, 0.12), 'pale', 18)
    m.turned([(-0.07, 0), (-0.07, 0.03), (0.07, 0.03), (0.07, 0)], (8.24, 0, rail(8.1) + .08), (0, 1, 0), 'dark', 14)
    m.box((1.15, 2.1), (-0.42, 0.42), (F, F + 0.26), 'grey', 0.03); m.box((1.12, 2.13), (-0.45, 0.45), (F + 0.26, F + 0.30), 'deck', 0.01)

def cabin(m):
    w, t = HW, 0.035; z0, z1 = 1.80, 2.42; ed = [A, 3.06, 3.57, B]; wins = [(2.66, 2.92), (3.18, 3.45), (3.66, 3.79)]
    for q in (1, -1):
        P = lambda x, z, o=0.0: V((x, q * (w + o), z)); r = (lambda c: c) if q < 0 else (lambda c: [c[1], c[0], c[3], c[2]])
        m.slab([P(A, F), P(B, F), P(B, z0), P(A, z0)][::-q], (0, -q * t, 0), 'white', 0); m.slab([P(A, z1), P(B, z1), P(B, TOP(B) + .02), P(A, TOP(A) + .02)][::-q], (0, -q * t, 0), 'white', 0)
        for (x0, x1), e0, e1 in zip(wins, ed, ed[1:]): wall(m, r([P(e0, z0), P(e1, z0), P(e1, z1), P(e0, z1)]), r([P(x0, LOW(x0)), P(x1, LOW(x1)), P(x1, HIGH(x1)), P(x0, HIGH(x0))]), 0.035, t, seal=0.4)
        for x, d in ((A, 1), (B, -1)): m.box(sorted((x - d * 0.004, x + d * 0.05)), sorted((q * (w - 0.05), q * (w + 0.004))), (F, TOP(x)), 'white', 0.006)
        m.beam(P(A, 1.06, 0.006), P(B, 1.06, 0.006), 0.03, 0.02, 'white', (0, 0, 1))
    # her back, with two lights, rust under them; her front, with three, judged
    for a, b, c, d in ((-w, 0.0, -0.47, -0.13), (0.0, w, 0.115, 0.455)): wall(m, [(A, b, z0), (A, a, z0), (A, a, z1), (A, b, z1)], [(A, d, 1.91), (A, c, 1.91), (A, c, 2.37), (A, d, 2.37)], 0.03, t, seal=0.4)
    m.slab([(A, w, F), (A, -w, F), (A, -w, z0), (A, w, z0)], (t, 0, 0), 'rusty', 0); m.slab([(A, w, z1), (A, -w, z1), (A, -w, TOP(A) + .02), (A, w, TOP(A) + .02)], (t, 0, 0), 'white', 0)
    for a, b, c, d in ((-w, -0.24, -0.63, -0.29), (-0.24, 0.24, -0.19, 0.19), (0.24, w, 0.29, 0.63)): wall(m, [(B, a, z0), (B, b, z0), (B, b, z1), (B, a, z1)], [(B, c, 1.90), (B, d, 1.90), (B, d, 2.36), (B, c, 2.36)], 0.035, t, seal=0.4)
    m.slab([(B, -w, F), (B, w, F), (B, w, z0), (B, -w, z0)], (-t, 0, 0), 'white', 0); m.slab([(B, -w, z1), (B, w, z1), (B, w, TOP(B) + .02), (B, -w, TOP(B) + .02)], (-t, 0, 0), 'white', 0)
    for y0, y1, mat in ((-0.62, -0.08, 'white'),): m.box((A - 0.018, A - 0.002), (y0, y1), (F + .08, 1.60), mat, 0.004); m.turned([(0, 0.02), (0.03, 0.025), (0.035, 0)], (A - 0.018, -0.14, 1.12), (-1, 0, 0), 'steel', 12)
    # the roof: dark, with a pale edge forward, and a raft or cover lying along its after end, white over red
    lo = [(3.98, 0), (3.98, 0.72), (3.90, 0.775), (2.44, 0.775), (2.42, 0.0)]
    for q in (1, -1):
        a, b = [V((x, q * y, TOP(x))) for x, y in lo], [V((x, q * y * .985, TOP(x) + 0.055)) for x, y in lo]; m.sheet([a, b], 'white', smooth=False, flip=q < 0); m.sheet([b, [V((p.x, p.y * .5, p.z + .03)) for p in b], [V((p.x, 0, p.z + 0.045)) for p in b]], 'roof', smooth=False, flip=q < 0); m.sheet([a, [V((p.x, 0, p.z + 0.003)) for p in a]], 'white', smooth=False, flip=q > 0); m.tube(b, 0.010, 'white', 8)
    g = lambda s, v, r: V((2.72 + r * 1.35 * math.cos(v), lerp(-0.55, 0.52, s), TOP(2.7) + .13 - 0.02 * s + r * 0.75 * math.sin(v) * (1 + .05 * math.sin(9 * s))))
    m.sheet([[g(s, v, 0.19 * (1 - abs(2 * s - 1) ** 8) ** .5) for v in np.linspace(0, 2 * math.pi, 25)] for s in np.linspace(0, 1, 26)], 'roofcover', flip=False)
    m.sheet([[g(s, v, 0.196) + V((0, 0, .006)) for v in np.linspace(0.75, 2.5, 9)] for s in np.linspace(.07, .90, 18)], 'pale'); m.sheet([[g(s, v, 0.197) + V((0, 0, .004)) for v in np.linspace(2.5, 2.85, 4)] for s in np.linspace(.45, .97, 10)], 'redpaint')
    for s in (.2, .5, .8): m.tube([g(s, v, 0.203) for v in np.linspace(0, 2 * math.pi, 26)], 0.007, 'hemp', 6)
    m.turned([(0, 0.02), (0.15, 0.018), (0.16, 0.009), (1.9, 0.004)], (3.20, 0.11, TOP(3.2) + .08), (0.0, 0.095, 1), 'pale', 8); m.tube([(3.55, -0.45, TOP(3.5) + .06), (3.55, -0.45, TOP(3.5) + .24)], 0.012, 'steel', 8); lamp(m, (3.60, -0.45, TOP(3.5) + .28), (1, 0, -.1), 0.07, 0.11, 'steel')
    for q in (1, -1): m.box((3.5, 3.6), sorted((q * (w + .035), q * (w + .10))), (2.44, 2.53), 'black', 0.01); m.turned([(0, 0.03), (0.01, 0.028)], (3.55, q * (w + .10), 2.485), (0, q, 0), 'redlight' if q > 0 else 'greenlight', 14)
    # inside
    m.box((A + .05, B - .05), (-w + .05, w - .05), (F + .01, F + .03), 'deck', 0); m.box((3.55, 3.83), (-w + .04, w - .04), (F, 1.72), 'inside', 0.02); m.box((3.60, 3.75), (-0.1, 0.16), (1.72, 1.93), 'dark', 0.012); c = V((3.48, 0.32, 1.60)); m.tube([c + V((0, 0.17 * math.cos(a), 0.17 * math.sin(a))) for a in np.linspace(0, 6.2832, 26)], 0.012, 'wood', 8); [m.tube([c + V((0.04, 0, 0)), c + V((0, 0.17 * math.cos(a), 0.17 * math.sin(a)))], 0.008, 'steel', 6) for a in (0.5, 2.6, 4.7)]

def rig(m):
    at = lambda z: V((0.80, 0.14 - 0.043 * (z - F), z)); m.turned([(0, 0.062), (1.5, 0.060), (4.2, 0.050), (4.7, 0.046)], at(F), (0, -0.043, 1), 'mast', 20); m.turned([(0, 0.046), (1.25, 0.034), (1.27, 0.0)], at(5.0), (0, -0.043, 1), 'masthead', 16)
    m.tube([at(5.88), at(5.88) + V((0.05, -.19, .05)), at(5.96) + V((0.1, -.38, .07))], 0.014, 'dark', 8); m.turned([(-.05, .0), (-.05, .035), (.05, .035), (.05, 0)], at(5.96) + V((0.1, -.38, .03)), (0, 0, 1), 'dark', 14); m.turned([(-.04, 0), (-.035, .04), (.04, .04), (.06, 0)], at(6.14) + V((0, .07, 0)), (0, 0, 1), 'dark', 14)
    for z in (5.42, 5.05): m.turned([(-0.03, 0.055), (0.03, 0.055)], at(z), (0, 0, 1), 'dark', 16)
    m.box((0.72, 0.88), (-.16, -.07), (5.28, 5.42), 'dark', 0.012); lamp(m, at(4.27) + V((.09, -.03, 0)), (1, 0, -.5), 0.075, 0.12, 'steel')
    for x, y, z in ((0.22, 1.30, 1.72), (1.15, 1.42, None), (0.22, -1.36, None), (1.15, -1.43, None)): m.tube([at(5.2), (x, y, z or rail(x) + .22)], 0.008, 'hemp', 7); z and None; z or m.tube([(x, y, rail(x) + .26), (x, y, rail(x) - .06)], 0.013, 'steel', 8)
    m.tube([at(5.12), (2.62, .28, TOP(2.6) + .12)], 0.006, 'hemp', 6)
    # halyard with its red block, made fast by the mast
    m.tube([at(5.1), (0.45, 0.50, 2.28)], 0.007, 'hemp', 6); m.turned([(-.09, 0), (-.08, .03), (-.02, .05), (.05, .045), (.09, 0)], (0.45, .50, 2.2), (0, 0, 1), 'redpaint', 14); m.tube([(0.45, .50, 2.12), (0.60, .36, 1.5), (0.78, .2, 1.05)], 0.007, 'hemp', 6)

def gear(m):
    # a wooden post at her port quarter with a blue oilskin over it, nets and ropes along her stern
    m.beam((0.14, 1.33, F), (0.14, 1.31, 1.72), 0.07, 0.09, 'wood', (1, 0, 0)); m.tube([(0.14, 1.31, 1.66), (0.62, 1.02, 1.62)], 0.018, 'wood', 8)
    fold = lambda s, v, o: V((0.17 + .42 * s + .5 * o * (1 if v > 0 else -1), 1.30 - .27 * s + (.022 + o + .05 * abs(v) + .018 * math.sin(9 * s + 3 * v) * abs(v)) * math.tanh(v * 9), 1.665 - .035 * s + o + .02 * math.cos(min(1, abs(v) * 6) * 1.57) - (.31 + .05 * math.sin(5 * s + v)) * abs(v)))
    for o, turn in ((0.004, False), (0.0, True)): m.sheet([[fold(s, v, o) for v in np.linspace(-1, 1, 27)] for s in np.linspace(0, 1, 16)], 'bluecover', flip=turn)
    heap(m, 0.52, 0.72, F, 0.42, 0.52, 0.74, ('palenet', 'whiterope', 'palegreen', 'hemp'), 3, 150); heap(m, 0.48, -0.62, F, 0.36, 0.55, 0.60, ('net', 'hemp', 'palegreen', 'netline'), 8, 110)
    # ropes laid over the rail at her starboard quarter
    r = np.random.default_rng(5)
    for k in range(9): a = r.uniform(.14, .24); m.tube([(0.10 + .5 * a * math.sin(t) + .01 * k, -1.02 + .9 * a * math.cos(t) - .04 * k, rail(0) + .03 + .10 * (k / 9) + .035 * abs(math.sin(t * 1.5 + k))) for t in np.linspace(0, 6.2832, 26)], 0.013, 'hemp' if k % 3 else 'darkrope', 7)
    hose(m, [(0.05, -.55, rail(0) + .03), (0.10, -.2, rail(0) + .07), (0.08, .15, rail(0) + .05), (0.25, .4, rail(0) + .02)], 0.013, 'hemp')
    # a bunch of old net floats, orange and brown, hung in the port well
    for k, (x, y, z, c) in enumerate(((1.75, .68, 1.54, 'orange'), (1.88, .84, 1.66, 'brown'), (1.70, .88, 1.44, 'brown'), (1.90, .62, 1.72, 'brown'), (1.72, .60, 1.32, 'brown'), (1.9, .80, 1.36, 'orange'))): buoy(m, (x, y, z), 0.125, c, (.3 * (-1) ** k, .2, 1), 'dark')
    m.beam((1.85, .75, F), (1.85, .75, 1.86), 0.06, 0.06, 'wood', (1, 0, 0))
    # the davit of bent pipe over her starboard rail, and its block
    m.rail([(3.85, -1.15, F), (3.85, -1.36, 2.42), (3.90, -1.98, 2.38)], 0.030, 0.22, 'pipe'); m.turned([(0, 0.08), (0.012, 0.08), (0.014, 0.03)], (3.85, -1.15, F), (0, 0, 1), 'pipe', 16); m.turned([(-.03, 0), (-.03, .07), (-.01, .05), (.01, .05), (.03, .07), (.03, 0)], (3.9, -1.90, 2.22), (1, 0, 0), 'steel', 22); m.tube([(3.9, -1.90, 2.38), (3.9, -1.90, 2.24)], 0.009, 'steel', 7)
    # the pot hauler by the wheelhouse; a crate and floats on the foredeck, a tub, pots
    m.beam((4.35, -1.08, F), (4.35, -1.08, 1.08), 0.10, 0.10, 'grey', (1, 0, 0)); m.turned([(-0.06, 0.05), (-0.055, 0.17), (-0.02, 0.09), (0.02, 0.09), (0.055, 0.17), (0.06, 0.05)], (4.35, -1.10, 1.14), (1, 0, .0), 'steel', 30)
    tub(m, 5.20, -0.28, 0.42, 0.34, F + .38, 0.38, 'ply'); m.box((4.95, 5.45), (-.5, -.05), (F, F + .38), 'grey', .02); tub(m, 4.75, 0.55, 0.72, 0.46, F, 0.36, 'bluetub'); heap(m, 4.75, .55, F + .32, .32, .2, .16, ('net', 'hemp', 'netline'), 2, 40)
    for k in range(3): z = FD(6.0) + .01 + .165 * k; tub(m, 6.02 + .012 * k, -.20 + .02 * k, .56, .36, z, .17, 'fishbox')
    for k, (x, y, z, c) in enumerate(((5.90, -.28, 1.35, 'orange'), (6.10, -.10, 1.37, 'pale'), (6.0, -.16, 1.57, 'brown'), (6.17, -.30, 1.38, 'brown'))): buoy(m, (x, y, z), 0.12, c, (.3, .2 * (-1) ** k, 1), 'dark')
    coil(m, V((6.55, .2, FD(6.5) + .06)), 0.17, 6, (0, 0, 1), 0.9, 'hemp')
    # her legs, and the rudder, with the pale edge it shows
    for q in (1, -1): y = float(S.ly(4.05)) + 0.06; m.beam((4.05, q * y, .80), (4.12, q * (y + .03), -1.02), 0.15, 0.13, 'leg', (1, 0, 0)); m.box((3.97, 4.27), sorted((q * (y - .06), q * (y + .12))), (-1.06, -1.0), 'leg', .01); [m.turned([(0, .03), (.02, .03), (.022, 0)], (4.06, q * (y + .07), z), (0, q, 0), 'steel', 12) for z in (.66, .36)]
    m.slab([(-.02, -.022, -1.10), (.34, -.022, -1.10), (.34, -.022, -.30), (.10, -.022, -.16), (-.0, -.022, -.24)], (0, .044, 0), 'foul', .008); m.box((-.045, -.018), (-.026, .026), (-1.10, -.26), 'pale', .004); m.box((-.03, .80), (-.03, .03), (-1.15, -1.09), 'foul', .008)

def words(m):
    for s, a, b, z, h in (('HUNTER II', .575, -.375, .615, .125), ('SCILLY', .40, -.255, .385, .115)): k = len(m.parts); m.words(s, (-.004, (a + b) / 2, z), (0, -1, 0), (0, 0, 1), h, 'marks', FONT, 1.0); v = [c.co.y for o in m.parts[k:] for c in o.vertices]; g, c = (a - b) / (max(v) - min(v)), (max(v) + min(v)) / 2; m.bend(k, lambda p, g=g, c=c: V((p.x, (p.y - c) * g + (a + b) / 2, p.z + .035 * (p.y - .1))))
    lettered(m, S, 'SC56', 7.20, 6.45, .72, -.10, .22, 'marks', FONT)

def paint():
    d = paints(); flat = lambda c, r=0.4, k=0.0: (lambda p: (c, r, k, 0.0)); cloth = lambda a, b, r=0.85: (lambda p: (p.mix(p.ramp(p.noise(2.2, 5), 0.35, 0.7), a, b), r, 0.0, p.m('MULTIPLY', p.noise(5, 4), 0.004)))
    d.update({'hull': L.gloss((0.007, 0.034, 0.135), 0.35, 0.2, 0.07, (0.14, 0.17, 0.20), 0.4), 'boot': L.gloss((0.045, 0.16, 0.155), 0.4, 0.45, 0.08, (0.10, 0.12, 0.07), 0.65), 'foul': L.gloss((0.10, 0.055, 0.032), 0.5, 0.6, 0.12, (0.05, 0.07, 0.03), 0.85), 'line': L.gloss((0.60, 0.62, 0.60), 0.3, 0.3, 0.06, rough=0.5), 'belt': L.gloss((0.020, 0.075, 0.105), 0.4, 0.4, 0.10, (0.22, 0.17, 0.09), 0.55), 'trim': L.gloss((0.30, 0.25, 0.13), 0.45, 0.45, 0.10, (0.17, 0.13, 0.08), 0.7), 'inside': L.gloss((0.020, 0.085, 0.20), 0.4, 0.4, 0.08, (0.20, 0.20, 0.17), 0.6), 'deck': L.gloss((0.19, 0.20, 0.19), 0.5, 0.45, 0.08, rough=0.8),
        'white': L.gloss((0.62, 0.64, 0.63), 0.4, 0.35, 0.07, (0.36, 0.25, 0.15), 0.45), 'rusty': L.gloss((0.60, 0.61, 0.59), 0.6, 0.45, 0.20, (0.36, 0.18, 0.09), 0.5), 'roof': L.gloss((0.028, 0.045, 0.065), 0.3, 0.3, 0.05, rough=0.6), 'roofcover': cloth((0.016, 0.026, 0.045), (0.035, 0.05, 0.075)), 'pale': L.gloss((0.60, 0.58, 0.55), 0.3, 0.3, 0.05, rough=0.5), 'redpaint': L.gloss((0.36, 0.03, 0.03), 0.3, 0.3, 0.08, rough=0.5), 'mast': L.gloss((0.16, 0.26, 0.25), 0.35, 0.35, 0.06, (0.28, 0.24, 0.16), 0.5), 'masthead': L.gloss((0.028, 0.022, 0.018), 0.3, 0.3, 0.05, rough=0.6), 'wood': L.gloss((0.33, 0.24, 0.12), 0.45, 0.4, 0.10, (0.22, 0.17, 0.10), 0.7), 'leg': L.gloss((0.13, 0.065, 0.032), 0.45, 0.45, 0.08, rough=0.8), 'pipe': L.gloss((0.42, 0.43, 0.42), 0.35, 0.3, 0.10, (0.25, 0.12, 0.06), 0.45), 'fishbox': L.gloss((0.10, 0.19, 0.22), 0.4, 0.4, 0.05, rough=0.6), 'ply': L.gloss((0.33, 0.28, 0.16), 0.4, 0.4, 0.08, rough=0.7),
        'bluecover': cloth((0.010, 0.045, 0.26), (0.02, 0.085, 0.38)), 'palenet': L.twine((0.34, 0.44, 0.40), (0.50, 0.56, 0.52)), 'palegreen': L.twine((0.16, 0.38, 0.33), (0.30, 0.50, 0.45)), 'whiterope': L.twine((0.55, 0.57, 0.55), (0.66, 0.68, 0.66)), 'darkrope': L.twine((0.07, 0.06, 0.045), (0.14, 0.12, 0.09)), 'orange': L.gloss((0.58, 0.13, 0.05), 0.3, 0.45, 0.0, rough=0.5), 'brown': L.gloss((0.14, 0.045, 0.025), 0.3, 0.4, 0.0, rough=0.55), 'greenlight': flat((0.01, 0.22, 0.08), 0.2), 'redlight': flat((0.35, 0.01, 0.015), 0.2)}); return d

def hunter():
    m = Vessel('hunter'); shell(m, S, band=0.16, belt=O, thick=0.07, floor=F, fore=FORE, snug=True); k = m.mats['inside']; only = lambda *n: (lambda me: any(f.material_index not in [m.mats[i] for i in n] for f in me.polygons))
    m.bend(0, lambda p: V((max(p.x, 0.063), p.y, p.z)), only('inside')); m.bend(0, lambda p: V((min(p.x, 5.7), p.y, p.z)), only('deck')); m.bend(0, lambda p: V((p.x, p.y, max(p.z, float(S.lz(min(p.x, 8.0))) - .30 if p.x > 6.2 else -9))), only('inside'))
    for q in (1, -1): m.sheet([[flip(S.side(u, t) + V((0, .005 * min(1, (1 - u) * 14), 0)), q) for t in (0.0, .045)] for u in U], 'line', flip=q > 0)
    m.sheet([[(-.006, y, z) for z in (-.008, .042)] for y in np.linspace(-1.222, 1.222, 9)], 'line', smooth=False, flip=True)
    words(m); [f(m) for f in (decks, cabin, rig, gear)]; m.bend(0, lambda p: p + V((0, 0, UP))); return m.done(paint())

C = [-53.444, -22.955, 6.532 + UP, 44.696, -4.972, -0.198 + UP, math.log(1932.49), 614.5, 404, 0.0553]; SHOTS = [('A', C, (115, 300, 295, 580)), ('B', C, (125, 400, 295, 560))]
if __name__ == '__main__':
    o = hunter(); print('triangles', sum(len(p.vertices) - 2 for p in o.data.polygons)); big = 'big' in sys.argv
    if 'photos' in sys.argv: photos(o, SHOTS, o.name)
    elif 'look' in sys.argv:
        for n, eye, to, lens in (('port', (11, 11, 3.2), (4, 0, 1.7), 40), ('star', (11, -11, 3.4), (4, 0, 1.7), 40), ('aft', (-7, -6, 4.4), (3.0, 0, 1.3), 40), ('well', (-1.2, 3.6, 4.6), (3.2, 0, 0.8), 32), ('fore', (10.5, -2.4, 3.8), (4.4, 0, 1.0), 36), ('low', (11, 6, -0.6), (4, 0, 0.3), 45)):
            if n in sys.argv[2:]: picture(o, f'/tmp/s/{o.name}_{n}.png', eye, to, lens, *((1500, 850, 12) if big else (900, 510, 6)))
    else:
        bake(o, int(os.environ.get('SIZE', 4096))); o.matrix_world = Matrix.Rotation(-math.pi / 2, 4, 'Z') @ Matrix.Translation((-4.1, 0, 0)); bpy.ops.export_scene.gltf(filepath=f'/tmp/close/{o.name}.glb', use_selection=True, export_yup=True, export_image_format='AUTO', export_tangents=False)
