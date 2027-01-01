# A blue motor boat standing on her legs beside Hunter II on Town Beach, St Mary's, on 28 October 1991 (John Luxton, flickr.com/photos/jhluxton/39760227823). Her name is not known, nor is she told of anywhere else we have looked.
# She is seen from straight astern, turned ten degrees. Her place comes from the sand under her rudder and her leg, and the camera's place, which was known from the quay and the buildings.
# Measured, to about 3 cm across the picture: her stern, paint line, rudder, the top and posts of her shelter, the box in her well, her masts, side decks and fenders. Each thing's place ALONG her is judged, and so are her length (7.4 m: her leg stands 4.4 m from her stern), her bow, the cabin under her foredeck, the shelter's front and sides, and her starboard side.
# x runs from her stern to her bow, y to port, 0 is her paint line.
from karenza import *
O, UP = 0.02, 0.04
X = [0, .6, 1.2, 2, 3, 4, 5, 5.8, 6.4, 6.9, 7.2, 7.32]; TOP_Y = [1.23, 1.275, 1.31, 1.345, 1.365, 1.34, 1.20, .96, .68, .37, .15, .06]; TOP_Z = [.755, .765, .78, .805, .85, .915, 1.0, 1.08, 1.145, 1.20, 1.235, 1.245, 1.255]
BX = [.02, .6, 1.2, 2, 3, 4, 5, 5.7, 6.2, 6.5, 6.7]; BY = [1.10, 1.135, 1.16, 1.18, 1.16, 1.05, .78, .49, .25, .11, .05]
S = Shape(X, [y * 0.985 - O for y in TOP_Y], [z - 0.07 for z in TOP_Z], [y - O for y in TOP_Y], TOP_Z, BX, BY, [0, 0], (6.78, 7.36, 7.4), [0, .5, 2.5, 4.6, 5.8, 6.4, 6.78], [-.82, -.82, -.79, -.68, -.48, -.26, 0.0], [0, 1, 2.4, 3.8, 5.0, 6.0, 6.5, 6.78], [-.16, -.26, -.36, -.40, -.38, -.28, -.15, 0.0])
F, FORE, A, B, HW = 0.12, 7.0, 3.30, 4.45, 0.86; gun = lambda x: float(S.gy(x)); rail = lambda x: float(S.gz(x)); DK = lambda x: rail(x) - 0.03  # A, B: the shelter's open back and its windscreen
well = lambda x: min(0.80, gun(x) - 0.36); ROOF = lambda x, y: 2.335 - 0.035 * (x - A) - 0.15 * (abs(y) / .95) ** 2.2
CAB = lambda x: float(np.interp(x, [B - .06, 5.2, 5.9, 6.35], [HW - .04, .70, .46, .26])); CT = lambda x: float(np.interp(x, [B - .06, 5.4, 6.1, 6.35], [1.60, 1.53, 1.42, 1.30]))

