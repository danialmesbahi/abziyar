// node render_ix.js prev|pdf [slide ids or numbers]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const mode = process.argv[2]; const which = process.argv.slice(3); const H = __dirname;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: mode === 'prev' ? 0.75 : 1 });
  await p.goto('file://' + path.join(H, 'ix.html'), { waitUntil: 'load' });
  await p.waitForFunction(() => document.body.dataset.fit === '1', null, { timeout: 120000 }); await p.waitForTimeout(300);
  const chk = await p.evaluate(() => [...document.querySelectorAll('section.slide')].map((s, i) => {
    const r = s.getBoundingClientRect(); const bad = [];
    s.querySelectorAll('.pad *, .bbody *, .btop *, .dv *').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.bottom > r.bottom - 64 + 1 || q.left < r.left - 1 || q.right > r.right + 1)) bad.push((e.className || e.tagName) + ':' + Math.round(q.bottom - r.bottom + 64)); });
    const n = s.querySelector('.bnotes'); if (n && n.style.display !== 'none' && (n.scrollHeight > n.parentElement.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1)) bad.push('notes-overflow');
    s.querySelectorAll('.bt-t h2').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('title-ellipsis'); });
    const fs = n ? parseFloat(n.style.fontSize || 0) : 0;
    return bad.length ? (i + 1) + ' ' + s.dataset.id + ' ' + bad.slice(0, 3).join(',') : (n && fs && fs < 16 ? (i + 1) + ' ' + s.dataset.id + ' small-font ' + fs : null);
  }).filter(Boolean));
  console.log('check', chk.length, JSON.stringify(chk.slice(0, 40)));
  if (mode === 'pdf') {
    fs.mkdirSync(path.join(H, 'out'), { recursive: true });
    await p.pdf({ path: path.join(H, 'out', 'ix.pdf'), width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  } else if (mode === 'prev') {
    const dir = path.join(H, 'prev_ix'); fs.mkdirSync(dir, { recursive: true });
    const els = await p.$$('section.slide');
    for (let i = 0; i < els.length; i++) {
      const id = await els[i].getAttribute('data-id');
      if (which.length && !which.includes(id) && !which.includes(String(i + 1))) continue;
      await els[i].screenshot({ path: path.join(dir, String(i + 1).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 82 });
    }
  }
  await b.close();
})();
