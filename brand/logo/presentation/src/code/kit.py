"""Drawing kit for the Abziyar logo presentation: one item model (cubic Bezier nodes in document coordinates, y down)
that is written both as an SVG preview and as data for the Illustrator build script."""
import os, sys, math, base64, re, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
FID = os.path.join(HERE, '..', 'fid'); sys.path.insert(0, FID)
import typeset as T
from svgelements import SVG, Shape, Path as SPath, Move, Line, CubicBezier, QuadraticBezier, Arc, Close

INK, AQ, WHITE, MIST, GREY, MUTED, LINE, AQT, RED = '#0B1220', '#09B7DC', '#FFFFFF', '#F5F7FA', '#8A94A6', '#5B6678', '#E3E8EF', '#027493', '#E5484D'
SW, SH = 1920, 1080
OFF = [0.0, 0.0]                                        # origin of the slide being drawn
def g(p): return (round(float(p[0]) + OFF[0], 2), round(float(p[1]) + OFF[1], 2))

# ---------- items
def P(sub, fill=None, stroke=None, sw=0, op=1.0, name='', eo=False, nz=False, dash=None, cap=False, lock=False):
    return dict(k='p', sub=sub, fill=fill, stroke=stroke, sw=sw, op=op, name=name, eo=eo, nz=nz, dash=dash, cap=cap, lock=lock)
def G(name, items): return dict(k='g', name=name, items=[i for i in items if i])
def CLIP(x, y, w, h, r, items, name='clip'):
    return dict(k='c', name=name, items=[i for i in items if i], clip=rr_sub(x, y, w, h, r))
def IMG(local, mac, x, y, w, h, name='image'):
    a, b = g((x, y)); return dict(k='i', local=local, mac=mac, x=a, y=b, w=w, h=h, name=name)

# ---------- geometry -> nodes [anchor, in, out] (document coordinates)
def rr_sub(x, y, w, h, r):
    if r <= 0:
        return [dict(closed=True, n=[[g(p)] * 3 for p in [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]])]
    k = 0.5522847498 * r
    n = [[(x + r, y), (x + r - k, y), (x + r, y)], [(x + w - r, y), (x + w - r, y), (x + w - r + k, y)],
         [(x + w, y + r), (x + w, y + r - k), (x + w, y + r)], [(x + w, y + h - r), (x + w, y + h - r), (x + w, y + h - r + k)],
         [(x + w - r, y + h), (x + w - r + k, y + h), (x + w - r, y + h)], [(x + r, y + h), (x + r, y + h), (x + r - k, y + h)],
         [(x, y + h - r), (x, y + h - r + k), (x, y + h - r)], [(x, y + r), (x, y + r), (x, y + r - k)]]
    return [dict(closed=True, n=[[g(q) for q in nd] for nd in n])]
def rect(x, y, w, h, r=0, **kw): return P(rr_sub(x, y, w, h, r), **kw)
def circ_sub(c, r):
    k = 0.5522847498 * r; cx, cy = c
    n = [[(cx + r, cy), (cx + r, cy - k), (cx + r, cy + k)], [(cx, cy + r), (cx + k, cy + r), (cx - k, cy + r)],
         [(cx - r, cy), (cx - r, cy + k), (cx - r, cy - k)], [(cx, cy - r), (cx - k, cy - r), (cx + k, cy - r)]]
    return [dict(closed=True, n=[[g(q) for q in nd] for nd in n])]
def circ(c, r, **kw): return P(circ_sub(c, r), **kw)
def seg(pts, **kw): return P([dict(closed=False, n=[[g(p)] * 3 for p in pts])], **kw)
def d_sub(d):
    """M/L/C/Z path data (outlined text) -> nodes"""
    subs = []; nodes = None
    for c, args in re.findall(r'([MLCZ])([^MLCZ]*)', d):
        Pq = [tuple(map(float, q.split(','))) for q in args.split()]
        if c == 'M': nodes = [[Pq[0], Pq[0], Pq[0]]]
        elif c == 'L': nodes.append([Pq[0], Pq[0], Pq[0]])
        elif c == 'C': nodes[-1][2] = Pq[0]; nodes.append([Pq[2], Pq[1], Pq[2]])
        else:
            if len(nodes) > 1 and math.dist(nodes[-1][0], nodes[0][0]) < 1e-3: nodes[0][1] = nodes[-1][1]; nodes.pop()
            subs.append(dict(closed=True, n=[[g(q) for q in nd] for nd in nodes]))
    return subs
