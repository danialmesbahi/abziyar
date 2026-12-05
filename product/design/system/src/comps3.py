from icons import icon as I
from comps1 import comp, spec, cell, LOGO
from comps2 import STATUS, tabbar

# ---------------- Status ----------------
comp('StatusChip', 'Status', 220, '''# StatusChip

برچسب وضعیت استخر، شاخص و هشدار. همیشه آیکن و واژه با هم؛ رنگ هرگز تنها نشانه نیست.

| وضعیت | آیکن | واژه | توکن‌ها |
|---|---|---|---|
| عادی | دایره تیک | عادی | سفید با لبه `border-control`، متن `text`، آیکن `ok` |
| بررسی | مثلث | بررسی | کهربایی پر `warn-solid` با متن `on-warn-solid` |
| بحرانی | هشت‌ضلعی | بحرانی | قرمز پر `crit-solid` با متن `on-crit-solid` |
| بی‌داده | دایره خط | بی‌داده، بدون دوره | سفید با لبه، متن `text-2` |
| اطلاع | — | تخمینی، تازه | سفید با لبه `accent-graphic`، متن `accent-text` |

- اندازه ۲۸ (کوچک ۲۲)، `radius-pill`، `caption` پررنگ.
- هیچ برچسبی زمینه کم‌رنگ ندارد. «عادی» عمداً آرام است (سفید با لبه) تا در فهرست ۸ استخری فقط «بررسی» و «بحرانی» به چشم بیایند؛ این دو پر و پرکنتراست‌اند.
- `az-chip--solid` همان «بحرانی» است و برای سازگاری می‌ماند.
- آکوا هرگز رنگ وضعیت نیست، چون با سبز در کوررنگی نزدیک است.
''', f'''<div class="az-row">
<span class="az-chip az-chip--ok">{I("ok")}عادی</span><span class="az-chip az-chip--warn">{I("warn")}بررسی</span><span class="az-chip az-chip--crit">{I("crit")}بحرانی</span><span class="az-chip az-chip--neutral">{I("nodata")}بی‌داده</span><span class="az-chip az-chip--accent">تخمینی</span><span class="az-chip az-chip--solid">{I("crit")}همین الان</span></div>
<div class="az-row"><span class="az-chip az-chip--sm az-chip--ok">{I("ok")}عادی</span><span class="az-chip az-chip--sm az-chip--warn">{I("warn")}بررسی</span><span class="az-chip az-chip--sm az-chip--crit">{I("crit")}بحرانی</span><span class="az-chip az-chip--sm az-chip--neutral">بدون دوره</span>
<span style="width:16px"></span><span class="az-row" style="gap:6px;font-size:13px"><span class="az-dot az-dot--ok"></span>عادی</span><span class="az-row" style="gap:6px;font-size:13px"><span class="az-dot az-dot--warn"></span>بررسی</span><span class="az-row" style="gap:6px;font-size:13px"><span class="az-dot az-dot--crit"></span>بحرانی</span><span class="az-row" style="gap:6px;font-size:13px"><span class="az-dot az-dot--none"></span>بی‌داده</span></div>
{spec('ردیف دوم: اندازه کوچک ۲۲ و نقطه وضعیت برای جدول‌های فشرده؛ نقطه همیشه کنار واژه.')}''')

