"""Abziyar final marks Y3 'Line' and Y7 'Icon', rebuilt FAITHFULLY from the approved sketches:
every part is traced 1:1, rebuilt as a closed chain of tangent circle arcs (G1), and every radius sits on one
golden ladder R(n) = U * phi^(n/4). Writes the layered master sheet (SVG + PDF), production artwork and the
Illustrator build script. Usage: python3 fmaster.py y3|y7"""
import sys, math, os, json, pickle, numpy as np, cairosvg
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
import arcfit, writers, arcspline as A

PHI = (1 + 5 ** .5) / 2
INK, AQ, WHITE, MIST, GREY, RED, AQT = '#0B1220', '#09B7DC', '#FFFFFF', '#F5F7FA', '#8A94A6', '#E5484D', '#027493'
NAME = sys.argv[1] if len(sys.argv) > 1 else 'y3'
SRC = os.path.dirname(os.path.abspath(__file__))
FIT = pickle.load(open(SRC + '/snap4.pkl', 'rb')); U = FIT['U']; STEP = FIT['STEP']
SK = {'y3': 'Y3', 'y7': 'Y7'}[NAME]
OUT = f'/mnt/project-files/abziyar/brand/logo/finals/{NAME}/'
MAC = f'/Users/danial/Documents/Project/Shrimp/brand/logo/finals/{NAME}/'
TITLE = {'y3': 'Y3 «LINE»', 'y7': 'Y7 «ICON»'}[NAME]
FILE = {'y3': 'abziyar-y3-line', 'y7': 'abziyar-y7-icon'}[NAME]
taper = NAME == 'y7'
os.makedirs(OUT + 'production', exist_ok=True); os.makedirs(OUT + 'src', exist_ok=True)
def R(n): return U * PHI ** (n / STEP)
def ladder_n(r): return round(math.log(r / U) / math.log(PHI) * STEP)
fmt = lambda n: ('R(0)' if n == 0 else f'R({n:+d})').replace('-', '−')

# part ids of the traced sketch (same structure in both sketches)
NAMES = {0: ('head', 'Head + antenna 1'), 1: ('antenna2', 'Antenna 2'), 2: ('plate1', 'Body plate 1'), 3: ('plate2', 'Body plate 2'),
         7: ('plate3', 'Body plate 3'), 9: ('plate4', 'Body plate 4'), 10: ('plate5', 'Body plate 5'),
         5: ('leg1', 'Leg 1'), 6: ('leg2', 'Leg 2'), 4: ('leg3', 'Leg 3'),
         8: ('tail1', 'Tail leaf 1 (top)'), 11: ('tail2', 'Tail leaf 2 (middle)'), 12: ('tail3', 'Tail leaf 3 (bottom)'), 'eye': ('eye', 'Eye')}

def ring_struct(f):
    """exact arcs (centre, r, start angle, signed sweep) of one closed tangent-arc chain"""
    x, y, t = f['x0'], f['y0'], f['t0']; out = []; joints = []
    for k, L in zip(f['K'], f['L']):
        c = np.array([x - math.sin(t) / k, y + math.cos(t) / k]); r = 1 / abs(k)
        a = math.atan2(y - c[1], x - c[0]); sw = k * L
        out.append((c, r, a, sw)); joints.append(np.array([x, y]))
        x, y = c[0] + r * math.cos(a + sw), c[1] + r * math.sin(a + sw); t += sw
    return out, joints
ST = {}; JOINTS = {}; ARCS = []; TRACE = {}; DEV = []
for n, pid, ri, f, dv, Pt in FIT['res']:
    if n != SK: continue
    key = NAMES[pid][0]; st, jt = ring_struct(f)
    ST.setdefault(key, []).append(st); JOINTS.setdefault(key, []).extend(jt); TRACE.setdefault(key, []).append(Pt); DEV.append(dv)
    for (c, r, a, sw), nn in zip(st, f['n']): ARCS.append(dict(part=key, c=c, r=r, a=a, sw=sw, n=nn))
