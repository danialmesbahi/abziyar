"""Abziyar mark A2 (round 06 pick) rebuilt as exact geometry.

Every curve is an arc of a circle whose radius sits on one golden ladder
R(n) = U * PHI**n (the antenna's inner edge is R(3) + R(0)), and every
white gap has the same width G = R(-4).

    body    crescent: disc R(1) minus hollow R(0), split into two segments by a gap circle R(1)
    head    lens through the snout and the back point: belly R(2), back R(3)
    eye     disc R(-3)
    tail    leaf of R(0) and R(1) arcs, mirrored about the tail axis
    antenna lune between R(3) and R(3)+R(0) through both tips

Run with a Python that has shapely + pillow:  python a2_mark.py <outdir>
"""
import math, sys, os
from shapely.geometry import Point
from shapely.ops import unary_union
from shapely import affinity
from PIL import Image, ImageDraw

PHI = (1 + 5 ** 0.5) / 2
U = 100.0                                   # ladder base (1000-unit canvas)
def R(n): return U * PHI ** n               # R(-4)=14.6 R(-3)=23.6 R(-2)=38.2 R(-1)=61.8 R(0)=100 R(1)=161.8 R(2)=261.8 R(3)=423.6
G = R(-4)                                   # every gap

NAVY, AQUA, WHITE = (11, 18, 32), (9, 183, 220), (255, 255, 255)
CONSTRUCTION = []                           # (cx, cy, r) of every circle used, for the construction sheet

def disc(c, r):
    CONSTRUCTION.append((c[0], c[1], r))
    return Point(*c).buffer(r, quad_segs=512)

def centre_through(p1, p2, r, side):
    """Centre of the circle of radius r through p1 and p2, on the given side (+1/-1) of p1->p2."""
    mx, my = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    h = math.hypot(dx, dy) / 2
    d = math.sqrt(r * r - h * h)
    nx, ny = -dy / (2 * h), dx / (2 * h)
    return mx + side * d * nx, my + side * d * ny

def lens(p1, p2, r_a, r_b):
    """Leaf between p1 and p2: intersection of two circles through both points, one on each side."""
    return disc(centre_through(p1, p2, r_a, +1), r_a).intersection(disc(centre_through(p1, p2, r_b, -1), r_b))

def largest(g):
    """Drop slivers left over by boolean cuts."""
    parts = [x for x in getattr(g, 'geoms', [g]) if x.area > 0]
    return max(parts, key=lambda x: x.area)

def build(p):
    g = p.get('gap_w', G)                   # small-size cut widens the gaps
    ant_out = p.get('ant_outer', R(3))      # and thickens the antenna upward
    # body: one crescent, cut in two by the gap circle
    body = disc(p['body'], R(1)).difference(disc(p['hollow'], R(0)))
    gap = disc(p['gap'], R(1))
    seg1 = largest(body.difference(gap.buffer(g / 2)))
    seg2 = largest(body.intersection(gap.buffer(-g / 2)))
    # head: lens from snout to back point (round belly, flatter back), behind the upper segment
    head = largest(lens(p['snout'], p['head_back'], R(2), R(3)).difference(seg1.buffer(g)))
    eye = disc(p['eye'], R(-3))
    # tail: one leaf mirrored about the tail axis, behind the lower segment
    T0 = p['tail_root']
    leaf = lens(T0, p['tail_tip'], R(0), R(1))
    ax = math.degrees(math.atan2(p['tail_axis'][1], p['tail_axis'][0]))
    mirrored = affinity.rotate(affinity.scale(affinity.rotate(leaf, -ax, origin=T0), 1, -1, origin=T0), ax, origin=T0)
    tail = unary_union([leaf, mirrored]).difference(unary_union([seg2, seg1]).buffer(g))
    # antenna: lune through both tips, kept clear of head and body
    A1, A2 = p['ant_left'], p['ant_right']
    antenna = disc(centre_through(A1, A2, ant_out, +1), ant_out).difference(disc(centre_through(A1, A2, R(3) + R(0), +1), R(3) + R(0)))
    antenna = largest(antenna.difference(unary_union([head, seg1]).buffer(g)))
    navy = dict(antenna=antenna, head=head.difference(eye), seg1=seg1, seg2=seg2, tail=tail)
    return navy, eye

