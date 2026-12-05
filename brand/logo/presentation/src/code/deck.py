"""Abziyar logo presentation: 14 slides (1920 x 1080) as Illustrator artboards, Persian first with English secondary.
Writes SVG/PNG previews of every slide and the Illustrator build script (all text outlined, no fonts needed).
Usage: python3 deck.py [preview|jsx|all]"""
import os, sys, json, math, pickle, numpy as np, cairosvg
from kit import *
import kit
import fmaster5 as F
from typeset import fa_num

HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = '/mnt/project-files/abziyar/brand/logo/'
OUTP = '/mnt/project-files/abziyar/brand/logo/presentation/'
MAC = '/Users/danial/Documents/Project/Shrimp/brand/logo/presentation/'
ASSET = HERE + '/assets/'
FILE = 'abziyar-logo-presentation'
PHI = (1 + 5 ** .5) / 2
NSL = 14

# ---------- the current mark (Y7, eye back and up), exact arcs from fmaster5
MB = F.bx; MW_, MH_ = MB[2] - MB[0], MB[3] - MB[1]
MCX = (F.UN.centroid.x + (MB[0] + MB[2]) / 2) / 2; MCY = (F.UN.centroid.y + (MB[1] + MB[3]) / 2) / 2      # optical centre
def mark_tf(cx, cy, h):
    s = h / MH_; return (lambda p: (cx + (float(p[0]) - MCX) * s, cy + (float(p[1]) - MCY) * s)), s
def mark(cx, cy, h, body=INK, eye=AQ, name='Abziyar mark', tf=None):
    tf = tf or mark_tf(cx, cy, h)[0]
    its = [P(struct_sub(F.ST[k], tf), fill=body, name=k) for k in F.KEYS]
    its.append(P(struct_sub(F.ST['eye'], tf), fill=eye or body, name='eye'))
    return G(name, its)
def mark_outline(tf, color=INK, sw=1.2):
    return G('arc outlines', [P(struct_sub(F.ST[k], tf), stroke=color, sw=sw, name=k + ' outline') for k in F.KEYS + ['eye']])
def construction(tf, s, op=0.5, sw=1.0, dots=True, color=AQ):
    its = []
    for it in F.cons:
        st = it.get('st')
        if not st: continue
        r = st[0][0][1]
        if it['fill']:
            if dots: its.append(P(circ_sub(tf(st[0][0][0]), 2.2), fill=color, op=min(1, op + .25), name='centre'))
        else: its.append(P(struct_sub(st, tf), stroke=color, sw=sw, op=op, name='construction circle'))
    return G('construction circles', its)
def icon(x, y, size, sq=AQ, body=WHITE, eye=INK, full=False, name='Abziyar app icon'):
    k = size / 1024; tf = lambda p: (x + (F.TX + F.SC * float(p[0])) * k, y + (F.TY + F.SC * float(p[1])) * k)
    shape = rect(x, y, size, size, 0 if full else F.RC * k, fill=sq, name='icon shape')
    return G(name, [shape, mark(0, 0, 0, body, eye, tf=tf)])

# ---------- shared slide furniture
def header(num, en, title, sub=None, dark=False):
    its = [text(f'{num:02d} — {en}', 1800, 148, 15, 'en', 700, AQ if dark else AQT, 'right', 180),
           text(title, 1800, 232, 58, 'fa', 800, WHITE if dark else INK)]
    if sub: its.append(text(sub, 1800, 288, 25, 'fa', 400, GREY if dark else MUTED))
    return G('Header', its)
def footer(num, dark=False):
    c = GREY
    return G('Footer', [P([dict(closed=False, n=[[g((120, 984))] * 3, [g((1800, 984))] * 3])], stroke=('#1C2638' if dark else LINE), sw=1, name='footer rule'),
                        mark(0, 0, 0, c, c, tf=mark_tf(134, 1020, 22)[0], name='footer mark'),
                        text('ABZIYAR', 156, 1026, 13, 'en', 700, c, 'left', 220),
                        text('LOGO PRESENTATION', 252, 1026, 13, 'en', 500, c, 'left', 220),
                        text(f'{num:02d} / {NSL:02d}', 1800, 1026, 13, 'en', 600, c, 'right', 120)])
def bg(color): return rect(0, 0, SW, SH, fill=color, name='background', lock=True)
def card(x, y, w, h, fill=WHITE, r=24, stroke=None, sw=1, name='card'): return rect(x, y, w, h, r, fill=fill, stroke=stroke, sw=sw, name=name)
def pill(x_right, y, label, fill=INK, color=WHITE, size=16):
    w = twidth(label, size, 'fa', 600) + 32; h = size + 18
    return G('pill: ' + label, [rect(x_right - w, y, w, h, h / 2, fill=fill, name='pill'), text(label, x_right - 16, y + h / 2 + size * .36, size, 'fa', 600, color)])
def num_badge(cx, cy, n, fill=AQ, color=WHITE, r=22):
    return G('number', [circ((cx, cy), r, fill=fill), text(fa_num(n), cx, cy + r * .42, r * 1.05, 'fa', 700, color, 'center')])
