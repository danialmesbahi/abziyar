"""Abziyar final marks Y3 'Line' and Y7 'Icon', rebuilt FAITHFULLY from the approved sketches:
every part is traced 1:1, rebuilt as a closed chain of tangent circle arcs (G1), and every radius sits on one
golden ladder R(n) = U * phi^(n/4). Writes the layered master sheet (SVG + PDF), production artwork and the
Illustrator build script.
fmaster4 = the Y7 «real shrimp eye» variant, measured on a real side-view prawn: the eye is a big round ball on the
TOP FRONT of the head, a little behind the tip (about 1/6 of the head length) and bulging above the head line, set apart by a thin ring (it reads as an eye on its stalk), with a small
glossy highlight. Everything else is Y7. Bilingual (English + Persian) sheet. Usage: python3 fmaster4.py"""
import sys, re, math, os, json, pickle, numpy as np, cairosvg
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
import copy, arcfit, writers2 as writers, arcspline as A, fatext, cut

PHI = (1 + 5 ** .5) / 2
INK, AQ, WHITE, MIST, GREY, RED, AQT = '#0B1220', '#09B7DC', '#FFFFFF', '#F5F7FA', '#8A94A6', '#E5484D', '#027493'
NAME = 'y7e'
SRC = os.path.dirname(os.path.abspath(__file__))
FIT = copy.deepcopy(pickle.load(open(SRC + '/snap4.pkl', 'rb'))); U = FIT['U']; STEP = FIT['STEP']
SK = 'Y7'
OUT = '/mnt/project-files/abziyar/brand/logo/finals/y7-eye-real/'
MAC = '/Users/danial/Documents/Project/Shrimp/brand/logo/finals/y7-eye-real/'
TITLE = 'Y7 «ICON» · REAL SHRIMP EYE'
FILE = 'abziyar-y7-icon-eye-real'
taper = True
os.makedirs(OUT + 'production', exist_ok=True); os.makedirs(OUT + 'src', exist_ok=True)
def R(n): return U * PHI ** (n / STEP)
def ladder_n(r): return round(math.log(r / U) / math.log(PHI) * STEP)
fmt = lambda n: ('R(0)' if n == 0 else f'R({n:+d})').replace('-', '−')

# part ids of the traced sketch (same structure in both sketches)
NAMES = {'glint': ('glint', 'Eye highlight · برق چشم'), 0: ('head', 'Head + antenna 1 · سر و شاخک ۱'), 1: ('antenna2', 'Antenna 2 · شاخک ۲'), 2: ('plate1', 'Body plate 1 · بند ۱'),
         3: ('plate2', 'Body plate 2 · بند ۲'), 7: ('plate3', 'Body plate 3 · بند ۳'), 9: ('plate4', 'Body plate 4 · بند ۴'),
         10: ('plate5', 'Body plate 5 · بند ۵'), 5: ('leg1', 'Leg 1 · پای ۱'), 6: ('leg2', 'Leg 2 · پای ۲'), 4: ('leg3', 'Leg 3 · پای ۳'),
         8: ('tail1', 'Tail leaf 1 · برگ دم ۱'), 11: ('tail2', 'Tail leaf 2 · برگ دم ۲'), 12: ('tail3', 'Tail leaf 3 · برگ دم ۳'), 'eye': ('eye', 'Eye · چشم')}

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
def poly_of(rings):
    g = None
    for st in rings:
        pts = []
        for c, r, a, sw in st:
            m = max(4, int(abs(sw) * r / 0.5)); pts += [c + r * np.array([math.cos(a + sw * i / m), math.sin(a + sw * i / m)]) for i in range(m)]
        p = Polygon(pts).buffer(0); g = p if g is None else g.symmetric_difference(p)
    return g