P = dict(
    body=(430, 560), hollow=(555, 585), gap=(430, 725),
    snout=(772, 404), head_back=(400, 385),
    eye=(684, 404),
    tail_root=(548, 694), tail_tip=(694, 610), tail_axis=(1.0, 0.07),
    ant_left=(281, 455), ant_right=(805, 318),
)
# small-size cut (favicon, 16-32 px): gaps R(-3), antenna outer edge R(3) - R(-2)
P_SMALL = dict(P, gap_w=R(-3), ant_outer=R(3) - R(-2))

def polys(g):
    return [x for x in getattr(g, 'geoms', [g]) if x.geom_type == 'Polygon']

def svg_path(g):
    out = []
    for pg in polys(g):
        for ring in [pg.exterior, *pg.interiors]:
            out.append('M' + ' L'.join(f'{x:.2f},{y:.2f}' for x, y in ring.coords) + 'Z')
    return ' '.join(out)

def centred(p):
    """Build and move the mark so its bounding box is centred on the 1000 canvas."""
    CONSTRUCTION.clear()
    navy, eye = build(p)
    b = unary_union(list(navy.values()) + [eye]).bounds
    sx, sy = 500 - (b[0] + b[2]) / 2, 500 - (b[1] + b[3]) / 2
    navy = {k: affinity.translate(g, sx, sy) for k, g in navy.items()}
    cons = [(x + sx, y + sy, r) for x, y, r in CONSTRUCTION]
    return navy, affinity.translate(eye, sx, sy), cons

def draw(navy, eye, px, bg=WHITE, fg=NAVY, accent=AQUA, box=None, im=None, ss=4):
    """Rasterise at ss x supersampling; box = (x, y, size) in px where the 1000-unit canvas lands."""
    if im is None: im = Image.new('RGB', (px * ss, px * ss), bg)
    x0, y0, size = box or (0, 0, px)
    k = size / 1000 * ss
    d = ImageDraw.Draw(im)
    def fill(g, col):
        for pg in polys(g):
            d.polygon([(x0 * ss + x * k, y0 * ss + y * k) for x, y in pg.exterior.coords], fill=col)
            for h in pg.interiors:
                d.polygon([(x0 * ss + x * k, y0 * ss + y * k) for x, y in h.coords], fill=bg)
    for g in navy.values(): fill(g, fg)
    fill(eye, accent)
    return im

def finish(im, px): return im.resize((px, px), Image.LANCZOS)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    navy, eye, cons = centred(P)
    names = list(navy)
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            dist = navy[names[i]].distance(navy[names[j]])
            if dist < 3 * G: print(f'gap {names[i]}-{names[j]} = {dist:.1f} (G={G:.1f})')
    print('bounds', [round(v) for v in unary_union(list(navy.values())).bounds])
    finish(draw(navy, eye, 1024), 1024).save(os.path.join(out, 'master.png'))
    im = draw(navy, eye, 1024); d = ImageDraw.Draw(im); k = 1.024 * 4
    for x, y, r in cons:
        d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], outline=AQUA, width=5)
    finish(im, 1024).save(os.path.join(out, 'construction.png'))
    with open(os.path.join(out, 'master.svg'), 'w') as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">\n')
        f.write(f'<path fill="#0B1220" fill-rule="evenodd" d="{svg_path(unary_union(list(navy.values())))}"/>\n')
        f.write(f'<path fill="#09B7DC" d="{svg_path(eye)}"/>\n</svg>\n')
