"""Portable Persian brand exploration catalog. Original SVG studies, not final marks."""
import json
from pathlib import Path
from html import escape as e

root = Path(__file__).parent
names = json.loads((root/'names.json').read_text(encoding='utf-8-sig'))
# Each entry has a separately drawn symbol; no imported third-party logos.
marks = [
 '<path d="M75 18H42a21 21 0 000 42h16a12 12 0 010 24H24"/><path d="M20 32h14m32 36h14"/>',
 '<path d="M18 38V18h20m24 0h20v20m0 24v20H62M38 82H18V62"/><circle cx="50" cy="50" r="13"/><path d="M50 18v19m0 26v19M18 50h19m26 0h19"/>',
 '<path d="M73 25a35 35 0 10-3 53"/><path d="M76 18v23H53"/><circle cx="50" cy="50" r="8"/>',
 '<path d="M20 75V47m20 28V23m20 52V38m20 37V16"/>',
 '<path d="M18 80V51Q18 20 47 20h33M38 80V53q0-13 14-13h28M58 80V64q0-5 7-5h15"/>',
 '<path d="M50 82V40M28 82h44"/><path d="M24 36l26-18 26 18-26 15z"/><path d="M16 56l18 10m32 0l18-10"/>',
 '<path d="M18 76l25-23 18 9 21-39"/><path d="M60 23h22v23M18 30l22 15"/>',
 '<path d="M18 76l32-54 32 54M33 52h34M50 52v29"/>',
 '<path d="M24 81V22h29a18 18 0 010 36H24m29 0l24 23"/><circle cx="76" cy="20" r="5"/>',
 '<path d="M22 77V23h55M22 50h39M22 77h55"/><path d="M68 43l14 7-14 7"/>',
 '<g stroke="none" fill="currentColor"><path d="M30 14H66C79 14 86 25 86 38V86C76 86 72 80 72 69V49C72 37 65 34 54 34H50C39 34 30 27 30 17Z"/><path d="M14 22C25 22 28 32 28 44V61C28 69 34 72 44 72H52V65C52 55 47 49 42 46C58 46 68 57 68 72V86H38C24 86 14 77 14 63Z"/></g>',
 '<path d="M50 16l31 14v24Q81 74 50 86 19 74 19 54V30z"/><path d="M32 52q18-18 36 0m-30 13h24"/>',
 '<path d="M73 30Q51 10 30 30 10 48 32 71q16 16 37 3"/><path d="M30 32l-9-13m19 7l-2-16M28 65l-15 2m27 10l-8 12"/><circle cx="62" cy="33" r="2"/>',
 '<path d="M23 80V26h29a26 26 0 010 54zM42 61h12a9 9 0 000-18H42"/>',
 '<path d="M50 18v64M18 50h64M27 27l46 46M73 27L27 73"/><circle cx="50" cy="50" r="26"/>',
 '<path d="M18 72l25-44v44l39-44v44"/>',
 '<path d="M50 16Q19 51 25 68q9 26 35 14 31-15-10-66z"/><path d="M32 64q15-12 34 0"/>',
 '<path d="M25 18v64m52-64L25 50l52 32"/>',
 '<path d="M18 75V42l32-24 32 24v33H18zM38 75V52h24v23"/>',
 '<path d="M18 68q0-50 32-50t32 50M18 68q16 22 32 0t32 0M50 18v44"/>',
 '<path d="M18 77V25l32 32 32-32v52"/><path d="M18 77h64"/>',
 '<path d="M16 72l25-44 14 23 14-23 15 44M29 72h43"/>',
 '<path d="M18 74V26h30a17 17 0 010 34H18m30 0l31 15"/><path d="M68 22l12 11-12 11"/>',
 '<path d="M76 30a33 33 0 10 0 42V52H51"/><circle cx="50" cy="25" r="3"/>',
 '<path d="M20 24h25v56H20zM55 24h25v56H55zM33 38v17m34-17v17"/>',
 '<path d="M18 80V34l18-15h28l18 15v46H18zM34 49h32M34 64h32"/>',
 '<path d="M18 76V25h32a17 17 0 010 34H18m32 0l29 17"/>',
 '<path d="M18 80V48a15 15 0 0130 0v32m4 0V34a15 15 0 0130 0v46"/>',
 '<path d="M18 30h64v30Q82 82 50 82T18 60zM34 48l12 12 22-24"/>',
 '<path d="M23 36q27-26 54 0M18 53q32-27 64 0M23 72q27-26 54 0"/>',
 '<path d="M20 80V44q0-25 30-25t30 25v36M20 80h60M36 80V55h28v25"/>',
 '<path d="M18 78l24-53 16 35 24-35M18 78h64"/>',
 '<path d="M18 67q18-30 32 0t32 0M18 43q18-30 32 0t32 0"/>',
 '<path d="M20 80V20l30 35 30-35v60M20 80l30-25 30 25"/>',
 '<path d="M19 80V22l31 31 31-31v58M50 53v27"/>',
 '<path d="M16 24l34 56 34-56M32 24l18 31 18-31"/>',
 '<path d="M50 50V18q30 0 30 30H50zM50 50v32q-30 0-30-30h30zM50 50H18q0-30 30-30v30zM50 50h32q0 30-30 30V50z"/>',
 '<path d="M50 81V49M50 49L25 24M50 49l25-25"/><circle cx="22" cy="21" r="7"/><circle cx="78" cy="21" r="7"/><circle cx="50" cy="49" r="7"/>',
 '<path d="M24 80V43a26 26 0 0152 0v37H24zM40 80V46a10 10 0 0120 0v34"/>',
 '<path d="M18 31q16-22 32 0t32 0M18 52q16-22 32 0t32 0M18 73q16-22 32 0t32 0"/>',
 '<path d="M21 30h58v49H21zM21 56q14-16 29 0t29 0"/>',
 '<path d="M21 78V22h58M21 49h35M63 49v29M50 78h26"/>',
 '<path d="M16 56h18l10-30 16 49 10-19h14"/>',
 '<path d="M74 29H43a17 17 0 000 34h14a10 10 0 010 20H25M72 16v23M84 23L72 39"/>',
 '<path d="M20 20h60v60H20zM40 20v60M60 20v60M20 40h60M20 60h60"/>',
]
palettes = [
 ('263D35','C5DF73','EEEDE4'),('232C40','EB825B','F0EDE7'),('533A31','DEA676','F5EDE1'),('343847','D8E879','EDEDE9'),
 ('643E34','B8C7A6','F0E9DD'),('233E55','F0B65D','F0EEE7'),('6B393C','D5B2A0','F4E9E4'),('253C39','B7CDB8','EFEEE7'),
 ('3E3457','D5C5F0','F1ECE7'),('245848','D5DF81','F2EBDD'),('113F48','F2A97C','EEEFE8'),('254D3D','BDD6A5','F0EFE5'),
 ('713C34','EAB38D','F3E8D9'),('1F3A56','A8C9DF','EFEAE1'),('244E50','C8DB82','F2F1E7'),('674746','CBBBDD','F2ECE9'),
 ('1E5368','A9CFD9','E9F1F1'),('4D4731','E2C57C','F4EEDC'),('314B43','B9C5A0','F0EEDC'),('214E68','9ED1D0','F3EFE7'),
 ('473D5C','C4BEDD','F0EDEF'),('734B2B','E9C07A','F3EBD9'),('24465B','E9AB79','EFEDE5'),('49423D','CCC6AF','EDEAE2'),
 ('2D4143','CDDAA1','F0F1E7'),('674134','B8C8BA','F3E9DA'),('383D52','D2B5A4','F1EBE5'),('3B5350','E0C39A','F5EBDD'),
 ('4C543B','D2CC92','F1EFDF'),('294F61','9FC5D4','EBEFF0'),('5B4F38','D0BD91','F2ECDE'),('5D3D4A','DBA99B','F5E8E3'),
 ('344F51','C3D3AC','F1F0E5'),('553A50','C1A8C4','F2E9EF'),('3A4F52','AACAC5','EAF0EC'),('6B4D31','DDC99C','F5EDDF'),
 ('2D5147','E2B276','F0EBE0'),('3C4B64','B2CAE2','EFF0ED'),('715243','E8CCAC','F5EFE5'),('285C63','A9C9BD','EFF2EB'),
 ('264B46','A4BDA7','EEF0E3'),('4B4C39','D6BF85','F4EFDF'),('653C3C','D89B84','F4E9DD'),('733E36','E0AD7F','F6E9DA'),
 ('2F4D5C','B6C5CE','F0F0E9')]
