from icons import icon as I
LOGO = '/_blob/7c7447d8fb1378c046dc8a2f06d58186'
C = []
def comp(name, group, height, readme, body, width=None):
    C.append(dict(name=name, group=group, height=height, readme=readme, body=body, width=width))

def spec(t): return f'<div class="az-spec">{t}</div>'
def cell(label, inner): return f'<div class="az-cell">{spec(label)}{inner}</div>'

# ---------------- Actions ----------------
comp('Button', 'Actions', 520, '''# Button

دکمه یک کار مشخص را با یک فعل انجام می‌دهد: «ثبت دور»، «ذخیره و استخر بعدی»، «لغو».

## پایه
دکمه‌ها از دکمه‌های iOS 26 پیروی می‌کنند: تخت، بدون سایه و بدون برق، کپسولی. مثل iOS، دکمه پررنگ رنگ تأکید اپ را می‌گیرد؛ رنگ تأکید آبزیار آکوای ۴۰۰ پالت است و همه رنگ‌های دکمه از پالت رسمی پروژه‌اند. حس امروزی از سادگی می‌آید: یک رنگ یکدست، برچسب با وزن متوسط (۵۰۰) و حرکت کوتاه هنگام لمس. شیشه فقط برای دکمه‌ای است که روی محتوا شناور است (`az-btn--glass`). مرجع: Apple HIG، بخش Buttons (به‌روزرسانی Liquid Glass، دسامبر ۲۰۲۵).

## گونه‌ها
| گونه | ظاهر | کاربرد |
|---|---|---|
| اصلی `az-btn--primary` | آکوای برند `primary` یکدست، برچسب سرمه‌ای `on-primary` (۷٫۹ به ۱) | محتمل‌ترین کار صفحه؛ حداکثر یکی |
| دوم `az-btn--gray` | `control` تخت (سفید، در شب slate ۸۰۰) با خط ۱ پیکسلی `control-line`، برچسب `text` | لغو، برگرد، کار خنثی |
| دوم رنگی `az-btn--tinted` | همان، با برچسب `primary-text` | کار دوم با اشاره به کار اصلی، مثل «برنامه فردا» |
| متنی `az-btn--plain` | فقط برچسب `primary-text` | کار سبک داخل ردیف و نوار بالا |
| مخرب `az-btn--danger` | قرمز ۷۰۰ پالت `danger` یکدست، برچسب سفید | پایان یا پاک کردن، فقط پس از تأیید |
| مخرب دوم `az-btn--danger-tinted` | دکمه دوم با برچسب `danger` | گزینه مخرب در پنجره تأیید، مثل اپل |
| شیشه‌ای `az-btn--glass` | `glass` با blur | فقط روی نقشه، عکس یا نمودار |

- بدون سایه، بدون گرادیان و بدون زمینه کم‌رنگ رنگی.

## اندازه‌ها
- همه دکمه‌ها کپسول‌اند (`radius-pill`).
- گوشی: بزرگ ۵۰ تمام‌عرض با برچسب ۱۷، معمولی ۴۴ با برچسب ۱۶، کوچک ۳۴ با برچسب ۱۴. ناحیه لمس همه با padding به ۴۸ می‌رسد.
- دسکتاپ: ۳۶ با برچسب ۱۴ و ۲۸ با برچسب ۱۳.
- وزن برچسب همیشه ۵۰۰.

## حالت‌ها
| حالت | ظاهر |
|---|---|
| پیش‌فرض | همان گونه |
| فشرده | کمی تیره‌تر (`primary-pressed`، `control-pressed`، `danger-pressed`) و کوچک شدن به ۰٫۹۷ در `duration-fast`؛ بدون هاله. دکمه متنی ۵۰٪ کم‌رنگ می‌شود |
| هاور (فقط وب و دسکتاپ) | `primary-hover` |
| فوکوس (فقط با صفحه‌کلید) | خط ۲ پیکسلی `focus-halo` با ۲ پیکسل فاصله؛ با لمس هرگز دیده نمی‌شود |
| غیرفعال | اصلی و مخرب: `fill-disabled` با `text-disabled`. دوم: همان خط مو با `text-disabled` |
| در حال انجام | چرخنده کنار برچسب و فعل در حال انجام، مثل «در حال ثبت»؛ لمس دوم پذیرفته نمی‌شود |

## قاعده‌ها
- برچسب فعل است و کار را دقیق می‌گوید؛ «باشه» و «تأیید» تنها ممنوع.
- دو دکمه هم‌نام در یک صفحه نیست.
- دکمه غیرفعال همیشه دلیلش را زیر فیلد یا کنار خودش دارد.
- در گوشی دکمه‌های پنجره تأیید زیر هم‌اند و کار اصلی بالاست؛ در دسکتاپ کنار هم‌اند و کار اصلی در سمت چپ آخر ردیف (در راست‌به‌چپ، انتهای ردیف).
''', f'''
<div class="az-row">{''.join(f'<button class="az-btn az-btn--{v}">{t}</button>' for v,t in [('primary','ثبت دور'),('gray','لغو'),('gray','چرا این پیشنهاد'),('plain','همه استخرها'),('danger','پایان همکاری'),('danger-tinted','لغو دسترسی')])}</div>
<div class="az-col" style="gap:24px">
{cell('حالت‌ها، اصلی', f'<div class="az-row"><button class="az-btn az-btn--primary">ثبت دور</button><button class="az-btn az-btn--primary is-pressed">فشرده</button><button class="az-btn az-btn--primary is-focus">فوکوس</button><button class="az-btn az-btn--primary" disabled>غیرفعال</button><button class="az-btn az-btn--primary"><span class="az-spin"></span>در حال ثبت</button></div>')}
{cell('حالت‌ها، دوم و مخرب', f'<div class="az-row"><button class="az-btn az-btn--gray">لغو</button><button class="az-btn az-btn--gray is-pressed">فشرده</button><button class="az-btn az-btn--gray is-focus">فوکوس</button><button class="az-btn az-btn--gray" disabled>غیرفعال</button><button class="az-btn az-btn--danger">حذف</button><button class="az-btn az-btn--danger is-pressed">فشرده</button></div>')}
{cell('با آیکن، کوچک ۳۴', f'<div class="az-row"><button class="az-btn az-btn--gray az-btn--sm">{I("plus")}افزودن عکس</button><button class="az-btn az-btn--tinted az-btn--sm">{I("advisor")}برنامه فردا</button><button class="az-btn az-btn--plain az-btn--sm">ویرایش</button></div>')}
{cell('دسکتاپ ۳۶ و ۲۸', f'<div class="az-row"><button class="az-btn az-btn--primary az-btn--desk">ثبت دور</button><button class="az-btn az-btn--gray az-btn--desk">پیش‌نویس بماند</button><button class="az-btn az-btn--gray az-btn--desk-sm">{I("download")}خروجی</button></div>')}
</div>
{cell('بزرگ ۵۰، تمام‌عرض در نوار چسبان پایین', '<div style="max-width:360px;display:flex;flex-direction:column;gap:8px"><button class="az-btn az-btn--primary az-btn--lg">ذخیره و استخر بعدی</button><button class="az-btn az-btn--primary az-btn--lg" disabled>اول به پرسش جواب دهید</button></div>')}
''')

