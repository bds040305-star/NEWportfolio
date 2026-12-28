(() => {
  const instances = document.querySelectorAll('[data-inline-src]');
  const originalArt = matchMedia('(max-width: 760px)');
  function resize(slot) {
    const frame = slot.querySelector('iframe');
    if (!frame) return;
    const width = +slot.dataset.inlineWidth;
    const scale = slot.clientWidth / width;
    if (!scale) return;
    frame.style.width = width + 'px';
    frame.style.height = Math.ceil(slot.clientHeight / scale) + 'px';
    frame.style.transform = 'scale(' + scale + ')';
  }
  function load(slot) {
    if (originalArt.matches || slot.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.title = slot.dataset.inlineTitle;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    // Keep navigation inside the real app. No new tabs, pop-ups or top navigation.
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
    frame.loading = 'eager';
    frame.addEventListener('load', () => { window.setTimeout(() => { frame.dataset.ready = ''; }, 900); }, { once: true });
    frame.src = slot.dataset.inlineSrc;
    slot.append(frame);
    resize(slot);
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => { if (!originalArt.matches && entry.isIntersecting) { load(entry.target); io.unobserve(entry.target); } });
  }, { rootMargin: '80px' }) : null;
  const ro = 'ResizeObserver' in window ? new ResizeObserver(entries => entries.forEach(entry=>resize(entry.target))) : null;
  instances.forEach(slot => { if(io)io.observe(slot);else load(slot);ro?.observe(slot); });
  originalArt.addEventListener('change', () => { instances.forEach(slot => { if (originalArt.matches) slot.querySelector('iframe')?.remove(); if (io) { io.unobserve(slot); io.observe(slot); } else if (!originalArt.matches) load(slot); }); });
  if(!ro) window.addEventListener('resize',()=>instances.forEach(resize), {passive:true});
})();
