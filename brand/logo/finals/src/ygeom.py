"""Abziyar shrimp marks Y3 (line) and Y7 (icon): golden construction.
Module U; every radius is R(n) = U * phi^(n/2) for an integer n; every gap between parts is g = R(-8).
Every edge is a circle arc (convex corners are softened with registered circles).
Coordinates: SVG units, y down (frame of the 1024 px sketches, so the sketch can be overlaid)."""
import math, numpy as np
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

PHI = (1 + 5 ** .5) / 2
U = 86.7
Q = 360
def R(n): return U * PHI ** (n / 2)
g = R(-8)

CIRC = []
def reg(name, c, r, n=None, group='mark', show=True):
    CIRC.append(dict(name=name, c=np.array(c, float), r=float(r), n=n, group=group, show=show)); return CIRC[-1]
def disc(c, r): return Point(tuple(c)).buffer(r, quad_segs=Q)
def u(a): a = math.radians(a); return np.array([math.cos(a), math.sin(a)])
def ang(v): return math.degrees(math.atan2(v[1], v[0]))
def biggest(gm): return max(gm.geoms, key=lambda q: q.area) if gm.geom_type in ('MultiPolygon', 'GeometryCollection') else gm
def center_through(p1, p2, r, side):
    p1 = np.array(p1, float); p2 = np.array(p2, float); m = (p1 + p2) / 2; d = p2 - p1; L = np.hypot(*d)
    nn = np.array([-d[1], d[0]]) / L; h = math.sqrt(max(r * r - (L / 2) ** 2, 0)); return m + side * h * nn
def cc_inter(c1, r1, c2, r2):
    c1 = np.array(c1, float); c2 = np.array(c2, float)
    d = np.linalg.norm(c2 - c1); a = (r1 * r1 - r2 * r2 + d * d) / (2 * d); h = math.sqrt(max(r1 * r1 - a * a, 0))
    m = c1 + a * (c2 - c1) / d; nn = np.array([-(c2 - c1)[1], (c2 - c1)[0]]) / d
    return [m + h * nn, m - h * nn]
def wedge(c, a0, a1, rad=3000, n=90):
    """sector polygon from centre c, angles a0 -> a1 (degrees, either direction)"""
    return Polygon([tuple(c)] + [tuple(c + rad * u(a0 + (a1 - a0) * i / n)) for i in range(n + 1)])
def soften(G, r):
    return G.buffer(-r, quad_segs=Q).buffer(r, quad_segs=Q) if r else G

# ------------------------------------------------------------------ building blocks
def lens(p_back, p_front, r_top, r_bot):
    """region between two arcs through p_back and p_front: top arc radius r_top, bottom arc r_bot (y down)"""
    ct = max([center_through(p_back, p_front, r_top, s) for s in (1, -1)], key=lambda c: c[1])   # top arc: centre below
    cb = min([center_through(p_back, p_front, r_bot, s) for s in (1, -1)], key=lambda c: c[1])   # bottom arc: centre above
    return ct, cb, disc(ct, r_top).intersection(disc(cb, r_bot))
def tip_fillet(G, c1, r1, c2, r2, rf, near, name):
    """replace the lens tip nearest `near` by a circle rf tangent inside both arcs"""
    fc = min(cc_inter(c1, r1 - rf, c2, r2 - rf), key=lambda p: np.linalg.norm(p - near))
    t1 = c1 + (fc - c1) / np.linalg.norm(fc - c1) * r1; t2 = c2 + (fc - c2) / np.linalg.norm(fc - c2) * r2
    reg(name, fc, rf)
    d = (t1 + t2) / 2 - fc; d = d / np.linalg.norm(d) if np.linalg.norm(d) > 1e-9 else (near - fc) / np.linalg.norm(near - fc)
    if (near - fc) @ d < 0: d = -d
    e = t2 - t1; e = e / np.linalg.norm(e)
    cut = Polygon([tuple(t1 - e * 900), tuple(t2 + e * 900), tuple(t2 + e * 900 + d * 900), tuple(t1 - e * 900 + d * 900)])
    return G.difference(cut).union(disc(fc, rf)).buffer(0), fc