# ---------- the only change from Y7: a new eye on the top front of the head (all sizes on the golden ladder)
EYE_R = R(-10); EYE_C = np.array([694.0, 386.41])    # height solved so the eye keeps exactly GAP from antenna 2
GAP = R(-19); FIL = R(-23)                                       # gap = the mark's thin part gaps
GL_R = R(-18); GL_C = EYE_C + R(-15) * np.array([-1, -1]) / math.sqrt(2)          # highlight, up-left like real eye gloss
_hs = Polygon([tuple(p) for p in poly_of([ST['head'][0]]).exterior.coords])          # head outline without the old eye hole
_cut = cut.cut([ST['head'][0]], EYE_C, EYE_R + GAP, lambda p: _hs.contains(Point(p[0], p[1])))
_left = _hs.difference(Point(*EYE_C).buffer(EYE_R + GAP, 512))
ST['head'] = cut.fillet(_cut, FIL, lambda p: _left.contains(Point(p[0], p[1])))     # soft corners where the ring cuts
ST['eye'] = [[(EYE_C, EYE_R, 0.0, 2 * math.pi)]]; ST['glint'] = [[(GL_C, GL_R, 0.0, 2 * math.pi)]]
JOINTS['head'] = [c + r * np.array([math.cos(a), math.sin(a)]) for rg in ST['head'] for c, r, a, sw in rg]
ARCS = [x for x in ARCS if x['part'] not in ('head', 'eye')] + [dict(part=k, c=c, r=r, a=a, sw=sw, n=ladder_n(r)) for k in ('head', 'eye', 'glint') for rg in ST[k] for c, r, a, sw in rg]
ORDER = [(NAMES[i][0], NAMES[i][1]) for i in (1, 0, 2, 3, 7, 9, 10, 8, 11, 12, 5, 6, 4)]
KEYS = [k for k, _ in ORDER]
D = {k: arcfit.struct_d(v) for k, v in ST.items()}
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
def path(d, fill=None, stroke=None, sw=1, dash=None, op=1.0, name=None, st=None, poly=None, bez=False):
    return dict(kind='path', d=d, fill=fill, stroke=stroke, sw=sw, dash=dash, op=op, name=name, st=st, poly=poly, bez=bez)
def circle(c, r, **kw): st = circ_st(c, r); return path(arcfit.struct_d(st), st=st, **kw)
def rect(x, y, w, h, **kw):
    pts = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    return path(f'M{x:.3f},{y:.3f} L{x + w:.3f},{y:.3f} L{x + w:.3f},{y + h:.3f} L{x:.3f},{y + h:.3f}Z', poly=(pts, True), **kw)
def polyline(pts, closed=True, **kw):
    d = 'M' + ' L'.join(f'{p[0]:.2f},{p[1]:.2f}' for p in pts) + ('Z' if closed else '')
    return path(d, poly=([tuple(map(float, p)) for p in pts], closed), **kw)
def text(x, y, t, size=11, fill=GREY, anchor='start', weight='normal'):
    return dict(kind='text', x=x, y=y, txt=t, size=size, fill=fill, anchor=anchor, weight=weight)
def fa(x_right, y, t, size=12, fill=GREY, weight=400):
    return path(fatext.fa_d(t, x_right, y, size, weight), fill=fill, name='FA: ' + t[:40], bez=True)
def layer(id, label, items=None, subs=None, locked=False, visible=True):
    return dict(id=id, label=label, items=items or [], subs=subs or [], locked=locked, visible=visible)

bg = layer('background', '00 Background · پس‌زمینه', [rect(OX, OY, W, H, fill=WHITE, name='background')], locked=True)
subs = [layer(k, lab, [path(D[k], fill=INK, name=k, st=ST[k])]) for k, lab in ORDER]
subs.append(layer('eye', 'Eye + highlight · چشم و برق آن', [path(D['eye'], fill=AQ, name='eye', st=ST['eye']),
                                                         path(D['glint'], fill=WHITE, name='eye highlight', st=ST['glint'])]))
mark_l = layer('mark', '01 MARK · لوگو', subs=subs)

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
        pass
