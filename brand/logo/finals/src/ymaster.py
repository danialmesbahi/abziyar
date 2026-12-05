"""Abziyar final marks Y3 'Line' and Y7 'Icon': layered master sheet (SVG + PDF), production artwork (SVG/PNG)
and the Illustrator build script (.jsx -> native layered .ai). Usage: python3 ymaster.py y3|y7"""
import sys, math, os, json, numpy as np, cairosvg
from shapely.ops import unary_union
from shapely.geometry import Point
import ygeom as Y, arcfit, writers
from ygeom import R, g, PHI

INK, AQ, WHITE, MIST, GREY, RED, AQT = '#0B1220', '#09B7DC', '#FFFFFF', '#F5F7FA', '#8A94A6', '#E5484D', '#027493'
NAME = sys.argv[1] if len(sys.argv) > 1 else 'y3'
if NAME == 'y3': import y3 as mod
else: import y7 as mod
P = mod.P
OUT = f'/mnt/project-files/abziyar/brand/logo/finals/{NAME}/'
MAC = f'/Users/danial/Documents/Project/Shrimp/brand/logo/finals/{NAME}/'
TITLE = {'y3': 'Y3 «LINE»', 'y7': 'Y7 «ICON»'}[NAME]
FILE = {'y3': 'abziyar-y3-line', 'y7': 'abziyar-y7-icon'}[NAME]
os.makedirs(OUT + 'production', exist_ok=True); os.makedirs(OUT + 'src', exist_ok=True)

S, C = mod.build(); CIRC = list(Y.CIRC)
ORDER = [('antenna-2', 'Antenna 2', 'antenna2'), ('head', 'Head + antenna 1', 'head')] + \
        [(f'plate-{i}', f'Body plate {i}', f'plate{i}') for i in range(1, 6)] + [('tail', 'Tail fan', 'tail')] + \
        [(f'leg-{i}', f'Leg {i}', f'leg{i}') for i in range(1, 4)]
KEYS = [k for _, _, k in ORDER]
ST = {k: arcfit.geom_struct(S[k], CIRC) for k in KEYS + ['eye']}
D = {k: arcfit.struct_d(v) for k, v in ST.items()}
# verify: every exact path redraws its geometry
for k in ST:
    err = arcfit.d_to_poly(D[k]).symmetric_difference(S[k]).area
    assert err < 12, (k, err)
UN = unary_union([S[k] for k in KEYS]); bx = UN.bounds; X = R(0)          # clear space X = R(0)

# ---------- sheet (mark units, y down)
OX, OY = bx[0] - 2 * X, bx[1] - 1.4 * X; MW = bx[2] - bx[0] + 4 * X; H = bx[3] - bx[1] + 2.8 * X; W = MW + 600
writers.setup(OX, OY, W, H)
def circ_st(c, r): return [[(np.array(c, float), r, 0.0, 2 * math.pi)]]
def path(d, fill=None, stroke=None, sw=1, dash=None, op=1.0, name=None, st=None, poly=None):
    return dict(kind='path', d=d, fill=fill, stroke=stroke, sw=sw, dash=dash, op=op, name=name, st=st, poly=poly)
def circle(c, r, **kw): st = circ_st(c, r); return path(arcfit.struct_d(st), st=st, **kw)
def line(a, b, **kw): return path(f'M{a[0]:.3f},{a[1]:.3f} L{b[0]:.3f},{b[1]:.3f}', poly=([tuple(a), tuple(b)], False), **kw)
def rect(x, y, w, h, **kw):
    pts = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    return path(f'M{x:.3f},{y:.3f} L{x + w:.3f},{y:.3f} L{x + w:.3f},{y + h:.3f} L{x:.3f},{y + h:.3f}Z', poly=(pts, True), **kw)
def text(x, y, t, size=11, fill=GREY, anchor='start', weight='normal'):
    return dict(kind='text', x=x, y=y, txt=t, size=size, fill=fill, anchor=anchor, weight=weight)
