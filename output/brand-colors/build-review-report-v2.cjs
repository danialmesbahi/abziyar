const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=__dirname;
const palettes=JSON.parse(fs.readFileSync(path.join(root,'palette.json'),'utf8')).alternatives;
const font=fs.readFileSync(path.join(root,'../catalog/fonts/vazirmatn/Vazirmatn[wght].ttf')).toString('base64');
const candidates=[
  {name:'آبزیدار',latin:'Abzidar',parts:'آبزی + دار',text:'این اسم برای من بیشتر به کسی نزدیک است که مزرعه را می‌گرداند و مسئول پرورش است. هم به آبزی ربط دارد، هم به کاری که محصول قرار است برای مزرعه انجام بدهد.'},
  {name:'آبزیبان',latin:'Abziban',parts:'آبزی + بان',text:'«بان» مثل باغبان، معنی مراقبت می‌دهد. این اسم بیشتر حس همراهی با پرورش‌دهنده را دارد؛ چیزی که هر روز کنار مزرعه است و کمک می‌کند وضعیتش را پیگیری کنیم.'},
  {name:'میگوبان',latin:'Meigoban',parts:'میگو + بان',text:'از همان اول معلوم است که دربارهٔ میگو حرف می‌زنیم. برای مشتری ما راحت‌تر جا می‌افتد و کمتر توضیح می‌خواهد. معنی مراقبت و همراهی هم در اسم مانده است.'},
  {name:'میگوستان',latin:'Meigostan',parts:'میگو + ستان',text:'«ستان» معنی جا و سرزمین می‌دهد؛ مثل گلستان. میگوستان را می‌شود دنیای میگو در نظر گرفت: جایی برای مدیریت مزرعه، کارشناس‌ها و کارهایی که به پرورش مربوط‌اند.'}
];
const routes={
  'water-field':{title:'سبزآبی و مسی',text:'سبزآبی را پایهٔ این ترکیب گرفتم؛ به فضای آب و مزرعه نزدیک است و روی نام برند و دکمه‌ها هم خوب می‌نشیند. مسی را برای چند جزئیات گذاشتم تا ظاهر کار کمی گرم‌تر شود.',main:'سبزآبی عمیق',second:'مسی مات',accent:'هلویی روشن'},
  'control-data':{title:'سرمه‌ای و آبی',tag:'گزینهٔ دوم',text:'در این ترکیب بیشتر به بخش مدیریت و گزارش‌ها فکر کردم. سرمه‌ای پایهٔ کار است و آبی را در جزئیات می‌بینیم. اگر بخواهیم ظاهر محصول رسمی‌تر و فنی‌تر باشد، این گزینه را هم داریم.',main:'سرمه‌ای',second:'آبی سبزفام',accent:'آبی روشن'},
  'care-cultivation':{title:'سبز و اخرایی',tag:'گزینهٔ سوم',text:'اینجا بیشتر به خودِ پرورش و کار مزرعه فکر کردم. سبز را برای نام برند و دکمه‌ها گذاشتم و رنگ اخرایی را در جزئیات آوردم. این ترکیب به نظرم ظاهر گرم‌تر و زمینی‌تری دارد.',main:'سبز مزرعه',second:'اخرایی',accent:'شنی روشن'}
};
const foot=(number,left)=>`<footer><span>${left}</span><span>${number} از ۴</span></footer>`;
const nameRows=candidates.map(c=>`<article class="name-row"><div class="name-label"><h2>${c.name}</h2><span class="latin" dir="ltr">${c.latin}</span></div><div class="name-copy"><span class="name-parts">${c.parts}</span><p>${c.text}</p></div></article>`).join('');
const intro=`<section class="sheet intro" dir="rtl">
  <header class="head"><div><p class="eyebrow">برای محصول مدیریت مزرعهٔ پرورش میگو</p><h1>اسم و رنگ برند</h1></div><span class="date">مهر ۱۴۰۵</span></header>
  <p class="opening">از بین اسم‌هایی که بررسی کردیم، این چهار تا را نگه داشتم. کنار هر کدام نوشتم چه برداشتی از آن دارم و چرا به محصول ما می‌خورد.</p>
  <div class="names">${nameRows}</div>
  <div class="color-intro"><p>برای رنگ هم سه ترکیب را کنار هم گذاشتم. در صفحه‌های بعد می‌بینیم هر کدام روی پنل و سربرگ چه شکلی می‌شود.</p><div class="route-index">${palettes.map(p=>`<span><i style="background:${p.primary}"></i><i style="background:${p.secondary}"></i>${routes[p.id].title}</span>`).join('')}</div></div>
  <p class="intro-note">اسم هنوز قطعی نیست؛ در نمونه‌های رنگ فقط از «آبزیدار» استفاده کردم تا مقایسه راحت‌تر باشد.</p>
  ${foot('۱','اسم‌هایی که برای بررسی نگه داشتم')}
</section>`;

