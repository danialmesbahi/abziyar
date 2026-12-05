const log = [];
const g = await figma.getNodeByIdAsync("22:5308"); for (const v of g.children) for (const c of v.children) { try { c.layoutSizingVertical = "FILL"; } catch (e) { log.push("gv " + c.name); } }
for (const code of ["A7", "A7b", "A7a", "MP2"]) { const f = FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " · "));
  for (const r of f.findAll(n => n.name === "Pond row")) for (const c of r.children.filter(c => c.name === "C")) { try { c.layoutSizingVertical = "FILL"; } catch (e) {} }
  const ct = f.findOne(n => n.name === "Content" && n.parent === f); if (ct && (code === "A7" || code === "A7b")) { ct.name = "Content (scrolls)"; ct.clipsContent = true; } }
for (const f of FLOW.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name))) for (const b of f.findAll(n => n.type === "INSTANCE" && n.name === "Button v2" && Math.round(n.height) === 56)) { b.resize(b.width, 48); log.push("btn " + f.name.slice(0, 4)); }
return log;
