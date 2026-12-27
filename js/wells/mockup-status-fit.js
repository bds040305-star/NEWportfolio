(()=>{'use strict';
const page=document.getElementById('wf-page');if(!page)return;
const ns='http://www.w3.org/2000/svg';
const defs=document.createElementNS(ns,'svg');defs.setAttribute('aria-hidden','true');defs.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
defs.innerHTML='<filter id="wf-status-tint" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".96078"/><feFuncG type="linear" slope=".97255"/><feFuncB type="linear" slope=".96078"/></feComponentTransfer></filter><filter id="wf-status-login" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".93333"/><feFuncG type="linear" slope=".95294"/><feFuncB type="linear" slope=".93725"/></feComponentTransfer></filter>';
page.append(defs);
const icon='<svg viewBox="0 0 50 10" fill="currentColor" aria-hidden="true"><path transform="translate(0 1.1)" d="M8.34375 1.71973C8.75043 1.71973 9.08005 2.04939 9.08008 2.45605V7.12012C9.07996 7.52671 8.75037 7.85645 8.34375 7.85645H7.60742C7.20088 7.85635 6.87121 7.52665 6.87109 7.12012V2.45605C6.87113 2.04945 7.20083 1.71982 7.60742 1.71973H8.34375ZM1.47266 4.90918C1.87935 4.90918 2.20898 5.23881 2.20898 5.64551V7.11816C2.20898 7.52486 1.87935 7.85449 1.47266 7.85449H0.736328C0.329787 7.85431 0 7.52475 0 7.11816V5.64551C0 5.23892 0.329787 4.90936 0.736328 4.90918H1.47266ZM11.7803 0C12.1869 5.85087e-05 12.5166 0.329669 12.5166 0.736328V7.11816C12.5166 7.52482 12.1869 7.85443 11.7803 7.85449H11.0439C10.6372 7.85449 10.3076 7.52486 10.3076 7.11816V0.736328C10.3076 0.329633 10.6372 0 11.0439 0H11.7803ZM4.90918 3.43359C5.31588 3.43359 5.64648 3.76323 5.64648 4.16992V7.11523C5.64648 7.52193 5.31588 7.85156 4.90918 7.85156H4.17285C3.76634 7.85134 3.43652 7.52179 3.43652 7.11523V4.16992C3.43652 3.76336 3.76634 3.43381 4.17285 3.43359H4.90918Z"/><path transform="translate(16.2 .8)" d="M3.99512 6.18359C4.93441 5.38914 6.30971 5.38918 7.24902 6.18359C7.29628 6.22633 7.32389 6.28688 7.3252 6.35059C7.32638 6.41413 7.30122 6.475 7.25586 6.51953L5.78516 8.00391C5.74204 8.04753 5.6834 8.07227 5.62207 8.07227C5.56076 8.07224 5.50208 8.04751 5.45898 8.00391L3.98828 6.51953C3.94295 6.47498 3.91773 6.41413 3.91895 6.35059C3.92029 6.28689 3.94784 6.22629 3.99512 6.18359ZM2.03613 4.20312C4.05979 2.32076 7.19404 2.32089 9.21777 4.20312C9.26346 4.24727 9.28939 4.30855 9.29004 4.37207C9.29061 4.43549 9.26639 4.49699 9.22168 4.54199L8.37109 5.40039C8.28352 5.48807 8.14165 5.49055 8.05176 5.40527C7.38719 4.80349 6.52252 4.46967 5.62598 4.46973C4.73014 4.47018 3.8662 4.80396 3.20215 5.40527C3.11225 5.49035 2.97032 5.48801 2.88281 5.40039L2.0332 4.54199C1.98839 4.49705 1.96333 4.43553 1.96387 4.37207C1.96447 4.30853 1.99042 4.24727 2.03613 4.20312ZM0.0703125 2.23047C3.17426 -0.744202 8.07184 -0.744202 11.1758 2.23047C11.2206 2.27465 11.2457 2.33547 11.2461 2.39844C11.2464 2.46125 11.2219 2.52178 11.1777 2.56641L10.3262 3.42578C10.2385 3.51388 10.0959 3.51451 10.0068 3.42773C8.82426 2.30355 7.2547 1.67683 5.62305 1.67676C3.99132 1.67681 2.42193 2.30354 1.23926 3.42773C1.15029 3.51464 1.00758 3.51399 0.919922 3.42578L0.0683594 2.56641C0.0241044 2.52175 -0.000321643 2.4613 0 2.39844C0.000414342 2.33546 0.0254034 2.27462 0.0703125 2.23047Z"/><rect x="31.65" y="1.0" width="15.7" height="8.0" rx="1.9" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width=".8"/><path transform="translate(33.0 2.3)" d="M0 0.981848C0 0.439588 0.439589 0 0.981849 0H12.2731C12.8154 0 13.255 0.439589 13.255 0.981849V4.41832C13.255 4.96058 12.8154 5.40017 12.2731 5.40017H0.981849C0.439588 5.40017 0 4.96058 0 4.41832V0.981848Z"/><path transform="translate(48.3 3.5)" d="M0 0V2.94555C0.592594 2.69608 0.97795 2.11574 0.97795 1.47277C0.97795 0.82981 0.592594 0.249471 0 0" opacity=".4"/></svg>';
const hero=page.querySelector('.wf-hero-phone-status');if(hero&&!hero.querySelector('svg'))hero.insertAdjacentHTML('beforeend',icon);
const items=[];
for(const img of page.querySelectorAll('.wf-source-canvas img[src*="cddf76cc904f32bf.webp"]')){
 const canvas=img.closest('.wf-source-canvas');if(!canvas||['desktop-wells-section-0','desktop-wells-section-10'].includes(canvas.parentElement.id))continue; // reference cover and angled harvest collage keep authored artwork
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
