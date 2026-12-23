const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => gsap.utils.toArray(selector);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let introTimeline;
let hatchTimeline;
let hasEntered = false;
let heroProgressCurrent = 0;
let heroProgressTarget = 0;
let heroFrameState = "front";
let projectDragX = 0;
let projectDragStart = 0;
let projectDragBase = 0;
let projectDragging = false;
let projectMoved = false;

function setCharacterFrame(frame) {
  $$('.character-img').forEach((img) => img.classList.remove('active'));
  $(`.character-img.${frame}`).classList.add('active');
  const isFront = frame === 'front' || frame === 'wave';
  gsap.set(['.ear-copy', '.led-eye'], { opacity: isFront ? 1 : 0 });
}


function startHatchMotion(){
  if (reduceMotion || hasEntered) return;
  if (hatchTimeline) hatchTimeline.kill();
  gsap.set(['.shutter-slats','.shutter-bottom'], {x:0, rotation:0, scaleX:1, scaleY:1, transformOrigin:'50% 82%'});
  gsap.set('.shutter-handle-ui', {x:0});

  hatchTimeline = gsap.timeline({repeat:-1, repeatDelay:1.55, delay:.45});
  hatchTimeline
    .to('.shutter-slats', {x:-2.2, y:.4, rotation:-.035, scaleX:1.0015, scaleY:.9996, duration:.055, ease:'none'}, 0)
    .to('.shutter-bottom', {x:-1.7, duration:.055, ease:'none'}, 0)
    .to('.shutter-handle-ui', {x:-2.8, duration:.055, ease:'none'}, 0)
    .to('.shutter-slats', {x:3.2, y:-.6, rotation:.05, scaleX:1.0032, scaleY:.9988, duration:.07, ease:'none'})
    .to('.shutter-bottom', {x:2.5, duration:.07, ease:'none'}, '<')
    .to('.shutter-handle-ui', {x:3.8, duration:.07, ease:'none'}, '<')
    .to('.shutter-slats', {x:-2.8, y:.5, rotation:-.045, scaleX:1.001, scaleY:1.0005, duration:.06, ease:'none'})
    .to('.shutter-bottom', {x:-2.1, duration:.06, ease:'none'}, '<')
    .to('.shutter-handle-ui', {x:-3.2, duration:.06, ease:'none'}, '<')
    .to('.shutter-slats', {x:2.0, y:-.35, rotation:.03, scaleX:1.0024, scaleY:.9994, duration:.06, ease:'none'})
    .to('.shutter-bottom', {x:1.6, duration:.06, ease:'none'}, '<')
    .to('.shutter-handle-ui', {x:2.4, duration:.06, ease:'none'}, '<')
    .to('.shutter-slats', {x:-1.2, y:.2, rotation:-.02, scaleX:1.0008, scaleY:1, duration:.06, ease:'none'})
    .to('.shutter-bottom', {x:-.8, duration:.06, ease:'none'}, '<')
    .to('.shutter-handle-ui', {x:-1.2, duration:.06, ease:'none'}, '<')
    .to(['.shutter-slats','.shutter-bottom','.shutter-handle-ui'], {x:0, y:0, rotation:0, scaleX:1, scaleY:1, duration:.16, ease:'power2.out'});
}

function resetIntro() {
  hasEntered = false;
  // Scroll while the page is still scrollable; only then lock the intro.
  window.dispatchEvent(new Event('portfolio:reset-smooth-scroll'));
  if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
  window.scrollTo({left:0,top:0,behavior:'instant'});
  document.body.classList.remove('vertical-ready');
  if (introTimeline) introTimeline.kill();
  if (hatchTimeline) { hatchTimeline.kill(); hatchTimeline = null; }
  gsap.killTweensOf('*');
  gsap.set('.window-stage', { display: 'block', opacity: 1 });
  gsap.set('.shutter-curtain', { yPercent: 0 });
  gsap.set('.shutter-box', { y: 0, opacity: 1 });
  gsap.set('.title-blur', { opacity: 0, filter: 'blur(10px)' });
  gsap.set('.title-sharp', { clipPath: 'inset(0 100% 0 0)' });
  gsap.set('.intro-copy', { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 });
  gsap.set(['.intro-kicker', '.intro-role'], { opacity: 0, y: 12 });
  gsap.set('.shutter-handle-ui', { opacity: 0, y: 18 });
  gsap.set('.tool-sticker', { opacity: 0, scale: .4, rotation: () => gsap.utils.random(-24, 24) });
  gsap.set('.character-zone', { opacity: 0, x: 0, y: 130, scale: .86 });
  gsap.set('.hero-mini-label', { opacity: 0, y: 8 });
  gsap.set('.character', { x: 0, y: 0, rotation: 0, scale: 1 });
  gsap.set(['.ear-copy', '.led-eye'], { opacity: 0 });
  setCharacterFrame('back');
  resetStickerPlacements();

  heroProgressCurrent = 0;
  heroProgressTarget = 0;
  projectDragX = 0;
  heroFrameState = 'front';
  gsap.set('.studio', { clearProps:'filter' });
  gsap.set('.studio', { backgroundPosition:'50% 50%' });
  gsap.set('.soi-header', {opacity:0});
  gsap.set('.soi-copy', {opacity:0, x:80});
  gsap.set('.soi-projects', {opacity:0});
  gsap.set('.soi-project-track', {clearProps:'transform'});
  gsap.set(['.soi-stage-label','.soi-drag','.soi-progress'], {opacity:0});
  gsap.set('.soi-progress i', {height:0});
  gsap.set('.soi-vignette', {backgroundColor:'rgba(39,22,12,0)'});
  $('.soi-projects')?.classList.remove('is-live');
  $('.studio')?.classList.remove('soi-active');
  $('.soi-project-modal')?.classList.remove('open');
}


