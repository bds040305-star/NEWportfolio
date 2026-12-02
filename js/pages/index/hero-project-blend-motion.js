(function(){
  function init(){
    if(!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const hero=document.querySelector('.intro');
    const projects=document.querySelector('#works');
    if(!hero || !projects || hero.dataset.projectBlendReady==='true') return;
    hero.dataset.projectBlendReady='true';
    const blend=document.createElement('div');
    blend.className='hero-project-blend';
    blend.setAttribute('aria-hidden','true');
    hero.appendChild(blend);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced) return;
    gsap.set(blend,{opacity:0,y:12});
    gsap.timeline({
      scrollTrigger:{
        trigger:projects,
        start:'top bottom',
        end:'top 58%',
        scrub:0.7,
        invalidateOnRefresh:true
      }
    })
    .to(blend,{opacity:1,y:0,duration:0.55,ease:'none'},0)
    .to(hero,{filter:'blur(2.5px)',scale:0.995,transformOrigin:'center bottom',duration:0.55,ease:'none'},0)
    .to(projects, {filter:'blur(0px)',duration:0.55,ease:'none'},0);
    gsap.timeline({
      scrollTrigger:{
        trigger:projects,
        start:'top bottom',
        end:'top 68%',
        scrub:0.7,
        invalidateOnRefresh:true
      }
    }).to(projects,{filter:'blur(0px)',duration:1,ease:'none'},0);
    ScrollTrigger.refresh();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  window.addEventListener('load',()=>{ if(window.ScrollTrigger) ScrollTrigger.refresh(); },{once:true});
})();
