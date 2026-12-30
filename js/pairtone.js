'use strict';
const viewport=document.querySelector('.pairtone-viewport'),board=viewport.querySelector('.pairtone-artboard');
function fit(){const k=viewport.clientWidth/1920;board.style.transform='scale('+k+')';viewport.style.height=Number(viewport.dataset.height)*k+'px'}
new ResizeObserver(fit).observe(viewport);fit();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const videos=Array.from(document.querySelectorAll('video[data-src]'));
const observer=new IntersectionObserver(entries=>{for(const {target,isIntersecting} of entries){if(isIntersecting&&!reduced){if(!target.getAttribute('src')){target.src=target.dataset.src;target.preload='auto';target.load()}target.muted=true;target.play().catch(()=>{})}else target.pause()}},{threshold:.12});
videos.forEach(v=>observer.observe(v));
document.querySelectorAll('[data-scroll-to]').forEach(b=>b.addEventListener('click',()=>{const n=document.querySelector('[data-node-id="'+b.dataset.scrollTo+'"]');if(n)n.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'})}));
document.querySelector('[data-close-promo]')?.addEventListener('click',()=>{const promo=document.querySelector('[data-node-id="269:46"]');if(promo)promo.style.visibility='hidden'});

// The portfolio uses a same-origin embedded case page. Standalone links remain usable.
if(window.parent!==window){
 const embeddedReturn=document.querySelector('.pt-portfolio-nav a[href="index.html"]');
 if(embeddedReturn){embeddedReturn.style.visibility="hidden";embeddedReturn.tabIndex=-1;embeddedReturn.setAttribute("aria-hidden","true")}
 document.querySelectorAll('a[href="index.html"]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();window.parent.postMessage({type:'pairtone-case-close'},location.origin)}));
}
