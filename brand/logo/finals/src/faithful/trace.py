"""trace each part of the Y3 / Y7 sketches as sub-pixel contours (outer ring + holes)"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import measure
SK = '/mnt/user-data/uploads/Shrimp/brand/logo/explore/fusion-02/{}.png'

def field(n):
    a = np.asarray(Image.open(SK.format(n)).convert('RGB')).astype(float)
    if n == 'Y3':
        ink = 255 - a.mean(2)                                    # dark ink = high
        eye = np.clip((a[..., 2] - a[..., 0]) * (a.min(2) < 200), 0, 255)   # aqua = high
        return ink, eye, a
    wh = a.min(2)                                                # white = high (aqua has low red, ink low all)
    eye = 255 - a.max(2)                                         # ink dot = high
    return wh, eye, a

def parts(n, min_area=400):
    F, E, a = field(n)
    fg = F > 127
    if n == 'Y7':                                                # drop the white canvas around the squircle
        lab, k = ndi.label(fg); sz = ndi.sum(fg, lab, range(1, k + 1)); big = np.argmax(sz) + 1; fg &= lab != big
    lab, k = ndi.label(fg)
    out = []
    for i in range(1, k + 1):
        m = lab == i
        if m.sum() < min_area: continue
        reg = ndi.binary_dilation(m, iterations=4)
        f = np.where(reg, F, 0.0)
        # neighbours inside the dilated window must not leak in: blank other labels
        other = (lab > 0) & (lab != i); f = np.where(other & ~m, 0.0, f)
        cs = measure.find_contours(np.pad(f, 2), 127.5)
        cs = [c[:, ::-1] - 2 for c in cs if len(c) > 20]          # (row, col) -> (x, y)
        cs.sort(key=lambda c: -len(c))
        ys, xs = np.nonzero(m)
        out.append(dict(id=len(out), area=int(m.sum()), cx=xs.mean(), cy=ys.mean(), bbox=(xs.min(), ys.min(), xs.max(), ys.max()), rings=cs))
    eye = E > 127; el, ek = ndi.label(eye); sz = ndi.sum(eye, el, range(1, ek + 1))
    j = int(np.argmax(sz)) + 1; m = el == j
    f = np.where(ndi.binary_dilation(m, iterations=4), E, 0.0)
    cs = [c[:, ::-1] - 2 for c in measure.find_contours(np.pad(f, 2), 127.5) if len(c) > 20]
    ys, xs = np.nonzero(m)
    eyep = dict(id='eye', area=int(m.sum()), cx=xs.mean(), cy=ys.mean(), rings=cs)
    return out, eyep
