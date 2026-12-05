const stray = await figma.getNodeByIdAsync("72:11150"); if (stray) stray.remove();
const rw = await figma.getNodeByIdAsync("36:9576"); const tb = rw.parent; const nrw = rw.clone(); tb.insertChild(tb.children.indexOf(rw) + 1, nrw);
const ts = nrw.findAll(n => n.type === "TEXT"); const ch = ts.find(x => x.characters.startsWith("تصمیم Dani")); const dt = ts.find(x => x !== ch);
await loadT(ch); ch.characters = "بازبینی سوم ک۲: بررسی خودم و بررسی مستقل Codex، سپس بازبینی‌های دوباره. ۳۵ قاب، QA پاک. قاب ۲ج «رفتن به استخر دیگر»، «وارد شد» پیش از ثبت در دسکتاپ و ترتیب بازدید در تنظیم مزرعه: پیشنهادی، منتظر تأیید دنی. گزارش‌ها: product/design/audit/v2-k2-r3-*.";
await loadT(dt); dt.characters = "۸ آبان ۱۴۰۵";
const s1 = await figma.getNodeByIdAsync("22:5590"); await loadT(s1); s1.characters = "دروازهٔ الف: یک مسیر نمونه با استاندارد کامل. بازبینی سوم انجام شد (۳۵ قاب). سه انتخاب پیشنهادی منتظر تأیید دنی است. بعد از تأیید Dani مسیرهای دیگر کشیده می‌شوند.";
const s2 = await figma.getNodeByIdAsync("22:5588"); await loadT(s2); s2.characters = "۸ آبان ۱۴۰۵";
return tb.children.length;
