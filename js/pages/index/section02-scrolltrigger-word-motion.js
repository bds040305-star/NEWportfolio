(function () {
  function init() {
    const section = document.getElementById('monkeyBridge');
    const sticky = document.getElementById('monkeyBridgeSticky');
    const lines = [sticky?.querySelector('.bridge-word-left'), sticky?.querySelector('.bridge-word-right')];
    if (!section || lines.some(line => !line) || section.dataset.section02MotionReady === 'true') return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    const tracks = lines.map((line, index) => {
      const first = document.createElement('span');
      first.className = 'bridge-word-copy';
      first.textContent = line.textContent.trim();
      line.replaceChildren(first);
      return { line, first, index, stride: 0, travel: 0 };
    });
    section.dataset.section02MotionReady = 'true';

    let frame = 0, last = 0, current = 0, target = 0;
    let readScroll = true, remeasure = true;
    const clamp = value => Math.max(0, Math.min(1, value));
    const modulo = (value, length) => ((value % length) + length) % length;

    function measure() {
      const width = Math.max(1, sticky.clientWidth);
      tracks.forEach(track => {
        const gap = parseFloat(getComputedStyle(track.line).columnGap) || 0;
        const stride = track.first.getBoundingClientRect().width + gap;
        if (stride < 1) return;
        track.stride = stride;
        track.travel = width * (track.index === 0 ? 2.1 : -1.65);
        // Only keep enough repeated text to cover the viewport plus a seamless overlap.
        const count = Math.max(3, Math.ceil(width / stride) + 2);
        while (track.line.children.length < count) {
          const copy = track.first.cloneNode(true);
          copy.setAttribute('aria-hidden', 'true');
          track.line.append(copy);
        }
        while (track.line.children.length > count) track.line.lastElementChild.remove();
      });
    }

    function readProgress() {
      // Use the live section geometry: opening the intro shutter changes its position.
      const rect = section.getBoundingClientRect();
      return clamp((window.innerHeight - rect.top) / Math.max(1, window.innerHeight + rect.height));
    }

    function draw() {
      tracks.forEach(track => {
        if (!track.stride) return;
        const offset = -(track.index === 0 ? .16 : .40) * track.stride + track.travel * current;
        // Wrap at one identical phrase, not the end of a long rasterized track.
        const x = modulo(offset, track.stride) - track.stride;
        track.line.style.transform = 'translate3d(' + x + 'px,0,0)';
      });
    }

    function tick(now) {
      frame = 0;
      if (remeasure) { remeasure = false; measure(); readScroll = true; }
      if (readScroll) { readScroll = false; target = readProgress(); }
      // Time-based damping produces consistent smoothing at 30/60/120Hz.
      const dt = last ? Math.min(80, Math.max(0, now - last)) : 16.7;
      last = now;
      current += (target - current) * (1 - Math.exp(-dt / 165));
      if (Math.abs(target - current) < .00015) current = target;
      draw();
      if (current !== target || remeasure || readScroll) frame = requestAnimationFrame(tick);
      else last = 0;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function scroll() { readScroll = true; schedule(); }
    function resize() { remeasure = true; schedule(); }

    measure();
    remeasure = false;
    current = target = readProgress();
    readScroll = false;
    draw();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('load', resize, { once: true });
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(resize);
      observer.observe(sticky);
      observer.observe(section);
      observer.observe(document.body);
    }
    document.fonts?.ready.then(resize);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
