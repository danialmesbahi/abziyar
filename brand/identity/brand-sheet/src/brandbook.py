import sys, os, re, math, random
sys.path.insert(0, '.')
from see import d_of
from lock import MARK, MVX, MVY, MVW, MVH
import t35, geo43
from page43 import fitK

INK = '#0B1220'; AQ = '#09B7DC'; AQT = '#027493'; DEEP = '#0A3A52'; A950 = '#0A2435'
SL = {0: '#FFFFFF', 50: '#F5F7FA', 100: '#EEF1F5', 200: '#E2E7ED', 300: '#CBD3DC', 400: '#9AA5B4', 500: '#667283',
      600: '#525D6C', 700: '#3A4452', 800: '#252D39', 900: '#151B25', 950: '#0B1220'}
AQS = {50: '#E9FBFE', 100: '#CCF5FF', 200: '#A0ECFF', 300: '#5ADAFA', 400: '#09B7DC', 500: '#08A0C4', 600: '#0589AA',
       700: '#027493', 800: '#0C5672', 900: '#0A3A52', 950: '#0A2435'}
FAD = '۰۱۲۳۴۵۶۷۸۹'
def fa(n): return ''.join(FAD[int(c)] if c.isdigit() else c for c in str(n))

# ---------------- geometry ----------------
EN_I, EN_Q, CAPS = t35.build((150, 55, 24))
B = dict(lean=0, dstyle='pill', pl=2.1, softx=(41.03, 17.90), dbot=True)
K0 = fitK(462, **B)
FA_I, FA_Q, ALEF = geo43.word(K=K0, **dict(B, dax=0, yflush=True, T=304))
EB = EN_I.union(EN_Q).bounds
FB = FA_I.union(FA_Q).bounds
MARK_BODY = re.sub(r'<title>.*?</title>', '', MARK).replace('#0B1220', 'var(--ink,#0B1220)').replace('#09B7DC', 'var(--eye,#09B7DC)')
MW = MVW / MVH  # mark width per unit height

def sym(id_, I, Q, b):
    return (f'<symbol id="{id_}" viewBox="{b[0]:.1f} {b[1]:.1f} {b[2]-b[0]:.1f} {b[3]-b[1]:.1f}" overflow="visible">'
            f'<path d="{d_of(I)}" fill="var(--ink,#0B1220)" fill-rule="evenodd"/><path d="{d_of(Q)}" fill="var(--dot,var(--eye,#09B7DC))"/></symbol>')
DEFS = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
        f'<symbol id="mk" viewBox="{MVX} {MVY} {MVW} {MVH}" overflow="visible">{MARK_BODY}</symbol>'
        + sym('en', EN_I, EN_Q, EB) + sym('fa', FA_I, FA_Q, FB) + '</defs></svg>')

def u_mark(x, y, H):
    return f'<use href="#mk" x="{x:.2f}" y="{y:.2f}" width="{MW*H:.2f}" height="{H:.2f}"/>'
def u_en(x, base, cap):
    k = cap / CAPS; return f'<use href="#en" x="{x:.2f}" y="{base+EB[1]*k:.2f}" width="{(EB[2]-EB[0])*k:.2f}" height="{(EB[3]-EB[1])*k:.2f}"/>', (EB[2]-EB[0])*k
def u_fa(x, base, alef):
    k = alef / ALEF; return f'<use href="#fa" x="{x:.2f}" y="{base+FB[1]*k:.2f}" width="{(FB[2]-FB[0])*k:.2f}" height="{(FB[3]-FB[1])*k:.2f}"/>', (FB[2]-FB[0])*k
def svg(w, h, body, style='', cls='', pad=0, label=''):
    st = f' style="{style}"' if style else ''
    c = f' class="{cls}"' if cls else ''
    al = f' role="img" aria-label="{label}"' if label else ' aria-hidden="true"'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad:.1f} {-pad:.1f} {w+2*pad:.1f} {h+2*pad:.1f}"{c}{st}{al}>{body}</svg>'
