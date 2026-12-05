const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  const flows = process.argv.slice(2);
  for (const f of flows) {
    await p.goto('file:///home/claude/wf/out/index.html#' + f, { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const els = await p.$$('#f-' + f + ' .board.k-desk');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `shots/d_${f}_${i}.png` });
    console.log(f, els.length);
  }
  await b.close();
})();
