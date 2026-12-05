import numpy as np, pickle
from PIL import Image, ImageDraw
import arcspline as A, trace as T
INK=(11,18,32); AQ=(9,183,220); WH=(255,255,255)
def shapes(res, n):
    out = {}
    for nn, pid, ri, f, d, Pt in res:
        if nn != n: continue
        Q = A.spline_pts(f['x0'], f['y0'], f['t0'], f['K'], f['L'], np.arange(0, f['L'].sum(), 0.5))[0]
        out.setdefault(pid, []).append(Q)
    return out
def draw(sh, n, size=1024, ss=4):
    W = size*ss; bg = WH if n=='Y3' else AQ; fg = INK if n=='Y3' else WH; eyec = AQ if n=='Y3' else INK
    im = Image.new('RGB', (W, W), bg); d = ImageDraw.Draw(im)
    for pid, rings in sh.items():
        if pid == 'eye': continue
        m = Image.new('L', (W, W), 0); dm = ImageDraw.Draw(m)
        for r in rings:                       # even-odd
            t = Image.new('L', (W, W), 0); ImageDraw.Draw(t).polygon([tuple(p*ss) for p in r], fill=255)
            m = Image.fromarray(np.asarray(m) ^ np.asarray(t))
        im.paste(fg, mask=m)
    for r in sh.get('eye', []): d.polygon([tuple(p*ss) for p in r], fill=eyec)
    return im.resize((size, size), Image.LANCZOS)
def diff(im, n):
    F, E, a = T.field(n); sk = F > 127
    F2 = np.asarray(im).astype(float); f2 = (255-F2.mean(2) if n=='Y3' else F2.min(2)) > 127
    o = np.full(sk.shape+(3,), 255, np.uint8); o[sk & f2] = (200,205,215); o[sk & ~f2] = (230,40,60); o[~sk & f2] = (20,90,230)
    return Image.fromarray(o), (sk ^ f2).sum() / sk.sum()
if __name__ == '__main__':
    D = pickle.load(open('fits.pkl','rb'))
    for n in ('Y3','Y7'):
        sh = shapes(D['res'], n); im = draw(sh, n); im.save(f'{n}_fit.png')
        dimg, e = diff(im, n); dimg.save(f'{n}_diff.png'); print(n, 'xor/area %.4f' % e)
        sk = Image.open(T.SK.format(n)).convert('RGB')
        row = Image.new('RGB', (3*1024+32, 1024), (240,242,245)); row.paste(sk,(0,0)); row.paste(im,(1040,0)); row.paste(dimg,(2080,0))
        row.resize((1560, 512)).save(f'{n}_cmp.png')
