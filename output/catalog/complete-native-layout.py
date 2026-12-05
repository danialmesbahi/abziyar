"""Expand Claude Design's supplied-assets page layout into 48 static sections.

The layout is downloaded through the app UI; symbols and photos remain supplied assets.
No remote API is used. Upload the completed source through the app UI.
"""
import re,json,base64,html
from pathlib import Path
root=Path(__file__).parent
source=(root/'claude-supplied-assets-draft.dc.html').read_text(encoding='utf-8')
manifest=json.loads((root/'identity-assets/manifest.json').read_text(encoding='utf-8'))
base=(root/'brand-catalog.html').read_text(encoding='utf-8')
sections=re.findall(r'<section\b[\s\S]*?</section>',source)
template=next(s for s in sections if 'data-label="01 Stima"' in s)
fa=lambda n:str(n).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
uri=lambda p:'data:image/svg+xml;base64,'+base64.b64encode(p.read_bytes()).decode()
boards=[]
for n in manifest:
    i=n['index'];folder=n['folder'];batch='01' if i<=14 else '02' if i<=29 else '03'
    s=template
    s=s.replace('01 Stima',f'{i:02d} {n["latin"]}')
    s=s.replace('۰۱',fa(f'{i:02d}')).replace('استیما',html.escape(n['fa'])).replace('Stima',html.escape(n['latin']))
    s=s.replace('uploads/handoff-batch-01/assets/01-stima/',f'uploads/handoff-batch-{batch}/assets/{folder}/')
    s=s.replace('ایتالیایی',html.escape(n['group']))
    board=re.search(r'<section\b[^>]*id="n'+str(i)+r'"[\s\S]*?</section>',base)
    concept=n['concept']
    note='ثبت، دامنه و تمایز نام بررسی نهایی نشده است.'
    if board:
        cm=re.search(r'<p class="concept">([\s\S]*?)</p>',board.group())
        if cm:concept=html.unescape(re.sub('<[^>]+>','',cm.group(1)))
        m=re.search(r'<[^>]*class="name-note"[^>]*>([\s\S]*?)</[^>]+>',board.group())
        if m:note=html.unescape(re.sub('<[^>]+>','',m.group(1)))
    s=s.replace('برآورد، ارزیابی و اعتبار حرفه‌ای',html.escape(concept))
    s=s.replace('معنای واژه در Treccani: برآورد/ارزیابی و احترام؛ معنی «هوش مصنوعی مزرعه» نیست.',html.escape(note))
    s=s.replace('غربال مشابهت تکمیل‌نشده','مفهومی؛ نیازمند بررسی')
    for old,new in [('#263D35',n['ink']),('#C5DF73',n['accent']),('#EEEDE4',n['paper'])]:s=s.replace(old,new)
    for key,filename in [('icon','app-icon.svg'),('pattern','pattern.svg'),('construction','construction.svg')]:
        s=s.replace('{{a01.'+key+'}}',uri(root/'identity-assets'/folder/filename))
    s=s.replace('صفحهٔ ۳ از ۴۸',f'صفحهٔ {fa(i+2)} از ۴۸')
    boards.append(s)
source=source.replace(template+'\n<!--IDENTITY_PAGES-->','\n'.join(boards))
assert source.count('<section ')==48,source.count('<section ')
assert '{{' not in source
source=re.sub(r'<script type="text/x-dc" data-dc-script>[\s\S]*?</script>','',source)
source=source.replace('</body>','<script type="text/x-dc" data-dc-script>class Component extends DCLogic { renderVals() { return {}; } }</script>\n</body>')
(root/'native-complete-static.dc.html').write_text(source,encoding='utf-8')
(root/'native-final-v2.dc.html').write_text(source,encoding='utf-8')
print(json.dumps({'sections':len(re.findall('<section ',source)),'bytes':len(source.encode()),'file':str((root/'native-final-v2.dc.html').resolve())}))