function playIntro() {
  resetIntro();
  if (reduceMotion) {
    gsap.set('.title-blur', { opacity: 1 });
    gsap.set('.title-sharp', { clipPath: 'inset(0 0% 0 0)' });
    gsap.set(['.intro-kicker', '.intro-role', '.tool-sticker'], { opacity: 1, y: 0, scale: 1 });
    gsap.set('.shutter-handle-ui', { opacity: 1, y: 0 });
    return;
  }
  introTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
    .to('.tool-sticker', { opacity: 1, scale: 1, rotation: (i, el) => getComputedStyle(el).getPropertyValue('--r'), duration: .65, stagger: { each: .09, from: 'random' }, ease: 'back.out(1.8)' })
    .to(['.intro-kicker', '.intro-role'], { opacity: 1, y: 0, duration: .55, stagger: .1 }, '-=.2')
    .to('.title-blur', { opacity: 1, filter: 'blur(6px)', duration: .45 }, '-=.3')
    .to('.title-sharp', { clipPath: 'inset(0 0% 0 0)', duration: 1.35, ease: 'power2.inOut' }, '-=.1')
    .to('.title-blur', { opacity: .08, filter: 'blur(1px)', duration: .35 }, '-=.28')
    .to('.shutter-handle-ui', { opacity: 1, y: 0, duration: .5 }, '-=.15')
    .call(startHatchMotion);
}

function enterStudio() {
  if (hasEntered) return;
  hasEntered = true;
  if (hatchTimeline) { hatchTimeline.kill(); hatchTimeline = null; }
  gsap.to(['.shutter-slats','.shutter-bottom','.shutter-handle-ui'], {x:0,y:0,rotation:0,scaleX:1,scaleY:1,duration:.12,overwrite:true});

  const duration = reduceMotion ? .01 : 1.55;
  const stage = document.querySelector('.window-stage');
  const curtain = stage.querySelector('.shutter-curtain');
  const logo = stage.querySelector('.intro-copy');
  document.body.classList.add('portfolio-opening');

  gsap.timeline({ defaults: { duration, ease: 'power2.inOut' } })
    .to(curtain, {
      yPercent: -105,
      onUpdate() {
        const offset = curtain.offsetHeight * gsap.getProperty(curtain, 'yPercent') / 100;
        logo.style.setProperty('--shutter-logo-offset', offset + 'px');
      }
    }, 0)
    .to(stage, { opacity: 0, duration: reduceMotion ? .01 : .24 }, duration * .88)
    .set('.window-stage', { display: 'none' })
    .call(() => {
      document.body.classList.replace('portfolio-opening', 'vertical-ready');
      document.getElementById('contents-title').focus({preventScroll:true});
    });
}


// REPLAY: reset the ACTUAL scrolling viewport BEFORE touching the intro.
// Otherwise the intro is recreated at the last scroll position.
$('.replay').addEventListener('click', () => {
  window.dispatchEvent(new Event('portfolio:reset-smooth-scroll'));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // Allow programmatic scrolling even if another animation has locked the body.
  document.documentElement.style.setProperty('scroll-behavior','auto','important');
  document.documentElement.style.setProperty('overflow-y','auto','important');
  document.body.style.setProperty('overflow-y','auto','important');
  document.body.classList.add('vertical-ready');
  window.scrollTo({top:0,left:0,behavior:'instant'});
  if (document.scrollingElement) document.scrollingElement.scrollTop=0;
  document.body.scrollTop=0;

  const destination = new URL(window.location.href);
  destination.searchParams.set('portfolioReplay', String(Date.now()));
  destination.hash = 'intro';
  // One painted frame gives the browser time to store the NEW top position.
  requestAnimationFrame(() => {
    window.scrollTo({top:0,left:0,behavior:'instant'});
    if (document.scrollingElement) document.scrollingElement.scrollTop=0;
    window.location.replace(destination.href);
  });
});

