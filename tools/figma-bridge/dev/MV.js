const page = figma.currentPage; const S = page.children.find(n => n.id === "23:5954");
const b = page.children.find(n => n.name === "A2 مرجع"); const dev = b.findOne(n => n.name.startsWith("A2 · ورود"));
let sec = page.children.find(n => n.type === "SECTION" && n.name.startsWith("آزمون دسترس‌پذیری"));
if (!sec) { sec = figma.createSection(); sec.name = "آزمون دسترس‌پذیری | فونت ۲۰۰٪ (A2a، A2e) | فعلاً بدون تغییر"; page.appendChild(sec); sec.x = 10400; sec.y = b.y + b.height + 400; sec.resizeWithoutConstraints(2200, 1200); }
const moved = []; let ox = 80;
for (const code of ["A2a", "A2e"]) {
  const f = S.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " · ")); if (!f) { moved.push("missing " + code); continue; }
  const R = { x0: f.x - 780, x1: f.x + f.width + 2, y0: f.y - 90, y1: f.y + f.height + 2 };
  const grp = S.children.filter(n => n.x >= R.x0 && n.x + n.width <= R.x1 && n.y >= R.y0 && n.y + n.height <= R.y1);
  const minX = Math.min(...grp.map(n => n.x)), minY = Math.min(...grp.map(n => n.y));
  for (const n of grp) { const dx = n.x - minX, dy = n.y - minY; sec.appendChild(n); n.x = ox + dx; n.y = 80 + dy; moved.push(code + ": " + n.name.slice(0, 24)); }
  ox += (f.x + f.width - minX) + 160;
}
sec.resizeWithoutConstraints(Math.max(1200, ox), 1100);
return { section: sec.id, device: dev.id, moved };