cons_l = layer('construction', '02 Construction circles · دایره‌های ساخت', cons, locked=True)
trace = []
for k, rings in TRACE.items():
    for Pt in rings: trace.append(polyline(Pt[::2], stroke=RED, sw=0.6, op=0.9, name=f'sketch trace {k}'))
trace_l = layer('trace', '03 Original sketch · اتود اصلی', trace, locked=True, visible=False)
kp = []
for k, js in JOINTS.items():
    for j in js: kp.append(circle(j, 1.5, fill=INK if not UN.buffer(-0.5).contains(Point(*j)) else GREY, name=f'{k} tangent joint'))
pts_l = layer('keypoints', '04 Arc joints · محل اتصال کمان‌ها', kp, locked=True, visible=False)
cs = [rect(bx[0] - X, bx[1] - X, bx[2] - bx[0] + 2 * X, bx[3] - bx[1] + 2 * X, stroke=RED, sw=0.8, dash=(6, 4), name='clear space'),
      rect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1], stroke=RED, sw=0.5, op=0.6, name='mark bounds'),
      text(bx[0] - X, bx[1] - X - 6, 'Keep this space empty', 9, RED), fa(bx[0] - X + 260, bx[1] - X - 6, 'این فضا را خالی بگذارید', 10, RED)]
cs_l = layer('clear-space', '05 Clear space · فضای خالی دور لوگو', cs, locked=True, visible=False)
lx = OX + MW + 30; ly = OY + 70; RX = lx + 580                    # English left, Persian right-aligned
NOTES = [('Same mark as Y7. Only the eye is new.', 'همان لوگوی قبلی است. فقط چشم تازه است.'),
         ('Like a real shrimp: on top of the head, a little behind the tip.', 'مثل میگوی واقعی: بالای سر، کمی عقب‌تر از نوک.'),
         ('The eye bulges above the head line.', 'چشم کمی از خط بالای سر بیرون زده است.'),
         ('A thin ring sets the eye apart, like an eye on its stalk.', 'یک حلقه‌ی باریک چشم را جدا می‌کند، مثل چشمِ روی ساقه.'),
         ('A small white shine makes the eye look alive.', 'یک برق کوچک سفید چشم را زنده نشان می‌دهد.'),
         ('All edges are circle arcs; all sizes come from one golden scale.', 'همه‌ی لبه‌ها کمان دایره‌اند و همه‌ی اندازه‌ها از یک مقیاس طلایی می‌آیند.'),
         ('Colours: ink #0B1220 · aqua #09B7DC · white', 'رنگ‌ها: سرمه‌ای تیره، آبی و سفید'),
         ('Layer 03 shows the original sketch (old eye place).', 'لایه‌ی سوم اتود اصلی را نشان می‌دهد، با چشم در جای قبلی.')]
leg = [text(lx, ly, 'ABZIYAR · SHRIMP MARK Y7 · REAL SHRIMP EYE', 16, INK, weight='bold'),
       fa(RX, ly + 34, 'آبزیار · لوگوی میگو · چشم مثل میگوی واقعی', 19, INK, 800)]
yy = ly + 92
for en, fa_ in NOTES:
    leg += [text(lx, yy, en, 11, INK), fa(RX, yy + 22, fa_, 12.5, GREY)]; yy += 62
labs_l = layer('annotations', '06 Notes · توضیحات', leg, locked=True)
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
def glint_of(eye, bgc): return bgc if eye == WHITE else WHITE   # the shine is white, or the background on a white eye
def body(ink, eye, bgc=None):
    eye = eye or ink
    s = ''.join(f'<path d="{D[k]}" fill="{ink}"/>' for k in KEYS)
    return s + f'<path d="{D["eye"]}" fill="{eye}"/><path d="{D["glint"]}" fill="{glint_of(eye, bgc)}"/>'
def svgdoc(inner, vb, bgc=None, title='Abziyar mark'):
    r = f'<rect x="{vb[0]:.3f}" y="{vb[1]:.3f}" width="{vb[2]:.3f}" height="{vb[3]:.3f}" fill="{bgc}"/>' if bgc else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.3f} {vb[1]:.3f} {vb[2]:.3f} {vb[3]:.3f}" width="{vb[2]:.0f}" height="{vb[3]:.0f}"><title>{title}</title>{r}{inner}</svg>'
