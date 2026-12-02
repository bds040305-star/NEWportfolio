(() => {
  const sel = '.v-project-card';
  function reset(card) {
    if (!card) return;
    card.style.removeProperty('left'); card.style.removeProperty('top');
    card.style.removeProperty('translate'); card.style.removeProperty('offset-path');
    card.style.removeProperty('offset-distance'); card.style.removeProperty('will-change');
    card.style.removeProperty('transform');
  }
  document.addEventListener('pointerdown', e => { reset(e.target.closest?.(sel)); }, true);
  document.addEventListener('pointerup', e => { reset(e.target.closest?.(sel)); }, true);
  document.addEventListener('pointerleave', e => { reset(e.target.closest?.(sel)); }, true);
  document.addEventListener('pointermove', e => {
    const card=e.target.closest?.(sel);
    if (!card) return;
    /* Intentionally do not update card position from pointer coordinates. */
  }, {passive:true});
})();
