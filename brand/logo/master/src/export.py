import mark,arcs,numpy as np,cairosvg,math,os
from shapely.ops import unary_union
INK='#0B1220';AQ='#09B7DC';MIST='#F5F7FA';WHITE='#FFFFFF'
OUT='/mnt/project-files/abziyar/brand/logo/vector/'
P=mark.P;S=mark.build(P);L=arcs.circles(S,P);LY=P['D'][1]
parts=['ant','head','seg1','seg2','tail']
D={k:arcs.geom_d(S[k],L,LY) for k in parts+['eye']}
U=unary_union([S[k] for k in parts]); bx=U.bounds
X=P['bite'] and mark.R(-1)        # clear-space unit x = bite radius
cx,cy=U.centroid.x,U.centroid.y
def body(ink,eye,keys=parts,show_eye=True):
    s=''.join(f'<path d="{D[k]}" fill="{ink}"/>' for k in keys)
    if show_eye and eye: s+=f'<path d="{D["eye"]}" fill="{eye}"/>'
    return s
def vb_mark(pad=X):
    return (bx[0]-pad,bx[1]-pad,bx[2]-bx[0]+2*pad,bx[3]-bx[1]+2*pad)
def svgdoc(inner,vb,w=None,h=None,bg=None,title='Abziyar mark'):
    w=w or vb[2]; h=h or vb[3]
    r=f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.3f} {vb[1]:.3f} {vb[2]:.3f} {vb[3]:.3f}" width="{w:.0f}" height="{h:.0f}"><title>{title}</title>{r}{inner}</svg>'
def save(name,doc,png_w=None):
    open(OUT+name+'.svg','w').write(doc)
    if png_w: cairosvg.svg2png(bytestring=doc.encode(),write_to=OUT+name+'.png',output_width=png_w)
vb=vb_mark()
save('abziyar-mark',svgdoc(body(INK,AQ),vb,title='Abziyar mark, primary'),1200)
save('abziyar-mark-reversed',svgdoc(body(WHITE,AQ),vb,bg=INK,title='Abziyar mark, reversed'),1200)
save('abziyar-mark-mono-ink',svgdoc(body(INK,None,show_eye=False),vb,title='Abziyar mark, one colour'),1200)
save('abziyar-mark-mono-white',svgdoc(body(WHITE,None,show_eye=False),vb,bg=INK,title='Abziyar mark, one colour white'),1200)
# small-size version: no antenna, bigger eye
P2=dict(P);P2['reye']=mark.R(-6);S2=mark.build(P2);L2=arcs.circles(S2,P2)
D2={k:arcs.geom_d(S2[k],L2,LY) for k in parts+['eye']}
U2=unary_union([S2[k] for k in parts[1:]]);b2=U2.bounds;pad=X*0.6
vb2=(b2[0]-pad,b2[1]-pad,b2[2]-b2[0]+2*pad,b2[3]-b2[1]+2*pad)
small=''.join(f'<path d="{D2[k]}" fill="{INK}"/>' for k in parts[1:])+f'<path d="{D2["eye"]}" fill="{AQ}"/>'
save('abziyar-mark-small',svgdoc(small,vb2,title='Abziyar mark, small sizes (24px and below)'),600)
# app icon: 1024 tile, mark height = 0.62 tile, optically centred on area centroid (x) and bbox (y)
T=1024; mh=bx[3]-bx[1]; sc=0.62*T/mh
tx=T/2-sc*( (cx+ (bx[0]+bx[2])/2)/2 ); ty=T/2-sc*((bx[1]+bx[3])/2)
g=f'<g transform="translate({tx:.3f},{ty:.3f}) scale({sc:.5f})">{body(WHITE,AQ)}</g>'
icon_sq=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T} {T}" width="{T}" height="{T}"><title>Abziyar app icon</title><rect width="{T}" height="{T}" fill="{INK}"/>{g}</svg>'
open(OUT+'abziyar-app-icon-1024.svg','w').write(icon_sq)
for z in [1024,512,180]:
    cairosvg.svg2png(bytestring=icon_sq.encode(),write_to=OUT+f'abziyar-app-icon-{z}.png',output_width=z)
# superellipse preview mask (n=5)
def squircle(T,n=5,N=400):
    pts=[]
    for i in range(N):
        t=2*math.pi*i/N; c,s=math.cos(t),math.sin(t)
        x=abs(c)**(2/n)*np.sign(c); y=abs(s)**(2/n)*np.sign(s); pts.append((T/2+T/2*x,T/2+T/2*y))
    return 'M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in pts)+'Z'
SQ=squircle(T)
icon_prev=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T} {T}" width="{T}" height="{T}"><path d="{SQ}" fill="{INK}"/>{g}</svg>'
open('icon_prev.svg','w').write(icon_prev)
print('vb',[round(v,1) for v in vb],'icon scale',sc,'centroid',cx,cy,'bbox',bx)
import json; json.dump(dict(vb=vb,vb2=vb2,tx=tx,ty=ty,sc=sc,SQ=SQ),open('exp.json','w'))