def colors(ink=INK, eye=AQ, dot=None):
    return f'--ink:{ink};--eye:{eye};' + (f'--dot:{dot};' if dot else '')

# ---------------- lockups (mark height H) ----------------
def lock_en(H=200):
    cap = H * .30; m = u_mark(0, 0, H); x = MW*H + .30*H; t, w = u_en(x, H/2 + cap/2, cap)
    return m + t, x + w, H
def lock_fa(H=200):
    al = H * .33; k = al / ALEF
    cy = (-ALEF/2) * .85 + ((FB[1]+FB[3])/2) * .15
    base = H/2 - cy*k; x = MW*H + .30*H; t, w = u_fa(x, base, al)
    return u_mark(0, 0, H) + t, x + w, H
def lock_bi(H=200):
    W = H * 1.95
    al = W / ((FB[2]-FB[0]) / ALEF); cap = W / ((EB[2]-EB[0]) / CAPS)
    fa_top = (FB[1]/ALEF)*al; fa_bot = (FB[3]/ALEF)*al; gap = H*.13
    blk = (fa_bot - fa_top) + gap + cap
    top = H/2 - blk/2; fbase = top - fa_top; ebase = fbase + fa_bot + gap + cap
    x = MW*H + .30*H
    t1, _ = u_fa(x, fbase, al); t2, _ = u_en(x, ebase, cap)
    return u_mark(0, 0, H) + t1 + t2, x + W, H
def stack(kind, H=200):
    mw = MW*H
    if kind == 'en':
        cap = H*.30; w = (EB[2]-EB[0])/CAPS*cap; W = max(w, mw)
        t, _ = u_en((W-w)/2, H + H*.30 + cap, cap); return u_mark((W-mw)/2, 0, H) + t, W, H + H*.30 + cap
    al = H*.33; w = (FB[2]-FB[0])/ALEF*al; W = max(w, mw)
    top = (FB[1]/ALEF)*al; bot = (FB[3]/ALEF)*al
    base = H + H*.26 - top
    t, _ = u_fa((W-w)/2, base, al); return u_mark((W-mw)/2, 0, H) + t, W, base + bot

def lock_svg(fn, style='', pad=24, label='', **kw):
    b, w, h = fn(**kw); return svg(w, h, b, style=style, pad=pad, label=label)

# ---------------- construction: mark ----------------
def arcs_of_mark():
    circles = []; outlines = []
    for d in re.findall(r'd="([^"]*)"', MARK):
        outlines.append(d)
        toks = re.findall(r'[MAZ]|-?\d+\.?\d*', d); i = 0; p = None
        while i < len(toks):
            t = toks[i]
            if t == 'M': p = (float(toks[i+1]), float(toks[i+2])); i += 3
            elif t == 'A':
                r = float(toks[i+1]); fa_, fs = int(toks[i+4]), int(toks[i+5]); q = (float(toks[i+6]), float(toks[i+7]))
                x1p, y1p = (p[0]-q[0])/2, (p[1]-q[1])/2
                num = r*r - x1p*x1p - y1p*y1p; den = x1p*x1p + y1p*y1p
                co = math.sqrt(max(0, num/den)) if den > 0 else 0
                if fa_ == fs: co = -co
                cx = co*y1p + (p[0]+q[0])/2; cy = -co*x1p + (p[1]+q[1])/2
                circles.append((round(cx, 1), round(cy, 1), round(r, 1))); p = q; i += 8
            else: i += 1
    return sorted(set(circles), key=lambda c: -c[2]), outlines
