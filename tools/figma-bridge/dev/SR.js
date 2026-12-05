const s = await figma.getNodeByIdAsync("23:5954");
const frames = s.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
const markers = s.children.filter(n => n.type === "INSTANCE" && n.name === "Annotation marker");
const out = { grid: {}, small: {}, banned: [], overlapMarkers: 0, markerTotal: markers.length, textOut: {} };
const banned = [/همگام‌سازی/, /رکورد/, /رد کردن/, /(^|\s)رد(\s|$)/, /رد شد/, /^کامل$/];
for (const f of frames) {
  const code = f.name.split(" · ")[0];
  const off = new Set();
  for (const n of f.findAll(x => x.type === "FRAME" && x.layoutMode && x.layoutMode !== "NONE")) {
    for (const v of [n.itemSpacing, n.paddingTop, n.paddingBottom, n.paddingLeft, n.paddingRight]) if (v % 4 !== 0) off.add(n.name.slice(0, 18) + ":" + v);
  }
  if (off.size) out.grid[code] = [...off].slice(0, 6);
  const sm = new Set(); for (const t of f.findAll(x => x.type === "TEXT" && x.visible !== false)) { if (typeof t.fontSize === "number" && t.fontSize < 13) sm.add(t.fontSize + "px «" + t.characters.slice(0, 18) + "»"); }
  if (sm.size) out.small[code] = [...sm].slice(0, 8);
  for (const t of f.findAll(x => x.type === "TEXT")) for (const b of banned) if (b.test(t.characters)) out.banned.push(code + ": " + t.characters.slice(0, 30));
  const fb = f.absoluteBoundingBox;
  for (const m of markers) { const mb = m.absoluteBoundingBox; if (mb.x + mb.width > fb.x && mb.x < fb.x + fb.width && mb.y < fb.y + fb.height && mb.y + mb.height > fb.y) out.overlapMarkers++; }
  const to = []; for (const t of f.findAll(x => x.type === "TEXT" && x.visible !== false)) { const tb = t.absoluteBoundingBox, pb = t.parent.absoluteBoundingBox; if (pb && t.parent.type !== "PAGE" && (tb.x < pb.x - 1 || tb.x + tb.width > pb.x + pb.width + 1)) to.push(t.characters.slice(0, 18)); }
  if (to.length) out.textOut[code] = to.slice(0, 5);
}
return out;