def struct_sub(rings, tf):
    """exact arcs (centre, r, start, sweep) -> nodes, through tf (local slide coords)"""
    import arcfit
    return arcfit.struct_bez(rings, lambda p: g(tf(p)))
def poly_sub(geom, tf):
    out = []
    polys = geom.geoms if geom.geom_type == 'MultiPolygon' else [geom]
    for pg in polys:
        for ring in [pg.exterior] + list(pg.interiors):
            pts = list(ring.coords)[:-1]
            out.append(dict(closed=True, n=[[g(tf(p))] * 3 for p in pts]))
    return out

# ---------- text
def text(t, x, y, size, face='fa', weight=400, fill=INK, align=None, track=0, op=1.0):
    d, w = T.line(t, x, y, size, face, weight, align, track)
    return P(d_sub(d), fill=fill, nz=True, op=op, name=('Text: ' + t)[:60])
def twidth(t, size, face='fa', weight=400, track=0): return T.width(t, size, face, weight, track)
def para(t, x, y, size, lh, maxw, face='fa', weight=400, fill=INK, align=None, op=1.0):
    """wrapped lines; returns (items, y of the last baseline)"""
    out = []; lines = T.wrap(t, maxw, size, face, weight)
    for i, ln in enumerate(lines): out.append(text(ln, x, y + i * lh, size, face, weight, fill, align, op=op))
    return out, y + (len(lines) - 1) * lh

# ---------- vector art from SVG files (production masters of earlier versions)
def svg_shapes(file):
    s = SVG.parse(file); out = []
    for e in s.elements():
        if not isinstance(e, Shape): continue
        p = SPath(e); subs = []; nodes = None; start = None
        for sgm in p:
            if isinstance(sgm, Move):
                if nodes: subs.append([nodes, False])
                nodes = [[(sgm.end.x, sgm.end.y)] * 3]; start = (sgm.end.x, sgm.end.y)
            elif isinstance(sgm, Close):
                if nodes and len(nodes) > 1 and math.dist(nodes[-1][0], nodes[0][0]) < 1e-3: nodes[0][1] = nodes[-1][1]; nodes.pop()
                subs.append([nodes, True]); nodes = None
            else:
                curves = sgm.as_cubic_curves() if isinstance(sgm, Arc) else [sgm]
                for cv in curves:
                    if isinstance(cv, Line): nodes.append([(cv.end.x, cv.end.y)] * 3)
                    elif isinstance(cv, QuadraticBezier):
                        p0, q, p3 = cv.start, cv.control, cv.end
                        c1 = (p0.x + 2 / 3 * (q.x - p0.x), p0.y + 2 / 3 * (q.y - p0.y)); c2 = (p3.x + 2 / 3 * (q.x - p3.x), p3.y + 2 / 3 * (q.y - p3.y))
                        nodes[-1][2] = c1; nodes.append([(p3.x, p3.y), c2, (p3.x, p3.y)])
                    else:
                        nodes[-1][2] = (cv.control1.x, cv.control1.y); nodes.append([(cv.end.x, cv.end.y), (cv.control2.x, cv.control2.y), (cv.end.x, cv.end.y)])
        if nodes: subs.append([nodes, False])
        fill = e.fill.hexrgb.upper() if e.fill is not None and e.fill.value is not None else None
        bb = e.bbox(); out.append(dict(subs=subs, fill=fill, bbox=bb))
    return out
def bbox_of(shapes):
    xs = [b for s in shapes for b in (s['bbox'][0], s['bbox'][2])]; ys = [b for s in shapes for b in (s['bbox'][1], s['bbox'][3])]
    return min(xs), min(ys), max(xs), max(ys)
def svg_art(shapes, tf, recolor=None, name='art'):
    items = []
    for i, s in enumerate(shapes):
        f = s['fill']; f = (recolor or {}).get(f, f)
        if f is None: continue
        sub = [dict(closed=cl, n=[[g(tf(q)) for q in nd] for nd in nodes]) for nodes, cl in s['subs']]
        items.append(P(sub, fill=f, name=f'{name} {i}'))
    return G(name, items)
