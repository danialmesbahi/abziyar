const { chromium } = require('playwright'); const path=require('path'), fs=require('fs');
const HF=process.argv[2], OUT=process.argv[3];
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:2400,height:1400},deviceScaleFactor:2});
await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await p.goto('file://'+path.join(HF,'out','final-ui-all.full.html'));
await p.addStyleTag({content:`@font-face{font-family:"Vazirmatn";src:url("file://${path.join(HF,'..','ds','project','fonts','Vazirmatn-Variable.woff2')}") format("woff2");font-weight:100 900}`});
await p.evaluate(t=>document.querySelector(`[data-t="${t}"]`).click(),'day');
await p.addStyleTag({content:'.topbar{display:none!important} [data-note]::after,[data-note]::before{display:none!important} .badge,.leader{display:none!important} html,body,.pg,.flow,.boards,.fit,.board,.board-body{background:transparent!important;border-color:transparent!important;box-shadow:none!important} .board-head{visibility:hidden} .phone{box-shadow:0 0 0 1px var(--border),0 0 0 9px #0B1220,0 0 0 10px #2a3445!important} .desk{box-shadow:0 0 0 1px var(--border)!important}'});
await p.evaluate(()=>document.fonts.ready);
const flows=await p.evaluate(()=>[...document.querySelectorAll('.flow')].map(s=>s.id.slice(2)).filter(x=>x!=='home'));
const meta=[];
for(const f of flows){await p.evaluate(f=>{location.hash=f},f); await p.waitForTimeout(300);
 const head=await p.evaluate(()=>{const s=document.querySelector('.flow:not([hidden])');const h=s.querySelector('.flow-head');
  const facts={};h.querySelectorAll('.facts > div').forEach(d=>facts[d.querySelector('dt').textContent]=d.querySelector('dd').textContent);
  return {code:h.querySelector('.code').textContent,name:h.querySelector('h2').textContent,intro:(h.querySelector('.intro')||{}).textContent||'',facts};});
 const boards=await p.locator('.flow:not([hidden]) .board').all(); const bl=[];
 for(let i=0;i<boards.length;i++){const bh=await boards[i].evaluate(b=>({id:b.querySelector('.board-head .id').textContent,name:b.querySelector('.board-head .name').textContent,meta:(b.querySelector('.board-head .meta')||{}).textContent||''}));
  const devs=await boards[i].locator('.dwrap, .phone').all(); bh.devs=[];
  for(let j=0;j<devs.length;j++){const cls=await devs[j].evaluate(d=>d.className+(d.closest('.dwrap')&&!d.classList.contains('dwrap')?' inner':'')); if(cls.includes('inner'))continue;
    const fn=`${f}_${i+1}_${j}.png`; await devs[j].scrollIntoViewIfNeeded(); await p.waitForTimeout(30); const bb=await devs[j].boundingBox(); const m=cls.includes('dwrap')?2:11;
    await p.screenshot({path:path.join(OUT,fn),omitBackground:true,clip:{x:bb.x-m,y:bb.y-m,width:bb.width+2*m,height:bb.height+2*m}}); bh.devs.push({file:fn,cls,w:bb.width,h:bb.height});}
  bl.push(bh);}
 meta.push({flow:f,...head,boards:bl});}
fs.writeFileSync(path.join(OUT,'meta.json'),JSON.stringify(meta,null,1)); await b.close();})();
