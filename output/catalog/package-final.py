"""Create an explicit SVG correction payload and a final reviewed asset archive."""
import json,zipfile
from pathlib import Path
root=Path(__file__).parent
assets=root/'identity-assets'
manifest=json.loads((assets/'manifest.json').read_text(encoding='utf-8'))
payload={'version':2,'instruction':'Authoritative corrected pattern and construction SVGs. Use these instead of earlier attached pattern/construction files. Marks and photographs are unchanged. Each record identifies the exact brand folder. Save the SVG strings as UTF-8 files with the indicated path.','identities':[]}
for n in manifest:
    d=assets/n['folder']
    payload['identities'].append({**n,'files':{f'assets/{n["folder"]}/{name}':(d/name).read_text(encoding='utf-8') for name in ['mark.svg','mark-mono.svg','pattern.svg','construction.svg','app-icon.svg']}})
(root/'asset-corrections-v2.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding='utf-8')
out=root/'brand-identity-assets.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    for f in [root/'README.fa.md',root/'catalog-brief.fa.md',assets/'DESIGN-HANDOFF.fa.md',assets/'manifest.json',root/'asset-corrections-v2.json']:
        z.write(f,f.name)
    for n in manifest:
        d=assets/n['folder']
        for name in ['mark.svg','mark-mono.svg','mark.png','identity-reference.png','pattern.svg','pattern.png','construction.svg','app-icon.svg','app-icon.png','mockup.jpg','mockup-prompt.txt']:
            z.write(d/name,f'assets/{n["folder"]}/{name}')
    for f in (root/'fonts').rglob('*'):
        if f.is_file():z.write(f,f.relative_to(root))
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    print(json.dumps({'archive':str(out.resolve()),'bytes':out.stat().st_size,'entries':len(z.namelist()),'identities':len(manifest),'correctionBytes':(root/'asset-corrections-v2.json').stat().st_size}))
