"""Y3 'line' mark: five plates on one golden crescent, a rounded head with a haloed eye,
three hook legs, a three-blade tail and two parallel monoline antennae (loop + S)."""
import math, numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
import ygeom as Y
from ygeom import R, g, reg, disc, u, ang, biggest, wedge, soften, cc_inter

P = dict(
    Ob=(397.0, 596.0), n_out=4,                 # body circle R(4)
    Oi=(476.0, 580.0), n_in=1, bite_tangent=True,   # bite circle R(1), slid to touch the head belly + g
    back=(388.0, 372.0), nose=(712.0, 398.0), n_top=4, n_bot=3, n_back=-1,   # head lens: top R(4), belly R(3), back R(-1)
    eye_n=-5, eye_th=-62.0, eye_k=None,         # eye R(-5) in a ring one gap wide, one gap inside the head top
    plates=5, a_start=-108.0, a_end=-290.0, wk=-0.25,   # joints swept around the bite centre; plate widths x phi^(wk/2)
    n_joint=2,                                  # every joint is an arc R(2) bulging toward the tail
    legs=3, leg_n=-1, leg_turn=80.0, leg_h0=10.0, leg_w=-7, leg_x=(488.0, 548.0, 608.0),
    tail_axes=(-36.0, 4.0, 44.0), tail_L=2, tail_side=5, tail_tip=-4, tail_root=-9, tail_rho='auto',
    ant_dh=0.0, n_blend=-6, ant=((1, -150.0), (6, -40.0), (6, 10.0)), ant_w=-8, ant_D=-3, ant_trim=(0.0, 0.0),
    soft=-7,
)