const shutterHandle = $('.handle-body');
let handlePointerId = null;
let handleStartY = 0;
let handleDragY = 0;
let handleDidDrag = false;

function openFromHandle() {
  if (hasEntered) return;
  gsap.to('.handle-body', { y: -18, scale: .97, duration: .16, ease: 'power2.out', overwrite: true, onComplete: enterStudio });
}

shutterHandle.addEventListener('click', () => {
  if (!handleDidDrag) openFromHandle();
});
shutterHandle.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openFromHandle();
  }
});
shutterHandle.addEventListener('pointerdown', (event) => {
  if (hasEntered) return;
  handlePointerId = event.pointerId;
  handleStartY = event.clientY;
  handleDragY = 0;
  handleDidDrag = false;
  shutterHandle.classList.add('is-dragging');
  shutterHandle.setPointerCapture(event.pointerId);
});
shutterHandle.addEventListener('pointermove', (event) => {
  if (handlePointerId !== event.pointerId || hasEntered) return;
  handleDragY = Math.min(0, event.clientY - handleStartY);
  if (Math.abs(handleDragY) > 6) handleDidDrag = true;
  gsap.set('.handle-body', { y: Math.max(-62, handleDragY), rotation: handleDragY * .035 });
  gsap.set('.handle-arrows', { opacity: clamp01(1 + handleDragY / 95) });
});
function finishHandleDrag(event) {
  if (handlePointerId !== event.pointerId || hasEntered) return;
  const shouldOpen = handleDragY < -38;
  handlePointerId = null;
  shutterHandle.classList.remove('is-dragging');
  if (shouldOpen) {
    openFromHandle();
  } else {
    gsap.to('.handle-body', { y: 0, rotation: 0, duration: .48, ease: 'elastic.out(1,.55)', overwrite: true });
    gsap.to('.handle-arrows', { opacity: 1, duration: .25 });
  }
  setTimeout(() => { handleDidDrag = false; }, 80);
}
shutterHandle.addEventListener('pointerup', finishHandleDrag);
shutterHandle.addEventListener('pointercancel', finishHandleDrag);
function clamp01(v){ return Math.max(0, Math.min(1, v)); }



// --- Intro sticker interaction: peel, drag, and stick anywhere on the shutter ---
const introStickerSurface = $('.shutter-curtain');
const introStickers = $$('.shutter-curtain .tool-sticker');
let activeStickerDrag = null;
let stickerStack = 40;

