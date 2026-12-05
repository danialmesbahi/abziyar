# DS v3.1 (2026-11-16): bring tokens.json measurements in line with final UI v19 (all-flows/src/hf_css.py).
# From v3.1 on, project/tokens.json is the single source; run tokens_css.py after this to rebuild tokens.css.
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else '/work/ds/project'
t = json.load(open(f'{P}/tokens.json', encoding='utf8'))
t['version'] = 3.1
t['meta']['source'] = 'final UI v19 (product/design/final-ui/all-flows/src/hf_css.py) + brand/colors palette; tokens.json is the single source from v3.1'

def find(lst, name):
    for x in lst:
        if x['name'] == name:
            return x
    raise KeyError(name)

def setc(name, day, night, usage=None, after=None):
    L = t['color']['tokens']
    try:
        x = find(L, name)
    except KeyError:
        x = {'name': name, 'value': {}, 'usage': ''}
        i = [y['name'] for y in L].index(after) + 1 if after else len(L)
        L.insert(i, x)
    x['value'] = {'day': day, 'night': night}
    if usage:
        x['usage'] = usage

# ---- colour: Liquid Glass as built in final UI (Dani 11-09) ----
setc('glass', 'rgba(255,255,255,0.62)', 'rgba(150,162,180,0.16)',
     'شیشه مایع iOS 26 لایه ناوبری و کنترل: دکمه گرد نوار بالا، نوار زبانه‌ها، ریل تبلت. شفاف و خنثی، همیشه با blur ۱۴ و saturate ۱۹۰٪، لبه نوری glass-rim و shadow-glass. محتوا هرگز شیشه‌ای نیست.')
setc('glass-rim-1', 'rgba(255,255,255,1)', 'rgba(255,255,255,0.40)',
     'لبه نوری شیشه، روشن‌ترین نقطه در گوشه بالا-راست: گرادیان ۱۳۵ درجه یک پیکسلی دور شیشه.', after='glass-tint')
setc('glass-rim-2', 'rgba(255,255,255,0.70)', 'rgba(255,255,255,0.16)',
     'لبه نوری شیشه در گوشه پایین-چپ (انتهای همان گرادیان).', after='glass-rim-1')
setc('glass-edge', 'rgba(15,23,42,0.06)', 'rgba(255,255,255,0.03)',
     'خط نیم‌پیکسلی دور شیشه تا روی زمینه روشن هم لبه داشته باشد.', after='glass-rim-2')
setc('glass-sel', 'rgba(15,23,42,0.07)', 'rgba(255,255,255,0.12)',
     'قرص خنثی زیر زبانه یا آیتم انتخاب‌شده روی شیشه (نوار زبانه‌ها، ریل تبلت). آیکن و برچسب رویش accent-text. بدون رنگ آبی.', after='glass-edge')
setc('glass-tint', 'rgba(9,183,220,0.16)', 'rgba(63,203,235,0.20)',
     'قرص آبی کم‌رنگ روی شیشه فقط برای دکمه عمل toast و آیتم فعال نوار کناری دسکتاپ. زبانه گوشی از glass-sel استفاده می‌کند.')
setc('control-line', '#CBD3DC', '#6B788C',
     'خط ۱ پیکسلی دور دکمه دوم، فیلد، برچسب و chip: slate ۳۰۰ در روز؛ در شب #6B788C تا روی فیلد و صفحه به ۳ به ۱ برسد.')
setc('seg-track', '#E2E7ED', '#1A2333',
     'ریل کنترل بخش‌بندی (segmented) مثل iOS: fill-2 در روز، fill-1 در شب. بدون خط دور.', after='thumb')
setc('seg-thumb', '#FFFFFF', '#263142',
     'دسته گزینه انتخاب‌شده segmented با shadow-seg: سفید در روز، fill-2 در شب.', after='seg-track')

# ---- shadows ----
S = t['shadow']['tokens']
g = find(S, 'shadow-glass')
g['value'] = {'day': 'inset 0 0 0 0.5px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.05), 0 8px 22px rgba(15,23,42,0.10)',
              'night': 'inset 0 0 0 0.5px rgba(255,255,255,0.03), 0 8px 22px rgba(0,0,0,0.32)'}
g['usage'] = 'سایه بلند شدن شیشه مایع با خط نیم‌پیکسلی glass-edge. لبه نوری جداست (glass-rim-1 و glass-rim-2).'
if not any(x['name'] == 'shadow-seg' for x in S):
    S.append({'name': 'shadow-seg', 'value': {'day': '0 1px 2px rgba(11,18,32,0.10), 0 3px 8px rgba(11,18,32,0.08)',
                                              'night': 'inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 3px rgba(0,0,0,0.35)'},
              'usage': 'دسته انتخاب‌شده segmented.'})

# ---- type ----
def sety(name, size, lh, w=None, usage=None, group=None, sample=None, after=None):
    for G in t['type']['groups']:
        for s in G['styles']:
            if s['name'] == name:
                s['fontSize'], s['lineHeight'] = f'{size}px', f'{lh}px'
                if w is not None: s['fontWeight'] = w
                if usage: s['usage'] = usage
                return
    G = next(G for G in t['type']['groups'] if G['name'] == group)
    i = [s['name'] for s in G['styles']].index(after) + 1
    G['styles'].insert(i, {'name': name, 'fontSize': f'{size}px', 'lineHeight': f'{lh}px', 'fontWeight': w, 'usage': usage, 'sample': sample})