def decks(m):
    e = lambda x: max(.02, gun(x) - .05)
    for q in (1, -1): m.sheet([[(x, q * lerp(well(x), e(x), t), DK(x) + .012 * (1 - t)) for t in np.linspace(0, 1, 5)] for x in np.linspace(.92, 4.6, 26)], 'sidedeck', smooth=True, flip=q < 0)
    m.sheet([[(x, t * e(x), DK(x) + .02 * (1 - t * t)) for t in np.linspace(-1, 1, 11)] for x in np.linspace(4.55, 7.18, 20)], 'sidedeck', smooth=True); m.sheet([[(x, t * e(x), DK(x) + .012) for t in np.linspace(-1, 1, 7)] for x in np.linspace(.05, .95, 6)], 'paleblue', smooth=True)
    # the well: its sides and ends, with a pale lip standing round it
    for q in (1, -1):
        xs = np.linspace(.93, 4.5, 22); m.sheet([[(x, q * well(x), z) for z in (F, (F + DK(x)) / 2, DK(x) + .02)] for x in xs], 'paleblue', smooth=False, flip=q > 0)
        for a, b in zip(xs[:-6], xs[1:]): m.beam((a, q * (well(a) + .005), DK(a) + .05), (b + .003, q * (well(b) + .005), DK(b) + .05), .035, .085, 'paleblue', (0, 1, 0))
    w = well(.94); m.slab([(.93, -w, F), (.93, w, F), (.93, w, DK(.93) + .02), (.93, -w, DK(.93) + .02)], (-.03, 0, 0), 'paleblue', 0); m.beam((.93, -w, DK(.93) + .05), (.93, w, DK(.93) + .05), .035, .085, 'paleblue', (1, 0, 0))
    m.box((.9, 4.5), (-.8, .8), (F - .02, F), 'sole', 0)
    # the engine's box, pale blue, and the lid on it
    m.box((1.35, 2.35), (-.50, .50), (F, .93), 'paleblue', .02); m.box((1.31, 2.39), (-.54, .54), (.93, .975), 'paleblue', .012); [m.box((x, x + .03), (-.50, .50), (.975, .985), 'lip', .004) for x in (1.62, 2.05)]; m.tube([(1.50, -.09, .985), (1.50, -.07, 1.02), (1.50, .07, 1.02), (1.50, .09, .985)], .009, 'steel', 8)
    for q in (1, -1):
        for x in (.45, 6.45): y = q * (gun(x) - .14); z = DK(x) + .015; [m.box((x + d - .018, x + d + .018), (y - .016, y + .016), (z, z + .05), 'steel', .006) for d in (-.05, .05)]; m.tube([(x - .12, y, z + .06), (x + .12, y, z + .06)], .013, 'steel', 8)
        # a low rail round her bow
        pts = [(x, q * max(.03, gun(x) - .07), DK(x) + .50) for x in (5.35, 5.9, 6.45, 6.95, 7.25)]; m.rail([(5.15, q * (gun(5.15) - .07), DK(5.15))] + pts, .013, .12, 'steel')
        for x in (5.9, 6.45, 6.95): m.tube([(x, q * (gun(x) - .07), DK(x)), (x, q * max(.03, gun(x) - .07), DK(x) + .50)], .011, 'steel', 8)
    m.tube([(7.25, -.05, DK(7.2) + .50), (7.28, 0, DK(7.2) + .50), (7.25, .05, DK(7.2) + .50)], .013, 'steel', 8); m.box((6.78, 6.90), (-.05, .05), (DK(6.8), DK(6.8) + .22), 'varnish', .01); coil(m, V((6.62, .0, DK(6.6) + .045)), .13, 5, (0, 0, 1), .9, 'hemp')
    b = [V((x, max(0, gun(x) + .015), rail(x) + .006)) for x in np.linspace(6.95, 7.395, 9)]; m.sheet([[V((p.x, p.y * t, p.z)) for t in np.linspace(-1, 1, 5)] for p in b], 'sidedeck', smooth=False)
    path = [S.side(1, t) for t in np.linspace(0, 1, 9)] + [V((7.4, 0, 1.255))]
    for p, q in zip(path, path[1:]): m.beam(p + V((.004, 0, 0)), q + V((.004, 0, .004)), .05, .03, 'hull', (0, 1, 0))