def layer(id, label, items=None, subs=None, locked=False, visible=True):
    return dict(id=id, label=label, items=items or [], subs=subs or [], locked=locked, visible=visible)
fmt = lambda n: ('R(0)' if n == 0 else f'R({n:+d})').replace('-', '−')
def ladder(r):
    n = 2 * math.log(r / Y.U) / math.log(PHI); return fmt(round(n)) if abs(n - round(n)) < 1e-6 else f'{r:.2f}'

taper = P.get('ant_style') == 'taper'
eye_ink = INK if P.get('eye_mode') == 'solid' else AQ
bg = layer('background', '00 Background', [rect(OX, OY, W, H, fill=WHITE, name='background')], locked=True)
subs = [layer(i, lab, [path(D[k], fill=INK, name=i, st=ST[k])]) for i, lab, k in ORDER]
subs.append(layer('eye', 'Eye (aqua on this sheet; ink in the icon)' if taper else 'Eye (aqua)', [path(D['eye'], fill=AQ, name='eye', st=ST['eye'])]))
mark_l = layer('mark', '01 MARK (artwork)', subs=subs)

wn = P['ant_w0'] if taper else P['ant_w']
GROUPS = [('body', 'body', fmt(P['n_out'])), ('bite', 'bite (touches head belly + g)', fmt(P['n_in'])),
          ('head top', 'head top', fmt(P['n_top'])), ('head belly', 'head belly', fmt(P['n_bot'])), ('head back', 'head back', fmt(P['n_back'])),
          ('eye', 'eye', fmt(P['eye_n'])), ('joint', 'plate joints (6)', fmt(P['n_joint'])),
          ('leg centreline', 'legs, centre lines', fmt(P['leg_n'])),
          ('tail blade side', 'tail blade sides', fmt(P['tail_side'])), ('tail blade tip', 'tail blade tips', fmt(P['tail_tip'])),
          ('tail blade root', 'tail blade roots', fmt(P['tail_root'])),
          ('antenna 1 centreline', 'antenna 1 centre line', ' · '.join(fmt(n) for n, _ in P['ant'])),
          ('antenna 2 centreline', 'antenna 2 centre line', 'concentric, D outside')]
cons = []; centres = []
for gi, (key, nm, rr) in enumerate(GROUPS, 1):
    for c in [c for c in CIRC if c['name'] == key and c['show']]:
        cons.append(circle(c['c'], c['r'], stroke=AQ, sw=0.8, op=0.75, name=f'{gi:02d} {key}'))
        cons.append(circle(c['c'], 2.2, fill=AQ, name=f'{gi:02d} {key} centre'))
        centres.append((gi, c['c']))
cons_l = layer('construction', '02 Construction circles (golden radii)', cons, locked=True)
gaps = [circle(c['c'], c['r'], stroke=INK, sw=0.6, dash=(4, 4), op=0.45, name=c['name']) for c in CIRC
        if c['group'] == 'offset' and c['name'] in ('joint +g/2', 'joint -g/2', 'eye halo', 'head belly + g')]
gaps_l = layer('gaps', '03 Gap offsets (g = R(−8))', gaps, locked=True)
kp = []
for arcs, nm in ((C['ant'][0], 'antenna 1 centre line'), (C['ant'][1], 'antenna 2 centre line')):
    st = [[(A['c'], A['r'], math.radians(A['a0']), math.radians(A['dt'])) for A in arcs]]
    it = path(arcfit.struct_d(st).replace('Z', ''), stroke=INK, sw=0.8, dash=(6, 3), op=0.7, name=nm); it['open_st'] = st; kp.append(it)
