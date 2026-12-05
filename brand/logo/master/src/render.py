import sys,importlib,numpy as np,cairosvg
from PIL import Image
import mark; importlib.reload(mark)
from shapely.ops import unary_union
INK='#0B1220';AQ='#09B7DC'
def path(g):
    gs=g.geoms if hasattr(g,'geoms') else [g];out=[]
    for p in gs:
        if p.geom_type!='Polygon' or p.is_empty: continue
        for ring in [p.exterior,*p.interiors]:
            c=np.array(ring.coords); out.append('M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in c)+'Z')
    return ' '.join(out)
def svg(S,ink=INK,eye=AQ,bg='#fff',size=768,vb='0 0 768 768',extra=''):
    b=''.join(f'<path d="{path(S[k])}" fill="{ink}"/>' for k in ['ant','head','seg1','seg2','tail'])
    b+=f'<path d="{path(S["eye"])}" fill="{eye}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="{vb}"><rect x="-2000" y="-2000" width="5000" height="5000" fill="{bg}"/>{b}{extra}</svg>'
def png(s,out): cairosvg.svg2png(bytestring=s.encode(),write_to=out)
if __name__=='__main__':
    S=mark.build(mark.P)
    png(svg(S),'clean.png')
    a=Image.open('A2.png').convert('RGB'); b=Image.open('clean.png').convert('RGB')
    A=np.array(a).sum(2)<250; B=np.array(b).sum(2)<250
    o=np.full((768,768,3),255,np.uint8); o[A&~B]=(120,160,255); o[B&~A]=(255,90,90); o[A&B]=(40,40,40)
    W=Image.new('RGB',(1536,768),'white');W.paste(Image.fromarray(o),(0,0));W.paste(b,(768,0));W.save('cmp.png')
    ks=['ant','head','seg1','seg2','tail']
    for i in range(5):
        for j in range(i+1,5): print(ks[i],ks[j],round(S[ks[i]].distance(S[ks[j]]),1),end=' | ')
    print();print('g',mark.P['g'],'eye',mark.P['reye'],'bounds',unary_union([S[k] for k in ks]).bounds)
