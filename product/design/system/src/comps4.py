from icons import icon as I
from comps1 import comp, spec, cell, LOGO

FA = str.maketrans('0123456789.,', '۰۱۲۳۴۵۶۷۸۹٫٬')
def fa(x): return str(x).translate(FA)

# ---------------- Data table ----------------
rows = [
 ('استخر ۱', ('۵٫۴', ''), ('۲۸٫۷', ''), '۶:۰۵', f'<span class="az-rec az-rec--accent">{I("check")}وارد شد</span>', ''),
 ('استخر ۲', ('۵٫۱', ''), ('۸۲', 'is-error'), '۶:۰۹', f'<span class="az-rec az-rec--crit msg">{I("rejected")}دما بیشتر از ۴۵ نمی‌شود</span>', ''),
 ('استخر ۳', ('۲٫۸', 'crit'), ('۲۸٫۶', ''), '۶:۱۵', f'<span class="az-rec az-rec--crit">{I("crit")}بحرانی، زیر ۴٫۰</span>', ''),
 ('استخر ۴', ('۹٫۸', 'is-warn'), ('۲۸٫۸', ''), '۶:۲۰', f'<span class="az-rec az-rec--warn msg">{I("warn")}با دیروز (۵٫۰) خیلی فرق دارد</span>', ''),
 ('استخر ۵', ('—', 'is-ro'), ('—', 'is-ro'), '', '<span class="az-rec">اندازه‌گیری نشد: دستگاه خراب</span>', ''),
 ('استخر ۶', ('', 'is-focus ph'), ('', 'ph'), '', '<span class="az-rec">مانده</span>', 'is-selected'),
 ('استخر ۷', None, None, '', '<span class="az-rec">بدون دوره</span>', ''),
 ('استخر ۸', ('', 'ph'), ('', 'ph'), '', '<span class="az-rec">مانده</span>', ''),
]
def tcell(v):
    if v is None: return '<td class="num"><span class="az-mute">—</span></td>'
    val, cls = v
    if cls == 'crit':
        return f'<td class="num"><span class="cell" style="color:var(--crit);font-weight:600">{I("crit")}{val}</span></td>'
    return f'<td class="num"><span class="cell {cls}">{val}</span></td>'
trs = ''.join(f'<tr class="{sel}"><td><b style="font-weight:600">{n}</b></td>{tcell(o)}{tcell(t)}<td class="num az-2">{tm}</td><td>{st}</td></tr>' for n, o, t, tm, st, sel in rows)

comp('DataTable', 'Data', 560, '''# DataTable

جدول داده دسکتاپ و تبلت افقی. برای ثبت دور در یک صفحه (۸ استخر)، فهرست مشتری‌ها و گزارش‌ها.

- سرستون `caption` پررنگ `text-2`، چسبان بالا؛ ردیف ۴۴ (تبلت لمسی ۵۶)، خط `border` بین ردیف‌ها، هاور `fill-1`، ردیف فعال `accent-soft`.
- عددها راست‌به‌چپ ولی هم‌تراز با انتهای ستون (`text-align: end`) و tabular، تا ممیزها زیر هم باشند.
- خانه قابل ویرایش: کادر ۳۲ با `radius-sm` و لبه `border`؛ فوکوس ۲ پیکسل `focus`. غیرعادی `warn-bg` با پیام در ستون وضعیت، ناممکن `crit-bg` با پیام، فقط خواندنی `surface-sunken`.
- خطای هر خانه کنار همان ردیف نوشته می‌شود، نه در toast یا بالای جدول.
- کیبورد: Enter و Tab به خانه بعدی همان ستون یا ردیف؛ Esc ویرایش را لغو می‌کند؛ پیش‌نویس هر لحظه در مرورگر نگه داشته می‌شود.
- جدول پهن‌تر از صفحه داخل ظرف خودش افقی اسکرول می‌شود و ستون نام ثابت می‌ماند.
''', f'''<div class="az-table-wrap"><table class="az-table"><thead><tr><th>استخر</th><th class="num">اکسیژن (میلی‌گرم در لیتر)</th><th class="num">دما (درجه)</th><th class="num">ساعت</th><th>وضعیت</th></tr></thead><tbody>{trs}</tbody></table></div>
{spec('دور صبح در دسکتاپ، پیش‌نویس. استخر ۶ فعال است و فوکوس در خانه اکسیژن آن است.')}''')