comp('RecordStatus', 'Status', 300, '''# RecordStatus

وضعیت یک ثبت در چرخه ارسال. واژه‌ها ثابت‌اند و همه‌جا همین‌ها به کار می‌روند.

گوشی (آفلاین‌محور):
1. «روی گوشی ذخیره شد»: فوری؛ هرگز گم نمی‌شود.
2. «در صف ارسال»: منتظر اینترنت.
3. «رسید»: سرور پذیرفت. فقط ثبت‌های «رسید» در عددهای صاحب مزرعه حساب می‌شوند.

حالت‌های کناری: «در انتظار بررسی» (هنوز در عددها نیست)، «تداخل» (دو نسخه؛ کارشناس یکی را انتخاب می‌کند)، «پذیرفته نشد» (با دلیل و «اصلاح»).

قفل: بعد از «ثبت دور» هر ثبت «قفل» است و فقط صاحب مزرعه با دلیل و تا مهلت اصلاح می‌کند.

وب و دسکتاپ:
1. «پیش‌نویس»: فرم باز است و هنوز چیزی فرستاده نشده.
2. «وارد شد» (`az-rec--accent`): عدد یک استخر در دور باز وارد شده؛ تا «ثبت دور» کارشناس هنوز می‌تواند آن را عوض کند. کنار آن در جدول دور: «اندازه‌گیری نشد» (با دلیل) و «مانده».
3. «ثبت شد» (`az-rec--ok`، با ساعت): بعد از «ثبت دور»؛ از این لحظه قفل است.

- واژه‌های ممنوع: همگام‌سازی، رکورد، رد، رد شد، و «کامل» به‌تنهایی.
''', f'''<div class="az-grid">
{cell('گوشی', f'<div class="az-col" style="gap:10px"><span class="az-rec">{I("saved")}روی گوشی ذخیره شد</span><span class="az-rec">{I("sending")}در صف ارسال</span><span class="az-rec az-rec--ok">{I("ok")}رسید ۶:۴۲</span><span class="az-rec az-rec--lock">{I("lock")}قفل، ثبت شد ۶:۱۵</span></div>')}
{cell('حالت‌های کناری', f'<div class="az-col" style="gap:10px"><span class="az-rec az-rec--warn">{I("clock")}در انتظار بررسی</span><span class="az-rec az-rec--warn">{I("conflict")}تداخل: دو نسخه</span><span class="az-rec az-rec--crit">{I("rejected")}پذیرفته نشد: دوره بسته شده</span></div>')}
{cell('وب و دسکتاپ', f'<div class="az-col" style="gap:10px"><span class="az-rec">{I("note")}پیش‌نویس</span><span class="az-rec az-rec--accent">{I("check")}وارد شد</span><span class="az-rec az-rec--ok">{I("ok")}ثبت شد ۷:۰۵</span></div>')}
</div>''')

comp('SyncBar', 'Status', 330, '''# SyncBar

نوار وضعیت ارسال زیر عنوان بزرگ «امروز»: کارت سفید گرد `radius-lg` با `shadow-1` روی `bg`، نه نوار تمام‌عرض. متن سیاه، رنگ فقط در آیکن. کارشناس اغلب سر استخر و بی‌اینترنت است، پس آفلاین حالت عادی کار است، نه خطا.

- **آفلاین**: آیکن خاکستری، نه قرمز. متن آرام‌کننده و دقیق با شمار: «آفلاین. ۱۲ ثبت روی گوشی امن است و بعداً ارسال می‌شود.»
- **در حال ارسال**: چرخنده کوچک و شمار.
- **رسید**: آیکن `ok` با ساعت؛ بعد از ۴ ثانیه به خط کوچک «همه رسید ۶:۴۲» زیر عنوان تبدیل می‌شود.
- **ارسال نشد**: حلقه ۲ پیکسلی `crit-solid` و آیکن `crit` با دلیل و «ارسال دوباره». هرگز بدون دلیل.
''', f'''<div class="az-col" style="max-width:420px;gap:8px">
<div class="az-sync" role="status">{I("offline")}<span class="grow">آفلاین. ۱۲ ثبت روی گوشی امن است و بعداً ارسال می‌شود.</span></div>
<div class="az-sync" role="status"><span class="az-spin" style="color:var(--text-2)"></span><span class="grow">در حال ارسال ۴ از ۱۲</span></div>
<div class="az-sync az-sync--ok" role="status">{I("ok")}<span class="grow">همه رسید، ۶:۴۲</span></div>
<div class="az-sync az-sync--fail" role="alert">{I("rejected")}<span class="grow">۳ ثبت ارسال نشد: نسخه اپ قدیمی است.</span><button class="az-btn az-btn--gray az-btn--sm">ارسال دوباره</button></div>
</div>''')

