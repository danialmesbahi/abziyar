const fs=require('fs');
const path=require('path');
const {execFileSync}=require('child_process');
const {pathToFileURL}=require('url');
const {chromium}=require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=__dirname;
const dark=JSON.parse(fs.readFileSync(path.join(root,'dark-palettes.json'),'utf8')).routes;
const light=JSON.parse(fs.readFileSync(path.join(root,'palette.json'),'utf8')).alternatives;

function luminance(hex){
 const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
 return v.reduce((a,n,i)=>a+n*[.2126,.7152,.0722][i],0);
}
function contrast(a,b){const [lo,hi]=[luminance(a),luminance(b)].sort((x,y)=>x-y);return(hi+.05)/(lo+.05);}
const audit=[];
function check(p,fg,bg,minimum){const ratio=contrast(p[fg],p[bg]);audit.push({route:p.id,foregroundRole:fg,backgroundRole:bg,foreground:p[fg],background:p[bg],ratio,minimum,passed:ratio>=minimum});}
for(const p of dark){
 for(const bg of ['canvas','surface','card']){
  check(p,'text',bg,7);check(p,'muted',bg,7);
  check(p,'primary',bg,4.5);check(p,'secondary',bg,4.5);
  check(p,'border-control',bg,3);
 }
 check(p,'primary','selected',4.5);
 for(const state of ['primary','primary-hover','primary-pressed'])check(p,'on-primary',state,4.5);
 check(p,'on-primary','accent',4.5);
}
const failed=audit.filter(a=>!a.passed);
if(failed.length)throw new Error('Dark contrast failure: '+JSON.stringify(failed));

const css=`
.dark-comparison{color:#172D32}
.dark-comparison .route-story{min-height:0;margin:10px 0 12px}
.dark-key .paint{height:38px}.dark-key{margin-top:12px}
.comparison-pair{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:19px}
.compare-label{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:10px;color:#3C5056;margin-bottom:8px}
.compare-label strong{font-size:13px;color:#172D32}
.comparison-pair .app-window{height:374px}
.comparison-pair .app-body{grid-template-columns:94px 1fr;height:323px}
.comparison-pair .app-top{gap:14px;padding:0 14px}
.comparison-pair .app-top>strong{font-size:21px}
.comparison-pair .app-top .user{font-size:9px}
.comparison-pair .app-content{padding:12px}
.comparison-pair .sidebar{padding:16px 6px}
.comparison-pair .sidebar>span{padding:6px 8px}
.comparison-pair .sidebar .selected{border-inline-start:2px solid currentColor}
.comparison-pair .readings{gap:8px}
.comparison-pair .readings>div{padding:8px 9px}
.comparison-pair .activity{padding:8px}
.comparison-pair .activity-row{gap:5px;grid-template-columns:30px 1fr 1fr}
.comparison-pair .app-window[data-theme="dark"]{background:var(--ui-canvas);color:var(--ui-text);border-color:var(--ui-border)}
.comparison-pair [data-theme="dark"] .app-top,.comparison-pair [data-theme="dark"] .sidebar{background:var(--ui-surface);border-color:var(--ui-border)}
.comparison-pair [data-theme="dark"] .readings>div,.comparison-pair [data-theme="dark"] .activity{background:var(--ui-card);border-color:var(--ui-border)}
.comparison-pair [data-theme="dark"] .app-top .user,.comparison-pair [data-theme="dark"] .sidebar>span,.comparison-pair [data-theme="dark"] .sidebar>small,.comparison-pair [data-theme="dark"] .app-breadcrumb,.comparison-pair [data-theme="dark"] .app-title p,.comparison-pair [data-theme="dark"] .readings>div>span,.comparison-pair [data-theme="dark"] .readings>div>small,.comparison-pair [data-theme="dark"] .activity-row{color:var(--ui-muted)}
.comparison-pair [data-theme="dark"] .sidebar .selected{color:var(--ui-primary);background:var(--ui-selected)}
.comparison-pair [data-theme="dark"] .app-title h3{color:var(--ui-text)}
.comparison-pair [data-theme="dark"] .primary-action{background:var(--ui-primary);color:var(--ui-on-primary)}
.comparison-pair [data-theme="dark"] .activity-row{border-color:var(--ui-border)}
.comparison-pair [data-theme="dark"] .app-top>strong,.comparison-pair [data-theme="dark"] .activity-head>span{color:var(--ui-primary)}
.comparison-note{font-size:11px;color:#3C5056;margin-top:13px}
`;

