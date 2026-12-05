(() => {
  const page = document.getElementById('apple-main');
  const sections = page.querySelectorAll('#apple-research, #apple-persona, #apple-design-direction, #apple-information-architecture, #apple-user-flow, #apple-style-guide, #apple-service-switch, #apple-login-authentication, #apple-ott-experience, #apple-ai-recommendations, #apple-content-discovery, #apple-content-detail, #apple-upcoming-content, #apple-sports-experience, #apple-sports-home, #apple-sports-live, #apple-match-detail, #apple-fan-experience, #apple-subscription, #apple-device-screens, #apple-outcome, #apple-reflection');

  // Later sections still use exported canvas positions.
  function syncHeight(section) {
    page.style.setProperty(`--${section.id}-height`, `${section.getBoundingClientRect().height}px`);
  }

  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) syncHeight(target);
  });

  for (const section of sections) {
    syncHeight(section);
    observer.observe(section);
  }

  const preview = page.querySelector('.apple-switch__ott');
  const syncPreview = () => {
    const width = preview.getBoundingClientRect().width;
    preview.style.setProperty('--apple-switch-preview-scale', width / 455);
  };
  syncPreview();
  new ResizeObserver(syncPreview).observe(preview);
})();