concepts = [
 'تصمیم دقیق، پیش از اقدام. نماد از دو برآوردِ کالیبره و حرف S ساخته شده است.',
 'همهٔ کارها در یک نقطه هماهنگ می‌شوند؛ قاب باز و مرکز متصل، نقش هدایت‌گر محصول را می‌سازند.',
 'هر روز، یک دور رسیدگی کامل. حلقهٔ باز، گشت کارشناس و بازگشت به مزرعه را تداعی می‌کند.',
 'ریتم قابل اتکای کار روزانه؛ چهار ضرب با ارتفاع‌های متفاوت، فعالیت‌های مزرعه را کنار هم می‌نشانند.',
 'از شیارهای کشت تا ردیف‌های داده؛ خطوط موازی با یک آغاز مشترک، نظمِ پرورش را بیان می‌کنند.',
 'نشانه‌ای برای قدم بعدی. علامت راهنما روی یک محور ثابت، وضعیت و اقدام را به هم متصل می‌کند.',
 'رشد، با مسیر قابل دیدن. دو حرکت زاویه‌دار، پیشرفت را بدون وعدهٔ تضمینی نشان می‌دهند.',
 'دیدنِ بالادستِ تصمیم. ساختار صعودی و محور مرکزی، آمادگی پیش از مرحلهٔ بعد را تداعی می‌کنند.',
 'هماهنگی با شخصیت مستقل. مونوگرام R و نقطهٔ رصد، یک نشان سازمانیِ منظم می‌سازند.',
 'دانسته‌های امروز، اقدام امروز. E باز و نشانهٔ حرکت، فاصلهٔ گزارش تا عمل را کوتاه می‌کنند.',
 'دو فرمِ روبه‌رو، یک فضای باز برای جریان. اتصالِ بدون قفل‌شدن، نگهداری و گردش منظم اطلاعات را تداعی می‌کند.',
 'مراقبت پیوسته از دورهٔ پرورش. سپر نرم و دو لایهٔ داخلی، نقش همراهِ قابل اعتماد را نشان می‌دهند.',
 'همراه آشنای مزرعه. انحنای میگو به نشانی ساده برای مراقبت روزانه تبدیل شده است.',
 'دارایی مزرعه، زیر نظر. فرم D محصور، جمع‌کردن و نظم‌دادن اطلاعات دوره را تداعی می‌کند.',
 'کار حرفه‌ای، اجزای هماهنگ. نشان شعاعی از اتصال ابزارها و مهارت‌ها ساخته شده است.',
 'کوتاه و زاویه‌دار. دو مسیرِ پیوسته، رفت‌وبرگشت ثبت اطلاعات و تصمیم را بیان می‌کنند.',
 'یک نام مستقیم برای یک قلمرو روشن. قطرهٔ هندسی، ریشهٔ عمومی نام را بی‌واسطه نشان می‌دهد.',
 'ابزارِ تیزبینِ کار روزانه. نشانِ باز، دسترسی سریع به جزئیات مزرعه را پیشنهاد می‌کند.',
 'کارِ مزرعه، یک خانهٔ مشترک. فرم خانه و ورودی، به محصول حس نزدیکی می‌دهند.',
 'سهم هر بخش، جریانِ منظم. تقسیم عمودی نشان، خوانشی تازه از هدایت آب می‌سازد.',
 'سامانِ عملیات در یک قاب. مونوگرام باز و خطِ پایه، اجزای پراکنده را مرتب می‌کنند.',
 'فشرده و متمایز در گفتار. دو قلهٔ هم‌پوشان، رشد هم‌زمان و توازن را نمایش می‌دهند.',
 'پیش‌بردن کار، با مسیر مشخص. فرم R و پیکان مستقل، حس حرکت و هدایت ایجاد می‌کنند.',
 'دیدن مزرعه در یک نگاه. دایرهٔ باز، آگاهی و دسترسی سریع را به هم پیوند می‌دهد.',
 'دانشِ ثبت‌شده برای هر دوره. دو ستون شبیه دفتر، حافظهٔ عملیاتی مزرعه را می‌سازند.',
 'از دفتر مزرعه تا کارِ روزانه. فرم ابزار/ساختمان، نام را به محیط کار نزدیک می‌کند.',
 'یک نشان کوتاه برای نامِ کوتاه. حرکت پایانی حرف R، حس پیش‌بردن کار را تقویت می‌کند.',
 'قلمرویی از مزرعه‌ها. دو طاق هم‌نشین، چند مزرعه و یک زبان مشترک را نشان می‌دهند.',
 'رسیدگی تا پایان دوره. قاب نرمِ بسته و تأیید داخلی، مراقبت و پیگیری را بیان می‌کنند.',
 'سه لایهٔ رسیدگی، از داده تا تصمیم. قوس‌ها به جای تصویر مستقیم میگو، مراقبت را بازنمایی می‌کنند.',
 'پرورش، در یک ساختار روشن. طاق و ورودی، شروع و ادامهٔ دوره را به هم متصل می‌کنند.',
 'یک مسیرِ هموار برای عمل. خطوط متصل، از رشد به رسیدگی می‌رسند؛ آشنایی ریشهٔ نام هنوز آزموده نشده است.',
 'همراهِ جریانِ کار. دو مسیر موازی، ارتباط بین مزرعه و کارشناس را بیان می‌کنند.',
 'نام مستقل با شخصیت آرام. دو بخش متقارن و یک گرهٔ میانی، رابطه و انسجام می‌سازند.',
 'نرم در گفتار، منظم در اجرا. دو شاخهٔ باز به یک محور مشترک می‌رسند.',
 'حرکت پیوسته و جهتِ روشن. دو V تو در تو، تداوم و همراهی را پیشنهاد می‌کنند.',
 'الهام مستقیم از پرهٔ هواده. نشانِ چهارجهت، کار مکانیکی و جریان را به یک سیستم تبدیل می‌کند.',
 'حس‌کردنِ تغییرات کوچک. سه گره و دو مسیر، مشاهدهٔ کارشناس و دریافت نشانه را بیان می‌کنند.',
 'پنجره‌ای به وضعیت مزرعه. قابِ تو در تو، مشاهده و دسترسی به عمق اطلاعات را تداعی می‌کند.',
 'کارها روی یک موج مشترک. سه ردیفِ هم‌فاز، همکاری تیم و کارشناس را نشان می‌دهند.',
 'محدودهٔ روشن برای مدیریت. سطح آب در قاب، حس محیطِ قابل مشاهده ایجاد می‌کند.',
 'آب و ابزار، در یک دستگاه بصری. فرم زاویه‌دار برای کاربردهای عملیاتی و چاپ کوچک طراحی شده است.',
 'نبضِ دوره را ببین. یک سیگنال ساده، وضعیت زنده و نیاز به توجه را بیان می‌کند.',
 'خوانشی پرتحرک از همراهی با میگو. S خمیده و پیکان، حرکت و ثبت سریع را تداعی می‌کنند.',
 'مرکزِ منظمِ استخرها. شبکهٔ نُه‌خانه، نمای کلیِ مزرعه و داده‌های هر استخر را یکجا می‌آورد.'
]
warnings = {1:'کاربرد موجود در نرم‌افزار؛ Regia Digital',2:'کاربرد موجود در نرم‌افزار؛ Ronda',3:'اپ موجود با نام دقیق Ritmo',5:'اپ و پلتفرم موجود با نام Balise',8:'کاربرد دقیق موجود در نرم‌افزار سازمانی Regivo',9:'کاربرد موجود در خدمات و نرم‌افزار Elano',11:'کاربرد دقیق موجود در حوزهٔ آبزی‌پروری؛ صرفاً مقایسه',16:'واژهٔ عمومیِ حوزه؛ تمایز نام محدود است',17:'نام شرکتی موجود در حوزه‌ای دیگر',19:'کاربردهای تجاری موجود در حوزهٔ آب؛ صرفاً مقایسه',32:'کاربرد نزدیک موجود در خدمات آبزی‌پروری',42:'کاربردهای نرم‌افزاری موجود؛ صرفاً مقایسه'}
langnotes = [
 'ایتالیایی: برآورد/ارزیابی و احترام. «تصمیم دقیق» برداشت برند است.',
 'ایتالیایی: هدایت و هماهنگی اجرا. پیوند با مزرعه، کاربرد پیشنهادی برند است.',
 'ایتالیایی: گشت و بازرسی. همچنین در زبان‌ها و زمینه‌های دیگر کاربرد دارد.',
 'ایتالیایی: ریتم. ادعای ارتباط لغوی با پرورش میگو ندارد.',
 'فرانسوی: شیار کشت. «سیلون» خوانش پیشنهادی فارسی است؛ تلفظ اصلی متفاوت است.',
 'فرانسوی: نشانگر/راهنما. خوانش فارسی باید با مخاطب آزموده شود.',
 'فرانسوی: رشد و توسعه. تلفظ پیشنهادی فارسی «اِسور» است.',
 'فرانسوی: بالادست. t پایانی خوانده نمی‌شود؛ واکهٔ پایانی در فرانسوی خیشومی است.',
 'ساخت پیشنهادی، با الهام از هماهنگی؛ واژهٔ لغت‌نامه‌ای ایتالیایی نیست.',
 'ساخت پیشنهادی با الهام از élan و «الان»؛ خود Elano معنای فرانسوی ادعاشده ندارد.'
]

