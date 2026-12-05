"""Prepare compact asset-only ZIPs for Claude Design (original PNGs stay local)."""
import argparse,json,zipfile
from pathlib import Path
from PIL import Image
parser=argparse.ArgumentParser();parser.add_argument('start',type=int);parser.add_argument('end',type=int);parser.add_argument('batch')
a=parser.parse_args();root=Path(__file__).parent;assets=root/'identity-assets'
manifest=json.loads((assets/'manifest.json').read_text(encoding='utf-8'))
chosen=[n for n in manifest if a.start<=n['index']<=a.end]
for n in chosen:
    p=assets/n['folder']/'mockup.png'
    if not p.exists():raise RuntimeError(f'Missing {p}')
    Image.open(p).convert('RGB').save(p.with_suffix('.jpg'),quality=91,optimize=True)
out=root/f'handoff-batch-{a.batch}.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    for f in [assets/'DESIGN-HANDOFF.fa.md',root/'catalog-brief.fa.md']:
        z.write(f,f.name)
    z.writestr('manifest-batch.json',json.dumps(chosen,ensure_ascii=False,indent=2))
    z.writestr('manifest-all45.json',json.dumps(manifest,ensure_ascii=False,indent=2))
    for n in chosen:
        d=assets/n['folder']
        for name in ['mark.svg','mark-mono.svg','mark.png','identity-reference.png','pattern.svg','pattern.png','construction.svg','mockup.jpg']:
            z.write(d/name,f'assets/{n["folder"]}/{name}')
    for f in (root/'fonts').rglob('*'):
        if f.is_file():z.write(f,f.relative_to(root))
print(json.dumps({'zip':str(out.resolve()),'identities':len(chosen),'bytes':out.stat().st_size}))