comp('IconButton', 'Actions', 170, '''# IconButton

دکمه فقط‌آیکن برای کارهای آشنا در نوار بالا و ردیف: بستن، بیشتر، جست‌وجو، اعلان.

- اندازه گوشی ۴۴ با آیکن ۲۴ (ناحیه لمس با فاصله اطراف به ۴۸ می‌رسد)؛ روی محتوا و در نوار بالا گونه شیشه‌ای `az-ibtn--glass`؛ دسکتاپ ۳۲ با آیکن ۲۰ و هاور `fill-1`.
- همیشه `aria-label` دارد، مثل «اعلان‌ها، ۳ تازه». در دسکتاپ tooltip همان متن را نشان می‌دهد.
- نشان عدد (`az-count`) قرمز `crit-solid` فقط برای چیزی که کار لازم دارد؛ شمار عادی خاکستری `az-count--neutral`.
- آیکن جهت‌دار (برگشت، رفتن) در راست‌به‌چپ آینه می‌شود؛ آیکن جهان واقعی (ساعت، دوربین، تیک) نه.
''', f'''
<div class="az-row">
<button class="az-ibtn" aria-label="بستن">{I("close")}</button>
<button class="az-ibtn az-ibtn--gray" aria-label="بیشتر">{I("more")}</button>
<button class="az-ibtn az-ibtn--glass" aria-label="برگشت">{I("back")}</button>
<button class="az-ibtn" aria-label="اعلان‌ها، ۳ تازه">{I("bell")}<span class="az-count">۳</span></button>
<button class="az-ibtn az-ibtn--accent" aria-label="جست‌وجو">{I("search")}</button>
<button class="az-ibtn" aria-label="ویرایش" disabled>{I("edit")}</button>
<span style="width:24px"></span>
<button class="az-ibtn az-ibtn--desk" aria-label="خروجی">{I("download")}</button>
<button class="az-ibtn az-ibtn--desk is-hover" aria-label="صافی">{I("filter")}</button>
<button class="az-ibtn az-ibtn--desk" aria-label="بیشتر">{I("more")}</button>
</div>
{spec('گوشی ۴۴: بستن، بیشتر (خاکستری)، برگشت (شیشه‌ای)، اعلان با نشان، جست‌وجو، غیرفعال. دسکتاپ ۳۲: خروجی، صافی (هاور)، بیشتر.')}
''')