# ---------------- Advisor ----------------
comp('AdvisorCard', 'Smart advisor', 760, '''# AdvisorCard

پیشنهاد مشاور هوشمند برای فردای یک استخر: چه مقدار غذا، اکسیژن را بالای چه حدی نگه دارید. مشاور فقط پیشنهاد می‌دهد؛ هیچ ثبتی را خودش عوض نمی‌کند و تصمیم با آدم است.

## ساختار
1. برچسب «مشاور هوشمند» با آیکن قطب‌نما (`accent-text`) و نام استخر.
2. هر پیشنهاد در کاشی خاکستری `tile` (نه آکوای کم‌رنگ): نام پررنگ سیاه، عدد پیشنهادی ۲۸ پررنگ و بازه مجاز زیرش. رنگ آکوا فقط در برچسب «مشاور هوشمند» است.
3. اطمینان با سه میله و واژه (کم، متوسط، زیاد)؛ هرگز درصد بی‌معنی.
4. «چرا»: دو تا چهار دلیل ساده با عدد، هر کدام به داده‌ای که آدم خودش می‌تواند ببیند.
5. دو کار: «پذیرفتن» و «تغییر». بعد از تصمیم، کارت می‌گوید چه کسی، کی و چه تصمیمی گرفت.

## حالت‌ها
پیشنهاد، پذیرفته، تغییر داده شده (عدد آدم کنار عدد پیشنهاد)، داده کافی نیست (EmptyState)، کهنه (داده تازه رسیده و پیشنهاد دوباره حساب می‌شود).

## قاعده‌ها
- رنگ مشاور آکوا است، نه بنفش و نه گرادیان؛ هوش مصنوعی را با جلوه نشان نمی‌دهیم.
- پیشنهاد با هشدار یکی نیست؛ اگر خطر هست، StatusChip «بررسی» یا «بحرانی» کنار آن می‌آید.
- عدد پیشنهاد غذا در فیلد وعده فقط با لمس «پیشنهاد: …» گذاشته می‌شود.
''', f'''<div class="az-grid">
<div class="az-adv"><div class="az-row" style="justify-content:space-between"><span class="az-adv__tag">{I("advisor")}مشاور هوشمند، برنامه فردا</span><span class="az-chip az-chip--warn az-chip--sm">{I("warn")}بررسی</span></div>
<h3 class="az-card__title">استخر ۳</h3>
<div class="az-adv__rec"><span class="k">غذای کل فردا</span><span class="v">۳۸<small> کیلوگرم</small></span><span class="r">در ۴ وعده؛ بازه مناسب ۳۵ تا ۴۰. امروز ۴۲ بود.</span></div>
<div class="az-adv__rec"><span class="k">اکسیژن شب را بالای این حد نگه دارید</span><span class="v">۵٫۰<small> میلی‌گرم در لیتر</small></span><span class="r">هواده ۲ از ۲۲:۰۰ تا ۶:۰۰ روشن.</span></div>
<div class="az-row" style="justify-content:space-between"><span class="az-conf"><span class="bars"><i class="on"></i><i class="on"></i><i></i></span>اطمینان متوسط</span><button class="az-btn az-btn--plain az-btn--sm">داده‌های استفاده‌شده</button></div>
<ul class="az-why"><li>اکسیژن امروز ساعت ۶:۱۵ به ۲٫۸ رسید.</li><li>وعده ۱ امروز ۹۰٪ خورده شد.</li><li>میانگین وزن ۱۲٫۴ گرم (زیست‌سنجی ۳ آبان).</li></ul>
<div class="az-row"><button class="az-btn az-btn--primary az-btn--sm">پذیرفتن</button><button class="az-btn az-btn--gray az-btn--sm">تغییر</button></div></div>
<div class="az-col">
<div class="az-adv"><span class="az-adv__tag">{I("advisor")}برنامه فردا، استخر ۸</span><div class="az-adv__rec"><span class="k">غذای کل فردا</span><span class="v">۲۷<small> کیلوگرم</small></span></div><div class="az-adv__decided">{I("ok", cls="az-icon")}<span>حسین کریمی پذیرفت، ۲۱:۱۰</span></div></div>
<div class="az-adv"><span class="az-adv__tag">{I("advisor")}برنامه فردا، استخر ۶</span><div class="az-adv__rec"><span class="k">غذای کل فردا</span><span class="v">۳۵<small> کیلوگرم</small></span><span class="r">پیشنهاد ۴۰ بود. دلیل: «اشتها از دیروز کم شده».</span></div><div class="az-adv__decided">{I("edit")}<span>علی رضایی تغییر داد، ۲۰:۴۵</span></div></div>
</div></div>''')