def mark(i, cls='', mono=False):
    return f'<svg class="mark {cls}" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-label="نشان پیشنهادی {e(names[i]["fa"])}">{marks[i]}</svg>'

def lock(i, small=False):
    n=names[i]
    return f'<div class="lock {"small" if small else ""}">{mark(i)}<div><b>{e(n["fa"])}</b><span dir="ltr">{n["latin"]}</span></div></div>'

def pattern(i):
    # Use each original symbol as the unit, rotated in alternating rows.
    return '<div class="pattern">'+''.join(mark(i) for _ in range(20))+'</div>'

def phone(i):
    return f'''<div class="phone"><div class="speaker"></div><div class="phone-inner"><div class="phone-content"><div class="app-head">{mark(i)}<b>{names[i]['fa']}</b><span>نمونه</span></div><div class="hello">صبح بخیر، آقای احمدی</div><h4>مزرعهٔ من</h4><div class="app-kpis"><div><small>استخرهای فعال</small><b>۱۲</b></div><div><small>دورهٔ پرورش</small><b>۴۸ <em>روز</em></b></div></div><div class="chart"><span>روند اکسیژن • دادهٔ نمونه</span><svg viewBox="0 0 240 70"><path d="M0 59L32 40 63 48 93 20 124 31 157 12 185 25 212 8 240 17" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M0 68h240" stroke="#ddd"/></svg></div><div class="todo"><b>کارهای امروز</b><p><i></i> ثبت غذادهی استخر ۰۳</p><p><i></i> مشاهدهٔ گزارش کارشناس</p></div><button>+ ثبت اندازه‌گیری</button><div class="app-nav">خانه　 استخرها　 گزارش‌ها</div></div></div></div>'''

