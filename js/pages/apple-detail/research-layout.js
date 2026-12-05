(() => {
  const research = document.getElementById('apple-research');
  const page = research.closest('.fig-page');

  // Later sections still use exported canvas positions.
  const syncHeight = () => {
    page.style.setProperty('--apple-research-height', `${research.offsetHeight}px`);
  };

  syncHeight();
  new ResizeObserver(syncHeight).observe(research);
})();
