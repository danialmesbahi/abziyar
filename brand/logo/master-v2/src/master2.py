# Abziyar shrimp mark v2: master sheet (layered SVG + layered PDF) and production artwork, from clean.py
import math, json, os, numpy as np, cairosvg
from shapely.ops import unary_union
from shapely.geometry import Point
import clean, arcfit, writers
from clean import R, PHI, g

INK, AQ, WHITE, MIST, GREY, RED, AQT = '#0B1220', '#09B7DC', '#FFFFFF', '#F5F7FA', '#8A94A6', '#E5484D', '#027493'
OUT = os.environ.get('ABZ_OUT', '/mnt/project-files/abziyar/brand/logo/master-v2/')
os.makedirs(OUT + 'production', exist_ok=True)

S, C = clean.build(); CIRC = list(clean.CIRC); ANT = S['_ant']
ORDER = [('antenna-2', 'Antenna 2', 'antenna2'), ('antenna-1', 'Antenna 1', 'antenna1'), ('head', 'Head', 'head')] + \
        [(f'plate-{i}', f'Body plate {i}', f'plate{i}') for i in range(1, 6)] + [('tail', 'Tail fan', 'tail')] + \
        [(f'leg-{i}', f'Leg {i}', f'leg{i}') for i in range(1, 4)]
def structs(S, CIRC):
    return {k: (S['_struct'][k] if k in S['_struct'] else arcfit.geom_struct(S[k], CIRC)) for k in S if not k.startswith('_')}
ST = structs(S, CIRC); D = {k: arcfit.struct_d(v) for k, v in ST.items()}
KEYS = [k for _, _, k in ORDER]
U = unary_union([S[k] for k in KEYS]); bx = U.bounds; X = R(-1)

# ---------- sheet geometry (mark units, y down)
OX, OY, W, H = -150.0, -210.0, 1600.0, 1100.0
writers.setup(OX, OY, W, H)
def circ_st(c, r): return [[(np.array(c, float), r, 0.0, 2 * math.pi)]]
def path(d, fill=None, stroke=None, sw=1, dash=None, op=1.0, name=None, st=None, poly=None):
    return dict(kind='path', d=d, fill=fill, stroke=stroke, sw=sw, dash=dash, op=op, name=name, st=st, poly=poly)
def circle(c, r, **kw): st = circ_st(c, r); return path(arcfit.struct_d(st), st=st, **kw)
def line(a, b, **kw): return path(f'M{a[0]:.3f},{a[1]:.3f} L{b[0]:.3f},{b[1]:.3f}', poly=([a, b], False), **kw)
def rect(x, y, w, h, **kw):
    pts = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    return path(f'M{x:.3f},{y:.3f} L{x + w:.3f},{y:.3f} L{x + w:.3f},{y + h:.3f} L{x:.3f},{y + h:.3f}Z', poly=(pts, True), **kw)
def text(x, y, t, size=11, fill=GREY, anchor='start', weight='normal'):
    return dict(kind='text', x=x, y=y, txt=t, size=size, fill=fill, anchor=anchor, weight=weight)
def layer(id, label, items=None, subs=None, locked=False, visible=True):
    return dict(id=id, label=label, items=items or [], subs=subs or [], locked=locked, visible=visible)
fmt = lambda n: ('R(0)' if n == 0 else f'R({n:+d})').replace('-', '−')

# ---------- layers
bg = layer('background', '00 Background', [rect(OX, OY, W, H, fill=WHITE, name='background')], locked=True)
subs = [layer(i, lab, [path(D[k], fill=INK, name=i, st=ST[k])]) for i, lab, k in ORDER]
subs.append(layer('eye', 'Eye (aqua)', [path(D['eye'], fill=AQ, name='eye', st=ST['eye'])]))
mark_l = layer('mark', '01 MARK (artwork)', subs=subs)

