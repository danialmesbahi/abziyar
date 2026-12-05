const cl0 = await figma.getNodeByIdAsync("36:9578"); const row16 = cl0.parent; const tbl16 = row16.parent;
const nr16 = row16.clone(); tbl16.insertChild(tbl16.children.indexOf(row16) + 1, nr16);
const texts16 = nr16.findAll(n => n.type === "TEXT"); const change16 = texts16.find(x => x.characters.startsWith("تصمیم Dani")); const date16 = texts16.find(x => x !== change16);
await loadT(change16); change16.characters = "بازبینی سوم ک۲: بررسی خودم و بررسی مستقل Codex، سپس سه دور بازبینی دوباره. ۳۵ قاب، QA پاک. قاب ۲ج «رفتن به استخر دیگر»، «وارد شد» پیش از ثبت در دسکتاپ و ترتیب بازدید در تنظیم مزرعه: پیشنهادی، منتظر تأیید دنی. گزارش‌ها: product/design/audit/v2-k2-r3-*.";
await loadT(date16); date16.characters = "۸ آبان ۱۴۰۵";
const st16 = await figma.getNodeByIdAsync("22:5590"); await loadT(st16); st16.characters = "دروازهٔ الف: یک مسیر نمونه با استاندارد کامل. بازبینی سوم انجام شد (۳۵ قاب). سه انتخاب پیشنهادی منتظر تأیید دنی است. بعد از تأیید Dani مسیرهای دیگر کشیده می‌شوند.";
const d16 = await figma.getNodeByIdAsync("22:5588"); await loadT(d16); d16.characters = "۸ آبان ۱۴۰۵";
return [row16.name, tbl16.name, texts16.length];
