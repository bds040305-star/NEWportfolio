/* Scale source artboards without changing their individual layer geometry.
   Tablet and phone use the project’s readable normal-flow layouts. */
(() => {
  const root = document.getElementById('view-lh');
  if (!root) return;
  const sections = [...root.querySelectorAll('.lhx-source-section')];
  const previews = [...root.querySelectorAll('.lhx-native-preview')];
  function resize(){
    const viewport = Math.min(root.clientWidth,1920);
    for (const section of sections){
      const canvas = section.firstElementChild;
      canvas.style.setProperty('--lhx-scale',viewport/Number(section.style.getPropertyValue('--lhx-source-w')));
      const color = getComputedStyle(canvas.firstElementChild).backgroundColor;
      if(color!=='rgba(0, 0, 0, 0)')section.style.backgroundColor=color;
    }
    for(const preview of previews){
      const width=preview.parentElement.clientWidth;
      if(width)preview.style.setProperty('--lhx-preview-scale',width/Number(preview.style.getPropertyValue('--lhx-preview-w')));
    }
  }
  const observer=new ResizeObserver(resize);observer.observe(root);
  previews.forEach(p=>observer.observe(p.parentElement));
  resize();
  const mq=matchMedia('(min-width:1024px)');
  function jump(){
    const key=location.hash.slice(1);
    if(!key || !mq.matches || key.startsWith('desktop-'))return;
    document.getElementById('desktop-'+key)?.scrollIntoView({block:'start'});
  }
  window.addEventListener('load',jump,{once:true});
  window.addEventListener('hashchange',jump);
  // Figma toggle variants use the real exported icon assets and accessible state.
  root.querySelectorAll('[data-lhx-toggle]').forEach(button=>{
    const img=button.querySelector('img');
    if(!img)return;
    button.addEventListener('click',()=>{
      const on=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(on));
      img.src='assets/images/lh-figma/dec25/'+(on?'c2f417b5ac98b178.svg':'677db5433f5bfc40.svg');
    });
  });
  window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
})();
