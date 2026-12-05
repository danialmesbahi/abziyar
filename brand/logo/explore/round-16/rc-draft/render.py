# Raster previews and SVG output for the Abziyar logotype (PIL only, no cairo needed).
from PIL import Image, ImageDraw

INK = '#0B1220'; AQ = '#09B7DC'; WHITE = '#FFFFFF'

def _polys(geom):
    return [g for g in getattr(geom, 'geoms', [geom]) if not g.is_empty]

def draw(img, geom, color, tf, bg):
    d = ImageDraw.Draw(img)
    for pg in _polys(geom):
        d.polygon([tf(x, y) for x, y in pg.exterior.coords], fill=color)
        for hole in pg.interiors:
            d.polygon([tf(x, y) for x, y in hole.coords], fill=bg)

def raster(layers, bounds, width, pad=0.12, bg=WHITE, ss=3):
    """layers: [(geom, colour)]; bounds: (minx, miny, maxx, maxy) in y-up units."""
    minx, miny, maxx, maxy = bounds
    bw, bh = maxx - minx, maxy - miny
    W = width * ss; s = W * (1 - 2 * pad) / bw
    H = int(bh * s + 2 * pad * W)
    ox = pad * W - minx * s; oy = H - (H - bh * s) / 2 + miny * s
    tf = lambda x, y: (ox + x * s, oy - y * s)
    img = Image.new('RGB', (W, H), bg)
    for g, c in layers: draw(img, g, c, tf, bg)
    return img.resize((width, H // ss), Image.LANCZOS)

def svg_path(geom, tf):
    out = []
    for pg in _polys(geom):
        for ring in [pg.exterior, *pg.interiors]:
            pts = [tf(x, y) for x, y in ring.coords]
            out.append('M' + ' L'.join(f'{x:.2f},{y:.2f}' for x, y in pts) + 'Z')
    return ' '.join(out)

def svg(layers, bounds, pad, title, bg=None):
    minx, miny, maxx, maxy = bounds
    tf = lambda x, y: (x - minx + pad, maxy - y + pad)
    W, H = maxx - minx + 2 * pad, maxy - miny + 2 * pad
    body = ''.join(f'<path d="{svg_path(g, tf)}" fill="{c}" fill-rule="evenodd"/>' for g, c in layers)
    rect = f'<rect width="{W:.2f}" height="{H:.2f}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.2f} {H:.2f}" width="{W:.0f}" height="{H:.0f}"><title>{title}</title>{rect}{body}</svg>'
