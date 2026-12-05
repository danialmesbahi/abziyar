const s = await figma.getNodeByIdAsync("23:5954"); const out = [];
const re = /بازگردان|هشدار»|۱ هشدار|درست است|بیشتر از ۳|وضعیت در دور|از ۸»|استخر ۱ از ۸|نوار پیشرفت|دقیقه|ساعت ۸|بعداً|برگشت به امروز|ثبت شد \| ساعت|ارسال نشد|نیمه‌کاره|عنوان|پیشرفت/;
for (const col of s.children.filter(n => n.name.startsWith("Notes · "))) {
  const code = col.name.slice(8).split(" · ")[0];
  for (const card of col.children) { const props = card.componentProperties; for (const [k, v] of Object.entries(props)) if (v.type === "TEXT" && re.test(v.value)) out.push(code + " #" + col.children.indexOf(card) + " " + k.split("#")[0] + ": " + v.value); }
}
return out;
