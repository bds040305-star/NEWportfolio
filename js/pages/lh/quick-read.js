(() => {
  const nav = document.querySelector('#view-lh .lh-case-nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const targets = links.map(link => document.getElementById(link.getAttribute('href').slice(1)));
  if (!links.length || targets.some(target => !target)) return;
  let scheduled = false;
  let current = -1;
  function refresh() {
    scheduled = false;
    const readingLine = Math.max(96, nav.getBoundingClientRect().bottom + 20);
    let next = 0;
    for (let i = 0; i < targets.length; i++) {
      if (targets[i].getBoundingClientRect().top <= readingLine) next = i;
    }
    if (next === current) return;
    if (current >= 0) links[current].removeAttribute('aria-current');
    links[next].setAttribute('aria-current', 'location');
    current = next;
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(refresh);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  refresh();
})();