# construction circles, numbered in the legend
GROUPS = [('head top', 'head top', 4), ('head base', 'head base', 3), ('nose', 'nose', -6), ('eye', 'eye', -7), ('neck', 'neck', 0),
          ('body', 'body', 1), ('bite', 'bite', -1), ('plate joint', 'plate joints (4)', 1), ('tail leaf', 'tail leaves', None),
          ('leg', 'legs (centre lines)', -3), ('antenna arc A', 'antenna wave, arc A', 1), ('antenna arc B', 'antenna wave, arc B', 3)]
cons = []; centres = []
for gi, (key, nm, n) in enumerate(GROUPS, 1):
    for c in [c for c in CIRC if c['name'] == key and c['show']]:
        cons.append(circle(c['c'], c['r'], stroke=AQ, sw=0.8, op=0.75, name=f'{gi:02d} {key}'))
        cons.append(circle(c['c'], 2.2, fill=AQ, name=f'{gi:02d} {key} centre'))
        centres.append((gi, c['c']))
cons_l = layer('construction', '02 Construction circles (golden radii)', cons, locked=True)

gaps = []
for c in CIRC:
    if c['group'] == 'offset' and c['name'] in ('neck + g', 'eye socket', 'joint +g/2', 'joint -g/2', 'head base + g', 'leg out', 'leg in'):
        gaps.append(circle(c['c'], c['r'], stroke=INK, sw=0.6, dash=(4, 4), op=0.45, name=c['name']))
gaps_l = layer('gaps', '03 Gap offsets (g = R(−8))', gaps, locked=True)

# key points: antenna centre line (dashed), wave inflection, roots, plate cut rays
kp = []
def arcs_d(arcs):
    st = [[(A['c'], A['r'], math.radians(A['a0']), math.radians(A['dt'])) for A in arcs]]
    return st
for arcs, nm in ((ANT['arcs'], 'antenna centre line'),):
    st = arcs_d(arcs); kp.append(path(arcfit.struct_d(st).replace('Z', ''), stroke=INK, sw=0.8, dash=(6, 3), op=0.7, name=nm, st=None,
                                      poly=None))
    kp[-1]['open_st'] = st
J = ANT['arcs'][1]['c'] + ANT['arcs'][1]['r'] * np.array([math.cos(math.radians(ANT['arcs'][1]['a0'])), math.sin(math.radians(ANT['arcs'][1]['a0']))])
kp += [circle(J, 3.6, fill=INK, name='wave inflection'), circle(ANT['root'], 3.6, fill=INK, name='antenna root'), circle(C['root'], 3.6, fill=INK, name='tail root')]
Cb = np.array(clean.P['Cb']); ws = [PHI ** (-i / 2) for i in range(5)]; a = clean.P['a_start']; sweep = clean.P['a_start'] - clean.P['a_end']
cuts = [a]
for w in ws: a -= sweep * w / sum(ws); cuts.append(a)
for a in cuts: kp.append(line(Cb, Cb + 200 * clean.u(a), stroke=GREY, sw=0.6, dash=(2, 3), op=0.8, name='plate ray'))
kp.append(circle(Cb, 3.6, fill=GREY, name='bite centre'))
pts_l = layer('keypoints', '04 Key points and centre lines', kp, locked=True)

cs = [rect(bx[0] - X, bx[1] - X, bx[2] - bx[0] + 2 * X, bx[3] - bx[1] + 2 * X, stroke=RED, sw=0.8, dash=(6, 4), name='clear space'),
      rect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1], stroke=RED, sw=0.5, op=0.6, name='mark bounds'),
      text(bx[0] - X, bx[1] - X - 6, 'clear space X = R(−1) (bite radius) on every side', 9, RED)]
cs_l = layer('clear-space', '05 Clear space', cs, locked=True, visible=False)

# annotations
labs = []
seen = {}
for gi, c in centres:
    if OX + 10 < c[0] < OX + 1020 and OY + 10 < c[1] < OY + H - 10:
        k = (round(c[0] / 8), round(c[1] / 8))
        if k in seen: continue
        seen[k] = 1; inside = U.buffer(1).contains(Point(c[0] + 4, c[1] - 4)) or S['eye'].contains(Point(c[0] + 4, c[1] - 4))
        labs.append(text(c[0] + 5, c[1] - 5, str(gi), 8.5, WHITE if inside else AQT, weight='bold'))
