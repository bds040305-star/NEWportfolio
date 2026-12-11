(() => {
  const link = document.querySelector('[data-playground-preview]');
  const dialog = document.querySelector('.at-preview');
  const frame = dialog?.querySelector('iframe');
  if (!link || !frame || typeof dialog.showModal !== 'function') return;
  let overflow;
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    frame.src = link.href;
    overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = overflow;
    frame.removeAttribute('src');
    link.focus({ preventScroll: true });
  });
})();
