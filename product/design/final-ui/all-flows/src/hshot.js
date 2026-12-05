// node hshot.js <flows comma|all> <day|night> <outdir> [boards: 1,2] [scale]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FONT = path.join(__dirname, '..', 'ds', 'project', 'fonts', 'Vazirmatn-Variable.woff2');
const [flowsArg, theme, out, boardsArg, scaleArg] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: +(scaleArg || 1) });
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto('file://' + path.join(__dirname, 'out', 'final-ui-all.full.html'));
  await p.addStyleTag({ content: `@font-face{font-family:"Vazirmatn";src:url("file://${FONT}") format("woff2");font-weight:100 900}` });
  await p.evaluate(t => document.querySelector(`[data-t="${t}"]`).click(), theme);
  await p.addStyleTag({ content: '.topbar{display:none!important}' });
  let flows = flowsArg === 'all' ? await p.evaluate(() => [...document.querySelectorAll('.flow')].map(s => s.id.slice(2)).filter(x => x !== 'home')) : flowsArg.split(',');
  fs.mkdirSync(out, { recursive: true });
  const issues = [];
  for (const f of flows) {
    await p.evaluate(f => { location.hash = f; }, f);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(150);
    const res = await p.evaluate(() => {
      const sec = document.querySelector('.flow:not([hidden])');
      const out = [];
      sec.querySelectorAll('.dev').forEach((dev, di) => {
        const dr = dev.getBoundingClientRect();
        const board = dev.closest('.board').querySelector('.board-head .id').textContent;
        dev.querySelectorAll('*').forEach(el => {
          if (el.closest('.p-overlay,.d-overlay') && !dev.contains(el)) return;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') return;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) return;
          const txt = (el.childNodes.length && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
          if (txt && (el.scrollWidth > el.clientWidth + 2) && cs.overflow !== 'visible')
            out.push(`${board} clip-x: ${el.className} «${el.textContent.trim().slice(0, 40)}»`);
          if (txt && (r.right > dr.right + 1 || r.left < dr.left - 1))
            out.push(`${board} outside: ${el.className} «${el.textContent.trim().slice(0, 40)}»`);
        });
        // content pushed below the bottom of the device (hidden by overflow)
        dev.querySelectorAll('.p-content > *, .sh-body > *, .d-main > *').forEach(el => {
          const r = el.getBoundingClientRect(), pr = el.parentElement.getBoundingClientRect();
          if (r.height && r.top < pr.bottom && r.bottom > pr.bottom + 2) out.push(`${board} cut-y: ${el.className} «${el.textContent.trim().slice(0, 40)}»`);
          else if (r.height && r.top >= pr.bottom) out.push(`${board} hidden-y: ${el.className} «${el.textContent.trim().slice(0, 40)}»`);
        });
      });
      return out;
    });
    res.forEach(x => issues.push(`${f} ${x}`));
    const fits = await p.$$('.flow:not([hidden]) .board');
    const want = boardsArg && boardsArg !== '-' ? boardsArg.split(',').map(Number) : null;
    for (let i = 0; i < fits.length; i++) {
      if (want && !want.includes(i + 1)) continue;
      await fits[i].screenshot({ path: path.join(out, `${f}_${i + 1}_${theme}.png`) });
    }
  }
  console.log(issues.length ? issues.join('\n') : 'no issues');
  await b.close();
})();
