import numpy as np
def circles(S,P):
    C=S['C'];g=P['g'];L=[]
    for k,(c,r) in C.items():
        if r>0: L.append((np.array(c,float),r))
    L.append((np.array(C['div'][0]),C['div'][1]-g/2)); L.append((np.array(C['div'][0]),C['div'][1]+g/2))
    L.append((np.array(C['s1'][0]),C['s1'][1]+g)); L.append((np.array(P['eye'],float),P['reye']))
    return L
def cc_inter(c1,r1,c2,r2):
    d=np.linalg.norm(c2-c1)
    if d<1e-9: return []
    a=(r1*r1-r2*r2+d*d)/(2*d); h2=r1*r1-a*a
    if h2<0: h2=0
    h=np.sqrt(h2); m=c1+a*(c2-c1)/d; n=np.array([-(c2-c1)[1],(c2-c1)[0]])/d
    return [m+h*n,m-h*n]
def cl_inter(c,r,y):
    dy=y-c[1]
    if abs(dy)>r: return []
    dx=np.sqrt(r*r-dy*dy); return [np.array([c[0]-dx,y]),np.array([c[0]+dx,y])]
def ring_segments(coords,L,lineY,tol=0.05):
    pts=np.array(coords)[:-1]; n=len(pts)
    def lab(p):
        for i,(c,r) in enumerate(L):
            if abs(np.hypot(*(p-c))-r)<tol: return i
        if abs(p[1]-lineY)<tol: return 'line'
        return None
    labs=[lab(p) for p in pts]
    start=next((i for i in range(n) if labs[i]!=labs[i-1]),0)
    pts=np.roll(pts,-start,0); labs=labs[start:]+labs[:start]
    segs=[];i=0
    while i<n:
        j=i
        while j+1<n and labs[j+1]==labs[i]: j+=1
        segs.append(dict(lab=labs[i],a=pts[i].copy(),b=pts[(j+1)%n].copy(),pts=np.r_[pts[i:j+1],[pts[(j+1)%n]]]))
        i=j+1
    # drop tiny / unlabelled bits, snapping neighbours to true intersections
    def is_arc(s): return isinstance(s['lab'],(int,np.integer)) and len(s['pts'])>=4
    changed=True
    while changed:
        changed=False
        for k,s in enumerate(segs):
            if is_arc(s) or len(segs)<3: continue
            if np.linalg.norm(s['b']-s['a'])>2.0 and s['lab']=='line': continue
            p=segs[k-1]; q=segs[(k+1)%len(segs)]
            def geo(t):
                return ('c',L[t['lab']]) if isinstance(t['lab'],(int,np.integer)) else ('l',lineY)
            gp,gq=geo(p),geo(q); mid=(s['a']+s['b'])/2
            if gp[0]=='c' and gq[0]=='c': cand=cc_inter(gp[1][0],gp[1][1],gq[1][0],gq[1][1])
            elif gp[0]=='c': cand=cl_inter(gp[1][0],gp[1][1],lineY)
            elif gq[0]=='c': cand=cl_inter(gq[1][0],gq[1][1],lineY)
            else: cand=[mid]
            if not cand: continue
            x=min(cand,key=lambda c:np.linalg.norm(c-mid))
            if np.linalg.norm(x-mid)>4: continue
            p['b']=x; q['a']=x; segs.pop(k); changed=True; break
    return segs,L
def seg_d(segs,L,scale=1.0,off=(0,0)):
    tf=lambda p:((p[0]-off[0])*scale,(p[1]-off[1])*scale)
    A=tf(segs[0]['a']);d=[f'M{A[0]:.3f},{A[1]:.3f}']
    for s in segs:
        E=tf(s['b'])
        if np.linalg.norm(s['b']-s['a'])<1e-3 and not (isinstance(s['lab'],(int,np.integer)) and len(s['pts'])>=8): continue
        if isinstance(s['lab'],(int,np.integer)) and len(s['pts'])>=4:
            c,r=L[s['lab']]
            seq=s['pts']-c; th=np.unwrap(np.arctan2(seq[:,1],seq[:,0])); tot=th[-1]-th[0]
            if abs(tot)>2*np.pi-1e-3 or np.linalg.norm(s['b']-s['a'])<1e-6:  # full circle
                M=tf(c+(c-s['a']))
                sw=1 if tot>0 else 0
                d.append(f'A{r*scale:.3f},{r*scale:.3f} 0 1 {sw} {M[0]:.3f},{M[1]:.3f}')
                d.append(f'A{r*scale:.3f},{r*scale:.3f} 0 1 {sw} {E[0]:.3f},{E[1]:.3f}')
            else:
                d.append(f'A{r*scale:.3f},{r*scale:.3f} 0 {1 if abs(tot)>np.pi else 0} {1 if tot>0 else 0} {E[0]:.3f},{E[1]:.3f}')
        else: d.append(f'L{E[0]:.3f},{E[1]:.3f}')
    return ' '.join(d)+'Z'
def geom_d(gm,L,lineY,**kw):
    gs=gm.geoms if hasattr(gm,'geoms') else [gm];out=[]
    for p in gs:
        if p.is_empty: continue
        for ring in [p.exterior,*p.interiors]:
            segs,_=ring_segments(ring.coords,L,lineY); out.append(seg_d(segs,L,**kw))
    return ' '.join(out)
