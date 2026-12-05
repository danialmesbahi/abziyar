const K = await figma.getNodeByIdAsync("19:4255"); const kids = K.children;
const comps = kids.filter(n => (n.type === "COMPONENT" || n.type === "COMPONENT_SET") && !n.name.startsWith("Icon/"));
const capOf = n => kids.find(c => c.name === "Caption · " + n.name);
const heads = kids.filter(n => n.type === "TEXT" && !n.name.startsWith("Caption · "));
const H = s => heads.find(h => h.characters.startsWith(s));
const G = [["برچسب", ["Frame label", "Annotation marker", "Note card", "Arrow"]], ["نوار سیستم", ["Android status bar", "Android gesture bar", "iOS status bar", "iOS home indicator", "Desktop title bar"]], ["نوار بالا", ["Top bar Android", "Nav bar iOS", "Web header", "Bottom nav Android", "Tab bar iOS", "Navigation rail", "Side nav"]], ["وضعیت ارسال", ["Send status strip", "Record status"]], ["دکمه", ["Button v2", "Numeric field v2", "Progress RTL", "Keypad v2 (منسوخ)"]], ["فهرست", ["List row v2", "Round card v2", "Radio row", "Checkbox row", "Switch row"]], ["برگه", ["Sheet header", "Dialog", "Banner", "Snackbar Android", "In-page banner iOS", "Critical alert", "Inline question"]], ["حالت‌ها", ["State block", "Grid row"]], ["کیبورد سیستم", ["System keyboard", "Sticky action"]], ["آیکن", null]];
const title = heads.filter(h => h.y < 200); let y = Math.max(...title.map(h => h.y + h.height)) + 80; const X0 = 80;
const W = K.width - 80; const used = new Set(); const log = [];
const icons = kids.filter(n => n.name.startsWith("Icon/") || n.name.startsWith("Caption · Icon/"));
for (const [hs, names] of G) {
  const h = H(hs); if (!h) { log.push("no heading " + hs); continue; } h.x = W - h.width; h.y = y; y += h.height + 24;
  if (!names) { const bx = Math.min(...icons.map(i => i.x)), by = Math.min(...icons.map(i => i.y)); const bw = Math.max(...icons.map(i => i.x + i.width)) - bx; for (const i of icons) { i.x = i.x - bx + (W - bw); i.y = i.y - by + y; } y = Math.max(...icons.map(i => i.y + i.height)) + 120; continue; }
  let x = W, rowH = 0;
  for (const nm of names) { const c = comps.find(k => k.name === nm); if (!c) { log.push("miss " + nm); continue; } used.add(c); const cap = capOf(c); const ch = cap ? cap.height + 8 : 0; const w = Math.max(c.width, cap ? cap.width : 0);
    if (x - w < X0) { x = W; y += rowH + 64; rowH = 0; }
    c.x = x - c.width; c.y = y + ch; if (cap) { cap.x = x - cap.width; cap.y = y; } x -= w + 64; rowH = Math.max(rowH, c.height + ch); }
  y += rowH + 120;
}
const left = comps.filter(c => !used.has(c)).map(c => c.name);
K.resizeWithoutConstraints(K.width, Math.max(y, 400));
const ov = []; const ks = K.children; for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const a = ks[i], b = ks[j]; if (a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y) ov.push(a.name.slice(0, 14) + "×" + b.name.slice(0, 14)); }
return { log, left, height: K.height, kitBottom: K.y + K.height, ov: ov.slice(0, 12) };
