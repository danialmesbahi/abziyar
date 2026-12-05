const f = await figma.getNodeByIdAsync("25:10133"); const inner = f.findOne(n => n.name === "Inner");
const sp = inner.children.find(c => c.name === "Spacer"); if (sp) sp.remove(); inner.itemSpacing = 4;
for (const id of ["I25:10214;22:5292", "I25:10242;22:5307"]) { const t = await figma.getNodeByIdAsync(id); await loadT(t); t.characters = "مانده"; }
const col = FLOW.children.find(n => n.name.startsWith("Notes · E1 · ")); const card = col.children[col.children.length - 1];
const up = {}; up[keyOf(card, "Rule")] = "پیشنهادی، منتظر تأیید دنی. ردیفی که عدد ناممکن دارد یا هنوز به پرسش «درست است؟» جواب نگرفته «مانده» می‌ماند. گوشی و تبلت همان «ثبت شد» را نگه می‌دارند، چون آنجا هر استخر همان لحظه روی دستگاه ذخیره می‌شود."; card.setProperties(up);
const ft = inner.children.find(c => c.name === "Footer"); return { footerBottom: Math.round(ft.y + ft.height), innerH: Math.round(inner.height) };