comp('Banner', 'Status', 560, '''# Banner

پیام داخل صفحه که می‌ماند تا کارش انجام شود. همه بنرها کارت سفید `surface` با `shadow-1` هستند و متن همیشه سیاه (`text`)؛ رنگ فقط در دایره آیکن ۴۰ می‌آید، مثل اعلان‌های اپل. زمینه کم‌رنگ (pastel) ممنوع است، چون زیر آفتاب متن رویش محو می‌شود.

- **اطلاع**: دایره `info-solid`. «برنامه فردا آماده است».
- **هشدار**: دایره `warn-solid` با آیکن قهوه‌ای تیره. چیزی که بررسی می‌خواهد ولی فوری نیست.
- **خطا**: دایره `crit-solid`. خطا یا خطر با راه حل.
- **انجام شد** (`az-banner--ok`): دایره `ok-solid`.
- **کار فوری** (`az-banner--solid`): همان کارت سفید با حلقه ۲ پیکسلی `crit-solid`، عنوان `crit` و دکمه قرمز پر (`az-btn--danger`). فقط برای هشداری که همین الان کار لازم دارد (هشدار باز اکسیژن). در هر صفحه حداکثر یکی.

ساختار: دایره آیکن، عنوان ۱۷ پررنگ، متن ۱۵ سیاه، یک یا دو دکمه. بنر بسته‌شدنی فقط وقتی کار اختیاری است.
''', f'''<div class="az-col" style="max-width:520px">
<div class="az-banner az-banner--info">{I("advisor")}<div class="az-banner__body"><span class="az-banner__title">برنامه فردا آماده است</span><span class="az-banner__text">برای ۷ استخر پیشنهاد غذا و هوادهی هست.</span><div class="az-banner__actions"><button class="az-btn az-btn--gray az-btn--sm">دیدن برنامه</button></div></div></div>
<div class="az-banner az-banner--warn">{I("warn")}<div class="az-banner__body"><span class="az-banner__title">موجودی خوراک ۲ میلی‌متری کم است</span><span class="az-banner__text">با مصرف امروز ۴ روز دیگر تمام می‌شود.</span></div></div>
<div class="az-banner az-banner--crit">{I("rejected")}<div class="az-banner__body"><span class="az-banner__title">صورتحساب آبان پرداخت نشده</span><span class="az-banner__text">ثبت ادامه دارد. تا ۱۵ آذر مهلت پرداخت است.</span></div></div>
<div class="az-banner az-banner--solid" role="alert">{I("crit")}<div class="az-banner__body"><span class="az-banner__title">هشدار باز: اکسیژن استخر ۳، ۲٫۸</span><span class="az-banner__text">ساعت ۶:۱۵، زیر آستانه ۴٫۰. هنوز اقدامی ثبت نشده.</span><div class="az-banner__actions"><button class="az-btn az-btn--danger az-btn--sm">ثبت اقدام</button></div></div></div>
</div>''')

comp('Toast', 'Status', 200, '''# Toast

تأیید کوتاه بعد از یک کار، پایین صفحه و بالای نوار زبانه‌ها. خودش می‌رود (۴ ثانیه؛ با «بازگردان» ۶ ثانیه).

- کپسول شیشه ضخیم: `glass-thick` با blur شیشه، `shadow-glass`، `radius-pill`، کمینه ارتفاع ۵۲؛ متن `text`. دکمه «بازگردان» قرص `glass-tint` با `accent-text`.
- فقط برای خبر موفق یا برگشت‌پذیر: «پیش‌نویس پاک شد» با «بازگردان».
- خطای فیلد، هشدار بحرانی و هر چیزی که کار لازم دارد هرگز toast نیست.
- صفحه‌خوان آن را مؤدبانه (polite) می‌خواند.
''', f'''<div class="az-col" style="max-width:420px">
<div class="az-toast" role="status">{I("ok", cls="az-icon ok")}<span class="grow">دور صبح ثبت شد: ۷ استخر</span></div>
<div class="az-toast" role="status"><span class="grow">پیش‌نویس وعده ۲ پاک شد</span><button class="act">بازگردان</button></div>
</div>''')

