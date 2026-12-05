const { chromium } = require('playwright');
const fs=require('fs');const P='/work/ds/project';
const tokens=fs.readFileSync(P+'/tokens.css','utf8').replace('url("fonts/','url("file://'+P+'/fonts/');
const bundle=fs.readFileSync(P+'/components/bundle.css','utf8');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:60}});const res={};
for(const c of fs.readdirSync(P+'/components')){const f=`${P}/components/${c}/preview.html`;if(!fs.existsSync(f)||c==='Cover')continue;
let res2=0;for(const t of ['day','night']){let h=fs.readFileSync(f,'utf8').replace('<head>',`<head><style>${tokens}\n${bundle}</style>`).replace('<html ',`<html data-theme="${t}" `);
fs.writeFileSync('/tmp/m.html',h);await p.goto('file:///tmp/m.html');await p.evaluate(()=>document.fonts.ready);
const v=await p.evaluate(()=>{const s=document.querySelector('.az-stage');return Math.ceil(s.getBoundingClientRect().height)});res2=Math.max(res2,v);}
res[c]=res2;}
fs.writeFileSync('/work/ds/gen/heights.json',JSON.stringify(res,null,1));console.log(JSON.stringify(res));await b.close();})();
