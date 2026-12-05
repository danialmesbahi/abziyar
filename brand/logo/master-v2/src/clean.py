"""Abziyar shrimp mark v2: clean golden construction.
Every edge is a circle arc. Radii come from R(n) = 96 * phi^(n/2), integer n only.
All gaps between parts equal g = R(-8). Coordinates: SVG units, y down."""
import math, numpy as np
from shapely.geometry import Point, Polygon, LineString, box
from shapely.ops import unary_union

PHI = (1 + 5 ** .5) / 2
U = 96.0
Q = 720                                  # segments per quarter circle (geometry is exact to ~1e-4)
def R(n): return U * PHI ** (n / 2)
g = R(-8)

CIRC = []                                # construction registry: every circle any edge can lie on
def reg(name, c, r, n=None, group='mark', show=True):
    CIRC.append(dict(name=name, c=np.array(c, float), r=float(r), n=n, group=group, show=show)); return CIRC[-1]
def disc(c, r): return Point(tuple(c)).buffer(r, quad_segs=Q)
def u(a): a = math.radians(a); return np.array([math.cos(a), math.sin(a)])
def biggest(gm): return max(gm.geoms, key=lambda q: q.area) if gm.geom_type == 'MultiPolygon' else gm
def center_through(p1, p2, r, side):
    p1 = np.array(p1, float); p2 = np.array(p2, float); m = (p1 + p2) / 2; d = p2 - p1; L = np.hypot(*d)
    nn = np.array([-d[1], d[0]]) / L; h = math.sqrt(r * r - (L / 2) ** 2); return m + side * h * nn
def cc_inter(c1, r1, c2, r2):
    d = np.linalg.norm(c2 - c1); a = (r1 * r1 - r2 * r2 + d * d) / (2 * d); h = math.sqrt(max(r1 * r1 - a * a, 0))
    m = c1 + a * (c2 - c1) / d; nn = np.array([-(c2 - c1)[1], (c2 - c1)[0]]) / d
    return [m + h * nn, m - h * nn]
def buf(X, d):
    """offset by d; convex corners become arcs of radius d (registered)"""
    for ring in [X.exterior]:
        P = np.array(ring.coords)[:-1]; n = len(P)
        for i in range(n):
            a = P[i] - P[i - 1]; b = P[(i + 1) % n] - P[i]
            t = math.degrees(math.atan2(a[0] * b[1] - a[1] * b[0], a @ b))
            if abs(t) > 3: reg('corner offset', P[i], d, None, 'offset', False)
    return X.buffer(d, quad_segs=Q)

# ------------------------------------------------------------------ parameters
P = dict(
    Ob=(337.1, 420.0),     # body circle centre, R(1)          (from the approved mark)
    Cb=(407.0, 434.0),     # bite circle centre, R(-1)         (from the approved mark)
    S1=(311.0, 397.0),     # neck circle centre, R(0)          (from the approved mark)
    back=(285.0, 292.0),   # head: back point
    nose=(550.0, 312.0),   # head: nose point
    plates=5, a_start=-100.0, a_end=-262.0,  # plate cuts swept around the bite centre, widths x phi^-1/2
    tail_ax=8.3, tail_sp=40.0,
    legs=3, leg_sweep=40.0,
    ant_h0=-60.0, ant_sweepA=150.0,
)

