const pr = await figma.getNodeByIdAsync("21:5041"); const out = [];
for (const v of pr.children) {
  const k = Number(v.name.split("=")[1]);
  v.layoutMode = "HORIZONTAL"; v.itemSpacing = 12; v.counterAxisAlignItems = "CENTER"; v.primaryAxisSizingMode = "FIXED"; v.counterAxisSizingMode = "AUTO";
  const t = v.findOne(n => n.type === "TEXT"), tr = v.findOne(n => n.name === "Track");
  // RTL: text on the right, track fills the rest to the left
  v.insertChild(0, tr); v.appendChild(t); t.layoutSizingHorizontal = "HUG"; t.textAutoResize = "WIDTH_AND_HEIGHT"; tr.layoutSizingHorizontal = "FILL"; tr.layoutGrow = 1;
  const fill = tr.findOne(n => n.name === "Fill"); out.push(v.name + " track=" + tr.layoutMode + " fill=" + (fill && Math.round(fill.width)) + " tw=" + Math.round(tr.width) + " fillSizing=" + (fill && fill.layoutSizingHorizontal));
}
return out;
