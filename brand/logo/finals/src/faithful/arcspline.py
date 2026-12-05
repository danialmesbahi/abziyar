"""Faithful rebuild: trace a sketch contour and fit a closed G1 arc spline (tangent-continuous circle arcs).
A shape is (x0, y0, th0, [(k_i, L_i)]): start point, start direction, then arcs of curvature k and length L."""
import numpy as np, math
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter1d

def resample(P, ds=1.0, closed=True):
    P = np.asarray(P, float)
    if closed and np.linalg.norm(P[0] - P[-1]) > 1e-9: P = np.vstack([P, P[:1]])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    n = max(8, int(round(d[-1] / ds)))
    s = np.linspace(0, d[-1], n + (0 if closed else 1), endpoint=not closed)
    return np.c_[np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])], d[-1]

def turning(P, closed=True, sigma=2.5):
    """unwrapped tangent angle and curvature of an evenly sampled contour"""
    if closed:
        D = np.roll(P, -1, 0) - np.roll(P, 1, 0)
    else:
        D = np.gradient(P, axis=0)
    th = np.unwrap(np.arctan2(D[:, 1], D[:, 0]))
    mode = 'wrap' if closed else 'nearest'
    if closed:
        tot = th[-1] - th[0] + (th[1] - th[0])
        lin = np.arange(len(th)) * tot / len(th)
        ths = gaussian_filter1d(th - lin, sigma, mode='wrap') + lin
    else:
        ths = gaussian_filter1d(th, sigma, mode='nearest')
    return ths

def segment_dp(th, step, pen, closed=True, minlen=3):
    """optimal piecewise-linear fit of the angle function (each piece = one arc). returns breakpoints"""
    n = len(th); x = np.arange(n) * step
    # cumulative sums for O(1) linear regression cost of th over [i, j)
    S1 = np.r_[0, np.cumsum(np.ones(n))]; Sx = np.r_[0, np.cumsum(x)]; Sxx = np.r_[0, np.cumsum(x * x)]
    Sy = np.r_[0, np.cumsum(th)]; Sxy = np.r_[0, np.cumsum(x * th)]; Syy = np.r_[0, np.cumsum(th * th)]
    def cost(i, j):
        m = S1[j] - S1[i]; sx = Sx[j] - Sx[i]; sxx = Sxx[j] - Sxx[i]; sy = Sy[j] - Sy[i]; sxy = Sxy[j] - Sxy[i]; syy = Syy[j] - Syy[i]
        den = m * sxx - sx * sx
        if den <= 1e-12: return syy - sy * sy / max(m, 1)
        b = (m * sxy - sx * sy) / den; a = (sy - b * sx) / m
        return max(0.0, syy - 2 * a * sy - 2 * b * sxy + a * a * m + 2 * a * b * sx + b * b * sxx)
    best = np.full(n + 1, np.inf); best[0] = 0; arg = np.zeros(n + 1, int)
    for j in range(minlen, n + 1):
        for i in range(0, j - minlen + 1):
            if best[i] == np.inf: continue
            c = best[i] + cost(i, j) + pen
            if c < best[j]: best[j] = c; arg[j] = i
    br = []; j = n
    while j > 0: br.append(j); j = arg[j]
    return sorted(br)

def spline_pts(x0, y0, t0, K, Ls, s):
    """points at arc lengths s (array) along the spline"""
    cum = np.r_[0, np.cumsum(Ls)]
    # start state of each segment
    X = [x0]; Y = [y0]; T = [t0]
    for k, L in zip(K, Ls):
        x, y, t = X[-1], Y[-1], T[-1]
        if abs(k) < 1e-9: X.append(x + L * math.cos(t)); Y.append(y + L * math.sin(t))
        else: X.append(x + (math.sin(t + k * L) - math.sin(t)) / k); Y.append(y - (math.cos(t + k * L) - math.cos(t)) / k)
        T.append(t + k * L)
    X, Y, T = map(np.array, (X, Y, T))
    idx = np.clip(np.searchsorted(cum, s, side='right') - 1, 0, len(K) - 1)
    u = s - cum[idx]; k = np.asarray(K)[idx]; t = T[idx]
    small = np.abs(k) < 1e-9; kk = np.where(small, 1.0, k)
    px = np.where(small, X[idx] + u * np.cos(t), X[idx] + (np.sin(t + k * u) - np.sin(t)) / kk)
    py = np.where(small, Y[idx] + u * np.sin(t), Y[idx] - (np.cos(t + k * u) - np.cos(t)) / kk)
    return np.c_[px, py], (X[-1], Y[-1], T[-1])

class Fit:
    def __init__(self, P, closed=True):
        self.closed = closed; self.P, self.len = resample(P, 2.0, closed); self.Pd, _ = resample(P, 0.5, closed)
        self.s = np.arange(len(self.P), dtype=float) * (self.len / len(self.P) if closed else self.len / (len(self.P) - 1))
    def init(self, pen):
        step = 2; Q = self.P[::step]; th = turning(Q, self.closed, sigma=1.2); sp = self.len / len(Q)
        br = segment_dp(th, sp, pen, self.closed)
        b0 = [0] + br
        K = []; Ls = []
        for i, j in zip(b0[:-1], b0[1:]):
            x = np.arange(i, j) * sp; y = th[i:j]
            k = np.polyfit(x, y, 1)[0] if j - i > 1 else 0.0
            K.append(k); Ls.append((j - i) * self.len / len(Q))
        return np.array(K), np.array(Ls), th[0]
    def solve(self, K, Ls, t0, fixK=None, x0=None, w_close=50.0, iters=400):
        P = self.P; n = len(K); tot_turn = (2 * math.pi if K @ Ls > 0 else -2 * math.pi) if self.closed else None
        free = np.ones(n, bool) if fixK is None else ~fixK
        Kfix = K.copy()
        def unpack(v):
            x0_, y0_, t0_ = v[:3]; Kv = Kfix.copy(); m = free.sum(); Kv[free] = v[3:3 + m]; Lv = np.abs(v[3 + m:])
            return x0_, y0_, t0_, Kv, Lv
        def res(v):
            x0_, y0_, t0_, Kv, Lv = unpack(v)
            s = self.s * (Lv.sum() / self.len)
            Q, (xe, ye, te) = spline_pts(x0_, y0_, t0_, Kv, Lv, s)
            r = (Q - P).ravel()
            if self.closed: r = np.r_[r, w_close * (xe - x0_), w_close * (ye - y0_), w_close * 100 * (te - t0_ - tot_turn)]
            return r
        start = P[0] if x0 is None else x0
        v0 = np.r_[start[0], start[1], t0, K[free], Ls]
        sol = least_squares(res, v0, max_nfev=iters, x_scale='jac', ftol=1e-6, xtol=1e-7)
        x0_, y0_, t0_, Kv, Lv = unpack(sol.x)
        return dict(x0=x0_, y0=y0_, t0=t0_, K=Kv, L=Lv, cost=sol.cost)
    def pts(self, f, ds=0.5):
        tot = f['L'].sum(); s = np.arange(0, tot, ds)
        return spline_pts(f['x0'], f['y0'], f['t0'], f['K'], f['L'], s)[0]
    def dev(self, f):
        """max / mean distance between fitted spline and traced contour (both directions)"""
        from scipy.spatial import cKDTree
        Q = self.pts(f); a = cKDTree(self.Pd).query(Q)[0]; b = cKDTree(Q).query(self.Pd)[0]
        return max(a.max(), b.max()), np.r_[a, b].mean()