def chevron(cx, cy, size=14, color=AQ):          # points left: the reading direction of a Persian deck
    return seg([(cx + size / 2, cy - size), (cx - size / 2, cy), (cx + size / 2, cy + size)], stroke=color, sw=3, cap=True, name='arrow')

# ---------- assets (raster sketches and photo)
def asset(name): return dict(local=ASSET + name, mac=MAC + 'assets/' + name)
def img(name, x, y, w, h): a = asset(name); return IMG(a['local'], a['mac'], x, y, w, h, name=name)
SVGS = {
    'v1': LOGO + 'master/production/abziyar-mark.svg', 'v2': LOGO + 'master-v2/production/abziyar-mark.svg',
    'y3': LOGO + 'finals/y3/production/abziyar-y3-line-primary.svg', 'y7': LOGO + 'finals/y7/production/abziyar-y7-icon-mark-on-white.svg',
    'i_y7': LOGO + 'finals/y7/production/abziyar-y7-icon-primary-icon.svg',
    'i_high': LOGO + 'finals/y7-eye-high/production/abziyar-y7-icon-eye-high-primary-icon.svg',
    'i_front': LOGO + 'finals/y7-eye-front/production/abziyar-y7-icon-eye-front-primary-icon.svg',
    'i_real': LOGO + 'finals/y7-eye-real/production/abziyar-y7-icon-eye-real-primary-icon.svg',
    'i_back': LOGO + 'finals/y7-eye-back/production/abziyar-y7-icon-eye-back-primary-icon.svg'}
SH_ = {k: svg_shapes(v) for k, v in SVGS.items()}
BAL = pickle.load(open(HERE + '/balanced.pkl', 'rb'))
def art(key, x, y, w, h, recolor=None, name=None):
    sh = SH_[key]; tf, s = fit_tf(bbox_of(sh), x, y, w, h); return svg_art(sh, tf, recolor, name or key)
def balanced_art(x, y, w, h):
    from shapely.ops import unary_union
    allg = unary_union(list(BAL.values())); tf, s = fit_tf(allg.bounds, x, y, w, h)
    its = [P(poly_sub(v.simplify(0.05), tf), fill=AQ if k == 'eye' else INK, eo=True, name=k) for k, v in BAL.items() if k != 'eye']
    its.append(P(poly_sub(BAL['eye'].simplify(0.05), tf), fill=AQ, eo=True, name='eye'))
    return G('refined concept A', its)

# ================= slides
SLIDES = []
def slide(fn): SLIDES.append(fn); return fn

@slide
def s01():
    tf, s = mark_tf(600, 540, 620)
    return [bg(INK),
            CLIP(0, 0, SW, SH, 0, [construction(tf, s, op=.13, sw=1.1, dots=False)], 'construction (faint)'),
            mark(600, 540, 620, WHITE, AQ),
            text('آبزیار', 1800, 512, 170, 'fa', 900, WHITE),
            text('Abziyar', 1800, 636, 44, 'en', 600, AQ, 'right', 30),
            rect(1736, 690, 64, 4, fill=AQ, name='rule'),
            text('معرفی لوگو', 1800, 774, 34, 'fa', 500, WHITE, op=.92),
            text('LOGO PRESENTATION', 1800, 816, 14, 'en', 700, GREY, 'right', 240),
            text('آبان ۱۴۰۵', 1800, 1006, 20, 'fa', 400, GREY)]

@slide
def s02():
    return [bg(WHITE), header(2, 'THE MARK', 'لوگو'), mark(960, 575, 600), footer(2)]

@slide
def s03():
    tf, s = mark_tf(500, 640, 420)
    its = [bg(MIST), header(3, 'THE IDEA', 'ایده: یک میگو، فقط از دایره'),
           card(120, 330, 760, 600),
           CLIP(120, 330, 760, 600, 24, [construction(tf, s, op=.35, sw=1)], 'construction'),
           mark(500, 640, 420)]
    pts = [('میگو، روشن و بی‌ابهام', 'سر، چشم، دو شاخک، پنج بند بدن، سه پا و دم بادبزنی؛ همه‌ی نشانه‌های یک میگو.',
            'Clearly a shrimp: head, eye, two antennae, five body plates, three legs and a tail fan.'),
           ('فقط از کمان دایره', 'هر لبه‌ی لوگو تکه‌ای از یک دایره است و تکه‌ها نرم به هم می‌رسند؛ هیچ گوشه‌ی تیزی ندارد.',
            'Every edge is a circle arc, and arcs meet smoothly. No sharp corners.'),
           ('یک مقیاس طلایی', 'اندازه‌ی همه‌ی دایره‌ها از یک نردبان طلایی می‌آید؛ برای همین همه‌ی بخش‌ها با هم هماهنگ‌اند.',
            'Every radius comes from one golden scale, so all parts belong together.')]
    y = 392
    for i, (h, b, e) in enumerate(pts):
        its.append(num_badge(1778, y - 10, i + 1))
        its.append(text(h, 1736, y, 30, 'fa', 700))
        ps, yl = para(b, 1736, y + 46, 22, 38, 720, fill=MUTED); its += ps
        its.append(text(e, 1736, yl + 36, 15, 'en', 500, GREY, 'right'))
        y = yl + 36 + 82
    return its + [footer(3)]

