(() => {
  const hoverZone = document.querySelector('.shutter-handle-ui');
  const handle = document.querySelector('.handle-body');
  if (!hoverZone || !handle || typeof gsap === 'undefined') return;

  let rushTimeline = null;

  const resetWall = () => {
    gsap.killTweensOf(['.shutter-slats','.shutter-bottom']);
    gsap.to(['.shutter-slats','.shutter-bottom'], {
      x:0, y:0, rotation:0, scaleX:1, scaleY:1,
      duration:.11, ease:'power2.out', overwrite:true
    });
  };

  const stopRush = (resumeAmbient = true) => {
    if (rushTimeline) {
      rushTimeline.kill();
      rushTimeline = null;
    }
    resetWall();
    if (resumeAmbient && !hasEntered && !handle.classList.contains('is-dragging')) {
      window.setTimeout(() => {
        if (!hasEntered && !hoverZone.matches(':hover') && !handle.classList.contains('is-dragging')) {
          startHatchMotion();
        }
      }, 130);
    }
  };

  const startRush = () => {
    if (reduceMotion || hasEntered || handle.classList.contains('is-dragging')) return;
    if (hatchTimeline) { hatchTimeline.kill(); hatchTimeline = null; }
    if (rushTimeline) rushTimeline.kill();
    gsap.killTweensOf(['.shutter-slats','.shutter-bottom']);
    gsap.set(['.shutter-slats','.shutter-bottom'], {x:0,y:0,rotation:0,scaleX:1,scaleY:1});

    rushTimeline = gsap.timeline({repeat:-1, repeatDelay:.025});
    rushTimeline
      .to('.shutter-slats',{x:-5.2,y:-1.2,rotation:-.045,scaleX:1.002,duration:.045,ease:'none'})
      .to('.shutter-bottom',{x:-3.3,y:-.4,duration:.045,ease:'none'},'<')
      .to('.shutter-slats',{x:5.8,y:1.0,rotation:.05,scaleX:.9985,duration:.05,ease:'none'})
      .to('.shutter-bottom',{x:3.8,y:.4,duration:.05,ease:'none'},'<')
      .to('.shutter-slats',{x:-4.1,y:.4,rotation:-.035,duration:.045,ease:'none'})
      .to('.shutter-bottom',{x:-2.7,y:0,duration:.045,ease:'none'},'<')
      .to('.shutter-slats',{x:3.3,y:-.8,rotation:.028,duration:.045,ease:'none'})
      .to('.shutter-bottom',{x:2.2,y:-.3,duration:.045,ease:'none'},'<')
      .to('.shutter-slats',{x:-1.8,y:.3,rotation:-.014,duration:.04,ease:'none'})
      .to('.shutter-bottom',{x:-1.1,y:.15,duration:.04,ease:'none'},'<')
      .to(['.shutter-slats','.shutter-bottom'],{x:0,y:0,rotation:0,scaleX:1,duration:.055,ease:'power1.out'});
  };

  hoverZone.addEventListener('mouseenter', startRush);
  hoverZone.addEventListener('mouseleave', () => stopRush(true));
  handle.addEventListener('pointerdown', () => stopRush(false));
  handle.addEventListener('pointerup', () => {
    window.setTimeout(() => {
      if (!hasEntered && hoverZone.matches(':hover') && !handle.classList.contains('is-dragging')) startRush();
    }, 240);
  });
  handle.addEventListener('pointercancel', () => stopRush(true));
})();
