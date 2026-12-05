const log = [];
const frame = code => FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " · "));
const col = code => FLOW.children.find(n => n.name.startsWith("Notes · " + code + " · "));
async function setNote(code, idx, p) { const c = col(code); const card = idx < 0 ? c.children[c.children.length + idx] : c.children[idx]; const up = {};
  for (const [k, v] of Object.entries(p)) { up[keyOf(card, k)] = v; const sk = { Data: "Show data", Rule: "Show rule", Fail: "Show fail" }[k]; if (sk) up[keyOf(card, sk)] = !!v; const ln = card.findOne(n => n.name === "Line " + k); if (ln) ln.visible = !!v; } card.setProperties(up); }
const setT = async (t, v) => { await loadT(t); t.characters = v; return t; };
// M6: E2 modal shows reading status and a real failed-delivery state with retry
const E2 = frame("E2"); const box = E2.findOne(n => n.name === "Modal status"); const cap = box.findOne(n => n.type === "TEXT");
await setT(cap, "عدد ۲٫۸: وارد شد، پیش‌نویس همین مرورگر. با «ثبت و پایان دور» ثبت می‌شود.");
const sf = await strip("Failed", "هواده روشن شد ۶:۱۵: نرسید، در پیش‌نویس ماند"); box.itemSpacing = 8; add(box, sf, "FILL/");
const sa = sf.findOne(t => t.type === "TEXT" && t.characters !== "هواده روشن شد ۶:۱۵: نرسید، در پیش‌نویس ماند"); log.push("strip action " + (sa && sa.characters));
box.y = E2.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Critical")).y + E2.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Critical")).height;
await addNote(E2, { title: "وضعیت عدد و اقدام", target: sf, job: "در خود هشدار: عدد «وارد شد» (پیش‌نویس) است. «هواده روشن شد» جدا و همان لحظه فرستاده می‌شود: «در حال ارسال…» ← «هواده روشن شد ۶:۱۵: رسید» و هشدار بسته می‌شود.", rule: "این قاب حالت «نرسید» را نشان می‌دهد: هشدار باز می‌ماند و «ارسال دوباره» همان اقدام را با همان ساعت دوباره می‌فرستد. اگر باز نرسد، اقدام در پیش‌نویس می‌ماند و با «ثبت و پایان دور» فرستاده می‌شود.", fail: "ارسال دوباره اقدام را دو بار ثبت نمی‌کند (شناسهٔ یکتای اقدام)." });
// R1: A8/I8 card line fits beside the icon
for (const code of ["A8", "I8"]) { const t = frame(code).findOne(t => t.type === "TEXT" && t.characters.startsWith("۷ از ۸ ثبت شد")); if (t) await setT(t, "۷ از ۸ | ۱ بحرانی، اقدام شد"); }
await setNote("A8", 1, { Job: "«۷ از ۸ | ۱ بحرانی، اقدام شد»؛ لمس، خلاصهٔ دور را باز می‌کند. اگر اقدام ثبت نشده باشد: «۱ بحرانی، اقدام باز» و بنر بالای امروز (قاب ۸پ)." });
// R3: A8c queue before the action is recorded
const A8c = frame("A8c"); const q = A8c.findOne(t => t.type === "TEXT" && t.characters.includes("۱۴ ثبت روی گوشی")); if (q) await setT(q, q.characters.replace("۱۴ ثبت", "۱۳ ثبت"));
const nc = col("A8c"); for (const card of nc.children) for (const [k, v] of Object.entries(card.componentProperties)) if (v.type === "TEXT" && v.value.includes("۱۴")) { card.setProperties({ [k]: v.value.replace("۱۴", "۱۳").replace("یک اقدام هواده", "اقدام هواده هنوز ثبت نشده") + " با ثبت «هواده روشن شد» ۱۴ می‌شود." }); log.push("A8c note " + k.split("#")[0]); }
// R2: E4 result after correction is derived from accepted records
await setNote("E4", -1, { Rule: "در حال ثبت: دکمه در حال انجام و ردیف قفل. موفق: بنر از ثبت‌های پذیرفته‌شده ساخته می‌شود؛ با «اندازه‌گیری نشد» «۷ ثبت رسید، ۱ اندازه‌گیری نشد»، با «حذف از این دور» «۷ ثبت رسید، استخر ۶ از این دور حذف شد». «۸ ثبت رسید» فقط وقتی هشت ثبت پذیرفته شده باشد. ثبت‌های رسیده دوباره فرستاده نمی‌شوند." });
// m3: A3 question, both layers
const A3 = frame("A3"); for (const t of A3.findAll(t => t.type === "TEXT" && t.characters.startsWith("این عدد با دیروز"))) await setT(t, "این عدد ۳٫۸ بیشتر از دیروز (۴٫۱) است. درست است؟");
const qi = A3.findOne(n => n.type === "INSTANCE" && n.findOne(t => t.type === "TEXT" && t.characters.startsWith("این عدد"))); if (qi) { const k = keyOf(qi, "Question"); if (k) qi.setProperties({ [k]: "این عدد ۳٫۸ بیشتر از دیروز (۴٫۱) است. درست است؟" }); }
// m1: iOS previous-field arrow disabled on the first field
for (const code of ["I2", "I2se"]) { const p = frame(code).findOne(n => n.name === "Prev field"); if (p) p.opacity = 0.35; }
// m15: MP1 progress fill relative to its wider track
const pr = frame("MP1").findOne(n => n.type === "INSTANCE" && n.name.startsWith("Progress")); const tr = pr.findOne(n => n.name === "Track"), fl = tr.findOne(n => n.name === "Fill"); fl.resize(Math.round(tr.width * 2 / 8), fl.height);
return log;
