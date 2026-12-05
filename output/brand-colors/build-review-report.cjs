const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');

const root = __dirname;
const palette = JSON.parse(fs.readFileSync(path.join(root, 'palette.json'), 'utf8'));
const font = fs.readFileSync(path.join(root, '../catalog/fonts/vazirmatn/Vazirmatn[wght].ttf')).toString('base64');
const names = [
  {fa:'آبزیدار',latin:'Abzidar',parts:'آبزی + دار',meaning:'کسی که آبزی را پرورش می‌دهد و مسئول ادارهٔ آن است.',feeling:'مسئولیت، تسلط و مدیریت مزرعه',idea:'مزرعه‌داری با دید روشن و تصمیم آگاهانه'},
  {fa:'آبزیبان',latin:'Abziban',parts:'آبزی + بان',meaning:'نگهبان و مراقب آبزی؛ نامی با تأکید بر توجه پیوسته.',feeling:'مراقبت، همراهی و اطمینان خاطر',idea:'مراقبت آگاهانه از مزرعه، هر روز'},
  {fa:'میگوبان',latin:'Meigoban',parts:'میگو + بان',meaning:'مراقب میگو؛ ارتباط مستقیم و روشن با تخصص محصول.',feeling:'تخصص، نزدیکی به مزرعه و حمایت',idea:'همراه تخصصی پرورش‌دهندهٔ میگو'},
  {fa:'میگوستان',latin:'Meigostan',parts:'میگو + ستان',meaning:'سرزمین میگو؛ تصویری از یک مجموعهٔ جامع در این حوزه.',feeling:'جامعیت، تعلق و یک دنیای مشترک',idea:'یک‌جا برای مدیریت دنیای مزرعهٔ میگو'}
];
const descriptions = {
  'water-field':{title:'آب و مزرعه',subtitle:'سبزآبی عمیق + مسی مات',feel:'کاربلد، همراه و متصل به کار مزرعه',note:'پیشنهاد اصلی: تعادل میان هویت مرتبط با آب، جدیت مدیریتی و گرمای انسانی.'},
  'control-data':{title:'کنترل و داده',subtitle:'سرمه‌ای + آبیِ سبزفام',feel:'دقیق، فنی و سازمانی',note:'جهتی فنی‌تر برای برجسته‌کردن گزارش، نظم و کار کارشناسی.'},
  'care-cultivation':{title:'مراقبت و پرورش',subtitle:'سبز مزرعه + اخرایی',feel:'مراقب، زمینی و آشنا',note:'جهتی نزدیک‌تر به فضای پرورش و کار میدانی، با شخصیت گرم و متین.'}
};
const roles = [['primary','اصلی'],['secondary','دوم'],['accent','تأکیدی'],['soft','همراه روشن'],['paper','زمینه'],['ink','متن']];
const footer=(n,text)=>`<footer><span>${text}</span><span class="folio">${n} / ۴</span></footer>`;
const nameCards=names.map((n,i)=>`<article class="name-card">
  <div class="name-top"><h2>${n.fa}</h2><span class="latin" lang="en" dir="ltr">${n.latin}</span></div>
  <span class="parts">${n.parts}</span>
  <p>${n.meaning}</p>
  <p class="feeling"><span>حس موردنظر</span> ${n.feeling}</p>
</article>`).join('');
const intro=`<section class="page intro" dir="rtl">
  <header class="page-head"><div><p class="eyebrow">پلتفرم مدیریت مزرعهٔ پرورش میگو / نسخهٔ بررسی تیم</p><h1>چهار نام، سه مسیر رنگ</h1></div><span class="edition">مهر ۱۴۰۵<br>پیشنهاد اولیه</span></header>
  <p class="intro-line">برای انتخاب نام و جهت بصری برند؛ مناسب ارائه و جمع‌آوری نظر همکاران.</p>
  <div class="name-grid">${nameCards}</div>
  <div class="decision"><strong>خروجی جلسه</strong><span>نام منتخب: ........................</span><span>پالت منتخب: ........................</span><span>اصلاح ضروری: ....................................</span></div>
  ${footer('۱','توضیح‌ها، برداشت پیشنهادی برند از ترکیب نام‌ها هستند. نام نهایی هنوز انتخاب نشده است.')}
</section>`;