def cabin(m):
    t = .03; SIDE = lambda x, z: HW - .05 * max(0, z - 1.05)  # leaning in a little
    # the trunk ahead of the shelter: sides, top, its two lights a side
    xs = np.linspace(B - .05, 6.35, 22)
    for q in (1, -1):
        m.sheet([[V((x, q * lerp(CAB(x) + .03, CAB(x) - .02, s), lerp(DK(x), CT(x), s))) for s in np.linspace(0, 1, 5)] for x in xs], 'white', smooth=True, flip=q < 0)
        for x0, x1 in ((4.66, 5.12), (5.28, 5.66)):
            P = lambda x, s, o: V((x, q * (lerp(CAB(x) + .03, CAB(x) - .02, s) + o), lerp(DK(x), CT(x), s))); c = [(x0, .38), (x1, .42), (x1, .78), (x0, .80)]; m.sheet([[P(lerp(x0, x1, a), lerp(.38, .80, s), .006) for s in (0, 1)] for a in np.linspace(0, 1, 6)], 'glass', smooth=False, flip=q < 0)
            for (a, s), (b, r) in zip(c, c[1:] + c[:1]): m.beam(P(a, s, .008), P(b, r, .008), .03, .016, 'black', (0, 1, 0))
    top = lambda x, y: CT(x) + .07 * (1 - (y / CAB(x)) ** 2); m.sheet([[V((x, v * (CAB(x) - .015), top(x, v * CAB(x)) - .005)) for v in np.linspace(-1, 1, 11)] for x in xs], 'sidedeck', smooth=True)
    m.sheet([[V((6.35 + .02 * (1 - s), v * lerp(CAB(6.35) + .03, CAB(6.35) - .02, s), lerp(DK(6.35), top(6.35, v * CAB(6.35)), s))) for v in np.linspace(-1, 1, 7)] for s in (0, 1)], 'white', smooth=False, flip=True)
    m.box((5.35, 5.80), (-.22, .22), (1.50, 1.60), 'white', .02); m.box((5.38, 5.77), (-.19, .19), (1.60, 1.615), 'smoke', .006)
    # the shelter: white sides with a long light each, a windscreen in two halves, a cream lid, open at the back between two posts
    for q in (1, -1):
        m.beam((B - .01, q * (HW - .012), .84), (B - .01, q * (SIDE(B, 2.1) - .012), 2.12), .06, .05, 'white', (1, 0, 0)); m.tube([(6.345, q * (CAB(6.35) + .012), DK(6.35)), (6.35, q * (CAB(6.35) - .035), CT(6.35) - .01)], .028, 'white', 10)
        P = lambda x, z, o=0.0: V((x, q * (SIDE(x, z) + o), z)); r = (lambda c: c) if q < 0 else (lambda c: [c[1], c[0], c[3], c[2]]); z0, z1 = 1.52, 2.13
        m.slab([P(A, .84), P(B, .90), P(B, z0), P(A, z0)][::-q], (0, -q * t, 0), 'white', 0); wall(m, r([P(A, z0), P(B, z0), P(B - .0, z1 - .03), P(A, z1)]), r([P(A + .15, z0 + .05), P(B - .12, z0 + .05), P(B - .14, z1 - .11), P(A + .15, z1 - .08)]), .05, t, seal=.4)
        m.beam(P(A, .80, -.02), P(A, z1 + .02, -.02), .085, .065, 'pinkwood', (1, 0, 0)); m.beam(P(A + .02, 1.50, .012), P(B, 1.50, .012), .03, .02, 'varnish', (0, 0, 1))
    w = SIDE(B, 1.9); zf = 1.60
    for a, b in ((-w, -.03), (.03, w)): wall(m, [(B, a, zf), (B, b, zf), (B, b, 2.12), (B, a, 2.12)], [(B, a + .07, zf + .06), (B, b - .07, zf + .06), (B, b - .07, 2.05), (B, a + .07, 2.05)], .05, t, seal=.4)
    m.box((B - .05, B + .02), (-.04, .04), (zf, 2.14), 'varnish', .006); m.slab([(B, -HW, .9), (B, HW, .9), (B, HW, zf), (B, -HW, zf)], (-t, 0, 0), 'white', 0)
    # within, the varnished bulkhead with its door to the cabin, and the shelf over it
    m.slab([(B - .045, HW - .03, F), (B - .045, -HW + .03, F), (B - .045, -HW + .03, zf - .01), (B - .045, HW - .03, zf - .01)], (.012, 0, 0), 'varnish', 0); m.box((B - .24, B - .04), (-HW + .04, HW - .04), (zf - .03, zf), 'varnish', .008)
    m.box((B - .07, B - .047), (-.24, .24), (F + .05, 1.46), 'varnishdark', .006); [m.box((B - .075, B - .068), sorted((q * .03, q * .21)), (a, b), 'varnish', .004) for q in (1, -1) for a, b in ((.25, .78), (.84, 1.40))]; m.turned([(0, .016), (.03, .02), (.035, 0)], (B - .07, .0, .92), (-1, 0, 0), 'steel', 12)
    m.box((B - .30, B - .05), (-.74, -.36), (1.16, 1.42), 'varnish', .012); c = V((B - .36, -.55, 1.29)); m.tube([c + V((0, .18 * math.cos(a), .18 * math.sin(a))) for a in np.linspace(0, 6.2832, 28)], .013, 'varnishdark', 8); [m.tube([c + V((.05, 0, 0)), c + V((0, .18 * math.cos(a), .18 * math.sin(a)))], .009, 'varnishdark', 6) for a in np.arange(6) * 1.0472]
    m.box((B - .20, B - .08), (-.62, -.44), (zf, zf + .15), 'dark', .012); m.box((B - .18, B - .09), (.25, .52), (zf, zf + .12), 'dark', .01); m.turned([(0, .06), (.05, .06), (.07, .045), (.07, 0)], (B - .15, -.12, zf), (0, 0, 1), 'dark', 18)
    for q in (1, -1): m.box((A + .22, B - .1), sorted((q * .46, q * .80)), (F, .52), 'paleblue', .015); m.box((A + .24, B - .12), sorted((q * .47, q * .79)), (.52, .59), 'cushion', .03)
    x0, x1 = A - .12, B + .18; ys = np.linspace(-.955, .955, 21); m.sheet([[V((x, y, ROOF(x, y))) for y in ys] for x in np.linspace(x0, x1, 9)], 'cream', smooth=True); m.sheet([[V((x, y, ROOF(x, y) - .045)) for y in ys] for x in np.linspace(x0, x1, 9)], 'white', smooth=True, flip=True)
    for x, s in ((x0, True), (x1, False)): m.sheet([[V((x, y, ROOF(x, y) - h)) for y in ys] for h in (0, .045)], 'cream', smooth=False, flip=not s)
    for q in (1, -1): m.tube([(x, q * .955, ROOF(x, .955) - .022) for x in np.linspace(x0, x1, 6)], .027, 'cream', 10); m.rail([(x0 + .12, q * .68, ROOF(x0, .68)), (x0 + .12, q * .68, ROOF(x0, .68) + .07), (x1 - .2, q * .68, ROOF(x1, .68) + .07), (x1 - .2, q * .68, ROOF(x1, .68))], .012, .04, 'varnish')