def board(i):
    n=names[i]; a,b,c=palettes[i]
    state='مسیر تازه' if i<10 else ('بایگانی برای مقایسه' if n['group']=='بایگانی' else 'از دورهای قبلی')
    detail=langnotes[i] if i<10 else ('این نام از دورهای پیشین برای مقایسهٔ اجرای هویت حفظ شده است.' if i>28 else n['concept'])
    warning=warnings.get(i,'ثبت و دامنه بررسی نهایی نشده است')
    return f'''<section class="board page" id="n{i+1}" data-name="{e(n['fa'])} {n['latin']}" style="--ink:#{a};--accent:#{b};--paper:#{c}">
    <header><span>پژوهش نام و هویت · ۱۴۰۵</span><span>{state} / <b dir="ltr">{i+1:02d}</b></span></header>
    <div class="board-grid"><div class="identity"><div class="identity-top"><span class="eyebrow">{e(n['group'])}</span><button class="save" data-id="{i+1}" aria-label="افزودن {e(n['fa'])} به منتخب‌ها">☆</button></div><div class="hero-mark">{mark(i)}</div><h1>{e(n['fa'])}</h1><div class="latin">{n['latin']}</div><div class="descriptor">مدیریت مزرعهٔ میگو</div><p class="concept">{concepts[i]}</p><div class="palette">{''.join(f'<div><i style="background:#{x}"></i><code>#{x}</code></div>' for x in (a,b,c,'FFFFFF'))}</div><div class="mono">{mark(i)}<span>اجرای تک‌رنگ · نشانِ مفهومی</span></div></div>
    <div class="applications"><div class="app-tile"><div class="tile-label">۰۱ / تجربهٔ محصول</div><div class="app-icon">{mark(i)}</div>{phone(i)}<div class="app-note"><b>از ثبت تا تصمیم</b><p>رابط فارسی، خوانا و آشنا<br>موبایل / مدیریت روزانه</p></div></div>
    <div class="paper-tile"><div class="tile-label">۰۲ / اسناد و ارتباطات</div><div class="letterhead">{lock(i,True)}<div class="line"></div><h5>گزارش بازدید مزرعه</h5><p>تاریخ: ۱۴۰۵/۰۷/۲۴　 استخر: ۰۳</p><div class="doc-table"><span>شاخص</span><span>ثبت کارشناس</span><span>اکسیژن محلول</span><span>دادهٔ نمونه</span><span>غذادهی</span><span>دادهٔ نمونه</span></div><div class="lines"><i></i><i></i><i></i><i></i></div><small>مدیریت مزرعهٔ میگو</small></div><div class="business-card">{mark(i)}<b>{e(n['fa'])}</b><span>همراهِ کار روزانهٔ مزرعه</span><div class="bc-line"></div><small>کارشناس مزرعه · کارت نمونه</small></div></div>
    <div class="kit-tile"><div class="tile-label">۰۳ / کیت کارشناس و نمونه‌برداری</div><div class="box-top"></div><div class="kit-box">{lock(i,True)}<div class="box-stripe">{pattern(i)}</div><b>کیت بازدید مزرعه</b><span dir="ltr">FIELD KIT / 01</span></div><div class="pouch"><div class="zipper"></div>{mark(i)}<b>{e(n['fa'])}</b><span>نمونهٔ آب / استخر ۰۳</span><div class="pouch-lines"></div><small>تاریخ: ................</small></div><small class="mockup-note">کاربرد فرضی هویت روی کیت؛ محصول فیزیکیِ عرضه‌شده نیست</small></div>
    <div class="pattern-tile"><div class="tile-label">۰۴ / زبان بصری و حضور در مزرعه</div><div class="pattern-wrap">{pattern(i)}</div><div class="badge"><div class="lanyard"></div>{mark(i)}<b>{e(n['fa'])}</b><div class="avatar"><span></span></div><strong>کارشناس مزرعه</strong><span dir="ltr">EXPERT / 024</span></div><div class="type-sample"><b>خوانا، حتی زیر آفتاب</b><span>۰۱۲۳۴۵۶۷۸۹</span><small>فارسی: Tahoma Bold / Regular<br>لاتین: Arial / جهت پیشنهادی</small></div></div></div></div>
    <div class="name-note"><span>{detail}</span><b>{warning}</b></div><footer><span>طرح مفهومی برای انتخاب نام؛ ثبت، دامنه و تمایز لوگو تأیید نشده</span><span>هویت پیشنهادی {i+1:02d} / ۴۵</span></footer></section>'''

