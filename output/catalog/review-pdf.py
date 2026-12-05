"""Inspect a downloaded catalog and render compact visual review sheets."""
import argparse
import json
from pathlib import Path
from pypdf import PdfReader
import pypdfium2 as pdfium
from PIL import Image, ImageDraw

parser = argparse.ArgumentParser()
parser.add_argument('pdf')
parser.add_argument('--out', default='tmp/pdfs/catalog-review')
args = parser.parse_args()
source = Path(args.pdf)
out = Path(args.out)
out.mkdir(parents=True, exist_ok=True)
names = json.loads((Path(__file__).parent / 'names.json').read_text(encoding='utf-8-sig'))
reader = PdfReader(source)
texts = [p.extract_text() or '' for p in reader.pages]
hits = {n['latin']: [i+1 for i, t in enumerate(texts) if n['latin'].casefold() in t.casefold()] for n in names}
report = {'pages': len(reader.pages), 'name_pages': hits,
          'names_missing_in_text': [n for n, pages in hits.items() if not pages],
          'empty_text_pages': [i+1 for i, t in enumerate(texts) if not t.strip()],
          'landscape_pages': sum(float(p.mediabox.width) > float(p.mediabox.height) for p in reader.pages)}
(out/'inspection.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
doc = pdfium.PdfDocument(str(source))
thumbs = []
for i in range(len(doc)):
    page = doc[i]
    image = page.render(scale=0.8).to_pil().convert('RGB')
    image.thumbnail((480, 320))
    tile = Image.new('RGB', (500, 355), '#e7e7e7')
    tile.paste(image, ((500-image.width)//2, 10))
    ImageDraw.Draw(tile).text((12, 333), str(i+1), fill='black')
    thumbs.append(tile)
    if i in [0, 2, 5, 10, 11, 12, 13, len(doc)-1]:
        page.render(scale=1.6).to_pil().save(out/f'page-{i+1:02d}.png')
    page.close()
for k in range(0, len(thumbs), 12):
    batch = thumbs[k:k+12]
    sheet = Image.new('RGB', (1500, 355*((len(batch)+2)//3)), 'white')
    for j, tile in enumerate(batch):
        sheet.paste(tile, ((j%3)*500, (j//3)*355))
    sheet.save(out/f'contact-{k//12+1:02d}.jpg', quality=92)
print(json.dumps(report, ensure_ascii=False, indent=2))
