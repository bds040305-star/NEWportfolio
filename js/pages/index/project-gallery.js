(() => {
  const viewport = document.getElementById('projectMarqueeViewport');
  const track = document.getElementById('projectMarqueeTrack');
  const controls = document.querySelector('#works .project-gallery__controls');
  if (!viewport || !track || !controls) return;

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

  const buttons = [...controls.querySelectorAll('[data-project-step]')];
  const maximum = () => Math.max(viewport.scrollWidth - viewport.clientWidth, 0);
  function refreshControls() {
    const max = maximum();
    controls.hidden = max <= 2 && !controls.contains(document.activeElement);
    buttons[0].setAttribute('aria-disabled', String(viewport.scrollLeft <= 2));
    buttons[1].setAttribute('aria-disabled', String(viewport.scrollLeft >= max - 2));
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const first = track.firstElementChild;
      const second = first?.nextElementSibling;
      if (!first || !second) return;
      const direction = Number(button.dataset.projectStep);
      const step = second.offsetLeft - first.offsetLeft;
      const target = Math.min(maximum(), Math.max(0, viewport.scrollLeft + direction * step));
      viewport.scrollTo({
        left: target,
        behavior: reducedMotion.matches || document.documentElement.hasAttribute('data-motion-paused') ? 'instant' : 'smooth'
      });
    });
  }
  viewport.addEventListener('scroll', refreshControls, { passive: true });
  controls.addEventListener('focusout', () => requestAnimationFrame(refreshControls));
  const observer = new ResizeObserver(refreshControls);
  observer.observe(viewport);
  observer.observe(track);
  refreshControls();
})();