css = r'''
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#c7c5bf;color:#252b29;font-family:Tahoma,Arial,sans-serif;direction:rtl}button,a,input{font:inherit}button{cursor:pointer}a{color:inherit}.toolbar{position:sticky;top:0;z-index:99;background:#222e29;color:#f3f0e5;display:flex;gap:18px;align-items:center;padding:14px 26px;box-shadow:0 2px 15px #0003}.toolbar strong{margin-left:auto}.toolbar a,.toolbar button{border:1px solid #fff5;background:transparent;color:inherit;text-decoration:none;padding:8px 15px;border-radius:4px;font-size:12px}.toolbar input{background:#fff;color:#222;border:0;border-radius:4px;padding:9px 12px;width:210px}.page{width:1600px;height:1000px;margin:28px auto;background:#f3f0e7;position:relative;overflow:hidden;box-shadow:0 12px 30px #0002;padding:40px 48px;break-after:page;page-break-after:always}.page header,.page footer{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.2px}.page header{height:30px;padding-bottom:17px;border-bottom:1px solid #0002}.page footer{position:absolute;bottom:23px;right:48px;left:48px;border-top:1px solid #0002;padding-top:13px;font-size:10px}.board{background:var(--paper);color:var(--ink)}.board-grid{display:grid;grid-template-columns:410px 1fr;gap:30px;height:796px;margin-top:22px}.identity{position:relative;padding-left:25px;border-left:1px solid #0002}.identity-top{display:flex;justify-content:space-between;align-items:center}.eyebrow{font-size:12px}.save{background:transparent;border:0;color:var(--ink);font:32px Arial}.save.selected{color:#a45b29}.hero-mark{height:223px;display:flex;align-items:center;justify-content:center}.mark{width:80px;height:80px;flex:none}.hero-mark .mark{width:185px;height:185px}.identity h1{font-size:56px;margin:0;text-align:center;line-height:1.65;letter-spacing:-1px}.latin{font:bold 29px Arial;letter-spacing:1.5px;text-align:center;margin:4px 0 16px;direction:ltr}.descriptor{text-align:center;font-size:15px;opacity:.8}.concept{font-size:16px;line-height:2.1;margin:27px 0 25px}.palette{display:flex;gap:11px;direction:ltr}.palette>div{flex:1}.palette i{display:block;height:46px;border:1px solid #0001;border-radius:2px}.palette code{font-size:10px;display:block;margin-top:8px;text-align:center;direction:ltr}.mono{display:flex;gap:20px;align-items:center;border-top:1px solid #0002;margin-top:26px;padding-top:18px;color:#232323;font-size:11px}.mono .mark{width:49px;height:49px}.applications{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:385px 385px;gap:22px;direction:rtl}.applications>div{position:relative;border-radius:4px;overflow:hidden}.tile-label{position:absolute;top:17px;right:19px;z-index:3;font-size:10px;letter-spacing:.1px}.app-tile{background:var(--ink);color:white}.phone{width:186px;height:324px;border:5px solid #242a28;border-radius:27px;position:absolute;left:35px;top:47px;background:#fff;transform:rotate(-4deg);box-shadow:12px 15px 26px #0003;color:var(--ink);padding:10px 5px 7px}.speaker{position:absolute;top:5px;left:66px;width:43px;height:8px;border-radius:9px;background:#242a28}.phone-inner{overflow:hidden;border-radius:18px;height:100%;background:#fafbf7;padding:16px 9px 0}.app-head{display:flex;gap:5px;align-items:center;font-size:9px}.app-head .mark{width:21px;height:21px}.app-head>span{margin-right:auto;font-size:7px;opacity:.6}.hello{font-size:8px;margin-top:16px}h4{font-size:14px;margin:5px 0 12px}.app-kpis{display:flex;gap:6px}.app-kpis>div{background:var(--paper);padding:8px;border-radius:7px;flex:1}.app-kpis small{font-size:7px;white-space:nowrap;display:block}.app-kpis b{display:block;font-size:17px;margin-top:5px}.app-kpis em{font-size:8px;font-style:normal;font-weight:normal}.chart{background:#fff;padding:8px 5px;margin-top:9px;border:1px solid #e9e9e2;border-radius:7px}.chart span{font-size:7px}.chart svg{display:block;width:100%;height:38px}.todo{font-size:8px;margin-top:11px}.todo p{font-size:7px;margin:8px 0}.todo i{display:inline-block;width:6px;height:6px;border:1px solid #999;margin-left:5px}.phone button{border:0;background:var(--ink);color:#fff;border-radius:5px;font-size:8px;width:100%;height:24px}.app-nav{font-size:6px;text-align:center;margin-top:8px}.app-icon{width:86px;height:86px;border-radius:22px;position:absolute;right:32px;top:78px;background:var(--accent);color:var(--ink);display:flex;align-items:center;justify-content:center;box-shadow:0 7px 18px #0002}.app-icon .mark{width:61px;height:61px}.app-note{position:absolute;right:28px;top:208px;width:144px}.app-note>b{font-size:15px}.app-note p{font-size:10px;line-height:2;color:#ffffffe0}.paper-tile{background:#ddd8cd;color:var(--ink)}.letterhead{position:absolute;right:45px;top:65px;background:#fffdf7;width:235px;height:300px;padding:18px;transform:rotate(5deg);box-shadow:4px 9px 20px #0002}.lock{display:flex;align-items:center;gap:12px}.lock .mark{width:55px;height:55px}.lock b{display:block;font-size:22px}.lock span{display:block;font:bold 12px Arial;margin-top:4px;letter-spacing:.7px}.lock.small{gap:6px}.lock.small .mark{width:30px;height:30px}.lock.small b{font-size:14px}.lock.small span{font-size:7px}.line{height:2px;background:var(--ink);margin:14px 0}.letterhead h5{font-size:11px;margin:16px 0 9px}.letterhead p{font-size:6px}.doc-table{display:grid;grid-template-columns:1fr 1fr;font-size:6px;margin-top:14px}.doc-table span{padding:7px 4px;border-bottom:1px solid #ddd}.doc-table span:nth-child(-n+2){background:var(--paper)}.lines i{display:block;height:1px;background:#ddd;margin-top:12px}.letterhead>small{font-size:6px;position:absolute;bottom:15px}.business-card{width:222px;height:125px;position:absolute;bottom:30px;left:20px;transform:rotate(-8deg);background:var(--ink);color:var(--paper);box-shadow:7px 10px 15px #0003;padding:18px 20px}.business-card .mark{width:41px;height:41px;position:absolute;left:16px;top:18px;color:var(--accent)}.business-card b{display:block;font-size:17px}.business-card span{font-size:6px;display:block;margin-top:8px}.bc-line{margin:15px 0 7px;height:1px;background:#fff4}.business-card small{font-size:6px}.kit-tile{background:#dfdfd4;color:var(--ink)}.kit-box{position:absolute;right:25px;top:105px;width:260px;height:196px;background:var(--ink);color:var(--paper);padding:23px;transform:skewY(3deg);box-shadow:-12px 17px 20px #0002}.kit-box:after{content:'';position:absolute;left:-20px;top:8px;bottom:-10px;width:20px;background:var(--ink);filter:brightness(.75);transform:skewY(-38deg)}.kit-box .lock{color:var(--paper)}.kit-box>b{display:block;font-size:13px;margin-top:17px}.kit-box>span{display:block;direction:ltr;text-align:right;font:8px Arial;letter-spacing:1px;margin-top:7px}.box-top{position:absolute;right:25px;top:82px;width:260px;height:33px;background:var(--ink);filter:brightness(1.25);transform:skewX(-31deg) rotate(3deg);transform-origin:right bottom}.box-stripe{height:36px;margin:20px -23px 0;overflow:hidden;background:var(--accent);color:var(--ink)}.box-stripe .pattern{display:flex;gap:12px;opacity:.75;transform:rotate(0)}.box-stripe .mark{width:27px;height:27px;margin-top:5px}.pouch{position:absolute;left:22px;top:149px;width:130px;height:178px;transform:rotate(-7deg);background:#faf7ee;color:var(--ink);box-shadow:5px 11px 17px #0002;padding:19px 12px 12px;text-align:center;border:1px solid #0001;clip-path:polygon(3% 0,97% 0,100% 100%,0 100%)}.zipper{height:5px;border-top:1px solid #aaa;border-bottom:1px solid #ccc;position:absolute;top:9px;left:5px;right:5px}.pouch .mark{width:39px;height:39px}.pouch b{display:block;font-size:12px;margin-top:4px}.pouch span{display:block;font-size:7px;margin-top:14px}.pouch-lines{height:1px;background:#ccc;margin-top:14px}.pouch small{font-size:6px}.mockup-note{position:absolute;bottom:14px;right:19px;font-size:8px;opacity:.7}.pattern-tile{background:#e1e3dc;color:var(--ink)}.pattern-wrap{position:absolute;top:49px;right:0;left:0;height:153px;overflow:hidden;background:var(--accent)}.pattern{display:grid;grid-template-columns:repeat(5,1fr);gap:20px;opacity:.55;padding:15px;transform:rotate(-8deg) scale(1.15)}.pattern .mark{width:54px;height:54px}.pattern .mark:nth-child(even){transform:rotate(180deg)}.badge{position:absolute;left:30px;top:115px;width:130px;height:203px;background:#fffcf4;box-shadow:8px 15px 20px #0002;transform:rotate(-7deg);padding:17px 10px;text-align:center;border-radius:6px}.badge>.mark{width:31px;height:31px;display:block;margin:auto}.badge>b{font-size:11px;display:block;margin-top:4px}.badge>strong{font-size:8px;display:block;margin-top:10px}.badge>span{font-size:6px;letter-spacing:1px;display:block;margin-top:8px}.lanyard{position:absolute;left:57px;top:-85px;height:85px;width:16px;background:var(--ink);transform:rotate(7deg)}.avatar{width:42px;height:45px;background:var(--paper);border-radius:50%;margin:14px auto 0;position:relative;overflow:hidden}.avatar:before{content:'';position:absolute;width:13px;height:13px;border-radius:100%;left:15px;top:6px;background:var(--ink);opacity:.4}.avatar:after{content:'';position:absolute;width:35px;height:27px;border-radius:100% 100% 0 0;left:4px;top:24px;background:var(--ink);opacity:.4}.type-sample{position:absolute;right:20px;top:235px;width:240px}.type-sample b{font-size:17px;display:block}.type-sample>span{font-size:22px;display:block;margin-top:8px;letter-spacing:2px}.type-sample small{font-size:9px;line-height:1.9;display:block;margin-top:12px}.name-note{display:flex;justify-content:space-between;gap:35px;font-size:9px;line-height:1.7;margin-top:10px}.name-note span{max-width:900px}.name-note b{font-weight:normal;text-align:left;max-width:400px}.cover{background:#233b32;color:#f0eee3}.cover .issue{font:18px Arial;letter-spacing:5px;direction:ltr;text-align:left}.cover h1{font-size:92px;line-height:1.6;margin:70px 0 15px;max-width:1000px;letter-spacing:-2px}.cover .lead{font-size:26px;line-height:2.1;max-width:870px;color:#d9dfce}.cover .cover-meta{position:absolute;bottom:125px;right:48px;font-size:15px;line-height:2}.cover-number{position:absolute;left:60px;bottom:170px;font:200px Arial;font-weight:bold;letter-spacing:-12px;color:#c5d97d}.cover .mark-cloud{position:absolute;left:30px;top:100px;width:290px;display:grid;grid-template-columns:repeat(3,1fr);gap:25px;opacity:.12;transform:rotate(-15deg)}.cover .mark-cloud .mark{width:75px;height:75px}.cover footer{border-color:#fff4}.guide h1,.closing h1{font-size:48px;margin:43px 0 25px}.guide .intro{font-size:21px;line-height:2;max-width:1100px}.guide-grid{display:grid;grid-template-columns:1fr 1fr;gap:60px;margin-top:36px}.guide h3{font-size:22px}.guide p,.guide li{font-size:17px;line-height:2}.guide .note-box{padding:22px 28px;background:#e0e5d7;border-right:5px solid #456052}.toc{columns:5;column-gap:35px;margin-top:30px}.toc a{display:block;text-decoration:none;padding:8px 0;border-bottom:1px solid #0002;font-size:12px}.toc b{font:11px Arial;display:inline-block;width:24px;color:#758077}.guide .mini{font-size:13px;line-height:2}.index-title{font-size:17px;margin:28px 0 10px}.closing .intro{font-size:18px;line-height:2;max-width:1170px}.score{width:100%;border-collapse:collapse;margin-top:36px;font-size:15px}.score th,.score td{border:1px solid #aeb3a7;padding:20px 12px;text-align:center;height:75px}.score th{background:#263e34;color:white;font-size:14px}.score td:first-child{width:220px}.comments{margin-top:35px;display:grid;grid-template-columns:1fr 1fr;gap:35px}.comments div{height:155px;border:1px solid #b5baaf;padding:17px;font-size:15px;line-height:3;background:repeating-linear-gradient(transparent 0 38px,#ccc 38px 39px)}.closing .next{position:absolute;bottom:100px;right:48px;left:48px;font-size:15px;line-height:1.9}.hidden{display:none}.favorites-panel{display:none;background:#fcf9ed;padding:20px 28px;border-bottom:1px solid #aaa}.favorites-panel.show{display:block}.favorites-panel span{display:inline-block;background:#e2e7d9;padding:8px 14px;margin:5px;font-size:13px}.mobile-notice{display:none} .guide footer{font-size:9px}
@media screen and (max-width:1650px){.page{transform-origin:top right;zoom:.8}}@media screen and (max-width:1320px){.page{zoom:.65}.toolbar{flex-wrap:wrap;gap:9px}.toolbar strong{width:100%;font-size:13px}}@media screen and (max-width:1060px){.page{zoom:.49}}@media screen and (max-width:800px){.page{zoom:.36}.toolbar input{width:160px}.toolbar a,.toolbar button{font-size:10px;padding:7px}}@media screen and (max-width:590px){.page{zoom:.25}.toolbar{padding:12px}.mobile-notice{display:block;background:#eae5d5;padding:10px;font-size:11px;text-align:center}}@page{size:420mm 262.5mm;margin:0}@media print{html,body{margin:0;background:white;scroll-behavior:auto}.toolbar,.favorites-panel,.mobile-notice{display:none!important}.page{zoom:1!important;margin:0;width:420mm;height:262.5mm;box-shadow:none;print-color-adjust:exact;-webkit-print-color-adjust:exact;padding:10.5mm 12.6mm}.page footer{right:12.6mm;left:12.6mm;bottom:6mm}.board-grid{height:209mm;gap:7.9mm;margin-top:5.8mm;grid-template-columns:107.6mm 1fr}.applications{grid-template-rows:101.1mm 101.1mm;gap:5.8mm}.save{visibility:hidden}.page.hidden{display:block}.cover-number{bottom:42mm}.cover footer{color:#f0eee3}.page:last-child{break-after:auto;page-break-after:auto}}
'''

