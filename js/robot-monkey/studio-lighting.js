import * as THREE from './vendor/three.module.js';
import { createLocalOcclusion } from './studio-local-occlusion.js?v=scroll-budget-20261225';
import { RectAreaLightUniformsLib } from './vendor/RectAreaLightUniformsLib.js';

/** r170 studio illumination. No model, animation, LED or camera edits. */
export function createStudioLighting(renderer, scene, { showroom = false } = {}) {
  RectAreaLightUniformsLib.init();
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envTarget, colorEnvTarget, volumeEnvTarget, finishEnvTarget;
  // Generate only the environment selected by the existing lighting profile.
  // Each factory retains the original geometry, palette, resolution and PMREM settings.
  function getEnvTarget() {
    if (!envTarget) {
      const environment = new THREE.Scene();
      environment.background = new THREE.Color(.27, .27, .27);
      envTarget = pmrem.fromScene(environment);
    }
    return envTarget;
  }
  scene.environmentIntensity = .75;
  const lookUniforms = {
    studioBodyDepth:{value:0},
    studioBodyFinish:{value:0},
    studioFinish:{value:0},
    studioHueRestraint:{value:0},
    studioPolish:{value:0},
    studioIllustration:{value:0},
    studioProtectWhite: {value:0},
    studioShadowTint: {value: new THREE.Color(.30,.30,.30)},
    studioBounceTint: {value: new THREE.Color(1,.76,.53)},
    studioBounceStrength: {value: 0},
    studioFloorTone: {value: new THREE.Color(0,0,0)},
  };
  // Low-frequency environment, deliberately art-directed, not a solved GI field.
  const lower = new THREE.Color(.33,.265,.22);
  const middle = new THREE.Color(.265,.27,.28);
  const upper = new THREE.Color(.25,.28,.32);
  function getColorEnvTarget() {
  if (colorEnvTarget) return colorEnvTarget;
  const colorEnvironment = new THREE.Scene();
  const sphereGeometry = new THREE.SphereGeometry(12,32,16);
  const positions = sphereGeometry.attributes.position;
  const colors = [];
  for (let i=0;i<positions.count;i++) {
    const y = positions.getY(i)/12;
    const c = y<0 ? middle.clone().lerp(lower,-y) : middle.clone().lerp(upper,y);
    colors.push(c.r,c.g,c.b);
  }
  sphereGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const sphereMaterial = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide});
  colorEnvironment.add(new THREE.Mesh(sphereGeometry,sphereMaterial));
  colorEnvTarget = pmrem.fromScene(colorEnvironment);
  sphereGeometry.dispose();sphereMaterial.dispose();
  return colorEnvTarget;
  }
  // Broad warm lower-front reflector: a low-frequency radiance field.
  // Complements the directional lights without hard reflection rectangles.
  function getVolumeEnvTarget() {
  if (volumeEnvTarget) return volumeEnvTarget;
  const volumeEnvironment = new THREE.Scene();
  const volumeGeometry = new THREE.SphereGeometry(12,64,32);
  const volumePositions=volumeGeometry.attributes.position,volumeColors=[];
  for(let i=0;i<volumePositions.count;i++) {
    const y=volumePositions.getY(i)/12,z=volumePositions.getZ(i)/12;
    const c=y<0?middle.clone().lerp(lower,-y):middle.clone().lerp(upper,y);
    const floorReturn=Math.exp(-Math.pow((y+.55)/.42,2))*Math.pow(Math.max(z,0),.6);
    c.add(new THREE.Color(1.,.96,.88).multiplyScalar(1.60*floorReturn));
    volumeColors.push(c.r,c.g,c.b);
  }
  volumeGeometry.setAttribute('color',new THREE.Float32BufferAttribute(volumeColors,3));
  const volumeMaterial=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide});
  volumeEnvironment.add(new THREE.Mesh(volumeGeometry,volumeMaterial));
  volumeEnvTarget=pmrem.fromScene(volumeEnvironment);
  volumeGeometry.dispose();volumeMaterial.dispose();
  return volumeEnvTarget;
  }
  function getFinishEnvTarget() {
  if (finishEnvTarget) return finishEnvTarget;
  const finishEnvironment=new THREE.Scene(),finishGeometry=new THREE.SphereGeometry(12,64,32),finishColors=[];
  const finishPositions=finishGeometry.attributes.position,keyDirection=new THREE.Vector3(-.45,.60,.65).normalize();
  for(let i=0;i<finishPositions.count;i++){
    const direction=new THREE.Vector3().fromBufferAttribute(finishPositions,i).normalize(),y=direction.y,z=direction.z;
    const c=y<0?middle.clone().lerp(lower,-y):middle.clone().lerp(upper,y);
    const floorReturn=Math.exp(-Math.pow((y+.55)/.42,2))*Math.pow(Math.max(z,0),.6);
    const keyReturn=Math.exp((direction.dot(keyDirection)-1.)*12.);
    c.add(new THREE.Color(1.,.96,.88).multiplyScalar(.95*floorReturn));
    c.add(new THREE.Color(1.,.96,.91).multiplyScalar(1.65*keyReturn));
    finishColors.push(c.r,c.g,c.b);
  }
  finishGeometry.setAttribute('color',new THREE.Float32BufferAttribute(finishColors,3));
  const finishMaterial=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide});finishEnvironment.add(new THREE.Mesh(finishGeometry,finishMaterial));
  finishEnvTarget=pmrem.fromScene(finishEnvironment);finishGeometry.dispose();finishMaterial.dispose();
  return finishEnvTarget;
  }
  const profiles = {
    baseline: {label:'기존', key:12,fill:7,rim:12,keyColor:[1,1,1],fillColor:[1,1,1],rimColor:[1,1,1],
      shadow:[.30,.30,.30],bounce:0,bounceTint:[1,.76,.53],environment:.75,hemisphere:.8,
      groundOpacity:.12,contactOpacity:.38,floor:[0,0,0],coloredEnvironment:false},
    soft: {label:'A · 부드러운 명암',key:11.2,fill:7.8,rim:10.5,keyColor:[1,.96,.91],fillColor:[.92,.96,1],rimColor:[1,.97,.93],
      shadow:[.56,.52,.47],bounce:.30,bounceTint:[1,.80,.61],environment:.76,hemisphere:.85,
      groundOpacity:.075,contactOpacity:.30,floor:[.10,.075,.055],coloredEnvironment:true},
    chromatic: {label:'B · 색 변화 강조',key:11.2,fill:7.3,rim:10.5,keyColor:[1,.94,.86],fillColor:[.87,.93,1],rimColor:[1,.96,.90],
      shadow:[.58,.44,.34],bounce:.36,bounceTint:[1,.68,.43],environment:.76,hemisphere:.85,
      groundOpacity:.075,contactOpacity:.30,floor:[.12,.080,.050],coloredEnvironment:true},
  };
  profiles.aplus={...profiles.soft,label:'A 발전본',protectWhite:true};
  profiles.illustration={...profiles.aplus,label:'A · 일러스트 색 명암',illustration:true};
  profiles.polished={...profiles.illustration,label:'일러스트 명암 · 보완',polish:true,contactOpacity:.32};
  profiles.restrained={...profiles.polished,label:'중간 음영 색 완화 v99',hueRestraint:.22};
  // Original Blender disks: key500W/d4, fill220W/d3.5, rim480W/d3.
  // Recover their hierarchy; these runtime intensities are visually calibrated.
  profiles.volume={...profiles.restrained,label:'빛의 부피감 보완 v100',key:11.6,fill:7.0,rim:17.8,
    hemisphere:.55,bounce:.24,volumeEnvironment:true};
  profiles.finished={...profiles.volume,label:'명암 최종 보완 v101',finish:true,localOcclusion:true,key:11.6,fill:6.8,hemisphere:.50};
  profiles.finishLight={...profiles.finished,label:'조명만 비교',localOcclusion:false};
  profiles.finishAO={...profiles.finished,label:'국소 음영 검수',debugAO:true};
  profiles.depth={...profiles.finished,label:'몸통·팔다리 깊이 보완 v102',bodyDepth:1};
  profiles.depthSoft={...profiles.depth,label:'몸 명암 약하게 비교',bodyDepth:.5};
  profiles.formSoft={...profiles.depth,label:'부드러운 입체감 후보',bodyFinish:.55,contactOpacity:.35};
  profiles.form={...profiles.depth,label:'입체감 마무리 v114',bodyFinish:.85,contactOpacity:.37};
  profiles.formDeep={...profiles.depth,label:'깊은 입체감 후보',bodyFinish:1.25,contactOpacity:.40};
  let profileName = 'baseline';
  const owned = [];
  function add(object) { scene.add(object); owned.push(object); return object; }
  function disk(name, intensity, diameter, position) {
    const basis = new THREE.RectAreaLight();
    basis.position.set(...position); basis.lookAt(0, .9, 0);
    for (let strip = 0; strip < 6; strip++) {
      const y = ((strip + .5) / 6 - .5) * diameter;
      const width = 2 * Math.sqrt((diameter * .5) ** 2 - y ** 2);
      const light = new THREE.RectAreaLight(0xffffff, intensity, width, diameter / 6);
      light.name = name + strip; light.quaternion.copy(basis.quaternion);
      light.position.copy(new THREE.Vector3(0, y, 0).applyQuaternion(basis.quaternion).add(basis.position));
      add(light);
    }
  }
  disk('Studio key ', 12, 4, [-3, 5, 4]);
  disk('Studio fill ', 7, 3.5, [4, 3, 2]);
  disk('Studio rim ', 12, 3, [1.5, 4.5, -3]);
  add(new THREE.HemisphereLight(0xffffff, 0xf3e6d3, .8));
  if (showroom) {
    // Broad panels throw colored specular highlights onto the model, not the background.
    function accent(color, intensity, width, height, position) {
      const panel = add(new THREE.RectAreaLight(color, intensity, width, height));
      panel.userData.showroomAccent = true;
      panel.position.set(...position);
      panel.lookAt(0, .95, 0);
    }
    accent(0x73bcff, 9.5, 2.6, 3, [-2.7, 2.0, 1.6]);
    accent(0xffb882, 7, 2.2, 2.8, [2.8, 2.3, .8]);
  }

  // A near-zero-energy directional proxy supplies visibility to the LTC key.
  // It does not replace the disk's broad diffuse/specular integration.
  const keyVisibility = add(new THREE.DirectionalLight(0xffffff, .0001));
  keyVisibility.name = 'Studio key visibility';
  keyVisibility.position.set(-3, 5, 4);
  keyVisibility.target.position.set(0, .9, 0); add(keyVisibility.target);
  keyVisibility.castShadow = true;
  const shadow = keyVisibility.shadow;
  shadow.mapSize.set(1024, 1024);
  Object.assign(shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: .1, far: 12 });
  shadow.camera.updateProjectionMatrix();
  shadow.bias = -.00015; shadow.normalBias = .012;
  shadow.radius = 24; shadow.blurSamples = 12;
  const ground = add(new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: .12 })));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.004;
  ground.receiveShadow = true;

  // Floor proximity is rendered from the animated skin, then filtered in two
  // axes. Raised feet lose contact density automatically. Transparent output.
  const resolution = 256, extent = 3.6;
  const contact = new THREE.WebGLRenderTarget(resolution, resolution);
  const temporary = new THREE.WebGLRenderTarget(resolution, resolution, { depthBuffer: false });
  contact.texture.generateMipmaps = temporary.texture.generateMipmaps = false;
  let contactBlurStep=2.2;
  const contactCamera = new THREE.OrthographicCamera(-extent / 2, extent / 2, extent / 2, -extent / 2, 0, .42);
  contactCamera.rotation.x = Math.PI / 2;
  contactCamera.position.y = -.001;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.BasicDepthPacking });
  depth.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      'gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
      'gl_FragColor = vec4( vec3( 0.0 ), pow(1.0 - fragCoordZ, 2.0) );');
  };
  depth.customProgramCacheKey = () => 'monkey-floor-proximity-v94';
  const contactPlane = add(new THREE.Mesh(
    new THREE.PlaneGeometry(extent, extent).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: contact.texture, opacity: .38, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })
  ));
  contactPlane.position.y = -.002; contactPlane.scale.y = -1;
  ground.visible = contactPlane.visible = !showroom;
  const blur = new THREE.ShaderMaterial({
    uniforms: { image: { value: null }, stepUV: { value: new THREE.Vector2() }, studioFloorTone:lookUniforms.studioFloorTone },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D image; uniform vec2 stepUV; uniform vec3 studioFloorTone; varying vec2 vUv;
      void main(){ float sum=0.; float weight=0.;
        for(int i=-4;i<=4;i++){ float x=float(i); float w=exp(-x*x/6.);
          sum+=texture2D(image,vUv+stepUV*x).a*w; weight+=w; }
        gl_FragColor=vec4(studioFloorTone,sum/weight); }`,
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  });
  const blurScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur); blurScene.add(quad);
  const quadCamera = new THREE.Camera();
  const clearColor = new THREE.Color();
  let contactFrame = -1, lastContactTime = -Infinity, lastShadowTime = -Infinity, lastBudget = 'full';
  let attachedModel, viewX = NaN, viewY = NaN;

  const localOcclusion=createLocalOcclusion(renderer,scene,[ground,contactPlane]);
  Object.assign(lookUniforms,localOcclusion.uniforms);
  function attach(model) {
    attachedModel = model;
    const materials = new Set();
    model.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = true; object.receiveShadow = true;
      for (const material of [object.material].flat()) materials.add(material);
    });
    for (const material of materials) {
      if (!material.isMeshStandardMaterial) continue;
      const isBody=/^Web_Character_(Body|Arm|Leg)/.test(material.name);
      const previousCompile = material.onBeforeCompile;
      const previousCacheKey = material.customProgramCacheKey.bind(material);
      const originalKey = previousCacheKey();
      material.onBeforeCompile = (shader, webgl) => {
        previousCompile.call(material, shader, webgl);
        shader.fragmentShader="// Linear-sRGB <-> Oklab, Bjorn Ottosson, 2021 matrices, public-domain/MIT.\nvec3 illustrationToLab(vec3 c) {\n  vec3 lms=vec3(dot(c,vec3(.4122214708,.5363325363,.0514459929)),dot(c,vec3(.2119034982,.6806995451,.1073969566)),dot(c,vec3(.0883024619,.2817188376,.6299787005)));\n  lms=pow(max(lms,vec3(0.)),vec3(1./3.));\n  return vec3(dot(lms,vec3(.2104542553,.7936177850,-.0040720468)),dot(lms,vec3(1.9779984951,-2.4285922050,.4505937099)),dot(lms,vec3(.0259040371,.7827717662,-.8086757660)));\n}\nvec3 illustrationToRGB(vec3 c) {\n  vec3 lms=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.2914855480*c.z);\n  lms=lms*lms*lms;\n  return vec3(dot(lms,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(lms,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(lms,vec3(-.0041960863,-.7034186147,1.7076147010)));\n}\n"+shader.fragmentShader;
        Object.assign(shader.uniforms,lookUniforms);
        shader.fragmentShader = 'uniform float studioBodyFinish;\nuniform float studioBodyDepth;\nuniform float studioFinish;\nuniform float studioOcclusionEnabled;\nuniform sampler2D studioOcclusionMap;\nuniform vec2 studioOcclusionScreen;\nuniform float studioHueRestraint;\nuniform float studioPolish;\nuniform float studioIllustration;\nuniform float studioProtectWhite;\nuniform vec3 studioShadowTint;\nuniform vec3 studioBounceTint;\nuniform float studioBounceStrength;\n'+shader.fragmentShader;
        // Only the first six rect lights belong to the key. Fill/rim and LED
        // emission retain their independent contribution in occluded regions.
        const lighting = `float studioVisibility = 1.;
          float depthMax=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
          float depthChroma=(depthMax-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b))/max(depthMax,.001);
          float depthWeight=studioBodyDepth*`+(isBody?'1.':'0.')+`*mix(.45,1.,smoothstep(.06,.35,depthChroma));
          float formOrange=smoothstep(.55,.85,depthChroma)*(1.-smoothstep(.60,.86,diffuseColor.g/max(diffuseColor.r,.001)));
          float formWeight=studioBodyFinish*`+(isBody?'1.':'0.')+`*mix(.32,mix(.45,1.,formOrange),smoothstep(.06,.35,depthChroma));
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
            studioVisibility = getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize,
              directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias,
              directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
          #endif\n` + THREE.ShaderChunk.lights_fragment_begin.replace(
          'rectAreaLight = rectAreaLights[ i ];',
          `rectAreaLight = rectAreaLights[ i ];
          #if UNROLLED_LOOP_INDEX < 6
            rectAreaLight.color*=mix(1.,1.08,depthWeight)*(1.+.06*formWeight);
          #elif UNROLLED_LOOP_INDEX < 12
            rectAreaLight.color*=mix(1.,.62,depthWeight)*(1.-.24*formWeight);
          #endif
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0 && UNROLLED_LOOP_INDEX < 6
            rectAreaLight.color *= mix(studioShadowTint*mix(1.,.65,depthWeight), vec3(1.), studioVisibility);
          #endif`);
        shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', lighting);
        // A bounded warm diffuse lift in key-occluded regions. This is a
        // style control, not physical inter-object bounce transport.
        const bodyMask = material.name === 'Web_Character_Head' ? '(1. - texture2D(monkeyScreenMask,vMapUv).r)' : '1.';
        shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>',
          '#include <lights_fragment_end>\nvec3 studioWorldNormal = inverseTransformDirection(geometryNormal,viewMatrix);\nfloat studioUnderside = smoothstep(-.08,.72,-studioWorldNormal.y);\nfloat studioLift = max(1. - studioVisibility, .72 * studioUnderside);\nfloat studioChroma=(max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b))/max(max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b),.001);\nfloat studioWhite=(1.-smoothstep(.06,.22,studioChroma))*studioProtectWhite*.8;\nvec3 studioProtectedTint=mix(studioBounceTint,vec3(dot(studioBounceTint,vec3(.2126,.7152,.0722))),studioWhite);\nreflectedLight.indirectDiffuse += diffuseColor.rgb * studioProtectedTint * studioBounceStrength * studioLift * '+bodyMask+';');
        shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
          reflectedLight.indirectDiffuse*=mix(1.,.70,depthWeight)*(1.-.22*formWeight);
          reflectedLight.directSpecular*=mix(1.,1.35,depthWeight)*(1.+.08*formWeight);
          reflectedLight.indirectSpecular*=1.+.06*formWeight;
          if(studioOcclusionEnabled>.5){
            float localVisibility=clamp(texture2D(studioOcclusionMap,gl_FragCoord.xy/studioOcclusionScreen).r,0.,1.);
            float localBody=`+bodyMask+`;
            reflectedLight.indirectDiffuse*=1.-.55*(1.+.18*formWeight)*(1.-localVisibility)*localBody;
            reflectedLight.directDiffuse*=1.-.18*(1.+.18*formWeight)*(1.-localVisibility)*localBody;
          }
          // Art-directed floor return on the screen's existing indirect reflection.
          reflectedLight.indirectSpecular*=1.+studioFinish*3.5*pow(studioUnderside,.75)*(1.-`+bodyMask+`);
          if(studioIllustration>.5) {
            float artMax=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
            float artMin=min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
            float artChroma=(artMax-artMin)/max(artMax,.001);
            float artOrange=smoothstep(.55,.85,artChroma)*(1.-smoothstep(.60,.86,diffuseColor.g/max(diffuseColor.r,.001)));
            float artCream=(1.-artOrange)*smoothstep(.15,.40,artChroma);
            vec3 artKey=normalize((viewMatrix*vec4(-3.,4.1,4.,0.)).xyz);
            float artLight=smoothstep(-.15,.75,dot(geometryNormal,artKey));
            float artForm=pow(1.-artLight,.8),artCast=.75*(1.-studioVisibility);
            float artShadow=studioPolish>.5?mix(artForm,artCast,smoothstep(-.10,.10,artCast-artForm)):max(artForm,artCast);
            float creamLightGain=1.+studioFinish*.18*artCream*artLight;
            reflectedLight.directDiffuse*=creamLightGain;reflectedLight.indirectDiffuse*=creamLightGain;
            vec3 artTotal=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
            vec3 artLab=illustrationToLab(artTotal);
            // Related warm hues in the light; warm red-orange/coral in shadow.
            // Chroma is stronger in the reflected shadow, not increased globally.
            // Restrain only the negative orange hue rotation in broad mid-shadows.
            // Lit apricot, the deepest shadow endpoint, cream/white and specular stay unchanged.
            float artMid=smoothstep(.12,.40,artShadow)*(1.-smoothstep(.96,1.,artShadow));
            float artOrangeAngle=mix(2.,-24.,artShadow);
            artOrangeAngle-=min(artOrangeAngle,0.)*studioHueRestraint*artMid;
            artOrangeAngle-=studioFinish*.15*min(artOrangeAngle,0.);
            float artAngle=radians(artOrangeAngle*artOrange-12.*artShadow*artCream);
            float artCos=cos(artAngle),artSin=sin(artAngle);
            artLab.yz=vec2(artCos*artLab.y-artSin*artLab.z,artSin*artLab.y+artCos*artLab.z);
            artLab.yz*=1.+(.17*artOrange+.08*artCream)*artShadow-.025*artOrange*(1.-artShadow);
            float artWhite=(1.-artOrange)*(1.-artCream);
            // A unified, very low-chroma ambient tint for near-white areas.
            artLab.yz+=vec2(.002,-.005)*artShadow*artWhite;
            vec3 artRGB=illustrationToRGB(artLab);
            if(studioPolish>.5) {
              // Continuous gamut compression, rather than 10% chroma steps.
              // Keep the original Oklab L by exploiting its cube-root homogeneity.
              float artLow=min(min(artRGB.r,artRGB.g),artRGB.b);
              if(artLow<0.) {
                float artGray=artLab.x*artLab.x*artLab.x;
                float artFit=artGray/max(artGray-artLow,.0000001);
                artRGB=mix(vec3(artGray),artRGB,artFit);
                float artFittedL=illustrationToLab(max(artRGB,vec3(0.))).x;
                artRGB*=pow(artLab.x/max(artFittedL,.000001),3.);
              }
            } else {
              for(int artI=0;artI<6;artI++) {
                if(min(min(artRGB.r,artRGB.g),artRGB.b)<0.){artLab.yz*=.9;artRGB=illustrationToRGB(artLab);}
              }
            }
            vec3 artResult=mix(artTotal,max(artRGB,vec3(0.)),`+bodyMask+`);
            vec3 artRatio=artResult/max(artTotal,vec3(.00001));
            reflectedLight.directDiffuse*=artRatio;reflectedLight.indirectDiffuse*=artRatio;
          }`);
      };
      material.onBeforeCompile=((compile)=>(shader,webgl)=>{compile(shader,webgl);shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(studioFinish>1.5)gl_FragColor.rgb=vec3(texture2D(studioOcclusionMap,gl_FragCoord.xy/studioOcclusionScreen).r);');})(material.onBeforeCompile);
      material.customProgramCacheKey = () => originalKey + '-body-form-light-balance-v114-'+(isBody?'body':'other');
      material.dithering = true;
      material.needsUpdate = true;
    }
  }

  function renderContact() {
    renderer.getClearColor(clearColor);
    const clearAlpha = renderer.getClearAlpha();
    const target = renderer.getRenderTarget();
    const override = scene.overrideMaterial;
    const background = scene.background;
    const autoUpdate = renderer.shadowMap.autoUpdate;
    const needsUpdate = renderer.shadowMap.needsUpdate;
    ground.visible = contactPlane.visible = false;
    scene.background = null; scene.overrideMaterial = depth;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = false;
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(contact); renderer.render(scene, contactCamera);
    scene.overrideMaterial = override;
    blur.uniforms.image.value = contact.texture;
    blur.uniforms.stepUV.value.set(contactBlurStep / resolution, 0);
    renderer.setRenderTarget(temporary); renderer.render(blurScene, quadCamera);
    blur.uniforms.image.value = temporary.texture;
    blur.uniforms.stepUV.value.set(0, contactBlurStep / resolution);
    renderer.setRenderTarget(contact); renderer.render(blurScene, quadCamera);
    renderer.setRenderTarget(target); renderer.setClearColor(clearColor, clearAlpha);
    renderer.shadowMap.autoUpdate = autoUpdate;
    renderer.shadowMap.needsUpdate = needsUpdate;
    scene.background = background;
    ground.visible = contactPlane.visible = true;
  }
  function render(camera, forceContact = false, animated = true, budget = 'full') {
    const now = performance.now();
    const rotation = attachedModel?.parent.rotation;
    const viewChanged = rotation && (rotation.x !== viewX || rotation.y !== viewY);
    const restore = lastBudget !== budget && budget !== 'scroll';
    lastBudget = budget;
    const changed = forceContact || restore || viewChanged || animated;
    // Render the character itself on every accepted frame. Only the supplementary
    // soft shadow/occlusion passes use a lower refresh cadence during scrolling
    // or the subtle idle loop; the original full-quality appearance returns at rest.
    const scrollBudget = budget === 'scroll';
    const idleBudget = budget === 'idle';
    const full = !scrollBudget && !idleBudget;
    const cadence = scrollBudget ? 80 : idleBudget ? 90 : 30;
    const force = forceContact || restore;
    if (!showroom && (force || (full && viewChanged) || (changed && now - lastContactTime >= cadence) || contactFrame < 0)) {
      renderContact(); lastContactTime = now; contactFrame++;
    }
    if (force || (full && viewChanged) || (changed && now - lastShadowTime >= cadence) || !shadow.map) {
      renderer.shadowMap.needsUpdate = true; lastShadowTime = now;
    }
    if (rotation) { viewX = rotation.x; viewY = rotation.y; }
    localOcclusion.render(camera,changed,{
      maxResolution:scrollBudget ? 320 : 512,
      minInterval:idleBudget ? 90 : 0,
      immediate:force
    });
    renderer.render(scene, camera);
  }
  function dispose() {
    for (const object of owned) {
      scene.remove(object);
      object.geometry?.dispose(); object.material?.dispose();
    }
    shadow.map?.dispose(); shadow.mapPass?.dispose();
    localOcclusion.dispose();
    contact.dispose(); temporary.dispose(); depth.dispose(); blur.dispose(); quad.geometry.dispose();
    envTarget?.dispose(); colorEnvTarget?.dispose(); volumeEnvTarget?.dispose(); finishEnvTarget?.dispose(); pmrem.dispose();
  }
  function setProfile(name) {
    if (!(name in profiles)) throw new RangeError('Unknown shading profile');
    profileName=name; const p=profiles[name];
    lookUniforms.studioBodyDepth.value=p.bodyDepth||0;
    lookUniforms.studioBodyFinish.value=p.bodyFinish||0;
    lookUniforms.studioFinish.value=p.debugAO?2:p.finish?1:0;localOcclusion.setEnabled(p.localOcclusion);
    lookUniforms.studioHueRestraint.value=p.hueRestraint||0;
    lookUniforms.studioPolish.value=p.polish?1:0;
    contactBlurStep=p.polish?1.6:2.2;
    contactCamera.far=p.polish?.30:.42;contactCamera.updateProjectionMatrix();
    lookUniforms.studioIllustration.value=p.illustration?1:0;
    lookUniforms.studioProtectWhite.value=p.protectWhite?1:0;
    for (const o of owned) if (o.isRectAreaLight) {
      if (o.userData.showroomAccent) continue;
      const role=o.name.startsWith('Studio key')?'key':o.name.startsWith('Studio fill')?'fill':'rim';
      o.intensity=p[role]*(showroom && role==='rim' ? .68 : 1);o.color.setRGB(...p[role+'Color']);
    } else if (o.isHemisphereLight) o.intensity=p.hemisphere;
    scene.environment=p.finish?getFinishEnvTarget().texture:p.volumeEnvironment?getVolumeEnvTarget().texture:p.coloredEnvironment?getColorEnvTarget().texture:getEnvTarget().texture;
    scene.environmentIntensity=p.environment;
    lookUniforms.studioShadowTint.value.setRGB(...p.shadow);
    lookUniforms.studioBounceTint.value.setRGB(...p.bounceTint);
    lookUniforms.studioBounceStrength.value=p.bounce;
    lookUniforms.studioFloorTone.value.setRGB(...p.floor);
    ground.material.opacity=p.groundOpacity;contactPlane.material.opacity=p.contactOpacity;
    renderer.shadowMap.needsUpdate=true;contactFrame=-1;
  }
  function getProfile() { return {name:profileName,...profiles[profileName],exposure:renderer.toneMappingExposure,contactFar:contactCamera.far,contactBlurStep,localOcclusion:localOcclusion.getState(),
    method:'runtime colored occlusion and bounded diffuse lift; not path-traced GI'}; }
  return { attach, render, dispose, setProfile, getProfile };
}
