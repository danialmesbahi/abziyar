const log = []; const frames = FLOW.children.filter(n => n.type === "FRAME"); const F = c => frames.find(f => f.name.startsWith(c + " · "));
const a7b = F("A7b"); for (const l of a7b.findAll(n => n.name === "Name line")) { l.counterAxisAlignItems = "CENTER"; for (const k of l.children) k.layoutAlign = "INHERIT"; }
const f = F("A7a"); const btn = f.findAll(n => n.type === "INSTANCE" && n.name === "Button v2").find(b => b.findOne(t => t.type === "TEXT" && t.characters === "پایان دور"));
if (btn && btn.parent.name !== "Sticky action") { const holder = btn.parent; const st = await sticky("پایان دور"); const after = f.children.find(c => /gesture/i.test(c.name)); f.insertChild(after ? f.children.indexOf(after) : f.children.length, st); st.layoutSizingHorizontal = "FILL"; btn.remove(); for (const sp of holder.findAll(n => n.name === "Spacer")) sp.remove(); const ct = f.children.find(c => c.name.startsWith("Content")); if (ct) { ct.layoutGrow = 1; ct.clipsContent = true; } 
  // overlays stay on top
  for (const o of f.children.filter(c => /Scrim|Dialog/.test(c.name))) f.appendChild(o);
  const a7 = F("A7"); const s7 = a7.findOne(n => n.type === "INSTANCE" && n.name === "Sticky action"); log.push("A7 y " + Math.round(s7.absoluteBoundingBox.y - a7.y) + " A7a y " + Math.round(st.absoluteBoundingBox.y - f.y)); }
else log.push("a7a btn parent " + (btn && btn.parent.name));
return log;