def build(P=P, small=False):
    CIRC.clear(); S = {}; C = {}
    Ob, Cb, S1 = map(np.array, (P['Ob'], P['Cb'], P['S1']))
    back, nose = np.array(P['back']), np.array(P['nose'])
    # ---- body crescent
    reg('body', Ob, R(1), 1); reg('bite', Cb, R(-1), -1)
    B = disc(Ob, R(1)).difference(disc(Cb, R(-1)))
    # ---- head: lens of head-top R(4) and head-base R(3) through back + nose
    ct = max([center_through(back, nose, R(4), s) for s in (1, -1)], key=lambda c: c[1])
    cb = min([center_through(back, nose, R(3), s) for s in (1, -1)], key=lambda c: c[1])
    reg('head top', ct, R(4), 4); reg('head base', cb, R(3), 3)
    hd = disc(ct, R(4)).intersection(disc(cb, R(3)))
    # nose fillet R(-6): circle inside both, tangent to both
    rf = R(-6); fc = min(cc_inter(ct, R(4) - rf, cb, R(3) - rf), key=lambda p: np.linalg.norm(p - nose))
    reg('nose', fc, rf, -6)
    t1 = ct + (fc - ct) / np.linalg.norm(fc - ct) * R(4); t2 = cb + (fc - cb) / np.linalg.norm(fc - cb) * R(3)
    dn = (t1 + t2) / 2 - fc; dn /= np.linalg.norm(dn); tng = np.array([-dn[1], dn[0]])
    front = Polygon([tuple(t1 + (t1 - t2) * 5), tuple(t2 + (t2 - t1) * 5), tuple(t2 + (t2 - t1) * 5 + dn * 500), tuple(t1 + (t1 - t2) * 5 + dn * 500)])
    hd = hd.difference(front).union(disc(fc, rf)).buffer(0)
    # neck cut: neck circle R(0) + g
    reg('neck', S1, R(0), 0); reg('neck + g', S1, R(0) + g, None, 'offset', False)
    hd = biggest(hd.difference(disc(S1, R(0) + g)))
    # eye R(-7): one gap from the nose curve, centre g/2 outside the head line
    re_ = R(-6) if small else R(-7); de = rf + g + re_          # eye circle and nose circle are one gap apart (small sizes: eye one step bigger)
    # eye centre on circle (ct, R(4)+g/2) at distance de from fc
    ec = max(cc_inter(ct, R(4) + g / 2, fc, de), key=lambda p: -p[1])
    reg('eye', ec, re_, -7); reg('eye socket', ec, re_ + g, None, 'offset', False)
    hd = biggest(hd.difference(disc(ec, re_ + g)))
    S['head'] = hd; E = disc(ec, re_); C['eye'] = ec; C['fc'] = fc
    # ---- body minus head (+g), then plates
    B = biggest(B.difference(buf(hd, g)))
    reg('head base + g', cb, R(3) + g, None, 'offset', False); reg('head top + g', ct, R(4) + g, None, 'offset', False); reg('nose + g', fc, rf + g, None, 'offset', False)
    def outer_r(a):
        d = u(a); w = Cb - Ob
        return -(w @ d) + math.sqrt((w @ d) ** 2 - (w @ w - R(1) ** 2))
    ws = [PHI ** (-i / 2) for i in range(P['plates'])]; tot = sum(ws); sweep = P['a_start'] - P['a_end']; a = P['a_start']; bands = []
    for w in ws[:-1]:
        a -= sweep * w / tot
        Pi = Cb + R(-1) * u(a); Po = Cb + outer_r(a) * u(a); mid = (Pi + Po) / 2; L = np.linalg.norm(Po - Pi)
        bd = u(a + 90); rc = R(1); h = math.sqrt(rc * rc - (L / 2) ** 2); cc = mid - h * bd
        reg('plate joint', cc, rc, 1, 'joint'); reg('joint +g/2', cc, rc + g / 2, None, 'offset', False); reg('joint -g/2', cc, rc - g / 2, None, 'offset', False)
        band = disc(cc, rc + g / 2).difference(disc(cc, rc - g / 2))
        hp = Polygon([tuple(mid - bd * g + u(a) * 600), tuple(mid - bd * g - u(a) * 600), tuple(mid + bd * 600 - u(a) * 600), tuple(mid + bd * 600 + u(a) * 600)])
        bands.append(band.intersection(hp).intersection(disc(mid, math.sqrt((L / 2) ** 2 + (rc - h) ** 2) + g)))
    parts = B.difference(unary_union(bands)); parts = [p for p in parts.geoms if p.area > 150]
    def ang(p):
        q = np.array(p.representative_point().coords[0]) - Cb; a = math.degrees(math.atan2(q[1], q[0])); return a if a < 0 else a - 360
    for i, p in enumerate(sorted(parts, key=lambda p: -ang(p))): S[f'plate{i + 1}'] = p
    # ---- tail fan at the crescent's lower tip: three lens leaves
    root = max(cc_inter(Ob, R(1), Cb, R(-1)), key=lambda p: p[1]); C['root'] = root
    leaves = []
    for s, Ln, ra, rb in [(-P['tail_sp'], R(-1), R(-1), R(-2)), (0, R(0), R(1), R(1)), (P['tail_sp'], R(-1), R(-1), R(-2))]:
        tip = root + Ln * u(P['tail_ax'] + s)
        c1 = center_through(root, tip, ra, 1); c2 = center_through(root, tip, rb, -1)
        reg('tail leaf', c1, ra, int(round(2 * math.log(ra / U, PHI)))); reg('tail leaf', c2, rb, int(round(2 * math.log(rb / U, PHI))))
        leaves.append(disc(c1, ra).intersection(disc(c2, rb)))
    mid_leaf = leaves[1]
    for k in (0, 2):
        reg('tail leaf + g', center_through(root, root + R(0) * u(P['tail_ax']), R(1), 1), R(1) + g, None, 'offset', False)
        reg('tail leaf + g', center_through(root, root + R(0) * u(P['tail_ax']), R(1), -1), R(1) + g, None, 'offset', False)
        leaves[k] = biggest(leaves[k].difference(buf(mid_leaf, g)))
    S['tail'] = unary_union(leaves)
    # ---- legs: three round-capped arcs R(-3), width R(-9), gaps phi*g = R(-6), middle one under the eye
    wl = R(-9); rho = R(-3)
    body_parts = unary_union([S[k] for k in S if k.startswith('plate')])
    def leg(x0, y0):
        c = np.array([x0 + rho, y0]); a0, a1 = 180, 180 - P['leg_sweep']
        bandl = disc(c, rho + wl / 2).difference(disc(c, rho - wl / 2))
        wedge = Polygon([tuple(c)] + [tuple(c + (rho + wl) * 1.6 * u(a)) for a in np.linspace(a0, a1, 60)])
        return c, unary_union([bandl.intersection(wedge), disc(c + rho * u(a0), wl / 2), disc(c + rho * u(a1), wl / 2)]).buffer(0)
    for i in range(0 if small else P['legs']):
        x0 = ec[0] + (1 - i) * (wl + R(-6))          # middle leg under the eye
        lo, hi = 300.0, 500.0                    # bisection: leg sits exactly one gap under the head
        for _ in range(50):
            mid = (lo + hi) / 2; c, Lg = leg(x0, mid)
            if Lg.intersects(hd) or Lg.distance(hd) < g: lo = mid
            else: hi = mid
        c, Lg = leg(x0, hi)
        reg('leg', c, rho, -3, 'leg'); reg('leg out', c, rho + wl / 2, None, 'offset', False); reg('leg in', c, rho - wl / 2, None, 'offset', False)
        for aa in (180, 180 - P['leg_sweep']): reg('leg cap', c + rho * u(aa), wl / 2, None, 'offset', False)
        S[f'leg{i + 1}'] = Lg
    # ---- antennae: S-wave centreline = arc A R(1) then reversed arc B R(3)
    #      arc B is phi bigger and phi^2 shorter than arc A; width tapers w(s) = w0 cos(pi s / 2L)
    A = antenna(S, hd, E, P, small)
    S.update(A)
    S['eye'] = E
    return S, C

