const log = [];
for (const code of ["A7", "A7b", "A7a", "MP2"]) { const f = FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " · "));
  for (const r of f.findAll(n => n.name === "Pond row")) { const pd = r.children.filter(c => c.name === "C").slice(-1)[0]; if (!pd) continue; pd.primaryAxisSizingMode = "FIXED"; pd.primaryAxisAlignItems = "CENTER"; for (const k of pd.children) { k.layoutGrow = 0; if (k.type === "TEXT") { k.layoutSizingVertical = "HUG"; k.textAutoResize = "HEIGHT"; } else k.layoutSizingVertical = "HUG"; } } }
const A7a = FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith("A7a · ")); for (const b of A7a.findAll(n => n.type === "INSTANCE" && n.name === "Button v2" && Math.round(n.height) === 56)) { log.push(b.parent.name + "/" + b.parent.type); try { b.resize(b.width, 48); } catch (e) { log.push("err " + e.message); } }
return log;
