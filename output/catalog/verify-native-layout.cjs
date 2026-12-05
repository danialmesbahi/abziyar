// Offline rendering of the native layout, with the supplied local assets embedded.
const fs=require('fs'),path=require('path');
const {chromium}=require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const root=__dirname;
 let source=fs.readFileSync(path.join(root,'native-complete-static.dc.html'),'utf8');
 const uri=(p,mime)=>'data:'+mime+';base64,'+fs.readFileSync(p).toString('base64');
 source=source.replace(/src="uploads\/handoff-batch-\d+\/assets\/([^/]+)\/([^"?]+)"/g,(_,folder,name)=>`src="${uri(path.join(root,'identity-assets',folder,name),name.endsWith('.svg')?'image/svg+xml':'image/jpeg')}"`);
 source=source.replace(/url\('uploads\/handoff-batch-01\/fonts\/vazirmatn\/[^']+'\)/g,`url('${uri(path.join(root,'fonts/vazirmatn/Vazirmatn[wght].ttf'),'font/ttf')}')`);
 const helmet=source.match(/<helmet>([\s\S]*?)<\/helmet>/)[1];
 const sections=source.match(/<section\b[\s\S]*?<\/section>/g);
 if(sections.length!==48)throw Error('Not 48 static sections');
 const css=`*{box-sizing:border-box}html,body{margin:0}body{background:#35332f}main>section{width:1920px;height:1080px;margin:20px auto;overflow:hidden;position:relative;break-after:page;scroll-margin-top:64px}main>section:last-child{break-after:auto}.catalog-tools{position:sticky;top:0;z-index:999;background:#243b34;color:white;display:flex;align-items:center;gap:24px;padding:14px 28px;direction:rtl;font:14px Tahoma}.catalog-tools a{color:white;text-decoration:none}.catalog-tools button{font:inherit;padding:7px 14px;cursor:pointer;border:0;background:#eee9dd}.catalog-tools b{margin-left:auto}@media screen and (max-width:1960px){main>section{zoom:.85}}@media screen and (max-width:1700px){main>section{zoom:.72}}@media screen and (max-width:1450px){main>section{zoom:.62}}@media screen and (max-width:1250px){main>section{zoom:.52}}@media screen and (max-width:1050px){main>section{zoom:.42}}@media screen and (max-width:850px){main>section{zoom:.33}}@media screen and (max-width:650px){main>section{zoom:.25}}@media screen and (max-width:500px){main>section{zoom:.18}.catalog-tools{font-size:11px;gap:12px;padding:10px}}@page{size:508mm 285.75mm;margin:0}@media print{body{background:white}.catalog-tools{display:none}main>section{margin:0;zoom:1!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}}`;
 const doc=`<!doctype html><html lang="fa"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>کاتالوگ نام و هویت · ۴۵ مطالعه</title>${helmet}<style>${css}</style></head><body><nav class="catalog-tools"><b>کاتالوگ نام و هویت · ۴۵ مطالعه</b><a href="#slide-2">فهرست نام‌ها</a><a href="#slide-48">برگهٔ ارزیابی</a><button id="catalog-print">چاپ / PDF</button></nav><main>${sections.map((s,i)=>s.replace('<section ',`<section id="slide-${i+1}" `)).join('\n')}</main><script>document.querySelectorAll('[data-goto]').forEach(el=>el.onclick=()=>document.querySelector('#slide-'+(+el.dataset.goto+2)).scrollIntoView());document.querySelector('#catalog-print').onclick=()=>window.print()</script></body></html>`;
 fs.writeFileSync(path.join(root,'claude-layout-standalone.html'),doc);
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage({viewport:{width:1920,height:1120}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file:///'+path.join(root,'claude-layout-standalone.html').replaceAll('\\','/'));
 await page.evaluate(()=>document.fonts.ready);
 const images=await page.locator('img').evaluateAll(els=>({total:els.length,broken:els.filter(e=>!e.complete||!e.naturalWidth).map(e=>e.alt)}));
 await page.locator('[data-goto="11"]').click();
 const jump=await page.locator('#slide-13').evaluate(e=>Math.abs(e.getBoundingClientRect().top)<120);
 if(!jump)throw Error('Index link did not scroll to Abzidar');
 await page.emulateMedia({media:'print'});
 const out=path.join(root,'../../tmp/pdfs/native-layout-review');fs.mkdirSync(out,{recursive:true});
 for(const i of [1,2,3,13,14,15,47,48])await page.locator('#slide-'+i).screenshot({path:path.join(out,'page-'+i+'.png')});
 fs.writeFileSync(path.join(out,'inspection.json'),JSON.stringify({pages:sections.length,images,errors},null,2));
 if(process.argv.includes('--deliver')){
  fs.writeFileSync(path.join(root,'claude-design-catalog-final.html'),doc);
  await page.pdf({path:path.join(root,'../pdf/shrimp-brand-catalog-visual.pdf'),printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false});
 }
 console.log(JSON.stringify({pages:sections.length,images,indexJump:jump,errors,delivered:process.argv.includes('--deliver')}));
 if(images.broken.length||errors.length)process.exitCode=1;
 await browser.close();
})();