# ---------------- Inputs ----------------
comp('NumberField', 'Inputs', 760, '''# NumberField

فیلد عددی دور ثبت (اکسیژن، دما، وزن غذا). مهم‌ترین کنترل اپ است، چون ثبت کارشناس بعد از «ثبت» قفل می‌شود و فقط صاحب مزرعه با دلیل اصلاح می‌کند. پس این فیلد باید اشتباه را پیش از ثبت بگیرد.

## ساختار
نام شاخص و ساعت اندازه‌گیری، کادر عدد ۷۲ با عدد `num-entry` و واحد کامل («میلی‌گرم در لیتر»)، و زیرش خط زمینه: عدد قبلی با ساعت و آستانه مزرعه.

## حالت‌ها
- **خالی و فعال**: لبه `focus` ۲ پیکسل، نشانگر چشمک‌زن، کیبورد عددی سیستم با ممیز.
- **پر**: عدد با رقم فارسی و «٫».
- **غیرعادی** (لبه `warn-dot`): پذیرفته می‌شود ولی پرسش «درست است؟» زیر فیلد با دو دکمه «درست است» و «اصلاح» می‌آید و تا جواب نگیرد ذخیره نمی‌شود. مثال: تفاوت بیشتر از ۳ با قبلی.
- **ناممکن** (لبه `crit`): ذخیره نمی‌شود، عدد پاک نمی‌شود، پیام زیر فیلد می‌گوید چه حدی شکسته شده. مثال: «اکسیژن بیشتر از ۲۰ نمی‌شود».
- **زیر آستانه**: عدد درست است ولی هشدار بحرانی تمام‌صفحه را باز می‌کند (CriticalAlert).
- **فقط خواندنی / قفل**: زمینه `surface-sunken`، آیکن قفل و «ثبت شد ۶:۱۵».
- **پیشنهاد مشاور هوشمند**: کنار فیلد غذا یک دکمه «پیشنهاد: ۱۰٫۵» است که فقط با لمس عدد را می‌گذارد؛ هرگز خودکار پر نمی‌شود.

## قاعده‌ها
- ورودی رقم فارسی، عربی و لاتین و هر دو ممیز «.» و «٫» را می‌پذیرد و یکی می‌کند؛ نمایش همیشه رقم فارسی و «٫».
- پیام‌ها زیر فیلدند، هرگز داخل آن یا در toast.
- فوکوس بعد از تایپ خودکار جلو نمی‌رود؛ دکمه چسبان «ذخیره و استخر بعدی» جلو می‌برد.
- عددهای مرزی (۰ تا ۲۰ برای اکسیژن، ۵ تا ۴۵ برای دما) را شرکت تأیید می‌کند.
- صفحه‌خوان: «اکسیژن محلول، ۲٫۸ میلی‌گرم در لیتر، زیر آستانه ۴٫۰».
''', f'''
<div class="az-grid">
{cell('خالی و فعال', '<div class="az-numfield"><div class="az-numfield__head"><span class="az-numfield__name">اکسیژن محلول</span><span class="az-numfield__meta">ساعت ۶:۱۵</span></div><div class="az-numbox is-focus is-empty"><span class="caret"></span><span class="v ph"></span><span class="u">میلی‌گرم در لیتر</span></div><div class="az-numfield__ctx"><span>دیروز ۶:۱۰: <b class="tnum">۵٫۲</b></span><span>آستانه: <b class="tnum">۴٫۰</b></span></div></div>')}
{cell('پر', '<div class="az-numfield"><div class="az-numfield__head"><span class="az-numfield__name">دمای آب</span><span class="az-numfield__meta">ساعت ۶:۱۵</span></div><div class="az-numbox"><span class="v">۲۸٫۶</span><span class="u">درجه سانتی‌گراد</span></div><div class="az-numfield__ctx"><span>دیروز ۶:۱۰: <b class="tnum">۲۸٫۹</b></span></div></div>')}
{cell('غیرعادی: پرسش «درست است؟»', f'<div class="az-numfield"><div class="az-numfield__head"><span class="az-numfield__name">اکسیژن محلول</span><span class="az-numfield__meta">ساعت ۶:۱۵</span></div><div class="az-numbox is-warn"><span class="v">۹٫۸</span><span class="u">میلی‌گرم در لیتر</span></div><div class="az-ask"><p>{I("warn")}<span>۹٫۸ با دیروز (۵٫۲) خیلی فرق دارد. درست است؟</span></p><div class="az-row"><button class="az-btn az-btn--gray az-btn--sm">اصلاح</button><button class="az-btn az-btn--primary az-btn--sm">درست است</button></div></div></div>')}
{cell('ناممکن: ذخیره نمی‌شود', f'<div class="az-numfield"><div class="az-numfield__head"><span class="az-numfield__name">اکسیژن محلول</span><span class="az-numfield__meta">ساعت ۶:۱۵</span></div><div class="az-numbox is-error"><span class="v">۲۸</span><span class="u">میلی‌گرم در لیتر</span></div><div class="az-help is-error">{I("rejected")}<span>اکسیژن بیشتر از ۲۰ نمی‌شود. شاید ممیز جا افتاده: ۲٫۸</span></div></div>')}
{cell('غذا با پیشنهاد مشاور هوشمند', f'<div class="az-numfield"><div class="az-numfield__head"><span class="az-numfield__name">وعده ۲، استخر ۳</span><span class="az-numfield__meta">خوراک ۲ میلی‌متری</span></div><div class="az-numbox is-focus is-empty"><span class="caret"></span><span class="v ph"></span><span class="u">کیلوگرم</span></div><div class="az-row"><button class="az-suggest">{I("advisor")}پیشنهاد: ۱۰٫۵ کیلوگرم</button><span class="az-mute" style="font-size:13px;line-height:20px">با لمس گذاشته می‌شود</span></div></div>')}
{cell('قفل، بعد از ثبت', f'<div class="az-numfield"><div class="az-numfield__head"><span class="az-numfield__name">اکسیژن محلول</span><span class="az-lock">{I("lock")}ثبت شد ۶:۱۵</span></div><div class="az-numbox is-readonly"><span class="v">۲٫۸</span><span class="u">میلی‌گرم در لیتر</span></div><div class="az-numfield__ctx"><span>فقط صاحب مزرعه با دلیل و تا ۴۸ ساعت اصلاح می‌کند.</span></div></div>')}
</div>
''')

