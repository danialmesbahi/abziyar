const s = await figma.getNodeByIdAsync("23:5954");
const frames = s.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
const labels = s.children.filter(n => n.type === "INSTANCE" && n.name === "Frame label");
const markers = s.children.filter(n => n.type === "INSTANCE" && n.name === "Annotation marker");
const notesCols = s.children.filter(n => n.name.startsWith("Notes · "));
const inside = (a, b) => a.x >= b.x - 2 && a.y >= b.y - 2 && a.x + a.width <= b.x + b.width + 2 && a.y + a.height <= b.y + b.height + 2;
const out = {};
for (const f of frames) {
  const code = f.name.split(" · ")[0]; const isIOS = code.startsWith("I"); const isDesk = code.startsWith("E");
  const r = { size: Math.round(f.width) + "×" + Math.round(f.height) };
  r.label = labels.some(l => Math.abs((l.y + l.height) - f.y + 12) < 4 && Math.abs((l.x + l.width) - (f.x + f.width)) < 4);
  const nc = notesCols.find(n => n.name === "Notes · " + f.name); r.notes = nc ? nc.children.length : 0;
  r.markers = markers.filter(m => m.x >= f.x - 40 && m.x <= f.x + f.width && m.y >= f.y - 20 && m.y <= f.y + f.height).length;
  const min = isDesk ? 24 : isIOS ? 44 : 48; const small = [];
  const isTarget = n => n.type !== "TEXT" && ((n.type === "INSTANCE" && /^(Button v2|List row v2|Round card v2|Radio row|Checkbox row|Switch row)$/.test(n.name)) || /^(Back|Action|Close|Time|Item [0-9]|Pond row|Farm switcher|More|Input|Prev field|Next field)$/.test(n.name));
  for (const n of f.findAll(x => x.visible !== false && isTarget(x))) { const h = Math.round(n.height), w = Math.round(n.width); if (Math.min(h, w) < (n.name === "Action" && n.parent && /Round card/.test(n.parent.name) ? 40 : min)) small.push(n.name + " " + w + "×" + h); }
  r.small = [...new Set(small)];
  const clipped = [];
  for (const t of f.findAll(x => x.type === "TEXT" && x.visible !== false)) { const tb = t.absoluteBoundingBox; if (!tb) continue; let p = t.parent, clip = null, scroll = false; while (p && p !== f.parent) { if (/scrolls|Content/.test(p.name)) scroll = true; if (p.clipsContent && p.absoluteBoundingBox && !clip) clip = p.absoluteBoundingBox; p = p.parent; }
    if (clip && !inside(tb, clip) && !scroll) clipped.push(t.characters.slice(0, 20)); }
  r.clipped = clipped; r.dot = f.findAll(x => x.type === "TEXT" && x.characters.includes("·")).length;
  r.keypad = f.findAll(n => n.type === "INSTANCE" && n.name.startsWith("Keypad")).length;
  r.nextBtn = f.findAll(n => n.type === "TEXT" && n.characters === "بعدی").length;
  out[code] = r;
}
const tops = s.children.filter(n => n.type === "FRAME" || n.name === "Frame label" || n.name.startsWith("Notes · ")); const ov = [];
for (let i = 0; i < tops.length; i++) for (let j = i + 1; j < tops.length; j++) { const a = tops[i], b = tops[j]; if (a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y) ov.push(a.name.slice(0, 20) + " × " + b.name.slice(0, 20)); }
const outside = s.children.filter(n => n.x < 0 || n.x + n.width > s.width || n.y + n.height > s.height).map(n => n.name.slice(0, 24));
return { frames: frames.length, out, overlaps: ov, outside };