sety('large-title', 34, 41, 700, 'عنوان بزرگ صفحه‌های اصلی زبانه‌ها («امروز»، «استخرها»)؛ اندازه large title در iOS.')
sety('title-2', 22, 30)
sety('body', 17, 26)
sety('subhead', 15, 22)
sety('row', 17, 24, 400, 'عنوان ردیف فهرست گروهی.', group='Touch', sample='استخر ۳', after='body')
sety('num-entry', 24, 32, 700, 'عدد ثبت کنار استخر در فیلد عددی ۵۶ (اکسیژن، دما، غذا، تلفات، تعویض آب، نمونه‌برداری). Dani ۱۸ آبان: فقط همین فیلدها بزرگ‌اند.')
sety('num-hero', 34, 42, 700, 'عدد قهرمان: یک عدد مهم در کارت (اکسیژن استخر بحرانی، زی‌توده).')
sety('num-stat', 22, 30, 700, 'عدد کاشی آمار گوشی (p-stat).', group='Numbers', sample='۴٫۲', after='num-metric')
sety('d-title-1', 28, 36)

# ---- size ----
Z = t['size']['tokens']
def sets(name, v, usage=None, after=None):
    try:
        x = find(Z, name)
    except KeyError:
        x = {'name': name, 'value': '', 'usage': ''}
        i = [y['name'] for y in Z].index(after) + 1
        Z.insert(i, x)
    x['value'] = v
    if usage: x['usage'] = usage

sets('size-field', '48px', 'فیلد متن و انتخاب در گوشی، متن ۱۷.')
sets('size-field-number', '56px', 'فیلد عددی ثبت کنار استخر (فقط عددهای روزانه کارشناس)، عدد num-entry ۲۴ پررنگ. Dani ۱۸ آبان: ۷۲ و ۳۴ خیلی بزرگ بود.')
sets('size-row', '46px', 'کمترین ارتفاع ردیف فهرست گوشی با padding ۱۰ و ۱۶؛ ردیف دوخطی خودش بلندتر می‌شود.')
sets('size-row-2', '65px', 'ردیف دوخطی گوشی: ۱۰ + عنوان ۲۴ + ۱ + زیرعنوان ۲۰ + ۱۰.')
sets('size-search', '40px', 'فیلد جست‌وجوی کپسولی گوشی روی fill-1.', after='size-segmented')
sets('size-switch', '51px', 'کلید روشن/خاموش iOS: ۵۱ در ۳۱، دسته ۲۷.', after='size-search')
sets('size-chip', '36px', 'chip فیلتر و انتخاب؛ ناحیه لمس با padding نامرئی به ۴۸ می‌رسد.', after='size-switch')
sets('size-status', '22px', 'برچسب وضعیت (عادی، بررسی، بحرانی) با متن ۱۲.', after='size-chip')
sets('size-action-tile', '72px', 'کاشی کار «ثبت تازه» (ActionTile)، سه ستون در گوشی.', after='size-status')
sets('size-d-row', '50px', 'ردیف جدول و فهرست دسکتاپ.')
sets('size-d-segmented', '36px', 'segmented دسکتاپ داخل فرم، هم‌قد فیلد.', after='size-d-field')
sets('size-glass-blur', '14px', 'blur شیشه مایع نوارها و دکمه‌ها، همیشه با saturate ۱۹۰٪. برگه ۳۰ و toast ۲۴.')
sets('size-tabbar', '62px', 'نوار زبانه‌های شیشه‌ای کپسولی iOS 26: ۲۵ از دو طرف و ۲۱ بالای لبه پایین؛ آیکن ۲۴ و برچسب ۱۱.')

# ---- radius ----
R = t['radius']['tokens']
def setr(name, v, usage, after=None):
    try:
        x = find(R, name)
    except KeyError:
        x = {'name': name}
        i = [y['name'] for y in R].index(after) + 1
        R.insert(i, x)
    x['value'] = f'{v}px'; x['usage'] = usage

setr('radius-sm', 10, 'خانه در حال ویرایش جدول دسکتاپ، مربع آیکن کوچک.')
setr('radius-d-field', 12, 'فیلد و آیتم نوار کناری دسکتاپ.', after='radius-sm')
setr('radius-md', 14, 'فیلد گوشی، کاشی واقعیت (efacts)، کادر پرسش «درست است؟».')
setr('radius-tile', 16, 'کاشی کار، کاشی عکس، خانه کد ورود، کارت مقایسه.', after='radius-md')
setr('radius-stat', 18, 'کاشی آمار، جدول گوشی و دسکتاپ، چرخ زمان.', after='radius-tile')
setr('radius-lg', 20, 'بنر، نمودار، پنل دسکتاپ، حباب پیام.')
setr('radius-card', 22, 'کارت محتوا، گروه فهرست، کارت استخر، کارت مشاور هوشمند (iOS inset grouped).', after='radius-lg')
setr('radius-xl', 28, 'پنجره تأیید (alert) و پنجره دسکتاپ.')
setr('radius-2xl', 40, 'برگه پایینی شیشه‌ای با ۸ پیکسل فاصله از لبه‌ها (هم‌مرکز با گوشه گوشی).')

json.dump(t, open(f'{P}/tokens.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('tokens.json -> v3.1')