comp('Progress', 'Status', 260, '''# Progress

پیشرفت یک کار چندمرحله‌ای.

- **نوار پیشرفت**: ۶ ارتفاع، ریل `fill-2`، پرشدن `accent-graphic` از راست. بالایش «استخر ۳ از ۸» با عدد پررنگ.
- **نوار تکه‌ای دور**: یک تکه برای هر استخر (RoundCard).
- **گام‌های فرم**: «۲ از ۳» با خط‌های کوتاه؛ برای ثبت‌نام مشاور و راه‌اندازی مشتری.
- **چرخنده**: فقط وقتی مدت معلوم نیست و کوتاه است؛ بیش از ۲ ثانیه اسکلت (Skeleton) یا متن.
''', f'''<div class="az-col" style="max-width:420px;gap:24px">
<div class="az-progress"><div class="az-progress__top"><span>دور اکسیژن و دمای صبح</span><span>استخر <b>۳</b> از ۸</span></div><div class="az-bar" role="progressbar" aria-valuenow="3" aria-valuemax="8"><i style="width:37.5%"></i></div></div>
<div class="az-steps"><i class="on"></i><i class="on"></i><i></i><span>گام ۲ از ۳: مدرک‌ها</span></div>
<div class="az-row"><span class="az-spin" style="color:var(--text-2)"></span><span class="az-2" style="font-size:15px">در حال بارگذاری عکس</span></div>
</div>''')

comp('Skeleton', 'Status', 300, '''# Skeleton

جای محتوا هنگام بارگذاری؛ شکل همان محتوایی است که می‌آید، پس صفحه نمی‌پرد.

- `fill-1` با درخشش آرام؛ با «کاهش حرکت» ثابت می‌ماند.
- فقط برای داده از سرور (صفحه‌های صاحب مزرعه و دسکتاپ). داده روی گوشی کارشناس فوری است و اسکلت ندارد.
- اگر بارگذاری بیش از ۱۰ ثانیه شد، حالت خطا (EmptyState) با «دوباره» جای آن می‌آید.
''', f'''<div class="az-pond" style="max-width:360px" aria-busy="true" aria-label="در حال بارگذاری"><div class="az-row" style="justify-content:space-between"><div class="az-col" style="gap:8px"><div class="az-skel" style="width:96px;height:22px"></div><div class="az-skel" style="width:140px;height:14px"></div></div><div class="az-skel" style="width:72px;height:26px;border-radius:999px"></div></div><div class="az-pond__metrics">{'<div class="az-col" style="gap:6px"><div class="az-skel" style="width:48px;height:12px"></div><div class="az-skel" style="width:64px;height:20px"></div></div>'*3}</div></div>''')