# ------------------------------------------------------------------ antenna
def arc_chain(p0, h0, segs):
    """segs: (r, dtheta deg, signed: <0 = turning anticlockwise on screen). returns list of arcs dict + total length"""
    out = []; p = np.array(p0, float); h = h0; s0 = 0
    for r, dt in segs:
        side = -1 if dt < 0 else 1                       # centre on left (-90) when turning anticlockwise
        c = p + r * u(h + 90 * side)
        L = abs(math.radians(dt)) * r
        out.append(dict(c=c, r=r, a0=math.degrees(math.atan2(*(p - c)[::-1])), dt=dt, h0=h, s0=s0, L=L, side=side))
        h += dt; p = c + r * u(out[-1]['a0'] + dt); s0 += L
    return out, s0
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
def whip(arcs, s0, s1, w0, stations=8, name='antenna', per_arc=None):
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
            w = w0 * math.cos(math.pi / 2 * (s - s0) / L); wp = -w0 * math.pi / (2 * L) * math.sin(math.pi / 2 * (s - s0) / L)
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
    for a in reversed(right): ring += arc_pts(dict(c=a['c'], r=a['r'], p0=a['p1'], p1=a['p0']))[1:]
    body = Polygon(ring).buffer(0)
    # exact outline: left edge root->tip, right edge tip->root, round cap root (all true arcs)
    def sa(c, r, p0, p1):
        a0 = math.atan2(*(p0 - c)[::-1]); a1 = math.atan2(*(p1 - c)[::-1]); return (c, r, a0, (a1 - a0 + math.pi) % (2 * math.pi) - math.pi)
    st = [sa(a['c'], a['r'], a['p0'], a['p1']) for a in left] + [sa(a['c'], a['r'], a['p1'], a['p0']) for a in reversed(right)]
    nrm = u(h + 90); ac = math.atan2(*(-nrm)[::-1])
    mid = p + u(math.degrees(ac) + 90) * w0 / 2
    st.append((p, w0 / 2, ac, -math.pi if np.linalg.norm(mid - (p - u(h) * w0 / 2)) > 1e-6 else math.pi))
    return body.union(disc(p, w0 / 2 * 0.9999)).buffer(0), left, right, [st]
