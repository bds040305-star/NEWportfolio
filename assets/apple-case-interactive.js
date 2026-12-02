(() => {
  const intro = document.querySelector('.apple-intro');
  const video = document.getElementById('apple-intro-video');
  const toggle = document.getElementById('apple-intro-toggle');
  const skip = document.getElementById('apple-intro-skip');
  const cover = document.getElementById('apple-hero');
  const page = document.querySelector('.fig-page');
  const header = document.querySelector('.site-bar');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const embedded = window.parent !== window;
  if (embedded) header.hidden = true;

  function showCover() {
    if (intro.hidden || intro.classList.contains('apple-intro--closing')) return;
    intro.classList.add('apple-intro--closing');
    video.pause();
    page.inert = false;
    header.inert = false;
    document.documentElement.classList.remove('apple-intro-playing');
    window.scrollTo({ top: 0, behavior: 'instant' });
    cover.focus({ preventScroll: true });
    window.setTimeout(() => { intro.hidden = true; }, 320);
  }

  skip.addEventListener('click', showCover);
  intro.addEventListener('keydown', event => {
    if (event.key === 'Escape') showCover();
  });
  toggle.addEventListener('click', () => {
    if (video.paused) video.play().catch(showCover);
    else video.pause();
  });
  video.addEventListener('play', () => { toggle.textContent = '일시정지'; });
  video.addEventListener('pause', () => { toggle.textContent = '인트로 재생'; });
  video.addEventListener('ended', showCover);
  video.addEventListener('error', showCover);

  if (!reducedMotion.matches && !window.location.hash && !video.error) {
    page.inert = true;
    header.inert = true;
    document.documentElement.classList.add('apple-intro-playing');
    intro.hidden = false;
    skip.focus({ preventScroll: true });

    const startupTimeout = window.setTimeout(showCover, 7000);
    video.addEventListener('playing', () => window.clearTimeout(startupTimeout), { once: true });
  }

  if (embedded) {
    window.parent.postMessage({ type: 'apple-case-ready' }, window.location.origin);
  }
  if (!intro.hidden) {
    requestAnimationFrame(() => {
      if (!intro.hidden && !intro.classList.contains('apple-intro--closing')) {
        video.play().catch(showCover);
      }
    });
  }
})();
