const log = [];
for (const code of ["A7", "MP2"]) {
  const f = FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " · "));
  const btn = f.findAll(n => n.type === "INSTANCE" && n.name === "Button v2").find(b => b.findOne(t => t.type === "TEXT" && t.characters === "پایان دور"));
  log.push(code + " btn parent " + (btn && btn.parent.name) + " kids " + f.children.map(c => c.name.slice(0, 12)).join("|"));
  if (!btn || btn.parent.name === "Sticky action") continue;
  const holder = btn.parent; const content = f.children.find(c => c.name === "Content") || holder;
  const st = await sticky("پایان دور"); 
  const after = f.children.find(c => /gesture|home/i.test(c.name)); f.insertChild(after ? f.children.indexOf(after) : f.children.length, st); st.layoutSizingHorizontal = "FILL";
  if (code === "MP2") { const col = content; }
  btn.remove(); if (holder !== content && holder.children.length === 0) holder.remove();
  for (const sp of content.findAll(n => n.name === "Spacer")) sp.remove();
  content.layoutGrow = 1; content.clipsContent = true;
  log.push(code + " sticky added");
}
return log;
