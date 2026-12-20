/* Keep TOP reachable without a blank spacer beneath the footer. */
(() => {
  const top = document.querySelector('.case-top');
  const footer = document.querySelector('.case-footer');
  if (!top || !footer) return;
  const links = [...footer.querySelectorAll('a[href]')];
  let shift = 0;
  let frame = 0;

  function update() {
    frame = 0;
    const box = top.getBoundingClientRect();
    const restBottom = box.bottom + shift;
    const area = footer.getBoundingClientRect();
    let bottom = restBottom;
    if (area.top < bottom + 8 && area.bottom > bottom - box.height - 8) {
      const bounds = links.map(link => link.getBoundingClientRect())
        .filter(r => r.width && r.height && r.left < box.right + 8 && r.right > box.left - 8);
      for (let i = 0; i < bounds.length; i++) {
        const ceilings = bounds.filter(r => r.top < bottom + 8 && r.bottom > bottom - box.height - 8);
        if (!ceilings.length) break;
        bottom = Math.min(...ceilings.map(r => r.top - 8));
      }
    }
    const next = Math.max(0, Math.min(restBottom - box.height - 8, Math.ceil(restBottom - bottom)));
    if (next !== shift) {
      shift = next;
      top.style.setProperty('--case-top-shift', `${shift}px`);
    }
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('load', schedule, { once: true });
  schedule();
})();