comp('TextField', 'Inputs', 470, '''# TextField

فیلد متن یک‌خطی و چندخطی: نام، شماره موبایل، دلیل، یادداشت.

- برچسب بالای کادر با `text-2`؛ «اختیاری» کنار برچسب با `text-3`. فیلد اجباری علامت ندارد؛ اختیاری‌ها برچسب دارند.
- کادر گوشی ۵۲ با `radius-md` ۱۴، دسکتاپ ۳۶ با `radius-sm` ۱۰؛ فیلد سطح محتواست، پس یکدست `surface` و هرگز شیشه‌ای؛ لبه `border-control`، فوکوس ۲ پیکسل `focus`.
- راهنما و خطا زیر کادر، `footnote`. خطا با آیکن و `crit` و می‌گوید چه کنید: «شماره باید ۱۱ رقم باشد و با ۰۹ شروع شود».
- شماره موبایل و کد رقم را چپ‌به‌راست نشان می‌دهند (`dir="ltr"` روی input) ولی برچسب راست‌چین می‌ماند.
- متن چندخطی کمینه ۱۱۲ و با متن بلند می‌شود؛ شمارنده نویسه فقط وقتی سقف هست.
''', f'''
<div class="az-grid">
{cell('خالی', '<div class="az-field"><label class="az-label" for="t1">نام همکار</label><div class="az-box"><input id="t1" placeholder="مثلاً علی رضایی"></div></div>')}
{cell('فوکوس و پر', '<div class="az-field"><label class="az-label" for="t2">شماره موبایل</label><div class="az-box is-focus"><input id="t2" dir="ltr" value="۰۹۱۲ ۳۴۵ ۶۷۸۹" style="text-align:right"></div><div class="az-help">پیامک دعوت به همین شماره می‌رود.</div></div>')}
{cell('خطا', f'<div class="az-field"><label class="az-label" for="t3">شماره موبایل</label><div class="az-box is-error"><input id="t3" dir="ltr" value="۰۹۱۲ ۳۴۵" style="text-align:right"></div><div class="az-help is-error">{I("rejected")}<span>شماره باید ۱۱ رقم باشد و با ۰۹ شروع شود.</span></div></div>')}
{cell('غیرفعال و فقط خواندنی', '<div class="az-col"><div class="az-field"><span class="az-label">مزرعه</span><div class="az-box is-disabled">مزرعه نمونه</div></div><div class="az-field"><span class="az-label">نقش</span><div class="az-box is-readonly">کارشناس مزرعه</div></div></div>')}
{cell('چندخطی، اختیاری', '<div class="az-field"><label class="az-label" for="t4">یادداشت <span class="az-mute">اختیاری</span></label><div class="az-box az-box--area"><textarea id="t4" rows="3">آب استخر کمی کدر است. هواده ۲ صدای غیرعادی دارد.</textarea></div><div class="az-help">۶۲ از ۵۰۰ نویسه</div></div>')}
{cell('دسکتاپ ۳۶', '<div class="az-field"><label class="az-label az-label--desk" for="t5">دلیل اصلاح</label><div class="az-box az-box--desk is-focus"><input id="t5" value="کارشناس عدد را اشتباه زده بود"></div></div>')}
</div>
''')

