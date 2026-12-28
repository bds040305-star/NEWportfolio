(() => {
  const viewport = document.getElementById('projectMarqueeViewport');
  const track = document.getElementById('projectMarqueeTrack');
  const controls = document.querySelector('#works .project-gallery__controls');
  if (!viewport || !track || !controls) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let activeDemo, pendingDemo, hoverTimer;
  function cancelHover() {
    clearTimeout(hoverTimer);
    pendingDemo = null;
  }
  const covered = () => document.hidden || document.body.classList.contains('case-overlay-open') ||
    document.body.classList.contains('project-confirm-open') || document.querySelector('.at-preview[open]');
  function stopDemo() {
    cancelHover();
    if (!activeDemo) return;
    activeDemo.pause();
    activeDemo.classList.remove('is-visible');
    activeDemo = null;
  }
  new MutationObserver(() => {
    if ((activeDemo || pendingDemo) && covered()) stopDemo();
  }).observe(document.body, {attributes:true, attributeFilter:['class']});
  document.querySelector('.at-preview')?.addEventListener('toggle', () => {
    if (covered()) stopDemo();
  });
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting && (entry.target === activeDemo || entry.target === pendingDemo)) stopDemo();
    }
  });
  track.querySelectorAll('.v-project-card').forEach(card => {
    const demo = card.querySelector('.project-card-demo');
    if (!demo) return;
    visibility.observe(demo);

    function playDemo() {
      if (covered() || !demo.dataset.src || demo.dataset.demoPending === 'true') return;
      if (reducedMotion.matches || document.documentElement.hasAttribute('data-motion-paused') || viewport.classList.contains('is-mouse-dragging') || activeDemo === demo) return;
      stopDemo();
      activeDemo = demo;
      if (!demo.hasAttribute('src')) demo.src = demo.dataset.src;
      if (demo.currentTime) demo.currentTime = 0;
      demo.play().catch(() => {
        if (activeDemo === demo && demo.error) stopDemo();
      });
    }
    function leaveDemo() {
      if (pendingDemo === demo) cancelHover();
      if (activeDemo === demo) stopDemo();
    }

    demo.addEventListener('playing', () => {
      if (activeDemo === demo) demo.classList.add('is-visible');
    });
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || activeDemo === demo) return;
      cancelHover();
      pendingDemo = demo;
      hoverTimer = setTimeout(() => {
        cancelHover();
        if (card.matches(':hover')) playDemo();
      }, 150);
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
  // Mouse-only dragging; leave touch scrolling and keyboard activation native.
  let drag = null;
  let blockPointerClick = false;

  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const id = drag.id;
    drag = null;
    viewport.classList.remove('is-mouse-dragging');
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
  }

  window.addEventListener('pointerdown', () => { blockPointerClick = false; }, true);
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 ||
        !event.target.closest?.('.project-gallery__list') || maximum() <= 2) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, active: false };
  });

  window.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    if ((event.buttons & 1) === 0) { finishDrag(event); return; }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        finishDrag(event);
        return;
      }
      if (Math.abs(dx) < 7) return;
      drag.active = true;
      blockPointerClick = true;
      viewport.classList.add('is-mouse-dragging');
      viewport.setPointerCapture(event.pointerId);
      stopDemo();
    }
    event.preventDefault();
    viewport.scrollLeft = drag.left - dx;
  }, { passive: false });
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  viewport.addEventListener('lostpointercapture', finishDrag);
  viewport.addEventListener('dragstart', event => {
    if (drag) event.preventDefault();
  });
  window.addEventListener('click', event => {
    // Capture before the existing detail overlay's document listener.
    if (!blockPointerClick || event.detail === 0 || !viewport.contains(event.target)) return;
    blockPointerClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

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