comp('EmptyState', 'Status', 440, '''# EmptyState

وقتی جایی محتوا ندارد، یا کار نشد. همیشه می‌گوید چه شد، چرا، و چه کار کنید.

- **خالی**: «هنوز ثبتی نرسیده» و کار بعدی.
- **خطا**: آیکن `crit`، متن دقیق («سرور جواب نداد»)، «دوباره» و شماره پشتیبانی به‌صورت متن قابل انتخاب.
- **بی‌دسترسی**: چه کسی دسترسی می‌دهد.
- **داده کافی نیست** (مشاور هوشمند): چه داده‌ای و چند روز دیگر لازم است.
- آیکن ۲۸ در مربع ۵۶، عنوان `title-3`، متن `subhead`؛ وسط‌چین و بیشینه ۳۶۰.
''', f'''<div class="az-grid">
<div class="az-card az-card--flat"><div class="az-empty"><span class="az-empty__icon">{I("clipboard")}</span><h3>هنوز ثبتی نرسیده</h3><p>کارشناس دور صبح را از ساعت ۶ شروع می‌کند. با رسیدن اولین ثبت این‌جا پر می‌شود.</p></div></div>
<div class="az-card az-card--flat"><div class="az-empty"><span class="az-empty__icon crit">{I("offline")}</span><h3>سرور جواب نداد</h3><p>اینترنت وصل است ولی آبزیار در دسترس نیست. اگر ادامه داشت با پشتیبانی تماس بگیرید: <bdi dir="ltr">۰۲۱ ۹۱۰۰ ۰۰۰۰</bdi> (نمونه)</p><button class="az-btn az-btn--gray az-btn--sm">{I("retry")}دوباره</button></div></div>
<div class="az-card az-card--flat"><div class="az-empty"><span class="az-empty__icon accent">{I("advisor")}</span><h3>داده کافی نیست</h3><p>برای پیش‌بینی استخر ۸ دست‌کم یک زیست‌سنجی و ۷ روز ثبت اکسیژن لازم است. ۲ روز دیگر مانده.</p></div></div>
</div>''')

# ---------------- Overlays ----------------
comp('Sheet', 'Overlays', 600, '''# Sheet

برگه پایینی گوشی برای کار کوتاه وابسته به صفحه: انتخاب دلیل، عوض کردن خوراک، ثبت تلفات. در دسکتاپ پنجره وسط صفحه به پهنای ۵۶۰.

- برگه شناور: ۸ پیکسل فاصله از لبه‌های صفحه، همه گوشه‌ها `radius-2xl` ۳۶ (هم‌مرکز با گوشه گوشی)، زمینه شیشه ضخیم `glass-thick` با blur، `shadow-3`، پرده `scrim`. دستگیره ۳۶ در ۵. برگه تمام‌قد به لبه‌ها می‌چسبد و فقط گوشه بالا گرد است.
- محتوای داخل برگه (فهرست، فیلد) یکدست `surface` است تا خوانایی به پس‌زمینه وابسته نباشد.
- سر برگه: «لغو» (دکمه متنی) در سمت راست، عنوان `headline` وسط، کار اصلی در سمت چپ یا دکمه بزرگ پایین.
- ارتفاع: متوسط (نیمه) برای انتخاب کوتاه، بزرگ برای فرم؛ کیبورد برگه را بالا می‌برد و دکمه اصلی همیشه دیده می‌شود.
- کشیدن به پایین یا لمس پرده اگر چیزی وارد شده باشد می‌پرسد «تغییرها نگه داشته نشود؟».
''', f'''<div class="az-phone" style="height:560px;display:flex;flex-direction:column">{STATUS}<div style="flex:1;padding:16px" class="az-col"><div class="az-skel" style="height:64px;border-radius:var(--radius-xl)"></div></div>
<div class="az-scrim" style="position:absolute;inset:0"></div>
<div class="az-sheet" style="position:absolute;inset-inline:0;bottom:0"><div class="az-sheet__grab"></div><div class="az-sheet__head"><button class="az-btn az-btn--plain" style="justify-self:start">لغو</button><span class="az-sheet__title">چرا اندازه‌گیری نشد؟</span><span></span></div><p class="az-sheet__desc" style="margin-top:-12px">استخر ۵، دور صبح</p>
<div class="az-list" role="radiogroup">{''.join(f'<div class="az-li" role="radio" aria-checked="{"true" if i==0 else "false"}"><span class="az-radio{" is-on" if i==0 else ""}"></span><span class="az-li__body"><span class="az-li__title">{t}</span></span></div>' for i,t in enumerate(['دستگاه اکسیژن‌سنج خراب است','دسترسی به استخر نبود','دلیل دیگر']))}</div>
<button class="az-btn az-btn--primary az-btn--lg">ذخیره دلیل</button></div></div>''')

