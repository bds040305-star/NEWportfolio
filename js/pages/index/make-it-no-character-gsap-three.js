(() => {
  const section=document.querySelector('.v-story');
  const visual=section?.querySelector('.makeit-visual');
  const copy=section?.querySelector('.v-story-copy');
  const nodes=[...(section?.querySelectorAll('.makeit-node')||[])];
  const core=section?.querySelector('.makeit-core');
  const feedback=section?.querySelector('.makeit-feedback');
  if(!section||!visual)return;
  const gsap=window.gsap;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stages=[
    {index:'01',title:'NOTICE',caption:'OBSERVE THE PROBLEM',message:'관찰은 좋은 경험의 시작입니다. 사용자가 멈추거나 망설이는 순간을 찾습니다.'},
    {index:'02',title:'DESIGN',caption:'SHAPE THE EXPERIENCE',message:'발견한 문제를 명확한 흐름과 인터페이스로 바꾸고, 사용자의 다음 행동을 설계합니다.'},
    {index:'03',title:'BUILD',caption:'MAKE IT FEEL REAL',message:'프로토타입과 코드, 움직임을 연결해 실제로 반응하는 경험으로 완성합니다.'}
  ];
  if(gsap&&window.ScrollTrigger){
    gsap.registerPlugin(window.ScrollTrigger);
    gsap.fromTo(copy,{y:35,autoAlpha:0},{y:0,autoAlpha:1,duration:.9,ease:'power3.out',scrollTrigger:{trigger:section,start:'top 68%',once:true}});
    gsap.fromTo(nodes,{y:20,autoAlpha:0},{y:0,autoAlpha:1,duration:.65,stagger:.13,ease:'power3.out',scrollTrigger:{trigger:section,start:'top 65%',once:true}});
  }
  function selectStage(i){
    nodes.forEach((node,j)=>{node.classList.toggle('is-active',i===j);node.setAttribute('aria-pressed',String(i===j));});
    const stage=stages[i];
    if(core){
      core.querySelector('.core-index').textContent=stage.index;
      core.querySelector('strong').innerHTML=stage.title==='BUILD'?'MAKE<br>IT MOVE.':stage.title==='DESIGN'?'DESIGN<br>THE FEELING.':'NOTICE<br>THE DETAILS.';
      core.querySelector('.core-caption').innerHTML=stage.caption.replaceAll(' ','<br>');
      if(gsap&&!reduced)gsap.fromTo(core,{scale:.96,rotation:-2},{scale:1,rotation:0,duration:.7,ease:'elastic.out(1,.5)'});
    }
    if(feedback)feedback.textContent=stage.message;
    if(visual.userData.orbit)visual.userData.orbit.energy=[.35,.65,1][i];
  }
  nodes.forEach((node,i)=>node.addEventListener('click',()=>selectStage(i)));
  visual.addEventListener('pointermove',e=>{
    if(reduced||!gsap||e.pointerType==='touch')return;
    const r=visual.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    gsap.to(core,{x:x*14,y:y*14,duration:.45,ease:'power2.out',overwrite:'auto'});
  },{passive:true});
  visual.addEventListener('pointerleave',()=>{if(gsap&&!reduced)gsap.to(core,{x:0,y:0,duration:.55,ease:'power3.out'});},{passive:true});
  selectStage(0);

  // Abstract Three.js orbit + particles; intentionally no character or mascot imagery.
  if(reduced||!window.THREE)return;
  try{
    const THREE=window.THREE,canvas=document.createElement('canvas');
    canvas.id='makeItThreeCanvas';canvas.setAttribute('aria-hidden','true');visual.prepend(canvas);
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,100);
    camera.position.set(0,0,8);
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    scene.add(new THREE.AmbientLight(0xffffff,1.1));
    const group=new THREE.Group();scene.add(group);
    const material=new THREE.MeshBasicMaterial({color:0xffe8d8,transparent:true,opacity:.48});
    const ring1=new THREE.Mesh(new THREE.TorusGeometry(1.65,.008,8,160),material);
    const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.15,.006,8,160),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.24}));
    ring1.rotation.set(.72,.2,.35);ring2.rotation.set(1.18,-.3,-.25);group.add(ring1,ring2);
    const count=window.innerWidth<760?48:100,positions=new Float32Array(count*3);
    for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,r=2+Math.random()*.8;positions[i*3]=Math.cos(a)*r;positions[i*3+1]=(Math.random()-.5)*4.8;positions[i*3+2]=(Math.random()-.5)*1.2;}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const particles=new THREE.Points(geometry,new THREE.PointsMaterial({color:0xfff2e8,size:.022,transparent:true,opacity:.58}));scene.add(particles);
    const orbit={energy:.35};visual.userData.orbit=orbit;
    let w=1,h=1,raf=0,last=0,disposed=false,tx=0,ty=0,px=0,py=0;
    const resize=()=>{const r=visual.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w<600?9.5:8;camera.updateProjectionMatrix();};
    const move=e=>{const r=visual.getBoundingClientRect();tx=((e.clientX-r.left)/Math.max(1,r.width)-.5)*2;ty=((e.clientY-r.top)/Math.max(1,r.height)-.5)*2;};
    visual.addEventListener('pointermove',move,{passive:true});window.addEventListener('resize',resize,{passive:true});resize();
    const render=t=>{if(disposed)return;raf=requestAnimationFrame(render);if(document.hidden||t-last<30)return;last=t;px+=(tx-px)*.035;py+=(ty-py)*.035;ring1.rotation.z+=.0012+orbit.energy*.001;ring2.rotation.z-=.001;group.rotation.y=px*.14;group.rotation.x=py*.1;particles.rotation.y+=.0003;particles.rotation.x=py*.035;material.opacity=.25+orbit.energy*.25;renderer.render(scene,camera);};
    const orbitVisibility = new IntersectionObserver(([entry]) => {
      if (disposed) return;
      if (entry.isIntersecting && !raf) raf = requestAnimationFrame(render);
      else if (!entry.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    orbitVisibility.observe(visual);
    window.addEventListener('pagehide',()=>{disposed=true;cancelAnimationFrame(raf);orbitVisibility.disconnect();visual.removeEventListener('pointermove',move);window.removeEventListener('resize',resize);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});renderer.dispose();},{once:true});
  }catch(err){visual.querySelector('#makeItThreeCanvas')?.remove();console.warn('[Make It] Three.js visual unavailable:',err);}
})();
