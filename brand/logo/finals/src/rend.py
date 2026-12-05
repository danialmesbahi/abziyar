"""raster previews for the Y marks (PIL), overlays on the sketches"""
import numpy as np
from PIL import Image, ImageDraw
INK = (11, 18, 32); AQ = (9, 183, 220); WH = (255, 255, 255)
def _polys(G):
    return list(G.geoms) if hasattr(G, 'geoms') else [G]
def draw(S, size=1024, vb=(0, 0, 1024, 1024), bg=WH, fills=None, ss=3, base=None):
    W = size * ss; sc = W / vb[2]
    im = Image.new('RGB', (W, W), bg) if base is None else base.resize((W, W), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    tf = lambda p: ((p[0] - vb[0]) * sc, (p[1] - vb[1]) * sc)
    for k, G in S.items():
        if k.startswith('_') or G is None or G.is_empty: continue
        col = (fills or {}).get(k, (fills or {}).get('*', INK))
        for p in _polys(G):
            if p.geom_type != 'Polygon': continue
            d.polygon([tf(q) for q in p.exterior.coords], fill=col)
            for h in p.interiors: d.polygon([tf(q) for q in h.coords], fill=bg if base is None else (255, 255, 255))
    return im.resize((size, size), Image.LANCZOS)
def overlay(S, sketch, fills=None, alpha=0.45):
    a = Image.open(sketch).convert('RGB')
    b = draw(S, 1024, fills=fills or {'*': (220, 40, 60)})
    m = draw(S, 1024, fills={'*': (0, 0, 0)}).convert('L').point(lambda v: 255 if v < 128 else 0)
    out = a.copy(); red = Image.new('RGB', a.size, (220, 40, 60))
    return Image.composite(Image.blend(a, red, alpha), a, m)
def row(ims, h=512, gap=16):
    ims = [i.resize((h, h), Image.LANCZOS) for i in ims]
    out = Image.new('RGB', (len(ims) * h + (len(ims) - 1) * gap, h), (240, 242, 245))
    for k, i in enumerate(ims): out.paste(i, (k * (h + gap), 0))
    return out
