const KBD = "34:6491", STICKY = "34:6492";
function removeBlock(code) {
  const f = FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " ")); if (!f) return null;
  const pos = { right: f.x + f.width, y: f.y, name: f.name };
  for (const l of FLOW.children.filter(n => n.type === "INSTANCE" && n.name === "Frame label" && Math.abs(n.y + n.height + 12 - f.y) < 6 && Math.abs(n.x + n.width - (f.x + f.width)) < 6)) l.remove();
  const col = FLOW.children.find(n => n.name === "Notes · " + f.name); if (col) col.remove();
  for (const m of FLOW.children.filter(n => n.type === "INSTANCE" && n.name === "Annotation marker" && n.x >= f.x - 40 && n.x <= f.x + f.width && n.y >= f.y - 20 && n.y <= f.y + f.height)) m.remove();
  f.remove(); return pos;
}
async function device(platform, name, o = {}) {
  const w = o.w || (platform === "ios" ? 393 : 360), h = o.h || (platform === "ios" ? 852 : 800);
  const f = figma.createFrame(); f.name = name; f.resize(w, h); f.layoutMode = "VERTICAL"; f.primaryAxisSizingMode = "FIXED"; f.counterAxisSizingMode = "FIXED"; f.itemSpacing = 0; f.fills = [A("wf/screen")]; f.clipsContent = true;
  f.strokes = [A("wf/line")]; f.strokesIncludedInLayout = false; bindRadius(f, LY("radius/2xl")); FLOW.appendChild(f);
  const st = platform === "ios" ? await VI(C.iStatus) : await VI(C.aStatus, "Network=Offline"); add(f, st, "FILL/"); if (o.time) st.setProperties({ [keyOf(st, "Time")]: o.time }); return f;
}
async function sticky(label, state = "Default") { const s = await VI(STICKY); const b = s.exposedInstances[0]; b.setProperties({ [keyOf(b, "Label")]: label, [keyOf(b, "State")]: state }); return s; }
async function keyboard(p, w) { const k = await VI(KBD, "Platform=" + p); if (w) k.resize(w, k.height); return k; }
async function entryScreen(platform, name, o) {
  const f = await device(platform, name, { time: o.time, w: o.w, h: o.h });
  let top, nm;
  if (platform === "ios") { top = await VI(C.navI, "Style=Inline", { Previous: "امروز", Title: o.navTitle || ("استخر " + o.pondFa + " از ۸"), "Show back": true, "Show action": !o.noSecondary }); nm = top.findOne(n => n.name === "Action"); }
  else { top = await VI(C.topA, null, { Title: o.title || "اکسیژن و دمای صبح", "Show back": true, "Show action": !o.noSecondary }); nm = top.findOne(n => n.name === "Action"); }
  add(f, top, "FILL/");
  const c = body(f, { gap: o.gap ?? 10 }); c.clipsContent = true;
  const kids = [];
  if (o.before) kids.push(...o.before);
  if (!o.noProgress) kids.push(await VI(C.progress, "Value=" + (o.progress || 1)));
  const tm = await timeBtn(o.timeText || "الان ۶:۱۰");
  const pn = await tx("استخر " + o.pondFa, "Heading/Display", "wf/ink", { name: "Pond name" });
  const head = fr("Pond row", "HORIZONTAL", 8); head.counterAxisAlignItems = "CENTER"; addRTL(head, [pn, tm]); pn.layoutSizingHorizontal = "FILL"; kids.push(head);
  const ox = o.ox || await OX("Focus", "۵٫۶"), te = o.te || await TE("Empty");
  const fields = row([ox, te]); kids.push(fields);
  if (o.after) kids.push(...o.after);
  kids.push(spacer()); putIn(c, kids);
  const st = await sticky(o.primary || "ذخیره و استخر بعدی", o.primaryState || "Default"); add(f, st, "FILL/");
  let kb = null; if (!o.noKeyboard) { kb = await keyboard(o.kbd || (platform === "ios" ? "iOS" : "Android"), o.w); add(f, kb, "FILL/"); }
  if (!o.noHome) await finishPhone(f, platform);
  return { f, top, c, ox, te, fields, tm, nm, st, kb, pn };
}
const NOTE_PRIMARY = { title: "یک کار اصلی، بالای کیبورد", job: "«ذخیره و استخر بعدی» همان لحظه روی گوشی ذخیره می‌کند، «روی گوشی ذخیره شد» نشان می‌دهد و استخر بعد را باز می‌کند. در استخر آخر: «ذخیره و دیدن خلاصه».", rule: "تمام‌عرض، ۵۶، چسبیده بالای کیبورد. هیچ دکمهٔ دیگری با نام «بعدی» روی صفحه نیست. بعد از تایپ، فوکوس خودکار جلو نمی‌رود.", fail: "اگر ذخیره روی گوشی نشود: قاب ۲ت." };
const NOTE_KBD_A = { title: "کیبورد عددی سیستم", job: "کیبورد خود اندروید (decimal-pad). کلید عمل «بعدی» فقط از اکسیژن به دما می‌رود و ذخیره نمی‌کند.", rule: "رقم فارسی، عربی و لاتین و «.» یا «٫» پذیرفته و هنگام ذخیره یکی می‌شود؛ نمایش همیشه با «٫»." };
const NOTE_KBD_I = { title: "کیبورد عددی سیستم iOS", job: "decimalPad؛ کلید Return ندارد. رفتن بین فیلدها با لمس فیلد یا پیکان‌های نوار بالای کیبورد.", rule: "رقم فارسی، عربی و لاتین و «.» یا «٫» پذیرفته و هنگام ذخیره یکی می‌شود." };
