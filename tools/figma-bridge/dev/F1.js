const log = [];
const T = async (id, v) => { const t = await figma.getNodeByIdAsync(id); if (!t) { log.push("missing " + id); return null; } for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); t.characters = v; return t; };
// Today after the round: next round is feeding 1 (matches A1), critical named as critical
await T("I24:8017;21:5096", "۷ از ۸ ثبت شد | ۱ بحرانی");
await T("I24:8033;25:10912", "وعدهٔ ۱ غذا");
await T("I25:9578;21:5096", "۷ از ۸ ثبت شد | ۱ بحرانی");
await T("I25:9592;25:10912", "وعدهٔ ۱ غذا");
await T("I34:5854;25:10912", "وعدهٔ ۱ غذا");
const sub = await T("I33:5840;21:5082", "۶ ثبت شد، ۱ اندازه‌گیری نشد، ۱ مانده");
await T("I24:8078;22:5202", "باز کردن دوباره");
await T("I25:9571;22:5206", "باز کردن دوباره");
await T("I25:9069;21:5108", "ادامه از استخر ۴ | ۳ از ۸");
// time picker: every minute, not 5-minute steps
await T("42:10471", "۳۹"); await T("42:10475", "۴۱");
// other reason: say the requirement directly
await T("32:5601", "دست‌کم ۴ حرف");
// send failure: what is still on the phone
await T("I25:8810;20:4822", "ارسال نشد | ۱۶ ثبت روی گوشی است");
await T("25:8816", "ارسال نشد: چند ثبت هنوز روی گوشی است و «ارسال دوباره». دلیل (مثلاً سرور پاسخ نداد) با لمس نوار.");
// critical alert: «later» states its consequence
for (const fr of ["I24:7456;22:5221;20:4865", "I25:9419;22:5221;20:4865"]) await T(fr, "بعداً، ادامهٔ دور");
for (const c of ["24:7471", "25:9434"]) await T(c, "عدد ذخیره شده است. تا «هواده روشن شد» زده نشود، این هشدار در «امروز» باز می‌ماند. صاحب مزرعه وقتی این ثبت به سرور برسد خبردار می‌شود.");
// unusual value: the last confirmation saves and advances
await T("I36:7830;21:5144;20:4865", "درست است، ذخیره");
// landscape: comparison values move into the unit line (Meta is below the fold)
await T("I36:8724;21:4911", "میلی‌گرم در لیتر | دیروز صبح ۵٫۲ | هشدار زیر ۴٫۰");
await T("I36:8735;21:4901", "درجهٔ سانتی‌گراد | دیروز صبح ۲۸٫۱ | عادی ۲۰ تا ۳۵");
for (const id of ["I36:8724;21:4917", "I36:8735;21:4906"]) { const t = await figma.getNodeByIdAsync(id); t.parent.visible = false; }
// E4: lead with the whole result; correction is the primary job
const res = await T("34:5961", "۷ ثبت رسید، ۱ ثبت پذیرفته نشد | ساعت ۶:۳۲");
const V = {}; for (const col of await figma.variables.getLocalVariableCollectionsAsync()) for (const id of col.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); V[col.name + "/" + v.name] = v; }
const P = n => figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[n]);
const rf = res.parent; rf.fills = [P("Color Day/color/warn-bg")]; res.fills = [P("Color Day/color/warn")];
const KIT = await figma.getNodeByIdAsync("19:4255"); const wi = KIT.children.find(n => n.name === "Icon/warning").createInstance(); const oldI = rf.findOne(n => n.name === "Icon/sent"); if (oldI) { rf.insertChild(rf.children.indexOf(oldI), wi); for (const v of wi.findAll(n => "strokes" in n && n.strokes.length)) v.strokes = [P("Color Day/color/warn")]; wi.resize(oldI.width, oldI.height); oldI.remove(); }
const fix = (await figma.getNodeByIdAsync("I34:6089;20:4865")); const fixB = fix.parent.type === "INSTANCE" ? fix.parent : fix.parent; 
const btnFix = (await figma.getNodeByIdAsync("I34:6089")); const btnBack = await figma.getNodeByIdAsync("I34:6130");
const setKind = (b, kind) => { const k = Object.keys(b.componentProperties).find(x => x === "Kind"); b.setProperties({ Kind: kind }); };
if (btnFix) { setKind(btnFix, "Primary"); await T("I34:6089;20:4854", "اصلاح استخر ۶").catch(() => {}); }
if (btnBack) setKind(btnBack, "Secondary");
// iOS nav title: round name; pond identity stays in the heading
for (const id of ["36:8113", "36:8271"]) { const f = await figma.getNodeByIdAsync(id); const nav = f.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Nav")); if (nav) { const k = Object.keys(nav.componentProperties).find(x => x.startsWith("Title")); nav.setProperties({ [k]: "اکسیژن و دمای صبح" }); log.push("nav " + id); } else log.push("no nav " + id); }
return { log, btnFix: btnFix && btnFix.name, btnBack: btnBack && btnBack.name };
