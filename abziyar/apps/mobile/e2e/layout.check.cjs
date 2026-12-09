// Layout check (Mahdi, 9 Dec 2026): on every sidebar page of every role, side-by-side cards share one height and no
// text wraps into a thin stack (3+ lines under 240 px). Needs the preview server: node e2e/morning-preview.cjs <web> 8475.
// Usage: node e2e/layout.check.cjs [widths, default 1024,1440] [roles by phone ending, default 1,2,3,5,7]
const { chromium } = require('playwright');
const audit = () => {
  const out = [];
  const isCard = (el) => { const s = getComputedStyle(el); const bg = s.backgroundColor;
    return bg && bg !== 'rgba(0, 0, 0, 0)' && parseFloat(s.borderTopLeftRadius) >= 12 && el.getBoundingClientRect().height > 60; };
  for (const el of document.querySelectorAll('div')) {
    const s = getComputedStyle(el);
    if (s.display === 'flex' && s.flexDirection.startsWith('row')) {
      const cards = [...el.children].filter((k) => k.getBoundingClientRect().width > 0 && isCard(k));
      if (cards.length >= 2) {
        const rects = cards.map((k) => k.getBoundingClientRect());
        const same = rects.filter((r) => Math.abs(r.top - rects[0].top) < 3).map((r) => Math.round(r.height));
        if (same.length >= 2 && Math.max(...same) - Math.min(...same) > 2) out.push('UNEVEN ' + same.join('/') + ' ' + cards[0].innerText.slice(0, 25).replace(/\n/g, ' '));
      }
    }
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent).join('').trim();
    if (!own || own.length < 14) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight * 3) continue;
    const lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.5;
    const lines = Math.round(r.height / lh);
    const words = own.split(/\s+/).length;
    if (lines >= 3 && r.width < 240) out.push('SQUEEZE ' + lines + 'l ' + Math.round(r.width) + 'px ' + own.slice(0, 40));
  }
  return out;
};
(async () => {
  const widths = (process.argv[2] || '1024,1440').split(',').map(Number);
  const roles = (process.argv[3] || '1,2,3,5,7').split(',');
  const b = await chromium.launch();
  let found = 0;
  for (const width of widths) for (const n of roles) {
    const page = await b.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(6000);
    await page.goto('http://localhost:8475/');
    await page.getByLabel('شماره موبایل', { exact: true }).fill('0912000000' + n);
    await page.getByRole('button', { name: 'دریافت کد', exact: true }).click();
    await page.locator('input[autocomplete="one-time-code"]').fill('24680');
    await page.waitForTimeout(1500);
    const farm = page.getByText('مزرعه نمونه', { exact: true });
    if (n === '1' && await farm.count()) { await farm.first().click(); await page.waitForTimeout(1000); }
    const items = await page.evaluate((w) => [...document.querySelectorAll('[role=button],[role=link],[role=tab]')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.left > w - 270 && r.width > 0 && r.top < 820; })
      .map((e) => e.innerText.trim()).filter((t) => t && t.length < 40), width);
    const seen = new Set();
    for (const t of ['__start', ...items, '__account']) {
      if (seen.has(t)) continue; seen.add(t);
      if (t === '__account') { await page.mouse.click(width - 95, 847); await page.waitForTimeout(800); }
      else if (t !== '__start') {
        try { await page.getByText(t, { exact: true }).first().click({ timeout: 2000 }); } catch { continue; }
        await page.waitForTimeout(900);
      }
      for (const x of [...new Set(await page.evaluate(audit))]) { found++; console.log(width, n, '|', t, '|', x); }
    }
    await page.close();
  }
  await b.close();
  if (found) { console.error(found + ' layout problems'); process.exit(1); }
  console.log('layout ok');
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
