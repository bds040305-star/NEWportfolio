(function () {
  function init() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    const section = document.getElementById('monkeyBridge');
    const sticky = document.getElementById('monkeyBridgeSticky');
    const top = sticky?.querySelector('.bridge-word-left');
    const bottom = sticky?.querySelector('.bridge-word-right');
    if (!section || !top || !bottom || section.dataset.section02MotionReady === 'true') return;
    section.dataset.section02MotionReady = 'true';

    const lines = [top, bottom];
    const edgeGap = 6;
    function visibleBounds() {
      const { left, right } = sticky.getBoundingClientRect();
      return {
        left: Math.max(0, left),
        right: Math.min(document.documentElement.clientWidth, right),
        center: (left + right) / 2
      };
    }

    function fit() {
      const { left, right } = visibleBounds();
      lines.forEach(line => {
        line.style.fontSize = '100px';
        const width = line.getBoundingClientRect().width;
        line.style.fontSize = Math.min(100, 100 * (right - left) * .76 / width) + 'px';
      });
    }

    function edgeOffset(line, side) {
      const bounds = visibleBounds();
      const halfWidth = line.getBoundingClientRect().width / 2;
      if (side === 'left') return bounds.left + edgeGap + halfWidth - bounds.center;
      return bounds.right - edgeGap - halfWidth - bounds.center;
    }

    gsap.set(lines, { xPercent: -50, x: 0 });
    const setTopX = gsap.quickSetter(top, 'x', 'px');
    const setBottomX = gsap.quickSetter(bottom, 'x', 'px');
    let topLeft, topRight, bottomLeft, bottomRight;
    function measureTravel() {
      fit();
      topLeft = edgeOffset(top, 'left');
      topRight = edgeOffset(top, 'right');
      bottomLeft = edgeOffset(bottom, 'left');
      bottomRight = edgeOffset(bottom, 'right');
    }

    function moveLines({ progress }) {
      setTopX(gsap.utils.interpolate(topRight, topLeft, progress));
      setBottomX(gsap.utils.interpolate(bottomLeft, bottomRight, progress));
    }

    measureTravel();
    ScrollTrigger.create({
      trigger: section,
      start: 'top 80%',
      end: () => 'bottom ' + sticky.offsetHeight + 'px',
      onRefreshInit: measureTravel,
      onRefresh: moveLines,
      onUpdate: moveLines
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