def construction_mark():
    cs, outl = arcs_of_mark()
    pad = 60; x0, y0, w, h = MVX-pad, MVY-pad, MVW+2*pad, MVH+2*pad
    g = []
    # golden grid lines
    phi = (1+5**.5)/2
    for f in (0, 1/phi**2, 1/phi, 1):
        X = MVX + MVW*f; Y = MVY + MVH*f
        g.append(f'<line x1="{X:.1f}" y1="{y0}" x2="{X:.1f}" y2="{y0+h}" class="cg"/>')
        g.append(f'<line x1="{x0}" y1="{Y:.1f}" x2="{x0+w}" y2="{Y:.1f}" class="cg"/>')
    for cx, cy, r in cs:
        if 14 < r < 420: g.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" class="cc"/>')
    for d in outl: g.append(f'<path d="{d}" class="co"/>')
    body = f'<g>{"".join(g)}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {w} {h}" class="cons" aria-hidden="true"><defs><clipPath id="cm"><rect x="{x0}" y="{y0}" width="{w}" height="{h}"/></clipPath></defs><g clip-path="url(#cm)">{body}</g></svg>', len([c for c in cs if 14 < c[2] < 420])

# ---------------- construction: logotypes ----------------
def cons_word(kind):
    if kind == 'en':
        I, Q, b, top = EN_I, EN_Q, EB, CAPS
        lines = [(0, 'baseline', 'خط کرسی'), (-CAPS, 'cap height', 'ارتفاع حروف')]
    else:
        I, Q, b, top = FA_I, FA_Q, FB, ALEF
        lines = [(0, 'baseline', 'خط کرسی'), (-ALEF, 'alef height', 'ارتفاع الف'), (-304, 'tooth height', 'ارتفاع دندانه'), (180, 'descender', 'خط پایین')]
    padx, pady, lab = 90, 140, 470
    x0, y0 = b[0]-padx-lab, b[1]-pady; w = b[2]-b[0]+2*padx+lab; h = b[3]-b[1]+2*pady
    g = []
    for y, en, fa_ in lines:
        g.append(f'<line x1="{x0}" y1="{y}" x2="{x0+w}" y2="{y}" class="ln"/>')
        g.append(f'<text x="{x0+10}" y="{y-16}" class="lt" direction="ltr" text-anchor="start">{en}</text>')
    g.append(f'<path d="{d_of(I)}" class="wf" fill-rule="evenodd"/><path d="{d_of(Q)}" class="wd"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {w:.0f} {h:.0f}" class="consw" aria-hidden="true">{"".join(g)}</svg>'

# ---------------- patterns ----------------
def pat_eye():
    W, H, s = 640, 400, 26; g = [f'<rect width="{W}" height="{H}" fill="{INK}"/>']
    rnd = random.Random(7)
    for j in range(int(H/s)+1):
        for i in range(int(W/s)+1):
            x, y = i*s + 13, j*s + 13
            d = math.hypot(x-470, y-150)
            if rnd.random() < max(0, .55 - d/700) or (i, j) in ((17, 5), (20, 8), (14, 9)):
                g.append(f'<circle cx="{x}" cy="{y}" r="4.6" fill="{AQ}"/>')
            else:
                g.append(f'<circle cx="{x}" cy="{y}" r="1.6" fill="{SL[700]}"/>')
    return svg(W, H, ''.join(g))
def pat_ripple():
    W, H = 640, 400; g = [f'<rect width="{W}" height="{H}" fill="{DEEP}"/>']
    for (cx, cy, n, a) in ((180, 300, 14, .55), (520, 90, 11, .35)):
        for k in range(1, n+1):
            g.append(f'<circle cx="{cx}" cy="{cy}" r="{k*26}" fill="none" stroke="{AQ}" stroke-opacity="{a*(1-k/(n+2)):.2f}" stroke-width="1.4"/>')
        g.append(f'<circle cx="{cx}" cy="{cy}" r="7" fill="{AQ}"/>')
    return svg(W, H, ''.join(g))
def pat_ponds():
    W, H = 640, 400; g = [f'<rect width="{W}" height="{H}" fill="{SL[50]}"/>']
    cw, ch, gap, r = 140, 84, 14, 18
    rnd = random.Random(3)
    for j in range(-1, 5):
        for i in range(-1, 6):
            x = i*(cw+gap) + (j % 2)*(cw+gap)/2 - 30; y = j*(ch+gap) + 12
            g.append(f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="{r}" fill="#FFFFFF" stroke="{SL[300]}" stroke-width="1.5"/>')
            if rnd.random() < .22:
                g.append(f'<circle cx="{x+cw-24}" cy="{y+24}" r="7" fill="{AQ}"/>')
            else:
                g.append(f'<circle cx="{x+cw-24}" cy="{y+24}" r="3" fill="{SL[400]}"/>')
    return svg(W, H, ''.join(g))
def pat_kashida():
    W, H = 640, 400; g = [f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>']
    rnd = random.Random(11); sw = 9; y = 22
    while y < H:
        x = -rnd.randint(0, 120)
        while x < W:
            L = rnd.choice((60, 90, 140, 220, 300)); g.append(f'<line x1="{x}" y1="{y}" x2="{x+L}" y2="{y}" stroke="{INK}" stroke-width="{sw}" stroke-linecap="round"/>')
            x += L + 34
            if rnd.random() < .12: g.append(f'<circle cx="{x-17}" cy="{y}" r="7" fill="{AQ}"/>')
        y += 30
    return svg(W, H, ''.join(g))
def pat_marks():
    W, H = 640, 400; s = 74; g = [f'<rect width="{W}" height="{H}" fill="{AQS[900]}"/>']
    for j in range(-1, int(H/s)+2):
        for i in range(-1, int(W/(s*1.25))+2):
            x = i*s*1.25 + (j % 2)*s*.62; y = j*s
            g.append(f'<g style="--ink:rgba(255,255,255,.10);--eye:rgba(9,183,220,.55)">{u_mark(x, y, s*.62)}</g>')
    return svg(W, H, ''.join(g))
def pat_wave():
    W, H = 640, 400; g = [f'<rect width="{W}" height="{H}" fill="{AQ}"/>']
    for j in range(0, 18):
        y0 = j*26 - 20; pts = []
        for x in range(0, W+10, 8):
            pts.append(f'{x},{y0 + 10*math.sin((x/W)*2*math.pi*1.5 + j*.5):.1f}')
        g.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{INK}" stroke-opacity=".9" stroke-width="2.2" stroke-linecap="round"/>')
    return svg(W, H, ''.join(g))

# ---------------- app icons ----------------
def icon(bg, ink, eye, size=180, r=.2237, ring=False, rc=None):
    H = size*.62; mw = MW*H
    st = f'<rect width="{size}" height="{size}" rx="{size*r:.1f}" fill="{bg}"/>'
    if ring: st = f'<rect x=".75" y=".75" width="{size-1.5}" height="{size-1.5}" rx="{size*r:.1f}" fill="{bg}" stroke="{rc or SL[200]}" stroke-width="1.5"/>'
    return svg(size, size, st + f'<g style="{colors(ink, eye)}">{u_mark((size-mw)/2, (size-H)/2, H)}</g>')

# ---------------- applications ----------------
def card_front():
    W, H = 340, 200; m = 92
    return svg(W, H, f'<rect width="{W}" height="{H}" rx="10" fill="{INK}"/><g style="{colors("#FFFFFF", AQ)}">{u_mark((W-MW*m)/2, (H-m)/2, m)}</g>', cls='card')
def card_back():
    W, H = 340, 200
    b, w, h = lock_bi(H=58)
    body = (f'<rect width="{W}" height="{H}" rx="10" fill="#FFFFFF"/>'
            f'<g transform="translate(24,24)">{b}</g>'
            f'<text x="316" y="128" class="cn" direction="rtl" text-anchor="start">نام و نام خانوادگی</text>'
            f'<text x="316" y="148" class="cr" direction="rtl" text-anchor="start">سمت در شرکت</text>'
            f'<line x1="24" y1="168" x2="316" y2="168" stroke="{SL[200]}"/>'
            f'<circle cx="310" cy="183" r="3.5" fill="{AQ}"/>'
            f'<text x="298" y="187" class="cr" direction="rtl" text-anchor="start">تلفن · ایمیل · نشانی</text>')
    return svg(W, H, body, cls='card')
def phone():
    W, H = 300, 620
    m = 96; al = 30
    tfa, wfa = u_fa(0, 0, al)
    k = al/ALEF; fx = (W-wfa)/2
    body = (f'<defs><linearGradient id="ph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{INK}"/><stop offset="1" stop-color="{AQS[950]}"/></linearGradient></defs>'
            f'<rect width="{W}" height="{H}" rx="46" fill="#05080F"/>'
            f'<rect x="10" y="10" width="{W-20}" height="{H-20}" rx="37" fill="url(#ph)"/>'
            f'<rect x="{W/2-48}" y="22" width="96" height="26" rx="13" fill="#05080F"/>'
            f'<g style="{colors("#FFFFFF", AQ)}">{u_mark((W-MW*m)/2, 210, m)}'
            f'{u_fa(fx, 360, al)[0]}</g>'
            f'<text x="{W/2}" y="560" class="pt" text-anchor="middle">ABZIYAR</text>')
    return svg(W, H, body, cls='phone')
def sign():
    W, H = 520, 360
    b, w, h = lock_fa(H=70)
    body = (f'<rect x="96" y="250" width="14" height="110" fill="{SL[700]}"/><rect x="410" y="250" width="14" height="110" fill="{SL[700]}"/>'
            f'<rect x="40" y="20" width="440" height="250" rx="14" fill="{INK}"/>'
            f'<g transform="translate(72,52)" style="{colors("#FFFFFF", AQ)}">{b}</g>'
            f'<line x1="72" y1="152" x2="448" y2="152" stroke="{SL[700]}"/>'
            f'<text x="448" y="226" class="sg" direction="rtl" text-anchor="start">استخر ۰۷</text>'
            f'<circle cx="80" cy="207" r="7" fill="{AQ}"/><text x="98" y="213" class="sgs" direction="rtl" text-anchor="end">پایش فعال</text>')
    return svg(W, H, body, cls='sign')
def letter():
    W, H = 420, 594
    b, w, h = lock_bi(H=54)
    body = (f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>'
            f'<g transform="translate(36,40)">{b}</g>'
            f'<rect x="36" y="126" width="48" height="3" rx="1.5" fill="{AQ}"/>'
            + ''.join(f'<rect x="{36 if i%5 else 36}" y="{170+i*22}" width="{348 - (90 if i%5==4 else 0) - (0 if i%3 else 30)}" height="6" rx="3" fill="{SL[200]}"/>' for i in range(14))
            + f'<line x1="36" y1="540" x2="384" y2="540" stroke="{SL[200]}"/><circle cx="378" cy="560" r="3" fill="{AQ}"/>'
            f'<rect x="200" y="556" width="168" height="6" rx="3" fill="{SL[200]}"/>')
    return svg(W, H, body, cls='letter')

# ---------------- misuse ----------------
def misuse(kind):
    b, w, h = lock_en(H=200); pad = 30
    inner = b; st = colors()
    if kind == 'stretch': inner = f'<g transform="translate(0,{h*.2:.0f}) scale(1,0.6)">{b}</g>'
    if kind == 'rotate': inner = f'<g transform="rotate(-10 {w/2} {h/2})">{b}</g>'
    if kind == 'recolor': st = colors(INK, '#F03E5A')
    if kind == 'outline': inner = f'<g style="--ink:none" stroke="{INK}" stroke-width="7">{b}</g>'
    if kind == 'shadow': inner = f'<g filter="url(#sh)">{b}</g>'
    if kind == 'busy': st = colors(AQS[300], AQS[200])
    bg = AQ if kind == 'busy' else '#FFFFFF'
    defs = '<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="10" dy="14" stdDeviation="8" flood-opacity=".45"/></filter></defs>'
    return svg(w, h, f'{defs}<rect x="{-pad}" y="{-pad}" width="{w+2*pad}" height="{h+2*pad}" fill="{bg}"/><g style="{st}">{inner}</g>', pad=pad)
