/* Keep authored desktop artwork proportions with responsive native mobile counterparts. */
(()=>{
 const root=document.getElementById('apple-main');if(!root)return;
 const sections=[...root.querySelectorAll('.atx-source-section')];
 const resize=()=>{
  const w=Math.min(root.clientWidth,1920);
  for(const s of sections){
   const canvas=s.firstElementChild;
   canvas.style.setProperty('--atx-scale',String(w/Number(s.style.getPropertyValue('--atx-source-w'))));
   const color=getComputedStyle(canvas.firstElementChild).backgroundColor;
   if(color!=='rgba(0, 0, 0, 0)')s.style.backgroundColor=color;
  }
 };
 const observer=new ResizeObserver(resize);observer.observe(root);resize();
 const mq=matchMedia('(min-width:1024px)');
 function jump(){const key=location.hash.slice(1);if(key&&mq.matches&&!key.startsWith('desktop-')&&key!=='apple-hero')document.getElementById('desktop-'+key)?.scrollIntoView({block:'start'});}
 window.addEventListener('load',jump,{once:true});window.addEventListener('hashchange',jump);
 window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
})();
