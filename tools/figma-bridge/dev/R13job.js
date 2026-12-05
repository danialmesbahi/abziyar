const rw = await figma.getNodeByIdAsync("36:9576"); const tb = rw.parent; const last = tb.children[tb.children.length - 1];
const nrw = last.clone(); tb.appendChild(nrw);
const ts = nrw.findAll(n => n.type === "TEXT"); const ch = ts.sort((a, b) => b.characters.length - a.characters.length)[0]; const dt = ts.find(x => x !== ch);
await loadT(ch); ch.characters = "دور ۴ ک۲، بازسازی چیدمان و اندازه بعد از رد Dani: مقیاس متن و فاصلهٔ استاندارد (Material 3 و HIG)، دکمه ۴۸، فیلد ۵۶، ردیف ۷۲، سبک‌های iOS، شبکهٔ ستونی روی هر قاب، خط راهنمای یادداشت‌ها. lint از ۴۸۶ تخلف به ۰. قاعده: product/design/specs/layout-grid-and-type.fa.md";
await loadT(dt); dt.characters = "۹ آبان ۱۴۰۵";
const s = await figma.getNodeByIdAsync("22:5479"); const b = Math.max(...s.children.map(c => c.y + c.height)); if (b + 40 > s.height) s.resizeWithoutConstraints(s.width, Math.ceil(b + 40));
return [tb.children.length, s.height];
