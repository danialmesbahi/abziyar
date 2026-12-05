# Abziyar English logotype, vector construction (from round-16 G4).
# Same system as the mark: radii from the golden ladder R(n) = 96 * phi^(n/2), every gap g = R(-8).
# Coordinates: y up, baseline y=0. Shapes are shapely geometries; render.py turns them into SVG/PNG.
import math
import numpy as np
from shapely.geometry import Point, LineString, Polygon, box
from shapely.ops import unary_union
from shapely import affinity

PHI = (1 + 5 ** .5) / 2
def R(n): return 96.0 * PHI ** (n / 2)

Q = 256
P = dict(
    ro=R(0),          # bowl outer radius -> x-height 2*ro
    ri=R(-3),         # bowl inner radius (counter) -> stroke ro-ri, about 0.26 x-height
    g=R(-8),          # gap, identical to the mark
    asc=R(-2),        # ascender above x-height
    desc=R(-1),       # descender below baseline
    rdot=R(-6),       # aqua i dot radius
    dotgap=R(-6),     # space between i stem and dot
    slit_r=R(1),      # radius of the slit arc through each bowl
    slit_out=188,     # angle (deg) where the slit leaves the outer edge of the bowl
    slit_in=128,      # angle (deg) where the slit enters the counter
)

def disc(c, r): return Point(c).buffer(r, quad_segs=Q)
def stroke(pts, w): return LineString(pts).buffer(w / 2, quad_segs=Q, cap_style='round', join_style='round')
def arcpts(c, r, a0, a1, n=400):
    t = np.linspace(math.radians(a0), math.radians(a1), n)
    return list(zip(c[0] + r * np.cos(t), c[1] + r * np.sin(t)))

def center_through(p1, p2, r, side):
    p1 = np.array(p1, float); p2 = np.array(p2, float); m = (p1 + p2) / 2; d = p2 - p1; L = np.hypot(*d)
    n = np.array([-d[1], d[0]]) / L; h = math.sqrt(max(r * r - (L / 2) ** 2, 0)); return tuple(m + side * h * n)

def slit(p, c):
    """One curved slit of width g through the upper-left of a bowl, from the outer edge into the counter.
    It is a band of a single circle, like the gaps between the segments of the mark."""
    ro, ri, g = p['ro'], p['ri'], p['g']
    pol = lambda r, a: (c[0] + r * math.cos(math.radians(a)), c[1] + r * math.sin(math.radians(a)))
    cc = center_through(pol(ro, p['slit_out']), pol(ri, p['slit_in']), p['slit_r'], -1)
    band = disc(cc, p['slit_r'] + g / 2).difference(disc(cc, p['slit_r'] - g / 2))
    ring = disc(c, ro + 1).difference(disc(c, ri - 1))
    cut = band.intersection(ring)
    target = Point(pol((ro + ri) / 2, (p['slit_out'] + p['slit_in']) / 2))
    return min(getattr(cut, 'geoms', [cut]), key=lambda q: q.distance(target))

def bowl_letter(kind, p):
    """a: bowl + x-height stem on the right; b: ascender stem on the left. Both carry the same slit."""
    ro, ri = p['ro'], p['ri']; w = ro - ri; h = 2 * ro
    c = (ro, ro)
    ring = disc(c, ro).difference(disc(c, ri)).difference(slit(p, c))
    if kind == 'a':
        sx, top = 2 * ro - w / 2, h - w / 2
    else:
        sx, top = w / 2, h + p['asc'] - w / 2
    stem = stroke([(sx, w / 2), (sx, top)], w)
    return unary_union([ring, stem])

def z_letter(p):
    ro, ri = p['ro'], p['ri']; w = ro - ri; h = 2 * ro
    zw = 1.52 * ro
    return stroke([(w / 2, h - w / 2), (zw - w / 2, h - w / 2), (w / 2, w / 2), (zw - w / 2, w / 2)], w)

def i_letter(p):
    ro, ri = p['ro'], p['ri']; w = ro - ri; h = 2 * ro
    stem = stroke([(w / 2, w / 2), (w / 2, h - w / 2)], w)
    dot = disc((w / 2, h + p['dotgap'] + p['rdot']), p['rdot'])
    return stem, dot

def y_letter(p):
    ro, ri = p['ro'], p['ri']; w = ro - ri; h = 2 * ro
    rm = ro - w / 2
    left = [(w / 2, h - w / 2), (w / 2, ro)] + arcpts((ro, ro), rm, 180, 360)[1:]
    right_x = 2 * ro - w / 2
    rr = ro - w / 2                     # hook radius (centreline) = bowl centreline
    hook_c = (right_x - rr, -p['desc'] + w / 2 + rr)
    right = [(right_x, h - w / 2), (right_x, hook_c[1])] + arcpts(hook_c, rr, 0, -128)[1:]
    return unary_union([stroke(left, w), stroke(right, w)])

def r_letter(p):
    ro, ri = p['ro'], p['ri']; w = ro - ri; h = 2 * ro
    stem = stroke([(w / 2, w / 2), (w / 2, h - w / 2)], w)
    rm = ro - w / 2
    c = (w / 2 + rm, ro)
    arm = stroke(arcpts(c, rm, 180, 62), w)
    arm = arm.intersection(box(-1e3, ro, 1e3, 1e3))   # arm only above the centre line
    return unary_union([stem, arm])

def glyphs(p=P):
    i_stem, i_dot = i_letter(p)
    return dict(a=bowl_letter('a', p), b=bowl_letter('b', p), z=z_letter(p), i=i_stem, y=y_letter(p), r=r_letter(p)), i_dot

# side bearings in units of stroke w: (left, right). Round sides tighter than straight sides.
SB = dict(a=(0.16, 0.24), b=(0.24, 0.16), z=(0.14, 0.14), i=(0.24, 0.24), y=(0.10, 0.10), r=(0.24, 0.0))

def word(p=P, text='abziyar', track=0.0):
    G, dot = glyphs(p); w = p['ro'] - p['ri']
    x = 0.0; parts = []; dot_pos = None
    for ch in text:
        g = G[ch]; minx, _, maxx, _ = g.bounds
        x += SB[ch][0] * w
        dx = x - minx
        parts.append(affinity.translate(g, dx, 0))
        if ch == 'i': dot_pos = affinity.translate(dot, dx, 0)
        x += (maxx - minx) + SB[ch][1] * w + track * w
    return unary_union(parts), dot_pos