(async()=>{
 // Always rebuild the four light pages from their editable source before adding comparisons.
 execFileSync(process.execPath,[path.join(root,'build-review-report-v2.cjs')],{stdio:'pipe'});
 const htmlPath=path.join(root,'brand-review-short.html');
 const pdfPath=path.resolve(root,'../pdf/shrimp-brand-review-short.pdf');
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage({viewport:{width:1200,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(htmlPath).href,{waitUntil:'load'});
 await page.evaluate(()=>document.fonts.ready);
 await page.addStyleTag({content:css});
 await page.evaluate(({dark,light})=>{
  const bases=[...document.querySelectorAll('.color-sheet')];
  const keyRoles=[['primary','رنگ اصلی','نام برند و دکمه‌ها'],['secondary','رنگ دوم','جزئیات همراه'],['canvas','زمینهٔ تیره','فضای پنل'],['surface','سطح میانی','نوار بالا و منو'],['card','سطح کارت','کارت و جدول'],['text','نوشتهٔ روشن','متن و عددها']];
  bases.forEach((base,i)=>{
   const d=dark[i],l=light[i];
   const sheet=document.createElement('section');sheet.className='sheet dark-comparison';sheet.dir='rtl';sheet.dataset.route=d.id;
   sheet.innerHTML=`<header class="head"><div><p class="eyebrow">همین ترکیب در حالت روشن و دارک</p><h1>${d.title}</h1></div><span class="date">مهر ۱۴۰۵</span></header>
    <p class="route-story">${d.story}</p>
    <div class="palette-key dark-key">${keyRoles.map(([key,label,use])=>`<div class="color-key"><div class="paint" style="background:${d[key]}"></div><div class="color-name">${label}<code dir="ltr">${d[key]}</code></div><div class="usage">${use}</div></div>`).join('')}</div>
    <div class="comparison-pair"><section class="comparison-case dark-case"><div class="compare-label"><strong>دارک</strong><span>همان گزارش روزانه</span></div></section><section class="comparison-case light-case"><div class="compare-label"><strong>روشن</strong><span>همان گزارش روزانه</span></div></section></div>
    <p class="comparison-note">سربرگ چاپی را روشن نگه داشتم؛ این مقایسه برای ظاهر پنل است. نام مزرعه و عددها فرضی‌اند.</p>
    <footer><span>مقایسهٔ روشن و دارک / ${d.title}</span><span></span></footer>`;
   const lightApp=base.querySelector('.app-window').cloneNode(true);lightApp.dataset.theme='light';
   ['primary','secondary','accent','soft','paper','ink'].forEach(k=>lightApp.style.setProperty('--'+k,l[k]));
   const darkApp=base.querySelector('.app-window').cloneNode(true);darkApp.dataset.theme='dark';
   const map={primary:'primary',secondary:'secondary',accent:'accent',soft:'selected',paper:'canvas',ink:'text'};
   Object.entries(map).forEach(([property,key])=>darkApp.style.setProperty('--'+property,d[key]));
   Object.entries(d).filter(([key,value])=>typeof value==='string'&&value.startsWith('#')).forEach(([key,value])=>darkApp.style.setProperty('--ui-'+key,value));
   darkApp.style.setProperty('--ui-border',d['border-decorative']);
   sheet.querySelector('.dark-case').appendChild(darkApp);sheet.querySelector('.light-case').appendChild(lightApp);
   base.after(sheet);
  });
  [...document.querySelectorAll('.sheet')].forEach((sheet,i)=>{
   const persian=n=>String(n).replace(/[0-9]/g,n=>'۰۱۲۳۴۵۶۷۸۹'[Number(n)]);
   sheet.querySelector('footer>span:last-child').textContent=persian(i+1)+' از ۷';
  });
  document.querySelector('.color-intro>p').textContent='برای رنگ هم سه ترکیب را کنار هم گذاشتم. در صفحه‌های بعد، اجرای هر کدام را روی سربرگ و در پنل، با حالت روشن و دارک می‌بینیم.';
 },{dark,light});
 await page.emulateMedia({media:'print'});
 const checks=await page.evaluate(()=>[...document.querySelectorAll('.sheet')].map((sheet,index)=>{
  const rect=sheet.getBoundingClientRect();const footer=sheet.querySelector('footer').getBoundingClientRect();
  const last=sheet.querySelector('.intro-note,.comparison-note,.executions').getBoundingClientRect();
  const overflows=[...sheet.querySelectorAll('*')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&(r.left<rect.left-.5||r.right>rect.right+.5||r.bottom>rect.bottom+.5)}).map(el=>el.className);
  const apps=[...sheet.querySelectorAll('.app-window')].map(app=>({theme:app.dataset.theme||'light',contentGap:app.getBoundingClientRect().bottom-app.querySelector('.activity').getBoundingClientRect().bottom}));
  const computedDark=sheet.querySelector('[data-theme="dark"]');
  const applied=computedDark?{
   canvas:getComputedStyle(computedDark).backgroundColor,
   surface:getComputedStyle(computedDark.querySelector('.app-top')).backgroundColor,
   card:getComputedStyle(computedDark.querySelector('.readings>div')).backgroundColor,
   text:getComputedStyle(computedDark.querySelector('.readings strong')).color,
   action:getComputedStyle(computedDark.querySelector('.primary-action')).backgroundColor,
   actionText:getComputedStyle(computedDark.querySelector('.primary-action')).color,
   selected:getComputedStyle(computedDark.querySelector('.selected')).backgroundColor
  }:null;
  return {page:index+1,route:sheet.dataset.route||null,footerGap:footer.top-last.bottom,overflows,apps,applied};
 }));
 const toRgb=hex=>'rgb('+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(', ')+')';
 for(const c of checks){
  if(c.overflows.length||c.footerGap<10||c.apps.some(a=>a.contentGap<6))throw new Error('Layout failure: '+JSON.stringify(c));
  if(c.applied){
   const d=dark.find(d=>d.id===c.route);const mapping={canvas:'canvas',surface:'surface',card:'card',text:'text',action:'primary',actionText:'on-primary',selected:'selected'};
   for(const [key,token] of Object.entries(mapping))if(c.applied[key]!==toRgb(d[token]))throw new Error('Applied color mismatch: '+JSON.stringify(c));
  }
 }
 if(checks.length!==7||errors.length)throw new Error(JSON.stringify({checks,errors}));
 fs.writeFileSync(htmlPath,await page.content());
 await page.pdf({path:pdfPath,printBackground:true,preferCSSPageSize:true,tagged:true,displayHeaderFooter:false});
 fs.writeFileSync(path.join(root,'dark-contrast-audit.json'),JSON.stringify({scope:'Specified sRGB dark UI color pairs only; not whole-product conformance or field testing',pairs:audit.length,passed:audit.length,results:audit},null,2));
 const tokenCss=dark.map(d=>'/* '+d.title+' */\n[data-palette="'+d.id+'"][data-appearance="dark"] {\n'+Object.entries(d).filter(([k,v])=>typeof v==='string'&&v.startsWith('#')).map(([k,v])=>'  --shrimp-'+k+': '+v+';').join('\n')+'\n}').join('\n\n');
 fs.writeFileSync(path.join(root,'dark-color-tokens.css'),tokenCss+'\n');
 fs.writeFileSync(path.join(root,'review-report-verification.json'),JSON.stringify({version:3,pages:7,checks,darkContrastPairs:audit.length,runtimeErrors:errors,scope:'Local print rendering and specified dark color pairs; hypothetical farm data'},null,2));
 await browser.close();console.log(JSON.stringify({pdf:pdfPath,pages:checks.length,darkPairs:audit.length,checks}));
})().catch(e=>{console.error(e);process.exit(1)});
