import * as THREE from './vendor/three.module.js';

// Render only a small patch on press. Shared geometry and skeletons keep the
// depth test in sync with the visible pose, including the eating skin weights.
export function createPartPicker(renderer, camera, model, viewport = renderer.domElement) {
  const scene = new THREE.Scene(), view = camera.clone(), pairs = [];
  const parts = [null,'face','body','hand','foot'];
  const target = new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});
  let pixels = new Uint8Array(4);
  model.traverse(source=>{
    if(!source.isMesh || !source.name.startsWith('Character_')) return;
    const group = source.name.startsWith('Character_Head') ? 1 :
      source.name.startsWith('Character_Arm') ? 3 :
      source.name.startsWith('Character_Leg') ? 4 : 2;
    const material = new THREE.ShaderMaterial({
      uniforms:{part:{value:group}},side:THREE.DoubleSide, toneMapped:false,
      vertexShader:`
        #include <common>
        #include <skinning_pars_vertex>
        varying float restHeight;
        void main(){
          restHeight=position.y;
          #include <skinbase_vertex>
          #include <begin_vertex>
          #include <skinning_vertex>
          #include <project_vertex>
        }`,
      fragmentShader:`
        varying float restHeight;
        uniform float part;
        void main(){
          float id=part;
          if((part==3.0 && restHeight>.455)||(part==4.0 && restHeight>.225)) id=2.0;
          gl_FragColor=vec4(id/255.0,0.,0.,1.);
        }`
    });
    const proxy=source.clone(false);
    proxy.material=material;
    proxy.frustumCulled=proxy.castShadow=proxy.receiveShadow=proxy.matrixAutoUpdate=false;
    scene.add(proxy); pairs.push([source,proxy]);
  });
  function pick(clientX,clientY,pointerType='mouse'){
    const rect=viewport.getBoundingClientRect();
    const x=clientX-rect.left,y=clientY-rect.top;
    if(!(x>=0&&x<rect.width&&y>=0&&y<rect.height))return null;
    const radius=Math.ceil(Math.min(pointerType==='mouse'?5:13,Math.min(rect.width,rect.height)*.065));
    const size=2*radius+1;
    if(target.width!==size){target.setSize(size,size);pixels=new Uint8Array(size*size*4);}
    model.updateWorldMatrix(true,true);
    for(const [source,proxy] of pairs){
      proxy.matrix.copy(source.matrixWorld);
      proxy.matrixWorldNeedsUpdate=true;
      proxy.visible=source.visible;
    }
    view.copy(camera);
    view.setViewOffset(rect.width,rect.height,Math.floor(x)-radius,Math.floor(y)-radius,size,size);
    const prev=renderer.getRenderTarget(),color=renderer.getClearColor(new THREE.Color());
    const alpha=renderer.getClearAlpha(),shadows=renderer.shadowMap.enabled;
    try {
      renderer.shadowMap.enabled=false;
      renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear();
      renderer.render(scene,view);
      renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
    } finally {
      renderer.setRenderTarget(prev);renderer.setClearColor(color,alpha);
      renderer.shadowMap.enabled=shadows;
    }
    const center=pixels[4*(radius*size+radius)];
    if(center)return parts[center]||null;
    // Expand only hands/feet on empty pixels. A visible body part always wins.
    let best=radius*radius+1,result=null;
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const id=pixels[4*(j*size+i)],d=(i-radius)**2+(j-radius)**2;
      if((id===3||id===4)&&d<best){best=d;result=parts[id];}
    }
    return result;
  }
  return {pick,dispose(){target.dispose();for(const [,proxy] of pairs)proxy.material.dispose();}};
}

