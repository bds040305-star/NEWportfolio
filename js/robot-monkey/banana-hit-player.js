/** Pointer-origin launch and one impact event, synchronized to the authored GLB clock. */
export function createBananaHitPlayer(THREE,model,camera,host,clip,schedule,instance=null,lane=0){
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
 const localCenter=new THREE.Vector3(...schedule.banana_local_center_gltf),offset=new THREE.Vector3();
 let from=null,initialized=false,fired=false,lastTime=-1,launchClamped=false;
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
 function reset(){fade(1);from=null;initialized=false;fired=false;lastTime=-1;offset.set(0,0,0);launchClamped=false;prop.position.copy(rest.position);prop.quaternion.copy(rest.quaternion);prop.scale.copy(rest.scale);}
 function launch(value={}){from=Number.isFinite(value?.clientX)&&Number.isFinite(value?.clientY)?{clientX:value.clientX,clientY:value.clientY}:null;initialized=false;offset.set(0,0,0);fired=false;lastTime=-1;launchClamped=false;}
 function update(time,emit=true){
  for(const [weights,sampler] of morphs){
   const values=sampler.evaluate(time);
   for(let i=0;i<values.length;i++)weights[i]=values[i];
  }
  const previous=lastTime;lastTime=time;
  prop.position.fromArray(interpolants.position.evaluate(time));prop.quaternion.fromArray(interpolants.quaternion.evaluate(time));prop.scale.fromArray(interpolants.scale.evaluate(time));
  if(!initialized){
   initialized=true;
   if(from){
    model.updateWorldMatrix(true,true);const rect=host.getBoundingClientRect(),ndc=new THREE.Vector2((from.clientX-rect.left)/rect.width*2-1,1-(from.clientY-rect.top)/rect.height*2);
    const ray=new THREE.Raycaster();ray.setFromCamera(ndc,camera);const origin=prop.getWorldPosition(new THREE.Vector3()),plane=new THREE.Plane(new THREE.Vector3(0,0,1),-origin.z),point=ray.ray.intersectPlane(plane,new THREE.Vector3());
    if(point){
     const local=prop.parent.worldToLocal(point),impact=new THREE.Vector3().fromArray(interpolants.position.evaluate(schedule.impact_seconds));
     // Keep the launch in the foreground corridor; pointer movement cannot turn it into a side throw.
     const before=local.clone();local.x=THREE.MathUtils.clamp(local.x,prop.position.x-.12,prop.position.x+.12);local.y=THREE.MathUtils.clamp(local.y,prop.position.y,prop.position.y+.16);local.z=prop.position.z;launchClamped=local.distanceTo(before)>1e-5;offset.copy(local).sub(prop.position);
    }
   }
  }
  if(time<schedule.impact_seconds){const u=THREE.MathUtils.clamp(time/schedule.impact_seconds,0,1),s=u*u*u*(10+u*(-15+6*u));prop.position.addScaledVector(offset,1-s);}
  if(lane){
   const proximity=Math.min(1,Math.abs(time-schedule.impact_seconds)/.38);
   prop.position.x+=lane*(.035+.27*proximity*proximity);
  }
  const u=THREE.MathUtils.clamp((time-1)/(schedule.hide_seconds-1),0,1);
  fade(1-u*u*(3-2*u));
  for(const mesh of meshes){mesh.visible=time<schedule.hide_seconds;}
  if(emit&&!fired&&previous<schedule.impact_seconds&&time>=schedule.impact_seconds){
   fired=true;model.updateWorldMatrix(true,true);const target=new THREE.Vector3(...schedule.target_gltf).applyMatrix4(prop.parent.matrixWorld),screen=target.clone().project(camera),rect=host.getBoundingClientRect();
   host.dispatchEvent(new CustomEvent('robotmonkey:bananahit',{bubbles:true,detail:{animationTime:time,clientX:rect.left+(screen.x*.5+.5)*rect.width,clientY:rect.top+(.5-screen.y*.5)*rect.height,worldTarget:target.toArray()}}));
  }
 }
 function getState(){model.updateWorldMatrix(true,true);return {phase:lastTime<schedule.impact_seconds?'incoming':lastTime<schedule.hide_seconds?'rebound':'recover',time:lastTime,impactFired:fired,fromPointer:!!from,launchClamped,propScale:prop.scale.toArray(),bananaWorldCenter:localCenter.clone().applyMatrix4(prop.matrixWorld).toArray()};}
 return {reset,launch,update,getState};
}
