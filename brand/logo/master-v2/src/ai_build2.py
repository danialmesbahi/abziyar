# Generates build_abziyar_shrimp_ai.jsx: Illustrator ExtendScript that builds the layered native .ai master (v2 shrimp mark)
import json, os, numpy as np, master2 as M, arcfit
OX, OY, W, H = M.OX, M.OY, M.W, M.H
MAC = '/Users/danial/Documents/Project/Shrimp/brand/logo/master-v2/abziyar-shrimp-mark-master.ai'
COL = {M.INK: 'ink', M.AQ: 'aqua', M.AQT: 'aquaText', M.WHITE: 'white', M.GREY: 'grey', M.RED: 'red', M.MIST: 'mist'}
sheet = lambda p: (float(p[0]) - OX, float(p[1]) - OY)
def poly_nodes(pts, closed, tf):
    return [dict(closed=closed, n=[[list(tf(p))] * 3 for p in pts])]
def conv_item(it, tf):
    if it['kind'] == 'path':
        if it.get('st'): sub = arcfit.struct_bez(it['st'], tf)
        elif it.get('open_st'): sub = arcfit.struct_bez(it['open_st'], tf, closed=False)
        else: sub = poly_nodes(it['poly'][0], it['poly'][1], tf)
        return dict(k='p', name=it.get('name') or '', sub=sub, fill=COL.get(it['fill']), stroke=COL.get(it['stroke']),
                    sw=it['sw'], dash=list(it['dash']) if it['dash'] else None, op=it['op'])
    x, y = tf((it['x'], it['y']))
    return dict(k='t', x=round(x, 3), y=round(y, 3), s=it['txt'], size=it['size'], fill=COL.get(it['fill']), bold=it['weight'] == 'bold')
def conv_layer(l, tf):
    return dict(name=l['label'], locked=l['locked'], visible=l['visible'], items=[conv_item(i, tf) for i in l['items']], subs=[conv_layer(s, tf) for s in l['subs']])
layers = [conv_layer(l, sheet) for l in M.LAYERS]
GAP = 80; y0 = H + GAP; boards = [dict(name='01 Master construction', rect=[0, 0, W, H])]; groups = []; x = 0
def place(vb, ox, oy): return lambda p: (ox + float(p[0]) - vb[0], oy + float(p[1]) - vb[1])
def mark_items(STd, keys, tf, ink, eye):
    its = [dict(k='p', name=k, sub=arcfit.struct_bez(STd[k], tf), fill=ink, stroke=None, sw=0, dash=None, op=1) for k in keys]
    if eye: its.append(dict(k='p', name='eye', sub=arcfit.struct_bez(STd['eye'], tf), fill=eye, stroke=None, sw=0, dash=None, op=1))
    return its
def rect_item(r, fill):
    l, t, w, h = r; return dict(k='p', name='background', sub=poly_nodes([(l, t), (l + w, t), (l + w, t + h), (l, t + h)], True, lambda p: p), fill=fill, stroke=None, sw=0, dash=None, op=1)
specs = [('02 Primary', M.ST, M.KEYS, 'ink', 'aqua', None, M.VB), ('03 Reversed', M.ST, M.KEYS, 'white', 'aqua', 'ink', M.VB),
         ('04 One colour ink', M.ST, M.KEYS, 'ink', 'ink', None, M.VB), ('05 One colour white', M.ST, M.KEYS, 'white', None, 'ink', M.VB),
         ('06 Small sizes', M.ST2, M.KEYS2, 'ink', 'aqua', None, M.VB2)]
for nm, STd, keys, ink, eye, bg, vb in specs:
    r = [x, y0, vb[2], vb[3]]; tf = place(vb, x, y0)
    its = ([rect_item(r, bg)] if bg else []) + mark_items(STd, keys, tf, ink, eye)
    boards.append(dict(name=nm, rect=[x, y0, x + vb[2], y0 + vb[3]])); groups.append(dict(name=nm, items=its)); x += vb[2] + GAP
T = M.T; tf = lambda p, x=x: (x + M.TX + M.SC * float(p[0]), y0 + M.TY + M.SC * float(p[1]))
its = [rect_item([x, y0, T, T], 'ink')] + mark_items(M.ST, M.KEYS, tf, 'white', 'aqua')
boards.append(dict(name='07 App icon 1024', rect=[x, y0, x + T, y0 + T])); groups.append(dict(name='07 App icon 1024', items=its))
layers.append(dict(name='07 PRODUCTION ARTWORK (artboards 2-7)', locked=False, visible=True, items=[], subs=[dict(name=g['name'], locked=False, visible=True, items=g['items'], subs=[]) for g in groups]))
DATA = dict(W=W, H=H, layers=layers, boards=boards,
            colors=dict(ink=[11, 18, 32], aqua=[9, 183, 220], aquaText=[2, 116, 147], white=[255, 255, 255], grey=[138, 148, 166], red=[229, 72, 77], mist=[245, 247, 250]),
            swatch=dict(ink='Abziyar Ink', aqua='Abziyar Aqua', aquaText='Abziyar Aqua Text', mist='Abziyar Mist'))
js = open('ai_template.jsx').read().replace('/*DATA*/null', json.dumps(DATA, ensure_ascii=True, separators=(',', ':')))
js = js.replace('/Users/danial/Documents/Project/Shrimp/brand/logo/master/abziyar-mark-master.ai', MAC)
js = js.replace('// Abziyar mark: builds', '// Abziyar shrimp mark v2: builds')
open(M.OUT + 'src/build_abziyar_shrimp_ai.jsx', 'w').write(js)
print('boards', len(boards), 'bytes', len(js))
