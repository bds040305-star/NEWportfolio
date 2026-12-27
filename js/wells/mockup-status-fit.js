(()=>{'use strict';
const page=document.getElementById('wf-page');if(!page)return;
const ns='http://www.w3.org/2000/svg';
const defs=document.createElementNS(ns,'svg');defs.setAttribute('aria-hidden','true');defs.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
defs.innerHTML='<filter id="wf-status-tint" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".96078"/><feFuncG type="linear" slope=".97255"/><feFuncB type="linear" slope=".96078"/></feComponentTransfer></filter><filter id="wf-status-login" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".93333"/><feFuncG type="linear" slope=".95294"/><feFuncB type="linear" slope=".93725"/></feComponentTransfer></filter>';
page.append(defs);
const icon='<svg viewBox="0 0 48 12" fill="currentColor" aria-hidden="true"><rect x="0" y="8" width="2.5" height="4" rx=".7"/><rect x="4" y="6" width="2.5" height="6" rx=".7"/><rect x="8" y="3" width="2.5" height="9" rx=".7"/><rect x="12" y="0" width="2.5" height="12" rx=".7"/><path d="M19 3.5a10 10 0 0 1 14 0l-1.5 1.5a8 8 0 0 0-11 0zm3 3a6 6 0 0 1 8 0l-1.5 1.5a4 4 0 0 0-5 0zm4 4-1.5-1.5a2 2 0 0 1 3 0z"/><rect x="35" y="2" width="11" height="8" rx="1.5" fill="none" stroke="currentColor"/><rect x="36.4" y="3.3" width="8.2" height="5.4" rx=".6"/><rect x="47" y="4.5" width="1" height="3" rx=".3"/></svg>';
const hero=page.querySelector('.wf-hero-phone-status');if(hero&&!hero.querySelector('svg'))hero.insertAdjacentHTML('beforeend',icon);
const items=[];
for(const img of page.querySelectorAll('.wf-source-canvas img[src*="cddf76cc904f32bf.webp"]')){
 const canvas=img.closest('.wf-source-canvas');if(!canvas||canvas.parentElement.id==='desktop-wells-section-0')continue; // reference cover already correct
 const cap=document.createElement('div');cap.className='wf-status-cap';cap.setAttribute('aria-hidden','true');
 const clone=document.createElement('img');clone.src=img.getAttribute('src');clone.alt='';
 const row=document.createElement('div');row.className='wf-status-cap__row';row.innerHTML='<span>9:41</span>'+icon;
 cap.append(clone,row);canvas.append(cap);canvas.classList.add('wf-status-standardized');items.push({img,canvas,cap});
}
// Responsive layout uses the same status-only artwork for upright phone mockups.
const upright='.wf-explore-phone>img,.wf-daily-care-phone,.wf-daily-journal-phone>img,.wf-photo-after>img,.wf-notifications-step>img,.wf-account-stage>img,.wf-account-phone>img,.wf-guide-phone>img';
for(const img of page.querySelectorAll('.wf-mobile-section :is('+upright+')')){
 const canvas=img.closest('.wf-section-frame');if(!canvas)continue;canvas.style.position='relative';
 const cap=document.createElement('div');cap.className='wf-status-cap';cap.setAttribute('aria-hidden','true');
 const clone=document.createElement('img');clone.src='assets/images/wells/figma-dec24/cddf76cc904f32bf.webp';clone.alt='';
 const row=document.createElement('div');row.className='wf-status-cap__row';row.innerHTML='<span>9:41</span>'+icon;
 cap.append(clone,row);canvas.append(cap);items.push({img,canvas,cap,responsive:true});
}
let request=0;
function place(){
 request=0;
 for(const {img,canvas,cap,responsive} of items){
  const r=img.getBoundingClientRect(),c=canvas.getBoundingClientRect(),k=c.width/canvas.offsetWidth;
  if(!r.width||!k){cap.style.display='none';continue}cap.style.display='';
  Object.assign(cap.style,{left:(r.left-c.left)/k+'px',top:(r.top-c.top)/k+'px',width:r.width/k+'px',height:r.height/k+'px'});
  const screen=[...canvas.querySelectorAll('.wf-current-preview')].map(el=>({el,b:el.getBoundingClientRect()})).find(({b})=>b.width>0&&b.left>r.left+r.width*.12&&b.right<r.right-r.width*.12&&b.top>r.top&&b.top<r.top+r.height*.17);
  const src=img.getAttribute('src')||'';const key=screen?.el.dataset.wellsScreen||(/care-phone|journal-phone|photo-journal|control-phone/.test(src)?'journal':/password-reset|account-access\/login/.test(src)?'login':'green');cap.dataset.statusTone=['care','journal','photo','photo-filled','control'].includes(key)?'white':['login','reset'].includes(key)?'login':'green';
  const clip=screen?Math.max(.089,Math.min(.12,(screen.b.top-r.top)/r.height)):.089;
  cap.style.setProperty('--wf-status-clip',((1-clip)*100)+'%');
 }
}
function queue(){if(!request)request=requestAnimationFrame(place)}
const ro=new ResizeObserver(queue);for(const it of items){ro.observe(it.img);ro.observe(it.canvas);it.img.addEventListener('load',queue)}window.addEventListener('resize',queue,{passive:true});place();queue();
})();