comp('Stepper', 'Inputs', 150, '''# Stepper

افزایش و کاهش یک عدد صحیح کوچک: شمار وعده، شمار استخر هم‌اندازه، ماه همکاری.

- کپسول `fill-1`، ارتفاع ۴۸، دکمه‌های ۴۸ پهنا. در راست‌به‌چپ «+» سمت راست و «−» سمت چپ است.
- در کمینه و بیشینه دکمه همان سمت غیرفعال می‌شود.
- برای عدد اعشاری یا بزرگ (اکسیژن، کیلوگرم) به کار نمی‌رود؛ آن‌جا NumberField.
''', f'''
<div class="az-row">
<div class="az-col">{spec('وعده در روز')}<div class="az-stepper"><button aria-label="یکی بیشتر">{I("plus")}</button><span class="sep"></span><span class="val">۴</span><span class="sep"></span><button aria-label="یکی کمتر">{I("minus")}</button></div></div>
<div class="az-col">{spec('کمینه ۱: «−» غیرفعال')}<div class="az-stepper"><button aria-label="یکی بیشتر">{I("plus")}</button><span class="sep"></span><span class="val">۱ ماه</span><span class="sep"></span><button aria-label="یکی کمتر" disabled>{I("minus")}</button></div></div>
</div>
''')

