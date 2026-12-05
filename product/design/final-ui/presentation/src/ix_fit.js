// fit each board slide: largest screen image + readable notes; then thumbnails on flow slides
function fitBoard(sec){const body=sec.querySelector('.bbody');const img=body.querySelector('.shot img');const notes=body.querySelector('.bnotes');
 const W=body.clientWidth,H=body.clientHeight,w=+img.dataset.w,h=+img.dataset.h,desk=body.classList.contains('k-desk');const GAP=48;
 const hasNotes=notes.children.length>0;
 let s=desk?Math.min(W*0.66/w,H/h):Math.min(1.12,H/h);
 for(let tries=0;tries<12;tries++){
  img.style.width=(w*s)+'px';img.style.height=(h*s)+'px';
  const nw=W-w*s-GAP; if(!hasNotes){notes.style.display='none';return;}
  const opts=nw>=1000?[[1,20,17],[2,20,15]]:[[1,20,15]];
  for(const [cols,f0,f1] of opts){notes.style.columnCount=cols; notes.style.width=Math.min(nw,cols===2?1280:660)+'px';
   for(let fs=f0;fs>=f1;fs-=0.5){notes.style.fontSize=fs+'px'; if(notes.scrollHeight<=H&&notes.scrollWidth<=notes.clientWidth+1) return;}}
  s*=0.93;}
}
function fitThumbs(t){const tw=t.querySelector('.tw');const avail=t.clientHeight-4;const imgs=[...t.querySelectorAll('img')];
 const set=h=>imgs.forEach(i=>{i.style.height=h+'px';i.style.width=(i.dataset.ar*h)+'px';i.parentElement.style.width=Math.max(i.dataset.ar*h,150)+'px'});let lo=60,hi=520;
 while(lo<hi){const m=Math.ceil((lo+hi+1)/2);set(m);if(tw.offsetHeight<=avail&&tw.scrollWidth<=tw.clientWidth+1)lo=m;else hi=m-1;}set(lo);}
function fitAll(){document.querySelectorAll('section.board').forEach(fitBoard);document.querySelectorAll('.thumbs').forEach(fitThumbs);document.body.dataset.fit='1';}
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{ if(document.readyState==='complete') fitAll(); else window.addEventListener('load',fitAll); });
