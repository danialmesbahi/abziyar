import sys,os; sys.path.insert(0,'.')
import uq; from uq import *; from lk33 import lock
from functools import partial
import cairosvg
N='#0B1220'; G='#5E6778'
EYE=dict(sub=partial(A_eye,R=0.11,Y=0.31))
def rf(ra,rs): return lambda p,deg: ra if p[1]<-600 else rs
def build(level):
    uq.SOFT=rf(*level) if level else None
    I,Q,c=word(**EYE); uq.SOFT=None; return I,Q,c
def trio(I,Q,c):
    return {'':lock(I,Q,c),'-slate':lock(I,Q,c,ink=G,mfill=G),'-white':lock(I,Q,c,ink='#FFFFFF',mfill='#FFFFFF')}
def save(d,name,t):
    os.makedirs(d,exist_ok=True)
    for k,s in t.items():
        open(f'{d}/{name}{k}.svg','w').write(s); cairosvg.svg2png(bytestring=s.encode(),write_to=f'{d}/{name}{k}.png',output_width=2000)
if __name__=='__main__':
    save('approved','abziyar-lockup-en-eye-both',trio(*build(None)))
    save('r34','abziyar-lockup-en-soft',trio(*build((70,14))))
    I,Q,c=build((70,14))
    s=lock(I,Q,c,bg='#fff'); cairosvg.svg2png(bytestring=s.encode(),write_to='big.png',output_width=3200)