function stickerNumber(value){
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

function clampSticker(value, min, max){
  return Math.max(min, Math.min(max, value));
}

function resetStickerPlacements(){
  activeStickerDrag = null;
  stickerStack = 40;
  introStickers.forEach((sticker) => {
    sticker.classList.remove('is-dragging','is-sticking','is-custom-position');
    sticker.style.removeProperty('z-index');
    sticker.style.removeProperty('--placed-rotation');
    if (typeof gsap !== 'undefined') {
      gsap.set(sticker, { x:0, y:0 });
    }
  });
}

function finishStickerDrag(event, cancelled = false){
  const drag = activeStickerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  activeStickerDrag = null;

  const { sticker, pointerId, moved, rotation } = drag;
  try { sticker.releasePointerCapture(pointerId); } catch(_) {}
  sticker.classList.remove('is-dragging');

  if (cancelled) {
    gsap.to(sticker, {
      x:drag.originX, y:drag.originY, rotation:drag.originRotation, scale:1,
      duration:.34, ease:'power3.out', overwrite:true
    });
    return;
  }

  // A short press-down motion makes the release feel like the sticker adheres again.
  sticker.classList.add('is-sticking');
  if (moved) sticker.classList.add('is-custom-position');
  gsap.timeline({
    defaults:{overwrite:true},
    onComplete:()=>sticker.classList.remove('is-sticking')
  })
    .to(sticker,{scale:.965,rotation:rotation,duration:.075,ease:'power2.in'})
    .to(sticker,{scale:1,duration:.22,ease:'back.out(3.2)'});
}

introStickers.forEach((sticker) => {
  const img = sticker.querySelector('img');
  if (img) img.draggable = false;

  // The stickers were decorative before; they are now interactive.
  sticker.setAttribute('aria-hidden','false');
  sticker.setAttribute('role','button');
  sticker.setAttribute('tabindex','0');
  sticker.setAttribute('aria-label', `${img?.alt || '툴'} 스티커 — 마우스로 잡아 원하는 곳에 붙이기`);

  sticker.addEventListener('pointerdown', (event) => {
    if (hasEntered || event.button > 0 || !introStickerSurface) return;
    event.preventDefault();

    const surfaceRect = introStickerSurface.getBoundingClientRect();
    const stickerRect = sticker.getBoundingClientRect();
    const originX = stickerNumber(gsap.getProperty(sticker,'x'));
    const originY = stickerNumber(gsap.getProperty(sticker,'y'));
    const originRotation = stickerNumber(gsap.getProperty(sticker,'rotation'));

    activeStickerDrag = {
      sticker,
      pointerId:event.pointerId,
      startX:event.clientX,
      startY:event.clientY,
      originX,
      originY,
      originRotation,
      rotation:originRotation,
      moved:false,
      surfaceRect,
      stickerRect
    };

    stickerStack += 1;
    sticker.style.setProperty('z-index', String(stickerStack), 'important');
    sticker.classList.add('is-dragging');
    gsap.killTweensOf(sticker, 'x,y,scale,rotation');
    gsap.to(sticker,{scale:1.055,duration:.14,ease:'back.out(2.4)',overwrite:'auto'});

    try { sticker.setPointerCapture(event.pointerId); } catch(_) {}
  });

  sticker.addEventListener('pointermove', (event) => {
    const drag = activeStickerDrag;
    if (!drag || drag.sticker !== sticker || drag.pointerId !== event.pointerId || hasEntered) return;
    event.preventDefault();

    const rawDX = event.clientX - drag.startX;
    const rawDY = event.clientY - drag.startY;
    if (Math.hypot(rawDX, rawDY) > 3) drag.moved = true;

    // Keep most of each sticker visible, while still allowing edge placement.
    const edge = Math.min(18, Math.max(8, Math.min(drag.stickerRect.width, drag.stickerRect.height) * .16));
    const minDX = drag.surfaceRect.left + edge - drag.stickerRect.left;
    const maxDX = drag.surfaceRect.right - edge - drag.stickerRect.right;
    const minDY = drag.surfaceRect.top + edge - drag.stickerRect.top;
    const maxDY = drag.surfaceRect.bottom - edge - drag.stickerRect.bottom;
    const dx = clampSticker(rawDX, minDX, maxDX);
    const dy = clampSticker(rawDY, minDY, maxDY);
    const tilt = clampSticker(rawDX * .022, -6.5, 6.5);
    drag.rotation = drag.originRotation + tilt;

    gsap.set(sticker, {
      x:drag.originX + dx,
      y:drag.originY + dy,
      rotation:drag.rotation,
      scale:1.055
    });
  });

  sticker.addEventListener('pointerup', (event) => finishStickerDrag(event, false));
  sticker.addEventListener('pointercancel', (event) => finishStickerDrag(event, true));

  // Keyboard users can nudge a focused sticker with arrow keys.
  sticker.addEventListener('keydown', (event) => {
    if (hasEntered || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const step = event.shiftKey ? 24 : 10;
    const x = stickerNumber(gsap.getProperty(sticker,'x')) + (event.key==='ArrowLeft' ? -step : event.key==='ArrowRight' ? step : 0);
    const y = stickerNumber(gsap.getProperty(sticker,'y')) + (event.key==='ArrowUp' ? -step : event.key==='ArrowDown' ? step : 0);
    stickerStack += 1;
    sticker.style.setProperty('z-index', String(stickerStack), 'important');
    sticker.classList.add('is-custom-position','is-sticking');
    gsap.to(sticker,{x,y,scale:.97,duration:.08,ease:'power2.out',overwrite:true,onComplete:()=>{
      gsap.to(sticker,{scale:1,duration:.18,ease:'back.out(3)',onComplete:()=>sticker.classList.remove('is-sticking')});
    }});
  });
});

const character = $('#character');
// Character interaction is delegated to the Soijeong-style controller below.

// --- V8: natural vertical scroll interactions ---
const studio = $('.studio');
const verticalCards = $$('.v-project-card');
const processSteps = $$('.process-step');

// Reuse the supplied monkey frames in later sections without duplicating image data.
function hydrateVerticalMonkeys(){
  $$('[data-monkey-frame]').forEach((img)=>{
    const frame=img.dataset.monkeyFrame || 'front';
    const source=$(`.character-img.${frame}`) || $('.character-img.front');
    if(source) img.src=source.src;
  });
}
hydrateVerticalMonkeys();

// Hero stays a single opening scene; scrolling now moves the document downward instead of scrubbing sideways.
let previousHeroProgress = -1;
window.addEventListener('scroll',()=>{
  if(!hasEntered) return;
  const y=window.scrollY;
  const vh=innerHeight || 800;
  const p=Math.min(1,Math.max(0,y/(vh*.9)));
  if (p === previousHeroProgress) return;
  previousHeroProgress = p;
  const heroFlowZone=document.querySelector('.character-zone');
  if(heroFlowZone && !heroFlowZone.classList.contains('flow-master')) gsap.to(heroFlowZone,{y:p*42,scale:1-p*.08,duration:.25,overwrite:'auto'});
  const bgX=50+(p*1.1), bgY=50-(p*.8);
  studio.style.backgroundPosition=`${bgX}% ${bgY}%`;
},{passive:true});

// Keep the existing playful pointer response only while the hero is visible.
let heroTouchY=null;
studio.addEventListener('pointermove',(e)=>{
  if(!hasEntered || window.scrollY>innerHeight*.9) return;
});

// Keep the wide looping strips off the compositor when far from view.
const stripObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (isIntersecting) target.style.removeProperty('animation-play-state');
    else target.style.setProperty('animation-play-state', 'paused', 'important');
  }
}, {rootMargin: '300px 0px'});
document.querySelectorAll('.keyword-row, .ha-logo-track').forEach(el => stripObserver.observe(el));

