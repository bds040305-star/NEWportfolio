(() => {
  const panel = document.querySelector('#razer-responsive [data-demo-url]');
  const dialog = document.getElementById('razer-demo-dialog');
  if (!panel || !dialog) return;
  const url = panel.dataset.demoUrl;
  const status = panel.querySelector('[data-demo-status]');
  const names = { pc: 'PC', phone: '모바일' };
  const surfaces = Object.fromEntries(
    [...panel.querySelectorAll('[data-demo-surface]')].map(surface => [surface.dataset.demoSurface, surface])
  );
  function placeFrame(surface, title, source = url, append = false) {
    const frame = document.createElement('iframe');
    frame.className = 'razer-demo__frame';
    frame.title = title;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
    frame.src = source;
    if (append) surface.append(frame);
    else surface.replaceChildren(frame);
    return frame;
  }
  for (const button of panel.querySelectorAll('[data-demo-toggle]')) {
    const key = button.dataset.demoToggle;
    const surface = surfaces[key];
    if (!surface) continue;
    const preview = surface.parentElement.querySelector('.razer-demo__preview');
    const initialText = button.textContent;
    button.addEventListener('click', () => {
      const turnOn = surface.hidden;
      surface.hidden = !turnOn;
      if (preview) preview.inert = turnOn;
      button.setAttribute('aria-expanded', String(turnOn));
      button.textContent = turnOn ? names[key] + ' 탐색 닫기' : initialText;
      if (turnOn) {
        placeFrame(surface, 'RAZER ' + names[key] + ' 웹 시연');
        if (status) status.textContent = names[key] + ' 웹 시연을 열었어요. 목업 안에서 탐색할 수 있어요.';
      } else {
        surface.replaceChildren();
        if (status) status.textContent = names[key] + ' 목업으로 돌아왔어요.';
      }
    });
  }
  const smallButton = panel.querySelector('[data-demo-mobile]');
  const screen = dialog.querySelector('[data-demo-surface="dialog"]');
  if (!smallButton || !screen) return;
  const dialogLink = dialog.querySelector('a[href]');
  let dialogOpener;
  function showDemo(source, trigger) {
    dialogOpener = trigger;
    if (dialogLink) dialogLink.href = source;
    if (!dialog.open) dialog.showModal();
    placeFrame(screen, 'RAZER 모바일 웹 시연', source);
  }
  smallButton.addEventListener('click', () => showDemo(url, smallButton));
  dialog.addEventListener('close', () => {
    screen.replaceChildren();
    dialogOpener?.focus({preventScroll:true});
  });

  const desktop = matchMedia('(min-width:721px)');
  for (const slot of document.querySelectorAll('#razer-hero [data-hero-demo]')) {
    const source = slot.dataset.heroUrl;
    const opener = slot.querySelector('[data-hero-open]');
    if (!source || !opener) continue;
    const title = opener.getAttribute('aria-label');
    const customize = slot.querySelector('[data-hero-customize]');
    customize?.addEventListener('click', () => {
      const target = customize.dataset.heroHref;
      const current = slot.querySelector('iframe');
      if (current) {
        current.src = target;
        current.focus();
      } else showDemo(target, customize);
      customize.hidden = true;
    });
    // Render the authored HTML preview first. Load the live external site only on request.
    const turn = () => {
      const mounted = slot.querySelector('iframe');
      if (!desktop.matches) mounted?.remove();
      opener.hidden = Boolean(slot.querySelector('iframe'));
    };
    opener.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!desktop.matches) { showDemo(source, opener); return; }
      if (slot.querySelector('iframe')) return;
      const frame = placeFrame(slot, title, source, true);
      frame.addEventListener('load', () => {
        frame.dataset.ready = '';
        opener.hidden = true;
      }, {once:true});
    });
    turn();
    desktop.addEventListener('change', turn);
  }
})();
