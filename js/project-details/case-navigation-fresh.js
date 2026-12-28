/* Use a fresh case-study URL on every navigation, never a retired version tag. */
(() => {
  const cases = /^(?:lh|apple-detail|razer-detail|wells-detail|haevichi-detail)\.html$/;
  const links = () => [...document.querySelectorAll('.case-footer a[href]')];
  function refresh(link) {
    if (!link) return;
    const u = new URL(link.getAttribute('href'), document.baseURI);
    const file = u.pathname.split('/').pop();
    if (u.origin !== location.origin || !cases.test(file)) return;
    u.searchParams.set('v', String(Date.now()));
    link.setAttribute('href', u.href);
  }
  function refreshAll() { links().forEach(refresh); }
  refreshAll();
  window.addEventListener('pageshow', refreshAll);
  document.addEventListener('pointerdown', event => {
    const link = event.target.closest?.('.case-footer a[href]');
    if (link) refresh(link);
  }, { capture: true, passive: true });
  document.addEventListener('click', event => {
    const link = event.target.closest?.('.case-footer a[href]');
    if (link) refresh(link);
  }, true);
})();