def arc_chain(p0, h0, segs):
    """centreline of circle arcs: segs = [(r, turn deg)], turn < 0 = anticlockwise on screen. tangent joints."""
    out = []; p = np.array(p0, float); h = h0; s0 = 0
    for r, dt in segs:
        side = -1 if dt < 0 else 1
        c = p + r * u(h + 90 * side)
        L = abs(math.radians(dt)) * r
        a0 = ang(p - c)
        out.append(dict(c=c, r=r, a0=a0, dt=dt, h0=h, s0=s0, L=L, side=side))
        h += dt; p = c + r * u(a0 + dt); s0 += L
    return out, s0
def chain_pt(arcs, s):
    for A in arcs:
        if s <= A['s0'] + A['L'] + 1e-9 or A is arcs[-1]:
            t = (s - A['s0']) / A['L']; return A['c'] + A['r'] * u(A['a0'] + A['dt'] * t), A['h0'] + A['dt'] * t
def offset_chain(arcs, d):
    """parallel centreline at distance d to the LEFT of travel (screen); every arc stays concentric"""
    segs = [((A['r'] - d) if A['side'] < 0 else (A['r'] + d), A['dt']) for A in arcs]
    p0 = arcs[0]['c'] + segs[0][0] * u(arcs[0]['a0'])
    return arc_chain(p0, arcs[0]['h0'], segs)
def stroke(arcs, w, name, caps=(True, True), s_range=None, register=True):
    """constant-width stroke along an arc chain, built as ONE polygon: both edges are concentric arcs
    (radius r +- w/2 about each centreline centre), ends are round caps of diameter w."""
    s_a, s_b = s_range or (0, arcs[-1]['s0'] + arcs[-1]['L'])
    left, right = [], []
    for A in arcs:
        a, b = max(A['s0'], s_a), min(A['s0'] + A['L'], s_b)
        if b <= a + 1e-9: continue
        k = max(8, int((b - a) / 0.5))
        for i in range(k + 1):
            t = (a + (b - a) * i / k - A['s0']) / A['L']; th = A['a0'] + A['dt'] * t
            rl = A['r'] - w / 2 if A['side'] < 0 else A['r'] + w / 2       # left of travel
            rr = A['r'] + w / 2 if A['side'] < 0 else A['r'] - w / 2
            left.append(A['c'] + rl * u(th)); right.append(A['c'] + rr * u(th))
        if register:
            reg(name + ' edge', A['c'], A['r'] + w / 2, None, 'stroke', False); reg(name + ' edge', A['c'], A['r'] - w / 2, None, 'stroke', False)
            reg(name + ' centreline', A['c'], A['r'], None, 'centre')
    pa, ha = chain_pt(arcs, s_a); pb, hb = chain_pt(arcs, s_b)
    capb = [pb + w / 2 * u(hb - 90 + 180 * j / 60) for j in range(1, 60)]      # left -> right around the end
    capa = [pa + w / 2 * u(ha + 90 + 180 * j / 60) for j in range(1, 60)]      # right -> left around the start
    ring = left + (capb if caps[1] else []) + right[::-1] + (capa if caps[0] else [])
    if register:
        if caps[0]: reg(name + ' cap', pa, w / 2, None, 'stroke', False)
        if caps[1]: reg(name + ' cap', pb, w / 2, None, 'stroke', False)
    return Polygon(ring).buffer(0)
def taper(arcs, w0, w1, name, s_range=None, n=24):
    """tapered stroke (width w0 at start -> w1 at end, cosine profile), round caps; edges sampled then arc-fitted later"""
    s_a, s_b = s_range or (0, arcs[-1]['s0'] + arcs[-1]['L'])
    L_ = s_b - s_a; pts_l = []; pts_r = []
    for i in range(n * 8 + 1):
        s = s_a + L_ * i / (n * 8); p, h = chain_pt(arcs, s)
        w = w1 + (w0 - w1) * math.cos(math.pi / 2 * (s - s_a) / L_)
        pts_l.append(p + u(h - 90) * w / 2); pts_r.append(p + u(h + 90) * w / 2)
    body = Polygon(pts_l + pts_r[::-1]).buffer(0)
    pa, _ = chain_pt(arcs, s_a); pb, _ = chain_pt(arcs, s_b)
    out = body.union(disc(pa, w0 / 2))
    if w1 > 0: out = out.union(disc(pb, w1 / 2))
    for A in arcs: reg(name + ' centreline', A['c'], A['r'], None, 'centre')
    return out.buffer(0)

