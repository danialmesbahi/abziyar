const S = figma.currentPage.children.find(n => n.id === "23:5954"); const out = {};
for (const code of ["A2a", "A2e", "I2se"]) {
  const f = S.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " · "));
  const box = { x: f.x - 760, y: f.y - 220, w: f.width + 800, h: f.height + 300 };
  const near = S.children.filter(n => n.x < box.x + box.w && n.x + n.width > box.x && n.y < box.y + box.h && n.y + n.height > box.y);
  out[code] = { frame: [Math.round(f.x), Math.round(f.y), Math.round(f.width), Math.round(f.height)], near: near.map(n => n.type + "|" + n.name.slice(0, 40) + "|" + Math.round(n.x) + "," + Math.round(n.y) + " " + Math.round(n.width) + "x" + Math.round(n.height) + (n.type === "TEXT" ? "«" + n.characters.slice(0, 30) + "»" : "")) };
}
return out;