def antenna(S, hd, E, P, small=False):
    w0 = R(-5) if small else R(-7); w2 = R(-10); D = w0 / 2 + g + w2 / 2      # small sizes: one antenna, two steps heavier
    tA = P['ant_sweepA']; tB = tA / PHI ** 3          # arc B: R(3)=phi*R(1) radius, phi^2 shorter
    rest = unary_union([v for v in S.values()] + [E])
    # root: R(-4) under the nose point, slid forward until the antenna clears the head by exactly 2g
    def gap(dx):
        root = np.array(P['nose']) + (dx, R(-4))
        arcs, Lt = arc_chain(root, P['ant_h0'], [(R(1), -tA), (R(3), tB)])
        return whip(arcs, 0, Lt, w0, per_arc=(2, 1))[0].distance(rest), root
    lo, hi = -10.0, 50.0                      # bisection: gap grows as the root moves forward
    for _ in range(40):
        mid = (lo + hi) / 2
        if gap(mid)[0] < 2 * g: lo = mid
        else: hi = mid
    best = gap(hi)
    CIRC[:] = [c for c in CIRC if c['group'] != 'antenna']
    root = best[1]
    arcs, Lt = arc_chain(root, P['ant_h0'], [(R(1), -tA), (R(3), tB)])
    for i, A in enumerate(arcs): reg(f'antenna arc {"AB"[i]}', A['c'], A['r'], (1, 3)[i], 'centre')
    a0, L0, R0, st0 = whip(arcs, 0, Lt, w0, per_arc=(2, 1))
    # partner antenna: concentric centreline D outside, same start angle, ends at the wave's turning point
    arcs2, L2 = arc_chain(root + D * u(P['ant_h0'] + 90), P['ant_h0'], [(R(1) + D, -tA), (R(3) - D, tB)])
    s_end = arcs2[0]['L'] + 0.5 * arcs2[1]['L']
    a1, _, _, st1 = whip(arcs2, 0, s_end, w2, name='antenna 2', per_arc=(2, 1))
    if small: return {'antenna1': a0, '_ant': dict(root=root, arcs=arcs, arcs2=arcs2, gap=best[0]), '_struct': {'antenna1': st0}}
    return {'antenna1': a0, 'antenna2': a1, '_ant': dict(root=root, arcs=arcs, arcs2=arcs2, gap=best[0]), '_struct': {'antenna1': st0, 'antenna2': st1}}

if __name__ == '__main__':
    S, C = build()
    print({k: round(v.area) for k, v in S.items() if not k.startswith('_')}, S['_ant']['gap'])