ANAT = [('چشم', 'Eye'), ('شاخک‌ها', 'Antennae'), ('سر', 'Head'), ('پنج بند بدن', 'Five body plates'), ('سه پا', 'Three legs'), ('دم بادبزنی', 'Tail fan')]
ANAT_AT = [None, (760, 300), (490, 432), (300, 600), (575, 548), (630, 760)]   # marker spots in mark units (eye: own rule)
@slide
def s04():
    cx, cy, h = 560, 650, 520; tf, s = mark_tf(cx, cy, h)
    its = [bg(WHITE), header(4, 'ANATOMY', 'از میگوی واقعی تا لوگو', 'مثل میگوی واقعی: چشم بالای سر، شاخک‌ها از جلوی سر، بدن جمع‌شده و دم بادبزنی.'),
           card(120, 340, 880, 610, fill=MIST), mark(cx, cy, h)]
    # numbered markers on the parts
    for i, at in enumerate(ANAT_AT):
        if at is None: p = tf((F.EYE_C[0] + 62, F.EYE_C[1] + 48)); its.append(seg([tf(F.EYE_C + np.array([F.EYE_R * .7, F.EYE_R * .7])), p], stroke=AQT, sw=2, cap=True, name='eye pointer'))
        else: p = tf(at)
        its.append(G('marker', [circ(p, 21, fill=WHITE), num_badge(p[0], p[1], i + 1, AQT, WHITE, 18)]))
    # photo
    pw = 760; ph = pw * 500 / 1083
    its += [CLIP(1040, 340, pw, ph, 24, [img('real-shrimp.jpg', 1040, 340, pw, ph)], 'real shrimp photo'),
            text('میگوی واقعی، از بغل. عکس قرینه شده تا جهتش با لوگو یکی باشد.', 1800, 340 + ph + 34, 17, 'fa', 400, MUTED),
            text('Photo: Pelagic, Wikimedia Commons, CC BY-SA 4.0', 1800, 340 + ph + 62, 12, 'en', 500, GREY, 'right')]
    # legend, two columns, right column first
    y0 = 340 + ph + 118
    for i, (fa_, en) in enumerate(ANAT):
        col, row = i // 3, i % 3; xr = 1800 - col * 380; y = y0 + row * 58
        its += [num_badge(xr - 16, y - 8, i + 1, AQT, WHITE, 16), text(fa_, xr - 44, y, 22, 'fa', 600), text(en, xr - 54 - twidth(fa_, 22, 'fa', 600), y, 14, 'en', 500, GREY, 'right')]
    return its + [footer(4)]

@slide
def s05():
    cx, cy, h = 620, 560, 700; tf, s = mark_tf(cx, cy, h)
    its = [bg(WHITE), rect(0, 0, 1260, SH, fill=MIST, name='panel'),
           CLIP(0, 0, 1260, SH, 0, [construction(tf, s, op=.55, sw=1.2)], 'construction circles'),
           mark(cx, cy, h),
           text(f'{5:02d} — CONSTRUCTION', 1800, 148, 15, 'en', 700, AQT, 'right', 180),
           text('ساختار', 1800, 232, 58, 'fa', 800),
           text('دایره‌هایی که لوگو را ساخته‌اند.', 1800, 288, 25, 'fa', 400, MUTED)]
    stats = [(fa_num(len(F.ARCS)), 'کمان دایره', 'circle arcs'), (fa_num(len(F.NS)), 'اندازه‌ی شعاع، همه روی یک نردبان', 'radii, one scale'),
             ('۰', 'گوشه‌ی تیز', 'sharp corners')]
    y = 470
    for n, l, e in stats:
        its += [text(n, 1800, y, 84, 'fa', 800, INK), text(l, 1800, y + 50, 22, 'fa', 400, MUTED), text(e, 1800, y + 80, 14, 'en', 500, GREY, 'right')]
        y += 190
    its.append(G('Footer', [text(f'{5:02d} / {NSL:02d}', 1800, 1026, 13, 'en', 600, GREY, 'right', 120)]))
    return its

