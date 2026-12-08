(() => {
  'use strict';
  const card = document.querySelector('#haevichi-section-4 .hae-user-test__strength');
  if (!card) return;
  const view = card.querySelector('.hae-user-test__viewport');
  const slides = [...card.querySelectorAll('.hae-user-test__photo')];
  const dots = [...card.querySelectorAll('.hae-user-test__dot')];
  if (!view || !slides.length || slides.length !== dots.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0, intended = null, timer = 0, drag = null;
  const position = i => slides[i].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
  const nearest = () => slides.reduce((best, _, i) => Math.abs(view.scrollLeft-position(i)) < Math.abs(view.scrollLeft-position(best)) ? i : best, 0);
  function mark(index) {
    selected = index;
    dots.forEach((dot,i) => {
      dot.classList.toggle('hae-user-test__dot--active', i === index);
      dot.setAttribute('aria-current', String(i === index));
    });
  }
  function settle() {
    clearTimeout(timer);
    intended = null;
    mark(nearest());
  }
  function go(index) {
    index = (index + slides.length) % slides.length;
    intended = index;
    mark(index);
    view.scrollTo({left:position(index), behavior:reduced.matches?'instant':'smooth'});
    clearTimeout(timer);
    timer = setTimeout(settle, 450);
  }
  card.querySelector('.hae-user-test__arrow--prev').addEventListener('click', () => go((intended ?? selected)-1));
  card.querySelector('.hae-user-test__arrow--next').addEventListener('click', () => go((intended ?? selected)+1));
  dots.forEach((dot,i) => dot.addEventListener('click', () => go(i)));
  view.addEventListener('scroll', () => {
    if (intended === null || drag) mark(nearest());
    clearTimeout(timer);
    timer = setTimeout(settle, 140);
  }, {passive:true});
  view.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault(); go((intended ?? selected)+(e.key==='ArrowRight'?1:-1));
    }
  });
  view.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    e.preventDefault(); // Dragging must not draw a keyboard-focus ring.
    intended = null; clearTimeout(timer);
    drag = { id:e.pointerId, x:e.clientX, left:view.scrollLeft, moved:false };
    view.classList.add('is-dragging');
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX-drag.x;
    if (Math.abs(dx)>4) drag.moved=true;
    if (drag.moved) { e.preventDefault(); view.scrollLeft=drag.left-dx; }
  });
  function end(e) {
    if (!drag || e.pointerId!==drag.id) return;
    const index=nearest(), moved=drag.moved;
    drag=null; view.classList.remove('is-dragging');
    if (moved) go(index);
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>view.addEventListener(type,end));
  // Convert a vertical mouse wheel into horizontal travel only while the gallery can move.
  view.addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX)>Math.abs(e.deltaY)) return;
    const step=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?view.clientWidth:1);
    const max=view.scrollWidth-view.clientWidth;
    if ((step>0&&view.scrollLeft>=max-2)||(step<0&&view.scrollLeft<=2)||!step) return;
    e.preventDefault();
    intended=null;
    view.scrollLeft+=step;
  }, {passive:false});
  const ro=new ResizeObserver(()=>{const i=selected;view.scrollTo({left:position(i),behavior:'instant'});});
  ro.observe(view);
  mark(0);
})();