function routePage(p,i){
  const d=descriptions[p.id];
  const vars=Object.entries(p).filter(([k])=>roles.some(([r])=>r===k)).map(([k,v])=>`--${k}:${v}`).join(';');
  return `<section class="page palette-page" style="${vars}" dir="rtl">
    <header class="page-head"><div><p class="eyebrow">مسیر رنگ / ${d.subtitle}</p><h1>${d.title}</h1></div><span class="route-tag">${p.recommended?'پیشنهاد اصلی':'مسیر جایگزین'}</span></header>
    <div class="route-intro"><p>${d.note}</p><span>حس موردنظر: ${d.feel}</span></div>
    <div class="swatches">${roles.map(([k,label])=>`<div class="swatch"><div class="paint ${k==='paper'?'paper-paint':''}" style="background:${p[k]}"></div><div class="swatch-label"><span>${label}</span><code dir="ltr">${p[k]}</code></div></div>`).join('')}</div>
    <div class="applications">
      <div class="letter-scene"><div class="sample-caption">نمونهٔ سربرگ و گزارش</div>
        <article class="letter">
          <div class="letter-top"><div><div class="wordmark">آبزیدار</div><span class="descriptor">مدیریت مزرعهٔ پرورش میگو</span></div><span class="letter-code">گزارش بازدید<br>نسخهٔ نمایشی</span></div>
          <div class="letter-rule"></div>
          <div class="letter-title">گزارش بازدید مزرعه</div>
          <p class="letter-to">مخاطب: مدیریت مزرعه</p>
          <p class="letter-body">این گزارش برای مرور ثبت‌های روزانه، پیگیری فعالیت‌های تیم و برنامه‌ریزی بازدید بعدی تهیه شده است.</p>
          <div class="letter-table"><div><span>موضوع</span><span>بخش گزارش</span></div><div><span>ثبت‌های آب و تغذیه</span><span>گزارش روزانه</span></div><div><span>پیگیری فعالیت‌ها</span><span>یادداشت کارشناس</span></div></div>
          <div class="letter-bottom"><span>نام و اطلاعات مزرعه</span><span>سامانهٔ مدیریت مزرعه</span></div>
        </article>
      </div>
      <div class="right-samples">
        <div><div class="sample-caption">نمونهٔ کارت کارشناس</div>
          <article class="expert-card"><div class="expert-main"><span class="expert-brand">آبزیدار</span><span>ارتباط با کارشناس مزرعه</span></div><div class="expert-side"><strong>کارشناس پرورش میگو</strong><span>بازدید، ثبت و پیگیری</span><div class="expert-accent"></div></div></article>
        </div>
        <div><div class="sample-caption">نمونهٔ بخش پنل</div>
          <article class="panel"><div class="panel-title"><strong>ثبت‌های استخر ۳</strong><span class="panel-pill">آخرین ثبت</span></div>
            <div class="record"><span>اکسیژن محلول<br><small>ساعت ۶:۳۰</small></span><strong dir="ltr">۵٫۸ <small>mg/L</small></strong></div>
            <div class="panel-bottom"><span class="action">ثبت اندازه‌گیری</span><span class="success">✓ ثبت انجام شد</span></div>
          </article>
        </div>
      </div>
    </div>
    <div class="review-row"><strong>نظر تیم دربارهٔ این مسیر</strong><span><i></i> تأیید جهت کلی</span><span><i></i> نیاز به اصلاح</span><span class="review-blank">نکته: ................................................................................</span></div>
    ${footer(['۲','۳','۴'][i],'«آبزیدار» در هر سه صفحه فقط نامِ نمونه است. محتوا و چیدمان ثابت‌اند؛ لوگو و اطلاعات، اجرای نهایی نیستند.')}
  </section>`;
}

