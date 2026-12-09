// Text-fit check (Mahdi, 9 Dec 2026): walks every page, sheet and form a role can reach (up to DEPTH clicks, default 3)
// and reports text that is squeezed or cut: a word broken mid-word (MIDWORD), text clipped or ending in «…» (CLIPX,
// CLIPY, CLAMP, CUT), a short label stacked one word a line (STACK) and text off the screen (OFFSCREEN).
// Needs the preview server: node e2e/morning-preview.cjs <web> 8475. The server holds one signed-in role, so run roles
// one after another or give each its own server and PORT.
// Usage: [PORT=8475] [DEPTH=3] [SHOTS=dir] [SCHEME=dark] node e2e/text-fit.check.cjs <width> <role by phone ending>
const { chromium } = require('playwright');
// broad text audit: mid-word breaks, clipped/overflowing text, thin stacks
const audit = () => {
  const out = [];
  const vis = (r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight * 4;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const els = new Set();
  let n;
  while ((n = walker.nextNode())) {
    const t = n.textContent; if (!t.trim()) continue;
    const el = n.parentElement; if (!el || el.closest('[aria-hidden=true]')) continue;
    const r = el.getBoundingClientRect(); if (!vis(r)) continue;
    const s = getComputedStyle(el); if (s.visibility === 'hidden' || +s.opacity === 0) continue;
    els.add(el);
    // mid-word break
    const re = /[^\s‌]+/g; let m;
    while ((m = re.exec(t))) {
      if (m[0].length < 2) continue;
      const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
      const tops = new Set([...rg.getClientRects()].filter(q=>q.width>0).map((q) => Math.round(q.top / 4)));
      if (tops.size > 1) { out.push('MIDWORD ' + Math.round(r.width) + 'px «' + m[0] + '» in «' + t.trim().slice(0, 30) + '»'); break; }
    }
  }
  for (const el of els) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    const txt = el.innerText.trim().replace(/\n/g, ' ').slice(0, 40);
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) out.push('CLIPX ' + Math.round(r.width) + '/' + el.scrollWidth + ' «' + txt + '»');
    else if (el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0 && s.overflow !== 'visible') out.push('CLIPY «' + txt + '»');
    if (s.webkitLineClamp && s.webkitLineClamp !== 'none' && el.scrollHeight > el.clientHeight + 2) out.push('CLAMP «' + txt + '»');
    // clipped by an ancestor with overflow hidden
    let a = el.parentElement;
    for (let i = 0; a && i < 6; i++, a = a.parentElement) {
      const as = getComputedStyle(a);
      if (as.overflowX === 'hidden' || as.overflow === 'hidden') {
        const ar = a.getBoundingClientRect();
        if (r.left < ar.left - 2 || r.right > ar.right + 2) { out.push('CUT ' + Math.round(r.width) + 'in' + Math.round(ar.width) + ' «' + txt + '»'); }
        break;
      }
    }
    const lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.4;
    const lines = Math.round(r.height / lh), words = txt.split(/\s+/).length;
    if (lines >= 3 && r.width < 160 && words >= 2 && lines >= words * 0.6) out.push('STACK ' + lines + 'l ' + Math.round(r.width) + 'px «' + txt + '»');
    if (r.right > innerWidth + 1 || r.left < -1) out.push('OFFSCREEN «' + txt + '»');
  }
  return out;
};
const [width, n] = [+(process.argv[2] || 360), process.argv[3] || '1'];
const scheme = process.env.SCHEME || 'light', SHOTS = process.env.SHOTS;
const SKIP = /خروج|حذف|ذخیره|ارسال|تأیید|بستن روز|پایان|لغو|رد کن|بپذیر|نپذیر|تماس|شماره|حالت نمایش|^روز$|^شب$|خودکار/;
const sig = () => document.body.innerText.replace(/\s+/g, ' ').slice(0, 4000);
(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width, height: width < 600 ? 800 : 900 }, colorScheme: scheme });
  page.setDefaultTimeout(5000);
  const click = async (t) => { for (const l of [page.getByRole('tab', { name: t, exact: true }), page.getByRole('link', { name: t, exact: true }), page.getByRole('button', { name: t, exact: true }), page.getByText(t, { exact: true })]) {
      if (await l.count()) { await l.first().click({ timeout: 1500 }); await page.waitForTimeout(800); return; } } throw new Error('miss ' + t); };
  const home = async () => { await page.goto('http://localhost:'+(process.env.PORT||8475)+'/'); await page.waitForTimeout(1300);
    const f = page.getByText('مزرعه نمونه', { exact: true }); if (await f.count()) { await f.first().click(); await page.waitForTimeout(1000); } };
  await page.goto('http://localhost:'+(process.env.PORT||8475)+'/');
  await page.getByLabel('شماره موبایل', { exact: true }).fill('0912000000' + n);
  await page.getByRole('button', { name: 'دریافت کد', exact: true }).click();
  await page.locator('input[autocomplete="one-time-code"]').fill('24680');
  await page.waitForTimeout(1500);
  await home();
  const labels = () => page.evaluate(() => [...document.querySelectorAll('[role=button],[role=link],[role=tab]')]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight * 3; })
    .map((e) => (e.getAttribute('aria-label') || e.innerText).trim().split('\n')[0]).filter((t) => t && t.length < 50));
  const navs = await page.evaluate((w) => [...document.querySelectorAll('[role=button],[role=link],[role=tab]')]
      .filter((e) => { const r = e.getBoundingClientRect(); if (!r.width) return false; return w < 600 ? r.top > innerHeight - 110 : (r.left > w - 300 || r.right < 120); })
      .map((e) => (e.getAttribute('aria-label') || e.innerText).trim().split('\n')[0]).filter((t) => t && t.length < 50), width);
  const seen = new Set(); let shotN = 0, found = 0; const MAX = +(process.env.MAX || 150), DEPTH = +(process.env.DEPTH || 3);
  const report = async (where) => { const xs = [...new Set(await page.evaluate(audit))];
    for (const x of xs) { found++; console.log(width, n, '|', where, '|', x); }
    if (SHOTS && xs.length) await page.screenshot({ path: `${SHOTS}/${width}-${n}-${shotN++}.png`, fullPage: true }); };
  const replay = async (path) => { await home(); for (const p of path) await click(p); };
  const queue = [[]].concat([...new Set(navs)].filter((t) => !SKIP.test(t)).map((t) => [t]));
  while (queue.length && seen.size < MAX) {
    const path = queue.shift();
    try { await replay(path); } catch { continue; }
    const dlg0 = await page.locator('[role=dialog],[aria-modal=true]').count();
    const base = await page.evaluate(sig) + dlg0; if (seen.has(base)) continue; seen.add(base);
    if (process.env.V) console.log(width, n, 'STATE', path.join(' > ')); await report(path.join(' > ') || 'home');
    if (path.length >= DEPTH) continue;
    const pat = {}; const ls = [...new Set(await labels())].filter((t) => { const k = t.replace(/[۰-۹0-9]+/g, '#'); pat[k] = (pat[k] || 0) + 1; return pat[k] <= 2; }).slice(0, 30);
    for (const L of ls) {
      if (SKIP.test(L) || navs.includes(L) || path.includes(L)) continue;
      try { const now = async () => await page.evaluate(sig) + await page.locator('[role=dialog],[aria-modal=true]').count();
        if (await now() !== base) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); if (await now() !== base) await replay(path); }
        await click(L); } catch { continue; }
      const s = await page.evaluate(sig) + await page.locator('[role=dialog],[aria-modal=true]').count();
      if (s !== base && !seen.has(s)) queue.push([...path, L]);
    }
  }
  console.log(width, n, 'STATES', seen.size); process.exitCode = found ? 1 : 0;
  await b.close();
})().catch((e) => { console.error(width, n, 'FAIL', e.message.slice(0, 100)); process.exit(1); });