def rig(m):
    # a varnished pole and a thinner white one beside it, a stay from it to each side of the lid
    f = (3.36, .03, ROOF(3.36, .03)); m.turned([(0, .07), (.03, .07), (.035, .042), (.9, .036), (1.36, .024), (1.37, 0)], f, (0, 0, 1), 'varnish', 16); m.turned([(0, .028), (.04, .022), (.5, .015), (1.48, .006)], (3.42, .17, ROOF(3.42, .17)), (.0, .005, 1), 'white', 10)
    for q in (1, -1): m.tube([(3.36, .03 + q * .03, 3.14), (3.34, q * .86, ROOF(3.34, .86))], .007, 'hemp', 6)
    m.tube([(3.36, .03, 3.3), (6.95, 0, DK(6.9) + .03)], .005, 'steel', 6)
    m.turned([(0, .0), (.005, .05), (.06, .06), (.10, .05), (.12, 0)], (3.5, .22, ROOF(3.5, .22) + .05), (0, 0, 1), 'pale', 18); m.tube([(3.5, .22, ROOF(3.5, .22) - .01), (3.5, .22, ROOF(3.5, .22) + .06)], .012, 'steel', 8)
    for q in (1, -1): m.box((4.1, 4.2), sorted((q * (HW - .03), q * (HW + .03))), (2.03, 2.10), 'black', .01); m.turned([(0, .028), (.01, .026)], (4.15, q * (HW + .03), 2.065), (0, q, 0), 'redlight' if q > 0 else 'greenlight', 14)

