(function () {
  function init() {
    if (!window.gsap || !window.ScrollTrigger) return;
    const section = document.getElementById('monkeyBridge');
    const sticky = document.getElementById('monkeyBridgeSticky');
    const lines = [sticky?.querySelector('.bridge-word-left'), sticky?.querySelector('.bridge-word-right')];
    if (!section || lines.some(line => !line) || section.dataset.section02MotionReady === 'true') return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const tracks = lines.map((line, index) => {
      const phrase = line.textContent.trim();
      const first = document.createElement('span');
      first.className = 'bridge-word-copy';
      first.textContent = phrase;
      line.replaceChildren(first);
      return { line, first, phrase, index, start: 0, travel: 0, setX: gsap.quickSetter(line, 'x', 'px') };
    });
    section.dataset.section02MotionReady = 'true';
    gsap.set(lines, { xPercent: 0, x: 0 });

    function measureTravel() {
      const bounds = sticky.getBoundingClientRect();
      const width = Math.max(1, Math.min(document.documentElement.clientWidth, bounds.width));
      tracks.forEach(track => {
        const gap = parseFloat(getComputedStyle(track.line).columnGap) || 0;
        const stride = track.first.getBoundingClientRect().width + gap;
        if (stride < 1) return;
        track.start = -(track.index === 0 ? .16 : .40) * stride;
        track.travel = width * (track.index === 0 ? 2.1 : 1.65);
        const count = Math.max(4, Math.ceil((width - track.start + track.travel) / stride) + 1);
        while (track.line.children.length < count) {
          const copy = track.first.cloneNode(true);
          copy.setAttribute('aria-hidden', 'true');
          track.line.append(copy);
        }
        while (track.line.children.length > count) track.line.lastElementChild.remove();
      });
    }

    function moveLines({ progress }) {
      tracks.forEach(track => track.setX(track.start - track.travel * progress));
    }

    measureTravel();
    moveLines({ progress: 0 });
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onRefreshInit: measureTravel,
      onRefresh: moveLines,
      onUpdate: moveLines
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