def icon(sq, ink, eye, full=False, title='Abziyar app icon'):
    shape = f'<rect width="{T:.0f}" height="{T:.0f}" fill="{sq}"/>' if full else f'<path d="{rrect_d(0, 0, T, T, RC)}" fill="{sq}"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T:.0f} {T:.0f}" width="{T:.0f}" height="{T:.0f}"><title>{title}</title>{shape}'
            f'<g transform="translate({TX:.3f},{TY:.3f}) scale({SC:.6f})">{body(ink, eye, sq)}</g></svg>')
def save(name, doc, png_w):
    open(OUT + 'production/' + name + '.svg', 'w').write(doc)
    cairosvg.svg2png(bytestring=doc.encode(), write_to=OUT + 'production/' + name + '.png', output_width=png_w)
if taper:
    VARIANTS = [('02 Primary icon · آیکن اصلی', 'icon', AQ, 'white', 'ink'), ('03 Icon on ink · آیکن روی سرمه‌ای', 'icon', INK, 'white', 'aqua'),
                ('04 Mark on white · لوگو روی سفید', 'mark', None, 'ink', 'aqua'), ('05 One colour ink · تک‌رنگ سرمه‌ای', 'mark', None, 'ink', None),
                ('06 One colour white on aqua · تک‌رنگ سفید روی آبی', 'mark', AQ, 'white', None),
                ('07 Store icon 1024 · آیکن فروشگاه', 'full', AQ, 'white', 'ink')]
else:
    VARIANTS = [('02 Primary', 'mark', None, 'ink', 'aqua'), ('03 Reversed', 'mark', INK, 'white', 'aqua'),
                ('04 On aqua', 'mark', AQ, 'white', 'ink'), ('05 One colour ink', 'mark', None, 'ink', 'ink'),
                ('06 One colour white on ink', 'mark', INK, 'white', 'white'), ('07 App icon 1024', 'icon', INK, 'white', 'aqua')]
HEX = {'ink': INK, 'aqua': AQ, 'white': WHITE, None: None}
EN = lambda nm: nm.split(' · ')[0][3:]                              # English part of a bilingual name, without its number
def write_all():
    doc = writers.svg_doc(LAYERS).replace('Abziyar mark master (construction, layered)', f'Abziyar shrimp mark {TITLE} master (construction, layered)')
    open(OUT + f'{FILE}-master.svg', 'w').write(doc)
    cairosvg.svg2png(bytestring=doc.encode(), write_to=OUT + f'{FILE}-master-preview.png', output_width=int(W * 2))
    writers.write_pdf(LAYERS, OUT + f'{FILE}-master.pdf', f'Abziyar shrimp mark {TITLE} master')
    for nm, kind, bgc, ink, eye in VARIANTS:
        slug = FILE + '-' + EN(nm).lower().replace(' ', '-')
        if kind == 'mark': save(slug, svgdoc(body(HEX[ink], HEX[eye], bgc), VB, bgc, title=f'Abziyar {TITLE} {EN(nm)}'), 1200)
        else: save(slug, icon(bgc, HEX[ink], HEX[eye], full=(kind == 'full'), title=f'Abziyar {TITLE} {EN(nm)}'), 1024)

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
def d_nodes(d, tf):
    """M/L/C/Z path data (outlined Persian text) -> Illustrator nodes [anchor, in, out]"""
    subs = []; nodes = None
    for c, args in re.findall(r'([MLCZ])([^MLCZ]*)', d):
        P = [tuple(map(float, q.split(','))) for q in args.split()]
        if c == 'M': nodes = [[P[0], P[0], P[0]]]
        elif c == 'L': nodes.append([P[0], P[0], P[0]])
        elif c == 'C': nodes[-1][2] = P[0]; nodes.append([P[2], P[1], P[2]])
        else:
            if len(nodes) > 1 and math.dist(nodes[-1][0], nodes[0][0]) < 1e-3: nodes[0][1] = nodes[-1][1]; nodes.pop()
            subs.append(dict(closed=True, n=[[[round(v, 4) for v in tf(q)] for q in nd] for nd in nodes]))
    return subs
