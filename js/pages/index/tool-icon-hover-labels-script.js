(function(){
  const names = ['Figma','VS Code','HTML5','CSS3','JavaScript','GSAP','GitHub','Sass','React','Tailwind CSS','Vite','Zustand','AOS','ScrollTrigger'];
  function init(){
    const stage=document.getElementById('toolFlowStage');
    if(!stage)return;
    stage.querySelectorAll('.tool-orbit').forEach((icon)=>{
      if(icon.querySelector('.tool-name-tooltip'))return;
      const index=Number(icon.dataset.icon);
      const name=names[index]||'Design / Dev Tool';
      const tip=document.createElement('span');
      tip.className='tool-name-tooltip';tip.textContent=name;tip.setAttribute('aria-hidden','true');
      icon.appendChild(tip);
      icon.setAttribute('aria-label',name);
      icon.removeAttribute('aria-hidden');
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
