import sys; sys.path.insert(0,'.')
import uq, soft2
from uq import *; from lk33 import lock
from functools import partial
import cairosvg, io
from PIL import Image
EYE=dict(sub=partial(A_eye,R=0.11,Y=0.31))
def build(L):
    uq.SOFT2=soft2.per(*L) if L else None
    r=word(**EYE); uq.SOFT2=None; return r
if __name__=='__main__':
    lv=[tuple(map(float,a.split(','))) for a in sys.argv[2:]]
    ims=[]
    for L in lv:
        I,Q,c=build(L); s=lock(I,Q,c,bg='#fff'); b=io.BytesIO(); cairosvg.svg2png(bytestring=s.encode(),write_to=b,output_width=1400); ims.append(Image.open(b).convert('RGB'))
    w,h=ims[0].size; out=Image.new('RGB',(w,(h+6)*len(ims)),'#ccc')
    for i,im in enumerate(ims): out.paste(im,(0,i*(h+6)))
    out.save(sys.argv[1])
