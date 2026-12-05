# Compile project/tokens.css from project/tokens.json (single source from DS v3.1).
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else '/work/ds/project'
t = json.load(open(f'{P}/tokens.json', encoding='utf8'))
low = lambda v: v.lower() if v.startswith('#') else v
C = t['color']['tokens']; S = t['shadow']['tokens']
L = [f'/* {t["name"]} v{t["version"]} — generated from tokens.json by src/tokens_css.py */', ':root, [data-theme="day"] {']
L += [f'  --{c["name"]}: {low(c["value"]["day"])};' for c in C]
L += [f'  --{s["name"]}: {s["value"]["day"]};' for s in S]
L += ['}', '[data-theme="night"] {']
L += [f'  --{c["name"]}: {low(c["value"]["night"])};' for c in C if c['value']['night'] != c['value']['day']]
L += [f'  --{s["name"]}: {s["value"]["night"]};' for s in S]
L += ['}', ':root {']
for fam in ('spacing', 'radius', 'size', 'duration', 'easing', 'zIndex'):
    L += [f'  --{x["name"]}: {x["value"]};' for x in t[fam]['tokens']]
L.append(f'  --font-sans: {t["type"]["families"]["sans"]};')
L.append('}')
for g in t['type']['groups']:
    for s in g['styles']:
        L.append(f'.{s["name"]} {{ font-family: var(--font-sans); font-size: {s["fontSize"]}; line-height: {s["lineHeight"]}; font-weight: {s["fontWeight"]}; }}')
L.append('@font-face { font-family: "Vazirmatn"; src: url("fonts/Vazirmatn-Variable.woff2") format("woff2"); font-weight: 100 900; font-style: normal; font-display: swap; }')
open(f'{P}/tokens.css', 'w', encoding='utf8').write('\n'.join(L) + '\n')
print('tokens.css', len(L), 'lines')
