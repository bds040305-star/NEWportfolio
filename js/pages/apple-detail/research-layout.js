(() => {
  const page = document.getElementById('apple-main');
  const sections = page.querySelectorAll('#apple-research, #apple-persona, #apple-design-direction, #apple-information-architecture, #apple-user-flow, #apple-style-guide, #apple-service-switch, #apple-login-authentication, #apple-ott-experience, #apple-ai-recommendations, #apple-content-discovery, #apple-content-detail, #apple-upcoming-content, #apple-sports-experience, #apple-sports-home, #apple-sports-live, #apple-match-detail, #apple-fan-experience, #apple-subscription, #apple-device-screens, #apple-mls-preview, #apple-outcome, #apple-reflection');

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

  const frames = page.querySelectorAll('.apple-mls-preview__screen');
  const fitFrame = screen => {
    const frame = screen.querySelector('iframe');
    const scale = screen.clientWidth / Number(frame.getAttribute('width'));
    screen.style.setProperty('--apple-frame-scale', scale);
  };
  const screenObserver = new ResizeObserver(entries => {
    for (const { target } of entries) fitFrame(target);
  });
  for (const screen of frames) {
    fitFrame(screen);
    screenObserver.observe(screen);
  }

  const preview = page.querySelector('.apple-switch__ott');
  const syncPreview = () => {
    const width = preview.getBoundingClientRect().width;
    preview.style.setProperty('--apple-switch-preview-scale', width / 455);
  };
  syncPreview();
  new ResizeObserver(syncPreview).observe(preview);
})();
