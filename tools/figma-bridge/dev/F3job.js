for (const o of FLOW.children.filter(x => x.name.startsWith("A2f ·"))) o.remove();
const src = await figma.getNodeByIdAsync("42:10418");
const f = src.clone(); FLOW.appendChild(f); f.name = "A2f · رفتن به استخر دیگر";
const setT = async (node, val) => { await loadT(node); node.characters = val; };
// underlying entry: pond 4, oxygen typed but not saved yet
const prog = f.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Progress"));
const pset = await figma.getNodeByIdAsync("21:5041"); prog.swapComponent(pset.children.find(c => c.name === "Value=4")); await setT(prog.findOne(n => n.type === "TEXT"), "۳ از ۸ انجام شد");
await setT(f.findOne(n => n.type === "TEXT" && n.name === "Pond name" || (n.type === "TEXT" && n.characters === "استخر ۱")), "استخر ۴");
await setT(f.findOne(n => n.type === "TEXT" && n.characters === "الان ۶:۱۰"), "الان ۶:۱۶");
const st = f.findOne(n => n.type === "INSTANCE" && n.name === "Android status bar"); st.setProperties({ [keyOf(st, "Time")]: "۶:۱۶" });
const vals = f.findAll(n => n.type === "TEXT" && n.name === "Value"); for (const v of vals) await setT(v, v.characters === "۵٫۶" ? "۵٫۰" : "—");
for (const t of f.findAll(n => n.type === "TEXT" && /^دیروز صبح/.test(n.characters))) await setT(t, t.characters.includes("۲۸") ? "دیروز صبح: ۲۸٫۲" : "دیروز صبح: ۵٫۱");
// new sheet
f.children.find(n => n.name === "Sheet").remove();
const sheet = fr("Sheet", "VERTICAL", 0, { fill: "wf/screen" }); sheet.counterAxisAlignItems = "MAX"; sheet.topLeftRadius = 20; sheet.topRightRadius = 20; pad(sheet, 0, 0, 16, 0);
const hdr = (await figma.getNodeByIdAsync("22:5162")); const hi = (hdr.type === "COMPONENT_SET" ? hdr.defaultVariant : hdr).createInstance(); add(sheet, hi, "FILL/");
const ht = hi.findAll(n => n.type === "TEXT").sort((a, b) => b.characters.length - a.characters.length)[0]; await setT(ht, "رفتن به استخر دیگر");
const rows = [["استخر ۱", "ثبت شد", "۶:۱۰"], ["استخر ۲", "ثبت شد", "۶:۱۲"], ["استخر ۳", "ثبت شد | بحرانی", "۶:۱۴"], ["استخر ۴", "فعلی | اکسیژن تایپ شده، هنوز ذخیره نشده", ""], ["استخر ۵", "مانده", ""], ["استخر ۶", "مانده", ""], ["استخر ۷", "مانده", ""], ["استخر ۸", "مانده", ""]];
const rowNodes = [];
for (const [t, s, v] of rows) { const r = await VI(C.listRow, "Kind=Navigable", { Title: t, Sub: s, Value: v || " ", "Show sub": true }); add(sheet, r, "FILL/"); rowNodes.push(r); if (t === "استخر ۴") r.fills = [A("wf/box")]; }
f.appendChild(sheet); sheet.resize(f.width, sheet.height); sheet.layoutPositioning = "ABSOLUTE"; sheet.x = 0; sheet.y = f.height - sheet.height;
// place with label and notes in the free slot of the A2 family row
const NT = [
  { title: "رفتن به استخر دیگر", target: ht, job: "مسیر واقعی کارشناس همیشه ۱ تا ۸ نیست. با لمس نام استخر (یا فلش کنار آن) در صفحهٔ ورود، فهرست همهٔ استخرهای این دور با وضعیتشان باز می‌شود: ثبت شد، اندازه‌گیری نشد، مانده، فعلی.", data: "ترتیب فهرست همان ترتیب مسیر مزرعه است (در تنظیم استخرها، پیش‌فرض شمارهٔ استخر). «ذخیره و استخر بعدی» همیشه به نخستین استخرِ «مانده» بعد از استخر فعلی در همین ترتیب می‌رود و در آخر به مانده‌های قبلی برمی‌گردد.", rule: "دو لمس تا هر استخر. هر ردیف ۶۶ بلند و تمام‌عرض. با باز شدن برگه کیبورد بسته می‌شود و با انتخاب، فوکوس روی اکسیژن استخر تازه است." },
  { title: "عددهای نیمه‌کاره گم نمی‌شوند", target: rowNodes[3], job: "استخر فعلی «فعلی» است و اگر عددی تایپ شده باشد، می‌گوید هنوز ذخیره نشده.", rule: "عدد تایپ‌شده پیش‌نویس روی گوشی است، ثبت حساب نمی‌شود و در شمارش «انجام شد» نمی‌آید. با برگشتن به استخر ۴ سر جایش است. تماس، بستن برنامه و دکمهٔ برگشت هم همین را نگه می‌دارند.", fail: "اگر پیش‌نویس روی گوشی ذخیره نشود: خطای قاب ۲ت و جابه‌جایی انجام نمی‌شود." },
  { title: "استخر ثبت‌شده", target: rowNodes[0], job: "لمس استخری که «ثبت شد» دارد آن را در حالت ویرایش باز می‌کند (قاب ۷پ)، نه ورود تازه.", rule: "«بحرانی» در همین فهرست هم دیده می‌شود تا اقدام باز فراموش نشود." },
];
await block(f, 3, 3412, LBL("۲ج رفتن به استخر دیگر", "برگهٔ انتخاب استخر روی صفحهٔ ورود"), NT);
// entry screens: the pond name shows it can be tapped
let n = 0; const chev = ICONS["chevron-down"];
for (const fr0 of FLOW.children.filter(x => x.type === "FRAME" && /^(A2|A3|A4|A2a|A2c|A2d|A2e|A2f|A7c|I2|I2se|MP1) /.test(x.name + " ") || (x.type === "FRAME" && /^(A2[a-f]?|A3|A4|A7c|I2|I2se|MP1) · /.test(x.name)))) {
  for (const pn of fr0.findAll(x => x.type === "TEXT" && x.name === "Pond name" && x.parent.name === "Pond row")) {
    if (pn.parent.findOne(x => x.name === "Pond picker")) continue;
    const row0 = pn.parent; const idx = row0.children.indexOf(pn);
    const pk = fr("Pond picker", "HORIZONTAL", 4); pk.counterAxisAlignItems = "CENTER"; pk.primaryAxisAlignItems = "MAX"; pk.resize(pk.width, 48); pk.counterAxisSizingMode = "FIXED";
    row0.insertChild(idx, pk); pk.layoutSizingHorizontal = "FILL";
    const ic = await icon("chevron-down", A("wf/ink-2")); ic.resize(20, 20); pk.appendChild(ic); pk.appendChild(pn); pn.layoutSizingHorizontal = "HUG"; n++;
  }
}
return { f: f.id, n };
