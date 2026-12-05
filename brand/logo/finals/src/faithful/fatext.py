"""Persian text as outlined paths (Vazirmatn, shaped with HarfBuzz), so the notes need no font in Illustrator or the PDF.
fa_d(text, x_right, y_base, size, weight) -> SVG path d (M/L/C/Z, y down), right-aligned at x_right."""
import os, uharfbuzz as hb
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts', 'Vazirmatn[wght].ttf')
_face = hb.Face(hb.Blob.from_file_path(FONT)); UPEM = _face.upem

class Pen:
    def __init__(s, ox, oy, k): s.ox, s.oy, s.k, s.o, s.cur = ox, oy, k, [], (0, 0)
    def P(s, x, y): return (s.ox + x * s.k, s.oy - y * s.k)
    def f(s, p): return f'{p[0]:.3f},{p[1]:.3f}'
    def moveTo(s, p): s.cur = p; s.o.append('M' + s.f(s.P(*p)))
    def lineTo(s, p): s.cur = p; s.o.append('L' + s.f(s.P(*p)))
    def curveTo(s, a, b, c): s.cur = c; s.o.append('C' + ' '.join(s.f(s.P(*q)) for q in (a, b, c)))
    def qCurveTo(s, *pts):                       # TrueType quadratics (implied on-curve points) -> cubics
        pts = list(pts); on = pts[-1]; offs = pts[:-1]
        for i, q in enumerate(offs):
            e = on if i == len(offs) - 1 else ((q[0] + offs[i + 1][0]) / 2, (q[1] + offs[i + 1][1]) / 2)
            p0 = s.cur; c1 = (p0[0] + 2 / 3 * (q[0] - p0[0]), p0[1] + 2 / 3 * (q[1] - p0[1])); c2 = (e[0] + 2 / 3 * (q[0] - e[0]), e[1] + 2 / 3 * (q[1] - e[1]))
            s.curveTo(c1, c2, e)
    def closePath(s): s.o.append('Z')
    def endPath(s): pass

def shape(text, weight):
    font = hb.Font(_face); font.set_variations({'wght': weight})
    buf = hb.Buffer(); buf.add_str(text); buf.direction = 'rtl'; buf.script = 'Arab'; buf.language = 'fa'
    hb.shape(font, buf, {})
    return font, buf.glyph_infos, buf.glyph_positions

def width(text, size, weight=400):
    _, _, pos = shape(text, weight); return sum(p.x_advance for p in pos) * size / UPEM

def fa_d(text, x_right, y_base, size, weight=400):
    font, infos, pos = shape(text, weight); k = size / UPEM
    x = x_right - sum(p.x_advance for p in pos) * k; d = []
    for inf, p in zip(infos, pos):                # HarfBuzz returns RTL runs in visual (left-to-right) order
        pen = Pen(x + p.x_offset * k, y_base - p.y_offset * k, k); font.draw_glyph_with_pen(inf.codepoint, pen); d += pen.o
        x += p.x_advance * k
    return ' '.join(d)
