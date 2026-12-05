// usage: node shot.js <html> <hash> <outprefix> [width] [scale]
const { chromium } = require('playwright');
(async () => {
  const [file, hash, out, width, scale] = process.argv.slice(2);
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
  const browser = await chromium.launch({ proxy });
  const ctx = await browser.newContext({ viewport: { width: +width || 1200, height: 900 }, deviceScaleFactor: +scale || 1, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto('file://' + file + '#' + hash, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await page.waitForTimeout(200);
  const issues = await page.evaluate(() => {
    const out = [];
    const sec = document.querySelector('.flow:not([hidden])');
    sec.querySelectorAll('.fit').forEach((f, i) => {
      const id = f.querySelector('.board-head .id').textContent;
      const dev = f.querySelector('.dev');
      const dr = dev.getBoundingClientRect();
      // overflow of scroll containers
      dev.querySelectorAll('.p-content,.sh-body,.p-sheet,.d-main,.fullcrit,.d-modal .mbody').forEach(c => {
        if (!c.classList.contains('scroll') && c.scrollHeight > c.clientHeight + 1) out.push(`${id}: overflow ${c.className} by ${c.scrollHeight - c.clientHeight}px`);
      });
      dev.querySelectorAll('.p-sheet').forEach(sh => { if (sh.getBoundingClientRect().top < dr.top + 54 * (dr.width / 393) ) out.push(`${id}: sheet covers status bar`); });
      // nowrap truncation
      dev.querySelectorAll('*').forEach(el => {
        const cs = getComputedStyle(el);
        if (el.children.length === 0 && el.textContent.trim() && el.scrollWidth > el.clientWidth + 1 && cs.overflow !== 'visible') out.push(`${id}: clipped text "${el.textContent.trim().slice(0, 30)}"`);
        const r = el.getBoundingClientRect();
        if (r.width && r.height && el.closest('.p-overlay,.d-overlay') === null) {
          if (r.left < dr.left - 1 || r.right > dr.right + 1) out.push(`${id}: outside device x "${(el.textContent || el.className).trim().slice(0, 30)}"`);
        }
      });
      // text wider than its parent (horizontal spill)
      dev.querySelectorAll('span,div').forEach(el => {
        const p = el.parentElement; if (!p) return;
        const r = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
        if (r.width && (r.left < pr.left - 1 || r.right > pr.right + 1) && !el.closest('svg') && getComputedStyle(el).position !== 'absolute' && !p.classList.contains('dwrap'))
          out.push(`${id}: spills parent "${el.textContent.trim().slice(0, 30)}"`);
      });
      { const bs=[...f.querySelectorAll('.gutter .badge')].map(b=>b.textContent); const nums=bs.map(t=>+t.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))); for(let k=1;k<nums.length;k++){ if(nums[k]<nums[k-1]) { out.push(`${id}: badge order ${nums.join(',')}`); break; } } }
      { const db=[...f.querySelectorAll('.board-body > .badge')].map(b=>({n:+b.textContent.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)),t:parseFloat(b.style.top),r:parseFloat(b.style.right)})).sort((a,b)=>a.n-b.n);
        for(let k=1;k<db.length;k++){ const a=db[k-1],c=db[k]; if(c.t<a.t-8||(Math.abs(c.t-a.t)<=8&&c.r<a.r)) { out.push(`${id}: desk badge order ${a.n}->${c.n}`); } }
        for(let i=0;i<db.length;i++) for(let j=i+1;j<db.length;j++) if(Math.abs(db[i].t-db[j].t)<24&&Math.abs(db[i].r-db[j].r)<24) out.push(`${id}: desk badges overlap ${db[i].n},${db[j].n}`); }
      f.querySelectorAll('.gutter .badge').forEach(b => { if (+b.dataset.off > 24) out.push(`${id}: badge ${b.textContent} displaced ${b.dataset.off}px`); });
      // notes count vs badges
      const nn = f.querySelectorAll('.note').length;
      const used = new Set([...dev.querySelectorAll('[data-note]')].map(e => e.getAttribute('data-note')));
      if (used.size !== nn) out.push(`${id}: notes ${nn} vs markers ${used.size} (${[...used].join(',')})`);
      [...used].forEach(u => { if (+u > nn || +u < 1) out.push(`${id}: marker ${u} has no note`); });
    });
    return out;
  });
  const n = await page.evaluate(() => document.querySelectorAll('.flow:not([hidden]) .fit').length);
  await page.screenshot({ path: out + '.png', fullPage: true });
  console.log(`boards: ${n}`);
  console.log(issues.length ? issues.join('\n') : 'lint: clean');
  await browser.close();
})();