comp('ForecastCard', 'Smart advisor', 640, '''# ForecastCard

پیش‌بینی مسیر یک استخر در ۵ روز، ۱۰ روز و تا برداشت، و راهکارهایی که نتیجه را بهتر می‌کنند.

- بالای کارت SegmentedControl افق: «۵ روز | ۱۰ روز | تا برداشت».
- جمله اصلی خبر را با عدد می‌گوید: «بازماندگی در ۵ روز به ۷۳٪ می‌رسد». کنارش وضعیت (StatusChip).
- سه عدد اصلی در `az-facts`: بازماندگی، زی‌توده، روز برداشت.
- راهکارها فهرستی‌اند؛ هر کدام کار، زمان و اثر برآوردی («+۲٪ بازماندگی»). لمس راهکار سناریو را روی نمودار نشان می‌دهد (ForecastChart).
- دقت گذشته همیشه دیده می‌شود: «پیش‌بینی ۵ روزه این مزرعه در ۳۰ روز گذشته به‌طور میانگین ۲ درصد با واقعیت فاصله داشته».
''', f'''<div class="az-adv" style="max-width:420px"><div class="az-row" style="justify-content:space-between"><span class="az-adv__tag">{I("forecast")}پیش‌بینی، استخر ۳</span><span class="az-conf"><span class="bars"><i class="on"></i><i class="on"></i><i></i></span>متوسط</span></div>
<div class="az-seg az-seg--block"><button aria-pressed="true">۵ روز</button><button aria-pressed="false">۱۰ روز</button><button aria-pressed="false">تا برداشت</button></div>
<div class="az-row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><h3 class="az-card__title" style="font-size:17px;line-height:26px">بازماندگی در ۵ روز به ۷۳٪ می‌رسد</h3><span class="az-chip az-chip--warn az-chip--sm">{I("down-trend")}افت</span></div>
<div class="az-facts"><div><b>۷۳٪</b><span>بازماندگی</span></div><div><b>۲٬۰۴۰</b><span>زی‌توده، کیلوگرم</span></div><div><b>روز ۹۵</b><span>برداشت</span></div></div>
<div class="az-group__head" style="padding:0">راهکارها</div>
<div class="az-list" style="box-shadow:inset 0 0 0 1px var(--border)">
<div class="az-li is-two"><span class="az-li__body"><span class="az-li__title">هواده دوم را شب روشن نگه دارید</span><span class="az-li__sub">از امشب؛ اثر برآوردی +۲٪ بازماندگی</span></span>{I("forward", cls="az-icon az-li__chev")}</div>
<div class="az-li is-two"><span class="az-li__body"><span class="az-li__title">غذا را ۱۰٪ کم کنید</span><span class="az-li__sub">۳ روز؛ کمتر شدن بار آلی</span></span>{I("forward", cls="az-icon az-li__chev")}</div>
</div>
<span class="az-mute" style="font-size:13px;line-height:20px">بازماندگی پیش‌بینی‌شده ۵ روزه این مزرعه در ۳۰ روز گذشته به‌طور میانگین ۲ درصد با واقعیت فاصله داشته است.</span></div>''')

