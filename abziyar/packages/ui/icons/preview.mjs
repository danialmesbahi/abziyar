// Writes icons/preview.html: the Abziyar icon set and the pond status options, day and night, in token colours only.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const list = readFileSync(join(here, 'list.tsv'), 'utf8').trim().split('\n').map((l) => l.split('\t'));
const inner = (n) => readFileSync(join(here, 'svg', `${n}.svg`), 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const sym = list.map(([n]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${inner(n)}</symbol>`).join('');
const use = (n, s = 24) => `<svg width="${s}" height="${s}"><use href="#i-${n}"/></svg>`;
const st = (f) => readFileSync(join(here, 'status', f), 'utf8').replace(/<\?xml[^>]*>/, '').replace('<svg', '<svg width="28" height="28"');
const names = existsSync(join(here, 'status', 'names.json')) ? JSON.parse(readFileSync(join(here, 'status', 'names.json'), 'utf8')) : [];
const acct = [['user', 'نام و نام خانوادگی', 'مهدی سعادت'], ['phone', 'شماره موبایل', '۰۹۱۲ ۳۴۵ ۶۷۸۹'], ['plant', 'مالک', 'مزرعهٔ بندر'], ['laptop', 'دستگاه', 'مک‌بوک'], ['device-mobile', 'دستگاه', 'Galaxy A14']];
const acctCard = (cls) => `<div class="card ${cls}">${acct.map(([n, l, v]) => `<div class="row"><div class="tile">${use(n, 22)}</div><div><small>${l}</small><b>${v}</b></div></div>`).join('')}</div>`;
const html = `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>آیکن‌های آبزیار</title>
<meta name="claude:search" content="Specimen sheet of a custom filled icon set for a Persian aquaculture app, shown on solid brand tiles and as coloured glyphs, in day and night, plus options for a pond-list done and pending status mark. Like an icon library page.">
<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
<style>
/* VOICE calm specimen sheet. IDEA an iOS Settings page and an SF Symbols catalogue. PICTURE the glyphs on solid tiles.
   COLOUR Abziyar tokens only: bg, surface, text, text-2, border, primary, on-primary, accent-text. TYPE Vazirmatn.
   LAYOUT title, account page in day and night, status options, full grid. */
:root{color-scheme:light dark;--bg:light-dark(#F5F7FA,#0B1220);--card:light-dark(#FFFFFF,#121A27);--ink:light-dark(#0B1220,#E8EDF4);--t2:light-dark(#525D6C,#A3AEBD);--line:light-dark(#E2E7ED,#263142);--ac:light-dark(#027493,#3FCBEB);--pri:#027493;--on:#FFFFFF}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Vazirmatn,system-ui,sans-serif}
.band{padding:clamp(24px,4vw,56px) max(5vw,16px);max-width:1240px;margin:auto}h1{font-size:clamp(30px,5vw,44px);line-height:1.1;margin:0 0 8px;font-weight:800}
h2{font-size:22px;margin:36px 0 6px}p{color:var(--t2);margin:0 0 14px;max-width:72ch}
.card{background:var(--card);border-radius:22px;padding:6px 20px;color:var(--ink)}
.night{--card:#121A27;--ink:#E8EDF4;--t2:#A3AEBD;--line:#263142;--ac:#3FCBEB}.day{--card:#FFFFFF;--ink:#0B1220;--t2:#525D6C;--line:#E2E7ED;--ac:#027493}
.row{display:flex;align-items:center;gap:14px;padding:13px 0;border-top:.5px solid var(--line)}.row:first-child{border:0}
.tile{width:40px;height:40px;border-radius:11px;background:var(--pri);color:var(--on);display:grid;place-items:center;flex:none}
.row small{display:block;color:var(--t2);font-size:13px}.row b{font-size:18px;font-weight:600}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:10px}
.cell{background:var(--card);border-radius:16px;padding:12px;display:grid;gap:8px;justify-items:start}
.cell .w{display:flex;gap:12px;align-items:center;color:var(--ac)}.cell code{font-size:12px;color:var(--t2);direction:ltr}
.cell .tile{width:36px;height:36px;border-radius:10px}
</style></head><body><svg width="0" height="0" style="position:absolute">${sym}</svg>
<div class="band"><h1>آیکن‌های اختصاصی آبزیار، نسخهٔ ۲</h1>
<p>به سبک آیکن‌های پر اپل (SF Symbols) و اپ‌هایی مثل Revolut و Airbnb: هر آیکن یک شکل توپر و پررنگ با جزئیات بریده‌شده، که زیر آفتاب و برای همهٔ سن‌ها خواناست. همهٔ رنگ‌ها فقط از سیستم رنگ آبزیار است: کاشی primary با آیکن سفید (on-primary)، و آیکن تنها به رنگ accent-text.</p>
<h2>صفحهٔ «حساب من»</h2><p>کاشی توپر رنگ برند با آیکن سفید، مثل ردیف‌های تنظیمات آیفون.</p>
<div class="two">${acctCard('day')}${acctCard('night')}</div>
<h2>نشان «انجام شد / مانده» در فهرست استخرها: سه گزینه</h2>
<p>«مانده» باید کارشناس را صدا بزند که برود ثبتش کند، و «انجام شد» حس کار تمام‌شده بدهد. هر کدام را دوست دارید بگویید.</p>
<div class="two">${[1, 2, 3].map((i) => `<div class="card day"><div class="row" style="border:0"><div><b>${names[i - 1]?.[0] ?? 'گزینهٔ ' + i}</b><small>${names[i - 1]?.[1] ?? ''}</small></div></div>${['done', 'done', 'pending', 'pending'].map((k, j) => `<div class="row"><div style="width:28px;flex:none">${st(`opt${i}-${k}.svg`)}</div><div><b>استخر ${'۱۲۳۴'[j]}</b><small>${k === 'done' ? 'ثبت شد' : 'هنوز ثبت نشده'}</small></div></div>`).join('')}</div>`).join('')}</div>
<h2>همهٔ ${list.length} آیکن</h2><p>هر خانه: آیکن روی کاشی برند، و آیکن تنها به رنگ accent-text.</p>
<div class="grid">${list.map(([n]) => `<div class="cell"><div class="w"><div class="tile">${use(n, 22)}</div>${use(n, 24)}</div><code>${n}</code></div>`).join('')}</div></div>
</body></html>`;
writeFileSync(join(here, 'preview.html'), html);
console.log('icons/preview.html');
