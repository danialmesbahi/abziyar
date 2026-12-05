"""Text as outlined paths for the presentation (no fonts needed in Illustrator).
Persian: Vazirmatn, right-to-left with a small bidi pass (Latin words and digits inside a Persian line stay left-to-right).
Latin: Manrope. All functions return SVG path data (M/L/C/Z, y down) and the line width."""
import os, re, uharfbuzz as hb
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')
FONTS = {'fa': FD + '/Vazirmatn[wght].ttf', 'en': FD + '/Manrope[wght].ttf'}
_faces = {k: hb.Face(hb.Blob.from_file_path(v)) for k, v in FONTS.items()}

class Pen:
    def __init__(s, ox, oy, k): s.ox, s.oy, s.k, s.o, s.cur = ox, oy, k, [], (0, 0)
    def P(s, x, y): return (s.ox + x * s.k, s.oy - y * s.k)
    def f(s, p): return f'{p[0]:.3f},{p[1]:.3f}'
    def moveTo(s, p): s.cur = p; s.o.append('M' + s.f(s.P(*p)))
    def lineTo(s, p): s.cur = p; s.o.append('L' + s.f(s.P(*p)))
    def curveTo(s, a, b, c): s.cur = c; s.o.append('C' + ' '.join(s.f(s.P(*q)) for q in (a, b, c)))
    def qCurveTo(s, *pts):
        pts = list(pts); on = pts[-1]; offs = pts[:-1]
        for i, q in enumerate(offs):
            e = on if i == len(offs) - 1 else ((q[0] + offs[i + 1][0]) / 2, (q[1] + offs[i + 1][1]) / 2)
            p0 = s.cur; c1 = (p0[0] + 2 / 3 * (q[0] - p0[0]), p0[1] + 2 / 3 * (q[1] - p0[1])); c2 = (e[0] + 2 / 3 * (q[0] - e[0]), e[1] + 2 / 3 * (q[1] - e[1]))
            s.curveTo(c1, c2, e)
    def closePath(s): s.o.append('Z')
    def endPath(s): pass

def _shape(face, text, weight, rtl):
    font = hb.Font(_faces[face]); font.set_variations({'wght': weight})
    buf = hb.Buffer(); buf.add_str(text)
    if rtl: buf.direction = 'rtl'; buf.script = 'Arab'; buf.language = 'fa'
    else: buf.direction = 'ltr'; buf.script = 'Latn'; buf.language = 'en'
    hb.shape(font, buf, {'kern': True, 'liga': True})
    return font, buf.glyph_infos, buf.glyph_positions

LTR = re.compile(r'[A-Za-z0-9۰-۹٫#%+=×φ/.\-−()]')
def _runs(text):
    """logical runs (text, rtl) of a Persian line; neutrals between two LTR chars join the LTR run"""
    runs = []; i = 0; n = len(text)
    while i < n:
        if LTR.match(text[i]):
            j = i
            while j < n and (LTR.match(text[j]) or (text[j] in ' :' and j + 1 < n and LTR.match(text[j + 1]))): j += 1
            runs.append([text[i:j], False]); i = j
        else:
            j = i
            while j < n and not LTR.match(text[j]): j += 1
            runs.append([text[i:j], True]); i = j
    return runs

def _glyphs(face, text, size, weight, rtl, track):
    font, infos, pos = _shape(face, text, weight, rtl); k = size / _faces[face].upem
    return font, [(inf.codepoint, p.x_advance * k + track, p.x_offset * k, p.y_offset * k) for inf, p in zip(infos, pos)], k

def line(text, x, y, size, face='fa', weight=400, align=None, track=0):
    """one line of text. x is the right edge (align 'right', default for fa), left edge ('left', default for en) or centre.
    track: letter spacing in 1/1000 em. Returns (d, width)."""
    align = align or ('right' if face == 'fa' else 'left'); tr = track * size / 1000
    if face == 'fa': parts = [(_glyphs('fa', t, size, weight, rtl, tr), rtl) for t, rtl in reversed(_runs(text))]   # visual order
    else: parts = [(_glyphs('en', text, size, weight, False, tr), False)]
    width = sum(a for (f, g, k), _ in parts for _, a, _, _ in g) - (tr if tr else 0)
    x0 = x - width if align == 'right' else (x - width / 2 if align == 'center' else x)
    d = []; cx = x0
    for (font, gl, k), rtl in parts:
        for gid, adv, xo, yo in gl:
            pen = Pen(cx + xo, y - yo, k); font.draw_glyph_with_pen(gid, pen); d += pen.o; cx += adv
    return ' '.join(d), width

def width(text, size, face='fa', weight=400, track=0): return line(text, 0, 0, size, face, weight, 'left', track)[1]

def wrap(text, maxw, size, face='fa', weight=400):
    words = text.split(' '); lines = []; cur = ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if cur and width(t, size, face, weight) > maxw: lines.append(cur); cur = w
        else: cur = t
    if cur: lines.append(cur)
    return lines

FA_DIG = str.maketrans('0123456789.', '۰۱۲۳۴۵۶۷۸۹٫')
def fa_num(s): return str(s).translate(FA_DIG)