comp('Dialog', 'Overlays', 470, '''# Dialog

پنجره تأیید فقط پیش از کاری که پیامد دارد یا برنمی‌گردد. پنجره زیاد کاربر را به زدن بی‌خواندن عادت می‌دهد.

- عنوان سؤالی است و کار را می‌گوید: «دور را با ۱ استخر مانده ثبت کنم؟». متن پیامد را می‌گوید.
- دکمه‌ها فعل‌اند: «ثبت دور» و «برگرد»، نه «بله/خیر».
- زمینه یکدست `raised` (پیام مهم روی شیشه خوانده نمی‌شود). گوشی: ۳۰۰ پهنا، `radius-xl` ۲۸، دکمه‌ها کپسول، دکمه‌ها زیر هم و کار اصلی بالا. دسکتاپ: ۴۴۰، `radius-xl`، دکمه‌ها در یک ردیف در انتها؛ Enter کار اصلی و Esc برگرد.
- کار مخرب دکمه `crit-solid` دارد و فوکوس پیش‌فرض روی «برگرد» است.
''', f'''<div class="az-row top" style="gap:32px">
<div class="az-dialog" role="alertdialog"><h3>دور را با ۱ استخر مانده ثبت کنم؟</h3><p>استخر ۵ «مانده» ثبت می‌شود و بعد از ثبت، عددهای این دور قفل‌اند.</p><div class="acts"><button class="az-btn az-btn--primary">ثبت دور</button><button class="az-btn az-btn--gray">برگرد و استخر ۵ را بزن</button></div></div>
<div class="az-dialog az-dialog--desk" role="alertdialog"><h3>همکاری با سارا نوری زودتر تمام شود؟</h3><p>دسترسی مشاور به استخرهای ۱ تا ۳ از همین الان بسته می‌شود. ماه آذر که پرداخت شده طبق قاعده بازپرداخت حساب می‌شود.</p><div class="acts"><button class="az-btn az-btn--danger az-btn--desk">پایان همکاری</button><button class="az-btn az-btn--gray az-btn--desk">برگرد</button></div></div>
</div>''')

comp('Menu', 'Overlays', 340, '''# Menu

منوی کارهای یک چیز: «بیشتر» در نوار بالا، لمس طولانی روی ردیف در گوشی، کلیک راست در دسکتاپ.

- شیشه ضخیم `glass-thick` با blur، `radius-lg` ۲۰، `shadow-2`، ردیف ۴۴ با `radius-md` ۱۴ (هم‌مرکز با padding ۶). آیکن در انتهای ردیف (سبک iOS)، میان‌بر کیبورد فقط در دسکتاپ.
- کار مخرب `crit` و آخر منو، جدا با خط. کار غیرفعال دیده می‌شود و در popover دلیلش را می‌گوید.
''', f'''<div class="az-row top" style="gap:32px">
<div class="az-menu" role="menu"><button class="mi is-hover" role="menuitem">کپی عدد{I("clipboard")}</button><button class="mi" role="menuitem">تاریخچه نسخه‌ها{I("clock")}</button><button class="mi" role="menuitem">گزارش اشتباه به مالک{I("chat")}</button><div class="sep"></div><button class="mi is-disabled" role="menuitem" aria-disabled="true">اصلاح (فقط صاحب مزرعه){I("lock")}</button></div>
<div class="az-menu" role="menu"><button class="mi" role="menuitem">اصلاح با دلیل<span class="kbd">Ctrl+E</span></button><button class="mi" role="menuitem">خروجی این ردیف<span class="kbd">Ctrl+Shift+S</span></button><div class="sep"></div><button class="mi danger" role="menuitem">کنار گذاشتن استخر{I("trash")}</button></div>
</div>''')

