(() => {
  const q = new URLSearchParams(location.search);
  if (q.has('design') || q.has('haevichi-design') || q.get('detail-motion') === 'off') return;
  const cards = [...document.querySelectorAll('#haevichi-section-15 [data-facility-float]')];
  if (!cards.length || !window.IntersectionObserver) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('hae-float-visible', entry.isIntersecting);
  }, { rootMargin: '64px 0px' });
  cards.forEach(card => observer.observe(card));
})();
