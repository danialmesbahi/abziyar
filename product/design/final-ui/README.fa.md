# طراحی نهایی آبزیار

صفحه‌های نهایی (hi-fi) آبزیار، ساخته‌شده روی وایرفریم‌ها (۴۷ مسیر) و سیستم طراحی v2.

- صفحه مرجع منتشرشده: https://claude.ai/artifact/V3VoLir1BE6h4vfFSpVy1S
- نقشه کار و تصمیم‌های باز: https://claude.ai/artifact/LK95RHegDNFELnkAyYjycY
- روش کار: اول در Claude (HTML)، بعد از تأیید هر دسته انتقال به Figma

## همه مسیرها

- صفحه همه ۴۷ مسیر و ۲۰۰ صفحه (نسخه ۲، بعد از بازبینی کامل با GPT 6.1 sol، 2026-11-09): https://claude.ai/artifact/JnYKuR7ZdRA3QXb41bUKVk
- گزارش بازبینی بالای همان صفحه است؛ نظرهای کامل GPT در `review/gpt/` (REVIEW.md و b01 تا b10). نسخه پیشین: `all-flows/final-ui-all.v1.html`.
- پوشه `all-flows/`: سازنده صفحه کامل. وایرفریم‌ها (`f_*.py`) همان منبع محتوا هستند؛ `skin.py` قاب‌ها و اجزا را با سیستم طراحی بازسازی می‌کند و `hf_css.py` ظاهر همه اجزا را می‌دهد.
- ساخت: `wf_base.py` (موتور وایرفریم) + `skin.py` با هم `wf.py` می‌شوند؛ `python3 build_hf.py` خروجی را در `out/` می‌سازد. `node hshot.js all day shots/all` عکس همه صفحه‌ها و چک بیرون‌زدگی.
- اصلاح داده در این نسخه: دور صبح و وعده‌ها ۷ استخر دوره‌دار است (استخر ۷ دوره ندارد).

## وضعیت

دروازه ۱، منتظر تأیید دنی: دو صفحه مرجع.

1. دور اکسیژن و دما (مسیر ک۲): ۶ حالت گوشی و یک دسکتاپ
2. صفحه استخر با مشاور هوشمند (مسیرهای م۳ و د۲): گوشی و دسکتاپ

هر دو در روز و شب، با داده نمونه رسمی (سه‌شنبه ۶ آبان ۱۴۰۵).

## پوشه‌ها

- `final-ui-reference.html`: همان صفحه منتشرشده
- `shots/`: عکس هر قاب در روز و شب
- `src/`: سازنده‌ها
  - `kit.py`: ابزار مشترک (قاب گوشی و دسکتاپ، نوار پایین، ستون کناری، صفحه‌کلید، نمودارها، CSS)
  - `screens_round.py`: مرجع ۱
  - `screens_pond.py`: مرجع ۲
  - `build.py`: ساخت قاب‌ها و صفحه مرجع
  - `shot.js` و `pageshot.js`: عکس‌گیری و چک بیرون‌زدگی با Playwright
- `ds/logo.txt`: لوگو به شکل data URI

## ساخت دوباره

سازنده‌ها کنار خودشان این پوشه‌ها را می‌خواهند (`ROOT` یک پوشه بالاتر از `src` است):

- `ds/project`: کپی `abziyar-design-system/project` (tokens.css، components، fonts)
- `ds/gen`: کپی `abziyar-design-system/src`. در `ds/gen/icons.py` مقدار `BASE` را به `dl/ph/package/assets` همین پوشه بدهید
- `dl/ph`: بسته npm آیکن‌ها، `@phosphor-icons/core` (با `npm pack @phosphor-icons/core` و باز کردن آن)

بعد:

```
cd src
python3 build.py        # out/ و out/final-ui-reference.html
node shot.js ../shots 1 # عکس‌ها و چک بیرون‌زدگی
```