labs += [text(J[0] - 6, J[1] + 30, 'wave turns here', 8, INK, 'end'), text(ANT['root'][0] + 34, ANT['root'][1] + 26, 'antenna root', 8, INK),
         text(C['root'][0] - 14, C['root'][1] + 40, 'tail root', 8, INK, 'end')]
lx = OX + 1080; ly = OY + 70
leg = [text(lx, ly, 'ABZIYAR · SHRIMP MARK · MASTER', 15, INK, weight='bold'),
       text(lx, ly + 20, 'Every edge is a true circle arc. Every gap is g.', 9.5, GREY),
       text(lx, ly + 36, 'R(n) = 96 · φ^(n/2)   ·   φ = 1.6180   ·   2 steps = ×φ', 10, INK, weight='bold'),
       text(lx, ly + 68, 'CONSTRUCTION CIRCLES', 9, INK, weight='bold')]
yy = ly + 86
for gi, (key, nm, n) in enumerate(GROUPS, 1):
    rr = 'R(−2), R(−1), R(+1)' if n is None else fmt(n)
    leg += [text(lx, yy, str(gi), 9.5, AQT, weight='bold'), text(lx + 22, yy, nm, 9.5, INK), text(lx + 170, yy, rr, 9.5, GREY)]; yy += 16
yy += 14; leg.append(text(lx, yy, 'GOLDEN RULES', 9, INK, weight='bold')); yy += 18
rules = ['Gap between parts: g = R(−8) = 14.006',
         'Body: 5 plates, each φ^−½ (×0.786) of the one before',
         'Antenna: S-wave of two arcs. Arc A: radius R(1), length R(5).',
         '  Arc B turns back: radius R(3) = φ·R(1), length R(1) = A/φ².',
         'Antenna width R(−7), tapering w·cos(πs/2L) to a point',
         'Antenna 2: same centre, offset w/2 + g + w₂/2, width R(−10)',
         'Antenna root clears the nose by 2g',
         'Eye R(−7): one gap from the nose curve, centre g/2 outside the head line',
         'Legs: width R(−9), arc R(−3), spaced by R(−6) = φ·g, centre leg under the eye',
         'Tail: 3 lens leaves from the tail root. Middle R(0) long, sides R(−1)',
         'Clear space X = R(−1) on every side',
         'Colour: ink #0B1220 · aqua #09B7DC (eye only)',
         'Below 32 px use the small version (one heavier antenna, bigger eye)']
for t_ in rules: leg.append(text(lx, yy, t_, 9, GREY)); yy += 15
yy += 14; leg.append(text(lx, yy, 'LADDER VALUES USED', 9, INK, weight='bold')); yy += 18
for n in (5, 4, 3, 1, 0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10):
    leg += [text(lx, yy, fmt(n), 9.5, INK, weight='bold'), text(lx + 50, yy, f'{R(n):.3f}', 9.5, GREY)]
    if n in (5,): leg.append(text(lx + 110, yy, 'antenna arc A length', 8.5, GREY))
    yy += 14
labs_l = layer('annotations', '06 Annotations', labs + leg, locked=True)
LAYERS = [bg, mark_l, cons_l, gaps_l, pts_l, cs_l, labs_l]

def write_master():
    doc = writers.svg_doc(LAYERS).replace('Abziyar mark master (construction, layered)', 'Abziyar shrimp mark master v2 (construction, layered)')
    open(OUT + 'abziyar-shrimp-mark-master.svg', 'w').write(doc)
    cairosvg.svg2png(bytestring=doc.encode(), write_to=OUT + 'abziyar-shrimp-mark-master-preview.png', output_width=int(W * 2))
    writers.write_pdf(LAYERS, OUT + 'abziyar-shrimp-mark-master.pdf', 'Abziyar shrimp mark master v2')