def build(P=P):
    Y.CIRC.clear(); S = {}; C = {}
    Ob, Oi = np.array(P['Ob']), np.array(P['Oi'])
    Ro, Ri = R(P['n_out']), R(P['n_in'])
    back, nose = np.array(P['back']), np.array(P['nose'])
    rt, rb = R(P['n_top']), R(P['n_bot'])
    ct, cb, hd = Y.lens(back, nose, rt, rb)
    if P.get('bite_tangent'):                   # the bite circle touches the head-belly offset (+g): plate 1 flows into the hole
        v = Oi - cb; Oi = cb + (rb + g + Ri) * v / np.linalg.norm(v)
        reg('head belly + g', cb, rb + g, None, 'offset', False)
    C['Oi'] = Oi
    reg('body', Ob, Ro, P['n_out']); reg('bite', Oi, Ri, P['n_in'])
    ring = disc(Ob, Ro).difference(disc(Oi, Ri))
    # ---- head
    reg('head top', ct, rt, P['n_top']); reg('head belly', cb, rb, P['n_bot'])
    hd, fb = Y.tip_fillet(hd, ct, rt, cb, rb, R(P['n_back']), back, 'head back')
    w = R(P['ant_w']); taper = P.get('ant_style') == 'taper'
    w0 = R(P['ant_w0']) if taper else w                                # root width of antenna 1
    hd, fn = Y.tip_fillet(hd, ct, rt, cb, rb, w0 / 2, nose, 'nose')
    tt = Y.u(ang(fn - ct) + 90); tb = Y.u(ang(fn - cb) - 90)          # arc tangents at the tip (pointing forward)
    C['h_tip'] = ang(tt + tb)
    C.update(ct=ct, cb=cb, fb=fb, fn=fn)
    # eye + halo
    re_ = R(P['eye_n'])
    if P.get('eye_th') is not None: ec = ct + (rt - (re_ + 2 * g if P.get('eye_k') is None else -P['eye_k'])) * u(P['eye_th'])   # eye centre on a circle concentric with the head top
    else: ec = np.array(P['eye_at'])
    hd = soften(hd, R(P['soft']))
    E = disc(ec, re_); reg('eye', ec, re_, P['eye_n'])
    if P.get('eye_mode', 'ring') == 'ring':                         # aqua eye in a ring one gap wide
        reg('eye halo', ec, re_ + g, None, 'offset', False); hd = biggest(hd.difference(disc(ec, re_ + g)))
    else:                                                           # eye is a hole in the head, filled with ink
        hd = hd.difference(E)
    S['head'] = hd; C['eye'] = ec
    # ---- plates: joints are arcs R(n_joint) bulging toward the tail, each a band of width g
    ws = [Y.PHI ** (P['wk'] * i / 2) for i in range(P['plates'])]; tot = sum(ws)
    sweep = P['a_start'] - P['a_end']; cuts = [P['a_start']]; a = P['a_start']
    for wi in ws: a -= sweep * wi / tot; cuts.append(a)
    Rj = R(P['n_joint']); bands = []
    def outer_hit(a):
        d = u(a); w = Oi - Ob; b = w @ d; return -b + math.sqrt(b * b - (w @ w - Ro * Ro))
    for a in cuts:
        Pi = Oi + Ri * u(a); Po = Oi + outer_hit(a) * u(a); mid = (Pi + Po) / 2; L = np.linalg.norm(Po - Pi)
        h = math.sqrt(Rj * Rj - (L / 2) ** 2); cc = mid + h * u(a + 90)        # centre on the head side -> bulge to the tail
        reg('joint', cc, Rj, P['n_joint'], 'joint'); reg('joint +g/2', cc, Rj + g / 2, None, 'offset', False); reg('joint -g/2', cc, Rj - g / 2, None, 'offset', False)
        a1, a2 = ang(Pi - cc), ang(Po - cc)
        if a2 - a1 > 180: a2 -= 360
        if a1 - a2 > 180: a2 += 360
        sgn = 1 if a2 > a1 else -1
        band = disc(cc, Rj + g / 2).difference(disc(cc, Rj - g / 2)).intersection(wedge(cc, a1 - 8 * sgn, a2 + 8 * sgn, rad=Rj * 2))
        bands.append(band); C.setdefault('joints', []).append((Pi, Po, cc))
    body = ring.difference(unary_union(bands)).difference(Y.disc(fb, 0).buffer(0) if False else hd.buffer(g, quad_segs=Y.Q))
    parts = [p for p in (body.geoms if hasattr(body, 'geoms') else [body]) if p.area > 100]
    def pa(p):
        q = np.array(p.representative_point().coords[0]) - Oi; a = ang(q); return a if a < 0 else a - 360
    keep = []
    for i in range(P['plates']):
        lo, hi = cuts[i + 1], cuts[i]
        cand = [p for p in parts if lo < pa(p) < hi]
        keep.append(max(cand, key=lambda p: p.area))
    for i, p in enumerate(keep): S[f'plate{i + 1}'] = p
    # ---- softening (convex corners) before fitting legs / tail
    rr = R(P['soft']) if P['soft'] is not None else 0
    for k in list(S):
        if k.startswith('plate'): S[k] = soften(S[k], rr)
    hd = S['head']
    # ---- tail: three paddles from a hub beyond the last joint
    Pi, Po, cc = C['joints'][-1]; mid = (Pi + Po) / 2
    tdir = u(cuts[-1] - 90)                                         # tangential direction toward the tail
    last = S[f"plate{P['plates']}"]
    rho = 0.0
    def fan(hub, spread=1.0):
        out = []
        for ax in P['tail_axes']:
            a_ = ang(tdir) + 0 if False else ax
            r0 = hub + rho * u(a_)
            out.append(Y.blade(r0, a_, R(P['tail_L']), R(P['tail_side']), R(P['tail_tip']), R(P['tail_root']), 'tail blade'))
        return out
    if P['tail_rho'] == 'auto':                                     # hub radius: neighbouring blades stand exactly one gap apart
        lo_, hi_ = 0.0, 300.0
        for _ in range(30):
            rho = (lo_ + hi_) / 2; n0 = len(Y.CIRC); B = fan(mid); del Y.CIRC[n0:]
            if min(B[0].distance(B[1]), B[1].distance(B[2])) < g: lo_ = rho
            else: hi_ = rho
        rho = hi_
    else: rho = R(P['tail_rho'])
    C['rho'] = rho
    lo, hi = -60.0, 120.0                                           # slide the hub along the tail direction: exactly one gap from the last plate
    for _ in range(30):
        m = (lo + hi) / 2; n0 = len(Y.CIRC)
        f = unary_union(fan(mid + m * tdir)); del Y.CIRC[n0:]
        if f.distance(last) < g or f.intersects(last): lo = m
        else: hi = m
    hub = mid + hi * tdir; C['hub'] = hub
    blades = fan(hub); S['tail'] = unary_union(blades); C['blade_gaps'] = [blades[0].distance(blades[1]), blades[1].distance(blades[2])]
    # ---- legs: hooks of constant width, one gap under the head
    wl = R(P['leg_w']); rl = R(P['leg_n']); legs = []
    xs = P.get('leg_x', (488.0, 548.0, 608.0))
    for i, x0 in enumerate(xs):
        lo, hi = 380.0, 640.0
        def mk(y0, reg_=False):
            arcs, Lt = Y.arc_chain((x0, y0), P['leg_h0'], [(rl, P['leg_turn'])])
            n0 = len(Y.CIRC); G = Y.stroke(arcs, wl, 'leg')
            if not reg_: del Y.CIRC[n0:]
            return G
        for _ in range(40):
            m = (lo + hi) / 2; G = mk(m)
            if G.intersects(hd) or G.distance(hd) < g: lo = m
            else: hi = m
        S[f'leg{i + 1}'] = mk(hi, True)
    # ---- antennae: two parallel monoline strokes, width w, centrelines D apart; loop then S
    D = R(P['ant_D']) + w
    h0 = C['h_tip'] + P['ant_dh']
    arcs, Lt = Y.arc_chain(fn, h0, [(R(n), t) for n, t in P['ant']])
    if taper:                                                       # calligraphic: width w0 at the root -> round tip w_end (cosine profile)
        pa = [2] * len(arcs)
        a1 = Y.whip(arcs, 0, Lt - P['ant_trim'][0], w0, name='antenna 1', per_arc=pa, we=R(P['ant_we']))[0]
    else:
        a1 = Y.stroke(arcs, w, 'antenna 1', caps=(True, True), s_range=(0, Lt - P['ant_trim'][0]))
    arcs2, L2 = Y.offset_chain(arcs, -D)
    if P.get('ant2_arcs'): P = dict(P, ant_trim=(P['ant_trim'][0], L2 - (arcs2[P['ant2_arcs'] - 1]['s0'] + arcs2[P['ant2_arcs'] - 1]['L'] * P.get('ant2_frac', 1.0))))
    def a2(m, name='antenna 2'):
        if taper: return Y.whip(arcs2, m, L2 - P['ant_trim'][1], R(P['ant_w2']), name=name, per_arc=[2] * len(arcs2), we=R(P['ant_we']))[0]
        return Y.stroke(arcs2, w, name, s_range=(m, L2 - P['ant_trim'][1]))
    lo, hi = 0.0, L2 * 0.5                                          # the outer stroke starts one gap clear of the head
    for _ in range(30):
        m = (lo + hi) / 2; n0 = len(Y.CIRC); G = a2(m, 'x'); del Y.CIRC[n0:]
        if G.distance(hd) < g: lo = m
        else: hi = m
    S['antenna2'] = a2(hi + P.get('ant2_skip', 0.0))
    # the head flows into antenna 1: concave blend R(n_blend) only around the nose
    un = hd.union(a1).buffer(0); rbl = R(P['n_blend'])
    closed = un.buffer(rbl, quad_segs=Y.Q).buffer(-rbl, quad_segs=Y.Q)
    S['head'] = un.union(closed.intersection(disc(fn, 6 * rbl))).buffer(0)
    if P.get('eye_mode', 'ring') != 'ring': S['head'] = S['head'].difference(E).buffer(0)   # keep the eye hole open
    C['ant'] = (arcs, arcs2); C['ant_clear'] = S['antenna2'].distance(hd)
    S['eye'] = E
    return S, C

if __name__ == '__main__':
    import rend
    S, C = build()
    print({k: round(v.area) for k, v in S.items()}, 'blade gaps', [round(x, 2) for x in C['blade_gaps']])
    a = rend.draw(S, fills={'*': rend.INK, 'eye': rend.AQ})
    b = rend.overlay(S, '/mnt/user-data/uploads/Shrimp/brand/logo/explore/fusion-02/Y3.png')
    rend.row([Image.open('/mnt/user-data/uploads/Shrimp/brand/logo/explore/fusion-02/Y3.png') if False else a, b], 640).save('y3_v1.png')
