const E2 = FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith("E2 · "));
const crit = E2.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Critical")); const cap = E2.findOne(t => t.type === "TEXT" && t.characters.startsWith("عدد ۲٫۸: وارد شد"));
const box = fr("Modal status", "VERTICAL", 0); box.counterAxisAlignItems = "MAX"; box.fills = crit.fills.length ? crit.fills : [CD("color/crit-bg")]; pad(box, 0, 28, 24, 28); box.bottomLeftRadius = crit.bottomLeftRadius || 20; box.bottomRightRadius = crit.bottomRightRadius || 20;
const p = crit.parent; p.appendChild(box); box.resize(crit.width, 10); box.counterAxisSizingMode = "FIXED"; box.x = crit.x; box.y = crit.y + crit.height - 4;
box.appendChild(cap); cap.layoutSizingHorizontal = "FILL"; cap.fills = [A("wf/ink")];
crit.bottomLeftRadius = 0; crit.bottomRightRadius = 0;
const later = crit.findOne(t => t.type === "TEXT" && t.characters === "بعداً"); if (later) { await loadT(later); later.characters = "بعداً، ادامهٔ دور"; }
return { box: Math.round(box.height), y: Math.round(box.y), fills: crit.fills.length };
