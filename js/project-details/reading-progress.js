(() => {
  const params = new URLSearchParams(location.search);
  if (params.has('design') || params.get('detail-motion') === 'off' ||
      document.querySelector('.case-reading-progress, .wf-reading-progress')) return;
  const progress = document.createElement('div');
  progress.className = 'case-reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.style.setProperty('--case-progress-color', document.currentScript?.dataset.progressColor || '#267240');
  document.body.prepend(progress);
  let frame = 0;
  function updateProgress() {
    frame = 0;
    const scroller = document.scrollingElement;
    if (!scroller) return;
    const range = scroller.scrollHeight - scroller.clientHeight;
    const fraction = range > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / range)) : 0;
    progress.style.setProperty('--case-progress-width', (fraction * 100) + '%');
  }
  function scheduleProgress() {
    if (!frame) frame = requestAnimationFrame(updateProgress);
  }
  window.addEventListener('scroll', scheduleProgress, { passive: true });
  window.addEventListener('resize', scheduleProgress);
  window.addEventListener('pageshow', scheduleProgress);
  window.addEventListener('load', scheduleProgress);
  if (typeof ResizeObserver !== 'undefined') {
    const layout = new ResizeObserver(scheduleProgress);
    layout.observe(document.body);
    const main = document.querySelector('main');
    if (main) layout.observe(main);
  }
  updateProgress();
})();