// Reveal sections as they enter the viewport.
const revealTargets=[...$$('.v-reveal'),...verticalCards,...processSteps,$('.v-story-monkey')].filter(Boolean);
const io=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('in');
      if(entry.target.classList.contains('process-step')){
        const siblings=$$('.process-step');
        siblings.forEach(el=>{if(el!==entry.target && !el.classList.contains('in')) el.style.opacity='';});
      }
    }
  });
},{threshold:.18,rootMargin:'0px 0px -8% 0px'});
revealTargets.forEach(el=>io.observe(el));

// Project cards open the same project modal, but the cards themselves are now vertically stacked.
verticalCards.forEach(card=>{
  card.addEventListener('pointerenter',()=>gsap.to(card,{y:-8,scale:1.01,duration:.28,ease:'power2.out',overwrite:'auto'}));
  card.addEventListener('pointerleave',()=>gsap.to(card,{y:0,scale:1,duration:.3,ease:'power2.out',overwrite:'auto'}));
  card.addEventListener('click',()=>{
    const modal=$('.soi-project-modal');
    $('.soi-modal-title').textContent=card.dataset.project;
    $('.soi-modal-open').href=card.dataset.url||'#';
    modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
  });
});
$('.soi-modal-close').addEventListener('click',()=>{const m=$('.soi-project-modal');m.classList.remove('open');m.setAttribute('aria-hidden','true')});
$('.soi-project-modal').addEventListener('click',(e)=>{if(e.target.classList.contains('soi-project-modal'))$('.soi-modal-close').click()});

// Disabled pointer-following parallax; the character stays in its layout position.

window.addEventListener('load', () => {
  const sectionId = location.hash.slice(1);
  // A shared section URL is already an explicit choice to enter. Plain visits
  // and Replay still start at the shutter.
  if (!['contents', 'works', 'playground', 'contact'].includes(sectionId)) {
    playIntro();
    return;
  }
  const target = document.getElementById(sectionId);
  if (!target) { playIntro(); return; }
  hasEntered = true;
  gsap.set('.window-stage', { display: 'none' });
  document.body.classList.add('vertical-ready');
  const jump = () => {
    const header = document.getElementById('ds-fixed-nav');
    const top = Math.max(0, scrollY + target.getBoundingClientRect().top -
      (header?.getBoundingClientRect().height || 0) - 12);
    window.dispatchEvent(new CustomEvent('portfolio:nav-target', { detail: { top } }));
    window.scrollTo({ top, left: 0, behavior: 'instant' });
  };
  requestAnimationFrame(() => {
    jump();
    const heading = document.getElementById(target.getAttribute('aria-labelledby')) || target;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  });
  // Font metrics and the gallery initialize after the first paint. Correct
  // the landing once they settle, but never pull a reader back after input.
  const input = new AbortController();
  for (const name of ['wheel', 'pointerdown', 'keydown', 'touchstart']) {
    window.addEventListener(name, () => input.abort(), {
      passive: true, once: true, signal: input.signal
    });
  }
  setTimeout(() => {
    if (!input.signal.aborted) jump();
    input.abort();
  }, 220);
});
