(() => {
  const page = document.getElementById('apple-main');
  const sections = page.querySelectorAll('#apple-research, #apple-persona, #apple-design-direction, #apple-information-architecture, #apple-user-flow, #apple-style-guide');

  // Later sections still use exported canvas positions.
  function syncHeight(section) {
    page.style.setProperty(`--${section.id}-height`, `${section.offsetHeight}px`);
  }

  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) syncHeight(target);
  });

  for (const section of sections) {
    syncHeight(section);
    observer.observe(section);
  }
})();
