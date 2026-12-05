import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import comps1, comps2, comps3, comps4
from comps1 import C
OUT = '/work/ds/project'
HP = os.path.join(os.path.dirname(__file__), 'heights.json')
HEIGHTS = json.load(open(HP)) if os.path.exists(HP) else {}

def preview(c):
    w = f' width={c["width"]}' if c.get('width') else ''
    return (f'<!-- @dsCard group="{c["group"]}" height={HEIGHTS.get(c["name"], c["height"])}{w} -->\n<!doctype html>\n<html lang="fa" dir="rtl">\n<head><meta charset="utf-8"><title>{c["name"]}</title>'
            '<style>html,body{margin:0;background:var(--bg);}</style></head>\n'
            f'<body><div class="az az-stage" dir="rtl" lang="fa">{c["body"]}</div></body>\n</html>\n')

def build():
    names = []
    for c in C:
        d = f'{OUT}/components/{c["name"]}'
        os.makedirs(d, exist_ok=True)
        open(f'{d}/README.md', 'w', encoding='utf8').write(c['readme'].strip() + '\n')
        open(f'{d}/preview.html', 'w', encoding='utf8').write(preview(c))
        names.append((c['name'], c['group']))
    return names

if __name__ == '__main__':
    n = build(); print(len(n), 'components'); print(n)
