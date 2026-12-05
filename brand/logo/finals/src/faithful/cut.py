"""Exact boolean 'outline minus disc' for closed tangent-arc chains.
A ring is a list of arcs (centre, r, start angle, signed sweep). cut(rings, C, Rc, inside) removes the disc (C, Rc)
from the filled shape and returns new rings, still made only of true circle arcs (the new edges lie on the disc)."""
import math, numpy as np
TAU = 2 * math.pi

def pt(c, r, ang): return np.array([c[0] + r * math.cos(ang), c[1] + r * math.sin(ang)])

def circ_x(c1, r1, c2, r2):
    """angles (on circle 1) of the intersections of two circles"""
    d = math.dist(c1, c2)
    if d < 1e-12 or d > r1 + r2 or d < abs(r1 - r2): return []
    a = (r1 * r1 - r2 * r2 + d * d) / (2 * d); h2 = r1 * r1 - a * a
    base = math.atan2(c2[1] - c1[1], c2[0] - c1[0]); off = math.acos(max(-1, min(1, a / r1)))
    return [base - off, base + off] if h2 > 1e-12 else [base]

def split(ring, C, Rc):
    """pieces of a ring cut at the disc boundary: (arc, inside?)"""
    out = []
    for c, r, a, sw in ring:
        us = []
        for ang in circ_x(c, r, C, Rc):
            u = ((ang - a) % TAU) / sw if sw > 0 else -((a - ang) % TAU) / sw
            if 1e-9 < u < 1 - 1e-9: us.append(u)
        cuts = [0.0] + sorted(us) + [1.0]
        for u0, u1 in zip(cuts[:-1], cuts[1:]):
            arc = (c, r, a + sw * u0, sw * (u1 - u0))
            mid = pt(c, r, a + sw * (u0 + u1) / 2)
            out.append((arc, math.dist(mid, C) < Rc))
    return out

def end(arc): c, r, a, sw = arc; return pt(c, r, a + sw)
def start(arc): c, r, a, sw = arc; return pt(c, r, a)

def cut(rings, C, Rc, inside):
    """inside(p) -> bool tells whether a point lies in the original filled shape"""
    pieces = [split(rg, C, Rc) for rg in rings]
    # every boundary crossing: (ring, index of the piece that starts outside right after it) with its angle on the disc
    entries = []
    for ri, P in enumerate(pieces):
        n = len(P)
        for i in range(n):
            if P[i - 1][1] and not P[i][1]:
                q = start(P[i][0]); entries.append((ri, i, math.atan2(q[1] - C[1], q[0] - C[0])))
    used = set(); res = []
    for ri0, P0 in enumerate(pieces):
        for i0 in range(len(P0)):
            if P0[i0][1] or (ri0, i0) in used: continue
            ring = []; ri, i = ri0, i0
            while (ri, i) not in used:
                P = pieces[ri]; used.add((ri, i)); ring.append(P[i][0])
                j = (i + 1) % len(P)
                if not P[j][1]: ri, i = ri, j; continue
                # leaving the shape onto the disc: follow the disc edge (inside the shape) to the next entry
                p = end(P[i][0]); ap = math.atan2(p[1] - C[1], p[0] - C[0]); best = None
                for s in (1, -1):
                    for (rj, ij, ae) in entries:
                        sw = s * (((ae - ap) * s) % TAU)
                        if abs(sw) < 1e-9: continue
                        if inside(pt(C, Rc * 0.999, ap + sw / 2)) and inside(pt(C, Rc * 0.999, ap + sw * 0.1)) and (best is None or abs(sw) < abs(best[0])):
                            best = (sw, rj, ij)
                sw, ri, i = best
                ring.append((np.array(C, float), Rc, ap, sw))
            res.append(ring)
    return res

def _u(arc, ang):
    """parameter (0..1) of an angle on an arc, or None"""
    c, r, a, sw = arc
    u = ((ang - a) % TAU) / sw if sw > 0 else -((a - ang) % TAU) / sw
    return u if -1e-9 <= u <= 1 + 1e-9 else None

def fillet(rings, f, inside):
    """round every corner (non-tangent joint) of the rings with a circle arc of radius f, tangent to both sides"""
    out = []
    for rg in rings:
        rg = [list(x) for x in rg]; n = len(rg); fil = {}
        for i in range(n):
            A1, A2 = rg[i], rg[(i + 1) % n]
            t1 = A1[2] + A1[3] + math.copysign(math.pi / 2, A1[3]); t2 = A2[2] + math.copysign(math.pi / 2, A2[3])
            if abs((t1 - t2 + math.pi) % TAU - math.pi) < 1e-3: continue
            P = end(A1); best = None
            for s1 in (1, -1):
                for s2 in (1, -1):
                    r1, r2 = A1[1] + s1 * f, A2[1] + s2 * f
                    if r1 <= 0 or r2 <= 0: continue
                    for ang in circ_x(A1[0], r1, A2[0], r2):
                        F = pt(A1[0], r1, ang)
                        if not inside(F) or math.dist(F, P) > 4 * f: continue
                        a1 = math.atan2(F[1] - A1[0][1], F[0] - A1[0][0]); a2 = math.atan2(F[1] - A2[0][1], F[0] - A2[0][0])
                        u1, u2 = _u(A1, a1), _u(A2, a2)
                        if u1 is None or u2 is None: continue
                        if best is None or math.dist(F, P) < best[0]: best = (math.dist(F, P), F, a1, a2)
            assert best, ('no fillet', i)
            fil[i] = best
        new = []
        for i in range(n):
            c, r, a, sw = rg[i]
            if (i - 1) % n in fil:                      # trim the start
                a2 = fil[(i - 1) % n][3]; u = _u((c, r, a, sw), a2); a, sw = a + sw * u, sw * (1 - u)
            if i in fil:                                # trim the end, then add the fillet arc
                _, F, a1, _ = fil[i]; u = _u((c, r, a, sw), a1); sw = sw * u
                new.append((c, r, a, sw))
                T1 = pt(c, r, a + sw); nx = rg[(i + 1) % n]; T2 = pt(nx[0], nx[1], fil[i][3])
                b1 = math.atan2(T1[1] - F[1], T1[0] - F[0]); b2 = math.atan2(T2[1] - F[1], T2[0] - F[0])
                sw_f = (b2 - b1 + math.pi) % TAU - math.pi
                new.append((np.array(F, float), f, b1, sw_f))
            else: new.append((c, r, a, sw))
        out.append(new)
    return out
