const log = [];
const frames = FLOW.children.filter(n => n.type === "FRAME" && /^(A7|A7a|A7b|MP2) · /.test(n.name));
for (const f of frames) for (const T of f.findAll(n => n.name === "Summary table")) {
  for (const r of T.children.filter(r => r.name === "Pond row" || r.name === "Head")) {
    const cs = r.children.filter(c => c.name === "C"); if (cs.length < 5) continue;
    const [stc, tm, te, ox, pd] = cs; const head = r.name === "Head";
    if (head) { stc.remove(); }
    else {
      const st = stc.findOne(k => k.type === "TEXT"); const kids = pd.children.slice();
      const line = fr("Name line", "HORIZONTAL", 4); line.counterAxisAlignItems = "CENTER"; line.primaryAxisAlignItems = "MAX";
      for (const k of kids) line.appendChild(k);
      pd.layoutMode = "VERTICAL"; pd.itemSpacing = 0; pd.counterAxisAlignItems = "MAX"; pd.primaryAxisAlignItems = "CENTER";
      pd.appendChild(line); line.layoutSizingHorizontal = "FILL";
      pd.appendChild(st); await st.setTextStyleIdAsync(STY["Caption/Regular"].id); st.textAutoResize = "HEIGHT"; st.layoutSizingHorizontal = "FILL"; st.textAlignHorizontal = "RIGHT";
      stc.remove(); r.resize(r.width, 56);
    }
    pd.layoutSizingHorizontal = "FILL"; for (const c of [tm, te, ox]) { c.layoutSizingHorizontal = "FIXED"; c.resize(head ? c.width : c.width, c.height); }
    for (const [c, w] of [[tm, 48], [te, 56], [ox, 72]]) { c.resize(w, c.height); c.paddingLeft = 8; c.paddingRight = 0; const t = c.findOne(k => k.type === "TEXT"); if (t && c.layoutMode === "HORIZONTAL" && c.children.length === 1) { t.layoutSizingHorizontal = "FILL"; } }
  }
  log.push(f.name.slice(0, 4) + " rows " + T.children.length);
}
return log;