@slide
def s06():
    its = [bg(WHITE), header(6, 'THE GOLDEN SCALE', 'نردبان طلایی', 'همه‌ی اندازه‌های لوگو از یک قاعده می‌آیند.')]
    # formula, right column
    fx = 1800; fy = 452
    d1 = 'R(n) = 81.03 × φ'; w1 = twidth(d1, 60, 'en', 500); w2 = twidth('n/4', 30, 'en', 600)
    its += [text(d1, fx - w2 - 4, fy, 60, 'en', 500, INK, 'right'), text('n/4', fx, fy - 30, 30, 'en', 600, AQT, 'right')]
    ps, yl = para('هر پله‌ی این نردبان ۱٫۱۲۸ برابر پله‌ی قبل است و هر چهار پله یک نسبت طلایی، یعنی ۱٫۶۱۸ برابر.', 1800, fy + 70, 22, 38, 560, fill=MUTED); its += ps
    rows = [('واحد فضای امن', 'R(0)'), ('چشم', 'R(−10)'), ('فاصله‌ی باریک بین تکه‌ها', 'R(−19)'), ('گردی گوشه‌های کنار چشم', 'R(−23)')]
    y = yl + 84
    its.append(text('کجا به کار رفته', 1800, y, 22, 'fa', 700)); y += 22
    for fa_, v in rows:
        its += [P([dict(closed=False, n=[[g((1240, y + 18))] * 3, [g((1800, y + 18))] * 3])], stroke=LINE, sw=1, name='row rule'),
                text(fa_, 1800, y + 60, 21, 'fa', 400, INK), text(v, 1240, y + 60, 20, 'en', 600, AQT, 'left')]
        y += 62
    # the ladder: one circle per golden jump, bottom-aligned
    ns = [-20, -16, -12, -8, -4, 0, 4]; Rr = [F.R(n) for n in ns]
    gap = 46; s = (1000 - gap * (len(ns) - 1)) / sum(2 * r for r in Rr); base = 860
    x = 120; prev = None
    for n, r in zip(ns, Rr):
        d = 2 * r * s; c = (x + d / 2, base - d / 2)
        its.append(circ(c, d / 2, fill=AQ if n == 0 else None, stroke=None if n == 0 else AQ, sw=2.5, op=1 if n == 0 else .9, name=f'R({n})'))
        its.append(text(f'R({n})'.replace('-', '−'), c[0], base + 40, 15, 'en', 600, INK if n == 0 else GREY, 'center'))
        if prev is not None: its.append(text('×φ', (prev + x) / 2 - gap / 2 + gap / 2, base - 8, 15, 'en', 600, AQT, 'center'))
        prev = x + d; x += d + gap
    its.append(text('هر دایره یک نسبت طلایی بزرگ‌تر از دایره‌ی قبلی است.', 120 + 1000, base + 96, 18, 'fa', 400, MUTED))
    return its + [footer(6)]

@slide
def s07():
    its = [bg(MIST), header(7, 'HOW IT WAS BUILT', 'از اتود تا لوگوی دقیق', 'اتودِ انتخاب‌شده قدم به قدم دقیق شد، بی‌آنکه حسش عوض شود.')]
    steps = [('اتود', 'اتود Y7 از میان ۱۲ ترکیب انتخاب شد.', 'The chosen sketch'),
             ('ردگیری دقیق', 'لبه‌ی هر تکه با دقت زیر یک پیکسل ردگیری شد.', 'Every edge traced, sub-pixel'),
             ('بازسازی با کمان', 'هر تکه دوباره با کمان‌های دایره‌ی پیوسته ساخته شد.', 'Rebuilt from tangent circle arcs'),
             ('اندازه‌های طلایی', 'شعاع‌ها روی نردبان طلایی نشستند و چشم جای واقعی‌اش را گرفت.', 'Radii on the golden scale')]
    cw, ch, gap, y = 390, 470, 40, 336; vw, vh = 350, 290
    for i, (t_, d_, e_) in enumerate(steps):
        x = 1800 - cw - i * (cw + gap); vx, vy = x + 20, y + 20
        its.append(card(x, y, cw, ch))
        if i == 0:
            vis = [rect(vx, vy, vw, vh, fill=WHITE), img('y7-sketch.png', vx + (vw - vh) / 2, vy, vh, vh)]
        elif i == 1:
            k = vh / 1024; ox = vx + (vw - vh) / 2
            tr = [img('y7-sketch.png', ox, vy, vh, vh)]
            tr.append(rect(ox, vy, vh, vh, fill=WHITE, op=.72, name='veil'))
            for key, rings in F.TRACE.items():
                for Pt in rings:
                    pts = [(ox + p[0] * k, vy + p[1] * k) for p in Pt[::3]] + [(ox + Pt[0][0] * k, vy + Pt[0][1] * k)]
                    tr.append(seg(pts, stroke=RED, sw=1.3, name='trace ' + key))
            vis = [rect(vx, vy, vw, vh, fill=WHITE)] + tr
        elif i == 2:
            tf, s = mark_tf(vx + vw / 2, vy + vh / 2 + 4, 250)
            vis = [rect(vx, vy, vw, vh, fill=WHITE), construction(tf, s, op=.3, sw=.8, dots=False), mark_outline(tf, INK, 1.4)]
            jts = [P(circ_sub(tf(j), 2.4), fill=AQ, name='joint') for k_, js in F.JOINTS.items() for j in js]
            vis.append(G('arc joints', jts))
        else:
            vis = [rect(vx, vy, vw, vh, fill=WHITE), mark(vx + vw / 2, vy + vh / 2 + 4, 250)]
        its.append(CLIP(vx, vy, vw, vh, 16, vis, f'step {i + 1} visual'))
        ty = vy + vh + 50
        its += [num_badge(x + cw - 38, ty - 9, i + 1, AQ, WHITE, 17), text(t_, x + cw - 66, ty, 24, 'fa', 700)]
        ps, yl = para(d_, x + cw - 20, ty + 38, 18, 30, cw - 40, fill=MUTED); its += ps
        its.append(text(e_, x + cw - 20, yl + 30, 13, 'en', 500, GREY, 'right'))
        if i < 3: its.append(chevron(x - gap / 2, y + 20 + vh / 2))
    its.append(text('فاصله‌ی میانگین لوگو با اتود فقط ۰٫۴ پیکسل است، در اتودی به اندازه‌ی ۱۰۲۴ پیکسل؛ یعنی شکل همان است که پسندیده شد.', 960, 900, 20, 'fa', 500, INK, 'center'))
    return its + [footer(7)]