ORDER = [(NAMES[i][0], NAMES[i][1]) for i in (1, 0, 2, 3, 7, 9, 10, 8, 11, 12, 5, 6, 4)]
KEYS = [k for k, _ in ORDER]
D = {k: arcfit.struct_d(v) for k, v in ST.items()}
def poly_of(rings):
    g = None
    for st in rings:
        pts = []
        for c, r, a, sw in st:
            m = max(4, int(abs(sw) * r / 0.5)); pts += [c + r * np.array([math.cos(a + sw * i / m), math.sin(a + sw * i / m)]) for i in range(m)]
        p = Polygon(pts).buffer(0); g = p if g is None else g.symmetric_difference(p)
    return g
S = {k: poly_of(v) for k, v in ST.items()}
for k in ST:                                   # the exact path redraws the arc chain
    err = arcfit.d_to_poly(D[k]).symmetric_difference(S[k]).area; assert err < 3, (k, err)
UN = unary_union([S[k] for k in KEYS]); bx = UN.bounds; X = R(0)
DEVMAX = max(d[0] for d in DEV); DEVMEAN = float(np.mean([d[1] for d in DEV]))
NS = sorted({a['n'] for a in ARCS})

# ---------- sheet (sketch units, y down)
OX, OY = bx[0] - 2 * X, bx[1] - 1.4 * X; MW = bx[2] - bx[0] + 4 * X; H = bx[3] - bx[1] + 2.8 * X; W = MW + 640
writers.setup(OX, OY, W, H)
def circ_st(c, r): return [[(np.array(c, float), r, 0.0, 2 * math.pi)]]
def path(d, fill=None, stroke=None, sw=1, dash=None, op=1.0, name=None, st=None, poly=None):
    return dict(kind='path', d=d, fill=fill, stroke=stroke, sw=sw, dash=dash, op=op, name=name, st=st, poly=poly)
def circle(c, r, **kw): st = circ_st(c, r); return path(arcfit.struct_d(st), st=st, **kw)
def rect(x, y, w, h, **kw):
    pts = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    return path(f'M{x:.3f},{y:.3f} L{x + w:.3f},{y:.3f} L{x + w:.3f},{y + h:.3f} L{x:.3f},{y + h:.3f}Z', poly=(pts, True), **kw)
def polyline(pts, closed=True, **kw):
    d = 'M' + ' L'.join(f'{p[0]:.2f},{p[1]:.2f}' for p in pts) + ('Z' if closed else '')
    return path(d, poly=([tuple(map(float, p)) for p in pts], closed), **kw)
def text(x, y, t, size=11, fill=GREY, anchor='start', weight='normal'):
    return dict(kind='text', x=x, y=y, txt=t, size=size, fill=fill, anchor=anchor, weight=weight)
def layer(id, label, items=None, subs=None, locked=False, visible=True):
    return dict(id=id, label=label, items=items or [], subs=subs or [], locked=locked, visible=visible)

bg = layer('background', '00 Background', [rect(OX, OY, W, H, fill=WHITE, name='background')], locked=True)
subs = [layer(k, lab, [path(D[k], fill=INK, name=k, st=ST[k])]) for k, lab in ORDER]
subs.append(layer('eye', 'Eye (aqua on this sheet; ink in the icon)' if taper else 'Eye (aqua)', [path(D['eye'], fill=AQ, name='eye', st=ST['eye'])]))
mark_l = layer('mark', '01 MARK (artwork)', subs=subs)

# construction: the circle of every arc that shapes the silhouette (very large and very small ones left out)
cons = []; labs = []; seen = set()
inside = lambda p: OX + 8 < p[0] < OX + MW - 8 and OY + 8 < p[1] < OY + H - 8
for A_ in sorted(ARCS, key=lambda a: -a['r']):
    if not (14 <= A_['r'] <= 520 and abs(A_['sw']) * A_['r'] >= 22): continue
    kk = (round(A_['c'][0] / 4), round(A_['c'][1] / 4), round(A_['r']))
    if kk in seen: continue
    seen.add(kk)
    cons.append(circle(A_['c'], A_['r'], stroke=AQ, sw=0.55, op=0.55, name=f'{A_["part"]} {fmt(A_["n"])}'))
    if inside(A_['c']): cons.append(circle(A_['c'], 1.8, fill=AQ, name=f'{A_["part"]} centre'))
    if abs(A_['sw']) * A_['r'] >= 70:                       # label the longer arcs with their ladder step
        m = A_['a'] + A_['sw'] / 2; p = A_['c'] + (A_['r'] + (9 if A_['sw'] > 0 else -9)) * np.array([math.cos(m), math.sin(m)])
        on_ink = UN.buffer(0.5).contains(Point(p[0], p[1]))
        if inside(p): labs.append(text(p[0], p[1] + 3, str(A_['n']).replace('-', '−'), 7.5, WHITE if on_ink else AQT, anchor='middle', weight='bold'))