def gear(m):
    # a lifebuoy, white and red, on the port side of the shelter
    c = V((3.62, HW + .065, 1.26)); ring = lambda a, b, mat, r=.052: m.tube([c + V((.20 * math.cos(t), -.03 * math.sin(t), .20 * math.sin(t))) for t in np.linspace(a, b, 12)], r, mat, 14)
    for k in range(4): ring(k * 1.5708 + .38, k * 1.5708 + 1.19, 'pale'); ring(k * 1.5708 - .39, k * 1.5708 + .39, 'redpaint', .0535)
    # fenders: four white ones in a row at her port quarter, one pale blue and bigger to starboard, as they hang
    def fender(x, q, z, r, l, mat):
        y = max(float(S.side(min(1, x / 7.3), t).y) for t in np.linspace(0, 1, 9)); p = V((x, q * (y + r + .012), z)); m.turned([(-l / 2 - .03, 0), (-l / 2 - .02, .03), (-l / 2 + .02, r * .72), (-l / 2 + .07, r), (l / 2 - .07, r), (l / 2 - .02, r * .72), (l / 2 + .02, .03), (l / 2 + .05, .025), (l / 2 + .055, 0)], p, (0, 0, 1), mat, 22); m.tube([p + V((0, 0, l / 2 + .04)), (x, q * (y + .02), rail(x) + .02), (x, q * (gun(x) - .12), DK(x) + .02)], .008, 'hemp', 6)
    for x, z in ((1.25, .50), (1.95, .55), (3.2, .66), (3.75, .76)): fender(x, 1, z, .085, .36, 'pale')
    fender(1.0, -1, .50, .13, .46, 'palefender'); coil(m, V((.5, -.85, DK(.5) + .05)), .16, 6, (0, 0, 1), .85, 'net'); m.sheet([[V((.95 + .5 * a, -1.0 + .30 * b + .02 * math.sin(9 * a), DK(1.2) + .03 + .10 * math.sin(3.14 * a) * math.sin(3.14 * b) * (1 + .3 * math.sin(11 * a + 7 * b)))) for b in np.linspace(0, 1, 12)] for a in np.linspace(0, 1, 18)], 'bluecover')
    # her legs and rudder
    for q in (1, -1): y = float(S.ly(4.3)) + .10; m.beam((4.35, q * y, .62), (4.40, q * (y + .03), -.90), .10, .10, 'leg', (1, 0, 0)); m.box((4.30, 4.50), sorted((q * (y - .07), q * (y + .13))), (-.93, -.88), 'leg', .01); [m.turned([(0, .028), (.02, .028), (.022, 0)], (4.36, q * (y + .055), z), (0, q, 0), 'steel', 12) for z in (.5, .25)]
    m.slab([(-.30, -.018, -.84), (.07, -.018, -.84), (.0, -.018, .02), (-.07, -.018, .02)], (0, .036, 0), 'foul', .006); m.beam((-.072, 0, .03), (-.305, 0, -.84), .035, .042, 'pale', (0, 1, 0)); m.box((-.10, .60), (-.028, .028), (-.885, -.84), 'foul', .008); m.box((-.16, .0), (-.02, .02), (.0, .05), 'steel', .004)

def paint():
    d = paints(); flat = lambda c, r=0.4, k=0.0: (lambda p: (c, r, k, 0.0)); g = L.gloss
    d.update({'hull': g((0.008, 0.045, 0.19), .3, .2, .06, (.10, .13, .18), .35), 'boot': g((0.64, 0.65, 0.63), .3, .3, .05, rough=.45), 'foul': g((0.30, 0.085, 0.035), .45, .5, .10, (.14, .07, .04), .8), 'belt': g((0.62, 0.63, 0.61), .3, .3, .07, (.34, .26, .18), .45), 'trim': g((0.60, 0.61, 0.59), .3, .3, .07, (.34, .26, .18), .5), 'inside': g((0.25, 0.45, 0.50), .3, .3, .05, rough=.5),
        'sidedeck': g((0.58, 0.60, 0.60), .35, .35, .06, (.38, .33, .25), .6), 'paleblue': g((0.24, 0.47, 0.54), .35, .3, .05, (.42, .48, .46), .5), 'lip': g((0.5, 0.6, 0.6), .3, .3, .05, rough=.5), 'sole': g((0.17, 0.20, 0.21), .4, .4, .05, rough=.8), 'white': g((0.63, 0.64, 0.62), .3, .3, .05, (.36, .28, .20), .4), 'cream': g((0.62, 0.60, 0.49), .3, .35, .05, (.40, .36, .25), .5), 'varnish': g((0.36, 0.20, 0.045), .4, .3, .07, (.22, .11, .03), .35), 'varnishdark': g((0.20, 0.095, 0.022), .4, .3, .07, rough=.35), 'pinkwood': g((0.55, 0.42, 0.36), .35, .3, .07, rough=.55), 'smoke': flat((.02, .025, .03), .15), 'cushion': g((0.025, 0.055, 0.15), .3, .3, .04, rough=.8), 'leg': g((0.030, 0.022, 0.018), .4, .4, .07, rough=.75),
        'pale': g((0.62, 0.62, 0.62), .3, .35, .03, rough=.45), 'palefender': g((0.33, 0.47, 0.55), .3, .35, .03, rough=.5), 'redpaint': g((0.42, 0.03, 0.025), .3, .3, .05, rough=.45), 'bluecover': g((0.012, 0.06, 0.20), .4, .4, .05, rough=.8), 'greenlight': flat((.01, .22, .08), .2), 'redlight': flat((.35, .01, .015), .2)}); return d