cover=f'''<section class="cover page" id="cover"><header><span>پلتفرم مدیریت مزرعهٔ میگو</span><span>دفتر اکتشاف / نسخهٔ ۰۱</span></header><div class="issue">NAMING × IDENTITY STUDIES</div><h1>یک نام،<br>چهل‌وپنج امکان.</h1><p class="lead">نام‌ها را فقط نخوانیم؛<br>در زندگیِ واقعیِ برند ببینیم.</p><div class="cover-meta">کاتالوگ مقایسهٔ نام و هویت پیشنهادی<br>ویژهٔ گفت‌وگوی تیم / مهر ۱۴۰۵<br>۱۰ مسیر تازه + ۳۵ نام از دورهای قبلی</div><div class="cover-number">45</div><div class="mark-cloud">{''.join(mark(i) for i in range(18))}</div><footer><span>مجموعهٔ طرح‌های مفهومی؛ بدون انتخاب نهایی</span><span>Iran first / Shrimp farms</span></footer></section>'''
guide='''<section class="guide page" id="guide"><header><span>راهنمای جلسه</span><span>چطور این دفتر را بخوانیم؟</span></header><h1>اول نام. بعد طراحی.</h1><p class="intro">این دفتر برای انتخاب گروهی ساخته شده است: هر نام، یک نشانهٔ مستقل و نمونهٔ کاربرد دارد. اجرای یک لوگوی قوی، دلیلی برای مناسب‌بودن خود نام نیست؛ هویت بصری نام منتخب می‌تواند دوباره طراحی شود.</p><div class="guide-grid"><div><h3>سه دسته، با جایگاه روشن</h3><p>صفحات ۰۱ تا ۱۰ مسیرهای تازه‌اند: واژه‌های واقعی ایتالیایی و فرانسوی، و دو ساخت پیشنهادی. باقی نام‌ها از گفت‌وگوهای قبلی حفظ شده‌اند؛ حتی گزینه‌های ردشده، صرفاً برای دیدن در اجرا.</p><p>زیرنام ثابتِ «مدیریت مزرعهٔ میگو»، کار محصول را برای مخاطب ایرانی روشن می‌کند. مخاطب آغازین، مزرعه‌دار ایرانی است؛ آسانی گفتن و شنیدن، به اندازهٔ جذابیت لاتین مهم است.</p></div><div class="note-box"><h3>این مجموعه چه چیزی را ثابت نمی‌کند؟</h3><p>نام، لوگو، ثبت و دامنه هنوز تأیید نشده‌اند. چند نام کاربرد تجاری موجود دارند و کنار همان صفحه مشخص شده‌اند. یافته‌های اولیه و منابع واژگانی در فایل همراه آمده‌اند.</p><p>تمام اعدادِ رابط و اطلاعات کیت، نمونه‌اند. بسته‌بندی صرفاً اجرای فرضی هویت روی کیت کارشناس است؛ عرضهٔ محصول فیزیکی را ادعا نمی‌کند.</p></div></div><div class="index-title">فهرست نام‌ها · برای رفتن به هر صفحه روی نام کلیک کنید</div><div class="toc">'''+''.join(f'<a href="#n{i+1}"><b>{i+1:02d}</b> {e(n["fa"])} <span dir="ltr">{n["latin"]}</span></a>' for i,n in enumerate(names))+'''</div><footer><span>تایپ نمونه: Tahoma / Arial؛ لوگوتایپ سفارشی و آزمون مخاطب در مرحلهٔ بعد انجام می‌شود</span><span>راهنما / ۴۵ مطالعه</span></footer></section>'''
closing='''<section class="closing page" id="score"><header><span>برگهٔ تصمیم تیم</span><span>پس از دیدن همهٔ گزینه‌ها تکمیل شود</span></header><h1>پنج نام را نگه داریم.</h1><p class="intro">ابتدا هر نفر انتخابش را مستقل بنویسد؛ بعد دربارهٔ دلیل‌ها صحبت کنیم. برای هر معیار از ۱ تا ۵ امتیاز بدهید. «علاقه به نام» و «علاقه به اجرای گرافیکی» را جدا ثبت کنید. نتیجهٔ این جلسه، فهرست کوتاه برای بررسی دقیق‌تر است.</p><table class="score"><thead><tr><th>نام پیشنهادی</th><th>اعتماد مخاطب</th><th>گفتن و نوشتن</th><th>یادآوری</th><th>تناسب محصول</th><th>علاقه به نام</th><th>علاقه به طراحی</th></tr></thead><tbody>'''+''.join('<tr>'+''.join('<td> </td>' for _ in range(7))+'</tr>' for _ in range(5))+'''</tbody></table><div class="comments"><div>دلیل انتخاب‌ها / نامی که می‌خواهیم دوباره بشنویم</div><div>ابهام‌ها / تلفظ، املای لاتین، شباهت و تداعی</div></div><p class="next">گام بعد: تعیین املای فارسی و لاتینِ فهرست کوتاه، بررسی جامع مشابهت و امکان ثبت، سپس آزمون شنیدن و یادآوری با مزرعه‌داران واقعی. هیچ امتیاز یا نتیجه‌ای از پیش پر نشده است.</p><footer><span>نام شرکت‌کننده: ........................................　 تاریخ: ........................................</span><span>برگهٔ ارزیابی / پایان دفتر</span></footer></section>'''

