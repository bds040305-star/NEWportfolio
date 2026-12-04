(() => {
  const toggle = document.querySelector('[data-motion-toggle]');
  if (!toggle) return;

  toggle.addEventListener('click', () => {
    const paused = document.documentElement.toggleAttribute('data-motion-paused');
    toggle.setAttribute('aria-pressed', String(paused));
  });
})();
