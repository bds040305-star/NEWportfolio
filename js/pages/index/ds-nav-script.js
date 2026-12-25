(()=>{
 const header=document.getElementById('ds-fixed-nav');if(!header)return;
 const nav=header.querySelector('.ds-items'),toggle=header.querySelector('.ds-toggle');
 const links=[...document.querySelectorAll('#ds-fixed-nav [data-ds-dest], .portfolio-book-nav [data-ds-dest], .portfolio-bridge-link[data-ds-dest]')];
 const navLinks=links.filter(a=>a.classList.contains('ds-link'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function close(focus=false){nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','메뉴 열기');if(focus)toggle.focus()}
 toggle.addEventListener('click',()=>{const open=!nav.classList.contains('is-open');nav.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')});
 document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open'))close(true)});
 window.addEventListener('resize',()=>{if(innerWidth>850)close()},{passive:true});
 links.forEach(a=>a.addEventListener('click',e=>{
  const target=document.getElementById(a.dataset.dsDest);if(!target)return;
  e.preventDefault();close();
  if(a.dataset.dsDest==='intro' && (a.classList.contains('ds-link') || a.closest('.portfolio-book-nav'))){
   document.querySelector('.studio-header .replay')?.click();
   return;
  }
  const top=a.dataset.dsDest==='intro'?0:Math.max(0,scrollY+target.getBoundingClientRect().top-header.getBoundingClientRect().height-18);
  window.dispatchEvent(new CustomEvent('portfolio:nav-target',{detail:{top}}));
  window.scrollTo({top,left:0,behavior:reduced.matches?'instant':'smooth'});
  if(a.hasAttribute('data-book-about')) target.querySelector('.portfolio-book')?.dispatchEvent(new Event('book-open-about'));
 }));
 header.querySelector('.ds-replay').addEventListener('click',()=>{close();document.querySelector('.studio-header .replay')?.click()});
 let raf=0;
 function activate(){raf=0;const mark=scrollY+Math.min(220,innerHeight*.28);let selected='';
  navLinks.forEach(a=>{const section=document.getElementById(a.dataset.dsDest);if(section&&mark>=scrollY+section.getBoundingClientRect().top)selected=a.dataset.dsDest});
  navLinks.forEach(a=>{const active=a.dataset.dsDest===selected;a.classList.toggle('is-active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 }
 window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(activate)},{passive:true});
 activate();
})();