const html=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>گزارش کوتاه انتخاب نام و رنگ برند</title><style>
@font-face{font-family:Vazirmatn;src:url(data:font/ttf;base64,${font}) format('truetype');font-weight:100 900;font-style:normal;font-display:block}
*{box-sizing:border-box}html,body{margin:0;padding:0}body{font:400 14px/1.8 Vazirmatn,sans-serif;background:#E5E9E7;color:#172D32}p,h1,h2{margin:0}code,.latin{font-family:Vazirmatn,sans-serif;font-variant-numeric:tabular-nums}code{font-family:Consolas,monospace}
.page{width:297mm;height:210mm;padding:12mm 14mm;position:relative;background:#F7F6F2;break-after:page;margin:20px auto}.page:last-child{break-after:auto}.page-head{display:flex;justify-content:space-between;align-items:center;gap:24px}.eyebrow{font-size:12px;color:#3C5056;margin-bottom:3px}.page-head h1{font-size:32px;line-height:1.5;font-weight:800;letter-spacing:-.5px}.edition{font-size:12px;text-align:left;color:#3C5056;line-height:1.9;min-width:90px}footer{position:absolute;bottom:10mm;left:14mm;right:14mm;display:flex;justify-content:space-between;gap:16px;font-size:10.5px;color:#3C5056;border-top:1px solid #CCD6D2;padding-top:8px}.folio{white-space:nowrap;font-size:12px}
.intro-line{margin:13px 0 19px;font-size:15px}.name-grid{display:grid;grid-template-columns:1fr 1fr;gap:15px}.name-card{background:#FFFFFF;border:1px solid #D7E1DF;border-radius:12px;padding:19px 23px;min-height:213px}.name-top{display:flex;align-items:baseline;justify-content:space-between;gap:20px}.name-top h2{font-size:29px;font-weight:800;color:#124C50}.latin{font-size:14px;color:#3C5056}.parts{display:inline-block;color:#A6573E;font-size:14px;font-weight:600;margin:5px 0}.name-card p{font-size:14px;line-height:1.9}.feeling{margin-top:6px}.feeling span{font-size:12px;color:#3C5056;margin-left:7px}.name-idea{font-size:13px;margin-top:12px;padding-top:10px;border-top:1px solid #E6EDEA;color:#124C50}.decision{display:flex;flex-wrap:wrap;align-items:center;gap:20px;background:#E5F1EE;border-radius:8px;padding:12px 16px;margin-top:19px;font-size:12px}.decision strong{font-size:13px;color:#124C50}
.palette-page{background:var(--paper);color:var(--ink)}.palette-page h1{color:var(--primary)}.route-tag{background:var(--primary);color:#FFFFFF;padding:6px 14px;border-radius:5px;font-size:12px}.route-intro{display:flex;align-items:baseline;justify-content:space-between;gap:18px;margin:11px 0 17px;font-size:13px}.route-intro>span{font-size:12px;color:#3C5056;white-space:nowrap}.swatches{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}.paint{height:44px;border-radius:5px}.paper-paint{border:1px solid #C8D4D0}.swatch-label{display:flex;justify-content:space-between;gap:5px;margin-top:5px;font-size:11px}.swatch-label code{font-size:10px;line-height:2}.applications{display:grid;grid-template-columns:1.08fr 1fr;gap:24px;margin-top:20px}.sample-caption{font-size:11px;color:#3C5056;margin:0 0 7px}.letter-scene{min-width:0}.letter{height:363px;background:#FFFFFF;color:var(--ink);padding:20px 24px 17px;box-shadow:0 5px 18px #172D320D;position:relative}.letter-top{display:flex;justify-content:space-between;gap:15px;align-items:center}.wordmark{font-size:29px;line-height:1.4;font-weight:800;color:var(--primary)}.descriptor{font-size:10px;color:#3C5056}.letter-code{text-align:left;font-size:10px;color:#3C5056}.letter-rule{height:3px;background:linear-gradient(to left,var(--primary) 0 80%,var(--secondary) 80%);margin:13px 0 15px}.letter-title{font-size:17px;font-weight:700;color:var(--primary)}.letter-to{font-size:11px;margin-top:5px}.letter-body{font-size:12px;line-height:1.9;margin-top:8px;max-width:96%}.letter-table{margin-top:13px;font-size:10.5px}.letter-table>div{display:flex;justify-content:space-between;gap:10px;padding:5px 8px;border-bottom:1px solid #D7E1DF}.letter-table>div:first-child{background:var(--soft);color:var(--primary);font-weight:600}.letter-sign{font-size:10px;text-align:left;margin-top:14px}.letter-bottom{position:absolute;bottom:13px;left:24px;right:24px;border-top:1px solid #D7E1DF;display:flex;justify-content:space-between;gap:10px;padding-top:7px;font-size:9px;color:#3C5056}.right-samples{display:flex;flex-direction:column;gap:18px}.expert-card{height:135px;display:grid;grid-template-columns:1fr 1fr;border-radius:9px;overflow:hidden;background:#FFFFFF;box-shadow:0 5px 18px #172D320D}.expert-main{background:var(--primary);color:#FFFFFF;padding:19px 20px;display:flex;flex-direction:column;justify-content:space-between;font-size:10px}.expert-brand{font-size:28px;font-weight:800}.expert-side{display:flex;flex-direction:column;justify-content:center;padding:18px 21px;background:#FFFFFF;position:relative}.expert-side strong{font-size:15px;color:var(--primary)}.expert-side>span{font-size:11px;color:#3C5056;margin-top:5px}.expert-accent{height:5px;width:54px;background:var(--secondary);margin-top:13px}.panel{height:186px;padding:17px 20px;background:#FFFFFF;border-radius:9px;box-shadow:0 5px 18px #172D320D}.panel-title{display:flex;justify-content:space-between;align-items:center;gap:10px}.panel-title>strong{font-size:15px;color:var(--primary)}.panel-pill{background:var(--soft);color:var(--primary);font-size:10px;padding:2px 8px;border-radius:4px}.record{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0;padding:10px 0;border-top:1px solid #D7E1DF;border-bottom:1px solid #D7E1DF;font-size:12px}.record>strong{font-size:23px;font-weight:700}.record small{font-size:10px;color:#3C5056}.panel-bottom{display:flex;justify-content:space-between;align-items:center;gap:12px}.action{background:var(--primary);color:#FFFFFF;font-size:11px;padding:5px 12px;border-radius:5px}.success{background:#EAF4ED;color:#21633B;font-size:10px;padding:3px 8px;border-radius:4px}.review-row{display:flex;align-items:center;gap:18px;margin-top:21px;padding-top:12px;border-top:1px solid #CCD6D2;font-size:11px}.review-row strong{color:var(--primary);font-size:12px}.review-row i{display:inline-block;width:11px;height:11px;border:1px solid #74858A;vertical-align:middle;margin-left:3px}.review-blank{margin-right:auto;white-space:nowrap}
@page{size:A4 landscape;margin:0}@media print{body{background:#FFFFFF}.page{margin:0;box-shadow:none}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
@media screen and (max-width:1122px){body{overflow-x:auto}.page{margin:12px 0}}
</style></head><body>${intro}${palette.alternatives.map(routePage).join('')}</body></html>`;

(async()=>{
  const out = path.resolve(root,'../pdf/shrimp-brand-review-short.pdf');
  fs.mkdirSync(path.dirname(out),{recursive:true});
  const htmlPath=path.join(root,'brand-review-short.html');
  fs.writeFileSync(htmlPath,html);
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  const page=await browser.newPage({viewport:{width:1200,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(htmlPath).href,{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);
  await page.emulateMedia({media:'print'});
  const layout=await page.evaluate(()=>[...document.querySelectorAll('.page')].map((sheet,index)=>{
    const outer=sheet.getBoundingClientRect();
    const footer=sheet.querySelector('footer').getBoundingClientRect();
    const last=sheet.querySelector('.decision,.review-row').getBoundingClientRect();
    const overflows=[...sheet.querySelectorAll('*')].filter(el=>{
      const b=el.getBoundingClientRect();
      return b.width>0&&(b.right>outer.right+.5||b.left<outer.left-.5||b.bottom>outer.bottom+.5);
    }).map(el=>el.className);
    return {page:index+1,footerGap:footer.top-last.bottom,overflows};
  }));
  if(errors.length||layout.some(p=>p.overflows.length||p.footerGap<10)) throw new Error(JSON.stringify({errors,layout}));
  await page.pdf({path:out,printBackground:true,preferCSSPageSize:true,tagged:true,displayHeaderFooter:false});
  fs.writeFileSync(path.join(root,'review-report-verification.json'),JSON.stringify({pages:4,layout,runtimeErrors:errors,scope:'Local print rendering; concept report for team feedback'},null,2));
  await browser.close();
  console.log(JSON.stringify({pdf:out,html:htmlPath,layout}));
})().catch(e=>{console.error(e);process.exit(1)});
