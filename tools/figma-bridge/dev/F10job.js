const setT = async (id, v) => { const t = await figma.getNodeByIdAsync(id); await loadT(t); t.characters = v; return t; };
let n = 0;
for (const id of ["25:10133", "25:10479", "25:10687"]) { const f = await figma.getNodeByIdAsync(id); for (const t of f.findAll(t => t.type === "TEXT" && t.characters === "ثبت شد")) { await loadT(t); t.characters = "وارد شد"; n++; } }
await setT("25:10188", "ردیف‌ها «وارد شد»اند: پیش‌نویس در همین مرورگر. با «ثبت و پایان دور» به سرور می‌روند و «ثبت شد» می‌شوند.");
await setT("22:5863", "وب و دسکتاپ (در پایلوت فقط آنلاین): «وارد شد» (پیش‌نویس، در مرورگر نگه داشته می‌شود) ← با «ثبت و پایان دور» «ثبت شد». اگر اتصال قطع شود، نوار «اتصال قطع شد» می‌آید و پیش‌نویس می‌ماند. (پیشنهادی، منتظر تأیید دنی)");
const col = code => FLOW.children.find(n => n.name.startsWith("Notes · " + code + " · "));
const frame = code => FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " · "));
const E1 = frame("E1");
await addNote(E1, { title: "«وارد شد» تا پیش از ثبت", target: E1.findOne(n => n.type === "TEXT" && n.characters === "وارد شد"), job: "در دسکتاپ، ردیفی که عددش وارد شده ولی هنوز ثبت نشده «وارد شد» است. «ثبت شد» فقط بعد از «ثبت و پایان دور» و پذیرش سرور می‌آید (قاب E4).", rule: "پیشنهادی، منتظر تأیید دنی. گوشی و تبلت همان «ثبت شد» را نگه می‌دارند، چون آنجا هر استخر همان لحظه روی دستگاه ذخیره می‌شود." });
// A2f: keep, labelled as proposed; visiting order note
const A2f = frame("A2f"); const R = A2f.x + A2f.width;
const lab = FLOW.children.find(n => n.type === "INSTANCE" && n.name === "Frame label" && Math.abs(n.x + n.width - R) < 4 && n.y < A2f.y && n.y > A2f.y - 200);
lab.setProperties({ [keyOf(lab, "State")]: "برگهٔ انتخاب استخر | پیشنهادی، منتظر تأیید دنی" }); lab.x = R - lab.width; lab.y = A2f.y - lab.height - 12;
const c0 = col("A2f").children[0]; const up = {}; up[keyOf(c0, "Data")] = "ترتیب فهرست همان ترتیب بازدید مزرعه است که یک بار در تنظیم مزرعه و استخرها تعیین می‌شود (آن صفحه مال مسیر بعدی است و اینجا کشیده نمی‌شود؛ پیش‌فرض: شمارهٔ استخر). «ذخیره و استخر بعدی» به نخستین استخرِ «مانده» بعد از استخر فعلی در همین ترتیب می‌رود و در آخر به مانده‌های قبلی برمی‌گردد. پیشنهادی، منتظر تأیید دنی."; c0.setProperties(up);
const tp = {}; tp[keyOf(c0, "Title")] = "رفتن به استخر دیگر (پیشنهادی، منتظر تأیید دنی)"; c0.setProperties(tp);
return { n };
