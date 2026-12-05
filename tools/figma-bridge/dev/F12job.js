const log = [];
const frame = code => FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " · "));
const col = code => FLOW.children.find(n => n.name.startsWith("Notes · " + code + " · "));
async function setNote(code, idx, p) { const c = col(code); const card = c.children[idx]; const up = {};
  for (const [k, v] of Object.entries(p)) { up[keyOf(card, k)] = v; const sk = { Data: "Show data", Rule: "Show rule", Fail: "Show fail" }[k]; if (sk) up[keyOf(card, sk)] = !!v; const ln = card.findOne(n => n.name === "Line " + k); if (ln) ln.visible = !!v; }
  card.setProperties(up); }
const setT = async (t, v) => { await loadT(t); t.characters = v; return t; };
// M2: A8b one resume contract
await setNote("A8b", 0, { Rule: "عددهای استخر ۴ که «ذخیره و استخر بعدی» برایشان زده نشده بود پیش‌نویس روی گوشی‌اند و ثبت حساب نمی‌شوند. «ادامهٔ دور» استخر ۴ را با همان عددها، همان ساعت اندازه‌گیری (ثابت‌شده با نخستین رقم) و فوکوس روی همان فیلدی که فوکوس داشت باز می‌کند؛ اگر فوکوسی ثبت نشده، روی نخستین فیلد خالی." });
// M1, M7, m17, m18: A2f
const A2f = frame("A2f"); const sheet = A2f.children.find(n => n.name === "Sheet");
const sb = await VI(C.button, "Kind=Secondary, State=Default", { Label: "دیدن خلاصهٔ دور" }); const sw = fr("Summary link", "HORIZONTAL", 0); pad(sw, 8, 16, 0, 16); add(sw, sb, "FILL/"); add(sheet, sw, "FILL/"); sheet.y = A2f.height - sheet.height;
await addNote(A2f, { title: "خلاصه از همین برگه", target: sb, job: "«دیدن خلاصهٔ دور» خلاصه را هر وقت باز می‌کند، بدون این‌که اول همهٔ استخرها تمام شوند. برگشت از خلاصه به همان استخر و همان پیش‌نویس است.", rule: "پیشنهادی، منتظر تأیید دنی." });
await addNote(A2f, { title: "برگشت درست بعد از ویرایش", target: sheet.findAll(n => n.type === "INSTANCE" && n.name.startsWith("List row"))[0], job: "اگر استخرِ «ثبت شد» از این برگه باز شود، ویرایش (قاب ۷پ) دکمهٔ «ذخیره و برگشت به استخر ۴» دارد و پیکان برگشت بدون ذخیره به استخر ۴ با همان پیش‌نویس برمی‌گردد.", rule: "استخرِ «اندازه‌گیری نشد» با دلیل و یادداشتش باز می‌شود و «وارد کردن عدد» دارد. هر استخری که پیش‌نویس دارد، در فهرست کنار وضعیتش «پیش‌نویس» هم دارد؛ وضعیت دور عوض نمی‌شود." });
// M3: critical open action, A8 card, A8c banner + route, A3 sequencing
const A8 = frame("A8"); const s8 = A8.findAll(t => t.type === "TEXT" && t.characters.startsWith("۷ از ۸ ثبت شد"))[0]; if (s8) await setT(s8, "۷ از ۸ ثبت شد | ۱ بحرانی، هواده روشن شد");
const I8 = frame("I8"); const s8i = I8.findAll(t => t.type === "TEXT" && t.characters.startsWith("۷ از ۸ ثبت شد"))[0]; if (s8i) await setT(s8i, "۷ از ۸ ثبت شد | ۱ بحرانی، هواده روشن شد");
const A8c = frame("A8c"); const cont = A8c.children.find(n => n.name === "Content"); const dh = cont.children.find(n => n.type === "TEXT" && n.characters === "دورهای امروز");
const ban = await VI(C.banner, "Tone=Critical"); const bts = ban.findAll(t => t.type === "TEXT").sort((a, b) => b.characters.length - a.characters.length);
await setT(bts[0], "استخر ۳: اکسیژن ۲٫۸ بحرانی، اقدام هنوز ثبت نشده"); for (const t of bts.slice(1)) t.visible = /بحرانی|هشدار|خطا/.test(t.characters) ? true : false;
const act = await VI(C.button, "Kind=Secondary, State=Default", { Label: "هواده روشن شد" });
const bw = fr("Open action", "VERTICAL", 8); bw.counterAxisAlignItems = "MAX"; add(bw, ban, "FILL/"); add(bw, act, "FILL/");
cont.insertChild(cont.children.indexOf(dh), bw); bw.layoutSizingHorizontal = "FILL";
await addNote(A8c, { title: "اقدام بحرانیِ باز", target: ban, job: "اگر در هشدار «بعداً، ادامهٔ دور» زده شده باشد، «امروز» بالای کارت‌ها اقدامِ باز را نشان می‌دهد و «هواده روشن شد» همان‌جا ثبتش می‌کند.", rule: "با ثبت اقدام، بنر می‌رود و کارت دور «۱ بحرانی، هواده روشن شد» می‌گوید. اقدام یعنی کاری شده، نه این‌که اکسیژن درست شده؛ اندازهٔ بعدی این را نشان می‌دهد.", fail: "اگر ثبت روی گوشی نشود: همان خطای قاب ۲ت و بنر می‌ماند." });
await setNote("A3", 2, { Job: "با زدن «ذخیره و استخر بعدی» پرسیده می‌شود و تفاوت را با عدد می‌گوید. «درست است» به پرسش بعدی (اگر دما هم غیرعادی باشد) می‌رود؛ در آخرین پرسش برچسبش «درست است؛ ذخیره و بعدی» است. اگر عدد غیرعادی زیر آستانه هم باشد، همین پرسش می‌گوید «و زیر آستانهٔ ۴٫۰ است» و بعد از تأیید هشدار بحرانی می‌آید. «اصلاح» فیلد را با کیبورد باز می‌کند و تأییدِ عددِ عوض‌شده باطل می‌شود." });
const A3 = frame("A3"); const q = A3.findOne(t => t.type === "TEXT" && t.characters.startsWith("این عدد با دیروز")); if (q) await setT(q, "این عدد ۳٫۸ بیشتر از دیروز (۴٫۱) است. درست است؟");
const ok = A3.findOne(t => t.type === "TEXT" && t.characters === "درست است، ذخیره"); if (ok) await setT(ok, "درست است؛ ذخیره و بعدی");
// M4: A2a / A2e skip fixed under the top bar, active field first and fully visible
for (const [code, off] of [["A2a", 0], ["A2e", 1]]) {
  const f = frame(code); const vp = f.children.find(n => n.name.startsWith("Viewport")); const sc = vp.children.find(n => n.name === "Scroll content");
  const skip = sc.children.find(n => n.name === "اندازه‌گیری نشد"); const tm = sc.children.find(n => n.name === "Time");
  const ta = fr("Top action 200%", "HORIZONTAL", 0); ta.primaryAxisAlignItems = "MIN"; pad(ta, 0, 16, 0, 16); f.insertChild(f.children.indexOf(vp), ta); ta.layoutSizingHorizontal = "FILL"; ta.appendChild(skip); skip.layoutSizingHorizontal = "HUG";
  sc.appendChild(tm);
  vp.resize(vp.width, vp.height - ta.height); 
  const ox = sc.children.find(n => n.name.startsWith("Field اکسیژن")), te = sc.children.find(n => n.name.startsWith("Field دما"));
  sc.y = off ? 8 - te.y : 8; log.push(code + " vp" + Math.round(vp.height) + " ox" + Math.round(ox.height) + " te" + Math.round(te.y));
}
await addNote(frame("A2a"), { title: "اندازه‌گیری نشد ثابت می‌ماند", target: frame("A2a").findOne(n => n.name === "Top action 200%"), job: "در فونت ۲۰۰٪ «اندازه‌گیری نشد» زیر نوار بالا ثابت است و با فیلدها پیمایش نمی‌شود.", rule: "ترتیب پیمایش: اکسیژن، دما، ساعت اندازه‌گیری. فیلد فعال همیشه کامل دیده می‌شود: برچسب، واحد، کادر و خطا یا عدد قبلی، بالای دکمهٔ چسبان." });
// M5: E4 correction -> resubmit
await addNote(frame("E4"), { title: "اصلاح و ثبت دوباره", target: frame("E4").findOne(n => n.type === "TEXT" && n.characters === "اصلاح استخر ۶"), job: "«اصلاح استخر ۶» ردیف را باز می‌کند و دو راه می‌دهد، چون دورهٔ این استخر بسته است: «اندازه‌گیری نشد» با دلیل «دورهٔ پرورش بسته است» یا «حذف از این دور». بعد دکمهٔ اصلی «ثبت دوباره» می‌شود و فقط همین ردیف را می‌فرستد.", rule: "در حال ثبت: دکمه در حال انجام و ردیف قفل. موفق: بنر «۸ از ۸ رسید | ساعت …» و رنگ‌مایهٔ موفق. ثبت‌های رسیده دوباره فرستاده نمی‌شوند.", fail: "اگر باز پذیرفته نشود: همان ردیف «پذیرفته نشد» با دلیل تازه می‌ماند." });
// M6: E2 reading and action status in the modal
const E2 = frame("E2"); const crit = E2.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Critical"));
const cap = await tx("عدد ۲٫۸: وارد شد (پیش‌نویس همین مرورگر؛ با «ثبت و پایان دور» ثبت می‌شود). «هواده روشن شد» همان لحظه جدا فرستاده می‌شود: «فرستاده شد ۶:۱۵»؛ اگر نرسد: «نرسید، در پیش‌نویس ماند | ارسال دوباره».", "Body/Small", "wf/ink-2", { width: crit.width });
const cp = crit.parent; if (cp.layoutMode && cp.layoutMode !== "NONE") { cp.insertChild(cp.children.indexOf(crit) + 1, cap); cap.layoutSizingHorizontal = "FILL"; } else { cp.appendChild(cap); cap.x = crit.x; cap.y = crit.y + crit.height + 12; }
log.push("E2 cap parent " + cp.name + " " + cp.layoutMode);
// m14: iOS title shorter
for (const code of ["I2", "I2se"]) { const nav = frame(code).findOne(n => n.type === "INSTANCE" && n.name.startsWith("Nav")); nav.setProperties({ [keyOf(nav, "Title")]: "اکسیژن و دما" }); }
// m15: progress fill relative to its own track
let pf = 0; for (const p of FLOW.findAll(n => n.type === "INSTANCE" && n.name.startsWith("Progress"))) { const mc = await p.getMainComponentAsync(); if (!mc || !mc.parent || mc.parent.id !== "21:5041") continue; const k = Number(mc.name.split("=")[1]); const tr = p.findOne(n => n.name === "Track"), fl = tr && tr.findOne(n => n.name === "Fill"); if (!fl) continue; if (k === 1) fl.visible = false; else { fl.visible = true; fl.resize(Math.round(tr.width * (k - 1) / 8), fl.height); } pf++; }
// m16: iOS tab bar hugs its items
const tab = await figma.getNodeByIdAsync("20:4630"); for (const v of (tab.type === "COMPONENT_SET" ? tab.children : [tab])) { v.counterAxisSizingMode = "AUTO"; }
// m8: hour and minute labels
const A2c = frame("A2c"); const cols = A2c.findAll(n => n.name === "Column" && n.type === "FRAME");
for (const c of cols) { const hour = !!c.findOne(t => t.type === "TEXT" && t.characters === "۶"); const lb = await tx(hour ? "ساعت" : "دقیقه", "Caption/Label", "wf/ink-2", { align: "CENTER" }); c.insertChild(0, lb); }
// m11: E3 reason beside submission
const E3 = frame("E3"); const ft = E3.findOne(n => n.name === "Footer"); if (ft) { const r = await tx("با برگشتن اتصال فعال می‌شود؛ پیش‌نویس می‌ماند.", "Body/Small", "wf/ink-2"); ft.appendChild(r); log.push("E3 footer " + ft.layoutMode); }
return { log, pf };