# ---------------- Charts ----------------
def xs(n, x0, x1):  # RTL: index 0 (oldest) at right x1, newest at left x0
    return [x1 - i * (x1 - x0) / (n - 1) for i in range(n)]

def trend_svg():
    W, H, L, R, T, B = 560, 220, 40, 540, 16, 186
    vals = [5.6, 5.3, 5.4, 5.0, 4.6, 5.2, 2.8]
    days = ['۳۰ مهر', '۱ آبان', '۲ آبان', '۳ آبان', '۴ آبان', '۵ آبان', '۶ آبان']
    y = lambda v: B - v / 8 * (B - T)
    X = xs(7, L + 12, R - 12)
    g = ''.join(f'<line class="grid" x1="{L}" x2="{R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text class="axis" x="{R + 6}" y="{y(v) + 4:.1f}" text-anchor="start">{fa(v)}</text>' for v in (0, 2, 4, 6, 8))
    pts = ' '.join(f'{X[i]:.1f},{y(v):.1f}' for i, v in enumerate(vals))
    area = f'{X[0]:.1f},{B} ' + pts + f' {X[-1]:.1f},{B}'
    xl = ''.join(f'<text class="axis" x="{X[i]:.1f}" y="{B + 20}" text-anchor="middle">{d}</text>' for i, d in enumerate(days))
    dots = ''.join(f'<circle class="o2-dot" cx="{X[i]:.1f}" cy="{y(v):.1f}" r="3.5"/>' for i, v in enumerate(vals[:-1]))
    last = f'<circle class="low" cx="{X[-1]:.1f}" cy="{y(vals[-1]):.1f}" r="5.5"/><text class="thr-text" x="{X[-1]:.1f}" y="{y(vals[-1]) + 20:.1f}" text-anchor="middle">۲٫۸</text>'
    thr = f'<line class="thr-crit" x1="{L}" x2="{R}" y1="{y(4):.1f}" y2="{y(4):.1f}"/><text class="thr-text" x="{R - 4}" y="{y(4) - 8:.1f}" text-anchor="start">آستانه ۴٫۰</text>'
    return f'<svg class="az-chart" viewBox="0 0 {W + 20} {H + 10}" role="img" aria-label="اکسیژن صبح استخر ۳ در ۷ روز؛ امروز ۲٫۸ زیر آستانه ۴٫۰">{g}<polygon class="o2-fill" points="{area}"/><polyline class="o2" points="{pts}"/>{thr}{dots}{last}{xl}</svg>'

