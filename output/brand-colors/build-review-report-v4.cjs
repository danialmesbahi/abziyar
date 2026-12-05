const fs=require('fs');
const path=require('path');
const {execFileSync}=require('child_process');
const {pathToFileURL}=require('url');
const {chromium}=require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=__dirname;
const light=JSON.parse(fs.readFileSync(path.join(root,'palette.json'),'utf8')).alternatives;
const dark=JSON.parse(fs.readFileSync(path.join(root,'dark-palettes.json'),'utf8')).routes;
const texts={
 'water-field':'سبزآبی را برای منو و ثبت اطلاعات گذاشتم. مسی را در برنامهٔ خوراک و دکمهٔ ارتباط با کارشناس می‌بینیم؛ هلویی هم زمینهٔ بخش کارشناس است.',
 'control-data':'در این نسخه، منو و دکمهٔ ثبت سرمه‌ای‌اند. آبی را برای برنامهٔ خوراک و پیام به کارشناس گذاشتم و آبی روشن، زمینهٔ بخش کارشناس است.',
 'care-cultivation':'پایهٔ این صفحه سبز است. اخرایی را در برنامهٔ خوراک و دکمهٔ ارتباط با کارشناس می‌بینیم؛ زمینهٔ شنی، بخش کارشناس را از بقیهٔ اطلاعات جدا می‌کند.'
};
const darkTexts={
 'water-field':'در دارک، سبزآبی و مسی را روشن‌تر گرفتم. بخش کارشناس زمینهٔ گرم و تیره دارد و رنگ هلویی روی نشان آن می‌آید.',
 'control-data':'در دارک، زمینه سرمه‌ای تیره است. آبی روشن را برای ثبت‌ها و آبی سبزفام را برای برنامهٔ خوراک و ارتباط با کارشناس گذاشتم.',
 'care-cultivation':'در دارک، سبز روشن روی زمینهٔ سبز تیره می‌نشیند. اخرایی در برنامه و ارتباط با کارشناس دیده می‌شود و نشان کارشناس رنگ شنی دارد.'
};
function tokens(l,d){
 const isDark=!!d;
 return {
  primary:isDark?d.primary:l.primary,secondary:isDark?d.secondary:l.secondary,
  accent:isDark?d.accent:l.accent,soft:isDark?d.selected:l.soft,
  canvas:isDark?d.canvas:l.paper,text:isDark?d.text:l.ink,
  surface:isDark?d.surface:'#FFFFFF',card:isDark?d.card:'#FFFFFF',muted:isDark?d.muted:'#3C5056',
  border:isDark?d['border-decorative']:'#D7E1DF',
  nav:isDark?d.surface:l.primary,'nav-text':isDark?d.muted:'#FFFFFF',
  'on-primary':isDark?d['on-primary']:'#FFFFFF','on-secondary':isDark?d['on-primary']:'#FFFFFF',
  'expert-bg':isDark?d['expert-surface']:l.accent,'expert-text':isDark?d.text:l.ink,
  'avatar-bg':isDark?d.accent:'#FFFFFF','avatar-text':isDark?d['on-primary']:l.primary,
  'chart-text':isDark?d.text:l.ink
 };
}
const persian=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);
function feedChart(){
 const registered=[72,78,84],planned=[76,80,86];
 const bars=registered.map((v,i)=>{
  const x=43+i*49,y=76-v/90*62,h=v/90*62,py=76-planned[i]/90*62,ph=planned[i]/90*62;
  return `<rect x="${x-13}" y="${y}" width="11" height="${h}" rx="2" class="rb-bar-actual"/><rect x="${x+2}" y="${py}" width="11" height="${ph}" class="rb-bar-plan"/><text x="${x}" y="94" text-anchor="middle">${persian(23+i)} مهر</text>`;
 }).join('');
 return `<svg viewBox="0 0 180 100" role="img" aria-label="خوراک ثبت‌شده در سه روز: ۷۲، ۷۸ و ۸۴ کیلوگرم. برنامه: ۷۶، ۸۰ و ۸۶ کیلوگرم."><line x1="20" y1="14" x2="169" y2="14" class="rb-grid"/><line x1="20" y1="76" x2="169" y2="76" class="rb-grid"/><text x="1" y="17">۹۰</text><text x="7" y="79">۰</text>${bars}</svg>`;
}
function appMarkup(l,d){
 const t=tokens(l,d),appearance=d?'dark':'light';
 const style=Object.entries(t).map(([k,v])=>`--rb-${k}:${v}`).join(';');
 return `<div class="rb-app" data-route="${l.id}" data-appearance="${appearance}" style="${style}">
  <div class="rb-top"><strong>آبزیدار</strong><span>مزرعهٔ ساحل</span><span class="rb-account">حساب مزرعه</span></div>
  <div class="rb-body"><nav class="rb-nav"><span>نمای کلی</span><span class="active">استخرها</span><span>خوراک و انبار</span><span>کارشناس‌ها</span><span>گزارش‌ها</span><small>دورهٔ پرورش جاری</small></nav>
   <main class="rb-main"><div class="rb-crumb">استخرها / استخر ۳</div>
    <div class="rb-title"><div><h3>گزارش روزانه</h3><p>شنبه، ۲۵ مهر ۱۴۰۵</p></div><span class="rb-primary">ثبت داده</span></div>
    <div class="rb-metrics"><article><span>اکسیژن محلول</span><strong>۵٫۸ <small dir="ltr">mg/L</small></strong><small>ثبت ۶:۳۰</small></article><article><span>دمای آب</span><strong>۲۹٫۲ <small>درجه</small></strong><small>ثبت ۶:۳۰</small></article><article><span>خوراک امروز</span><strong>۸۴ <small>کیلوگرم</small></strong><small>ثبت ۷:۱۵</small></article></div>
    <div class="rb-bottom-grid"><article class="rb-chart"><div class="rb-chart-title"><strong>خوراک سه روز اخیر</strong><span>کیلوگرم</span></div><div class="rb-legend"><span><i class="actual"></i>ثبت‌شده</span><span><i class="plan"></i>برنامه</span></div>${feedChart()}</article>
     <article class="rb-expert"><div class="rb-expert-top"><span class="rb-avatar">ک</span><div><strong>کارشناس مزرعه</strong><span>هماهنگی بازدید</span></div></div><p>بازدید بعدی<br><strong>فردا، ساعت ۹ صبح</strong></p><span class="rb-secondary">پیام به کارشناس</span></article>
    </div>
   </main>
  </div>
 </div>`;
}
function letterMarkup(){return `<div class="rb-print-header"><div class="rb-print-brand"><strong>آبزیدار</strong><span>مدیریت مزرعهٔ پرورش میگو</span></div><div class="rb-print-side"><strong>گزارش روزانه</strong><span>استخر ۳</span></div></div>
 <div class="letter-subject"><h3>گزارش روزانهٔ مزرعه</h3><p>مزرعهٔ ساحل / استخر ۳</p></div><div class="letter-date">تاریخ: ۲۵ مهر ۱۴۰۵</div>
 <table><thead><tr><th>مورد ثبت‌شده</th><th>مقدار</th></tr></thead><tbody><tr><td>اکسیژن محلول</td><td><span dir="ltr">۵٫۸ mg/L</span></td></tr><tr><td>دمای آب</td><td>۲۹٫۲ درجه</td></tr><tr><td>خوراک ثبت‌شده</td><td>۸۴ کیلوگرم</td></tr></tbody></table>
 <div class="letter-note"><strong>یادداشت کارشناس</strong><p>نوبت بعدی ثبت کیفیت آب، ساعت ۱۴:۰۰.</p></div><div class="letter-bottom"><span>واحد پرورش</span><span>گزارش ثبت‌شده در سامانه</span></div>`;}

