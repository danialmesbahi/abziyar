# آبزیار | Abziyar

سامانهٔ ثبت عملیات و مدیریت مزرعهٔ پرورش میگو. این مخزن فضای مشترک دانیال، مهدی و عامل‌های توسعه است.

| آنچه نیاز داری | مرجع |
| --- | --- |
| اجرای محلی وب، موبایل و API | [راهنمای توسعه](abziyar/README.md) · [مشارکت و آزمون](abziyar/CONTRIBUTING.md) |
| مسیرهای روزانه و نیازهای محصول | [بریف محصول](product/abziyar-product-brief.fa.md) · [معماری](product/abziyar-architecture-plan.fa.md) |
| تصمیم‌های مصوب و سؤال‌های باز | [دفتر تصمیم‌ها](product/decision-log.fa.md) |
| طرح نهایی ۴۷ مسیر و ۲۰۰ قاب | [مرجع تعاملی HTML](product/design/final-ui/all-flows/final-ui-all.html) · [نسخه‌های PDF](product/design/final-ui/presentation/) |
| توکن‌ها و کامپوننت‌ها | [دیزاین سیستم](product/design/system/README.fa.md) · [کتابخانهٔ UI](abziyar/packages/ui/) |
| پژوهش، برند و فایل‌های منبع | [پژوهش](research/) · [هویت بصری](brand/) · [کاتالوگ و خروجی‌ها](output/) |
| شروع کار با عامل‌ها | [AGENTS.md](AGENTS.md) · [CLAUDE.md](CLAUDE.md) · [گراف پروژه](graphify-out/GRAPH_REPORT.md) |
| گفت‌وگو، حافظه و شواهد تست | [راهنمای تحویل](handoff/README.md) |
| وضعیت کار و تقسیم مسئولیت | [پروژهٔ Linear](https://linear.app/danimes/project/aabzyar-d0e58b7d46a3) |

## شروع توسعه

از پوشهٔ `abziyar/` با Node 22 و pnpm 10 اجرا کنید. راهنمای توسعه ساخت پایگاه محلی و متغیرهای مورد نیاز را توضیح می‌دهد.

```sh
corepack enable   # turbo باید pnpm را روی PATH پیدا کند
cd abziyar
pnpm install --frozen-lockfile
pnpm typecheck && pnpm lint && pnpm test
```

برای کار با طرح HTML، فایل را بعد از clone در مرورگر محلی باز کنید. تست طراحی در برابر نسخهٔ واقعی برنامه اجرا می‌شود. وضعیت پذیرش ۱۴ آذر ۱۴۰۵ در [گزارش مقایسه](handoff/verification/web/parity.json) ثبت شده است. در آن اجرا ۷۴ قاب در هر دو تم مقایسه شدند، ۴ قاب از نظر پیکسل منطبق بودند و ۱۲۶ قاب جفت تصویر کامل نداشتند. پذیرش کل محصول باز است.

## بازبینی تغییرات

هر PR به مسئلهٔ Linear و در تغییرات UI به شناسهٔ قاب مرجع ارجاع دهد. نویسنده آزمون‌ها و اختلاف‌های باز را ثبت می‌کند و نفر دوم نتیجه را بررسی می‌کند. تغییرهای آزمایشی را روی شاخه‌ای مستقل پیش ببرید. کلید سرویس، اطلاعات واقعی مزرعه و رمز کاربران در تنظیمات محلی یا مخزن اسرار محیط قرار می‌گیرند.
