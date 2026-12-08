(() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  if (q.has('design') || q.has('haevichi-design') || q.get('detail-motion') === 'off') return;
  const section = document.getElementById('haevichi-section-15');
  const cards = [...(section?.querySelectorAll('[data-facility-float]') || [])];
  if (!cards.length) return;
  const observer = window.IntersectionObserver ? new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('hae-float-visible', entry.isIntersecting);
  }, { rootMargin: '64px 0px' }) : null;
  const states = new Map();
  const clamp = (n, min, max) => min <= max ? Math.min(max, Math.max(min, n)) : 0;
  function setOffset(card, state, x, y) {
    state.x = x; state.y = y;
    card.style.setProperty('--facility-drag-x', x + 'px');
    card.style.setProperty('--facility-drag-y', y + 'px');
  }
  // The legacy artboard is CSS-zoomed: pointer deltas are viewport pixels,
  // while the card's translate values are its unscaled local CSS pixels.
  function bounds(card, state) {
    const r = card.getBoundingClientRect();
    const s = section.getBoundingClientRect();
    const scale = r.width / card.offsetWidth || 1;
    const safe = 32 * scale;
    const x0 = r.left - state.x * scale;
    const y0 = r.top - state.y * scale;
    return {
      scale,
      minX: Math.max(-320, (Math.max(0, s.left) + safe - x0) / scale),
      maxX: Math.min(320, (Math.min(document.documentElement.clientWidth, s.right) - safe - r.width - x0) / scale),
      minY: Math.max(-260, (s.top + safe - y0) / scale),
      maxY: Math.min(260, (s.bottom - safe - r.height - y0) / scale)
    };
  }
  function move(card, state, x, y, b) {
    setOffset(card, state, clamp(x, b.minX, b.maxX), clamp(y, b.minY, b.maxY));
  }
  for (const card of cards) {
    const state = {x: 0, y: 0, pointer: null};
    states.set(card, state);
    card.classList.add('hae-float-ready');
    card.tabIndex = 0;
    card.setAttribute('aria-description', '방향키로 카드를 이동하고 Escape 키로 원래 위치로 돌아갈 수 있습니다.');
    if (observer) observer.observe(card); else card.classList.add('hae-float-visible');
    card.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.pointerType === 'touch' || state.pointer) return;
      e.preventDefault();
      card.focus({preventScroll:true});
      card.classList.add('hae-float-dragging');
      const b = bounds(card, state);
      state.pointer = {id:e.pointerId, startX:e.clientX, startY:e.clientY, x:state.x, y:state.y, bounds:b};
      card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', e => {
      const p = state.pointer;
      if (!p || p.id !== e.pointerId) return;
      e.preventDefault();
      const dx = e.clientX-p.startX, dy = e.clientY-p.startY;
      if (!p.moved && Math.hypot(dx,dy) < 3) return;
      p.moved = true;
      move(card, state, p.x+dx/p.bounds.scale, p.y+dy/p.bounds.scale, p.bounds);
    });
    const end = e => {
      if (!state.pointer || e.pointerId !== state.pointer.id) return;
      state.pointer = null;
      card.classList.remove('hae-float-dragging');
      if (card.hasPointerCapture(e.pointerId)) card.releasePointerCapture(e.pointerId);
    };
    for (const type of ['pointerup','pointercancel','lostpointercapture']) card.addEventListener(type,end);
    card.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault(); setOffset(card,state,0,0); return;
      }
      const direction = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if (!direction) return;
      e.preventDefault();
      const amount = e.shiftKey ? 24 : 10;
      move(card,state,state.x+direction[0]*amount,state.y+direction[1]*amount,bounds(card,state));
    });
  }
  window.addEventListener('resize', () => {
    for (const [card,state] of states) {
      if (!state.pointer && (state.x || state.y)) move(card,state,state.x,state.y,bounds(card,state));
    }
  }, {passive:true});
  window.addEventListener('pagehide', () => observer?.disconnect(), {once:true});
})();
