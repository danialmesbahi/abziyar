const fs=require('fs'),path=require('path');
const {chromium}=require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
const browser=await chromium.launch({headless:true,channel:'chrome'});
const page=await browser.newPage({viewport:{width:1200,height:1000},deviceScaleFactor:1});
await page.goto('file:///'+path.join(__dirname,'brand-catalog.html').replaceAll('\\','/'));
const names=JSON.parse(fs.readFileSync(path.join(__dirname,'names.json'),'utf8').replace(/^\uFEFF/,''));
const out=path.join(__dirname,'identity-assets');fs.mkdirSync(out,{recursive:true});
const palettes=await page.locator('.board').evaluateAll(els=>els.map(el=>({ink:el.style.getPropertyValue('--ink'),accent:el.style.getPropertyValue('--accent'),paper:el.style.getPropertyValue('--paper')})));
const marks=await page.locator('.board .hero-mark svg').evaluateAll(els=>els.map(el=>el.outerHTML));
const p=await browser.newPage({viewport:{width:1200,height:1000},deviceScaleFactor:1});
for(let i=0;i<names.length;i++){
 const n=names[i],c=palettes[i],prefix=String(i+1).padStart(2,'0')+'-'+n.latin.toLowerCase();
 const dir=path.join(out,prefix);fs.mkdirSync(dir,{recursive:true});
 const raw=fs.readFileSync(path.join(__dirname,'logos',prefix+'.svg'),'utf8');
 const mono=raw.replace(/stroke="#[^"]+"/,'stroke="#111111"').replace(/color="#[^"]+"/,'color="#111111"');
 fs.writeFileSync(path.join(dir,'mark.svg'),raw);fs.writeFileSync(path.join(dir,'mark-mono.svg'),mono);
 const pattern=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><defs><pattern id="p" width="120" height="100" patternUnits="userSpaceOnUse"><g transform="translate(35,20) scale(.5)" color="${c.ink}" fill="none" stroke="${c.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${raw.replace(/<svg[^>]*>|<\/svg>/g,'')}</g></pattern></defs><rect width="600" height="400" fill="${c.accent}"/><rect width="600" height="400" fill="url(#p)" opacity=".55"/></svg>`;
 fs.writeFileSync(path.join(dir,'pattern.svg'),pattern);
 await p.setContent(`<style>body{margin:0}.target{width:600px;height:400px}</style><div class="target">${pattern}</div>`);
 await p.locator('.target').screenshot({path:path.join(dir,'pattern.png')});
 await p.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:transparent;font-family:Tahoma,Arial,sans-serif;color:${c.ink}}.target{width:1200px;height:900px;background:${c.paper};padding:50px;display:flex;flex-direction:column;align-items:center;justify-content:center}.hero{width:310px;height:310px}.hero svg{width:100%;height:100%}h1{font-size:70px;margin:18px 0 6px}h2{font:48px Arial;margin:0}.desc{font-size:22px;direction:rtl;margin-top:22px}.swatches{display:flex;margin-top:40px;gap:15px}.swatches i{width:130px;height:50px}.num{position:absolute;left:40px;top:30px;font:18px Arial}</style><div class="target"><span class="num">${prefix}</span><div class="hero">${raw}</div><h1 dir="rtl">${n.fa}</h1><h2>${n.latin}</h2><div class="desc">مدیریت مزرعهٔ میگو</div><div class="swatches"><i style="background:${c.ink}"></i><i style="background:${c.accent}"></i><i style="background:${c.paper};border:1px solid #bbb"></i></div></div>`);
 await p.locator('.target').screenshot({path:path.join(dir,'identity-reference.png')});
 await p.setContent(`<style>html,body{margin:0;background:transparent}.target{width:600px;height:600px;padding:75px}.target svg{width:450px;height:450px}</style><div class="target">${raw}</div>`);
 await p.locator('.target').screenshot({path:path.join(dir,'mark.png'),omitBackground:true});
 const grid=Array.from({length:11},(_,k)=>`<path d="M${k*10} 0V100M0 ${k*10}H100"/>`).join('');
 const construction=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 140 140"><rect x="-20" y="-20" width="140" height="140" fill="#fbfaf5"/><g stroke="#c4c8be" stroke-width=".35">${grid}</g><g opacity=".9" color="#222222" fill="none" stroke="#222222" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${raw.replace(/<svg[^>]*>|<\/svg>/g,'')}</g><path d="M-10 0H-20M0-10V-20M100-10V-20M110 0h10M110 100h10M100 110v10M0 110v10M-10 100h-10" stroke="#b97a5a" stroke-width=".8"/><text x="-10" y="-12" font-family="Arial" font-size="4" fill="#6c726b">10u grid / optical adjustments</text></svg>`;
 fs.writeFileSync(path.join(dir,'construction.svg'),construction);
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(names.map((n,i)=>({...n,...palettes[i],folder:String(i+1).padStart(2,'0')+'-'+n.latin.toLowerCase(),status:'concept; not trademark-cleared'})),null,2));
console.log('Prepared 45 independent identity folders: SVG, mono, transparent PNG, reference, pattern, construction.');
await browser.close();})();
