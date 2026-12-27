(()=>{'use strict';
if(window.__wellsDetail)return;window.__wellsDetail=true;
const page=document.getElementById('wf-page'),abort=new AbortController(),signal=abort.signal;
const node=id=>page.querySelector('[data-node-id="'+id+'"]');
window.addEventListener('resize', () => window.ScrollTrigger?.refresh(), { signal });
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,design=new URLSearchParams(location.search).has('design');
const liveBase='https://bds040305-star.github.io/Wells-Mini-Farm/';let currentLive=null;
const on=(el,event,fn)=>el?.addEventListener(event,fn,{signal});
function action(el,label,fn){if(!el)return;el.classList.add('wf-action');if(el.tagName!=='BUTTON'&&el.tagName!=='A'){if(!el.hasAttribute('role'))el.setAttribute('role','button');el.tabIndex=0;on(el,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn(e)}});}el.setAttribute('aria-label',label);on(el,'click',fn);}
const slots=[];
function live(id,route,label){const host=node(id);if(!host)return;const layer=document.createElement('div');layer.className='wf-live';layer.dataset.route=route;const button=document.createElement('button');button.type='button';button.className='wf-launch';button.textContent='직접 체험';button.setAttribute('aria-label',label+' 직접 체험');layer.append(button);host.append(layer);
const item={host,layer,button,route,label,frame:null,timer:0,close(){clearTimeout(this.timer);this.frame?.remove();this.frame=null;layer.querySelector('.wf-fallback')?.remove();layer.classList.remove('is-active');button.textContent='직접 체험';button.setAttribute('aria-label',label+' 직접 체험');if(currentLive===item)currentLive=null;},open(){currentLive?.close();currentLive=item;layer.classList.add('is-active');button.textContent='체험 닫기';button.setAttribute('aria-label',label+' 체험 닫기');const frame=document.createElement('iframe');frame.title=label+' — 개인 웹 시연';frame.setAttribute('allow','fullscreen');frame.referrerPolicy='strict-origin-when-cross-origin';const w=host.clientWidth,h=host.clientHeight,scale=w/390;frame.style.height=h/scale+'px';frame.style.transform='scale('+scale+')';const url=liveBase+'#'+this.route;frame.src=url;frame.addEventListener('load',()=>{clearTimeout(item.timer);layer.dataset.loaded='true';},{once:true});frame.addEventListener('error',failed,{once:true});item.frame=frame;layer.prepend(frame);item.timer=setTimeout(failed,20000);function failed(){if(!item.frame)return;item.frame.remove();const notice=document.createElement('div');notice.className='wf-fallback';notice.textContent='목업 내부 연결을 확인할 수 없습니다.';const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.textContent='사이트 직접 체험하기 ↗';notice.append(link);layer.append(notice);}}};on(button,'click',e=>{e.stopPropagation();item.frame?item.close():item.open()});slots.push(item);return item;}
// Only published screens are embedded. Daily care, diary, My Page and photo-record
// screens remain the native Figma prototypes below; their unpublished routes are not invented.
live('113:9316','/structure','제품 구조');
const control=live('113:9579','/control?tab=temperature','스마트 제어'),login=live('113:10166','/login','로그인'),chat=live('113:10455','/chat','팜이 상담');
const scrollToNode=id=>node(id)?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'center'});
function pressed(el){if(!el)return;el.classList.add('wf-pressed');el.setAttribute('aria-pressed','true');setTimeout(()=>{el.classList.remove('wf-pressed');el.setAttribute('aria-pressed','false')},650);}
// Preserve the authored sample swatches. Clicking copies their actual color token.
for(const el of page.querySelectorAll('[data-node-id]')){if(el.childElementCount===0&&/^#[0-9A-F]{6}$/i.test(el.textContent.trim()))action(el,el.textContent.trim()+' 색상 복사',()=>{navigator.clipboard?.writeText(el.textContent.trim()).then(()=>pressed(el)).catch(()=>{});});}
for(const el of page.querySelectorAll('button'))if(!el.hasAttribute('type'))el.type='button';
on(node('113:10448'),'click',event=>{
  if(!control||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  control.route='/control?tab=temperature';
  control.open();
  control.button.focus({preventScroll:true});
  scrollToNode('113:9579');
});
for(const [id,tab,label] of [['113:9632','power','전원'],['113:9635','mode','모드'],['113:9638','light','조명'],['113:9641','lock','잠금'],['113:9646','timer','예약']])action(node(id),label+' 스마트 제어 체험',()=>{if(control){control.route='/control?tab='+tab;control.open();control.button.focus({preventScroll:true});scrollToNode('113:9579');}});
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
const heroScreen = page.querySelector('.wf-hero-phone-viewport');
if (heroScreen) {
  const heroFrame = heroScreen.querySelector('iframe');
  // Keep native scrolling available in the live demo; hide only the scrollbar.
  const polishHeroMockupScrollbar = () => {
    let framedPage; try { framedPage = heroFrame.contentDocument; } catch (_) { return; }
    if (!framedPage?.head || framedPage.getElementById('portfolio-hero-scrollbar')) return;
    const style = framedPage.createElement('style');
    style.id = 'portfolio-hero-scrollbar';
    style.textContent = 'html, body { scrollbar-width: none; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }';
    framedPage.head.append(style);
  };
  let heroReadyTimer = 0;
  const checkHeroReady = () => {
    clearTimeout(heroReadyTimer);
    let attempts = 0;
    const check = () => {
      let doc; try { doc = heroFrame.contentDocument; } catch (_) { return; }
      if (doc?.querySelector('.wf-shell .wf-view')?.getBoundingClientRect().height > 0) {
        heroScreen.classList.add('is-ready'); polishHeroMockupScrollbar(); return;
      }
      if (++attempts < 50) heroReadyTimer = setTimeout(check, 150);
    };
    check();
  };
  on(heroFrame, 'load', checkHeroReady);
  checkHeroReady();
  on(window, 'pagehide', () => clearTimeout(heroReadyTimer));
  const mobileViewport = 390;
  const fitHeroFrame = () => {
    const scale = heroScreen.clientWidth / mobileViewport;
    if (!scale) return;
    heroFrame.style.width = mobileViewport + 'px';
    heroFrame.style.height = heroScreen.clientHeight / scale + 'px';
    heroFrame.style.transform = 'scale(' + scale + ')';
  };
  const heroObserver = new ResizeObserver(fitHeroFrame);
  heroObserver.observe(heroScreen);
  fitHeroFrame();
  on(window, 'pagehide', () => heroObserver.disconnect());
}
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
on(window,'keydown',e=>{if(e.key==='Escape')currentLive?.close()});
on(window,'pagehide',()=>{currentLive?.close();pinMedia?.revert();ctx?.revert();abort.abort();});
window.__wells={node,abort,slots,ctx,reduced,design};
})();
