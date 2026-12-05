"""Turn the high-resolution polygons of clean.py into exact arc paths.
Each boundary run is matched to a registered construction circle; joints are recomputed
as exact circle-circle intersections (or tangent points), then written as SVG 'A' commands."""
import math, numpy as np
from shapely.geometry import Polygon

def _inter(c1, r1, c2, r2, near):
    d = np.linalg.norm(c2 - c1)
    if d < 1e-9: return near
    a = (r1 * r1 - r2 * r2 + d * d) / (2 * d); h2 = r1 * r1 - a * a
    proj = c1 + (near - c1) / np.linalg.norm(near - c1) * r1          # tangent joint: the shared vertex, on circle 1
    if h2 < 0: return proj
    h = math.sqrt(h2); m = c1 + a * (c2 - c1) / d; n = np.array([-(c2 - c1)[1], (c2 - c1)[0]]) / d
    x = min([m + h * n, m - h * n], key=lambda p: np.linalg.norm(p - near))
    return x if np.linalg.norm(x - near) < 0.05 else proj

def ring_arcs(coords, CIRC, tol=0.01):
    P = np.array(coords)[:-1]; n = len(P)
    cs = np.array([c['c'] for c in CIRC]); rs = np.array([c['r'] for c in CIRC])
    dist = np.abs(np.linalg.norm(P[:, None, :] - cs[None, :, :], axis=2) - rs[None, :])   # n x m
    ok = dist < tol
    bad = np.where(~ok.any(1))[0]
    if 0 < len(bad):                # isolated stray vertices (numerical joins of union pieces) are dropped
        iso = [b_ for b_ in bad if ok[(b_ - 1) % n].any() and ok[(b_ + 1) % n].any()]
        if iso:
            keep_ = np.setdiff1d(np.arange(n), iso); P = P[keep_]; n = len(P)
            dist = np.abs(np.linalg.norm(P[:, None, :] - cs[None, :, :], axis=2) - rs[None, :]); ok = dist < tol
            bad = np.where(~ok.any(1))[0]
    if len(bad):                    # softening arcs: fit each unregistered run with its own circle
        extra = []; runs_ = []; cur = [bad[0]]
        for b_ in bad[1:]:
            if b_ == cur[-1] + 1: cur.append(b_)
            else: runs_.append(cur); cur = [b_]
        runs_.append(cur)
        if len(runs_) > 1 and runs_[0][0] == 0 and runs_[-1][-1] == n - 1: runs_[0] = runs_.pop() + runs_[0]
        def fit_run(idx):
            Q_ = P[idx]
            if len(Q_) < 4: return
            A_ = np.c_[2 * Q_, np.ones(len(Q_))]; b2 = (Q_ ** 2).sum(1); sol = np.linalg.lstsq(A_, b2, rcond=None)[0]
            c_ = sol[:2]; r_ = math.sqrt(max(sol[2] + c_ @ c_, 0))
            res = np.abs(np.linalg.norm(Q_ - c_, axis=1) - r_)
            if res.max() > tol * 0.5 and len(idx) >= 8:            # two different arcs in one run: split at the worst point
                k = int(np.clip(res.argmax(), 3, len(idx) - 4)); fit_run(idx[:k + 1]); fit_run(idx[k:]); return
            extra.append(dict(name='soft corner', c=c_, r=r_, n=None, group='soft', show=False))
        for rn in runs_:
            fit_run([(rn[0] - 1) % n] + rn + [(rn[-1] + 1) % n])
        CIRC = list(CIRC) + extra
        cs = np.array([c['c'] for c in CIRC]); rs = np.array([c['r'] for c in CIRC])
        dist = np.abs(np.linalg.norm(P[:, None, :] - cs[None, :, :], axis=2) - rs[None, :]); ok = dist < tol
        bad = np.where(~ok.any(1))[0]
        if len(bad): raise ValueError(f'{len(bad)} boundary points lie on no construction circle, e.g. {P[bad[0]]}')
    # run length of each circle from each vertex (forward, cyclic)
    def run(i, k):
        j = 0
        while j < n and ok[(i + j) % n, k]: j += 1
        return j
    # start at a vertex where the set of candidate circles changes (a joint)
    start = next((i for i in range(n) if not (ok[i] == ok[i - 1]).all()), 0)
    runs = []; i = start; done = 0
    while done < n:
        cand = np.where(ok[i % n])[0]
        best = max(cand, key=lambda k: (run(i % n, k), -rs[k] if False else 0))
        L = run(i % n, best)
        L = min(L, n - done) if L < n else n
        runs.append([best, i % n, (i + L - 1) % n, L]); i += L - 1; done += L - 1
        if L <= 1: i += 1; done += 1
    # merge consecutive runs on the same circle (same centre/radius)
    m = []
    for r in runs:
        if m and np.allclose(cs[m[-1][0]], cs[r[0]], atol=1e-6) and abs(rs[m[-1][0]] - rs[r[0]]) < 1e-6: m[-1][2] = r[2]; m[-1][3] += r[3] - 1
        else: m.append(r)
    if len(m) > 1 and np.allclose(cs[m[0][0]], cs[m[-1][0]], atol=1e-6) and abs(rs[m[0][0]] - rs[m[-1][0]]) < 1e-6:
        m[0][1] = m[-1][1]; m[0][3] += m[-1][3] - 1; m.pop()
    # drop slivers (runs of 2 points) by letting neighbours meet
    m = [r for r in m if r[3] > 2] if len(m) > 2 else m
    segs = []
    for k, (ci, a, b, L) in enumerate(m):
        segs.append(dict(ci=ci, c=cs[ci], r=rs[ci], a=P[a].copy(), b=P[b].copy(), mid=P[(a + L // 2) % n].copy(), full=(len(m) == 1)))
    for k in range(len(segs)):            # exact joints
        s, t = segs[k], segs[(k + 1) % len(segs)]
        if s is t: continue
        x = _inter(s['c'], s['r'], t['c'], t['r'], (s['b'] + t['a']) / 2); s['b'] = x; t['a'] = x
    return segs

def seg_d(segs, tf=lambda p: p):
    if segs[0]['full']:
        s = segs[0]; c, r = s['c'], s['r']; Q = [tf(c + r * np.array(v)) for v in ((1, 0), (0, 1), (-1, 0), (0, -1), (1, 0))]
        return f'M{Q[0][0]:.4f},{Q[0][1]:.4f} ' + ' '.join(f'A{r:.4f},{r:.4f} 0 0 1 {q[0]:.4f},{q[1]:.4f}' for q in Q[1:]) + 'Z'
    A = tf(segs[0]['a']); d = [f'M{A[0]:.4f},{A[1]:.4f}']
    for s in segs:
        c, r = s['c'], s['r']; E = tf(s['b'])
        th = [math.atan2(*(p - c)[::-1]) for p in (s['a'], s['mid'], s['b'])]
        d1 = (th[1] - th[0] + math.pi) % (2 * math.pi) - math.pi
        sw = 1 if d1 > 0 else 0                                  # y-down: positive angle = clockwise on screen = sweep 1
        tot = (th[2] - th[0]) % (2 * math.pi) if sw else -((th[0] - th[2]) % (2 * math.pi))
        la = 1 if abs(tot) > math.pi else 0
        d.append(f'A{r:.4f},{r:.4f} 0 {la} {sw} {E[0]:.4f},{E[1]:.4f}')
    return ' '.join(d) + 'Z'

def geom_d(gm, CIRC, tf=lambda p: p, report=None):
    gs = gm.geoms if hasattr(gm, 'geoms') else [gm]; out = []
    for p in gs:
        for ring in [p.exterior, *p.interiors]:
            segs = ring_arcs(ring.coords, CIRC); out.append(seg_d(segs, tf))
            if report is not None: report.append(segs)
    return ' '.join(out)

def d_to_poly(d, step=0.2):
    """sample an M/A/Z path (as written above) back to a polygon, to verify it"""
    import re
    t = re.findall(r'[MAZ]|-?\d*\.?\d+(?:e-?\d+)?', d); i = 0; rings = []; cur = None; pts = []
    while i < len(t):
        c = t[i]; i += 1
        if c == 'M': cur = np.array([float(t[i]), float(t[i + 1])]); i += 2; pts = [cur]
        elif c == 'A':
            r, _, _, la, sw, x, y = map(float, t[i:i + 7]); i += 7; E = np.array([x, y])
            dx = (cur - E) / 2; d2 = dx @ dx; co = math.sqrt(max(0, (r * r - d2) / d2))
            if int(la) == int(sw): co = -co
            cc = (cur + E) / 2 + co * np.array([dx[1], -dx[0]])
            a0 = math.atan2(*(cur - cc)[::-1]); a1 = math.atan2(*(E - cc)[::-1]); da = a1 - a0
            if sw and da < 0: da += 2 * math.pi
            if not sw and da > 0: da -= 2 * math.pi
            k = max(2, int(abs(da) * r / step))
            pts += [cc + r * np.array([math.cos(a0 + da * j / k), math.sin(a0 + da * j / k)]) for j in range(1, k + 1)]; cur = E
        elif c == 'Z': rings.append(Polygon(pts).buffer(0))
    out = rings[0]
    for q in rings[1:]: out = out.symmetric_difference(q)
    return out

def seg_struct(segs):
    """exact arcs: list of (centre, r, start angle, signed sweep) in radians, y-down"""
    if segs[0]['full']:
        s = segs[0]; return [(s['c'], s['r'], 0.0, 2 * math.pi)]
    out = []
    for s in segs:
        c = s['c']; th = [math.atan2(*(p - c)[::-1]) for p in (s['a'], s['mid'], s['b'])]
        d1 = (th[1] - th[0] + math.pi) % (2 * math.pi) - math.pi
        tot = (th[2] - th[0]) % (2 * math.pi) if d1 > 0 else -((th[0] - th[2]) % (2 * math.pi))
        out.append((c, s['r'], th[0], tot))
    return out
def geom_struct(gm, CIRC):
    gs = gm.geoms if hasattr(gm, 'geoms') else [gm]; out = []
    for p in gs:
        for ring in [p.exterior, *p.interiors]: out.append(seg_struct(ring_arcs(ring.coords, CIRC)))
    return out
def struct_d(rings, tf=lambda p: p, sc=1.0):
    """SVG path from exact arcs; arcs split so none exceeds 90 degrees (well-conditioned everywhere)"""
    out = []
    for ring in rings:
        c, r, a, t = ring[0]; A = tf(c + r * np.array([math.cos(a), math.sin(a)])); d = [f'M{A[0]:.4f},{A[1]:.4f}']
        for c, r, a, t in ring:
            k = max(1, math.ceil(abs(t) / (math.pi / 2) - 1e-9))
            for i in range(1, k + 1):
                b = a + t * i / k; E = tf(c + r * np.array([math.cos(b), math.sin(b)]))
                d.append(f'A{r * sc:.4f},{r * sc:.4f} 0 0 {1 if t > 0 else 0} {E[0]:.4f},{E[1]:.4f}')
        out.append(' '.join(d) + 'Z')
    return ' '.join(out)
def struct_bez(rings, tf=lambda p: p, closed=True):
    """cubic Bezier nodes from exact arcs (<= 90 degree pieces): list of subpaths, node=[anchor,in,out]"""
    subs = []
    for ring in rings:
        nodes = []
        for c, r, a, t in ring:
            k = max(1, math.ceil(abs(t) / (math.pi / 2) - 1e-9))
            for i in range(k):
                a0 = a + t * i / k; a1 = a + t * (i + 1) / k; h = 4 / 3 * math.tan((a1 - a0) / 4)
                p0 = c + r * np.array([math.cos(a0), math.sin(a0)]); p3 = c + r * np.array([math.cos(a1), math.sin(a1)])
                p1 = p0 + h * r * np.array([-math.sin(a0), math.cos(a0)]); p2 = p3 - h * r * np.array([-math.sin(a1), math.cos(a1)])
                if not nodes: nodes.append([tf(p0), tf(p0), tf(p1)])
                else: nodes[-1][2] = tf(p1)
                nodes.append([tf(p3), tf(p2), tf(p3)])
        if closed and np.linalg.norm(np.array(nodes[-1][0]) - np.array(nodes[0][0])) < 1e-3: nodes[0][1] = nodes[-1][1]; nodes.pop()
        subs.append(dict(n=[[[round(float(v), 4) for v in q] for q in nd] for nd in nodes], closed=closed))
    return subs
