(() => {
  const page = document.getElementById('wf-page');
  const params = new URLSearchParams(location.search);
  if (!page || params.has('design') || params.get('detail-motion') === 'off') return;
  page.classList.add('wf-interactions');

  const progress = document.createElement('div');
  progress.className = 'wf-reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  page.before(progress);

  let frame = 0;
  function updateProgress() {
    frame = 0;
    const scroller = document.scrollingElement;
    const range = scroller.scrollHeight - scroller.clientHeight;
    const fraction = range > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / range)) : 0;
    progress.style.transform = `scaleX(${fraction})`;
  }

  function scheduleProgress() {
    if (!frame) frame = requestAnimationFrame(updateProgress);
  }

  window.addEventListener('scroll', scheduleProgress, { passive: true });
  window.addEventListener('resize', scheduleProgress);
  window.addEventListener('pageshow', scheduleProgress);
  const layout = new ResizeObserver(scheduleProgress);
  layout.observe(page);
  updateProgress();

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reveals = new Map();
  const running = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      observer.unobserve(element);
      const delay = reveals.get(element);
      reveals.delete(element);
      if (element.matches(':focus-within') || motion.matches) continue;

      const animation = element.animate(
        [
          { transform: 'translateY(9px)', composite: 'add' },
          { transform: 'translateY(0)', composite: 'add' },
        ],
        { duration: 420, delay, easing: 'cubic-bezier(.2, .65, .3, 1)', fill: 'backwards' },
      );
      running.set(element, animation);
      animation.finished.catch(() => {}).finally(() => running.delete(element));
    }
  }, { rootMargin: '0px 0px 12px 0px' });

  function observe(element, delay = 0) {
    if (!element || element.hasAttribute('data-case-motion-target') || !element.getClientRects().length || reveals.has(element)) return;
    reveals.set(element, delay);
    if (!motion.matches) observer.observe(element);
  }

  for (const section of page.querySelectorAll(':scope > .wf-section:not(.wf-hero)')) {
    const heading = document.getElementById(section.getAttribute('aria-labelledby'));
    if (heading?.closest('.wf-section') !== section) continue;
    const header = heading.closest('.case-heading, header');
    observe(header?.querySelector('.wf-section-kicker'));
    observe(heading, 45);
  }

  for (const group of page.querySelectorAll('.wf-background-cards, .wf-contribution-roles, .wf-reflection-notes, .wf-notifications-steps')) {
    Array.from(group.children).forEach((element, index) => observe(element, Math.min(index, 3) * 45));
  }
  observe(page.querySelector('#wells-journal-heading'));
  observe(page.querySelector('.wf-journey-map'));

  page.addEventListener('focusin', event => {
    for (const [element, animation] of running) {
      if (element.contains(event.target)) animation.cancel();
    }
  });

  motion.addEventListener('change', event => {
    if (event.matches) {
      observer.disconnect();
      for (const animation of running.values()) animation.cancel();
    } else {
      for (const element of reveals.keys()) observer.observe(element);
    }
  });
})();