@slide
def s08():
    its = [bg(WHITE), header(8, 'THE EYE', 'چشم: ساده، بالای سر', 'مثل میگوی واقعی، چشم بالای سر و عقب‌تر از نوک نشسته است.')]
    # big zoom on the head
    bx_, by_, bw_, bh_ = 120, 340, 1000, 610; s = 2.15
    cxm, cym = 650, 345                                        # mark point at the card centre
    tf = lambda p: (bx_ + bw_ / 2 + (float(p[0]) - cxm) * s, by_ + bh_ / 2 + (float(p[1]) - cym) * s)
    E = tf(F.EYE_C); r = F.EYE_R * s; rg = (F.EYE_R + F.GAP) * s
    vis = [rect(bx_, by_, bw_, bh_, fill=MIST), mark(0, 0, 0, tf=tf)]
    def callout(p_from, p_to, label, sub, align):
        out = [seg([p_from, p_to], stroke=INK, sw=1.6, cap=True, name='leader'), circ(p_from, 4.5, fill=INK)]
        tw = max(twidth(label, 18, 'en', 700), twidth(sub, 17, 'fa', 500)) + 36
        x0 = p_to[0] if align == 'left' else p_to[0] - tw
        out += [rect(x0, p_to[1] - 32, tw, 64, 14, fill=WHITE, stroke=LINE, sw=1, name='label'),
                text(label, x0 + tw - 18, p_to[1] - 6, 18, 'en', 700, AQT, 'right'), text(sub, x0 + tw - 18, p_to[1] + 21, 17, 'fa', 500, INK)]
        return G('callout ' + label, out)
    a = math.radians(-35); pe = (E[0] + r * math.cos(a), E[1] + r * math.sin(a))
    vis.append(seg([E, pe], stroke=WHITE, sw=2, cap=True, name='eye radius'))
    vis.append(callout((E[0] + r * .55 * math.cos(a), E[1] + r * .55 * math.sin(a)), (E[0] + 250, E[1] - 150), 'R(−10)', 'اندازه‌ی چشم', 'left'))
    b = math.radians(200); pg = (E[0] + (r + rg) / 2 * math.cos(b), E[1] + (r + rg) / 2 * math.sin(b))
    vis.append(callout(pg, (E[0] - 230, E[1] - 170), 'R(−19)', 'حلقه‌ی باریک دور چشم', 'right'))
    # fillet: the lowest corner where the ring meets the head outline
    best = None
    for c_, rr, a0, sw in F.ST['head'][0]:
        if abs(rr - F.FIL) < 1e-6:
            m = a0 + sw / 2; q = c_ + rr * np.array([math.cos(m), math.sin(m)])
            dq = np.linalg.norm(q - F.EYE_C)
            if dq < 3 * (F.EYE_R + F.GAP) and q[0] > F.EYE_C[0] and (best is None or dq < np.linalg.norm(best - F.EYE_C)): best = q
    if best is not None:
        pf = tf(best); vis.append(callout(pf, (pf[0] + 170, pf[1] + 190), 'R(−23)', 'گردی گوشه‌ها', 'left'))
    its.append(CLIP(bx_, by_, bw_, bh_, 24, vis, 'eye zoom'))
    notes = [('جای چشم', 'حدود یک‌چهارم طول سر عقب‌تر از نوک، روی لبه‌ی بالای سر.'),
             ('یک دایره‌ی ساده', 'بدون برق و جزئیات اضافه؛ در اندازه‌ی کوچک هم خوانا می‌ماند.'),
             ('حلقه‌ی باریک', 'فاصله‌ی دور چشم همان فاصله‌ی باریکی است که بین بندهای بدن هست.')]
    y = 400
    for i, (h_, b_) in enumerate(notes):
        its += [num_badge(1778, y - 10, i + 1), text(h_, 1736, y, 28, 'fa', 700)]
        ps, yl = para(b_, 1736, y + 44, 21, 36, 560, fill=MUTED); its += ps; y = yl + 110
    return its + [footer(8)]

