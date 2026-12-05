const fs=require('fs'),path=require('path');
const {chromium}=require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const root=path.join(__dirname,'identity-assets');
 const names=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage({viewport:{width:512,height:512}});
 for(const n of names){
  const dir=path.join(root,n.folder);
  const mark=fs.readFileSync(path.join(dir,'mark.svg'),'utf8').replaceAll(n.ink,'#FFFFFF');
  const inner=mark.replace('<svg ','<svg x="76" y="76" width="360" height="360" ');
  const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${n.ink}"/>${inner}</svg>`;
  fs.writeFileSync(path.join(dir,'app-icon.svg'),icon);
  await page.setContent(`<style>html,body{margin:0;background:transparent}</style>${icon}`);
  await page.locator('body>svg').screenshot({path:path.join(dir,'app-icon.png'),omitBackground:true});
 }
 await browser.close(); console.log(JSON.stringify({appIcons:names.length}));
})();