comp('SegmentedControl', 'Inputs', 200, '''# SegmentedControl

انتخاب یکی از ۲ تا ۴ گزینه هم‌وزن که نما را عوض می‌کند: «صبح | عصر»، «۵ روز | ۱۰ روز | تا برداشت».

- ریل کپسولی `fill-1` به ارتفاع `size-segmented` ۴۰؛ دسته انتخاب‌شده کپسول `thumb` با `shadow-thumb` و وزن ۶۰۰.
- روی محتوای در حال اسکرول (بالای نقشه یا نمودار تمام‌صفحه) گونه شیشه‌ای `az-seg--glass`: ریل `glass` و دسته `glass-tint` با متن `accent-text`.
- برچسب‌ها کوتاه و هم‌اندازه‌اند؛ اگر بیش از ۴ گزینه یا برچسب بلند لازم است، فهرست انتخاب به کار ببرید.
- برای فرستادن یا ذخیره نیست؛ فقط نما.
''', f'''
<div class="az-col" style="max-width:360px">
<div class="az-seg az-seg--block" role="group"><button aria-pressed="true">صبح</button><button aria-pressed="false">عصر</button></div>
<div class="az-seg az-seg--block" role="group"><button aria-pressed="false">۵ روز</button><button aria-pressed="true">۱۰ روز</button><button aria-pressed="false">تا برداشت</button></div>
</div>
<div class="az-row">{spec('شیشه‌ای روی محتوا')}<div class="az-seg az-seg--glass" role="group"><button aria-pressed="true">۷ روز</button><button aria-pressed="false">۳۰ روز</button><button aria-pressed="false">کل دوره</button></div></div>
<div class="az-row">{spec('دسکتاپ ۳۲')}<div class="az-seg az-seg--desk" role="group"><button aria-pressed="true">جدول</button><button aria-pressed="false">کارت</button><button aria-pressed="false">نمودار</button></div></div>
''')

comp('Switch', 'Inputs', 230, '''# Switch

روشن و خاموش کردن یک تنظیم که همان لحظه اعمال می‌شود (اعلان، حالت شب خودکار).

- روشن `switch-on` (سبز اپل، ۳٫۱ به ۱ روی سفید)، خاموش `fill-2` با لبه `border-control`، دسته `thumb` با `shadow-thumb`. اندازه ۵۲ در ۳۲ و ناحیه لمس کل ردیف.
- برچسب کار را می‌گوید، نه وضعیت را: «اعلان اکسیژن پایین».
- اگر کار نیاز به ذخیره یا تأیید دارد، Switch نیست؛ چک‌باکس و دکمه ذخیره.
''', f'''
<div style="max-width:380px" class="az-group"><div class="az-list">
<div class="az-li has-icon"><span class="az-li__lead">{I("bell")}</span><span class="az-li__body"><span class="az-li__title">اعلان اکسیژن پایین</span></span><button class="az-switch" role="switch" aria-checked="true" aria-label="اعلان اکسیژن پایین"></button></div>
<div class="az-li has-icon"><span class="az-li__lead">{I("moon")}</span><span class="az-li__body"><span class="az-li__title">حالت شب خودکار</span><span class="az-li__sub">۸ شب تا ۶ صبح</span></span><button class="az-switch" role="switch" aria-checked="false" aria-label="حالت شب خودکار"></button></div>
<div class="az-li has-icon is-disabled"><span class="az-li__lead">{I("chat")}</span><span class="az-li__body"><span class="az-li__title">پیامک هشدار</span><span class="az-li__sub">بعد از پایلوت</span></span><button class="az-switch" role="switch" aria-checked="false" disabled aria-label="پیامک هشدار"></button></div>
</div></div>
''')

