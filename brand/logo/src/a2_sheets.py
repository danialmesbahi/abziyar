"""Presentation set for the A2 vector mark: variants, app icons and a real-pixel size test.
python a2_sheets.py <outdir>   (needs shapely + pillow; imports a2_mark.py from this folder)
"""
import os, sys, math
from PIL import Image, ImageDraw
from shapely.geometry import Polygon
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import a2_mark as m

MIST = (245, 247, 250); EDGE = (225, 230, 238)

def squircle(cx, cy, half, n=4.0, steps=720):
    """iOS-style continuous-corner tile (superellipse)."""
    pts = []
    for i in range(steps):
        t = 2 * math.pi * i / steps
        c, s = math.cos(t), math.sin(t)
        pts.append((cx + half * math.copysign(abs(c) ** (2 / n), c), cy + half * math.copysign(abs(s) ** (2 / n), s)))
    return pts

def icon(navy, eye, px, tile, fg, accent, outline=None, tail_accent=False, ss=8, mark_w=0.58):
    im = Image.new('RGB', (px * ss, px * ss), MIST if px >= 64 else MIST)
    d = ImageDraw.Draw(im)
    half = px * ss / 2
    sq = squircle(half, half, half * 0.98)
    d.polygon(sq, fill=tile)
    if outline: d.line(sq + [sq[0]], fill=outline, width=max(1, ss))
    # the mark's bounding box spans 536 of its 1000 units; scale so it fills mark_w of the tile
    size = px * mark_w * 1000 / 536
    box = ((px - size) / 2, (px - size) / 2, size)
    shapes = dict(navy)
    if tail_accent:
        tail = shapes.pop('tail')
        m.draw(shapes, eye, px, bg=tile, fg=fg, accent=fg if tail_accent else accent, box=box, im=im, ss=ss)
        m.draw({'tail': tail}, eye, px, bg=tile, fg=accent, accent=tile, box=box, im=im, ss=ss)
        # knock the eye out of the head so it reads as a hole in the tile colour
        m.draw({}, eye, px, bg=tile, fg=fg, accent=tile, box=box, im=im, ss=ss)
    else:
        m.draw(shapes, eye, px, bg=tile, fg=fg, accent=accent, box=box, im=im, ss=ss)
    return im.resize((px, px), Image.LANCZOS)

def mark(navy, eye, px, bg, fg, accent, ss=8, mark_w=0.8):
    size = px * mark_w * 1000 / 536
    box = ((px - size) / 2, (px - size) / 2, size)
    return m.draw(navy, eye, px, bg=bg, fg=fg, accent=accent, box=box, ss=ss).resize((px, px), Image.LANCZOS)

ICONS = {  # name: tile, mark, accent, outline, tail accent
    'icon-navy':      (m.NAVY, m.WHITE, m.AQUA, None, False),
    'icon-navy-tail': (m.NAVY, m.WHITE, m.AQUA, None, True),
    'icon-white':     (m.WHITE, m.NAVY, m.AQUA, EDGE, False),
    'icon-aqua':      (m.AQUA, m.NAVY, m.WHITE, None, False),
}

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    navy, eye, cons = m.centred(m.P)
    small, seye, _ = m.centred(m.P_SMALL)

    def save(name, im): im.save(os.path.join(out, name + '.png'))
    from shapely.ops import unary_union
    for name, (g, e) in {'mark': (navy, eye), 'mark-small-cut': (small, seye)}.items():
        with open(os.path.join(out, name + '.svg'), 'w') as f:
            f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">\n')
            f.write(f'<path fill="#0B1220" fill-rule="evenodd" d="{m.svg_path(unary_union(list(g.values())))}"/>\n')
            f.write(f'<path fill="#09B7DC" d="{m.svg_path(e)}"/>\n</svg>\n')
    save('mark', mark(navy, eye, 1024, m.WHITE, m.NAVY, m.AQUA, mark_w=0.62))
    save('mark-reversed', mark(navy, eye, 1024, m.NAVY, m.WHITE, m.AQUA, mark_w=0.62))
    save('mark-black', mark(navy, eye, 1024, m.WHITE, (0, 0, 0), m.WHITE, mark_w=0.62))
    save('mark-small-cut', mark(small, seye, 1024, m.WHITE, m.NAVY, m.AQUA, mark_w=0.62))

    # construction sheet: mark at 62% with every circle, clipped to the canvas
    px, ss = 1024, 4; size = px * 0.62 * 1000 / 536; x0 = (px - size) / 2
    im = m.draw(navy, eye, px, box=(x0, x0, size), ss=ss)
    d = ImageDraw.Draw(im); k = size / 1000 * ss
    for x, y, r in cons:
        d.ellipse([x0 * ss + (x - r) * k, x0 * ss + (y - r) * k, x0 * ss + (x + r) * k, x0 * ss + (y + r) * k], outline=m.AQUA, width=4)
    for t in (0.5,):
        d.line([(0, px * ss * t), (px * ss, px * ss * t)], fill=EDGE, width=2)
        d.line([(px * ss * t, 0), (px * ss * t, px * ss)], fill=EDGE, width=2)
    save('construction', im.resize((px, px), Image.LANCZOS))

    for name, (tile, fg, acc, edge, tail) in ICONS.items():
        save(name, icon(navy, eye, 1024, tile, fg, acc, outline=edge, tail_accent=tail))

    # size test: real pixels, laid out on mist; top row master geometry, bottom row small-size cut
    sizes = [180, 120, 64, 48, 32, 24, 16]
    W = sum(sizes) + 40 * (len(sizes) + 1); H = 2 * max(sizes) + 160
    sheet = Image.new('RGB', (W, H), MIST)
    for row, (g, e) in enumerate(((navy, eye), (small, seye))):
        x = 40; base = 40 + max(sizes) + row * (max(sizes) + 80)
        for s in sizes:
            sheet.paste(icon(g, e, s, m.NAVY, m.WHITE, m.AQUA), (x, base - s)); x += s + 40
    save('size-test', sheet)
    print('ok', sorted(os.listdir(out)))