def conv_item(it, tf):
    if it['kind'] == 'path':
        if it.get('bez'): sub = d_nodes(it['d'], tf)
        elif it.get('st'): sub = arcfit.struct_bez(it['st'], tf)
        elif it.get('open_st'): sub = arcfit.struct_bez(it['open_st'], tf, closed=False)
        else: sub = poly_nodes(it['poly'][0], it['poly'][1], tf)
        return dict(k='p', name=it.get('name') or '', sub=sub, fill=COL.get(it['fill']), stroke=COL.get(it['stroke']),
                    sw=it['sw'], dash=list(it['dash']) if it['dash'] else None, op=it['op'], nz=bool(it.get('bez')))
    x, y = tf((it['x'], it['y']))
    return dict(k='t', x=round(x, 3), y=round(y, 3), s=it['txt'], size=it['size'], fill=COL.get(it['fill']), bold=it['weight'] == 'bold')
def conv_layer(l, tf):
    return dict(name=l['label'], locked=l['locked'], visible=l['visible'], clip=l['label'][:2] in ('02', '03', '04', '05', '06'),
                items=[conv_item(i, tf) for i in l['items']], subs=[conv_layer(s, tf) for s in l['subs']])
def write_jsx():
    sheet = lambda p: (float(p[0]) - OX, float(p[1]) - OY)
    layers = [conv_layer(l, sheet) for l in LAYERS]
    GAP = 80; y0 = H + GAP; boards = [dict(name='01 Master construction · برگه‌ی ساخت', rect=[0, 0, W, H])]; groups = []; x = 0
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
        e_ = eye or ink; g_ = COL[glint_of(HEX[e_], bgc)]
        its.append(dict(k='p', name='eye', sub=arcfit.struct_bez(ST['eye'], tf), fill=e_, stroke=None, sw=0, dash=None, op=1))
        its.append(dict(k='p', name='eye highlight', sub=arcfit.struct_bez(ST['glint'], tf), fill=g_, stroke=None, sw=0, dash=None, op=1))
        boards.append(dict(name=nm, rect=[x, y0, x + w_, y0 + h_])); groups.append(dict(name=nm, items=its)); x += w_ + GAP
    layers.append(dict(name='07 Final artwork · نسخه‌های نهایی', locked=False, visible=True, items=[],
                       subs=[dict(name=gq['name'], locked=False, visible=True, items=gq['items'], subs=[]) for gq in groups]))
    DATA = dict(W=W, H=H, layers=layers, boards=boards,
                colors=dict(ink=[11, 18, 32], aqua=[9, 183, 220], aquaText=[2, 116, 147], white=[255, 255, 255], grey=[138, 148, 166], red=[229, 72, 77], mist=[245, 247, 250]),
                swatch=dict(ink='Abziyar Ink', aqua='Abziyar Aqua', aquaText='Abziyar Aqua Text', mist='Abziyar Mist'))
    js = open(os.path.dirname(os.path.abspath(__file__)) + '/ai_template2.jsx').read().replace('/*DATA*/null', json.dumps(DATA, ensure_ascii=True, separators=(',', ':')))
    js = js.replace('/Users/danial/Documents/Project/Shrimp/brand/logo/master/abziyar-mark-master.ai', MAC + f'{FILE}.ai')
    js = js.replace('// Abziyar mark: builds', f'// Abziyar shrimp mark {TITLE}: builds')
    open(OUT + f'src/build_{FILE}_ai.jsx', 'w').write(js)
    return len(boards), len(js)

if __name__ == '__main__':
    write_all(); print('boards/jsx', write_jsx(), 'bounds', [round(v, 1) for v in bx], 'icon scale', round(SC, 4))
