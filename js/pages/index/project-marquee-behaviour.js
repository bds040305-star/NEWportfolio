(function(){
  const viewport=document.getElementById('projectMarqueeViewport');
  const track=document.getElementById('projectMarqueeTrack');
  if(!viewport || !track || track.dataset.marqueeReady==='true') return;
  track.dataset.marqueeReady='true';

  const baseCards=[...track.children];
  baseCards.forEach(card=>{
    const copy=card.cloneNode(true);
    copy.tabIndex=-1;
    copy.setAttribute('aria-hidden','true');
    track.appendChild(copy);
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let activeDemo;
  function stopDemo() {
    if (!activeDemo) return;
    activeDemo.pause();
    activeDemo.classList.remove('is-visible');
    activeDemo = null;
  }
  track.querySelectorAll('.v-project-card').forEach(card => {
    const demo = card.querySelector('.project-card-demo');
    if (!demo) return;

    function playDemo() {
      if (!demo.dataset.src || demo.dataset.demoPending === 'true') return;
      if (reducedMotion.matches || document.documentElement.hasAttribute('data-motion-paused') || activeDemo === demo) return;
      stopDemo();
      activeDemo = demo;
      if (!demo.hasAttribute('src')) demo.src = demo.dataset.src;
      if (demo.currentTime) demo.currentTime = 0;
      demo.play().catch(() => {
        if (activeDemo === demo && demo.error) stopDemo();
      });
    }
    function leaveDemo() {
      if (activeDemo === demo) stopDemo();
    }

    demo.addEventListener('playing', () => {
      if (activeDemo === demo) demo.classList.add('is-visible');
    });
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') playDemo();
    });
    card.addEventListener('pointerleave', leaveDemo);
    card.addEventListener('focus', () => {
      if (card.matches(':focus-visible')) playDemo();
    });
    card.addEventListener('blur', leaveDemo);
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') stopDemo();
  });
  reducedMotion.addEventListener('change', stopDemo);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopDemo();
  });


  let offset=0;
  let setWidth=0;
  let paused=false;
  let visibleSince=0;
  let dragging=false;
  let moved=false;
  let startX=0;
  let startOffset=0;
  let lastX=0;
  let lastTime=0;
  let velocity=0;
  let rafId=0;
  let resumeTimer=0;
  let momentumTween=null;
  const AUTO_SPEED=0.55;
  const RESUME_DELAY=1200;

  function scheduleResume(){
    clearTimeout(resumeTimer);
    resumeTimer=setTimeout(()=>{ if(!dragging) paused=false; }, RESUME_DELAY);
  }

  function measure(){
    const style=getComputedStyle(track);
    const gap=parseFloat(style.columnGap || style.gap || 0);
    setWidth=0;
    baseCards.forEach(card=>{
      setWidth += card.getBoundingClientRect().width;
      setWidth += gap;
    });
    normalize();
    render();
  }

  function normalize(){
    if(!setWidth) return;
    while(offset <= -setWidth) offset += setWidth;
    while(offset > 0) offset -= setWidth;
  }

  function render(){
    track.style.transform=`translate3d(${offset}px,0,0)`;
  }

  function stopMomentum(){
    if(momentumTween){ momentumTween.kill(); momentumTween=null; }
  }

  function runMomentum(initialVelocity){
    stopMomentum();
    const state={v:initialVelocity};
    momentumTween=gsap.to(state,{v:0,duration:1.4,ease:'power3.out',onUpdate(){
      offset += state.v*18;
      normalize();
      render();
    },onComplete(){ momentumTween=null; scheduleResume(); }});
  }

  function tick(){
    if(!reducedMotion.matches && !document.documentElement.hasAttribute('data-motion-paused') &&
      performance.now() - visibleSince > 6000 && !dragging && !paused && track.dataset.userHoverPause !== 'true' && !track.matches(':focus-within')){
      offset -= AUTO_SPEED;
      normalize();
      render();
    }
    rafId=requestAnimationFrame(tick);
  }

  function onPointerMove(event){
    if(!dragging) return;
    const dx=event.clientX-startX;
    if(Math.abs(dx)>6) moved=true;
    offset = startOffset + dx;
    const now=performance.now();
    const dt=Math.max(16, now-lastTime);
    velocity=(event.clientX-lastX)/dt;
    lastX=event.clientX;
    lastTime=now;
    render();
  }

  function endDrag(){
    if(!dragging) return;
    dragging=false;
    viewport.classList.remove('is-dragging');
    if(Math.abs(velocity)>0.02){
      runMomentum(velocity);
    }else{
      scheduleResume();
    }
  }

  viewport.addEventListener('pointerdown',(event)=>{
    if(event.button!==0) return;
    dragging=true;
    moved=false;
    paused=true;
    stopMomentum();
    startX=event.clientX;
    startOffset=offset;
    lastX=event.clientX;
    lastTime=performance.now();
    velocity=0;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove',onPointerMove);
  viewport.addEventListener('pointerup',endDrag);
  viewport.addEventListener('pointercancel',endDrag);
  viewport.addEventListener('wheel',(event)=>{
    event.preventDefault();
    paused=true;
    stopMomentum();
    offset -= (event.deltaY + event.deltaX)*0.9;
    normalize();
    render();
    scheduleResume();
  },{passive:false});

  let marqueePressedCard=null;
  viewport.addEventListener('pointerdown',(event)=>{
    marqueePressedCard=event.target.closest && event.target.closest('.v-project-card');
  },true);

  track.addEventListener('click',(event)=>{
    if(moved){
      event.preventDefault();
      event.stopPropagation();
      moved=false;
      marqueePressedCard=null;
      return;
    }
    const card=(event.target.closest && event.target.closest('.v-project-card')) || marqueePressedCard;
    marqueePressedCard=null;
    if(!card) return;
    if(card.dataset.case==='wells'){
      const modal=document.querySelector('.soi-project-modal');
      if(modal){
        const title=modal.querySelector('.soi-modal-title');
        const link=modal.querySelector('.soi-modal-open');
        if(title) title.textContent='교원 웰스 미니팜';
        if(link) link.href='#';
        modal.classList.add('open');
        modal.setAttribute('aria-hidden','false');
      }
    }
  },true);

  track.querySelectorAll('.v-project-card').forEach(card=>{
    card.addEventListener('keydown',(event)=>{
      if((event.key==='Enter' || event.key===' ') && event.target===card){
        event.preventDefault();
        card.click();
      }
    });
  });

  let activeTimer=0;
  function flashActive(){
    const cards=[...track.querySelectorAll('.v-project-card')];
    cards.forEach(card=>card.classList.remove('is-active'));
    const viewportRect=viewport.getBoundingClientRect();
    const mid=viewportRect.left + viewportRect.width*0.34;
    let nearest=null;
    let nearestDist=Infinity;
    cards.forEach(card=>{
      const rect=card.getBoundingClientRect();
      const cardMid=rect.left + rect.width/2;
      const dist=Math.abs(cardMid-mid);
      if(dist<nearestDist){ nearest=card; nearestDist=dist; }
    });
    if(nearest) nearest.classList.add('is-active');
    activeTimer=requestAnimationFrame(flashActive);
  }

  measure();
  render();
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !rafId) {
      visibleSince = performance.now();
      tick();
    }
    else if (!entry.isIntersecting && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }).observe(viewport);
  window.addEventListener('resize',measure);
})();
