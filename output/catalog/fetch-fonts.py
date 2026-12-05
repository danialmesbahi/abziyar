"""Download open font files and their licenses from Google's official font repository."""
import json
import urllib.request
from pathlib import Path

root=Path(__file__).parent/'fonts'
root.mkdir(exist_ok=True)
for family in ['vazirmatn','lalezar','amiri','notokufiarabic']:
    req=urllib.request.Request(f'https://api.github.com/repos/google/fonts/contents/ofl/{family}',headers={'User-Agent':'BrandCatalog/1.0'})
    listing=json.load(urllib.request.urlopen(req,timeout=20))
    candidates=[x for x in listing if x['name'].endswith('.ttf') and 'Italic' not in x['name']]
    chosen=next((x for x in candidates if 'Bold' in x['name']),candidates[0])
    dest=root/family;dest.mkdir(exist_ok=True)
    for item in [chosen]+[x for x in listing if x['name']=='OFL.txt']:
        data=urllib.request.urlopen(item['download_url'],timeout=30).read()
        (dest/item['name']).write_bytes(data)
    (dest/'source.json').write_text(json.dumps({'family':family,'source':chosen['download_url'],'license':'OFL.txt'},indent=2),encoding='utf-8')
    print(family, chosen['name'])
