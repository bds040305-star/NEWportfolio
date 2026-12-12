(() => {
  const view = document.querySelector('.razer-view');
  if (!view) return;
  const syncScale = () => view.style.setProperty('--razer-zoom', Math.min(1, view.clientWidth / 1920));
  syncScale();
  if ('ResizeObserver' in window) new ResizeObserver(syncScale).observe(view);
  else window.addEventListener('resize', syncScale, { passive: true });
  const top = document.querySelector('.case-top');
  top?.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
})();
