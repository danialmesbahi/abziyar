const page = figma.currentPage; const secs = page.children.filter(n => n.type === "SECTION").map(s => s.id + "|" + s.name);
const s3 = page.children.find(n => n.type === "SECTION" && n.name.startsWith("۳"));
const t3 = s3 ? s3.findAll(t => t.type === "TEXT" && /ثبت شد|مانده|دسکتاپ|پیش‌نویس/.test(t.characters)).map(t => t.id + "|" + t.parent.name.slice(0, 15) + "|" + t.characters.slice(0, 200)) : [];
const out = {};
for (const id of ["25:10133", "25:10479", "25:10687"]) { const f = await figma.getNodeByIdAsync(id); out[f.name] = f.findAll(t => t.type === "TEXT" && /ثبت شد/.test(t.characters)).map(t => t.id + "|" + t.characters.slice(0, 80)); }
return { secs, t3, out };