cons_l = layer('construction', '02 Construction circles (golden radii)', cons, locked=True)
trace = []
for k, rings in TRACE.items():
    for Pt in rings: trace.append(polyline(Pt[::2], stroke=RED, sw=0.6, op=0.9, name=f'sketch trace {k}'))
trace_l = layer('trace', '03 Sketch trace (the approved sketch, for comparison)', trace, locked=True, visible=False)
kp = []
for k, js in JOINTS.items():
    for j in js: kp.append(circle(j, 1.5, fill=INK if not UN.buffer(-0.5).contains(Point(*j)) else GREY, name=f'{k} tangent joint'))
pts_l = layer('keypoints', '04 Tangent joints (every arc meets the next tangentially)', kp, locked=True, visible=False)
cs = [rect(bx[0] - X, bx[1] - X, bx[2] - bx[0] + 2 * X, bx[3] - bx[1] + 2 * X, stroke=RED, sw=0.8, dash=(6, 4), name='clear space'),
      rect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1], stroke=RED, sw=0.5, op=0.6, name='mark bounds'),
      text(bx[0] - X, bx[1] - X - 6, 'clear space X = R(0) on every side', 9, RED)]
cs_l = layer('clear-space', '05 Clear space', cs, locked=True, visible=False)
lx = OX + MW + 30; ly = OY + 60
leg = [text(lx, ly, f'ABZIYAR · SHRIMP MARK {TITLE}', 15, INK, weight='bold'),
       text(lx, ly + 20, 'Rebuilt 1:1 from the approved sketch. Every edge is a true circle arc.', 9.5, GREY),
       text(lx, ly + 36, f'R(n) = U · φ^(n/4)   ·   U = {U:.2f}   ·   φ = 1.6180   ·   4 steps = ×φ', 10, INK, weight='bold'),
       text(lx, ly + 68, 'HOW IT IS BUILT', 9, INK, weight='bold')]
yy = ly + 86
rules = [f'1. Each of the {len(KEYS)} parts was traced from the approved sketch at sub-pixel accuracy',
         '2. Each outline was rebuilt as one closed chain of circle arcs',
         '3. Every arc meets the next one tangentially: no corners, no kinks (G1)',
         f'4. Every radius was moved onto the golden ladder R(n) = U·φ^(n/4)',
         '5. Arc lengths were re-solved so the outline stays on the sketch',
         f'Result: {len(ARCS)} arcs, {len(NS)} radii, all from one ladder',
         f'Distance from the sketch: mean {DEVMEAN:.2f}, max {DEVMAX:.2f} (of {bx[2] - bx[0]:.0f} wide)',
         'Gaps between parts, plate rhythm, head, tail and antennae: as drawn',
         f'Clear space X = R(0) = {R(0):.2f}',
         'Colour: ink #0B1220 · aqua #09B7DC · white',
         'Layers 03 and 04 are hidden: switch on to compare with the sketch']
for t_ in rules: leg.append(text(lx, yy, t_, 9, GREY)); yy += 15
yy += 14; leg.append(text(lx, yy, 'LADDER STEPS USED (n : radius : arcs)', 9, INK, weight='bold')); yy += 18
cnt = {n: sum(1 for a in ARCS if a['n'] == n) for n in NS}
col = 0; y0_ = yy
for i, n in enumerate(sorted(NS, reverse=True)):
    x_ = lx + (i // 18) * 150; y_ = y0_ + (i % 18) * 14
    leg += [text(x_, y_, fmt(n), 9, INK, weight='bold'), text(x_ + 48, y_, f'{R(n):.3f}', 9, GREY), text(x_ + 108, y_, f'×{cnt[n]}', 9, AQT)]
labs_l = layer('annotations', '06 Annotations', labs + leg, locked=True)
LAYERS = [bg, mark_l, cons_l, trace_l, pts_l, cs_l, labs_l]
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