Oi = C['Oi']
for Pi, Po, cc in C['joints']: kp.append(line(Oi, Oi + (Po - Oi) * 1.15, stroke=GREY, sw=0.6, dash=(2, 3), op=0.8, name='plate ray'))
kp += [circle(Oi, 3.6, fill=GREY, name='bite centre'), circle(P['Ob'], 3.6, fill=GREY, name='body centre'), circle(C['hub'], 3.6, fill=INK, name='tail hub'),
       circle(C['fn'], 3.6, fill=INK, name='antenna root (nose)')]
pts_l = layer('keypoints', '04 Key points and centre lines', kp, locked=True)
cs = [rect(bx[0] - X, bx[1] - X, bx[2] - bx[0] + 2 * X, bx[3] - bx[1] + 2 * X, stroke=RED, sw=0.8, dash=(6, 4), name='clear space'),
      rect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1], stroke=RED, sw=0.5, op=0.6, name='mark bounds'),
      text(bx[0] - X, bx[1] - X - 6, 'clear space X = R(0) on every side', 9, RED)]
cs_l = layer('clear-space', '05 Clear space', cs, locked=True, visible=False)
labs = []; seen = {}
for gi, c in centres:
    if OX + 10 < c[0] < OX + MW - 10 and OY + 10 < c[1] < OY + H - 10:
        k = (round(c[0] / 10), round(c[1] / 10))
        if k in seen: continue
        seen[k] = 1; inside = UN.buffer(1).contains(Point(c[0] + 4, c[1] - 4))
        labs.append(text(c[0] + 5, c[1] - 5, str(gi), 8.5, WHITE if inside else AQT, weight='bold'))
lx = OX + MW + 30; ly = OY + 60
leg = [text(lx, ly, f'ABZIYAR · SHRIMP MARK {TITLE}', 15, INK, weight='bold'),
       text(lx, ly + 20, 'Every edge is a true circle arc. Every gap is g.', 9.5, GREY),
       text(lx, ly + 36, f'R(n) = U · φ^(n/2)   ·   U = {Y.U}   ·   φ = 1.6180   ·   2 steps = ×φ', 10, INK, weight='bold'),
       text(lx, ly + 68, 'CONSTRUCTION CIRCLES', 9, INK, weight='bold')]
yy = ly + 86
for gi, (key, nm, rr) in enumerate(GROUPS, 1):
    leg += [text(lx, yy, str(gi), 9.5, AQT, weight='bold'), text(lx + 22, yy, nm, 9.5, INK), text(lx + 230, yy, rr, 9.5, GREY)]; yy += 16
yy += 14; leg.append(text(lx, yy, 'GOLDEN RULES', 9, INK, weight='bold')); yy += 18
rules = [f'Gap between all parts: g = R(−8) = {g:.3f}',
         f'Body: one crescent = body circle {fmt(P["n_out"])} minus bite circle {fmt(P["n_in"])}',
         'Bite circle slides until it touches the head belly offset (+g)',
         '5 plates: joints on rays from the bite centre, each plate ×φ^(−1/8) of the last',
         'Every joint: arc R(2) bulging toward the tail, band width g',
         'Head: lens of top R(4) and belly R(3), back rounded R(−1)',
         ('Eye R(−5) in a ring one gap wide, one gap under the head top' if not taper else 'Eye R(−6), ink, set inside the head'),
         ('Antennae: monoline, width R(−8) = g, centre lines R(−3) + g apart' if not taper else
          'Antenna 1: width R(−6) at the nose -> R(−11) round tip, cos taper'),
         'Antenna 1 grows out of the nose; concave blend R(−6)',
         'Centre line: loop R(1), then an S of two equal arcs R(6)',
         f'Legs: hooks on centre arcs R({P["leg_n"]}), width R({P["leg_w"]}), one gap under the head',
         f'Tail: 3 blades, sides R({P["tail_side"]}), tips R({P["tail_tip"]}), roots R({P["tail_root"]})',
         'Blades stand one gap apart and one gap from the last plate',
         f'Convex corners softened R({P["soft"]}) · clear space X = R(0)',
         'Colour: ink #0B1220 · aqua #09B7DC · white']
