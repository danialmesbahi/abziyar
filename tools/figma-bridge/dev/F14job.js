const f = await figma.getNodeByIdAsync("25:10479"); const box = f.findOne(n => n.name === "Modal status"); const crit = f.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Critical"));
const cap = f.findOne(t => t.type === "TEXT" && t.characters.startsWith("عدد ۲٫۸: وارد شد"));
if (cap.parent !== box) box.appendChild(cap);
cap.layoutSizingHorizontal = "FILL"; cap.textAutoResize = "HEIGHT"; box.primaryAxisSizingMode = "AUTO"; cap.fills = [A("wf/ink")];
box.x = crit.x; box.y = crit.y + crit.height;
const later = crit.findOne(t => t.type === "TEXT" && t.characters === "بعداً"); if (later) { await loadT(later); later.characters = "بعداً، ادامهٔ دور"; }
return { h: Math.round(box.height), inBox: cap.parent === box, critFill: crit.fills.length };
