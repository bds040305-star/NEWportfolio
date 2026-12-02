(function(){
  const heroZone = document.querySelector('.studio .character-zone') || document.querySelector('.character-zone');
  const character = document.getElementById('character');
  const wave = heroZone?.querySelector('.character-img.wave');
  const side = heroZone?.querySelector('.character-img.side');
  const front = heroZone?.querySelector('.character-img.front');
  const back = heroZone?.querySelector('.character-img.back');
  const bridge = document.getElementById('monkeyBridge');
  const bridgeSticky = document.getElementById('monkeyBridgeSticky');
  const toolFlow = document.getElementById('toolFlow');
  const works = document.getElementById('works');
  const projectTitle = document.querySelector('.project-title');
  const ghostMonkey = document.getElementById('sharedFlowMonkey');

  if(
    !heroZone || !character || !wave || !side || !bridge || !toolFlow ||
    !works || !projectTitle || typeof gsap === 'undefined' ||
    typeof ScrollTrigger === 'undefined'
  ) return;

  gsap.registerPlugin(ScrollTrigger);
  if(ghostMonkey) ghostMonkey.style.display = 'none';

  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const lerp = (a,b,t) => a + (b-a)*t;
  const smooth = t => t*t*(3-2*t);

  // ----------------------------------------------------------------
  // ONE AUTHORITY ONLY.
  // Old monkey animation code is removed. The visible image itself
  // receives x/y/scale/rotation transforms, not the character parent.
  // ----------------------------------------------------------------
  [wave,side,front,back].forEach(img=>{
    if(!img) return;
    gsap.killTweensOf(img);
    img.style.transformOrigin = '50% 82%';
    img.style.willChange = 'transform, opacity';
  });

  gsap.killTweensOf(character);
  gsap.set(character,{x:0,y:0,scale:1,rotation:0,rotationX:0,rotationY:0});

  // Keep the coordinate system stable without scaling the parent.
  function activateCharacterLayer(){
    if(!document.body.classList.contains('vertical-ready')) return false;

    if(heroZone.parentNode !== document.body){
      document.body.appendChild(heroZone);
    }

    heroZone.classList.add('flow-master','soi-reference-motion');

    heroZone.style.setProperty('position','fixed','important');
    heroZone.style.setProperty('left','50%','important');
    heroZone.style.setProperty('top','50%','important');
    heroZone.style.setProperty('right','auto','important');
    heroZone.style.setProperty('bottom','auto','important');
    heroZone.style.setProperty('width','min(36vw, 520px)','important');
    heroZone.style.setProperty('height','min(72vh, 720px)','important');
    heroZone.style.setProperty('translate','-50% -50%','important');
    heroZone.style.setProperty('transform','none','important');
    heroZone.style.setProperty('opacity','1','important');
    heroZone.style.setProperty('pointer-events','none','important');

    character.style.setProperty('pointer-events','auto','important');
    return true;
  }

  function showWave(){
    wave.classList.add('active');
    wave.style.visibility='visible';
    if(front){ front.classList.remove('active'); front.style.opacity='0'; }
    if(back){ back.classList.remove('active'); back.style.opacity='0'; }
    side.classList.remove('active');
  }

  showWave();

  // Direct setters: the WAVE IMAGE itself owns the requested transform.
  const waveX = gsap.quickSetter(wave,'x','px');
  const waveY = gsap.quickSetter(wave,'y','px');
  const waveScale = gsap.quickSetter(wave,'scale');
  const waveRot = gsap.quickSetter(wave,'rotation','deg');

  const sideX = gsap.quickSetter(side,'x','px');
  const sideY = gsap.quickSetter(side,'y','px');
  const sideScale = gsap.quickSetter(side,'scale');
  const sideRot = gsap.quickSetter(side,'rotation','deg');

  let hovered=false;
  let hoverTween=null;
  let current={x:0,y:20,scale:.7,rot:-1};
  let activated=false;

  function viewportGeometry(){
    const vh=innerHeight || 800;
    const vw=innerWidth || 1200;

    const studio=document.querySelector('.studio');
    const studioTop=studio ? studio.getBoundingClientRect().top + scrollY : 0;
    const bridgeTop=bridge.getBoundingClientRect().top + scrollY;
    const bridgeSpan=Math.max(1,bridge.offsetHeight-vh);
    const colorStart=bridgeTop + bridgeSpan*.48;
    const flowTop=toolFlow.getBoundingClientRect().top + scrollY;
    const flowEnd=flowTop + Math.max(1,toolFlow.offsetHeight-vh);
    const worksTop=works.getBoundingClientRect().top + scrollY;

    return {vh,vw,studioTop,bridgeTop,colorStart,flowTop,flowEnd,worksTop};
  }

  function projectDockTarget(){
    const {vw,vh}=viewportGeometry();
    const rect=projectTitle.getBoundingClientRect();
    const gap=clamp(vw*.014,20,34);

    // right beside the last "t" in Project
    const targetX=clamp(rect.right + gap,42,vw-42);
    const targetY=rect.top + rect.height*.57;

    return {
      x: targetX - vw*.5,
      y: targetY - vh*.5
    };
  }

  // ----------------------------------------------------------------
  // REFERENCE-LIKE SCROLL STORY
  //
  // Main visual rhythm:
  // wave itself: scale 0.70 -> 1.15 -> 0.85
  // wave itself: y     20 ->  -10 ->    8
  //
  // It then continues smoothly smaller toward Project, without a jump.
  // ----------------------------------------------------------------
  function evaluate(progress){
    progress=clamp(progress,0,1);

    // exact requested main motion occupies the first 46% of the scroll story
    const growEnd=.24;
    const settleEnd=.46;
    const dockStart=.78;

    let x=0,y=20,scale=.7,rot=-1,waveOpacity=1,sideOpacity=0;

    if(progress<=growEnd){
      const t=smooth(progress/growEnd);

      scale=lerp(.70,1.15,t);     // exact 0.7 -> 1.15
      y=lerp(20,-10,t);           // exact 20px -> -10px
      x=Math.sin(t*Math.PI)*18;
      rot=lerp(-1,2.2,t);

    }else if(progress<=settleEnd){
      const t=smooth((progress-growEnd)/(settleEnd-growEnd));

      scale=lerp(1.15,.85,t);     // exact 1.15 -> 0.85
      y=lerp(-10,8,t);            // exact -10px -> 8px
      x=lerp(18,-10,t);
      rot=lerp(2.2,-1.2,t);

    }else if(progress<=dockStart){
      const t=smooth((progress-settleEnd)/(dockStart-settleEnd));

      // continue naturally through bridge/tool section; no reset.
      scale=lerp(.85,.48,t);
      y=lerp(8,0,t);
      x=Math.sin(t*Math.PI*1.4)*14-10;
      rot=Math.sin(t*Math.PI)*2.2;

    }else{
      const t=smooth((progress-dockStart)/(1-dockStart));
      const target=projectDockTarget();

      // arc toward Project t
      const arcY=-Math.sin(t*Math.PI)*42;
      const arcX=Math.sin(t*Math.PI)*18;

      x=lerp(-10,target.x,t)+arcX;
      y=lerp(0,target.y,t)+arcY;
      scale=lerp(.48,.23,t);
      rot=lerp(0,-6,t);

      // front/wave -> side view crossfade only near the final dock
      const fade=clamp((t-.52)/.34,0,1);
      waveOpacity=1-fade;
      sideOpacity=fade;
    }

    return {x,y,scale,rot,waveOpacity,sideOpacity};
  }

  function applyState(state,force=false){
    current=state;
    if(!hovered || force){
      waveX(state.x);
      waveY(state.y);
      waveScale(state.scale);
      waveRot(state.rot);
    }

    wave.style.opacity=String(state.waveOpacity);
    side.style.opacity=String(state.sideOpacity);

    // side image receives the same physical transform while it crossfades in.
    sideX(state.x);
    sideY(state.y);
    sideScale(state.scale);
    sideRot(state.rot);

    if(state.sideOpacity>.001) side.classList.add('active');
    else side.classList.remove('active');
  }

  // Use one ScrollTrigger, one scrubbed playhead, one source of truth.
  const playhead={p:0};
  let scrollTween=null;

  function setupScroll(){
    if(!activateCharacterLayer()) return;
    if(scrollTween) return;

    activated=true;

    const endY=()=>{
      const {worksTop,vh}=viewportGeometry();
      return worksTop + vh*.08;
    };

    scrollTween=gsap.to(playhead,{
      p:1,
      ease:'none',
      scrollTrigger:{
        trigger:document.documentElement,
        start:0,
        end:()=>endY(),
        scrub:true,
        invalidateOnRefresh:true,
        onUpdate:self=>{
          playhead.p=self.progress;
          applyState(evaluate(self.progress));

          // preserve the portfolio's existing orange -> white bridge mix
          const {bridgeTop,bridgeSpan}=viewportGeometry();
          const bp=clamp((scrollY-bridgeTop)/bridgeSpan,0,1);
          const whiteMix=bp<=.48 ? 0 : smooth(clamp((bp-.48)/.50,0,1));
          if(bridgeSticky) bridgeSticky.style.setProperty('--whiteMix',String(whiteMix));

          const copyOpacity=1-smooth(clamp((bp-.46)/.32,0,1));
          bridge.querySelectorAll('.bridge-word,.bridge-caption,.bridge-scroll-line')
            .forEach(el=>el.style.opacity=String(copyOpacity));
        }
      },
      onUpdate:()=>{
        applyState(evaluate(playhead.p));
      }
    });

    applyState(evaluate(0),true);
  }

  // ----------------------------------------------------------------
  // HOVER: requested scale 1.2 + 10px upward.
  // IMPORTANT: acts on .character-img.wave itself.
  // ----------------------------------------------------------------
  character.addEventListener('pointerenter',()=>{
    if(!activated || current.waveOpacity<.2) return;
    hovered=true;

    if(hoverTween) hoverTween.kill();

    hoverTween=gsap.to(wave,{
      x:current.x,
      y:current.y-10,          // exact: move up 10px
      scale:1.20,              // exact: scale 1.2
      rotation:current.rot+2,
      duration:.28,
      ease:'back.out(1.9)',
      overwrite:true
    });
  });

  character.addEventListener('pointermove',(e)=>{
    if(!hovered || current.waveOpacity<.2) return;

    const r=character.getBoundingClientRect();
    const nx=clamp(((e.clientX-r.left)/Math.max(1,r.width)-.5)*2,-1,1);
    const ny=clamp(((e.clientY-r.top)/Math.max(1,r.height)-.5)*2,-1,1);

    gsap.to(wave,{
      x:current.x + nx*7,
      y:current.y - 10 + ny*4,
      scale:1.20,
      rotation:current.rot + nx*3,
      duration:.22,
      ease:'power2.out',
      overwrite:true
    });
  });

  character.addEventListener('pointerleave',()=>{
    if(!hovered) return;
    hovered=false;
    if(hoverTween) hoverTween.kill();

    gsap.to(wave,{
      x:current.x,
      y:current.y,
      scale:current.scale,
      rotation:current.rot,
      duration:.30,
      ease:'power3.out',
      overwrite:true
    });
  });

  // Optional tiny depth response using the already-loaded Three.js,
  // without changing the visual design/background.
  if(typeof THREE!=='undefined'){
    const pointer=new THREE.Vector2(0,0);
    window.addEventListener('pointermove',e=>{
      if(!activated || hovered) return;
      pointer.set(
        (e.clientX/Math.max(1,innerWidth)-.5)*2,
        (e.clientY/Math.max(1,innerHeight)-.5)*2
      );
      // only a tiny rotation offset on the visible wave image
      waveRot(current.rot + pointer.x*.7);
    },{passive:true});
  }

  const bodyObserver=new MutationObserver(()=>{
    if(document.body.classList.contains('vertical-ready')){
      setupScroll();
      ScrollTrigger.refresh();
    }
  });
  bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']});

  if(document.body.classList.contains('vertical-ready')){
    setupScroll();
  }

  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
  window.addEventListener('resize',()=>ScrollTrigger.refresh(),{passive:true});
})();
