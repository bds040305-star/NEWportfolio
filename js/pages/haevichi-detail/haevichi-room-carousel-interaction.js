(function(){
const root=document.querySelector('#haevichi-section-4 .hae-room-carousel');
if(!root)return;
const view=root.querySelector('.hae-room-viewport'),slides=[...root.querySelectorAll('.hae-room-slide')],dots=[...root.querySelectorAll('.hae-room-dot')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let current=0,drag=false,startX=0,startScroll=0,moved=false;
function update(index){current=Math.max(0,Math.min(slides.length-1,index));dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(current===i)));}
function go(index){const i=(index+slides.length)%slides.length;update(i);view.scrollTo({left:slides[i].offsetLeft-slides[0].offsetLeft,behavior:reduce?'auto':'smooth'});}
root.querySelector('.hae-room-prev').addEventListener('click',()=>go(current-1));
root.querySelector('.hae-room-next').addEventListener('click',()=>go(current+1));
dots.forEach((dot,i)=>dot.addEventListener('click',()=>go(i)));
view.addEventListener('scroll',()=>{let nearest=0,distance=Infinity;slides.forEach((slide,i)=>{const d=Math.abs(view.scrollLeft-(slide.offsetLeft-slides[0].offsetLeft));if(d<distance){distance=d;nearest=i;}});update(nearest);},{passive:true});
view.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1));}});
view.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;drag=true;moved=false;startX=e.clientX;startScroll=view.scrollLeft;view.classList.add('is-dragging');view.setPointerCapture(e.pointerId);});
view.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-startX;if(Math.abs(dx)>4)moved=true;view.scrollLeft=startScroll-dx;});
function end(){if(!drag)return;drag=false;view.classList.remove('is-dragging');if(moved){let nearest=0,d=Infinity;slides.forEach((slide,i)=>{const t=Math.abs(view.scrollLeft-(slide.offsetLeft-slides[0].offsetLeft));if(t<d){d=t;nearest=i;}});go(nearest);}}
view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);view.addEventListener('lostpointercapture',end);
/* Ensure the first picture is aligned even after browser scroll restoration. */
if(view.scrollLeft!==0)view.scrollLeft=0;update(0);
})();
