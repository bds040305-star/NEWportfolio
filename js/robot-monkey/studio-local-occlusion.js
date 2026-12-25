import * as THREE from './vendor/three.module.js';

/** Short-range, bilateral-filtered screen-space occlusion of the animated skin.
 * Applied to body diffuse lighting, never LED emission or screen/specular.
 */
export function createLocalOcclusion(renderer,scene,excluded) {
  const supported=renderer.extensions.has('EXT_color_buffer_float');
  const white=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  white.needsUpdate=true;
  const uniforms={studioOcclusionMap:{value:white},studioOcclusionEnabled:{value:0},studioOcclusionScreen:{value:new THREE.Vector2(1,1)}};
  const normalDepth=new THREE.WebGLRenderTarget(1,1,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
  const ao=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
  const temp=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
  for(const r of [normalDepth,ao,temp])r.texture.generateMipmaps=false;
  const normalMaterial=new THREE.MeshNormalMaterial();
  normalMaterial.onBeforeCompile=shader=>{
    shader.vertexShader='varying float studioViewZ;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nstudioViewZ=-mvPosition.z;');
    shader.fragmentShader='varying float studioViewZ;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );','gl_FragColor = vec4( packNormalToRGB( normal ), studioViewZ );');
    shader.fragmentShader=shader.fragmentShader.replace(/#ifdef OPAQUE[\s\S]*?#endif/,'');
  };
  normalMaterial.customProgramCacheKey=()=> 'monkey-view-normal-depth-v101';
  const kernel=[];
  for(let i=0;i<24;i++) {
    const z=(i+.5)/24,angle=i*2.399963229728653,radial=Math.sqrt(1-z*z),scale=.12+.88*Math.pow(i/23,2);
    kernel.push(new THREE.Vector3(Math.cos(angle)*radial,Math.sin(angle)*radial,z).multiplyScalar(scale));
  }
  const vertexShader='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const sampleMaterial=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,blending:THREE.NoBlending,vertexShader,
    uniforms:{normalDepth:{value:normalDepth.texture},inverseProjection:{value:new THREE.Matrix4()},projection:{value:new THREE.Matrix4()},kernel:{value:kernel}},
    fragmentShader:`uniform sampler2D normalDepth;uniform mat4 inverseProjection,projection;uniform vec3 kernel[24];varying vec2 vUv;
      void main(){
        vec4 center=texture2D(normalDepth,vUv);if(center.a<=0.){gl_FragColor=vec4(1.);return;}
        vec3 n=normalize(center.rgb*2.-1.);
        vec4 farPoint=inverseProjection*vec4(vUv*2.-1.,1.,1.);
        vec3 p=farPoint.xyz/farPoint.w;p*=(-center.a/p.z);
        vec3 axis=abs(n.z)<.95?vec3(0.,0.,1.):vec3(0.,1.,0.);
        vec3 tangent=normalize(cross(axis,n)),bitangent=cross(n,tangent);
        float angle=6.28318530718*fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
        tangent=cos(angle)*tangent+sin(angle)*bitangent;bitangent=cross(n,tangent);
        mat3 basis=mat3(tangent,bitangent,n);float occ=0.;
        const float radius=.075,bias=.0035;
        for(int i=0;i<24;i++){
          vec3 samplePosition=p+basis*kernel[i]*radius;
          vec4 projected=projection*vec4(samplePosition,1.);vec2 uv=projected.xy/projected.w*.5+.5;
          if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)continue;
          float sampleDepth=texture2D(normalDepth,uv).a;if(sampleDepth<=0.)continue;
          float rangeWeight=smoothstep(0.,1.,radius/max(abs(center.a-sampleDepth),.0001));
          occ+=step(sampleDepth,-samplePosition.z-bias)*rangeWeight;
        }
        float visibility=clamp(1.-occ/24.,0.,1.);gl_FragColor=vec4(vec3(visibility),1.);
      }`});
  const blurMaterial=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,blending:THREE.NoBlending,vertexShader,
    uniforms:{image:{value:ao.texture},normalDepth:{value:normalDepth.texture},stepUV:{value:new THREE.Vector2()}},
    fragmentShader:`uniform sampler2D image,normalDepth;uniform vec2 stepUV;varying vec2 vUv;
      void main(){vec4 center=texture2D(normalDepth,vUv);if(center.a<=0.){gl_FragColor=vec4(1.);return;}
        vec3 n=normalize(center.rgb*2.-1.);float sum=0.,weight=0.;
        for(int i=-3;i<=3;i++){float x=float(i);vec2 uv=vUv+stepUV*x;vec4 other=texture2D(normalDepth,uv);
          if(other.a<=0.)continue;
          float w=exp(-x*x/4.)*exp(-abs(center.a-other.a)*100.)*pow(max(dot(n,normalize(other.rgb*2.-1.)),0.),8.);
          sum+=texture2D(image,uv).r*w;weight+=w;}
        gl_FragColor=vec4(vec3(sum/max(weight,.0001)),1.);
      }`});
  const passScene=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),sampleMaterial),passCamera=new THREE.Camera();passScene.add(quad);
  const size=new THREE.Vector2(),clearColor=new THREE.Color();let width=0,height=0,dirty=true,frames=0,enabled=false,lastFrameTime=-Infinity;
  function setEnabled(value){enabled=!!value&&supported;uniforms.studioOcclusionEnabled.value=enabled?1:0;dirty=true;}
  function render(camera,force,{maxResolution=512,minInterval=0,immediate=false}={}){
    if(!enabled)return;
    renderer.getDrawingBufferSize(size);uniforms.studioOcclusionScreen.value.copy(size);
    const factor=Math.min(1,maxResolution/Math.max(size.x,size.y)),w=Math.max(1,Math.round(size.x*factor)),h=Math.max(1,Math.round(size.y*factor));
    if(width!==w||height!==h){width=w;height=h;for(const t of [normalDepth,ao,temp])t.setSize(w,h);dirty=true;}
    if(!force&&!dirty)return;
    const now=performance.now();
    if(!dirty&&!immediate&&now-lastFrameTime<minInterval)return;
    const target=renderer.getRenderTarget(),override=scene.overrideMaterial,background=scene.background;
    const auto=renderer.shadowMap.autoUpdate,needs=renderer.shadowMap.needsUpdate,alpha=renderer.getClearAlpha();renderer.getClearColor(clearColor);
    const visibility=excluded.map(o=>o.visible);
    try{
      for(const o of excluded)o.visible=false;
      scene.background=null;scene.overrideMaterial=normalMaterial;
      renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
      renderer.setClearColor(0x000000,0);renderer.setRenderTarget(normalDepth);renderer.render(scene,camera);
      scene.overrideMaterial=override;
      sampleMaterial.uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
      sampleMaterial.uniforms.projection.value.copy(camera.projectionMatrix);
      quad.material=sampleMaterial;renderer.setRenderTarget(ao);renderer.render(passScene,passCamera);
      quad.material=blurMaterial;blurMaterial.uniforms.image.value=ao.texture;blurMaterial.uniforms.stepUV.value.set(1.4/width,0);
      renderer.setRenderTarget(temp);renderer.render(passScene,passCamera);
      blurMaterial.uniforms.image.value=temp.texture;blurMaterial.uniforms.stepUV.value.set(0,1.4/height);
      renderer.setRenderTarget(ao);renderer.render(passScene,passCamera);
      uniforms.studioOcclusionMap.value=ao.texture;dirty=false;frames++;lastFrameTime=now;
    }finally{
      scene.overrideMaterial=override;scene.background=background;excluded.forEach((o,i)=>o.visible=visibility[i]);
      renderer.setRenderTarget(target);renderer.setClearColor(clearColor,alpha);renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=needs;
    }
  }
  function dispose(){white.dispose();normalMaterial.dispose();sampleMaterial.dispose();blurMaterial.dispose();quad.geometry.dispose();for(const t of [normalDepth,ao,temp])t.dispose();}
  function getState(){return {supported,enabled,resolution:[width,height],samples:24,depthPrecision:'float32',radius:.075,renderedFrames:frames};}
  return {uniforms,setEnabled,render,dispose,getState};
}
