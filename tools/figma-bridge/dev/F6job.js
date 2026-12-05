const frames = FLOW.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
const labels = FLOW.children.filter(n => n.type === "INSTANCE" && n.name === "Frame label"); let moved = 0;
for (const f of frames) { const l = labels.find(l => Math.abs((l.x + l.width) - (f.x + f.width)) < 4 && l.y < f.y && f.y - (l.y + l.height) < 40); if (l) { l.y = f.y - l.height - 12; moved++; } }
// A2: fold the two new notes into existing cards to keep the column inside its row
const col = FLOW.children.find(n => n.name.startsWith("Notes · A2 · ")); const A2 = frames.find(n => n.name.startsWith("A2 · "));
const extra = col.children.slice(9);
for (const c of extra) { const num = c.exposedInstances[0].componentProperties[keyOf(c.exposedInstances[0], "N")].value; for (const m of FLOW.children.filter(n => n.type === "INSTANCE" && n.name === "Annotation marker" && n.x < A2.x && n.x > A2.x - 40 && n.y >= A2.y && n.y <= A2.y + A2.height && n.componentProperties[keyOf(n, "N")].value === num)) m.remove(); c.remove(); }
const prim = col.children.find(c => c.componentProperties[keyOf(c, "Title")].value.startsWith("یک کار اصلی"));
const up = {}; up[keyOf(prim, "Fail")] = "اگر ذخیره روی گوشی نشود: قاب ۲ت. در حین ذخیره دکمه فقط یک لمس می‌پذیرد. بعد از ذخیرهٔ موفق، استخر بعد با اکسیژنِ خالی و فوکوس‌دار باز می‌شود و کیبورد بسته و دوباره باز نمی‌شود؛ تماس، بستن برنامه یا برگشت عددهای تایپ‌شده را پیش‌نویس نگه می‌دارد (قاب ۲ج و ۸ب)."; up[keyOf(prim, "Show fail")] = true; prim.setProperties(up);
const pc = col.children.find(c => c.componentProperties[keyOf(c, "Title")].value === "پیشرفت دور");
const up2 = {}; up2[keyOf(pc, "Rule")] = "نام استخر لمس‌پذیر است (فلش کنارش، هدف ۴۸) و «رفتن به استخر دیگر» را باز می‌کند (قاب ۲ج). ساعت اندازه‌گیری با نخستین رقمِ هر استخر ثابت می‌شود؛ ساعتی که دستی انتخاب شده هرگز عوض نمی‌شود."; up2[keyOf(pc, "Show rule")] = true; pc.setProperties(up2); const lr = pc.findOne(n => n.name === "Line Rule"); if (lr) lr.visible = true;
const lf = prim.findOne(n => n.name === "Line Fail"); if (lf) lf.visible = true;
return { moved, removed: extra.length, colH: Math.round(col.height), colBottom: Math.round(col.y + col.height) };