comp('Choice', 'Inputs', 420, '''# Choice

انتخاب از فهرست: رادیو برای یکی، چک‌باکس برای چند تا. شکل‌ها فرق دارند (دایره و مربع) تا فقط با رنگ جدا نشوند.

- کل ردیف لمس‌پذیر است؛ نشانگر انتخاب `accent-graphic` با تیک سفید.
- رادیو یک گزینه پیش‌فرض ندارد مگر رایج‌ترین دلیل که داده نشان داده؛ برای دلیل‌ها همیشه «دلیل دیگر» با فیلد متن.
- در برگه پایینی، انتخاب رادیو فقط انتخاب می‌کند؛ دکمه اصلی برگه ذخیره می‌کند.
''', f'''
<div class="az-grid">
{cell('رادیو: چرا اندازه‌گیری نشد؟', '<div class="az-list" role="radiogroup">' + ''.join(f'<div class="az-li" role="radio" aria-checked="{"true" if i==0 else "false"}"><span class="az-radio{" is-on" if i==0 else ""}"></span><span class="az-li__body"><span class="az-li__title">{t}</span></span></div>' for i,t in enumerate(['دستگاه خراب است','استخر خالی است','دسترسی نبود','دلیل دیگر'])) + '</div>')}
{cell('چک‌باکس: بخش‌هایی که مشاور می‌بیند', '<div class="az-list">' + ''.join(f'<div class="az-li" role="checkbox" aria-checked="{"true" if on else "false"}"><span class="az-check{" is-on" if on else ""}{" is-disabled" if dis else ""}">{I("check")}</span><span class="az-li__body"><span class="az-li__title"{" style=\"color:var(--text-disabled)\"" if dis else ""}>{t}</span></span></div>' for t,on,dis in [('کیفیت آب',True,False),('غذا و انبار',True,False),('تلفات و زیست‌سنجی',False,False),('صورتحساب (همیشه پنهان)',False,True)]) + '</div>')}
</div>
''')

comp('PickerRow', 'Inputs', 330, '''# PickerRow

ردیفی که مقدار فعلی را نشان می‌دهد و با لمس برگه انتخاب باز می‌کند: خوراک، استخر، ساعت. در دسکتاپ فهرست کشویی با پیکان پایین.

- برچسب راست، مقدار با `text-2` و شورون رو به چپ در انتها.
- مقدار پیش‌فرض همیشه دیده می‌شود («الان، ۶:۱۵»)؛ ردیف خالی «انتخاب کنید» با `text-3`.
- دسکتاپ: کادر ۳۶ با پیکان پایین؛ با کیبورد باز می‌شود و حرف اول جست‌وجو می‌کند.
''', f'''
<div class="az-grid">
{cell('گوشی', f'<div class="az-list"><div class="az-li"><span class="az-li__body"><span class="az-li__title">خوراک</span></span><span class="az-li__value">۲ میلی‌متری</span>{I("forward", cls="az-icon az-li__chev")}</div><div class="az-li"><span class="az-li__body"><span class="az-li__title">ساعت اندازه‌گیری</span></span><span class="az-li__value">الان، ۶:۱۵</span>{I("forward", cls="az-icon az-li__chev")}</div><div class="az-li"><span class="az-li__body"><span class="az-li__title">استخر مقصد</span></span><span class="az-li__value" style="color:var(--text-3)">انتخاب کنید</span>{I("forward", cls="az-icon az-li__chev")}</div></div>')}
{cell('دسکتاپ', f'<div class="az-field"><span class="az-label az-label--desk">خوراک</span><div class="az-box az-box--desk"><span style="flex:1">۲ میلی‌متری، کیسه ۲۵ کیلوگرمی</span>{I("down")}</div></div>')}
</div>
''')

