import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { DRACOLoader } from './vendor/DRACOLoader.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';
import { createStudioLighting } from './studio-lighting.js?v=scroll-budget-20261225';
import { createPartPicker } from './part-picker.js?v=render-overscan';
import { createBananaHitPlayer } from './banana-hit-player.js?v=parts-v165';

export const expressionNames = ['neutral', 'happy', 'sad', 'surprised', 'sleepy', 'love', 'talking', 'angry'];
export const expressionLabels = ['기본', '기쁨', '시무룩', '놀람', '졸림', '애정·만족', '말하기', '화남'];
export const motionNames = {
  idle: 'Character_Idle', wave: 'Character_Greet', legacyWave: 'Character_Arm_Wave',
  walk: 'Character_Walk_InPlace', forward: 'Character_Walk_Forward', eat: 'Character_Eat_Banana', scratch: 'Character_Scratch_Head', lift: 'Character_Drag_Struggle',
  dance: 'Character_Dance_NEON', land: 'Character_Hero_Landing', hit: 'Character_Banana_Hit'
};

/** Self-contained WebGL2 viewer. Asset paths are relative to this module, including on GitHub Pages. */
export async function mountRobotMonkey(host, options = {}) {
  if (!(host instanceof HTMLElement)) throw new TypeError('A character container is required.');
  if (host.robotMonkey) return host.robotMonkey;
  const lifetime = new AbortController();
  // The scrolling guide composites its last fully rendered frame during active
  // scrolling. Retain that buffer so browser recomposition cannot clear it.
  const hybridMode = options.scrollHybrid === true;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: hybridMode, powerPreference: options.optimizeGuide ? 'high-performance' : 'low-power' });
  const optimizeGuide = options.optimizeGuide === true;
  const staticManual = options.staticManual === true;
  let manualDirty = true;
  const turntableSpeed = !staticManual && Number.isFinite(options.turntableSeconds) && options.turntableSeconds > 0
    ? 2 * Math.PI / options.turntableSeconds : 0;
  let turntablePaused = false;
  const limited = optimizeGuide && ((navigator.deviceMemory || 8) <= 4 ||
    (navigator.hardwareConcurrency || 8) <= 4 || navigator.connection?.saveData);
  const maxPixelRatio = Math.min(devicePixelRatio || 1, options.pixelRatio || (limited ? 1 : optimizeGuide ? 1.25 : 1.5));
  renderer.setPixelRatio(maxPixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(options.background || 0x000000, options.background ? 1 : 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;outline:none;';
  const overscan = options.overscan === true;
  if (overscan) Object.assign(renderer.domElement.style, {
    position: 'absolute', pointerEvents: 'none'
  });
  host.appendChild(renderer.domElement);
  host.style.touchAction = 'pan-y';
  host.style.cursor = staticManual ? 'pointer' : 'grab';
  host.tabIndex = 0;
  host.setAttribute('role', 'img');
  const mouseLift = options.mouseLift === true;
  if (turntableSpeed) host.setAttribute('aria-keyshortcuts', 'P');
  host.setAttribute('aria-label', staticManual ? '반려로봇 원숭이. 얼굴은 바나나 맞기, 손은 먹기, 발은 춤, 몸통은 인사. 키보드 1~4로도 동작' : mouseLift
    ? '반려로봇 원숭이. 마우스로 위로 드래그해 들어 올리기, 얼굴은 바나나 맞기, 손은 먹기, 발은 춤, 몸통은 인사. 키보드 1~4로도 동작'
    : '반려로봇 원숭이. 드래그로 회전, 얼굴은 바나나 맞기, 손은 먹기, 발은 춤, 몸통은 인사. 키보드 1~4로도 동작' + (turntableSpeed ? '. P 키로 자동 회전 전환' : ''));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .01, 100);
  camera.zoom = options.zoom ?? 1;
  const renderCamera = overscan ? camera.clone() : camera;
  const studio = createStudioLighting(renderer, scene, { showroom: options.showroom === true });
  studio.setProfile('form');
  const decoder = new DRACOLoader();
  decoder.setDecoderPath(new URL('../../assets/runtime/draco/', import.meta.url).href);
  decoder.setWorkerLimit(1);
  const loader = new GLTFLoader().setDRACOLoader(decoder).setMeshoptDecoder(MeshoptDecoder);
  const textures = new THREE.TextureLoader();
  let gltf, atlas, mask, eating, greeting, eatAtlas, scratching, dancing, landing, struggling, bananaHit;
  try {
    [gltf, atlas, mask, eating, greeting, eatAtlas, scratching, dancing, landing, struggling, bananaHit] = await Promise.all([
      loader.loadAsync(new URL('../../assets/models/robot-monkey/robot-monkey.glb?v=lossless-repack-20261225', import.meta.url).href),
      textures.loadAsync(new URL('../../assets/images/robot-monkey/face-atlas.png?v=skin-dance-land', import.meta.url).href),
      textures.loadAsync(new URL('../../assets/images/robot-monkey/face-mask.png', import.meta.url).href),
      fetch(new URL('../../assets/data/robot-monkey/eat-banana.json', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Eating face schedule is missing.');
        return response.json();
      }),
      fetch(new URL('../../assets/data/robot-monkey/greet.json', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Greeting face schedule is missing.');
        return response.json();
      }),
      textures.loadAsync(new URL('../../assets/images/robot-monkey/eat-face-atlas.png', import.meta.url).href),
      fetch(new URL('../../assets/data/robot-monkey/scratch-head.json', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Scratch face schedule is missing.');
        return response.json();
      }),
      fetch(new URL('../../assets/data/robot-monkey/dance-neon.json?v=v157', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Dance face schedule is missing.');
        return response.json();
      }),
      fetch(new URL('../../assets/data/robot-monkey/hero-landing.json', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Landing face schedule is missing.');
        return response.json();
      }),
      mouseLift ? fetch(new URL('../../assets/data/robot-monkey/drag-struggle.json?v=delivered-model', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Lift face schedule is missing.');
        return response.json();
      }) : null,
      fetch(new URL('../../assets/data/robot-monkey/banana-hit.json', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Banana hit schedule is missing.');
        return response.json();
      })
    ]);
  } catch (error) {
    decoder.dispose(); studio.dispose(); renderer.dispose(); renderer.domElement.remove();
    host.dataset.error = 'model-load-failed';
    throw error;
  }
  const pivot = new THREE.Group();
  const model = gltf.scene;
  pivot.add(model);
  scene.add(pivot);
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.y -= bounds.min.y;
  model.position.z -= center.z;
  const target = new THREE.Vector3(0, size.y * .51, 0);
  let head;
  const bananaMeshes = [];
  model.traverse(object => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = false;
    object.frustumCulled = false;
    if (object.name === 'Character_Head' || object.userData.webFace) head = object;
    if (object.userData.bananaProp || object.name.startsWith('GEO_Banana_')) {
      bananaMeshes.push(object);
      object.visible = false;
    }
  });
  if (!head || !head.material.aoMap || !head.material.map) {
    throw new Error('The model is missing its face UV or baked material.');
  }
  // Distribute sharp elbow and wrist bends over the whole mitten when eating.
  // The rest pose is in glTF Y-up space. Keep the authored skin for other clips.
  const eatingArms = [];
  model.traverse(mesh => {
    if (!mesh.isSkinnedMesh || !mesh.name.startsWith('Character_Arm')) return;
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const side=mesh.name.slice(-1);
    const joints=['upper_arm','forearm','hand'].map(name =>
      mesh.skeleton.bones.findIndex(b=>b.name.replaceAll('.','')===name+side));
    if(joints.includes(-1)) return;
    const originalIndex=skinIndex.array.slice(), originalWeight=skinWeight.array.slice();
    const bentIndex=originalIndex.slice(), bentWeight=originalWeight.slice();
    const smooth=THREE.MathUtils.smoothstep;
    for(let i=0;i<position.count;i++){
      const y=position.getY(i), upper=smooth(y,.34,.65), hand=1-smooth(y,.24,.46);
      bentIndex.set([joints[0],joints[1],joints[2],0],4*i);
      bentWeight.set([upper,1-upper-hand,hand,0],4*i);
    }
    eatingArms.push(eating=>{
      skinIndex.array.set(eating?bentIndex:originalIndex);
      skinWeight.array.set(eating?bentWeight:originalWeight);
      skinIndex.needsUpdate=skinWeight.needsUpdate=true;
    });
  });
  let usingEatingSkin=false;
  const gripArms = ['L', 'R'].map(side => {
    const shoulder = model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('upper_arm.' + side));
    const elbow = model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('forearm.' + side));
    const wrist = model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('hand.' + side));
    return { shoulder, elbow, wrist, rest: [shoulder.quaternion.clone(), elbow.quaternion.clone()] };
  });
  const jointPosition = new THREE.Vector3();
  const wristPosition = new THREE.Vector3();
  const gripTarget = new THREE.Vector3();
  const fromWrist = new THREE.Vector3();
  const toGrip = new THREE.Vector3();
  const parentRotation = new THREE.Quaternion();
  const adjustment = new THREE.Quaternion();
  let bookGrip = false;
  let gripLine = .57;

  function poseBookGrip() {
    gripLine = 0;
    for (const [index, arm] of gripArms.entries()) {
      const { shoulder, elbow, wrist, rest } = arm;
      shoulder.quaternion.copy(rest[0]);
      elbow.quaternion.copy(rest[1]);
      shoulder.getWorldPosition(gripTarget);
      gripTarget.add(new THREE.Vector3(index === 0 ? .06 : -.06, .16, .24));
      for (let pass = 0; pass < 6; pass++) {
        for (const joint of [elbow, shoulder]) {
          joint.getWorldPosition(jointPosition);
          wrist.getWorldPosition(wristPosition);
          joint.parent.getWorldQuaternion(parentRotation).invert();
          fromWrist.copy(wristPosition).sub(jointPosition).applyQuaternion(parentRotation).normalize();
          toGrip.copy(gripTarget).sub(jointPosition).applyQuaternion(parentRotation).normalize();
          adjustment.setFromUnitVectors(fromWrist, toGrip);
          joint.quaternion.premultiply(adjustment);
        }
      }
      wrist.getWorldPosition(wristPosition).project(camera);
      gripLine += (1 - wristPosition.y) / 4;
    }
  }

  const faceMaterial = head.material;
  const defaultEmission = faceMaterial.emissiveMap;
  const ledChannel = faceMaterial.aoMap.channel;
  atlas.flipY = false;
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.channel = ledChannel;
  atlas.minFilter = THREE.LinearFilter;
  atlas.magFilter = THREE.LinearFilter;
  atlas.generateMipmaps = false;
  atlas.wrapS = atlas.wrapT = THREE.ClampToEdgeWrapping;
  eatAtlas.flipY = false;
  eatAtlas.colorSpace = THREE.SRGBColorSpace;
  eatAtlas.channel = ledChannel;
  eatAtlas.minFilter = eatAtlas.magFilter = THREE.LinearFilter;
  eatAtlas.generateMipmaps = false;
  eatAtlas.wrapS = eatAtlas.wrapT = THREE.ClampToEdgeWrapping;
  mask.flipY = false;
  mask.colorSpace = THREE.NoColorSpace;
  mask.minFilter = THREE.LinearFilter;
  mask.generateMipmaps = false;
  const cellBounds = new THREE.Vector4(0, 0, .125, .125);
  faceMaterial.emissiveMap = atlas;
  faceMaterial.emissive.set(0xffffff);
  faceMaterial.emissiveIntensity = 3;
  faceMaterial.onBeforeCompile = shader => {
    shader.uniforms.monkeyScreenMask = { value: mask };
    shader.uniforms.monkeyCellBounds = { value: cellBounds };
    shader.fragmentShader = 'uniform sampler2D monkeyScreenMask;\nuniform vec4 monkeyCellBounds;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      float monkeyInside = step(monkeyCellBounds.x, vEmissiveMapUv.x)
        * step(monkeyCellBounds.y, vEmissiveMapUv.y)
        * step(vEmissiveMapUv.x, monkeyCellBounds.z)
        * step(vEmissiveMapUv.y, monkeyCellBounds.w);
      totalEmissiveRadiance *= texture2D(monkeyScreenMask, vMapUv).r * monkeyInside;
    `);
  };
  faceMaterial.customProgramCacheKey = () => 'robot-monkey-face-mask';
  faceMaterial.needsUpdate = true;
  studio.attach(model);
  const mixer = new THREE.AnimationMixer(model);
  const actions = new Map(gltf.animations.map(clip => [clip.name, mixer.clipAction(clip)]));
  for (const clip of Object.values(motionNames)) {
    if (clip !== motionNames.scratch && !actions.has(clip)) throw new Error(`Missing animation: ${clip}`);
  }
  const picker = createPartPicker(renderer, camera, model, overscan ? host : renderer.domElement);
  const hitPlayer = createBananaHitPlayer(THREE, model, camera, host, gltf.animations.find(clip => clip.name === motionNames.hit), bananaHit);
  let currentAction, actionName = 'idle', expression = 0, manualBlink = null;
  let autoBlink = !staticManual, speaking = false, brightness = 1, faceTimer;
  let previousColumn = -1, previousExpression = -1, previousAtlas = null, eatFace = null, blink = 0, talk = 0;
  let guideYaw = 0, guidePitch = 0;
  let yaw = 0, pitch = 0, activePointer = null, lastX = 0, lastY = 0, dragDistance = 0;
  let liftGesture = null, held = false;
  let visible = true, paused = false, disposed = false, elapsed = 0, lastTime = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function updateFace() {
    const b = Math.round(THREE.MathUtils.clamp(blink, 0, 1) * 3);
    const column = b + (talk >= .5 ? 4 : 0);
    const eatingFace = actionName === 'eat' && Number.isInteger(eatFace);
    const texture = eatingFace ? eatAtlas : atlas;
    const row = eatingFace ? eatFace : expression;
    if (column === previousColumn && row === previousExpression && texture === previousAtlas) return;
    if (staticManual) manualDirty = true;
    // GLTFLoader's UV/image convention is top-left. This crop keeps every lit source pixel.
    texture.repeat.set(1 / 3, 1);
    texture.offset.set((column - 5 / 6) / 8, (row - 3.25) / 8);
    texture.updateMatrix();
    if (faceMaterial.emissiveMap !== texture) { faceMaterial.emissiveMap = texture; faceMaterial.needsUpdate = true; }
    cellBounds.set(column / 8, row / 8, (column + 1) / 8, (row + 1) / 8);
    previousColumn = column;
    previousExpression = row;
    previousAtlas = texture;
  }
  function setExpression(value, config = {}) {
    const index = typeof value === 'number' ? value : expressionNames.indexOf(value);
    if (!Number.isInteger(index) || index < 0 || index > 7) throw new RangeError('Choose one of the 8 expression names or IDs 0–7.');
    clearTimeout(faceTimer);
    expression = index;
    eatFace = null;
    speaking = expression === 6;
    blink = manualBlink ?? 0;
    talk = 0;
    updateFace();
    host.dataset.expression = expressionNames[expression];
    if (config.duration > 0) faceTimer = setTimeout(() => setExpression('neutral'), config.duration);
    return api;
  }
  const flights = new Set();
  // Keep procedural offsets out of the mixer's cached transforms.
  const neck=model.getObjectByName('head'), joints=[];
  model.traverse(b=>{
    if(b.isBone)joints.push({b,p:b.position.clone(),q:b.quaternion.clone(),
      previousP:b.position.clone(),previousQ:b.quaternion.clone()});
  });
  let blendAge=1;
  const roll=new THREE.Quaternion(), forward=new THREE.Vector3(0,0,1);
  function recoil(t){
    const age=t-bananaHit.impact_seconds;
    if(age<=0||age>=.62)return 0;
    return Math.sin(age*13)*Math.exp(-age*6.3)*(1-THREE.MathUtils.smoothstep(age,.38,.62));
  }
  function renderPose(force,animate,budget='full'){
    if(actionName!=='hit'||!neck)return studio.render(renderCamera,force,animate,budget);
    const mix=1-THREE.MathUtils.smoothstep(blendAge,0,.13);
    for(const j of joints){
      j.p.copy(j.b.position); j.q.copy(j.b.quaternion);
      if(mix){
        j.b.position.lerp(j.previousP,mix);
        j.b.quaternion.slerp(j.previousQ,mix);
      }
    }
    let tilt=hitPlayer.side*recoil(firstTime);
    for(const f of flights)tilt+=f.player.side*recoil(f.time);
    neck.quaternion.premultiply(roll.setFromAxisAngle(forward,.155*Math.tanh(tilt*1.62)));
    try{studio.render(renderCamera,force,animate,budget);}
    finally{
      for(const j of joints){j.b.position.copy(j.p);j.b.quaternion.copy(j.q);}
    }
  }
  function captureReaction(){
    const old=1-THREE.MathUtils.smoothstep(blendAge,0,.13);
    for(const j of joints){
      j.previousP.lerp(j.b.position,1-old);
      j.previousQ.slerp(j.b.quaternion,1-old);
    }
    blendAge=0;
  }
  // Map the first 240 ms to the authored approach. Never accelerate the reaction.
  function flightStep(time,dt){
    const rate=bananaHit.impact_seconds/.24;
    const incoming=Math.max(0,(bananaHit.impact_seconds-time)/rate);
    return dt+Math.min(incoming,dt)*(rate-1);
  }
  let firstTime=0, serial=0;
  function removeFlight(f){
    if(!flights.delete(f))return;
    f.root.removeFromParent();
    for(const material of f.materials)material.dispose();
  }
  function clearFlights(){
    for(const f of flights)removeFlight(f);
    firstTime=serial=0;blendAge=1;
  }
  function launchExtra(from){
    const source=model.getObjectByName('Banana_Motion_Root');
    const root=source.clone(), copies=new Map();
    function copyMaterial(m){
      if(!copies.has(m)){
        const copy=m.clone();
        copy.onBeforeCompile=m.onBeforeCompile;
        copy.customProgramCacheKey=m.customProgramCacheKey;
        copies.set(m,copy);
      }
      return copies.get(m);
    }
    root.traverse(o=>{
      if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(copyMaterial):copyMaterial(o.material);
    });
    source.parent.add(root);
    const lane=1+.115*Math.sin(++serial*2.4);
    const player=createBananaHitPlayer(THREE,model,camera,host,currentAction.getClip(),bananaHit,root,lane);
    flights.add({root,player,materials:[...copies.values()],time:0,launchedAt:performance.now()});
    player.launch(from);
    player.update(0,false);
  }
  let footDanceAction = null;
  function play(name = 'idle') {
    const clipName = motionNames[name] || name;
    if (held !== (clipName === motionNames.lift)) return api;
    const next = actions.get(clipName);
    if (!next && clipName === motionNames.scratch) return api;
    if (!next) throw new RangeError(`Unknown animation: ${name}`);
    if (next === currentAction && next.isRunning()) return api;
    footDanceAction = null;
    if (staticManual) { manualDirty = true; lastTime = 0; }
    if (actionName === 'hit' || clipName === motionNames.hit) {
      clearFlights();
      hitPlayer.reset();
      if (actionName === 'hit') currentAction.stop();
    }
    if (currentAction) currentAction.fadeOut(.18);
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);
    const once = clipName === motionNames.wave || clipName === motionNames.legacyWave || clipName === motionNames.eat || clipName === motionNames.scratch || clipName === motionNames.dance || clipName === motionNames.land || clipName === motionNames.hit;
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = once;
    next.fadeIn(name === 'land' || name === 'hit' ? .10 : .18).play();
    currentAction = next;
    actionName = Object.entries(motionNames).find(([, v]) => v === clipName)?.[0] || clipName;
    const isEating = clipName === motionNames.eat;
    for (const mesh of bananaMeshes) {
      mesh.visible = isEating || clipName === motionNames.hit;
      if (mesh.visible && mesh.morphTargetInfluences) mesh.morphTargetInfluences.fill(0);
    }
    if (once) { clearTimeout(faceTimer); speaking = false; }
    else if (['eat', 'wave', 'scratch', 'dance', 'land', 'hit'].includes(host.dataset.motion)) setExpression('neutral');
    host.dataset.motion = actionName;
    return api;
  }
  mixer.addEventListener('finished', event => {
    if (event.action !== currentAction || (actionName === 'hit' && [...flights].some(f => f.time < bananaHit.impact_seconds))) return;
    const completedFootDance = actionName === 'dance' && event.action === footDanceAction;
    play('idle');
    if (completedFootDance) host.dispatchEvent(new Event('robotmonkey:dance-finished'));
  });
  function greet() { return play('wave'); }
  function eatBanana() { if (actionName !== 'eat') setExpression('neutral'); return play('eat'); }
  const requestedMotions = options.randomMotions ?? ['eat', 'scratch'];
  if (!Array.isArray(requestedMotions) || !requestedMotions.length || requestedMotions.some(name => !['eat', 'scratch', 'wave', 'dance'].includes(name))) {
    throw new RangeError('randomMotions must contain eat, scratch, wave or dance.');
  }
  const availableMotions = requestedMotions.filter(name => actions.has(motionNames[name]));
  const randomMotions = availableMotions.length ? availableMotions : ['eat'];
  const partActions = { face: 'hit', hand: 'eat', foot: 'dance', body: 'wave' };
  function pickPart(x, y, type = 'mouse') { return disposed ? null : picker.pick(x, y, type); }
  function throwBanana(from = {}) {
    if (disposed || held) return api;
    if (reduced.matches) return setExpression('sad', { duration: 700 });
    if (actionName === 'hit') {
      launchExtra(from);
      return api;
    }
    play('hit');
    lastTime = performance.now();
    hitPlayer.launch(from);
    mixer.update(0);
    hitPlayer.update(0, false);
    return api;
  }
  function activatePart(part, from = {}) {
    if (disposed || held || !Object.hasOwn(partActions, part)) return api;
    const action = partActions[part];
    if (action !== 'hit' && !reduced.matches && actionName === action && currentAction?.isRunning()) return api;
    host.dispatchEvent(new Event('robot-monkey-interact'));
    if (reduced.matches) setExpression(part === 'face' ? 'sad' : 'happy', { duration: 700 });
    else if (part === 'face') throwBanana(from);
    else if (part === 'hand') eatBanana();
    else {
      play(action);
      if (part === 'foot' && actionName === 'dance') footDanceAction = currentAction;
    }
    host.dispatchEvent(new CustomEvent('robotmonkey:part', { bubbles: true, detail: { part, action } }));
    return api;
  }
  function scratchHead() { return play('scratch'); }
  function playRandom() {
    if (['eat', 'scratch', 'wave', 'legacyWave', 'dance', 'land', 'hit'].includes(actionName) && currentAction.isRunning()) return api;
    host.dispatchEvent(new Event('robot-monkey-interact'));
    return play(randomMotions[Math.floor(Math.random() * randomMotions.length)]);
  }
  function applyFaceSequence() {
    if (usingEatingSkin !== (actionName === 'eat')) {
      usingEatingSkin = actionName === 'eat';
      for (const setWeights of eatingArms) setWeights(usingEatingSkin);
    }
    const sequence = actionName === 'eat' ? eating : actionName === 'wave' ? greeting : actionName === 'scratch' ? scratching : actionName === 'lift' ? struggling : actionName === 'dance' ? dancing : actionName === 'land' ? landing : actionName === 'hit' ? bananaHit : null;
    if (!sequence) return false;
    const index = Math.min(sequence.face_samples.length - 1, Math.max(0, (actionName === 'hit' ? Math.floor(currentAction.time * sequence.fps + 1e-7) : Math.round(currentAction.time * sequence.fps))));
    const state = sequence.face_samples[index];
    expression = state.expression; blink = state.blink; talk = state.talk;
    eatFace = actionName === 'eat' ? state.eat_face ?? null : null;
    host.dataset.expression = expressionNames[expression];
    return true;
  }
  let renderWidth, renderHeight;
  // Back off only after sustained slow frames. Keep all gestures and animations.
  let slowFrames = 0, lightMode = limited;
  function updateRenderScale() {
    if (!optimizeGuide) return;
    const scale = Number(host.style.getPropertyValue('--monkey-scale')) || 1;
    // Wait for a meaningful size change before reallocating the drawing buffer.
    const tier = scale < .34 ? .42 : scale < .67 ? .75 : 1;
    const ratio = maxPixelRatio * tier * (lightMode ? .8 : 1);
    if (renderer.getPixelRatio() !== ratio) {
      renderer.setDrawingBufferSize(renderWidth, renderHeight, ratio);
    }
  }
  function resize() {
    if (hybridMode) hasPainted = false;
    if (staticManual) manualDirty = true;
    const width = host.clientWidth || 600;
    const height = host.clientHeight || 600;
    const padX = overscan ? Math.round(width * .20) : 0;
    const padY = overscan ? Math.round(height * .12) : 0;
    renderWidth = width + 2 * padX;
    renderHeight = height + 2 * padY;
    if (overscan) Object.assign(renderer.domElement.style, {
      left: `${-padX}px`, top: `${-padY}px`,
      width: `${renderWidth}px`, height: `${renderHeight}px`
    });
    renderer.setSize(renderWidth, renderHeight, false);
    updateRenderScale();
    camera.aspect = width / height;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = Math.max(size.y / (2 * Math.tan(halfFov)), size.x / (2 * Math.tan(halfFov) * camera.aspect)) * 1.14;
    camera.position.set(0, target.y + size.y * .035, distance);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    if (overscan) {
      // Widen the visible frustum without moving the stage or changing pixels per world unit.
      renderCamera.copy(camera);
      renderCamera.aspect = renderWidth / renderHeight;
      renderCamera.zoom = camera.zoom * height / renderHeight;
      renderCamera.updateProjectionMatrix();
    }
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const visibilityObserver = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; lastTime = 0; });
  visibilityObserver.observe(host);
  const eventOptions = { signal: lifetime.signal };
  // Only the scrolling guide uses a lighter temporary lighting budget.
  // The full geometry, textures, camera, material profiles and clip timing stay intact.
  const scrollGuide = optimizeGuide && mouseLift && !staticManual;
  const hybridScroll = scrollGuide && hybridMode;
  const manualDialog = scrollGuide ? document.getElementById('monkey-manual') : null;
  let scrollingUntil = 0, hasPainted = false, holdingFrame = false;
  let directGesture = false, resumedAt = -Infinity, resumeX = 0, resumeY = 0;
  const noteScroll = () => { scrollingUntil = performance.now() + (hybridScroll ? 125 : 220); };
  if (scrollGuide) window.addEventListener('scroll', noteScroll, { ...eventOptions, passive: true });
  if (hybridScroll) {
    // Stop scheduling extra GPU work before the browser begins a wheel/touch or
    // button-driven scroll, not one expensive frame after it has already begun.
    window.addEventListener('wheel', event => { if (!event.ctrlKey) noteScroll(); }, { ...eventOptions, passive: true });
    window.addEventListener('touchmove', noteScroll, { ...eventOptions, passive: true });
    window.addEventListener('portfolio:nav-target', noteScroll, eventOptions);
  }
  if (hybridScroll) {
    host.dataset.scrollRenderMode = 'live';
    host.addEventListener('robot-monkey-interact', () => { directGesture = true; }, eventOptions);
  }
  host.addEventListener('pointerdown', event => {
    if (activePointer !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    liftGesture = mouseLift && event.pointerType === 'mouse'
      ? { x: event.clientX, y: event.clientY, yaw, pitch, expression }
      : null;
    activePointer = event.pointerId; lastX = event.clientX; lastY = event.clientY; dragDistance = 0;
    host.setPointerCapture(event.pointerId); host.style.cursor = staticManual ? 'pointer' : 'grabbing';
  }, eventOptions);
  host.addEventListener('pointermove', event => {
    if (activePointer !== event.pointerId) return;
    const dx = event.clientX - lastX, dy = event.clientY - lastY;
    dragDistance += Math.abs(dx) + Math.abs(dy); lastX = event.clientX; lastY = event.clientY;
    if (liftGesture && event.clientY <= liftGesture.y - 8 && !held) {
      held = true;
      yaw = liftGesture.yaw;
      pitch = liftGesture.pitch;
      host.dataset.lifted = 'true';
      play('lift');
      applyFaceSequence();
      updateFace();
    }
    if (held) {
      host.style.setProperty('--monkey-lift-x', `${event.clientX - liftGesture.x}px`);
      host.style.setProperty('--monkey-lift-y', `${Math.min(0, event.clientY - liftGesture.y)}px`);
    } else if (!staticManual) {
      yaw += dx * .012; pitch = THREE.MathUtils.clamp(pitch + dy * .006, -.7, .7);
    }
  }, eventOptions);
  function release(event) {
    if (activePointer !== event.pointerId) return;
    activePointer = null; host.style.cursor = staticManual ? 'pointer' : 'grab';
    if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
    if (held) {
      held = false;
      delete host.dataset.lifted;
      host.style.removeProperty('--monkey-lift-x');
      host.style.removeProperty('--monkey-lift-y');
      if (event.type === 'pointerup' && !reduced.matches) {
        play('land');
      } else {
        play('idle');
        setExpression(liftGesture.expression);
      }
    } else if (event.type === 'pointerup' && dragDistance < 6) {
      const { clientX, clientY, pointerType } = event;
      activatePart(pickPart(clientX, clientY, pointerType), { clientX, clientY, pointerType });
    }
    liftGesture = null;
  }
  host.addEventListener('pointerup', release, eventOptions);
  host.addEventListener('pointercancel', release, eventOptions);
  host.addEventListener('lostpointercapture', release, eventOptions);
  window.addEventListener('blur', () => {
    if (activePointer !== null) release({ pointerId: activePointer, type: 'pointercancel' });
  }, eventOptions);
  host.addEventListener('keydown', event => {
    if (turntableSpeed && event.key.toLowerCase() === 'p') {
      event.preventDefault();
      if (!event.repeat) turntablePaused = !turntablePaused;
      return;
    }
    const part = ({ '1': 'face', '2': 'hand', '3': 'foot', '4': 'body', Enter: 'body', ' ': 'body' })[event.key];
    if (Object.hasOwn(partActions, part)) { event.preventDefault(); if (!event.repeat) activatePart(part); }
    else if (!staticManual && event.key === 'ArrowLeft') { event.preventDefault(); yaw -= .15; }
    else if (!staticManual && event.key === 'ArrowRight') { event.preventDefault(); yaw += .15; }
  }, eventOptions);
  function setView(name) {
    const views = { front: 0, right: -Math.PI / 2, back: Math.PI, left: Math.PI / 2 };
    if (!(name in views)) throw new RangeError('Use front, right, back or left.');
    yaw = staticManual ? 0 : views[name]; pitch = 0;
    if (staticManual) manualDirty = true;
    return api;
  }
  const api = {
    setExpression, play, setView,
    wave: greet,
    setBookGrip(active) {
      if (active && !bookGrip) setView('front');
      bookGrip = active;
    },
    getBookGripLine() { return gripLine; },
    setGuideMotion({ heading = 0, walking = false, greeting = false, careful = false } = {}) {
      guideYaw = heading;
      guidePitch = careful ? .12 : 0;
      if (activePointer !== null || (actionName !== 'idle' && actionName !== 'walk')) return;
      play(greeting ? 'wave' : walking ? 'walk' : 'idle');
      if (actionName === 'walk') currentAction.setEffectiveTimeScale(careful ? .66 : 1);
    },
    eatBanana, scratchHead, playRandom, activatePart, pickPart, throwBanana,
    setBlink(value = null) { manualBlink = value === null ? null : THREE.MathUtils.clamp(Number(value), 0, 1); blink = manualBlink ?? 0; updateFace(); return api; },
    setAutoBlink(value) { autoBlink = Boolean(value); if (!autoBlink && manualBlink === null) blink = 0; updateFace(); return api; },
    setTalking(value) { speaking = Boolean(value); return api; },
    setBrightness(value) { brightness = THREE.MathUtils.clamp(Number(value), 0, 2); faceMaterial.emissiveIntensity = 3 * brightness; return api; },
    pause(value = true) { paused = Boolean(value); lastTime = 0; if (staticManual) manualDirty = true; return api; },
    pauseTurntable(value = true) { turntablePaused = Boolean(value); return api; },
    seek(seconds) {
      for (const action of actions.values()) if (action !== currentAction) action.stop();
      currentAction.stopFading().setEffectiveWeight(1);
      currentAction.time = THREE.MathUtils.clamp(Number(seconds), 0, currentAction.getClip().duration - 1e-6);
      mixer.update(0);
      if (actionName === 'hit') {
        clearFlights();
        firstTime = currentAction.time;
        hitPlayer.update(firstTime, false);
      }
      applyFaceSequence();
      updateFace();
      pivot.rotation.set(pitch + guidePitch, yaw + guideYaw, 0);
      renderPose(true, false);
      return api;
    },
    getState() { return { randomMotions: [...randomMotions], expression, name: expressionNames[expression], action: actionName, blink, talk, brightness, paused, yaw, pitch,
      animationTime: currentAction?.time ?? 0, clip: currentAction?.getClip().name, eatFace: actionName === 'eat' ? eatFace : null,
      bananaHit: actionName === 'hit' ? { ...hitPlayer.getState(), activeCount: flights.size + Number(firstTime < bananaHit.hide_seconds) } : null,
      bananaVisible: flights.size > 0 || bananaMeshes.some(mesh => mesh.visible),
      bananaBites: bananaMeshes.find(mesh => mesh.morphTargetInfluences)?.morphTargetInfluences?.slice(),
      clips: gltf.animations.map(c => c.name), triangles: renderer.info.render.triangles, faceUvChannel: ledChannel, threeVersion: THREE.REVISION }; },
    dispose() {
      if (disposed) return;
      if (activePointer !== null) release({ pointerId: activePointer, type: 'pointercancel' });
      clearFlights();
      disposed = true; clearTimeout(faceTimer); lifetime.abort(); renderer.setAnimationLoop(null);
      if (pendingFrame) gpu.deleteSync(pendingFrame);
      picker.dispose();
      resizeObserver.disconnect(); visibilityObserver.disconnect(); mixer.stopAllAction();
      model.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [o.material].flat()) {
        for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose();
      } } });
      defaultEmission?.dispose(); atlas.dispose(); eatAtlas.dispose(); mask.dispose(); decoder.dispose(); studio.dispose();
      renderer.dispose(); renderer.domElement.remove();
      delete host.robotMonkey;
    }
  };
  host.robotMonkey = api;
  setExpression('neutral');
  play('idle');
  resize();
  // Keep at most one expensive pose in flight on the guide. Poll the GPU
  // without waiting synchronously; preserve the authored render settings.
  const gpu = renderer.getContext();
  let pendingFrame = null;
  renderer.setAnimationLoop(time => {
    if (disposed) return;
    const hiddenGuide = scrollGuide && (host.style.getPropertyValue('--monkey-opacity') === '0' ||
      host.hasAttribute('data-offstage') || (host.classList.contains('is-scroll-guide') && !document.body.classList.contains('vertical-ready')) ||
      document.body.classList.contains('case-overlay-open') || document.body.classList.contains('project-confirm-open') ||
      document.body.classList.contains('pc-modal-open') || manualDialog?.open);
    if (!visible || document.hidden || hiddenGuide) { lastTime = 0; if (staticManual) manualDirty = true; return; }
    // Scroll choreography still updates the character's compositor-only position
    // and scale on each browser frame. Do not skin, shade or submit 328k triangles
    // while wheel/touch scrolling; the retained canvas stays visible and moves.
    // Explicit pointer/keyboard gestures retain their authored live animation.
    if (directGesture && (actionName === 'idle' || actionName === 'walk')) directGesture = false;
    const holdScrollFrame = hybridScroll && hasPainted && time < scrollingUntil &&
      activePointer === null && !held && !directGesture;
    if (holdScrollFrame) {
      if (!holdingFrame) host.dataset.scrollRenderMode = 'cached';
      holdingFrame = true;
      lastTime = 0;
      return;
    }
    if (holdingFrame) {
      holdingFrame = false;
      host.dataset.scrollRenderMode = 'live';
      resumedAt = time;
      resumeX = pivot.rotation.x;
      resumeY = pivot.rotation.y;
    }
    // The manual stays in a fixed front pose when no gesture is playing.
    const stationaryIdle = staticManual && actionName === 'idle' && (reduced.matches || (currentAction?.time ?? 0) >= .25);
    if (staticManual && paused) { lastTime = 0; return; }
    if (stationaryIdle && !manualDirty && activePointer === null) { lastTime = 0; return; }
    if (staticManual) { yaw = pitch = guideYaw = guidePitch = 0; }
    const poseChanging = held || activePointer !== null || actionName !== 'idle' ||
      Math.abs(pivot.rotation.y - yaw - guideYaw) > .001 ||
      Math.abs(pivot.rotation.x - pitch - guidePitch) > .001;
    if (optimizeGuide && lastTime) {
      const interval = time - lastTime;
      if (activePointer === null && interval < (lightMode && !poseChanging ? 48 : 31)) return;
    }
    if (pendingFrame) {
      if (optimizeGuide && gpu.clientWaitSync(pendingFrame, 0, 0) === gpu.TIMEOUT_EXPIRED) return;
      gpu.deleteSync(pendingFrame);
      pendingFrame = null;
    }
    if (optimizeGuide && lastTime && !lightMode) {
      const interval = time - lastTime;
      slowFrames = interval > 55 && interval < 250 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames >= 10) lightMode = true;
    }
    const dt = lastTime ? Math.min(Math.max(0, time - lastTime) / 1000, actionName === 'hit' ? .15 : optimizeGuide ? .12 : .05) : 0;
    lastTime = Math.max(time, lastTime);
    updateRenderScale();
    const running = !paused && !reduced.matches;
    const step = running && !stationaryIdle ? dt : 0;
    if (turntableSpeed && !turntablePaused && activePointer === null && step) {
      yaw = (yaw + turntableSpeed * step) % (2 * Math.PI);
    }
    const airborne = [...flights];
    if(actionName==='hit'){
      firstTime+=flightStep(firstTime,step);blendAge+=step;
      if(step)currentAction.setEffectiveTimeScale(flightStep(currentAction.time,step)/step);
      // Re-trigger only the character's recoil. Each fruit keeps its own clock.
      for(const f of airborne){
        // The click may have arrived between frames. Exclude time before the launch.
        const delta=Math.min(step,Math.max(0,(time-f.launchedAt)/1000));
        f.next=f.time+flightStep(f.time,delta);
        if(f.time<bananaHit.impact_seconds && f.next>=bananaHit.impact_seconds){
          // Let a flinch play through rapid taps. Each banana still hits independently.
          if(currentAction.time+step<bananaHit.impact_seconds+.30)continue;
          captureReaction();
          currentAction.paused=false;
          currentAction.setEffectiveTimeScale(1);
          currentAction.time=f.next-step;
        }
      }
    }
    if (running && !stationaryIdle) { elapsed += step; mixer.update(step); }
    if (actionName === 'hit') {
      hitPlayer.update(firstTime, running);
      for (const f of airborne) {
        if (!flights.has(f)) continue;
        f.time = f.next;
        f.player.update(f.time, running);
        if (f.time >= bananaHit.hide_seconds) removeFlight(f);
      }
      // If the browser coalesced the final impact and render, resume the idle pose.
      if (!flights.size && !currentAction.isRunning() && currentAction.time >= currentAction.getClip().duration) play('idle');
    }
    const sequencedFace = applyFaceSequence();
    if (sequencedFace) { /* Body and face share the clip clock, including pause/seek. */ }
    else if (manualBlink !== null) blink = manualBlink;
    else if (autoBlink && !paused && !reduced.matches) {
      const phase = elapsed % 3.8;
      blink = phase > 3.48 ? Math.max(0, 1 - Math.abs((phase - 3.62) / .14)) : 0;
      if (expression === 4) blink = Math.max(blink, Math.max(0, Math.sin(elapsed * .8)) * .5);
    } else blink = 0;
    if (!sequencedFace) talk = speaking && !paused && !reduced.matches ? Number(Math.sin(elapsed * 16) > .05) : 0;
    updateFace();
    let pitchNow = pitch + guidePitch, yawNow = yaw + guideYaw;
    if (hybridScroll && activePointer === null && !directGesture && time - resumedAt < 175) {
      const p = Math.max(0, Math.min(1, (time - resumedAt) / 175));
      const ease = p * p * (3 - 2 * p);
      pitchNow = resumeX + (pitchNow - resumeX) * ease;
      const delta = Math.atan2(Math.sin(yawNow - resumeY), Math.cos(yawNow - resumeY));
      yawNow = resumeY + delta * ease;
    }
    pivot.rotation.set(pitchNow, yawNow, 0);
    if (bookGrip && !held && actionName !== 'eat') poseBookGrip();
    const scrollMoving = scrollGuide && activePointer === null && time < scrollingUntil;
    const budget = scrollMoving ? 'scroll' : scrollGuide && actionName === 'idle' && !poseChanging ? 'idle' : 'full';
    renderPose(staticManual && manualDirty, poseChanging || (running && !stationaryIdle), budget);
    hasPainted = true;
    if (staticManual) manualDirty = false;
    if (optimizeGuide) {
      pendingFrame = gpu.fenceSync(gpu.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gpu.flush();
    }
  });
  host.dataset.loaded = 'true';
  host.classList.add('loaded');
  host.dispatchEvent(new CustomEvent('robot-monkey-ready', { detail: api }));
  return api;
}