comp('Popover', 'Overlays', 320, '''# Popover

توضیح کوتاه کنار یک عدد یا کنترل: «این عدد چطور حساب شد»، معنی یک برچسب. در گوشی برگه کوچک، در دسکتاپ popover یا tooltip.

- popover: شیشه ضخیم `glass-thick`، `radius-lg`، `shadow-2`، بیشینه ۳۰۰؛ tooltip کپسول وارونه (`text` و `bg`)؛ با Esc یا کلیک بیرون بسته می‌شود.
- tooltip فقط برای نام دکمه آیکنی در دسکتاپ؛ زمینه `text`، متن `bg`. هرگز اطلاعات لازم را فقط در tooltip نگذارید.
''', f'''<div class="az-row top" style="gap:32px"><div class="az-pop" role="dialog"><b>زی‌توده تخمینی چطور حساب شد</b><span class="az-2">۲۰۰٬۰۰۰ قطعه × بازماندگی ۷۵٪ × میانگین وزن ۱۲٫۴ گرم = ۱٬۸۶۰ کیلوگرم</span><span class="az-mute" style="font-size:13px;line-height:20px">بازماندگی از برآورد ۲۶ مهر و وزن از زیست‌سنجی ۳ آبان.</span></div><div class="az-col" style="align-items:center;gap:6px"><span class="az-tip">خروجی جدول</span><button class="az-ibtn az-ibtn--desk is-hover" aria-label="خروجی جدول">{I("download")}</button></div></div>''')

comp('CriticalAlert', 'Overlays', 680, '''# CriticalAlert

هشدار تمام‌صفحه وقتی عدد زیر آستانه بحرانی است (اکسیژن). تنها جایی که کل صفحه قرمز می‌شود.

- همان لحظه ذخیره روی گوشی، بی‌اینترنت هم. صدا و لرزش سیستم (هشدار، نه اعلان معمولی) اگر کاربر اجازه داده باشد.
- عدد ۵۶ پررنگ با واحد، آستانه و ساعت با متن؛ دستورالعمل مزرعه (متنش را مزرعه تعیین می‌کند).
- دو کار: «هواده روشن شد» (اقدام را با ساعتش ثبت می‌کند) و «بعداً، ادامه دور» (هشدار باز می‌ماند و بنر کار فوری روی «امروز» می‌آید).
- برگشت سیستم یا کشیدن صفحه پاسخ حساب نمی‌شود.
- در دسکتاپ پنجره `radius-xl` با سرِ `crit-solid` به همین ترتیب. دکمه‌ها کپسول‌اند.
- `z-critical` بالای همه لایه‌ها.
''', f'''<div class="az-phone" style="height:640px;display:flex;flex-direction:column;background:var(--crit-solid);color:var(--on-crit-solid)"><div class="az-status" style="color:#FFFFFF">۹:۴۱</div><div class="az-critical" style="flex:1" role="alertdialog" aria-label="هشدار بحرانی اکسیژن">
<span class="az-critical__icon">{I("crit")}</span><h2>اکسیژن استخر&nbsp;۳ بحرانی است</h2><div class="big">۲٫۸<small>میلی‌گرم در لیتر</small></div><p>ساعت ۶:۱۵، زیر آستانه ۴٫۰ مزرعه.</p>
<p style="background:rgba(255,255,255,0.14);border-radius:var(--radius-md);padding:12px 16px;font-size:15px;line-height:24px">۱. همه هواده‌های استخر ۳ را روشن کنید.<br>۲. غذای وعده بعد را نگه دارید.<br>۳. بعد از ۳۰ دقیقه دوباره اندازه بگیرید.</p>
<div class="acts"><button class="az-btn az-btn--primary az-btn--lg">{I("aerator")}هواده روشن شد</button><button class="az-btn az-btn--ghost az-btn--lg">بعداً، ادامه دور</button></div></div></div>''')