def forecast_svg():
    W, H, L, R, T, B = 560, 240, 44, 540, 20, 196
    d0, d1 = 30, 95
    x = lambda d: R - (d - d0) / (d1 - d0) * (R - L)
    y = lambda v: B - (v - 1000) / 2500 * (B - T)
    g = ''.join(f'<line class="grid" x1="{L}" x2="{R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text class="axis" x="{R + 6}" y="{y(v) + 4:.1f}" text-anchor="start">{fa(f"{v/1000:g}")} تن</text>' for v in (1000, 2000, 3000))
    act = [(35, 1620), (42, 1860), (45, 1930)]
    fc = [(45, 1930), (50, 2040), (55, 2160), (65, 2380), (80, 2620), (95, 2800)]
    lo = [(45, 1930), (50, 1990), (55, 2060), (65, 2220), (80, 2420), (95, 2500)]
    hi = [(45, 1930), (50, 2090), (55, 2250), (65, 2530), (80, 2830), (95, 3100)]
    alt = [(45, 1930), (55, 2210), (65, 2470), (80, 2760), (95, 3000)]
    P = lambda arr: ' '.join(f'{x(d):.1f},{y(v):.1f}' for d, v in arr)
    band = P(hi) + ' ' + P(list(reversed(lo)))
    xl = ''.join(f'<text class="axis" x="{x(d):.1f}" y="{B + 20}" text-anchor="middle">روز {fa(d)}</text>' for d in (30, 45, 65, 80, 95))
    today = f'<line class="today" x1="{x(45):.1f}" x2="{x(45):.1f}" y1="{T}" y2="{B}"/><text class="lbl" x="{x(45) - 4:.1f}" y="{T + 2}" text-anchor="end">امروز</text>'
    lab = f'<text class="lbl" x="{x(95) + 4:.1f}" y="{y(2800) + 20:.1f}" text-anchor="start">۲٫۸ تن</text><text class="lbl" x="{x(95) + 4:.1f}" y="{y(3000) - 10:.1f}" text-anchor="start" style="fill:var(--ok)">با راهکار ۳٫۰</text>'
    dots = ''.join(f'<circle class="o2-dot" style="fill:var(--text)" cx="{x(d):.1f}" cy="{y(v):.1f}" r="3.5"/>' for d, v in act)
    return f'<svg class="az-chart" viewBox="0 0 {W + 30} {H + 10}" role="img" aria-label="پیش‌بینی زی‌توده استخر ۳ تا برداشت در روز ۹۵: ۲٫۸ تن، با راهکار ۳٫۰ تن">{g}<polygon class="band" points="{band}"/>{today}<polyline class="actual" points="{P(act)}"/><polyline class="fc" points="{P(fc)}"/><polyline class="alt" points="{P(alt)}"/>{dots}{lab}{xl}</svg>'

def bars_svg():
    W, H, L, R, T, B = 560, 180, 40, 540, 12, 146
    vals = [12, 9, 15, 11, 18, 22, 64]
    days = ['۳۰ مهر', '۱ آبان', '۲ آبان', '۳ آبان', '۴ آبان', '۵ آبان', '۶ آبان']
    y = lambda v: B - v / 80 * (B - T)
    X = xs(7, L + 30, R - 30)
    g = ''.join(f'<line class="grid" x1="{L}" x2="{R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text class="axis" x="{R + 6}" y="{y(v) + 4:.1f}" text-anchor="start">{fa(v)}</text>' for v in (0, 40, 80))
    b = ''.join(f'<rect class="bar{" hi" if v > 50 else ""}" x="{X[i] - 14:.1f}" y="{y(v):.1f}" width="28" height="{B - y(v):.1f}" rx="4"/>' for i, v in enumerate(vals))
    top = f'<text class="thr-text" x="{X[-1]:.1f}" y="{y(64) - 6:.1f}" text-anchor="middle">۶۴</text>'
    thr = f'<line class="thr-warn" x1="{L}" x2="{R}" y1="{y(50):.1f}" y2="{y(50):.1f}"/><text class="lbl" x="{R - 4}" y="{y(50) - 8:.1f}" text-anchor="start" style="fill:var(--warn)">آستانه ۵۰</text>'
    xl = ''.join(f'<text class="axis" x="{X[i]:.1f}" y="{B + 20}" text-anchor="middle">{d}</text>' for i, d in enumerate(days))
    return f'<svg class="az-chart" viewBox="0 0 {W + 20} {H + 10}" role="img" aria-label="تلفات دیده‌شده استخر ۳ در ۷ روز؛ امروز ۶۴ بالای آستانه ۵۰">{g}{thr}{b}{top}{xl}</svg>'