@slide
def s09():
    its = [bg(WHITE), header(9, 'CLEAR SPACE & SIZE', 'فضای امن و کوچک‌ترین اندازه')]
    cx, cy, h = 560, 640, 330; tf, s = mark_tf(cx, cy, h)
    x0, y0 = tf((MB[0], MB[1])); x1, y1 = tf((MB[2], MB[3])); X = F.X * s
    its += [card(120, 340, 880, 610, fill=MIST),
            rect(x0 - X, y0 - X, x1 - x0 + 2 * X, y1 - y0 + 2 * X, fill=WHITE, name='clear space'),
            rect(x0 - X, y0 - X, x1 - x0 + 2 * X, y1 - y0 + 2 * X, stroke=AQ, sw=1.6, dash=[8, 6], name='clear space edge'),
            rect(x0, y0, x1 - x0, y1 - y0, stroke=AQ, sw=1, op=.6, name='mark bounds'),
            mark(cx, cy, h)]
    for (px, py) in [(x0 - X, y0 - X), (x1, y0 - X), (x0 - X, y1), (x1, y1)]:        # an X-square in every corner
        its += [rect(px, py, X, X, fill=AQ, op=.16, name='X'), text('X', px + X / 2, py + X / 2 + 7, 20, 'en', 700, AQT, 'center')]
    its += [text('دور لوگو دست‌کم به اندازه‌ی X خالی بماند.', 980, 905, 19, 'fa', 500, INK),
            text('X = R(0)', 140, 905, 17, 'en', 600, AQT, 'left')]
    # minimum sizes
    its += [text('کوچک‌ترین اندازه‌ها', 1800, 400, 28, 'fa', 700), text('Minimum sizes, shown at real size', 1800, 432, 14, 'en', 500, GREY, 'right')]
    sizes = [96, 64, 48, 32, 24]; base = 600; x = 1800
    for sz in sizes:
        its += [icon(x - sz, base - sz, sz), text(f'{sz}', x - sz / 2, base + 30, 14, 'en', 600, GREY, 'center')]; x -= sz + 34
    its.append(text('آیکن اپ، اندازه به پیکسل', 1800, base + 72, 18, 'fa', 500, MUTED))
    base2 = 820; x = 1800
    for sz in [64, 48, 32, 24]:
        w_ = sz * MW_ / MH_; its += [mark(x - w_ / 2, base2 - sz / 2, sz), text(f'{sz}', x - w_ / 2, base2 + 30, 14, 'en', 600, GREY, 'center')]; x -= w_ + 40
    its.append(text('لوگو، ارتفاع به پیکسل؛ کوچک‌تر از ۲۴ پیکسل به کار نرود.', 1800, base2 + 72, 18, 'fa', 500, MUTED))
    return its + [footer(9)]

@slide
def s10():
    its = [bg(WHITE), header(10, 'COLOUR', 'رنگ‌ها', 'دو رنگ اصلی کنار سفید؛ ساده و آرام، مثل آب.')]
    sw = [('آبی آبزیار', 'Abziyar Aqua', AQ, INK, '#09B7DC', '9 · 183 · 220'),
          ('سرمه‌ای آبزیار', 'Abziyar Ink', INK, WHITE, '#0B1220', '11 · 18 · 32'),
          ('سفید', 'White', WHITE, INK, '#FFFFFF', '255 · 255 · 255')]
    w, h, gap, y = 533, 430, 40, 340
    for i, (fa_, en, col, tc, hx, rgb) in enumerate(sw):
        x = 1800 - w - i * (w + gap)
        its += [rect(x, y, w, h, 24, fill=col, stroke=LINE if col == WHITE else None, sw=1.5, name='swatch ' + en),
                text(fa_, x + w - 36, y + h - 150, 34, 'fa', 800, tc), text(en, x + w - 36, y + h - 112, 16, 'en', 600, tc, 'right', 40, op=.8),
                text(hx, x + 36, y + h - 74, 24, 'en', 700, tc, 'left', 40), text('RGB  ' + rgb, x + 36, y + h - 40, 15, 'en', 500, tc, 'left', 20, op=.8)]
    y2 = 850
    sup = [('آبی متن', 'برای نوشته‌ی آبی روی سفید', AQT, '#027493'), ('مه', 'پس‌زمینه‌ی روشن', MIST, '#F5F7FA')]
    for i, (fa_, d_, col, hx) in enumerate(sup):
        xr = 1800 - i * 600
        its += [rect(xr - 56, y2 - 6, 56, 56, 14, fill=col, stroke=LINE, sw=1, name='chip'), text(fa_, xr - 76, y2 + 18, 22, 'fa', 700),
                text(d_, xr - 76, y2 + 48, 17, 'fa', 400, MUTED), text(hx, xr - 90 - twidth(fa_, 22, 'fa', 700), y2 + 18, 16, 'en', 600, GREY, 'right')]
    return its + [footer(10)]

@slide
def s11():
    its = [bg(MIST), header(11, 'VERSIONS', 'نسخه‌های رنگی')]
    tiles = [('آیکن اصلی', 'Primary app icon', WHITE, lambda x, y, s: icon(x - s / 2, y - s / 2, s)),
             ('آیکن روی سرمه‌ای', 'App icon on ink', WHITE, lambda x, y, s: icon(x - s / 2, y - s / 2, s, INK, WHITE, AQ)),
             ('لوگو روی سفید', 'Mark on white', WHITE, lambda x, y, s: mark(x, y, s)),
             ('تک‌رنگ سرمه‌ای', 'One colour, ink', WHITE, lambda x, y, s: mark(x, y, s, INK, INK)),
             ('تک‌رنگ سفید روی آبی', 'One colour, white on aqua', AQ, lambda x, y, s: mark(x, y, s, WHITE, WHITE)),
             ('لوگو روی سرمه‌ای', 'Mark on ink', INK, lambda x, y, s: mark(x, y, s, WHITE, AQ))]
    w, h, gap = 540, 296, 30
    for i, (fa_, en, tb, draw) in enumerate(tiles):
        col, row = i % 3, i // 3; x = 1800 - w - col * (w + gap); y = 336 + row * (h + gap)
        dark = tb in (INK, AQ)
        its += [rect(x, y, w, h, 24, fill=tb, name='tile'), draw(x + w / 2, y + 118, 168),
                text(fa_, x + w - 28, y + h - 24, 19, 'fa', 600, WHITE if dark else INK),
                text(en, x + 28, y + h - 24, 13, 'en', 500, WHITE if dark else GREY, 'left', op=.85 if dark else 1)]
    return its + [footer(11)]

