const pr = await figma.getNodeByIdAsync("21:5041"); const out = [];
for (const v of pr.children) {
  const k = Number(v.name.split("=")[1]);
  v.resize(328, v.height);
  const tr = v.findOne(n => n.name === "Track"), fill = tr.findOne(n => n.name === "Fill"), t = v.findOne(n => n.type === "TEXT");
  tr.primaryAxisAlignItems = "MAX";
  if (k === 1) fill.visible = false; else { fill.visible = true; fill.resize(Math.round(tr.width * (k - 1) / 8), fill.height); }
  out.push(k + ": v" + Math.round(v.width) + " t" + Math.round(t.width) + " tr" + Math.round(tr.width) + " f" + Math.round(fill.width) + " h" + Math.round(v.height));
}
pr.layoutMode !== "NONE" || true;
return out;
