(() => {
  const links = document.querySelectorAll('[data-playground-preview]');
  const dialog = document.querySelector('.at-preview');
  const frame = dialog?.querySelector('iframe');
  const title = dialog?.querySelector('h2');
  if (!links.length || !frame || !title || typeof dialog.showModal !== 'function') return;
  const defaultTitle = title.textContent;
  const defaultFrameTitle = frame.title;
  let overflow;
  let activeLink;
  links.forEach((link) => link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activeLink = link;
    const project = link.dataset.previewTitle;
    title.textContent = project || defaultTitle;
    frame.title = project ? project + ' 포트폴리오 상세페이지' : defaultFrameTitle;
    frame.src = link.href;
    overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
  }));
  dialog.addEventListener('close', () => {
    document.body.style.overflow = overflow;
    frame.removeAttribute('src');
    activeLink?.focus({ preventScroll: true });
    activeLink = null;
  });
})();