@slide
def s12():
    its = [bg(WHITE), header(12, 'THE JOURNEY', 'مسیر طراحی', 'نسخه‌هایی که پسندیده، تأیید یا انتخاب شدند تا به لوگوی امروز رسیدیم.')]
    w, h, gap = 540, 296, 30; vw, vh = 250, 256
    cards = [('نسخه‌ی اول', 'سبکش پسندیده شد، ولی بیشتر شبیه ماهی بود.', 'نقطه‌ی شروع', LINE, INK, lambda x, y: [art('v1', x + 24, y + 24, vw - 48, vh - 48)]),
             ('از ماهی به میگو', 'شاخک‌ها، پاها و دم میگو به همان سبک اضافه شد.', 'قدم بعدی', LINE, INK, lambda x, y: [art('v2', x + 24, y + 24, vw - 48, vh - 48)]),
             ('نسخه‌ی پالایش‌شده', 'نرم‌تر و تمیزتر شد؛ تأیید شد و به‌عنوان مفهوم A کنار ماند.', 'تأییدشده', INK, WHITE, lambda x, y: [balanced_art(x + 24, y + 24, vw - 48, vh - 48)]),
             ('مسیرهای تازه', 'از ۴۸ اتود تازه با مسیرهای دیگر، این دو پسندیده شدند.', 'پسندیده', AQ, INK,
              lambda x, y: [img('i1.png', x + 4, y + 66, 120, 120), img('g1.png', x + 126, y + 66, 120, 120)]),
             ('ترکیب دو مسیر', 'جزئیات دو مسیر در خود شکل ترکیب شد؛ از ۱۲ ترکیب، این دو انتخاب شدند.', 'انتخاب‌شده', AQ, INK,
              lambda x, y: [img('y3-sketch.png', x + 4, y + 66, 120, 120), img('y7-sketch.png', x + 126, y + 66, 120, 120)]),
             ('نسخه‌های دقیق', 'هر دو اتود با کمان دایره و نردبان طلایی دقیق شدند.', 'Y3 و Y7', AQ, INK,
              lambda x, y: [art('y3', x + 12, y + 70, 112, 112), art('y7', x + 130, y + 70, 112, 112)])]
    for i, (t_, d_, p_, pf, pc, draw) in enumerate(cards):
        col, row = i % 3, i // 3; x = 1800 - w - col * (w + gap); y = 336 + row * (h + gap)
        its += [rect(x, y, w, h, 24, fill=MIST, name='card'), rect(x + 20, y + 20, vw, vh, 16, fill=WHITE, name='visual')]
        its += draw(x + 20, y + 20)
        tx = x + w - 28
        its += [text(fa_num(i + 1).rjust(2, '۰'), tx, y + 64, 30, 'fa', 800, AQT), text(t_, tx, y + 112, 24, 'fa', 700)]
        ps, yl = para(d_, tx, y + 150, 17, 29, w - vw - 76, fill=MUTED); its += ps
        its.append(pill(tx, y + h - 64, p_, pf, pc, 15))
    return its + [footer(12)]

EYES = [('i_y7', 'اتود Y7', 'چشم وسط سر بود.', None), ('i_high', 'چشم بالاتر', 'فقط بالاتر رفت؛ کنار گذاشته شد.', 'کنار گذاشته شد'),
        ('i_front', 'جلوی سر', 'از عکس میگو یاد گرفتیم، ولی زیادی جلو، روی نوک بود.', None),
        ('i_real', 'مثل عکس', 'هنوز نزدیک نوک بود و برق سفید داشت.', None),
        ('i_back', 'عقب‌تر و بالاتر', 'روی لبه‌ی بالای سر؛ یک دایره‌ی ساده، بدون برق.', 'نسخه‌ی فعلی')]
