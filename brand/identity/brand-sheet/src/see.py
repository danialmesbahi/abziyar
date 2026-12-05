import cairosvg
from shapely.ops import unary_union
def d_of(g):
    gs=g.geoms if hasattr(g,'geoms') else [g]; o=[]
    for p in gs:
        for r in [p.exterior]+list(p.interiors): o.append('M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in r.coords)+'Z')
    return ' '.join(o)
