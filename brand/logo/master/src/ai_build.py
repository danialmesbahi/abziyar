# Generates build_abziyar_ai.jsx: Illustrator ExtendScript that builds the layered native .ai master
import json, math, re, runpy, numpy as np
M=runpy.run_path('master.py', run_name='m')           # layers + geometry of the master sheet
E=runpy.run_path('export.py', run_name='e')           # production variants
OX,OY,W,H=M['OX'],M['OY'],M['W'],M['H']
tok=re.compile(r'[MLAZ]|-?\d*\.?\d+(?:e-?\d+)?')
arc_to_bez=M['arc_to_bez']
def nodes(d,tf):
    """SVG d (M/L/A/Z) -> list of closed/open subpaths; node = [anchor, left(in), right(out)] after transform tf"""
    t=tok.findall(d); i=0; subs=[]; cur=None; sub=None
    def P(p): return list(tf(p))
    while i<len(t):
        c=t[i]; i+=1
        if c=='M':
            p=(float(t[i]),float(t[i+1])); i+=2; sub=dict(n=[[P(p),P(p),P(p)]],closed=False); subs.append(sub); cur=p
        elif c=='L':
            p=(float(t[i]),float(t[i+1])); i+=2; sub['n'].append([P(p),P(p),P(p)]); cur=p
        elif c=='A':
            rx,ry,ph,fa,fs,x,y=map(float,t[i:i+7]); i+=7
            for p1,p2,p3 in arc_to_bez(cur[0],cur[1],rx,ry,ph,int(fa),int(fs),x,y):
                sub['n'][-1][2]=P(p1); sub['n'].append([P(p3),P(p2),P(p3)])
            cur=(x,y)
        elif c=='Z':
            sub['closed']=True; n=sub['n']
            if len(n)>1 and np.hypot(n[-1][0][0]-n[0][0][0],n[-1][0][1]-n[0][0][1])<1e-3:
                n[0][1]=n[-1][1]; n.pop()
    for s in subs:
        for nd in s['n']:
            for q in nd: q[0]=round(q[0],4); q[1]=round(q[1],4)
    return subs
sheet=lambda p:(p[0]-OX,p[1]-OY)          # sheet coords: origin top-left of artboard 1, y down
COL={'#0B1220':'ink','#09B7DC':'aqua','#027493':'aquaText','#FFFFFF':'white','#8A94A6':'grey','#E5484D':'red','#F5F7FA':'mist'}
def conv_item(it,tf):
    if it['kind']=='path':
        return dict(k='p',name=it.get('name') or '',sub=nodes(it['d'],tf),fill=COL.get(it['fill']),stroke=COL.get(it['stroke']),
                    sw=it['sw'],dash=list(it['dash']) if it['dash'] else None,op=it['op'])
    x,y=tf((it['x'],it['y']))
    return dict(k='t',x=round(x,3),y=round(y,3),s=it['txt'],size=it['size'],fill=COL.get(it['fill']),bold=it['weight']=='bold')
def conv_layer(l,tf):
    return dict(name=l['label'],locked=l['locked'],visible=l['visible'],items=[conv_item(i,tf) for i in l['items']],subs=[conv_layer(s,tf) for s in l['subs']])
layers=[conv_layer(l,sheet) for l in M['layers']]
# ---------- artboards 2..7: production variants on their own layer ----------
vb=E['vb']; vb2=E['vb2']; D=E['D']; D2=E['D2']; parts=E['parts']
GAP=80; y0=H+GAP; boards=[dict(name='01 Master construction',rect=[0,0,W,H])]
var_groups=[]; x=0
def place(vbox,ox,oy,scale=1.0):
    return lambda p:(ox+(p[0]-vbox[0])*scale, oy+(p[1]-vbox[1])*scale)
def mark_items(Dd,keys,tf,ink,eye):
    its=[dict(k='p',name=k,sub=nodes(Dd[k],tf),fill=ink,stroke=None,sw=0,dash=None,op=1) for k in keys]
    if eye: its.append(dict(k='p',name='eye',sub=nodes(Dd['eye'],tf),fill=eye,stroke=None,sw=0,dash=None,op=1))
    return its
def rect_item(r,fill,name='background'):
    l,t,w,h=r; return dict(k='p',name=name,sub=[dict(closed=True,n=[[[l,t]]*3,[[l+w,t]]*3,[[l+w,t+h]]*3,[[l,t+h]]*3])],fill=fill,stroke=None,sw=0,dash=None,op=1)
specs=[('02 Primary',D,parts,'ink','aqua',None,vb),('03 Reversed',D,parts,'white','aqua','ink',vb),
       ('04 One colour ink',D,parts,'ink',None,None,vb),('05 One colour white',D,parts,'white',None,'ink',vb),
       ('06 Small sizes',D2,parts[1:],'ink','aqua',None,vb2)]
for nm,Dd,keys,ink,eye,bg,vbox in specs:
    w,h=vbox[2],vbox[3]; r=[x,y0,w,h]; tf=place(vbox,x,y0)
    its=([rect_item(r,bg)] if bg else [])+mark_items(Dd,keys,tf,ink,eye)
    boards.append(dict(name=nm,rect=[x,y0,x+w,y0+h])); var_groups.append(dict(name=nm,items=its)); x+=w+GAP
# app icon 1024 tile, shown at 1:1 (px)
T=1024; tx,ty,sc=E['tx'],E['ty'],E['sc']
tf=lambda p,x=x:(x+tx+sc*p[0], y0+ty+sc*p[1])
its=[rect_item([x,y0,T,T],'ink')]+mark_items(D,parts,tf,'white','aqua')
boards.append(dict(name='07 App icon 1024',rect=[x,y0,x+T,y0+T])); var_groups.append(dict(name='07 App icon 1024',items=its))
variants=dict(name='07 PRODUCTION ARTWORK (artboards 2-7)',locked=False,visible=True,items=[],subs=[dict(name=g['name'],locked=False,visible=True,items=g['items'],subs=[]) for g in var_groups])
layers.append(variants)
DATA=dict(W=W,H=H,layers=layers,boards=boards,
  colors=dict(ink=[11,18,32],aqua=[9,183,220],aquaText=[2,116,147],white=[255,255,255],grey=[138,148,166],red=[229,72,77],mist=[245,247,250]),
  swatch=dict(ink='Abziyar Ink',aqua='Abziyar Aqua',aquaText='Abziyar Aqua Text',mist='Abziyar Mist'))
js=open('ai_template.jsx').read().replace('/*DATA*/null',json.dumps(DATA,ensure_ascii=True,separators=(',',':')))
open('/mnt/project-files/abziyar/brand/logo/master/src/build_abziyar_ai.jsx','w').write(js)
print('boards',len(boards),'bytes',len(js))