for t_ in rules: leg.append(text(lx, yy, t_, 9, GREY)); yy += 15
yy += 14; leg.append(text(lx, yy, 'LADDER VALUES USED', 9, INK, weight='bold')); yy += 18
for n in (6, 5, 4, 3, 2, 1, 0, -1, -3, -4, -5, -6, -7, -8, -9, -11):
    leg += [text(lx, yy, fmt(n), 9.5, INK, weight='bold'), text(lx + 50, yy, f'{R(n):.3f}', 9.5, GREY)]; yy += 14
labs_l = layer('annotations', '06 Annotations', labs + leg, locked=True)
LAYERS = [bg, mark_l, cons_l, gaps_l, pts_l, cs_l, labs_l]

# ---------- production artwork
VB = (bx[0] - X, bx[1] - X, bx[2] - bx[0] + 2 * X, bx[3] - bx[1] + 2 * X)
T = 1024.0; RC = T / PHI ** 3                                        # icon: corner radius T/φ³
K = PHI ** -0.75 if taper else PHI ** -0.5 * 0.9                     # mark's longest side in the icon
mh = max(bx[2] - bx[0], bx[3] - bx[1]); SC = K * T / mh
cx = (UN.centroid.x + (bx[0] + bx[2]) / 2) / 2; cy = (UN.centroid.y + (bx[1] + bx[3]) / 2) / 2   # optical centre
TX = T / 2 - SC * cx; TY = T / 2 - SC * cy
def rrect_d(x, y, w, h, r):
    return (f'M{x + r:.3f},{y:.3f} L{x + w - r:.3f},{y:.3f} A{r:.3f},{r:.3f} 0 0 1 {x + w:.3f},{y + r:.3f} L{x + w:.3f},{y + h - r:.3f} '
            f'A{r:.3f},{r:.3f} 0 0 1 {x + w - r:.3f},{y + h:.3f} L{x + r:.3f},{y + h:.3f} A{r:.3f},{r:.3f} 0 0 1 {x:.3f},{y + h - r:.3f} '
            f'L{x:.3f},{y + r:.3f} A{r:.3f},{r:.3f} 0 0 1 {x + r:.3f},{y:.3f}Z')
def body(ink, eye):
    s = ''.join(f'<path d="{D[k]}" fill="{ink}"/>' for k in KEYS)
    return s + (f'<path d="{D["eye"]}" fill="{eye}"/>' if eye else '')
def svgdoc(inner, vb, bgc=None, title='Abziyar mark'):
    r = f'<rect x="{vb[0]:.3f}" y="{vb[1]:.3f}" width="{vb[2]:.3f}" height="{vb[3]:.3f}" fill="{bgc}"/>' if bgc else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.3f} {vb[1]:.3f} {vb[2]:.3f} {vb[3]:.3f}" width="{vb[2]:.0f}" height="{vb[3]:.0f}"><title>{title}</title>{r}{inner}</svg>'
def icon(sq, ink, eye, full=False, title='Abziyar app icon'):
    shape = f'<rect width="{T:.0f}" height="{T:.0f}" fill="{sq}"/>' if full else f'<path d="{rrect_d(0, 0, T, T, RC)}" fill="{sq}"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T:.0f} {T:.0f}" width="{T:.0f}" height="{T:.0f}"><title>{title}</title>{shape}'
            f'<g transform="translate({TX:.3f},{TY:.3f}) scale({SC:.6f})">{body(ink, eye)}</g></svg>')
def save(name, doc, png_w):
    open(OUT + 'production/' + name + '.svg', 'w').write(doc)
    cairosvg.svg2png(bytestring=doc.encode(), write_to=OUT + 'production/' + name + '.png', output_width=png_w)
