// Convert the downloaded Claude Design source into a portable static document.
// Evaluate only its reviewed, pure data/symbol builder in an isolated context.
const fs=require('fs'),path=require('path'),vm=require('vm');
const {chromium}=require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const source=fs.readFileSync(path.join(__dirname,'claude-design-original.dc.html'),'utf8');
const logic=source.match(/<script type="text\/x-dc" data-dc-script>([\s\S]*?)<\/script>/)[1];
const context={encodeURIComponent,console:{log(){}}};vm.createContext(context);
const data=vm.runInContext('class DCLogic{};'+logic+'; new Component().renderVals()',context,{timeout:2000});
fs.writeFileSync(path.join(__dirname,'claude-design-data.json'),JSON.stringify(data,(key,val)=>typeof val==='function'?undefined:val,2));
const template=source.match(/<x-import[^>]*>([\s\S]*?)<\/x-import>/)[1];
const helmet=source.match(/<helmet>([\s\S]*?)<\/helmet>/)[1];
function value(expr,ctx){return expr.trim().split('.').reduce((o,k)=>o==null?undefined:o[k],ctx)}
function subst(text,ctx){return text.replace(/\{\{([\s\S]*?)\}\}/g,(_,x)=>{const v=value(x,ctx);return v==null?'':String(v)})}
async function main(){
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 const html=await page.evaluate(({template,data})=>{
   const host=document.createElement('div');host.innerHTML=template;
   function val(expr,ctx){return expr.trim().split('.').reduce((o,k)=>o==null?undefined:o[k],ctx)}
   function sub(s,ctx){return s.replace(/\{\{([\s\S]*?)\}\}/g,(_,x)=>{const v=val(x,ctx);return v==null?'':String(v)})}
   function render(node,ctx){
     if(node.nodeType===3)return document.createTextNode(sub(node.textContent,ctx));
     if(node.nodeType!==1)return document.createTextNode('');
     const tag=node.tagName.toLowerCase();
     if(tag==='sc-for'){
       const f=document.createDocumentFragment(),key=node.getAttribute('as'),expr=node.getAttribute('list').replace(/^\{\{|\}\}$/g,'');
       for(const item of val(expr,ctx)||[]){const c={...ctx,[key]:item};for(const child of node.childNodes)f.append(render(child,c));}return f;
     }
     if(tag==='sc-if'){
       const expr=node.getAttribute('value').replace(/^\{\{|\}\}$/g,'');const f=document.createDocumentFragment();
       if(val(expr,ctx))for(const child of node.childNodes)f.append(render(child,ctx));return f;
     }
     const out=document.createElement(tag);
     for(const attr of node.attributes){if(attr.name.startsWith('on')||attr.name.startsWith('hint-'))continue;out.setAttribute(attr.name,sub(attr.value,ctx));}
     for(const child of node.childNodes)out.append(render(child,ctx));return out;
   }
   const output=document.createElement('main');for(const node of host.childNodes)output.append(render(node,data));
   let i=0;for(const section of output.querySelectorAll('main>section')){section.classList.add('slide');section.id='slide-'+(++i)}
   return output.innerHTML;
 },{template,data});
 const css=`*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#34322e;font-family:Tahoma,Arial,sans-serif}section.slide{width:1920px;height:1080px;overflow:hidden;margin:28px auto;position:relative;break-after:page;page-break-after:always}section.slide *{flex-shrink:0}nav.tools{position:sticky;top:0;z-index:99;background:#181e1b;color:#fff;padding:13px 24px;display:flex;direction:rtl;gap:20px;align-items:center;font:14px Tahoma}nav.tools a{color:#fff;text-decoration:none}nav.tools b{margin-left:auto}nav.tools button{background:#eee8d8;border:0;padding:9px 17px;font:inherit;cursor:pointer}.slide a{cursor:pointer}@media screen and (max-width:1950px){section.slide{zoom:.78}}@media screen and (max-width:1500px){section.slide{zoom:.65}}@media screen and (max-width:1250px){section.slide{zoom:.5}}@media screen and (max-width:980px){section.slide{zoom:.38}}@media screen and (max-width:750px){section.slide{zoom:.28}}@media screen and (max-width:550px){section.slide{zoom:.20}}@page{size:508mm 285.75mm;margin:0}@media print{body{background:white}nav.tools{display:none}section.slide{margin:0;zoom:1!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}section.slide:last-child{break-after:auto;page-break-after:auto}}`;
 const js=`document.querySelectorAll('a').forEach(a=>{const t=a.textContent.trim();const n=parseInt(t.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));if(n>=1&&n<=45)a.href='#slide-'+(n+2)});document.querySelector('#print-deck').onclick=()=>window.print();document.querySelectorAll('input').forEach(el=>el.addEventListener('input',()=>{const q=el.value.toLowerCase();document.querySelectorAll('a').forEach(a=>a.style.display=a.textContent.toLowerCase().includes(q)?'':'none')}));`;
 const final='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>کاتالوگ نام و هویت | Claude Design</title>'+helmet+'<style>'+css+'</style></head><body><nav class="tools"><b>Claude Design · ۴۵ نام / نسخهٔ قابل ارائه</b><a href="#slide-2">فهرست</a><a href="#slide-48">برگهٔ ارزیابی</a><button id="print-deck">چاپ / PDF</button></nav>'+html+'<script>'+js+'</script></body></html>';
 fs.writeFileSync(path.join(__dirname,'claude-design-catalog.html'),final);
 console.log(JSON.stringify({brands:data.brands.length,pages:data.pages.length,output:'claude-design-catalog.html'}));
 await browser.close();
}main();
