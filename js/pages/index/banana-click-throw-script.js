(function(){
  const layer=document.createElement('div');
  layer.className='banana-throw-layer';
  layer.setAttribute('aria-hidden','true');
  document.body.appendChild(layer);

  const bananaSVG=`<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M16 18c8 19 23 31 43 29 5-.5 8 3 5 8-7 11-23 15-36 8C15 56 8 40 9 25c.5-7 4-10 7-7Z" fill="#FFD84A" stroke="#2B2117" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M18 21c8 15 21 24 38 23" fill="none" stroke="#FFF2A0" stroke-width="4" stroke-linecap="round" opacity=".9"/>
    <path d="M11 22c-3-5 0-10 5-11 4-1 7 1 8 4" fill="#6E4A20" stroke="#2B2117" stroke-width="3" stroke-linecap="round"/>
    <path d="M59 47c4 1 7 3 8 7" fill="none" stroke="#6E4A20" stroke-width="4" stroke-linecap="round"/>
  </svg>`;

  function burst(x,y){
    for(let i=0;i<4;i++){
      const dot=document.createElement('i');
      dot.className='banana-pop';
      layer.appendChild(dot);
      gsap.set(dot,{x:x-6,y:y-6,scale:.35,opacity:.9});
      const a=(Math.PI*2/4)*i + Math.random()*.3;
      const d=28+Math.random()*18;
      gsap.to(dot,{x:x-6+Math.cos(a)*d,y:y-6+Math.sin(a)*d,scale:1.5,opacity:0,duration:.48,ease:'power2.out',onComplete:()=>dot.remove()});
    }
  }

  function monkeyReaction(){
    const wave=document.querySelector('.character-zone.flow-master .character-img.wave.active') || document.querySelector('.character-img.wave.active');
    if(!wave || typeof gsap==='undefined') return;
    const scaleNow=gsap.getProperty(wave,'scale') || 1;
    const yNow=gsap.getProperty(wave,'y') || 0;
    const rotNow=gsap.getProperty(wave,'rotation') || 0;
    gsap.timeline({defaults:{overwrite:true}})
      .to(wave,{scale:scaleNow*1.08,y:yNow-8,rotation:rotNow+5,duration:.10,ease:'power2.out'})
      .to(wave,{scale:scaleNow*.96,y:yNow+3,rotation:rotNow-3,duration:.10,ease:'power2.inOut'})
      .to(wave,{scale:scaleNow,y:yNow,rotation:rotNow,duration:.22,ease:'back.out(2)'});
  }

  function throwBanana(x,y){
    if(typeof gsap==='undefined') return;
    const el=document.createElement('div');
    el.className='banana-throw';
    el.innerHTML=bananaSVG;
    layer.appendChild(el);

    const dir=Math.random()<.5?-1:1;
    const dx=dir*(90+Math.random()*130);
    const up=110+Math.random()*100;
    const down=110+Math.random()*120;
    const spin=dir*(260+Math.random()*260);

    gsap.set(el,{x:x-29,y:y-29,scale:.15,rotation:-18*dir,opacity:0});
    burst(x,y);
    const tl=gsap.timeline({onComplete:()=>el.remove()});
    tl.to(el,{scale:1.05,opacity:1,duration:.14,ease:'back.out(2.8)'})
      .to(el,{x:x-29+dx*.62,y:y-29-up,rotation:spin*.55,scale:.95,duration:.42,ease:'power2.out'},'<')
      .to(el,{x:x-29+dx,y:y-29+down,rotation:spin,scale:.72,opacity:.05,duration:.48,ease:'power2.in'});
    monkeyReaction();
  }

  window.addEventListener('click',e=>{
    if(!document.body.classList.contains('vertical-ready')) return; // intro untouched
    if(e.button && e.button!==0) return;
    throwBanana(e.clientX,e.clientY);
  },{passive:true});
})();
