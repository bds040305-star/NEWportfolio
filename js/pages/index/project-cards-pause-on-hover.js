(() => {
  const viewport = document.getElementById('projectMarqueeViewport');
  if (!viewport) return;
  // Keep the marquee still while the pointer is over it, so the cards don't slide under the cursor.
  viewport.addEventListener('pointerenter', () => {
    const track = document.getElementById('projectMarqueeTrack');
    if (track) track.dataset.userHoverPause = 'true';
  });
  viewport.addEventListener('pointerleave', () => {
    const track = document.getElementById('projectMarqueeTrack');
    if (track) delete track.dataset.userHoverPause;
  });
})();
