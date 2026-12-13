/** Pointer-origin launch and one impact event, synchronized to the authored GLB clock. */
export function createBananaHitPlayer(THREE,model,camera,host,clip,schedule,instance=null,lane=-1){
 const prop=instance||model.getObjectByName('Banana_Motion_Root'),interpolants={};
 if(!prop||!clip)throw new Error('Banana hit animation is missing.');
 for(const track of clip.tracks){const b=THREE.PropertyBinding.parseTrackName(track.name);if(b.nodeName===prop.name||b.nodeName===prop.uuid)interpolants[b.propertyName]=track.createInterpolant();}
 for(const key of ['position','quaternion','scale'])if(!interpolants[key])throw new Error('Banana hit '+key+' track is missing.');
 const meshes=[];prop.traverse(o=>{if(o.isMesh&&o.name.startsWith('GEO_Banana_'))meshes.push(o);});
 const morphs=[];
 for(const track of clip.tracks){
  const b=THREE.PropertyBinding.parseTrackName(track.name);
  if(b.propertyName!=='morphTargetInfluences')continue;
  const mesh=meshes.find(m=>m.name===b.nodeName);
  if(mesh)morphs.push([mesh.morphTargetInfluences,track.createInterpolant()]);
 }
 const rest={position:prop.position.clone(),quaternion:prop.quaternion.clone(),scale:prop.scale.clone()};
 const localCenter=new THREE.Vector3(...schedule.banana_local_center_gltf),center=new THREE.Vector3();
 let from=null,fired=false,lastTime=-1,launchClamped=false;
 const materials=[...new Set(meshes.flatMap(m=>Array.isArray(m.material)?m.material:[m.material]))];
 for(const m of materials){
  if(m.name.startsWith('Banana_v38_'))m.roughness=m.name.endsWith('Outer') ? .79 : m.name.endsWith('Inner') ? .88 : .74;
 }
 function fade(opacity){
  for(const m of materials){
   const translucent=opacity<1;
   if(m.transparent!==translucent){m.transparent=translucent;m.needsUpdate=true;}
   m.opacity=opacity;
  }
 }
 function reset(){fade(1);from=null;fired=false;lastTime=-1;launchClamped=false;prop.position.copy(rest.position);prop.quaternion.copy(rest.quaternion);prop.scale.copy(rest.scale);}
 let side=-1;
 function launch(value={}){
  const rect=host.getBoundingClientRect();
  side=Number.isFinite(value?.clientX) && value.clientX>rect.left+rect.width*.5 ? 1 : -1;
  from=Number.isFinite(value?.clientX)&&Number.isFinite(value?.clientY)?{clientX:value.clientX,clientY:value.clientY}:null;fired=false;lastTime=-1;launchClamped=false;}
 function update(time,emit=true){
  for(const [weights,sampler] of morphs){
   const values=sampler.evaluate(time);
   for(let i=0;i<values.length;i++)weights[i]=values[i];
  }
  const previous=lastTime;lastTime=time;
  prop.position.fromArray(interpolants.position.evaluate(time));prop.quaternion.fromArray(interpolants.quaternion.evaluate(time));prop.scale.fromArray(interpolants.scale.evaluate(time));
  // Follow the fruit centre so the spin never pushes it across the eyes.
  const spread=Math.abs(lane)-1;
  const t=time-schedule.impact_seconds, contact=.335+.19*spread;
  center.copy(localCenter).multiply(prop.scale).applyQuaternion(prop.quaternion).add(prop.position);
  const approach=Math.max(0,-t/schedule.impact_seconds);
  // Straight diagonal from the near foreground, with perspective providing the change in size.
  if(t<0){
   const x=contact+(.345+.56*spread)*approach;
   const y=1.379+approach*(.19+spread*.63);
   const z=.623+1.995*approach;
   prop.position.x+=side*x-center.x;
   prop.position.y+=y-center.y;
   prop.position.z+=z-center.z;
  }else{
   const fall=THREE.MathUtils.clamp(t/.46,0,1);
   const reach=1-(1-fall)**2;
   prop.position.x+=side*(contact+(.465+spread)*reach)-center.x;
   prop.position.y+=.235*(1-fall*fall)+.34*fall*(1-fall);
   prop.position.z-=.11*(1-reach)-.14*Math.sin(Math.PI*fall);
  }
  const u=THREE.MathUtils.clamp((time-1)/(schedule.hide_seconds-1),0,1);
  fade(1-u*u*(3-2*u));
  for(const mesh of meshes){mesh.visible=time<schedule.hide_seconds;}
  if(emit&&!fired&&previous<schedule.impact_seconds&&time>=schedule.impact_seconds){
   fired=true;model.updateWorldMatrix(true,true);const target=new THREE.Vector3(side*(contact-.055),1.31,.475).applyMatrix4(prop.parent.matrixWorld),screen=target.clone().project(camera),rect=host.getBoundingClientRect();
   host.dispatchEvent(new CustomEvent('robotmonkey:bananahit',{bubbles:true,detail:{animationTime:time,clientX:rect.left+(screen.x*.5+.5)*rect.width,clientY:rect.top+(.5-screen.y*.5)*rect.height,worldTarget:target.toArray()}}));
  }
 }
 function getState(){model.updateWorldMatrix(true,true);return {phase:lastTime<schedule.impact_seconds?'incoming':lastTime<schedule.hide_seconds?'rebound':'recover',time:lastTime,impactFired:fired,fromPointer:!!from,launchClamped,propScale:prop.scale.toArray(),bananaWorldCenter:localCenter.clone().applyMatrix4(prop.matrixWorld).toArray()};}
 return {reset,launch,update,getState,get side(){return side;}};
}
