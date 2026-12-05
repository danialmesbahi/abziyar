// Assemble already-designed assets; no image generation or logo design here.
const fs=require('fs'),path=require('path');
const {chromium}=require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=__dirname;
const manifest=JSON.parse(fs.readFileSync(path.join(base,'identity-assets/manifest.json'),'utf8'));
const uri=(filename,mime)=>'data:'+mime+';base64,'+fs.readFileSync(filename).toString('base64');
(async()=>{
 const assets=manifest.map(n=>{
   const dir=path.join(base,'identity-assets',n.folder),photo=path.join(dir,'mockup.jpg');
   return {...n,photo:fs.existsSync(photo)?uri(photo,'image/jpeg'):null,
     pattern:uri(path.join(dir,'pattern.svg'),'image/svg+xml'),
     appIcon:uri(path.join(dir,'app-icon.svg'),'image/svg+xml'),
     construction:uri(path.join(dir,'construction.svg'),'image/svg+xml')};
 });
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage({viewport:{width:1700,height:1120}});
 await page.setContent(fs.readFileSync(path.join(base,'brand-catalog.html'),'utf8'));
 const count=await page.evaluate(assets=>{
   let count=0;
   for(const n of assets){
     if(!n.photo)continue;
     const board=document.querySelector('#n'+n.index),app=board.querySelector('.applications');
     const mark=board.querySelector('.hero-mark svg').outerHTML;
     app.classList.add('photo-applications');
     app.innerHTML=`<div class="photo-hero"><img src="${n.photo}" alt="موکاپ تصویری هویت ${n.fa}"></div><div class="asset-strip"><div class="asset-pattern"><img src="${n.pattern}" alt="پترن آمادهٔ ${n.fa}"><span>پترن / فایل وکتور مستقل</span></div><div class="asset-sizes"><div>${[32,24,16].map(s=>`<span>${mark.replace('class="mark ','style="width:'+s+'px;height:'+s+'px" class="mark ')}<small>${s}px</small></span>`).join('')}</div><b>بررسی اندازهٔ کوچک / تک‌رنگ</b><small>فایل اصلی و مرجع ساخت در بستهٔ همراه</small></div><div class="asset-build"><img src="${n.construction}" alt="شبکهٔ مرجع ساخت"><span>تناسبات و فضای محافظ<br>اتودِ قابل ویرایش</span></div></div>`;
     count++;
   }
   const labels=document.querySelectorAll('.cover-meta');labels.forEach(el=>el.innerHTML+=' · موکاپ‌های تصویری');
   return count;
 },assets);
 let fontCSS='';
 const fontDefs=[['vazirmatn','Vazirmatn',100,900],['lalezar','Lalezar',400,400],['amiri','Amiri',700,700],['notokufiarabic','Noto Kufi Arabic',100,900]];
 for(const [dir,name,min,max] of fontDefs){
  const folder=path.join(base,'fonts',dir);if(!fs.existsSync(folder))continue;
  const filename=fs.readdirSync(folder).find(f=>f.endsWith('.ttf'));if(!filename)continue;
  fontCSS+=`@font-face{font-family:'${name}';src:url('${uri(path.join(folder,filename),'font/ttf')}') format('truetype');font-weight:${min===max?min:min+' '+max};font-style:normal;font-display:block;}`;
 }
 const css=`${fontCSS}body{font-family:'Vazirmatn',Tahoma,Arial,sans-serif}.identity h1{font-family:'Vazirmatn',Tahoma,sans-serif;font-weight:800}.board:nth-of-type(4n+1) .identity h1{font-family:'Lalezar','Vazirmatn',Tahoma,sans-serif;font-weight:400;font-size:61px}.board:nth-of-type(4n+2) .identity h1{font-family:'Noto Kufi Arabic','Vazirmatn',Tahoma,sans-serif;font-weight:800;font-size:48px}.board:nth-of-type(4n+3) .identity h1{font-family:'Amiri','Vazirmatn',Tahoma,sans-serif;font-weight:700;font-size:64px}.concept{font-size:15px;line-height:2.15}.photo-applications{grid-template-columns:1fr;grid-template-rows:655px 115px;gap:22px}.photo-hero{display:flex;align-items:center;justify-content:center;background:#e4e1d8;border-radius:3px}.photo-hero>img{width:100%;height:100%;object-fit:contain}.asset-strip{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;overflow:hidden}.asset-strip>div{border:1px solid #0002;border-radius:3px;height:115px;position:relative;overflow:hidden}.asset-pattern img{width:100%;height:100%;object-fit:cover}.asset-pattern>span{position:absolute;bottom:0;right:0;background:var(--paper);font-size:9px;padding:5px 10px}.asset-sizes{padding:12px 14px}.asset-sizes>div{display:flex;align-items:center;gap:25px;color:#222;height:48px}.asset-sizes>div>span{display:flex;align-items:center;gap:5px}.asset-sizes small{font-size:8px;display:block}.asset-sizes b{font-size:10px;display:block;margin:6px 0}.asset-build{display:flex;align-items:center;gap:12px;padding:5px 10px}.asset-build img{height:99px;width:99px}.asset-build>span{font-size:10px;line-height:2}.cover h1{font-family:'Vazirmatn',Tahoma,sans-serif;font-weight:900}.identity .mono{margin-top:20px;padding-top:15px}.name-note{font-size:9px}.guide .intro{line-height:1.9}.guide p{line-height:1.85}.toc a{padding:5px 0}.closing .next{font-size:12px}.cover .cover-meta{line-height:2.2}@media print{.photo-applications{grid-template-rows:171.95mm 30.2mm;gap:5.8mm}.asset-strip>div{height:30.2mm}}`;
 await page.addStyleTag({content:css+`section.board .identity h1{font-family:Tahoma,Arial,sans-serif!important;font-size:56px!important;font-weight:700!important}.cover-meta{max-width:820px}.guide .note-box p{font-size:15px}`});
 await page.evaluate(assets=>{for(const n of assets){const card=document.querySelector('#n'+n.index+' .asset-sizes');card.insertAdjacentHTML('afterbegin',`<img src="${n.appIcon}" alt="آیکون اپ ${n.fa}" style="width:44px;height:44px;float:left;margin:0 0 4px 6px">`);card.querySelector('b').textContent='آیکون اپ / بررسی اندازهٔ کوچک';}},assets);
 await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(()=>document.querySelectorAll('.type-sample small').forEach(el=>el.textContent='جهت تایپ نمونه؛ لوگوتایپ نهایی نیست'));
 await page.evaluate(()=>document.querySelectorAll('.guide footer span').forEach(el=>{if(el.textContent.includes('Tahoma'))el.textContent='قلم‌های متن‌بازِ همراه: وزیرمتن، لاله‌زار، امیری، نوتو کوفی؛ مجوزها در بستهٔ منابع'}));
 const html=await page.content();
 fs.writeFileSync(path.join(base,'brand-catalog-visual.html'),html);
 await page.emulateMedia({media:'print'});
 await page.evaluate(()=>document.fonts.ready);
 const out=path.join(base,'../../tmp/pdfs/catalog-visual');fs.mkdirSync(out,{recursive:true});
 for(const id of ['cover','guide','n1','n11','n12','n13','score'])await page.locator('#'+id).screenshot({path:path.join(out,id+'.png')});
 if(process.argv.includes('--complete')&&count!==45)throw Error(`Only ${count}/45 photographic mockups exist`);
 const pdf=path.join(base,'../pdf/shrimp-brand-catalog-visual.pdf');
 await page.pdf({path:pdf,printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false});
 console.log(JSON.stringify({photographicBrandPages:count,totalPages:await page.locator('.page').count(),file:pdf}));
 await browser.close();
})();
