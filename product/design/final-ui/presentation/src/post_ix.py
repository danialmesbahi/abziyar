# Post-process the interactive PDF: every named destination points to the top of its own slide; clean metadata.
import re, sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, NameObject, NumberObject, DictionaryObject, TextStringObject, FloatObject
HERE = sys.path[0]
src, dst = sys.argv[1], sys.argv[2]
ids = re.findall(r'<section class="slide[^"]*" data-id="([^"]+)"', open(f'{HERE}/ix.html', encoding='utf8').read())
w = PdfWriter(clone_from=src)
assert len(w.pages) == len(ids), (len(w.pages), len(ids))
H = float(w.pages[0].mediabox.height)
dests = DictionaryObject()
for i, sid in enumerate(ids):
    dests[NameObject('/' + sid)] = ArrayObject([w.pages[i].indirect_reference, NameObject('/XYZ'), NumberObject(0), FloatObject(H), NumberObject(0)])
root = w._root_object
root[NameObject('/Dests')] = w._add_object(dests)
# links: make sure every link points by name (Chrome writes /Dest names); count unresolved
miss = 0
for p in w.pages:
    for a in p.get('/Annots') or []:
        a = a.get_object()
        if a.get('/Subtype') != '/Link': continue
        d = a.get('/Dest')
        if d is not None and str(d) not in dests: miss += 1
root[NameObject('/PageMode')] = NameObject('/UseNone')
w.metadata = None
w.add_metadata({'/Title': 'طراحی نهایی آبزیار', '/Author': 'آبزیار', '/Creator': 'آبزیار', '/Producer': 'آبزیار', '/Subject': 'طراحی نهایی محصول آبزیار، آبان ۱۴۰۵'})
w.write(dst)
print('pages', len(ids), 'unresolved links', miss)