comp('TrendChart', 'Data', 380, '''# TrendChart

نمودار خطی یک شاخص در زمان، با آستانه. در صفحه استخر و گزارش.

- **جهت زمان راست‌به‌چپ است**: قدیمی‌تر سمت راست و امروز سمت چپ، هم‌جهت با خواندن فارسی و نوار پیشرفت. محور عدد سمت راست. (پیشنهادی، منتظر تأیید)
- خط ۲٫۵ پیکسل به رنگ شاخص (`metric-oxygen`)، سطح زیر خط بسیار کم‌رنگ، نقطه هر اندازه‌گیری.
- آستانه خط‌چین `crit-dot` با برچسب مستقیم «آستانه ۴٫۰»؛ نقطه زیر آستانه بزرگ‌تر و `crit-dot` با عددش.
- حداکثر سه شاخص در یک نمودار، هر خط با برچسب مستقیم، نه فقط راهنما.
- خطوط راهنما `chart-grid`، متن محور `text-3` با `caption-2`. عددهای محور فقط مقدارهایی‌اند که محور واقعاً دارد.
- داده جاافتاده با فاصله در خط نشان داده می‌شود، نه وصل کردن دو نقطه.
- لمس یا هاور یک نقطه: عدد، ساعت و ثبت‌کننده.
''', f'''<div class="az-card"><div class="az-card__head"><h3 class="az-card__title">اکسیژن صبح، ۷ روز</h3><span class="az-chip az-chip--crit az-chip--sm">{I("crit")}امروز بحرانی</span></div>{trend_svg()}</div>''')

comp('ForecastChart', 'Data', 420, '''# ForecastChart

داده واقعی و پیش‌بینی در یک نمودار: گذشته خط پر، آینده خط‌چین با نوار عدم قطعیت.

- واقعی: خط `text` با نقطه هر اندازه‌گیری. پیش‌بینی: خط‌چین `accent-graphic` از «امروز». نوار `chart-band` بازه محتمل.
- سناریو (راهکار): خط نقطه‌چین `ok` با برچسب مستقیم «با راهکار ۳٫۰».
- خط عمودی «امروز» `text-3` مرز گذشته و آینده است.
- جهت زمان مثل TrendChart راست‌به‌چپ؛ محور افقی روز دوره.
- راهنما زیر نمودار، با همان شکل خط‌ها.
''', f'''<div class="az-card"><div class="az-card__head"><h3 class="az-card__title">زی‌توده تا برداشت</h3><span class="az-mute" style="font-size:13px;line-height:20px">استخر ۳</span></div>{forecast_svg()}<div class="az-legend"><span><i></i>ثبت‌شده</span><span><i class="fc"></i>پیش‌بینی</span><span><i class="band"></i>بازه محتمل</span><span><i class="alt"></i>با راهکار</span></div></div>''')

comp('BarChart', 'Data', 320, '''# BarChart

ستونی برای شمارش در روز: تلفات دیده‌شده، مصرف خوراک.

- تلفات همیشه ستونی و خاکستری (`metric-mortality`)؛ ستون بالای آستانه `crit-dot` با عددش.
- آستانه خط‌چین `warn-dot`. گوشه بالای ستون ۴.
- ستون از صفر شروع می‌شود؛ محور عدد هرگز بریده نمی‌شود.
''', f'''<div class="az-card"><div class="az-card__head"><h3 class="az-card__title">تلفات دیده‌شده</h3><span class="az-mute" style="font-size:13px;line-height:20px">قطعه در روز</span></div>{bars_svg()}</div>''')

def spark(vals, w=120, h=32):
    mn, mx = min(vals), max(vals)
    X = xs(len(vals), 2, w - 2)
    pts = ' '.join(f'{X[i]:.1f},{h - 3 - (v - mn) / (mx - mn) * (h - 6):.1f}' for i, v in enumerate(vals))
    lx, ly = X[-1], h - 3 - (vals[-1] - mn) / (mx - mn) * (h - 6)
    return f'<svg class="az-chart" style="width:{w}px" viewBox="0 0 {w} {h}" aria-hidden="true"><polyline class="spark" points="{pts}"/><circle class="o2-dot" cx="{lx:.1f}" cy="{ly:.1f}" r="3"/></svg>'

