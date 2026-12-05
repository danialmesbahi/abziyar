import sys
sys.path.insert(0, '/home/claude/wf')
from page import build
import f_base, f_k2, f_k, f_owner, f_other, f_ai, f_common, f_samples, f_counter, f_new
HERO = '''<div class="hero"><h1>وایرفریم آبزیار</h1>
<p>همه مسیرهای پایلوت، برای همه نقش‌ها. {FLOWS} مسیر و {TOTAL} صفحه؛ هر مسیر هم نسخه گوشی دارد و هم نسخه دسکتاپ. هر صفحه یک گوشی یا یک صفحه دسکتاپ است با یادداشت‌های شماره‌دار که رفتار هر بخش را می‌گویند.</p>
<p>این‌ها وایرفریم‌اند: جای المان‌ها، متن‌ها، ترتیب گام‌ها و همه حالت‌ها را نشان می‌دهند. رنگ، شکل دکمه و فونت نهایی در مرحله طراحی رابط می‌آیند و از الگوهای اپل پیروی می‌کنند.</p></div>'''
LEGEND = '''<div class="legend">
<div class="lg"><h3>دستگاه‌ها</h3><ul><li>گوشی مرجع ۳۹۳ در ۸۵۲. اندروید همین چیدمان را با کنترل‌های خودش دارد.</li><li>تبلت عمودی: همان مسیر گوشی در ستونی به پهنای ۵۶۰.</li><li>تبلت افقی و دسکتاپ: ۱۴۴۰ در ۹۰۰، با ستون کناری.</li></ul></div>
<div class="lg"><h3>واژه‌های وضعیت</h3><ul><li>هر ثبت: روی گوشی ذخیره شد، در صف ارسال، رسید.</li><li>وب: پیش‌نویس، ثبت شد.</li><li>هر استخر در دور، پیش از ثبت: وارد شد، اندازه‌گیری نشد، مانده. بعد از «ثبت دور»: ثبت شد.</li><li>ثبت کارشناس بعد از «ثبت» قفل است؛ فقط صاحب مزرعه با دلیل و تا مهلت اصلاح می‌کند.</li><li>مشاور هوشمند فقط پیشنهاد می‌دهد؛ هیچ ثبتی را خودکار عوض نمی‌کند و تصمیم با آدم‌هاست.</li></ul></div>
<div class="lg"><h3>برچسب‌های یادداشت</h3><ul><li>«پیشنهادی، منتظر تأیید»: رفتار تازه که تأیید Dani را می‌خواهد.</li><li>«شرکت باید تأیید کند»: عدد یا متنی که تصمیمش با شرکت است.</li></ul></div>
</div>'''
groups = [
  {'title': 'پایه', 'sub': 'اسکلت مشترک اپ', 'flows': [f_base.BASE]},
  {'title': 'کارشناس مزرعه', 'sub': 'کاربر اصلی؛ بیشتر سر استخر و اغلب بی‌اینترنت', 'flows': [f_k.K1F, f_k2.K2F] + f_k.EXPERT_FLOWS[1:] + [f_new.K12F]},
  {'title': 'صاحب مزرعه', 'sub': 'بیشتر از دور و با گوشی؛ دسکتاپ برای نگاه کامل', 'flows': f_owner.OWNER_FLOWS + [f_new.M12F]},
  {'title': 'مشاور هوشمند', 'sub': 'پیشنهاد برنامه فردا، پیش‌بینی و راهکار برای هر استخر؛ برای همه نقش‌های مزرعه', 'flows': f_ai.AI_FLOWS},
  {'title': 'انباردار', 'sub': 'همان اپ، فقط انبار و بیشتر', 'flows': f_other.OTHER['stk'] + [f_new.A3F]},
  {'title': 'کارشناس مشاور', 'sub': 'در فهرست مشاوران آبزیار؛ با درخواست صاحب مزرعه، فقط خواندنی و محدود به زمان', 'flows': f_other.OTHER['con']},
  {'title': 'همه نقش‌ها', 'sub': 'حساب، اعلان‌ها، اشتراک و گزارش دوره؛ برای هر نقش با همان الگو', 'flows': f_common.COMMON_FLOWS},
  {'title': 'نمونه تبلت و حالت شب', 'sub': 'همان مسیرها در تبلت عمودی و در حالت شب', 'flows': f_samples.SAMPLE_FLOWS},
  {'title': 'تیم آبزیار', 'sub': 'پنل مدیریت، دسکتاپ و گوشی', 'flows': f_other.OTHER['team']},
]
n = build(groups, LEGEND, HERO, '/home/claude/wf/out/index.html')
print('boards', n)

# button-style customizer added to the live page from another session: keep it on every build
import json
_bc = json.load(open('/home/claude/wf/btn_customizer.json', encoding='utf8'))
_p = '/home/claude/wf/out/index.html'
_h = open(_p, encoding='utf8').read()
_h = _h.replace('</style></head>', _bc['css'] + '</style></head>', 1)
_h = _h.replace('</select></div></header>', '</select>' + _bc['toggle'] + '</div></header>' + _bc['aside'], 1)
_h = _h[:_h.rindex('</body>')] + _bc['script'] + '</body></html>'
open(_p, 'w', encoding='utf8').write(_h)
