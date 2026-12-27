(()=>{'use strict';
if(window.__wellsDetail)return;window.__wellsDetail=true;
const page=document.getElementById('wf-page'),abort=new AbortController(),signal=abort.signal;
const node=id=>page.querySelector('[data-node-id="'+id+'"]');
window.addEventListener('resize', () => window.ScrollTrigger?.refresh(), { signal });
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,design=new URLSearchParams(location.search).has('design');
const on=(el,event,fn)=>el?.addEventListener(event,fn,{signal});
function action(el,label,fn){if(!el)return;el.classList.add('wf-action');if(el.tagName!=='BUTTON'&&el.tagName!=='A'){if(!el.hasAttribute('role'))el.setAttribute('role','button');el.tabIndex=0;on(el,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn(e)}});}el.setAttribute('aria-label',label);on(el,'click',fn);}
function pressed(el){if(!el)return;el.classList.add('wf-pressed');el.setAttribute('aria-pressed','true');setTimeout(()=>{el.classList.remove('wf-pressed');el.setAttribute('aria-pressed','false')},650);}
// Preserve the authored sample swatches. Clicking copies their actual color token.
for(const el of page.querySelectorAll('[data-node-id]')){if(el.childElementCount===0&&/^#[0-9A-F]{6}$/i.test(el.textContent.trim()))action(el,el.textContent.trim()+' 색상 복사',()=>{navigator.clipboard?.writeText(el.textContent.trim()).then(()=>pressed(el)).catch(()=>{});});}
for(const el of page.querySelectorAll('button'))if(!el.hasAttribute('type'))el.type='button';
let ctx=null,pinMedia=null;
if(!design&&!reduced&&window.gsap&&window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);ctx=gsap.context(()=>{
 const titles=['113:8937','113:8993','113:9050','113:9184','113:9286'];
 for(const id of titles){const e=node(id);if(!e)continue;gsap.fromTo(e,{clipPath:'inset(0 0 100% 0)',y:24},{clipPath:'inset(0 0 0% 0)',y:0,duration:.85,ease:'power3.out',clearProps:'clipPath,transform',scrollTrigger:{trigger:e,start:'top 94%',once:true}});}
 for(const id of ['113:9052','113:9084','113:9143','113:9149','113:9157','113:9285']){const e=node(id);if(!e)continue;gsap.from(e,{opacity:0,y:38,duration:.75,ease:'power2.out',clearProps:'transform,opacity',scrollTrigger:{trigger:e,start:'top 94%',once:true}});}
 for(const id of ['113:9090','113:11796','113:9655']){const e=node(id);if(!e)continue;e.classList.add('wf-pami');gsap.from(e,{y:22,rotation:-3,opacity:.35,duration:1,ease:'power2.out',clearProps:'transform,opacity',scrollTrigger:{trigger:e,start:'top 96%',once:true}});on(e,'pointerenter',()=>gsap.to(e,{rotation:2,y:-6,duration:.3}));on(e,'pointerleave',()=>gsap.to(e,{rotation:0,y:0,duration:.45,clearProps:'transform'}));on(e,'pointermove',ev=>{const r=e.getBoundingClientRect();gsap.to(e,{rotation:(ev.clientX-r.left-r.width/2)/r.width*4,duration:.35,overwrite:'auto'})});}
 for(const id of ['113:10348']){const e=node(id);if(e)gsap.from(e,{y:35,opacity:.5,duration:.9,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:e,start:'top 98%',once:true}});}
 // The Wells hero (#wells-section-8) lives inside an absolute-positioned
 // 1920px Figma canvas. Pinning its inner background with pinSpacing:false
 // detached it from the adjacent white section on scroll, creating a hard cut.
 // Keep the scene in its authored document position; no pin/transform applied.
 // The rest of the scroll reveals and the interactive product remain intact.
},page);}
for(const id of ['113:9052','113:9143','113:9149','113:9157']){const e=node(id);if(e)e.classList.add('wf-card');}
const reflectionTop = page.querySelector('.wf-reflection-top');
if (reflectionTop) {
  let pendingFrame = 0;
  const updateTopButton = () => {
    pendingFrame = 0;
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    reflectionTop.classList.toggle('is-floating', scrollRange > 0 && window.scrollY >= scrollRange / 2);
  };
  const requestTopUpdate = () => {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(updateTopButton);
  };
  window.addEventListener('scroll', requestTopUpdate, { passive: true, signal });
  on(window, 'resize', requestTopUpdate);
  const layoutObserver = new ResizeObserver(requestTopUpdate);
  layoutObserver.observe(page);
  on(window, 'pagehide', () => {
    layoutObserver.disconnect();
    cancelAnimationFrame(pendingFrame);
  });
  updateTopButton();
}
on(window,'pagehide',()=>{pinMedia?.revert();ctx?.revert();abort.abort();});
window.__wells={node,abort,ctx,reduced,design};
})();