comp('Sparkline', 'Data', 200, '''# Sparkline

نمودار کوچک بی‌محور کنار یک عدد، فقط برای نشان دادن جهت. جای نمودار کامل را نمی‌گیرد.

- ۱۲۰ در ۳۲، خط ۲ پیکسل، نقطه آخر (امروز) پررنگ در سمت چپ.
- همیشه کنار عدد امروز با واژه؛ برای صفحه‌خوان پنهان است چون عدد کنارش خوانده می‌شود.
''', f'''<div class="az-grid"><div class="az-kpi"><span class="az-kpi__label">اکسیژن صبح، استخر ۸</span><div class="az-row" style="justify-content:space-between"><span class="az-kpi__value">۵٫۶<small>میلی‌گرم در لیتر</small></span>{spark([5.1, 5.3, 5.2, 5.5, 5.4, 5.7, 5.6])}</div></div>
<div class="az-kpi"><span class="az-kpi__label">میانگین وزن، استخر ۳</span><div class="az-row" style="justify-content:space-between"><span class="az-kpi__value">۱۲٫۴<small>گرم</small></span>{spark([4.1, 5.9, 7.6, 9.2, 10.8, 12.4])}</div></div></div>''')

# ---------------- Domain ----------------
comp('LockedRecord', 'Farm', 520, '''# LockedRecord

نمایش ثبت قفل‌شده و اصلاح صاحب مزرعه. قانون: کارشناس بعد از «ثبت» نه اصلاح می‌کند نه پاک؛ فقط «گزارش اشتباه» می‌فرستد. صاحب مزرعه با دلیل و تا مهلت (پیشنهاد ۴۸ ساعت، شرکت باید تأیید کند) اصلاح می‌کند و اصلاح او هم بعد از ثبت قفل است.

- قفل: آیکن قفل و «ثبت شد ۶:۱۵» با `text-2`؛ قفل خطر نیست، پس رنگ وضعیت ندارد.
- مهلت (`az-deadline`): عادی `fill-1`، کمتر از ۶ ساعت کهربایی پر `warn-solid`، تمام‌شده `text-3` و دکمه اصلاح ناپدید می‌شود با جمله «مهلت اصلاح گذشت».
- نسخه‌ها: نسخه قدیمی خط‌خورده با `text-3`، نسخه تازه با نام، زمان و دلیل. هیچ نسخه‌ای پاک نمی‌شود.
''', f'''<div class="az-grid">
<div class="az-card"><div class="az-card__head"><span class="az-li__title strong">اکسیژن، استخر ۳</span><span class="az-lock">{I("lock")}ثبت شد ۶:۱۵</span></div><div class="az-row" style="justify-content:space-between"><span class="az-2">علی رضایی، دور صبح</span><b class="tnum" style="font-size:22px">۲٫۸</b></div><button class="az-btn az-btn--gray az-btn--sm" style="align-self:flex-start">{I("chat")}گزارش اشتباه به مالک</button></div>
<div class="az-card"><div class="az-card__head"><span class="az-li__title strong">اکسیژن، استخر ۳</span><span class="az-deadline">{I("clock")}اصلاح تا ۴۷ ساعت دیگر</span></div>
<div class="az-version old"><span class="az-2" style="font-size:13px;line-height:20px">علی رضایی، ۶:۱۵</span><span class="val tnum">۲٫۸</span></div>
<div class="az-version"><span class="az-2" style="font-size:13px;line-height:20px">حسین کریمی اصلاح کرد، ۹:۴۰</span><b class="val tnum">۳٫۸</b><span style="font-size:13px;line-height:20px">دلیل: «کارشناس ممیز را جابه‌جا زده بود؛ دستگاه ۳٫۸ نشان می‌داد.»</span></div></div>
<div class="az-col" style="align-items:flex-start"><span class="az-deadline is-soon">{I("clock")}۳ ساعت مانده</span><span class="az-deadline is-over">{I("lock")}مهلت اصلاح گذشت</span></div>
</div>''')

