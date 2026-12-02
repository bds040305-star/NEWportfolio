(() => {
  const video = document.getElementById('apple-intro-video');
  const intro = video.closest('.apple-intro');
  const toggle = document.getElementById('apple-intro-toggle');
  const skip = document.getElementById('apple-intro-skip');
  const cover = document.getElementById('apple-hero');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showCover() {
    video.pause();
    cover.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  }

  skip.addEventListener('click', event => {
    event.preventDefault();
    showCover();
  });
  toggle.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  });
  video.addEventListener('play', () => { toggle.textContent = '일시정지'; });
  video.addEventListener('pause', () => { toggle.textContent = '인트로 재생'; });
  video.addEventListener('ended', () => {
    const bounds = intro.getBoundingClientRect();
    if (bounds.bottom > Math.min(innerHeight * .45, bounds.height * .5)) showCover();
  });
  if (!reduced.matches) video.play().catch(() => {});

  const iframe = document.getElementById('apple-prototype-frame');
  document.getElementById('apple-prototype-open').addEventListener('click', () => {
    iframe.hidden = false;
    iframe.src = iframe.dataset.src;
    document.getElementById('apple-prototype-launch').hidden = true;
    iframe.focus();
  });

  if (!reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        const heading = [...target.children].find(node =>
          node.matches('.fig-text') && node.textContent.trim());
        if (heading && !heading.style.transform) heading.classList.add('apple-enter');
        observer.unobserve(target);
      }
    }, { threshold: .16 });
    document.querySelectorAll('.fig-section:not(.apple-intro)').forEach(section => observer.observe(section));
  }
})();