def fit_tf(bb, x, y, w, h, align='center'):
    """transform that fits bbox bb into the box (x, y, w, h), keeping proportions, centred"""
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]; s = min(w / bw, h / bh)
    ox = x + (w - bw * s) / 2; oy = y + (h - bh * s) / 2
    return (lambda p: (ox + (p[0] - bb[0]) * s, oy + (p[1] - bb[1]) * s)), s

# ---------- output: SVG preview
def nodes_d(sub):
    out = []
    for sp in sub:
        n = sp['n']; d = [f'M{n[0][0][0]:.3f},{n[0][0][1]:.3f}']
        for i in range(1, len(n)): d.append(f'C{n[i - 1][2][0]:.3f},{n[i - 1][2][1]:.3f} {n[i][1][0]:.3f},{n[i][1][1]:.3f} {n[i][0][0]:.3f},{n[i][0][1]:.3f}')
        if sp['closed']: d.append(f'C{n[-1][2][0]:.3f},{n[-1][2][1]:.3f} {n[0][1][0]:.3f},{n[0][1][1]:.3f} {n[0][0][0]:.3f},{n[0][0][1]:.3f}Z')
        out.append(' '.join(d))
    return ' '.join(out)
_cid = [0]; _img = {}
def svg_item(it):
    if it['k'] == 'p':
        a = [f'd="{nodes_d(it["sub"])}"', f'fill="{it["fill"] or "none"}"']
        if it['eo']: a.append('fill-rule="evenodd"')
        if it['stroke']: a += [f'stroke="{it["stroke"]}"', f'stroke-width="{it["sw"]}"'] + (['stroke-linecap="round"', 'stroke-linejoin="round"'] if it['cap'] else [])
        if it['dash']: a.append(f'stroke-dasharray="{it["dash"][0]} {it["dash"][1]}"')
        if it['op'] < 1: a.append(f'opacity="{it["op"]}"')
        return '<path ' + ' '.join(a) + '/>'
    if it['k'] == 'g': return '<g>' + ''.join(svg_item(i) for i in it['items']) + '</g>'
    if it['k'] == 'c':
        _cid[0] += 1; cid = f'c{_cid[0]}'
        return f'<clipPath id="{cid}"><path d="{nodes_d(it["clip"])}"/></clipPath><g clip-path="url(#{cid})">' + ''.join(svg_item(i) for i in it['items']) + '</g>'
    if it['k'] == 'i':
        if it['local'] not in _img:
            ext = 'jpeg' if it['local'].endswith('.jpg') else 'png'
            _img[it['local']] = f'data:image/{ext};base64,' + base64.b64encode(open(it['local'], 'rb').read()).decode()
        return f'<image href="{_img[it["local"]]}" x="{it["x"]}" y="{it["y"]}" width="{it["w"]}" height="{it["h"]}" preserveAspectRatio="none"/>'
def svg_doc(items, box):
    x, y, w, h = box
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{x} {y} {w} {h}" width="{w}" height="{h}">'
            + ''.join(svg_item(i) for i in items) + '</svg>')

# ---------- output: data for the Illustrator script
def hexrgb(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def pack(sub):
    """shorter data: a corner node whose handles sit on the anchor is written as [anchor] only"""
    out = []
    for sp in sub:
        n = []
        for nd in sp['n']:
            a, i_, o_ = [[round(float(v), 2) for v in q] for q in nd]
            n.append([a] if a == i_ == o_ else [a, i_, o_])
        out.append(dict(closed=sp['closed'], n=n))
    return out
def jsx_item(it, colors):
    def ck(h):
        if h is None: return None
        k = h.upper(); colors.setdefault(k, hexrgb(k)); return k
    if it['k'] == 'p':
        return dict(k='p', name=it['name'], sub=pack(it['sub']), fill=ck(it['fill']), stroke=ck(it['stroke']), sw=it['sw'], op=it['op'],
                    eo=it['eo'], nz=it['nz'], dash=it['dash'], cap=it['cap'], lock=it['lock'])
    if it['k'] in ('g', 'c'):
        d = dict(k=it['k'], name=it['name'], items=[jsx_item(i, colors) for i in it['items']])
        if it['k'] == 'c': d['clip'] = pack(it['clip'])
        return d
    return dict(k='i', mac=it['mac'], x=it['x'], y=it['y'], w=it['w'], h=it['h'], name=it['name'])