comp('ConsultantCard', 'Farm', 400, '''# ConsultantCard

کارت مشاور در فهرست «مشاوران» و سر پروفایل. صاحب مزرعه از روی همین کارت انتخاب می‌کند، پس هر ادعا منبعش را دارد.

- نشان «تأییدشده آبزیار» (`accent-text` با آیکن مهر) فقط بعد از تأیید تیم.
- سابقه: سال‌های اعلام‌شده با برچسب «به گفته مشاور»؛ همکاری‌های داخل آبزیار را سیستم می‌شمارد.
- ظرفیت آزاد (کمتر از ظرفیت استخر و مزرعه) و زمان معمول پاسخ در `az-facts`.
- هزینه تأییدشده هر استخر در ماه؛ پرداخت به آبزیار است، نه به مشاور.
- مشاور پر: «ظرفیت پر» خنثی و «درخواست ظرفیت اضافه» فقط اگر مشاور اجازه داده باشد.
''', f'''<div class="az-card" style="max-width:420px"><div class="az-row" style="flex-wrap:nowrap"><span class="az-avatar az-avatar--lg">س‌ن</span><div class="az-col" style="gap:0;flex:1"><b style="font-size:17px">سارا نوری</b><span class="az-verified">{I("verified")}تأییدشده آبزیار</span></div></div>
<span class="az-2" style="font-size:15px">تغذیه و کیفیت آب، بوشهر. ۸ سال سابقه به گفته مشاور.</span>
<div class="az-facts"><div><b>۴ استخر</b><span>ظرفیت آزاد</span></div><div><b>۱۲</b><span>همکاری در آبزیار</span></div><div><b>تا ۱ روز</b><span>پاسخ معمول</span></div></div>
<div class="az-row" style="justify-content:space-between"><span><b class="tnum">۱٬۲۰۰٬۰۰۰</b> <span class="az-2" style="font-size:13px;line-height:20px">تومان هر استخر در ماه (نمونه)</span></span><button class="az-btn az-btn--primary az-btn--sm">درخواست مشاوره</button></div></div>''')

comp('PhotoTile', 'Farm', 200, '''# PhotoTile

عکس پیوست ثبت (یادداشت، تلفات). روی گوشی ذخیره می‌شود و با بقیه ثبت فرستاده می‌شود.

- کاشی ۷۲ با `radius-md`؛ «افزودن» با آیکن دوربین و لبه `border`.
- در حال ارسال: پرده تیره و چرخنده. ارسال‌نشده: لبه `crit` و دکمه حذف قرمز؛ لمس آن «ارسال دوباره» یا «حذف» را می‌پرسد.
- پیش از «ثبت» حذف‌شدنی است؛ بعد از آن قفل مثل بقیه ثبت.
''', f'''<div class="az-photos"><span class="az-photo"><button class="x" aria-label="حذف عکس">{I("close")}</button></span><span class="az-photo" style="background:linear-gradient(200deg,#7E9A84 0%,#4C6A55 60%,#2E4234 100%)"><button class="x" aria-label="حذف عکس">{I("close")}</button></span><span class="az-photo up"><span class="az-spin"></span></span><button class="az-photo add" aria-label="افزودن عکس">{I("camera")}</button></div>
<div class="az-row">{spec('عکس ۱ و ۲ روی گوشی، ۳ در حال ارسال، کاشی افزودن.')}</div>''')

comp('Avatar', 'Farm', 140, '''# Avatar

نشان آدم با دو حرف اول نام. عکس پروفایل فقط برای مشاور.

- ۴۰ (فهرست)، ۵۶ (پروفایل)، ۲۸ (کنار ثبت و نسخه). زمینه `fill-2`، متن `text` پررنگ.
- رنگ تصادفی ندارد؛ نام کنار آن همیشه نوشته می‌شود.
''', f'''<div class="az-row"><span class="az-avatar az-avatar--lg">ح‌ک</span><span class="az-avatar">ع‌ر</span><span class="az-avatar">م‌ا</span><span class="az-avatar az-avatar--sm">س‌ن</span><span class="az-2" style="font-size:15px">حسین کریمی، علی رضایی، مریم احمدی، سارا نوری</span></div>''')
