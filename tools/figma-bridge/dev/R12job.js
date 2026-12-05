const frames = FLOW.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
// labels sit 12 above their frame
const labels = FLOW.children.filter(n => n.type === "INSTANCE" && n.name === "Frame label");
for (const f of frames) { const R = f.x + f.width; const l = labels.filter(l => l.x < R + 4 && l.x > R - 900 && l.y < f.y && l.y > f.y - 200).sort((a, b) => b.y - a.y)[0]; if (l) { l.x = R - l.width; l.y = f.y - l.height - 12; } }
// iOS tab bar items fill the 49 bar
const tb = await figma.getNodeByIdAsync("20:4630"); for (const v of tb.children) { v.paddingTop = 0; for (const it of v.children) { it.layoutSizingVertical = "FILL"; it.primaryAxisAlignItems = "CENTER"; } }
// markers at least 28 apart, then redraw leaders
for (const o of FLOW.children.filter(n => n.name === "Leader")) o.remove();
const OR = { r: 0xB0 / 255, g: 0x4C / 255, b: 0x18 / 255 }; const fb = FLOW.absoluteBoundingBox; let n = 0;
for (const f of frames) {
  const ms = FLOW.children.filter(m => m.type === "INSTANCE" && m.name === "Annotation marker" && m.x < f.x && m.x > f.x - 60 && m.y >= f.y - 20 && m.y <= f.y + f.height).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ms.length; i++) if (ms[i].y - ms[i - 1].y < 28) ms[i].y = ms[i - 1].y + 28;
  const leaves = f.findAll(x => x.visible !== false && (x.type === "TEXT" || (x.type === "INSTANCE" && !/status bar|gesture|home indicator|Scrim/i.test(x.name))) && x.absoluteBoundingBox);
  for (const m of ms) { const cy = m.y + m.height / 2; let best = null;
    for (const l of leaves) { const b = l.absoluteBoundingBox; const top = b.y - fb.y, bot = top + b.height; if (cy >= top && cy <= bot && b.width < f.width * 0.95) { const lx = b.x - fb.x; if (best === null || lx < best) best = lx; } }
    const x0 = m.x + m.width, x1 = best !== null ? Math.max(best, f.x + 8) : f.x + 8; const g = figma.createFrame(); g.name = "Leader"; g.fills = []; g.clipsContent = false; g.resize(Math.max(2, x1 - x0), 6); g.x = x0; g.y = Math.round(cy - 3);
    const ln = figma.createRectangle(); ln.resize(Math.max(2, x1 - x0), 1); ln.y = 3; ln.fills = [{ type: "SOLID", color: OR }]; ln.opacity = 0.7; g.appendChild(ln);
    const dot = figma.createEllipse(); dot.resize(6, 6); dot.x = Math.max(0, x1 - x0 - 3); dot.y = 0; dot.fills = [{ type: "SOLID", color: OR }]; g.appendChild(dot); FLOW.appendChild(g); n++; } }
return n;
