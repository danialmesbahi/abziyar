const path = require('path');
const fs = require('fs');
const { chromium } = require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  const page=await browser.newPage({viewport:{width:1700,height:1120},deviceScaleFactor:1});
  await page.goto('file:///'+path.join(__dirname,'brand-catalog.html').replaceAll('\\','/'));
  await page.emulateMedia({media:'print'});
  const checks=await page.evaluate(()=>Array.from(document.querySelectorAll('.page')).map((p,i)=>({page:i+1,id:p.id,w:p.offsetWidth,h:p.offsetHeight,scrollWidth:p.scrollWidth,scrollHeight:p.scrollHeight})));
  fs.mkdirSync(path.resolve(__dirname,'../../tmp/pdfs/catalog-local'),{recursive:true});
  fs.writeFileSync(path.resolve(__dirname,'../../tmp/pdfs/catalog-local/dom-checks.json'),JSON.stringify(checks,null,2));
  for(const id of ['cover','guide','n1','n3','n11','n12','n13','n40','score']){
    await page.locator('#'+id).screenshot({path:path.resolve(__dirname,'../../tmp/pdfs/catalog-local/'+id+'.png')});
  }
  fs.mkdirSync(path.resolve(__dirname,'../pdf'),{recursive:true});
  await page.pdf({path:path.resolve(__dirname,'../pdf/shrimp-brand-catalog.pdf'),printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false});
  console.log(JSON.stringify({pages:checks.length,overflow:checks.filter(p=>p.scrollWidth>p.w+2||p.scrollHeight>p.h+2)}));
  await browser.close();
})();
