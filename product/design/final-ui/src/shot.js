// node shot.js <outdir> [scale] [names...]  -> screenshots of each standalone frame + overflow lint
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'out');
const dst = process.argv[2] || path.join(__dirname, '..', 'shots'); const scale = +(process.argv[3] || 1);
const only = process.argv.slice(4);
fs.mkdirSync(dst, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const files = fs.readdirSync(OUT).filter(f => /_(day|night)\.html$/.test(f)).filter(f => !only.length || only.some(o => f.startsWith(o)));
  for (const f of files) {
    const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: scale });
    const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('file://' + path.join(OUT, f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    const r = await p.evaluate(() => {
      const o = [];
      const root = document.querySelector('.fx-phone, .fx-desk');
      const rb = root.getBoundingClientRect();
      document.querySelectorAll('.fx-phone *, .fx-desk *').forEach(e => {
        const cs = getComputedStyle(e); if (cs.display === 'none' || e.closest('svg')) return;
        if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'auto' && cs.overflow !== 'hidden' && e.clientWidth > 0 && !['SPAN','B','SMALL','I'].includes(e.tagName) )
          o.push('overflowX ' + e.tagName + '.' + e.className.toString().slice(0, 40) + ' «' + e.textContent.trim().slice(0, 30) + '»');
        const r = e.getBoundingClientRect();
        if (r.width && (r.left < rb.left - 1 || r.right > rb.right + 1) && !e.closest('.az-chart')) o.push('outside ' + e.tagName + '.' + e.className.toString().slice(0, 30) + ' «' + e.textContent.trim().slice(0, 20) + '»');
      });
      return { font: document.fonts.check('16px Vazirmatn'), w: rb.width, h: rb.height, issues: [...new Set(o)].slice(0, 12) };
    });
    console.log(f, JSON.stringify(r), errs.slice(0, 3).join(' | '));
    const el = await p.$('.fx-phone, .fx-desk');
    await el.screenshot({ path: path.join(dst, f.replace('.html', '.png')) });
    await p.close();
  }
  await b.close();
})();