const css=`
.rb-app{height:374px;border:1px solid var(--rb-border);border-radius:10px;overflow:hidden;background:var(--rb-canvas);color:var(--rb-text);box-shadow:0 8px 20px #172D3208}
.rb-top{height:46px;display:flex;align-items:center;gap:18px;padding:0 15px;background:var(--rb-surface);border-bottom:1px solid var(--rb-border);font-size:9px;color:var(--rb-text)}
.rb-top>strong{font-size:22px;font-weight:800;color:var(--rb-primary)}.rb-account{margin-right:auto;color:var(--rb-muted);font-size:8px}
.rb-body{display:grid;grid-template-columns:88px 1fr;height:326px}.rb-nav{display:flex;flex-direction:column;gap:5px;padding:16px 7px;background:var(--rb-nav);color:var(--rb-nav-text);font-size:9px}
.rb-nav>span{padding:6px 7px}.rb-nav>small{font-size:7px;margin-top:auto;padding:4px 7px;line-height:1.8}
.rb-nav .active{background:var(--rb-soft);color:var(--rb-primary);font-weight:700;border-radius:4px;border-inline-start:2px solid currentColor}
.rb-main{min-width:0;padding:11px 12px}.rb-crumb{font-size:8px;color:var(--rb-muted);line-height:1.6}
.rb-title{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-top:4px}.rb-title h3{font-size:16px;line-height:1.5;color:var(--rb-text);font-weight:750}.rb-title p{font-size:8px;line-height:1.7;color:var(--rb-muted);margin-top:1px}
.rb-primary{background:var(--rb-primary);color:var(--rb-on-primary);font-size:9px;padding:5px 10px;border-radius:5px;white-space:nowrap}
.rb-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.rb-metrics>article{min-width:0;background:var(--rb-card);border:1px solid var(--rb-border);border-radius:6px;padding:8px 9px;height:75px;display:flex;flex-direction:column;justify-content:space-between}
.rb-metrics>article>span{font-size:8px;line-height:1.5;color:var(--rb-muted)}.rb-metrics strong{font-size:21px;line-height:1.3;font-variant-numeric:tabular-nums;font-weight:700;white-space:nowrap}.rb-metrics strong small{font-size:8px;font-weight:400}.rb-metrics>article>small{font-size:7px;line-height:1.5;color:var(--rb-muted)}
.rb-bottom-grid{display:grid;grid-template-columns:1.13fr 1fr;gap:10px;margin-top:12px}.rb-chart{height:151px;padding:9px 10px;background:var(--rb-soft);color:var(--rb-chart-text);border-radius:6px;min-width:0}.rb-chart-title{display:flex;align-items:baseline;justify-content:space-between;gap:5px;line-height:1.6}.rb-chart-title strong{font-size:9px;font-weight:700}.rb-chart-title>span{font-size:7px}.rb-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:7px;margin-top:4px;line-height:1.6}.rb-legend>span{display:flex;gap:4px;align-items:center}.rb-legend i{display:inline-block;width:7px;height:7px}.rb-legend .actual{background:var(--rb-primary);border-radius:50%}.rb-legend .plan{background:var(--rb-secondary)}
.rb-chart svg{display:block;width:100%;height:98px;margin-top:2px;overflow:visible}.rb-chart svg text{fill:var(--rb-chart-text);font-family:Vazirmatn,sans-serif;font-size:7px}.rb-grid{stroke:var(--rb-border);stroke-width:.65}.rb-bar-actual{fill:var(--rb-primary)}.rb-bar-plan{fill:var(--rb-secondary)}
.rb-expert{height:151px;background:var(--rb-expert-bg);color:var(--rb-expert-text);border-radius:6px;padding:11px;display:flex;flex-direction:column;min-width:0}.rb-expert-top{display:flex;align-items:center;gap:7px}.rb-avatar{display:flex;align-items:center;justify-content:center;flex-shrink:0;width:28px;height:28px;border-radius:50%;background:var(--rb-avatar-bg);color:var(--rb-avatar-text);font-size:15px;font-weight:700}.rb-expert-top strong{display:block;font-size:9px;font-weight:700;line-height:1.7}.rb-expert-top div>span{display:block;font-size:7px;line-height:1.7}.rb-expert>p{font-size:8px;line-height:1.8;margin-top:9px}.rb-expert>p>strong{font-size:10px;font-weight:650}.rb-secondary{background:var(--rb-secondary);color:var(--rb-on-secondary);padding:5px 7px;text-align:center;border-radius:4px;font-size:8px;line-height:1.8;margin-top:auto}
.comparison-pair .rb-body{grid-template-columns:76px 1fr}.comparison-pair .rb-top{padding:0 12px;gap:13px}.comparison-pair .rb-top>strong{font-size:21px}.comparison-pair .rb-account{font-size:7px}.comparison-pair .rb-nav{padding:15px 5px}.comparison-pair .rb-nav>span{padding:6px}.comparison-pair .rb-main{padding:11px 10px}.comparison-pair .rb-metrics{gap:6px}.comparison-pair .rb-metrics>article{padding:8px 7px}.comparison-pair .rb-metrics strong{font-size:20px}.comparison-pair .rb-bottom-grid{gap:8px}.comparison-pair .rb-expert{padding:10px 9px}.comparison-pair .rb-chart{padding:9px 8px}.comparison-pair .rb-chart-title strong{font-size:8px}.comparison-pair .rb-legend{gap:9px}
.rb-print-header{display:grid;grid-template-columns:1fr 92px;height:65px;border-radius:3px;overflow:hidden}.rb-print-brand{display:flex;flex-direction:column;justify-content:center;padding:8px 13px;background:var(--primary);color:#FFFFFF}.rb-print-brand>strong{font-size:27px;font-weight:800;line-height:1.3}.rb-print-brand>span{font-size:7px;margin-top:3px;line-height:1.7}.rb-print-side{display:grid;grid-template-rows:1fr 1fr;background:var(--secondary);color:#FFFFFF;font-size:9px;text-align:center}.rb-print-side>strong{font-size:9px;font-weight:600;padding:6px 3px}.rb-print-side>span{background:var(--accent);color:var(--ink);font-size:10px;padding:5px 3px;font-weight:650}
.letter .letter-subject{margin-top:15px}.letter table{margin-top:15px}.letter .letter-note{margin-top:18px;padding:10px 9px;background:var(--accent);color:var(--ink)}.letter .letter-note>strong{color:var(--ink)}
.palette-key .usage{font-size:9px}.palette-key .color-name{font-size:10px}
.rb-print-header{height:57px}.rb-print-brand{padding:6px 12px}.rb-print-brand>strong{font-size:26px;line-height:1.2}.rb-print-brand>span{line-height:1.5;margin-top:2px}.letter .letter-note{margin-top:10px;padding:7px 9px}
`;