# ---------- production artwork
def body(Dd, keys, ink, eye):
    s = ''.join(f'<path d="{Dd[k]}" fill="{ink}"/>' for k in keys)
    return s + (f'<path d="{Dd["eye"]}" fill="{eye}"/>' if eye else '')
def svgdoc(inner, vb, bg=None, title='Abziyar mark'):
    r = f'<rect x="{vb[0]:.3f}" y="{vb[1]:.3f}" width="{vb[2]:.3f}" height="{vb[3]:.3f}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.3f} {vb[1]:.3f} {vb[2]:.3f} {vb[3]:.3f}" width="{vb[2]:.0f}" height="{vb[3]:.0f}"><title>{title}</title>{r}{inner}</svg>'
def save(name, doc, png_w=None):
    open(OUT + 'production/' + name + '.svg', 'w').write(doc)
    if png_w: cairosvg.svg2png(bytestring=doc.encode(), write_to=OUT + 'production/' + name + '.png', output_width=png_w)
VB = (bx[0] - X, bx[1] - X, bx[2] - bx[0] + 2 * X, bx[3] - bx[1] + 2 * X)
S2, C2 = clean.build(small=True); CIRC2 = list(clean.CIRC); ST2 = structs(S2, CIRC2); D2 = {k: arcfit.struct_d(v) for k, v in ST2.items()}
KEYS2 = [k for k in KEYS if k in S2]; U2 = unary_union([S2[k] for k in KEYS2]); b2 = U2.bounds; p2 = X * 0.6
VB2 = (b2[0] - p2, b2[1] - p2, b2[2] - b2[0] + 2 * p2, b2[3] - b2[1] + 2 * p2)
T = 1024; mh = max(bx[2] - bx[0], bx[3] - bx[1]); SC = 0.66 * T / mh
cx = (U.centroid.x + (bx[0] + bx[2]) / 2) / 2; cy = (U.centroid.y + (bx[1] + bx[3]) / 2) / 2      # optical centre: half area centroid, half box
TX = T / 2 - SC * cx; TY = T / 2 - SC * cy
def write_production():
    save('abziyar-mark', svgdoc(body(D, KEYS, INK, AQ), VB, title='Abziyar mark, primary'), 1200)
    save('abziyar-mark-reversed', svgdoc(body(D, KEYS, WHITE, AQ), VB, bg=INK, title='Abziyar mark, reversed'), 1200)
    save('abziyar-mark-mono-ink', svgdoc(body(D, KEYS, INK, INK), VB, title='Abziyar mark, one colour'), 1200)
    save('abziyar-mark-mono-white', svgdoc(body(D, KEYS, WHITE, None), VB, bg=INK, title='Abziyar mark, one colour white'), 1200)
    save('abziyar-mark-small', svgdoc(body(D2, KEYS2, INK, AQ), VB2, title='Abziyar mark, small sizes (32 px and below)'), 600)
    gtag = f'<g transform="translate({TX:.3f},{TY:.3f}) scale({SC:.5f})">{body(D, KEYS, WHITE, AQ)}</g>'
    icon = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T} {T}" width="{T}" height="{T}"><title>Abziyar app icon</title><rect width="{T}" height="{T}" fill="{INK}"/>{gtag}</svg>'
    open(OUT + 'production/abziyar-app-icon-1024.svg', 'w').write(icon)
    for z in (1024, 512, 180): cairosvg.svg2png(bytestring=icon.encode(), write_to=OUT + f'production/abziyar-app-icon-{z}.png', output_width=z)
    # construction preview (clean, for presentations)
    open(OUT + 'production/abziyar-mark-construction.svg', 'w').write(writers.svg_doc([l for l in LAYERS if l['id'] != 'clear-space']))
    cairosvg.svg2png(bytestring=writers.svg_doc([l for l in LAYERS if l['id'] != 'clear-space']).encode(), write_to=OUT + 'production/abziyar-mark-construction.png', output_width=2400)

if __name__ == '__main__':
    write_master(); write_production(); print('ok', OUT, [round(v, 1) for v in bx], 'icon scale', round(SC, 4))