if taper:
    VARIANTS = [('02 Primary icon', 'icon', AQ, 'white', 'ink'), ('03 Icon on ink', 'icon', INK, 'white', 'aqua'),
                ('04 Mark on white', 'mark', None, 'ink', 'aqua'), ('05 One colour ink', 'mark', None, 'ink', None),
                ('06 One colour white on aqua', 'mark', AQ, 'white', None), ('07 Store icon 1024 (full bleed)', 'full', AQ, 'white', 'ink')]
else:
    VARIANTS = [('02 Primary', 'mark', None, 'ink', 'aqua'), ('03 Reversed', 'mark', INK, 'white', 'aqua'),
                ('04 On aqua', 'mark', AQ, 'white', 'ink'), ('05 One colour ink', 'mark', None, 'ink', 'ink'),
                ('06 One colour white on ink', 'mark', INK, 'white', 'white'), ('07 App icon 1024', 'icon', INK, 'white', 'aqua')]
HEX = {'ink': INK, 'aqua': AQ, 'white': WHITE, None: None}
def write_all():
    doc = writers.svg_doc(LAYERS).replace('Abziyar mark master (construction, layered)', f'Abziyar shrimp mark {TITLE} master (construction, layered)')
    open(OUT + f'{FILE}-master.svg', 'w').write(doc)
    cairosvg.svg2png(bytestring=doc.encode(), write_to=OUT + f'{FILE}-master-preview.png', output_width=int(W * 2))
    writers.write_pdf(LAYERS, OUT + f'{FILE}-master.pdf', f'Abziyar shrimp mark {TITLE} master')
    for nm, kind, bgc, ink, eye in VARIANTS:
        slug = FILE + '-' + nm.split(' ', 1)[1].lower().replace(' ', '-').replace('(', '').replace(')', '')
        if kind == 'mark': save(slug, svgdoc(body(HEX[ink], HEX[eye]), VB, bgc, title=f'Abziyar {TITLE} {nm[3:]}'), 1200)
        else: save(slug, icon(bgc, HEX[ink], HEX[eye], full=(kind == 'full'), title=f'Abziyar {TITLE} {nm[3:]}'), 1024)

# ---------- Illustrator build script
COL = {INK: 'ink', AQ: 'aqua', AQT: 'aquaText', WHITE: 'white', GREY: 'grey', RED: 'red', MIST: 'mist'}
def poly_nodes(pts, closed, tf): return [dict(closed=closed, n=[[list(tf(p))] * 3 for p in pts])]
def rr_nodes(x, y, w, h, r):
    k = 0.5522847498 * r
    n = [[(x + r, y), (x + r - k, y), (x + r, y)], [(x + w - r, y), (x + w - r, y), (x + w - r + k, y)],
         [(x + w, y + r), (x + w, y + r - k), (x + w, y + r)], [(x + w, y + h - r), (x + w, y + h - r), (x + w, y + h - r + k)],
         [(x + w - r, y + h), (x + w - r + k, y + h), (x + w - r, y + h)], [(x + r, y + h), (x + r, y + h), (x + r - k, y + h)],
         [(x, y + h - r), (x, y + h - r + k), (x, y + h - r)], [(x, y + r), (x, y + r), (x, y + r - k)]]
    return [dict(closed=True, n=[[[round(v, 4) for v in q] for q in nd] for nd in n])]
def conv_item(it, tf):
    if it['kind'] == 'path':
        if it.get('st'): sub = arcfit.struct_bez(it['st'], tf)
        elif it.get('open_st'): sub = arcfit.struct_bez(it['open_st'], tf, closed=False)
        else: sub = poly_nodes(it['poly'][0], it['poly'][1], tf)
        return dict(k='p', name=it.get('name') or '', sub=sub, fill=COL.get(it['fill']), stroke=COL.get(it['stroke']),
                    sw=it['sw'], dash=list(it['dash']) if it['dash'] else None, op=it['op'])
    x, y = tf((it['x'], it['y']))
    return dict(k='t', x=round(x, 3), y=round(y, 3), s=it['txt'], size=it['size'], fill=COL.get(it['fill']), bold=it['weight'] == 'bold')
