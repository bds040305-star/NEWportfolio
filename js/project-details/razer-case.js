(() => {
  const view = document.querySelector('.razer-view');
  if (!view) return;
  const syncScale = () => view.style.setProperty('--razer-zoom', Math.min(1, view.clientWidth / 1920));
  syncScale();
  if ('ResizeObserver' in window) new ResizeObserver(syncScale).observe(view);
  else window.addEventListener('resize', syncScale, { passive: true });
  // Device mockups have a full-size equivalent navigation on narrow screens.
  const phone = matchMedia('(max-width: 640px)');
  const mockupLinks = view.querySelectorAll('[data-compact-route]');
  const syncMockupControls = () => mockupLinks.forEach(link => { link.inert = phone.matches; });
  syncMockupControls();
  phone.addEventListener('change', syncMockupControls);
  const top = document.querySelector('.case-top');
  top?.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
})();