comp('DateField', 'Inputs', 470, '''# DateField

تاریخ شمسی و ساعت. تقویم شمسی خود اپ روی همه پلتفرم‌ها یکی است، چون تاریخ‌گزین اندروید شمسی را درست نشان نمی‌دهد.

- نمایش تاریخ: «سه‌شنبه ۶ آبان ۱۴۰۵»؛ در جدول «۱۴۰۵/۰۸/۰۶».
- هفته از شنبه شروع می‌شود؛ جمعه با `crit`. امروز با `accent-text` و انتخاب‌شده با دایره `accent-graphic`.
- روزهای بیرون از بازه مجاز (مثلاً پیش از شروع دوره یا آینده برای ثبت) غیرفعال‌اند، نه پنهان.
- ساعت با گزینشگر ساعت خود سیستم و رقم فارسی، «۶:۱۵»؛ سرور زمان را UTC نگه می‌دارد و نمایش به وقت مزرعه است.
''', f'''
<div class="az-row top" style="gap:24px">
<div class="az-cal" role="group" aria-label="تقویم آبان ۱۴۰۵">
<div class="az-cal__head"><button class="az-ibtn" aria-label="ماه قبل">{I("back")}</button><b>آبان ۱۴۰۵</b><button class="az-ibtn" aria-label="ماه بعد">{I("forward")}</button></div>
<div class="az-cal__grid">{''.join(f'<span class="wd">{d}</span>' for d in 'ش ی د س چ پ ج'.split())}
{''.join('<span></span>' for _ in range(5))}{''.join(f'<span class="d{" fri" if (i+4)%7==6 else ""}{" sel" if i==7 else ""}{" today" if i==6 else ""}{" off" if i>13 else ""}">{str(i).translate(str.maketrans("0123456789","۰۱۲۳۴۵۶۷۸۹"))}</span>' for i in range(1,31))}</div>
</div>
<div class="az-col" style="width:300px">
<div class="az-field"><span class="az-label">تاریخ شروع دوره</span><div class="az-box">{I("calendar")}<span style="flex:1">سه‌شنبه ۶ آبان ۱۴۰۵</span></div></div>
<div class="az-field"><span class="az-label">ساعت</span><div class="az-box">{I("clock")}<span style="flex:1" class="tnum">۶:۱۵</span></div></div>
{spec('در تقویم: امروز ۶ آبان، انتخاب‌شده ۷ آبان (آماده‌سازی دوره تازه استخر ۷). شروع دوره تا یک هفته جلوتر مجاز است و روزهای بعد غیرفعال‌اند.')}
</div></div>
''')

comp('SearchField', 'Inputs', 160, '''# SearchField

جست‌وجو در فهرست‌های بلند: مشاوران، مشتری‌ها، کاربران.

- زمینه `fill-1`، ۴۰ در گوشی و ۳۶ در دسکتاپ، آیکن ذره‌بین در شروع. متن راهنما می‌گوید در چه چیزی جست‌وجو می‌شود.
- با اولین حرف دکمه پاک کردن می‌آید. نتیجه همان لحظه صافی می‌شود؛ «نتیجه‌ای نیست» یک حالت خالی کوچک است.
- برای ۸ استخر لازم نیست؛ فهرست کوتاه را جست‌وجو نکنید.
''', f'''
<div class="az-col" style="max-width:380px">
<div class="az-search">{I("search")}<input aria-label="جست‌وجو" placeholder="نام مشاور، شهر یا تخصص"></div>
<div class="az-search">{I("search")}<input aria-label="جست‌وجو" value="بوشهر"><span class="clear" role="button" aria-label="پاک کردن">{I("close")}</span></div>
</div>
''')