def conv_layer(l, tf):
    return dict(name=l['label'], locked=l['locked'], visible=l['visible'], clip=l['label'][:2] in ('02', '03', '04', '05', '06'),
                items=[conv_item(i, tf) for i in l['items']], subs=[conv_layer(s, tf) for s in l['subs']])
def write_jsx():
    sheet = lambda p: (float(p[0]) - OX, float(p[1]) - OY)
    layers = [conv_layer(l, sheet) for l in LAYERS]
    GAP = 80; y0 = H + GAP; boards = [dict(name='01 Master construction', rect=[0, 0, W, H])]; groups = []; x = 0
    for nm, kind, bgc, ink, eye in VARIANTS:
        if kind == 'mark':
            w_, h_ = VB[2], VB[3]; tf = lambda p, x=x: (x + float(p[0]) - VB[0], y0 + float(p[1]) - VB[1])
            its = [dict(k='p', name='background', sub=poly_nodes([(x, y0), (x + w_, y0), (x + w_, y0 + h_), (x, y0 + h_)], True, lambda p: p),
                        fill=COL[bgc], stroke=None, sw=0, dash=None, op=1)] if bgc else []
        else:
            w_ = h_ = T; tf = lambda p, x=x: (x + TX + SC * float(p[0]), y0 + TY + SC * float(p[1]))
            sub = poly_nodes([(x, y0), (x + T, y0), (x + T, y0 + T), (x, y0 + T)], True, lambda p: p) if kind == 'full' else rr_nodes(x, y0, T, T, RC)
            its = [dict(k='p', name='icon shape' if kind == 'icon' else 'background', sub=sub, fill=COL[bgc], stroke=None, sw=0, dash=None, op=1)]
        its += [dict(k='p', name=k, sub=arcfit.struct_bez(ST[k], tf), fill=ink, stroke=None, sw=0, dash=None, op=1) for k in KEYS]
        if eye: its.append(dict(k='p', name='eye', sub=arcfit.struct_bez(ST['eye'], tf), fill=eye, stroke=None, sw=0, dash=None, op=1))
        boards.append(dict(name=nm, rect=[x, y0, x + w_, y0 + h_])); groups.append(dict(name=nm, items=its)); x += w_ + GAP
    layers.append(dict(name='07 PRODUCTION ARTWORK (artboards 2-7)', locked=False, visible=True, items=[],
                       subs=[dict(name=gq['name'], locked=False, visible=True, items=gq['items'], subs=[]) for gq in groups]))
    DATA = dict(W=W, H=H, layers=layers, boards=boards,
                colors=dict(ink=[11, 18, 32], aqua=[9, 183, 220], aquaText=[2, 116, 147], white=[255, 255, 255], grey=[138, 148, 166], red=[229, 72, 77], mist=[245, 247, 250]),
                swatch=dict(ink='Abziyar Ink', aqua='Abziyar Aqua', aquaText='Abziyar Aqua Text', mist='Abziyar Mist'))
    js = open(os.path.dirname(os.path.abspath(__file__)) + '/ai_template.jsx').read().replace('/*DATA*/null', json.dumps(DATA, ensure_ascii=True, separators=(',', ':')))
    js = js.replace('/Users/danial/Documents/Project/Shrimp/brand/logo/master/abziyar-mark-master.ai', MAC + f'{FILE}.ai')
    js = js.replace('// Abziyar mark: builds', f'// Abziyar shrimp mark {TITLE}: builds')
    open(OUT + f'src/build_{FILE}_ai.jsx', 'w').write(js)
    return len(boards), len(js)

if __name__ == '__main__':
    write_all(); print('boards/jsx', write_jsx(), 'bounds', [round(v, 1) for v in bx], 'icon scale', round(SC, 4))
