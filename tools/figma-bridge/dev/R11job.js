const frames = FLOW.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
const I6 = frames.find(f => f.name.startsWith("I6 · ")); const nav = I6.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Nav")); nav.setProperties({ [keyOf(nav, "Title")]: "اکسیژن و دما" });
for (const o of FLOW.children.filter(n => n.name === "Leader")) o.remove();
const OR = { r: 0xB0 / 255, g: 0x4C / 255, b: 0x18 / 255 }; let n = 0;
for (const f of frames) {
  const ms = FLOW.children.filter(m => m.type === "INSTANCE" && m.name === "Annotation marker" && m.x < f.x && m.x > f.x - 60 && m.y >= f.y - 20 && m.y <= f.y + f.height);
  const leaves = f.findAll(x => x.visible !== false && (x.type === "TEXT" || (x.type === "INSTANCE" && !/status bar|gesture|home indicator|Scrim/i.test(x.name))) && x.absoluteBoundingBox);
  for (const m of ms) {
    const cy = m.y + m.height / 2; const fb = FLOW.absoluteBoundingBox;
    let best = null; for (const l of leaves) { const b = l.absoluteBoundingBox; const top = b.y - fb.y, bot = top + b.height; if (cy >= top && cy <= bot && b.width < f.width * 0.95) { const lx = b.x - fb.x; if (!best || lx < best) best = lx; } }
    const x0 = m.x + m.width, x1 = best !== null ? Math.max(best, f.x + 8) : f.x + 8;
    const g = figma.createFrame(); g.name = "Leader"; g.fills = []; g.clipsContent = false; g.resize(Math.max(2, x1 - x0), 8); g.x = x0; g.y = Math.round(cy - 4);
    const ln = figma.createRectangle(); ln.resize(Math.max(2, x1 - x0), 1); ln.y = 4; ln.fills = [{ type: "SOLID", color: OR }]; ln.opacity = 0.7; g.appendChild(ln);
    const dot = figma.createEllipse(); dot.resize(6, 6); dot.x = Math.max(0, x1 - x0 - 3); dot.y = 1; dot.fills = [{ type: "SOLID", color: OR }]; g.appendChild(dot);
    FLOW.appendChild(g); n++;
  }
}
return n;
