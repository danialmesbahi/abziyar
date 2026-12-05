// node shoot2.js <day|night> <outdir> <dpr>  device+badges clip per board, notes json
const { chromium } = require('playwright'); const path=require('path'), fs=require('fs');
const HF=path.join(__dirname,'..','ui','hf'); const FONT=path.join(HF,'..','ds','project','fonts','Vazirmatn-Variable.woff2');
const [theme,out,sc]=process.argv.slice(2);
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1500,height:1100},deviceScaleFactor:+sc});
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
await p.goto('file://'+path.join(HF,'out','final-ui-all.full.html'));
await p.addStyleTag({content:`@font-face{font-family:"Vazirmatn";src:url("file://${FONT}") format("woff2");font-weight:100 900}`});
await p.evaluate(t=>document.querySelector(`[data-t="${t}"]`).click(),theme);
await p.addStyleTag({content:'.topbar{display:none!important} .board .notes{visibility:hidden!important}'});
await p.evaluate(()=>document.fonts.ready);
fs.mkdirSync(out,{recursive:true});
const flows=await p.evaluate(()=>[...document.querySelectorAll('.flow')].map(s=>s.id.slice(2)).filter(x=>x!=='home'));
const meta={};
for(const f of flows){await p.evaluate(f=>{location.hash=f},f); await p.waitForTimeout(250);
 const boards=await p.locator('.flow:not([hidden]) .board').all(); meta[f]=[];
 for(let i=0;i<boards.length;i++){ await boards[i].scrollIntoViewIfNeeded(); await p.waitForTimeout(40);
  const info=await boards[i].evaluate(bd=>{const R=e=>e.getBoundingClientRect();
   const els=[...bd.querySelectorAll('.phone.dev, .dwrap, .tablet, .badge, .leader')].filter(e=>!e.closest('.notes')&&R(e).width>0);
   let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; els.forEach(e=>{const r=R(e);x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);x1=Math.max(x1,r.right);y1=Math.max(y1,r.bottom)});
   const notes=[...bd.querySelectorAll('.notes .note')].map(n=>({n:(n.querySelector('h3 .n')||{}).textContent||'',title:[...n.querySelector('h3').childNodes].filter(c=>!(c.classList&&c.classList.contains('n'))).map(c=>c.textContent).join('').trim(),
     html:[...n.children].filter(c=>c.tagName==='P').map(c=>c.innerHTML).join('<br>'),tags:[...n.querySelectorAll('.tag')].map(t=>t.textContent)}));
   const h=bd.querySelector('.board-head');
   return {kind:bd.className.replace('board','').trim(),id:h.querySelector('.id').textContent,name:h.querySelector('.name').textContent,meta:(h.querySelector('.meta')||{}).textContent||'',
     bg:getComputedStyle(bd).backgroundColor,clip:{x:x0-14,y:y0-14,width:x1-x0+28,height:y1-y0+28},notes};});
  const fn=`${f}_${i+1}.jpg`; await p.screenshot({path:path.join(out,fn),type:'jpeg',quality:84,clip:info.clip});
  meta[f].push({...info,file:fn});}
 console.log(f,boards.length);}
fs.writeFileSync(path.join(out,'meta.json'),JSON.stringify(meta,null,1)); await b.close();})();