def paddle(root, axis, L, r_side, r_tip, name):
    """tail blade: lens of two arcs radius r_side through root and root + L*axis, the far tip rounded with r_tip"""
    tip = root + L * u(axis)
    c1 = center_through(root, tip, r_side, 1); c2 = center_through(root, tip, r_side, -1)
    reg(name + ' side', c1, r_side); reg(name + ' side', c2, r_side)
    G = disc(c1, r_side).intersection(disc(c2, r_side))
    G, fc = tip_fillet(G, c1, r_side, c2, r_side, r_tip, tip, name + ' tip')
    return G

def blade(root, axis, L, r_side, r_tip, r_root, name):
    """tail blade: root circle r_root and tip circle r_tip (centres L apart on the axis), joined by two convex
    side arcs of radius r_side, each internally tangent to both end circles. all edges are true arcs."""
    root = np.array(root, float); tip = root + L * u(axis)
    cs = cc_inter(tip, r_side - r_tip, root, r_side - r_root)
    for c_ in cs: reg(name + ' side', c_, r_side)
    reg(name + ' tip', tip, r_tip); reg(name + ' root', root, r_root)
    G = disc(cs[0], r_side).intersection(disc(cs[1], r_side))
    out = []
    for cen, rr in ((tip, r_tip), (root, r_root)):           # cut each lens point at its tangent chord, add the end circle
        t1 = cs[0] + (cen - cs[0]) / np.linalg.norm(cen - cs[0]) * r_side; t2 = cs[1] + (cen - cs[1]) / np.linalg.norm(cen - cs[1]) * r_side
        e = (t2 - t1) / np.linalg.norm(t2 - t1); d = (cen - (root + tip) / 2); d = d / np.linalg.norm(d)
        cut = Polygon([tuple(t1 - e * 900), tuple(t2 + e * 900), tuple(t2 + e * 900 + d * 900), tuple(t1 - e * 900 + d * 900)])
        G = G.difference(cut).union(disc(cen, rr))
    return G.buffer(0)

# ------------------------------------------------------------------ tapered strokes (edges = biarc chains, all true arcs)
def chain_eval(arcs, s):
    for A in arcs:
        if s <= A['s0'] + A['L'] + 1e-9 or A is arcs[-1]:
            t = (s - A['s0']) / A['L']; a = A['a0'] + A['dt'] * t
            p = A['c'] + A['r'] * u(a); h = A['h0'] + A['dt'] * t
            k = A['side'] / A['r']                                    # signed curvature (dh/ds in rad, screen)
            return p, h, k
def biarc(P0, T0, P1, T1):
    v = P1 - P0; t = T0 + T1; den = 2 * (1 - T0 @ T1)
    if den < 1e-9: d = (v @ v) / (4 * (v @ T1))
    else: d = (-(v @ t) + math.sqrt((v @ t) ** 2 + den * (v @ v))) / den
    Pm = ((P0 + d * T0) + (P1 - d * T1)) / 2
    return [tan_arc(P0, T0, Pm), tan_arc_end(Pm, P1, T1)]
def tan_arc(P, T, Qp):
    n = np.array([-T[1], T[0]]); w = Qp - P; r = (w @ w) / (2 * (w @ n)); c = P + r * n
    return dict(c=c, r=abs(r), p0=P, p1=Qp)
def tan_arc_end(Pm, P1, T1):
    a = tan_arc(P1, -T1, Pm); return dict(c=a['c'], r=a['r'], p0=Pm, p1=P1)
def arc_pts(A, n=None):
    c = A['c']; a0 = math.atan2(*(A['p0'] - c)[::-1]); a1 = math.atan2(*(A['p1'] - c)[::-1])
    # choose the short way consistent with tangency (arcs here are < 180)
    da = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
    n = n or max(8, int(abs(da) * A['r'] / 0.25))
    return [c + A['r'] * np.array([math.cos(a0 + da * i / n), math.sin(a0 + da * i / n)]) for i in range(n + 1)]
