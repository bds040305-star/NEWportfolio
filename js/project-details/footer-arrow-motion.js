/* Same displacement and timing as the Wells detail motion. */
(() => {
  const gs = window.gsap;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (!gs) return;
  const params = new URLSearchParams(location.search);
  if (params.has('design') || params.get('detail-motion') === 'off') return;
  const buttons = document.querySelectorAll('#apple-takeaway .apple-takeaway__links > li > a, #wf-page .wf-takeaway-actions > a, #razer-takeaway a[href][target]');
  for (const button of buttons) {
    const arrow = button.querySelector(':scope > span[aria-hidden="true"]') ||
      button.parentElement?.querySelector(':scope > [data-name="Arrow outward"]');
    if (!arrow) continue;
    // Use a separate transform channel to avoid the old generic arrow handler.
    arrow.classList.remove('pm-motion');
    const update = (active) => {
      if (preference.matches) {
        gs.killTweensOf(arrow);
        gs.set(arrow, { x: 0, y: 0 });
        return;
      }
      gs.to(arrow, { x: active ? 2 : 0, y: active ? -1 : 0,
        duration: active ? .35 : .4, ease: 'power1.out', overwrite: 'auto' });
    };
    button.addEventListener('pointerenter', () => update(true));
    button.addEventListener('pointerleave', () => update(button.matches(':focus-visible')));
    button.addEventListener('focus', () => update(true));
    button.addEventListener('blur', () => update(button.matches(':hover')));
    preference.addEventListener('change', () => update(false));
  }
})();