@slide
def s13():
    its = [bg(MIST), header(13, 'THE EYE, STEP BY STEP', 'چشم، قدم به قدم', 'جای چشم چند بار عوض شد تا مثل میگوی واقعی شود.')]
    w, gap, y, h = 312, 30, 340, 560; vs = 272
    for i, (key, t_, d_, p_) in enumerate(EYES):
        x = 1800 - w - i * (w + gap); last = i == len(EYES) - 1
        its.append(rect(x, y, w, h, 24, fill=WHITE, stroke=AQ if last else None, sw=3, name='card'))
        sh = SH_[key]; hb = sh[2]['bbox']                      # path 2 = head of the icon
        k = vs / ((hb[2] - hb[0]) * 1.02); cxh = hb[0] + (hb[2] - hb[0]) * .5; cyh = hb[1] + (hb[3] - hb[1]) * .56
        vx, vy = x + 20, y + 20
        tf = lambda p, k=k, cxh=cxh, cyh=cyh, vx=vx, vy=vy: (vx + vs / 2 + (p[0] - cxh) * k, vy + vs / 2 + (p[1] - cyh) * k)
        its.append(CLIP(vx, vy, vs, vs, 16, [rect(vx, vy, vs, vs, fill=AQ), svg_art(sh, tf, name=key)], 'head zoom ' + key))
        ty = vy + vs + 56
        its += [text(fa_num(i + 1).rjust(2, '۰'), x + w - 22, ty, 26, 'fa', 800, AQT), text(t_, x + w - 22, ty + 44, 24, 'fa', 700)]
        ps, yl = para(d_, x + w - 22, ty + 82, 18, 30, w - 44, fill=MUTED); its += ps
        if p_: its.append(pill(x + w - 22, y + h - 66, p_, AQ if last else LINE, INK, 15))
        if i < len(EYES) - 1: its.append(chevron(x - gap / 2, vy + vs / 2, 10))
    return its + [footer(13)]

@slide
def s14():
    return [bg(AQ), mark(960, 470, 430, WHITE, INK),
            text('آبزیار', 960, 820, 96, 'fa', 900, WHITE, 'center'),
            text('Abziyar', 960, 880, 30, 'en', 600, INK, 'center', 40)]

# ================= board layout (right to left, one row per section)
SECTIONS = [('معرفی', 'INTRODUCTION', [1, 2, 3, 4]), ('ساختار', 'CONSTRUCTION', [5, 6, 7, 8]), ('کاربرد', 'IN USE', [9, 10, 11]), ('مسیر طراحی', 'THE JOURNEY', [12, 13, 14])]
NAMES = ['کاور · Cover', 'لوگو · The mark', 'ایده · The idea', 'آناتومی · Anatomy', 'ساختار · Construction', 'نردبان طلایی · Golden scale',
         'روش ساخت · How it was built', 'چشم · The eye', 'فضای امن و اندازه · Clear space & size', 'رنگ‌ها · Colour', 'نسخه‌های رنگی · Versions',
         'مسیر طراحی · Journey', 'چشم، قدم به قدم · The eye, step by step', 'پایان · Close']
GX, GY = 200, 460
def origin(n):
    for r, (_, _, ns) in enumerate(SECTIONS):
        if n in ns: c = ns.index(n); return (-c * (SW + GX), r * (SH + GY))
def build():
    slides = []
    for i, fn in enumerate(SLIDES):
        o = origin(i + 1); kit.OFF[0], kit.OFF[1] = o
        slides.append(dict(n=i + 1, name=f'{i + 1:02d} {NAMES[i]}', origin=o, items=[x for x in fn() if x]))
    kit.OFF[0] = kit.OFF[1] = 0
    labels = []
    for r, (fa_, en, ns) in enumerate(SECTIONS):
        y = r * (SH + GY) - 120
        labels += [text(f'{fa_num(r + 1)} · {fa_}', SW, y, 64, 'fa', 800, '#C5CDD8'), text(en, SW - twidth(f'{fa_num(r + 1)} · {fa_}', 64, 'fa', 800) - 30, y, 22, 'en', 700, '#C5CDD8', 'right', 200)]
    return slides, labels

def previews(slides, scale=0.5, only=None):
    os.makedirs(HERE + '/prev', exist_ok=True)
    for s in slides:
        if only and s['n'] not in only: continue
        kit._cid[0] = 0
        doc = svg_doc(s['items'], (s['origin'][0], s['origin'][1], SW, SH))
        cairosvg.svg2png(bytestring=doc.encode(), write_to=HERE + f'/prev/s{s["n"]:02d}.png', output_width=int(SW * scale))

def write_jsx(slides, labels):
    colors = {}
    layers = [dict(name=s['name'], items=[jsx_item(it, colors) for it in s['items']]) for s in slides]
    lab = dict(name='00 Section titles (canvas only) · عنوان بخش‌ها', items=[jsx_item(it, colors) for it in labels])
    boards = [dict(name=s['name'], rect=[s['origin'][0], s['origin'][1], s['origin'][0] + SW, s['origin'][1] + SH]) for s in slides]
    swatch = {INK: 'Abziyar Ink', AQ: 'Abziyar Aqua', AQT: 'Abziyar Aqua Text', MIST: 'Abziyar Mist'}
    DATA = dict(W=SW, H=SH, boards=boards, layers=layers, labels=lab, colors=colors, swatch={k: v for k, v in swatch.items() if k in colors},
                out=MAC + FILE + '.ai')
    js = open(HERE + '/deck_template.jsx').read().replace('/*DATA*/null', json.dumps(DATA, ensure_ascii=True, separators=(',', ':')))
    os.makedirs(OUTP + 'src', exist_ok=True)
    open(OUTP + f'src/build_{FILE}_ai.jsx', 'w').write(js)
    return len(js)

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'preview'
    only = [int(a) for a in sys.argv[2:]] or None
    slides, labels = build()
    if mode in ('preview', 'all'): previews(slides, only=only)
    if mode in ('jsx', 'all'): print('jsx bytes', write_jsx(slides, labels))