function palettePage(p,index){
 const r=routes[p.id];
 const vars=['primary','secondary','accent','soft','paper','ink'].map(k=>`--${k}:${p[k]}`).join(';');
 const roles=[
  ['primary',r.main,'نام برند و دکمه‌ها'],['secondary',r.second,'جزئیات سربرگ'],['accent',r.accent,'جزئیات روشن'],
  ['soft','همراه روشن','بخش انتخاب‌شده'],['paper','زمینه','فضای پنل'],['ink','جوهری','متن و عددها']
 ];
 return `<section class="sheet color-sheet" dir="rtl" style="${vars}">
  <header class="head"><div><p class="eyebrow">ترکیب رنگ ${['اول','دوم','سوم'][index]}</p><h1>${r.title}</h1></div><span class="date">مهر ۱۴۰۵</span></header>
  <p class="route-story">${r.text}</p>
  <div class="palette-key">${roles.map(([key,name,usage])=>`<div class="color-key key-${key}"><div class="paint" style="background:${p[key]}"></div><div class="color-name">${name}<code dir="ltr">${p[key]}</code></div><div class="usage">${usage}</div></div>`).join('')}</div>
  <div class="executions">
   <section class="screen-example"><div class="example-label"><strong>داخل پنل</strong><span>گزارش روزانهٔ یک استخر</span></div>
    <div class="app-window">
     <div class="app-top"><strong>آبزیدار</strong><span>مزرعهٔ ساحل <b>⌄</b></span><span class="user">حساب مزرعه</span></div>
     <div class="app-body">
      <nav class="sidebar"><span>نمای کلی</span><span class="selected">استخرها</span><span>خوراک و انبار</span><span>کارشناس‌ها</span><span>گزارش‌ها</span><small>دورهٔ پرورش جاری</small></nav>
      <main class="app-content">
       <div class="app-breadcrumb">استخرها / استخر ۳</div>
       <div class="app-title"><div><h3>گزارش روزانه</h3><p>شنبه، ۲۵ مهر ۱۴۰۵</p></div><span class="primary-action">ثبت داده</span></div>
       <div class="readings"><div><span>اکسیژن محلول</span><strong><b>۵٫۸</b> <small dir="ltr">mg/L</small></strong><small>ثبت ساعت ۶:۳۰</small></div><div><span>دمای آب</span><strong><b>۲۹٫۲</b> <small>درجه</small></strong><small>ثبت ساعت ۶:۳۰</small></div></div>
       <div class="feed-row"><span>خوراک ثبت‌شدهٔ امروز</span><strong>۸۴ <small>کیلوگرم</small></strong></div>
       <div class="activity"><div class="activity-head"><strong>آخرین فعالیت‌ها</strong><span>مشاهدهٔ همه</span></div><div class="activity-row"><span class="activity-time">۷:۱۵</span><span>ثبت خوراک</span><span>کارشناس مزرعه</span></div><div class="activity-row"><span class="activity-time">۶:۳۰</span><span>ثبت کیفیت آب</span><span>کارشناس مزرعه</span></div></div>
      </main>
     </div>
    </div>
   </section>
   <section class="paper-example"><div class="example-label"><strong>روی سربرگ</strong><span>همان گزارش، برای چاپ و ارسال</span></div>
    <article class="letter">
     <div class="letter-brand"><div><strong>آبزیدار</strong><p>مدیریت مزرعهٔ پرورش میگو</p></div><span class="report-number">گزارش روزانه<br><b>۰۳ / ۲۵</b></span></div>
     <div class="brand-rule"><i></i></div>
     <div class="letter-subject"><h3>گزارش روزانهٔ مزرعه</h3><p>مزرعهٔ ساحل / استخر ۳</p></div>
     <div class="letter-date">تاریخ: ۲۵ مهر ۱۴۰۵</div>
     <p class="letter-text">خلاصهٔ ثبت‌های امروز برای بررسی و پیگیری:</p>
     <table><thead><tr><th>مورد ثبت‌شده</th><th>مقدار</th></tr></thead><tbody><tr><td>اکسیژن محلول</td><td><span dir="ltr">۵٫۸ mg/L</span></td></tr><tr><td>دمای آب</td><td>۲۹٫۲ درجه</td></tr><tr><td>خوراک روزانه</td><td>۸۴ کیلوگرم</td></tr></tbody></table>
     <div class="letter-note"><strong>یادداشت کارشناس</strong><p>نوبت بعدی ثبت کیفیت آب، ساعت ۱۴:۰۰.</p></div>
     <div class="letter-bottom"><span>واحد پرورش</span><span>گزارش ثبت‌شده در سامانه</span></div>
    </article>
   </section>
  </div>
  ${foot(['۲','۳','۴'][index],'نام مزرعه و عددها در این نمونه‌ها فرضی‌اند.')}
 </section>`;
}
const html=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>اسم و رنگ برند</title><style>
@font-face{font-family:Vazirmatn;src:url(data:font/ttf;base64,${font}) format('truetype');font-weight:100 900;font-display:block}
*{box-sizing:border-box}html,body{margin:0;padding:0}body{background:#E7EBE8;color:#172D32;font:400 14px/1.8 Vazirmatn,sans-serif}p,h1,h2,h3{margin:0}code{font-family:Vazirmatn,sans-serif;font-variant-numeric:tabular-nums;unicode-bidi:isolate}b,strong{font-weight:650}
.sheet{position:relative;width:297mm;height:210mm;padding:12mm 14mm;background:#FAFAF7;margin:20px auto;break-after:page}.sheet:last-child{break-after:auto}.head{display:flex;align-items:center;justify-content:space-between;gap:30px}.eyebrow{font-size:12px;color:#3C5056;margin-bottom:2px}.head h1{font-size:36px;line-height:1.5;font-weight:800;letter-spacing:-.5px}.date{font-size:13px;color:#3C5056}footer{position:absolute;bottom:9mm;left:14mm;right:14mm;padding-top:9px;border-top:1px solid #D7E1DF;display:flex;justify-content:space-between;font-size:10px;color:#3C5056}
.opening{font-size:15px;line-height:2;margin:16px 0 13px;max-width:900px}.name-row{display:grid;grid-template-columns:190px 1fr;gap:30px;align-items:center;padding:16px 0;border-bottom:1px solid #D7E1DF;min-height:101px}.name-label{display:flex;align-items:baseline;gap:18px;flex-wrap:wrap}.name-label h2{font-size:29px;font-weight:750;color:#124C50;line-height:1.5}.latin{font-size:12px;color:#3C5056}.name-parts{color:#A6573E;font-size:12px;font-weight:600}.name-copy p{font-size:14px;line-height:1.9;margin-top:4px;max-width:760px}.color-intro{margin-top:18px}.color-intro>p{font-size:14px}.route-index{display:flex;gap:30px;margin-top:13px;font-size:12px;color:#3C5056}.route-index>span{display:flex;align-items:center;gap:4px}.route-index i{display:inline-block;width:16px;height:16px;border-radius:3px}.route-index i:nth-child(2){margin-left:5px}.intro-note{font-size:11px;color:#3C5056;margin-top:18px}
.color-sheet{background:#FAFAF7;color:var(--ink)}.color-sheet h1{color:var(--primary)}.route-tag{background:var(--soft);color:var(--primary);font-size:12px;padding:5px 12px;border-radius:5px}.route-story{font-size:14px;line-height:1.95;margin:13px 0 18px;max-width:1010px;min-height:54px}.palette-key{display:grid;grid-template-columns:1.35fr 1.15fr 1fr 1fr 1fr 1fr;gap:13px}.paint{height:42px;border-radius:4px}.key-paper .paint{border:1px solid #C5CFCA}.color-name{display:flex;gap:5px;justify-content:space-between;align-items:baseline;margin-top:5px;font-size:11px;font-weight:600}.color-name code{font-size:10px;font-weight:400}.usage{font-size:10px;color:#3C5056;margin-top:1px}.executions{display:grid;grid-template-columns:1.65fr 1fr;gap:24px;margin-top:21px}.example-label{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:7px;color:#3C5056;font-size:10px}.example-label strong{font-size:12px;color:var(--ink)}
.app-window{background:var(--paper);border:1px solid #D7E1DF;border-radius:9px;overflow:hidden;height:366px;box-shadow:0 8px 20px #172D3208}.app-top{background:#FFFFFF;display:flex;gap:20px;align-items:center;height:49px;padding:0 17px;border-bottom:1px solid #D7E1DF;font-size:10px}.app-top>strong{font-size:22px;font-weight:800;color:var(--primary)}.app-top>span{font-size:10px}.app-top b{font-size:13px;margin-right:5px;font-weight:400}.app-top .user{margin-right:auto;color:#3C5056}.app-body{display:grid;grid-template-columns:105px 1fr;height:316px}.sidebar{padding:16px 8px;background:#FFFFFF;border-left:1px solid #D7E1DF;display:flex;flex-direction:column;gap:5px;font-size:10px}.sidebar>span{padding:6px 9px;color:#3C5056}.sidebar .selected{background:var(--soft);color:var(--primary);font-weight:650;border-radius:4px}.sidebar>small{margin-top:auto;font-size:8px;color:#3C5056;padding:4px 8px}.app-content{padding:14px 16px;min-width:0}.app-breadcrumb{font-size:8px;color:#3C5056}.app-title{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:5px}.app-title h3{font-size:17px;line-height:1.6;color:var(--ink);font-weight:700}.app-title p{font-size:9px;color:#3C5056}.primary-action{background:var(--primary);color:#FFFFFF;border-radius:5px;font-size:10px;padding:5px 11px}.readings{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:13px}.readings>div{background:#FFFFFF;border:1px solid #D7E1DF;border-radius:5px;padding:9px 11px;display:flex;flex-direction:column}.readings>div>span{font-size:9px;color:#3C5056}.readings strong{font-size:23px;line-height:1.6;font-variant-numeric:tabular-nums}.readings strong b{font-weight:700}.readings strong small{font-size:10px;font-weight:400;margin-right:3px}.readings>div>small{font-size:8px;color:#3C5056}.feed-row{display:flex;justify-content:space-between;gap:10px;font-size:10px;margin-top:10px;padding:7px 1px}.feed-row strong{font-size:14px}.feed-row small{font-size:10px;font-weight:400}.activity{background:#FFFFFF;border:1px solid #D7E1DF;border-radius:5px;margin-top:5px;padding:8px 10px;font-size:8px}.activity-head{display:flex;justify-content:space-between;gap:10px;margin-bottom:4px}.activity-head strong{font-size:9px}.activity-head>span{color:var(--primary)}.activity-row{display:grid;grid-template-columns:34px 1fr 1fr;gap:8px;padding:5px 0;border-top:1px solid #E3E9E6;color:#3C5056}.activity-time{font-variant-numeric:tabular-nums}
.letter{height:366px;background:#FFFFFF;border:1px solid #D7E1DF;padding:18px 21px;position:relative;box-shadow:0 8px 20px #172D3208}.letter-brand{display:flex;justify-content:space-between;align-items:center;gap:12px}.letter-brand>div>strong{font-size:27px;font-weight:800;line-height:1.4;color:var(--primary)}.letter-brand p{font-size:8px;color:#3C5056}.report-number{font-size:8px;text-align:center;background:var(--accent);color:var(--ink);padding:6px 9px;line-height:1.8}.report-number b{font-size:10px}.brand-rule{height:3px;background:var(--primary);margin:13px 0 15px}.brand-rule i{display:block;background:var(--secondary);height:3px;width:23%;margin-right:auto}.letter-subject h3{font-size:17px;font-weight:700;color:var(--primary)}.letter-subject p{font-size:10px;margin-top:3px}.letter-date{font-size:9px;color:#3C5056;margin-top:5px}.letter-text{font-size:10px;margin-top:12px}table{border-collapse:collapse;width:100%;font-size:10px;margin-top:8px;text-align:right}th{background:var(--soft);color:var(--primary);font-size:9px;font-weight:600}th,td{padding:6px 8px;border-bottom:1px solid #D7E1DF}td:last-child,th:last-child{text-align:left}.letter-note{font-size:9px;margin-top:13px;line-height:1.9}.letter-note strong{color:var(--secondary);font-weight:600}.letter-bottom{position:absolute;bottom:13px;left:21px;right:21px;display:flex;justify-content:space-between;padding-top:7px;border-top:1px solid #D7E1DF;font-size:8px;color:#3C5056}
.name-row{padding:11px 0;min-height:90px}.opening{margin-top:12px}.color-intro{margin-top:14px}.intro-note{margin-top:12px}
.app-window,.letter{height:374px}.app-body{height:323px}.app-content{padding:12px 14px}.readings{margin-top:10px}.readings>div{padding:8px 11px}.feed-row{margin-top:7px}
.letter{padding:14px 18px}.letter-brand>div>strong{display:block;font-size:25px;line-height:1.2}.letter-brand p{line-height:1.6}.brand-rule{margin:10px 0 11px}.letter-subject h3{line-height:1.5}.letter-subject p{line-height:1.6}.letter-date{margin-top:3px}.letter-text{margin-top:8px}th,td{padding:4px 6px}.letter-note{margin-top:8px;line-height:1.7}
@page{size:A4 landscape;margin:0}@media print{body{background:#FFFFFF}.sheet{margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}@media screen and (max-width:1122px){body{overflow-x:auto}.sheet{margin:12px 0}}
</style></head><body>${intro}${palettes.map(palettePage).join('')}</body></html>`;

(async()=>{
 const output=path.resolve(root,'../pdf/shrimp-brand-review-short.pdf');
 const htmlPath=path.join(root,'brand-review-short.html');
 fs.writeFileSync(htmlPath,html);
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage({viewport:{width:1200,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(htmlPath).href,{waitUntil:'load'});
 await page.evaluate(()=>document.fonts.ready);
 await page.emulateMedia({media:'print'});
 const checks=await page.evaluate(()=>[...document.querySelectorAll('.sheet')].map((sheet,i)=>{
   const outer=sheet.getBoundingClientRect();
   const footer=sheet.querySelector('footer').getBoundingClientRect();
   const last=sheet.querySelector('.intro-note,.executions').getBoundingClientRect();
   const overflows=[...sheet.querySelectorAll('*')].filter(el=>{const b=el.getBoundingClientRect();return b.width>0&&(b.left<outer.left-.5||b.right>outer.right+.5||b.bottom>outer.bottom+.5)}).map(el=>el.className);
   const letter=sheet.querySelector('.letter');
   let letterGap=null;
   if(letter) letterGap=letter.querySelector('.letter-bottom').getBoundingClientRect().top-letter.querySelector('.letter-note').getBoundingClientRect().bottom;
   const app=sheet.querySelector('.app-window');
   const appContentOverflow=app?app.querySelector('.activity').getBoundingClientRect().bottom-app.getBoundingClientRect().bottom:null;
   return {page:i+1,footerGap:footer.top-last.bottom,overflows,letterGap,appContentOverflow};
 }));
 const bad=checks.filter(c=>c.overflows.length||c.footerGap<12||(c.letterGap!==null&&c.letterGap<9)||(c.appContentOverflow!==null&&c.appContentOverflow>-6));
 if(errors.length||bad.length)throw new Error(JSON.stringify({errors,checks}));
 const bodyText=await page.locator('body').innerText();
 for(const unwanted of ['نظر تیم','خروجی جلسه','نیاز به اصلاح','تأیید جهت کلی']) if(bodyText.includes(unwanted))throw new Error('Removed section still present: '+unwanted);
 for(const p of palettes) for(const k of ['primary','secondary','accent','soft','paper','ink'])if(!bodyText.includes(p[k]))throw new Error('Missing palette value '+p[k]);
 await page.pdf({path:output,printBackground:true,preferCSSPageSize:true,tagged:true,displayHeaderFooter:false});
 fs.writeFileSync(path.join(root,'review-report-verification.json'),JSON.stringify({version:2,pages:4,checks,runtimeErrors:errors,removedFeedbackForms:true,paletteValuesPresent:true,scope:'Local print rendering; hypothetical farm data'},null,2));
 await browser.close();console.log(JSON.stringify({output,checks}));
})().catch(e=>{console.error(e);process.exit(1)});