css += r'''
.guide h1{margin:30px 0 18px;font-size:44px}.guide .intro{font-size:19px;line-height:1.95}.guide-grid{margin-top:20px}.guide h3{margin:16px 0;font-size:20px}.guide p{font-size:16px;line-height:1.95}.guide .index-title{margin-top:24px}.toc{margin-top:20px}.toc a{padding:6px 0}.cover .mark-cloud{left:50px;width:250px;gap:15px;transform:rotate(-10deg)}.cover .mark-cloud .mark{width:65px;height:65px}.phone-inner{zoom:.85;width:117.6%;height:117.6%;padding-top:21px}.hello{margin-top:10px}h4{margin:4px 0 8px}.chart{margin-top:6px}.chart svg{height:31px}.todo{margin-top:8px}.todo p{margin:6px 0}.app-nav{margin-top:5px}
'''
css += r'''
.phone-inner{zoom:1;width:100%;height:100%;padding:20px 9px 0}.phone-content{transform:scale(.83);transform-origin:top right;width:120.4%}.closing h1{margin:32px 0 18px}.closing .intro{font-size:17px;line-height:1.9}.score{margin-top:27px}.score th,.score td{height:63px;padding:14px 12px}.comments{margin-top:24px}.comments div{height:124px;font-size:13px;line-height:2}.closing .next{bottom:78px;font-size:13px;max-width:1300px;line-height:2}
'''
script=r'''
let selected = new Set();try{selected=new Set(JSON.parse(localStorage.getItem('shrimp-brand-shortlist')||'[]'))}catch{};
const panel=document.querySelector('.favorites-panel');
function update(){document.querySelectorAll('.save').forEach(b=>{const yes=selected.has(b.dataset.id);b.textContent=yes?'★':'☆';b.classList.toggle('selected',yes)});const all=Array.from(selected).map(id=>document.querySelector('#n'+id)?.dataset.name).filter(Boolean);panel.innerHTML='<b>منتخب‌های این مرورگر:</b> '+(all.length?all.map(n=>'<span>'+n+'</span>').join(''):'هنوز نامی انتخاب نشده است. از ستارهٔ کنار نام‌ها استفاده کنید.');document.querySelector('#favcount').textContent=all.length;try{localStorage.setItem('shrimp-brand-shortlist',JSON.stringify([...selected]))}catch{}}
document.querySelectorAll('.save').forEach(b=>b.onclick=()=>{selected.has(b.dataset.id)?selected.delete(b.dataset.id):selected.add(b.dataset.id);update()});
document.querySelector('#favorites').onclick=()=>panel.classList.toggle('show');
document.querySelector('#search').oninput=e=>{const q=e.target.value.trim().toLowerCase();document.querySelectorAll('.board').forEach(p=>p.classList.toggle('hidden',!p.dataset.name.toLowerCase().includes(q)))};
document.querySelector('#print').onclick=()=>window.print();update();
'''
html='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>کاتالوگ نام و هویت | ۴۵ مطالعه</title><style>'+css+'</style></head><body><nav class="toolbar"><strong>دفتر نام و هویت · ۴۵ مطالعه</strong><input id="search" aria-label="جست‌وجوی نام" placeholder="جست‌وجوی نام…"><a href="#guide">فهرست</a><button id="favorites">منتخب‌ها <b id="favcount">۰</b></button><a href="#score">برگهٔ ارزیابی</a><button id="print">چاپ / PDF</button></nav><div class="mobile-notice">برای مشاهدهٔ جزئیات و ارائه، نسخهٔ PDF یا نمایشگر بزرگ‌تر مناسب‌تر است.</div><div class="favorites-panel"></div>'+cover+guide+''.join(board(i) for i in range(45))+closing+'<script>'+script+'</script></body></html>'
(root/'brand-catalog.html').write_text(html,encoding='utf-8')
assets=root/'logos';assets.mkdir(exist_ok=True)
for i,n in enumerate(names):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" color="#{palettes[i][0]}" fill="none" stroke="#{palettes[i][0]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">{marks[i]}</svg>'
    (assets/f'{i+1:02d}-{n["latin"].lower()}.svg').write_text(svg,encoding='utf-8')
assert len(marks)==len(palettes)==len(concepts)==len(names)==45
print(f'Built {len(names)} SVG identity studies and {html.count("class=\"board page\"")} brand pages; 48 total pages.')