def whip(arcs, s0, s1, w0, stations=8, name='antenna', per_arc=None, we=0.0):
    """tapered stroke along the centreline between s0 and s1; edges are biarc chains (all true arcs).
       root: round cap R = w0/2; width w(s) = w0 cos(pi/2 * (s-s0)/(s1-s0)), so w'(root)=0 (cap is tangent)."""
    L = s1 - s0
    if per_arc:      # stations on every centreline joint, each arc split evenly
        svals = [s0]
        for A, m in zip(arcs, per_arc):
            a, b = max(A['s0'], s0), min(A['s0'] + A['L'], s1)
            if b > a + 1e-9: svals += [a + (b - a) * j / m for j in range(1, m + 1)]
    else: svals = [s0 + L * i / stations for i in range(stations + 1)]
    def edge(side):
        pts = []
        for s in svals:
            p, h, k = chain_eval(arcs, s); T = u(h); n = u(h + 90)
            w = we + (w0 - we) * math.cos(math.pi / 2 * (s - s0) / L); wp = -(w0 - we) * math.pi / (2 * L) * math.sin(math.pi / 2 * (s - s0) / L)
            E = p + side * n * w / 2
            dT = T * (1 - side * k * w / 2) + side * n * wp / 2; dT /= np.linalg.norm(dT)
            pts.append((E, dT))
        segs = []
        for (Pa, Ta), (Pb, Tb) in zip(pts[:-1], pts[1:]): segs += biarc(Pa, Ta, Pb, Tb)
        return segs
    left, right = edge(1), edge(-1)
    for a in left + right: reg(name + ' edge', a['c'], a['r'], None, 'antenna', False)
    p, h, k = chain_eval(arcs, s0); reg(name + ' root cap', p, w0 / 2, None, 'antenna', False)
    ring = []
    for a in left: ring += arc_pts(a)[:-1]
    ring.append(left[-1]['p1'])
    pt, ht, _ = chain_eval(arcs, s1)
    if we > 0:                                  # round tip, diameter we
        reg(name + ' tip cap', pt, we / 2, None, 'antenna', False)
        a0t = math.atan2(*(u(ht + 90))[::-1]); sgt = -1 if np.linalg.norm(pt + we / 2 * np.array([math.cos(a0t - math.pi / 2), math.sin(a0t - math.pi / 2)]) - (pt + u(ht) * we / 2)) < 1e-6 else 1
        ring += [pt + we / 2 * np.array([math.cos(a0t + sgt * math.pi * j / 40), math.sin(a0t + sgt * math.pi * j / 40)]) for j in range(1, 40)]
    for a in reversed(right): ring += arc_pts(dict(c=a['c'], r=a['r'], p0=a['p1'], p1=a['p0']))[1:]
    body = Polygon(ring).buffer(0)
    # exact outline: left edge root->tip, right edge tip->root, round cap root (all true arcs)
    def sa(c, r, p0, p1):
        a0 = math.atan2(*(p0 - c)[::-1]); a1 = math.atan2(*(p1 - c)[::-1]); return (c, r, a0, (a1 - a0 + math.pi) % (2 * math.pi) - math.pi)
    st = [sa(a['c'], a['r'], a['p0'], a['p1']) for a in left] + ([(pt, we / 2, a0t, sgt * math.pi)] if we > 0 else []) + [sa(a['c'], a['r'], a['p1'], a['p0']) for a in reversed(right)]
    nrm = u(h + 90); ac = math.atan2(*(-nrm)[::-1])
    mid = p + u(math.degrees(ac) + 90) * w0 / 2
    st.append((p, w0 / 2, ac, -math.pi if np.linalg.norm(mid - (p - u(h) * w0 / 2)) > 1e-6 else math.pi))
    out = body.union(disc(p, w0 / 2 * 0.9999))
    if we > 0: out = out.union(disc(pt, we / 2 * 0.9999))
    return out.buffer(0), left, right, [st]
