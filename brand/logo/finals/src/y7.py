"""Y7 'icon' mark: the same golden skeleton as Y3, drawn for the app icon: a plumper body, an ink eye set
inside the head, and calligraphic antennae (cosine taper, true-arc edges) that grow out of the nose."""
import y3
from ygeom import R, g

P = dict(y3.P)
P.update(
    Oi=(470.0, 586.0), n_in=0,                  # smaller bite R(0): a plumper body
    back=(384.0, 366.0), nose=(716.0, 404.0),
    eye_mode='solid', eye_n=-6, eye_th=-50.0, eye_k=None,
    ant_style='taper', ant_w0=-6, ant_w2=-8, ant_we=-11, ant_D=-3,
    ant=((1, -150.0), (6, -40.0), (6, 10.0)), ant_trim=(R(2), 0.0), ant2_arcs=2, ant2_frac=0.4,
    leg_x=(486.0, 546.0, 606.0),
)

def build(P=P): return y3.build(P)

if __name__ == '__main__':
    import rend
    from PIL import Image
    S, C = build()
    print({k: round(v.area) for k, v in S.items()}, [round(x, 2) for x in C['blade_gaps']])
    m = rend.draw(S, fills={'*': (255, 255, 255), 'eye': rend.INK}, bg=rend.AQ)
    sk = Image.open('/mnt/user-data/uploads/Shrimp/brand/logo/explore/fusion-02/Y7.png').convert('RGB')
    rend.row([m, sk], 560).save('y7_v1.png')