function luminance(hex){const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v.reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);}
function ratio(a,b){const [l,h]=[luminance(a),luminance(b)].sort((a,b)=>a-b);return(h+.05)/(l+.05);}
const audit=[];
for(const l of light)for(const appearance of ['light','dark']){
 const d=appearance==='dark'?dark.find(d=>d.id===l.id):null,t=tokens(l,d);
 const pairs=[['text','canvas',7],['text','card',7],['muted','canvas',4.5],['muted','card',4.5],['chart-text','soft',7],['primary','soft',4.5],['primary','surface',4.5],['secondary','soft',3],['primary','soft',3],['on-primary','primary',4.5],['on-secondary','secondary',4.5],['nav-text','nav',7],['expert-text','expert-bg',7],['avatar-text','avatar-bg',4.5]];
 for(const [fg,bg,minimum] of pairs){const r=ratio(t[fg],t[bg]);audit.push({route:l.id,appearance,foregroundRole:fg,backgroundRole:bg,foreground:t[fg],background:t[bg],minimum,ratio:r,passed:r>=minimum});}
}
if(audit.some(r=>!r.passed))throw new Error(JSON.stringify(audit.filter(r=>!r.passed)));

(async()=>{
 execFileSync(process.execPath,[path.join(root,'build-review-report-v3.cjs')],{stdio:'pipe'});
 const htmlPath=path.join(root,'brand-review-short.html'),pdfPath=path.resolve(root,'../pdf/shrimp-brand-review-short.pdf');
 const browser=await chromium.launch({headless:true,channel:'chrome'}),page=await browser.newPage({viewport:{width:1200,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(htmlPath).href,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
 await page.addStyleTag({content:css});
 const apps=light.map(l=>({id:l.id,light:appMarkup(l,null),dark:appMarkup(l,dark.find(d=>d.id===l.id))}));
 await page.evaluate(({apps,light,dark,texts,darkTexts,letter})=>{
  const lightSheets=[...document.querySelectorAll('.color-sheet')];
  lightSheets.forEach((sheet,i)=>{
   const p=light[i],app=apps[i];
   sheet.querySelector('.app-window').outerHTML=app.light;
   sheet.querySelector('.letter').innerHTML=letter;
   sheet.querySelector('.route-story').textContent=texts[p.id];
   const labels=['منو و ثبت اطلاعات','برنامه و ارتباط','بخش کارشناس','انتخاب و نمودار','زمینهٔ پنل','متن و عددها'];
   [...sheet.querySelectorAll('.palette-key .usage')].forEach((el,i)=>el.textContent=labels[i]);
  });
  [...document.querySelectorAll('.dark-comparison')].forEach(sheet=>{
   const id=sheet.dataset.route,app=apps.find(a=>a.id===id),d=dark.find(d=>d.id===id);
   sheet.querySelector('.dark-case .app-window').outerHTML=app.dark;
   sheet.querySelector('.light-case .app-window').outerHTML=app.light;
   sheet.querySelector('.route-story').textContent=darkTexts[id];
   const roles=[['primary','اصلی','منو و ثبت اطلاعات'],['secondary','دوم','برنامه و ارتباط'],['accent','اکسنت','نشان کارشناس'],['selected','همراه','انتخاب و نمودار'],['canvas','زمینه','فضای پنل'],['text','نوشته','متن و عددها']];
   sheet.querySelector('.palette-key').innerHTML=roles.map(([key,label,use])=>`<div class="color-key"><div class="paint" style="background:${d[key]}"></div><div class="color-name">${label}<code dir="ltr">${d[key]}</code></div><div class="usage">${use}</div></div>`).join('');
  });
 },{apps,light,dark,texts,darkTexts,letter:letterMarkup()});
 await page.emulateMedia({media:'print'});
 const checks=await page.evaluate(()=>[...document.querySelectorAll('.sheet')].map((sheet,index)=>{
  const r=sheet.getBoundingClientRect(),footer=sheet.querySelector('footer').getBoundingClientRect(),last=sheet.querySelector('.intro-note,.comparison-note,.executions').getBoundingClientRect();
  const overflows=[...sheet.querySelectorAll('*')].filter(el=>{const b=el.getBoundingClientRect();return b.width>0&&(b.left<r.left-.5||b.right>r.right+.5||b.bottom>r.bottom+.5)}).map(el=>el.className.baseVal||el.className);
  const apps=[...sheet.querySelectorAll('.rb-app')].map(app=>{const box=app.getBoundingClientRect(),main=app.querySelector('.rb-main').getBoundingClientRect(),end=app.querySelector('.rb-bottom-grid').getBoundingClientRect();return{route:app.dataset.route,appearance:app.dataset.appearance,bottomGap:box.bottom-end.bottom,contentFits:end.bottom<=main.bottom+.5};});
  const letter=sheet.querySelector('.letter'),letterGap=letter?letter.querySelector('.letter-bottom').getBoundingClientRect().top-letter.querySelector('.letter-note').getBoundingClientRect().bottom:null;
  return{page:index+1,footerGap:footer.top-last.bottom,overflows,apps,letterGap};
 }));
 const bad=checks.filter(c=>c.overflows.length||c.footerGap<10||c.apps.some(a=>a.bottomGap<6||!a.contentFits)||(c.letterGap!==null&&c.letterGap<8));
 if(bad.length||errors.length)throw new Error(JSON.stringify({bad,errors,checks}));
 fs.writeFileSync(htmlPath,await page.content());
 await page.pdf({path:pdfPath,preferCSSPageSize:true,printBackground:true,tagged:true,displayHeaderFooter:false});
 const captureRoot=path.resolve(root,'../../tmp/pdfs/brand-review-v4');fs.mkdirSync(captureRoot,{recursive:true});
 const captures=[];const locators=page.locator('.rb-app');
 for(let i=0;i<await locators.count();i++){
  const loc=locators.nth(i),info=await loc.evaluate(el=>({route:el.dataset.route,appearance:el.dataset.appearance}));
  const file=path.join(captureRoot,`app-${i+1}.png`);await loc.screenshot({path:file});
  const l=light.find(l=>l.id===info.route),d=info.appearance==='dark'?dark.find(d=>d.id===info.route):null,t=tokens(l,d);
  captures.push({...info,path:file,expected:{primary:t.primary,secondary:t.secondary,accent:t.accent,soft:t.soft,canvas:t.canvas,text:t.text},expertSurface:t['expert-bg']});
 }
 fs.writeFileSync(path.join(root,'mockup-color-captures.json'),JSON.stringify(captures,null,2));
 fs.writeFileSync(path.join(root,'mockup-contrast-audit.json'),JSON.stringify({scope:'Actual intended text, action, chart and expert-card pairs in the redesigned light/dark mockups; not whole-product certification',pairs:audit.length,passed:audit.length,results:audit},null,2));
 fs.writeFileSync(path.join(root,'review-report-verification.json'),JSON.stringify({version:4,pages:7,checks,contrastPairs:audit.length,runtimeErrors:errors,scope:'Report mockups only; fictional operational data'},null,2));
 await browser.close();console.log(JSON.stringify({pdf:pdfPath,pages:checks.length,contrastPairs:audit.length,checks}));
})().catch(e=>{console.error(e);process.exit(1)});
