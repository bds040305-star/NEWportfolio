(function(){
  const bridge = document.getElementById('monkeyBridge');
  const toolFlow = document.getElementById('toolFlow');
  const stage = document.querySelector('.tool-flow-stage');
  const heroZone = document.querySelector('.character-zone.flow-master') || document.querySelector('.character-zone');
  const character = document.getElementById('character');

  if(!bridge || !toolFlow || !stage || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  const icons = [...stage.querySelectorAll('.tool-orbit')];
  if(!icons.length) return;

  // Keep the tool stage inside its own sticky section.
  // Moving it to document.body caused the stickers to float over Project Section 02.
  stage.classList.add('flow-floating-master');
  stage.style.position = 'absolute';
  stage.style.inset = '0';
  stage.style.overflow = 'hidden';

  // ------------------------------------------------------------
  // CHARACTER : KEEP STILL DURING TOOL/SKILL FLOW
  // ------------------------------------------------------------
  let monkeyFrozen = false;

  // Monkey motion is now controlled by the continuous scroll-flow controller.
  // These remain as no-ops so the TOOL animation itself is untouched.
  function freezeMonkey(){}
  function releaseMonkey(){}

  // ------------------------------------------------------------
  // TOOL FLOAT : ONLY THE SMALL "DUDUNG" MOTION REPEATS
  // MAIN APPEARANCE / UPWARD TRAVEL DOES NOT REPEAT.
  // ------------------------------------------------------------
  // Independent slow bobbing: the image floats while the enclosing
  // tool-drag-layer continues to own the user's manually placed position.
  const floatX = [6,-5,7,-4,6,-7,5,-6,4,-7,5,-4,6,-5];
  const floatY = [-10,-7,-9,-11,-8,-10,-7,-9,-11,-8,-10,-7,-9,-8];
  const floatRot = [1.3,-1.1,1.6,-1.2,.9,-1.6,1.1,-1.3,1.4,-1.1,.9,-1.4,1.2,-1.0];
  const floatDur = [9.8,11.3,10.6,12.1,9.4,11.8,10.1,12.7,11.2,9.7,12.4,10.8,11.6,9.9];

  icons.forEach((el,index)=>{
    const img = el.querySelector('img');
    if(!img) return;

    gsap.set(el,{opacity:0,y:innerHeight * 1.08,x:0,force3D:true});

    const bob = gsap.to(img,{
      x:floatX[index % floatX.length],
      y:floatY[index % floatY.length],
      rotation:floatRot[index % floatRot.length],
      scale:1.015,
      duration:floatDur[index % floatDur.length],
      repeat:-1,
      yoyo:true,
      ease:'sine.inOut',
      delay:-(index * .71),
      force3D:true
    });
    // Holding a sticker should feel stable in the cursor, not keep wiggling.
    el.addEventListener('pointerdown',()=>bob.pause(),{passive:true});
    const resume=()=>bob.resume();
    el.addEventListener('pointerup',resume,{passive:true});
    el.addEventListener('pointercancel',resume,{passive:true});
    el.addEventListener('lostpointercapture',resume,{passive:true});
  });

  // The section is intentionally shorter. Icons enter into a staggered,
  // gently floating composition, then stay there so visitors can drag them.
  // Their manual offsets live on .tool-drag-layer, not on .tool-orbit or img.
  const master = gsap.timeline({paused:true});
  const slotsY = [.12,.13,.34,.33,.52,.45,.72,.64,.78,.77,.16,.86,.38,.18];
  const startTimes = [0,.025,.05,.075,.10,.125,.15,.175,.20,.225,.25,.275,.30,.325];
  const driftX = [7,-5,11,-6,6,-10,8,-6,-4,5,-7,4,5,-8];
  icons.forEach((el,index)=>{
    const baseRot = parseFloat((el.style.getPropertyValue('--rot')||'0').replace('deg',''))||0;
    master.fromTo(el,{
      y:()=>innerHeight * (1.03 + (index%3)*.07),
      x:0,rotation:baseRot + (index%2 ? 5:-5),
      scale:.89,opacity:0,force3D:true
    },{
      y:()=>innerHeight * slotsY[index],
      x:driftX[index],
      rotation:baseRot,
      scale:1,opacity:1,
      duration:.28,ease:'power2.out',force3D:true,
      immediateRender:false
    },startTimes[index]);
  });
  // Give people time to grab a sticker before the exit starts.
  // The same scrubbed GSAP timeline reverses when they scroll back upward.
  const rest = {value:0};
  master.to(rest,{value:1,duration:.40,ease:'none'},.61);

  // DOWNWARD EXIT: each tool fades and rises out in turn rather than the
  // entire stage disappearing at ScrollTrigger.onLeave.
  const exitStart = 1.02;
  const exitGap = .072;
  icons.forEach((el,index)=>{
    const baseRot = parseFloat((el.style.getPropertyValue('--rot')||'0').replace('deg',''))||0;
    const drift = index % 2 ? -1 : 1;
    master.to(el,{
      y:()=>innerHeight * (slotsY[index] - .10 - (index%3)*.014),
      x:driftX[index] + drift*13,
      rotation:baseRot + drift*3,
      scale:.94,
      opacity:0,
      duration:.18,
      ease:'power1.inOut',
      force3D:true
    },exitStart + index*exitGap);
  });

  // Hide only after the stagger actually finishes. A scrubbed animation
  // can still be catching up when onLeave fires; hiding onLeave was causing
  // the abrupt all-at-once disappearance.
  const hideFinishedStage=()=>{
    gsap.set(stage,{opacity:0});
    stage.style.visibility='hidden';
  };
  master.eventCallback('onComplete',hideFinishedStage);
  master.eventCallback('onReverseComplete',hideFinishedStage);

  const trigger = ScrollTrigger.create({
    animation:master,
    trigger:toolFlow,
    start:'top top',
    end:'bottom bottom',
    scrub:.65,
    invalidateOnRefresh:true,
    onEnter:()=>{
      stage.style.visibility='visible';
      gsap.set(stage,{opacity:1});
      freezeMonkey();
    },
    onEnterBack:()=>{
      stage.style.visibility='visible';
      gsap.set(stage,{opacity:1});
      freezeMonkey();
    },
    onLeave:()=>{
      // Let the final sequential fade finish, even with scrub smoothing.
      releaseMonkey();
    },
    onLeaveBack:()=>{
      // Likewise finish the reverse reveal/disappear before hiding.
      releaseMonkey();
    },
    onRefresh:self=>{
      // refresh travel distances after resizing
      if(self.isActive){
        stage.style.visibility='visible';
        freezeMonkey();
      }
    }
  });

  // Hide before the activation point.
  stage.style.visibility='hidden';
  stage.style.opacity='0';

  window.addEventListener('load',()=>ScrollTrigger.refresh());
  window.addEventListener('resize',()=>{
    ScrollTrigger.refresh();
  },{passive:true});

  const obs = new MutationObserver(()=>{
    requestAnimationFrame(()=>ScrollTrigger.refresh());
  });
  obs.observe(document.body,{attributes:true,attributeFilter:['class']});
})();
