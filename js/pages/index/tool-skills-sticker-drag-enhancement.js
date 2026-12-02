(function(){
  const init = () => {
    const stage = document.getElementById('toolFlowStage');
    if (!stage || typeof gsap === 'undefined') return;
    const icons = Array.from(stage.querySelectorAll('.tool-orbit'));
    if (!icons.length) return;

    icons.forEach((icon, index) => {
      if (icon.dataset.stickerDragReady === '1') return;
      icon.dataset.stickerDragReady = '1';

      // The wrapper owns the user's manual offset; GSAP/ScrollTrigger remains
      // the sole owner of the icon's scroll-driven entrance and travel.
      const layer = document.createElement('div');
      layer.className = 'tool-drag-layer';
      layer.dataset.dragIndex = String(index);
      icon.parentNode.insertBefore(layer, icon);
      layer.appendChild(icon);

      icon.setAttribute('role', 'img');
      icon.setAttribute('aria-label', '툴 스티커. 마우스나 손가락으로 끌어서 이동할 수 있어요.');
      icon.setAttribute('tabindex', '0');

      let dragging = false;
      let pointerId = null;
      let startX = 0, startY = 0, baseX = 0, baseY = 0;
      let moved = false;
      const state = { x: 0, y: 0 };
      const setLayerX = gsap.quickSetter(layer, 'x', 'px');
      const setLayerY = gsap.quickSetter(layer, 'y', 'px');
      const applyOffset = () => { setLayerX(state.x); setLayerY(state.y); };

      icon.addEventListener('pointerdown', (event) => {
        if (event.button !== undefined && event.button !== 0) return;
        dragging = true;
        moved = false;
        pointerId = event.pointerId;
        startX = event.clientX;
        startY = event.clientY;
        baseX = state.x;
        baseY = state.y;
        icon.classList.add('is-sticker-dragging');
        layer.style.zIndex = '120';
        if (icon.setPointerCapture) {
          try { icon.setPointerCapture(pointerId); } catch (_) {}
        }
        event.preventDefault();
      });

      icon.addEventListener('pointermove', (event) => {
        if (!dragging || event.pointerId !== pointerId) return;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
        state.x = baseX + dx;
        state.y = baseY + dy;
        applyOffset();
      });

      const finishDrag = (event) => {
        if (!dragging || (event && event.pointerId !== undefined && event.pointerId !== pointerId)) return;
        dragging = false;
        pointerId = null;
        icon.classList.remove('is-sticker-dragging');
        layer.style.zIndex = '';
        if (moved) {
          gsap.to(layer, { rotation: 0, scale: 1, duration: .28, ease: 'back.out(2.2)', overwrite: 'auto' });
          // Prevent a drag-release from being interpreted as an accidental click.
          icon.dataset.justDragged = '1';
          window.setTimeout(() => { delete icon.dataset.justDragged; }, 120);
        }
      };
      icon.addEventListener('pointerup', finishDrag);
      icon.addEventListener('pointercancel', finishDrag);
      icon.addEventListener('lostpointercapture', finishDrag);

      // Keyboard users can nudge a focused sticker with arrow keys.
      icon.addEventListener('keydown', (event) => {
        const step = event.shiftKey ? 32 : 12;
        let handled = true;
        let targetX = state.x, targetY = state.y;
        if (event.key === 'ArrowLeft') targetX -= step;
        else if (event.key === 'ArrowRight') targetX += step;
        else if (event.key === 'ArrowUp') targetY -= step;
        else if (event.key === 'ArrowDown') targetY += step;
        else handled = false;
        if (handled) {
          event.preventDefault();
          gsap.to(state, { duration: .16, x: targetX, y: targetY, onUpdate: applyOffset, ease: 'power2.out' });
        }
      });
    });

    // The stage is intentionally visually transparent to pointer targeting;
    // each icon opts back in via pointer-events:auto.
    stage.removeAttribute('aria-hidden');
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