def motorboat():
    m = Vessel('motorboat'); shell(m, S, band=.07, belt=O, thick=.05, floor=F - .03, fore=FORE, snug=True); only = lambda *n: (lambda me: any(f.material_index not in [m.mats[i] for i in n] for f in me.polygons))
    m.bend(0, lambda p: V((max(p.x, .05), p.y, p.z)), only('inside')); m.bend(0, lambda p: V((min(p.x, 4.6), p.y, p.z)), only('deck')); m.bend(0, lambda p: V((p.x, p.y, max(p.z, float(S.lz(min(p.x, 7.2))) - .12 if p.x > 5 else -9))), only('inside'))
    for q in (1, -1): m.sheet([[flip(S.side(u, t) + V((0, .005 * min(1, (1 - u) * 14), 0)), q) for t in (0.0, .05)] for u in U], 'belt', flip=q > 0)
    m.sheet([[(-.006, y, z) for z in (-.01, .04)] for y in np.linspace(-1.105, 1.105, 9)], 'belt', smooth=False, flip=True)
    for q in (1, -1): m.tube([flip(S.side(0, t) + V((.012, -.012, 0)), q) for t in np.linspace(.0, 1, 14)], .024, 'hull', 8)
    [f(m) for f in (decks, cabin, rig, gear)]; m.bend(0, lambda p: p + V((0, 0, UP))); return m.done(paint())

C = [-54.424, 11.140, 5.888 + UP, 41.254, -17.675, 1.959 + UP, math.log(1932.49), 614.5, 404, -0.0573]; SHOTS = [('A', C, (340, 380, 500, 580))]
if __name__ == '__main__':
    o = motorboat(); print('triangles', sum(len(p.vertices) - 2 for p in o.data.polygons)); big = 'big' in sys.argv
    if 'photos' in sys.argv: photos(o, SHOTS, o.name)
    elif 'look' in sys.argv:
        for n, eye, to, lens in (('port', (10, 10, 3.2), (3.7, 0, 1.2), 42), ('star', (10, -10, 3.4), (3.7, 0, 1.2), 42), ('aft', (-6, -4.5, 4.0), (2.8, 0, 1.0), 42), ('well', (-1.0, 2.2, 3.6), (2.8, 0, .9), 32), ('fore', (10, 3, 3.6), (4.4, 0, 1.0), 40), ('low', (10, 6, -.6), (3.7, 0, .3), 45)):
            if n in sys.argv[2:]: picture(o, f'/tmp/s/{o.name}_{n}.png', eye, to, lens, *((1500, 850, 12) if big else (900, 510, 6)))
    else:
        bake(o, int(os.environ.get('SIZE', 4096))); o.matrix_world = Matrix.Rotation(-math.pi / 2, 4, 'Z') @ Matrix.Translation((-3.7, 0, 0)); bpy.ops.export_scene.gltf(filepath=f'/tmp/close/{o.name}.glb', use_selection=True, export_yup=True, export_image_format='AUTO', export_tangents=False)
