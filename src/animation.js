'use strict';
// BFRES poses are local to the skeleton. The script owns the actor transform.
// Geometry and sampled tracks are shared. Bones, clocks and blends are per actor.
function skinAttributes(key,shape,geometry){
 const bytes=new Uint8Array(raw64(animationData[key].skin[shape]));
 const count=geometry.attributes.position.count,wide=animationData[key].weightBits===16;
 if(bytes.length!==count*(wide?12:8))throw Error('Mismatched skin '+shape);
 geometry.setAttribute('skinIndex',new T.BufferAttribute(bytes.subarray(0,count*4),4));
 const weights=wide?new Uint16Array(bytes.buffer,count*4):bytes.subarray(count*4);
 geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
}

function segmentMatrix(){
 // FSKL segment compensation removes parent stretch from the rotation
 // and scale basis, keeping the inherited displacement of the joint.
 this.matrix.compose(this.position,this.quaternion,this.scale);
 const s=this.parent.scale,e=this.matrix.elements;
 for(let j=0;j<12;j+=4){
  e[j]/=s.x||1;e[j+1]/=s.y||1;e[j+2]/=s.z||1
 }
 this.matrixWorldNeedsUpdate=true
}

function decodeMotion(clip){
 if(clip.values)return;
 clip.values=new Float32Array(raw64(clip.data));
 let cursor=0;
 clip.offset=clip.vary.map((v,i)=>{
  const at=cursor;
  cursor+=(i%3===1?4:3)*(v?clip.frames+1:1);
  return at
 });
 if(cursor!==clip.values.length)throw Error('Corrupt motion stream');
 delete clip.data
}

const tempVec=new V(),tempEnd=new V(),tempQuat=new T.Quaternion(),tempRot=new T.Quaternion();
// Face variants share the model's original UVs. Keep material choices local
// to the mesh so speaking and blinking are independent across the cast.
const faceVariants=new WeakMap();
function faceSlot(part,skin,faces){
 const id=part.userData.albedo;
 if(!faces[id.replace(/\.0$/,'.1')])return;
 if(!faceVariants.has(part.material)){
  const variants=[part.material];
  for(const [label,encoded] of Object.entries(faces)){
   if(!label.startsWith(id.slice(0,-1)))continue;
   const mat=part.material.clone();mat.map=albedoMap(encoded);
   variants[Number(label.split('.')[1])]=mat
  }
  faceVariants.set(part.material,variants)
 }
 return {skin,variants:faceVariants.get(part.material),eyes:id.startsWith('MI_eye')}
}
// Interpret the visible page once when its speaker changes. This only
// plays the available expression slots. Text and dismissal stay with the
// scene, and a player who pauses on a page sees a relaxed mouth.
function speechBeats(page){
 const beats=[];
 const line=page.html?.replace(/<br\s*\/?>/gi,' ').replace(/<[^>]*>/g,'').replace(/&\w+;/g,' ')||'';
 for(const part of line.match(/[\p{L}\p{N}’']+|[.!?…]+|[,—-]+/gu)||[]){
  if(/^[.!?…]/.test(part))beats.push(-13);
  else if(/^[,—-]/.test(part))beats.push(-7);
  else{
   const syllables=Math.max(1,Math.round(part.length/3.5));
   for(let i=0;i<syllables;i++)beats.push(4+(part.length+i)%4,-3);
   beats.push(-2)
  }
 }
 return beats
}
function speakPose(a,page,dt){
 if(a.page!==page){
  a.page=page;a.beats=page?speechBeats(page):null;a.beat=0;a.elapsed=0
 }
 if(!a.beats)return 0;
 a.elapsed+=60*dt;
 while(a.beat<a.beats.length&&a.elapsed>=Math.abs(a.beats[a.beat])){
  a.elapsed-=Math.abs(a.beats[a.beat++])
 }
 const span=a.beats[a.beat];
 return span>0?Math.min(1,a.elapsed*.65,(span-a.elapsed)*.65):0
}
function eyelids(a){
 // Two blinks of different lengths in a longer cycle, with an occasional
 // second blink. No random calls are taken from the gameplay stream.
 const t=a.clock%537;
 return Math.max(0,1-Math.abs(t-5)/4,1-Math.abs(t-212)/5,1-Math.abs(t-230)/3)
}
function expression(a,f){
 const n=a.name;
 let eye=a.key==='Playerlink'?+(a.clock%231<7):+(eyelids(a)>.28),mouth=0;
 if(a.key==='EnemyBomberGreen'){
  const b=a.bomber;
  const held=b?.carry?darkEnemies.heldFuse(b):undefined;
  const time=held??b?.fuse??(b?.mode==='fuse'||b?.mode==='launched'?b.timer:0);
  // The actual LA face bank stores the fuse as grin, 3, 2, 1.
  mouth=time>3?1:time>2?2:time>1?3:time>0?4:0
 }else if(a.speaking)mouth=+(a.voice>.22);
 if(n==='ev_sleep_lp'||(n==='ev_wakeup_st'&&f<12))eye=13;
 if(n==='slash')eye=9;
 if(n==='dmg_b'||n==='dmg_air'||n==='shieldhit')eye=3;
 if(n.startsWith('surprise')){eye=4;mouth=4}
 if(n==='tremble')eye=5;
 if(n==='odoroku')eye=3;
 if(!a.speaking&&(n==='yobu'||n==='call'||n==='talk'&&a.key==='Playerlink'))mouth=f%16<8?1:0;
 if(a.key==='Playerlink'&&n==='item_get_lp')mouth=2;
 if(a.key==='Zelda'){
  if(n==='exciting'){eye=6;mouth=a.speaking&&a.voice>.22?2:0}
  if(n==='surprise_lp'){eye=10;mouth=14}
  if(n==='tremble'){eye=f<6?11:5;mouth=5}
  if(a.prayer>.4){eye=1;mouth=0}
 }
 if(a.key==='CastleMinister'&&n.startsWith('surprise')){
  eye=5;mouth=5
 }
 if(a.key==='CastleGuard'){
  if(n==='brace'){eye=3;mouth=4}
  if(n==='down_st'||n==='down_lp'){eye=6;mouth=n==='down_st'?6:4}
 }
 for(const {skin,variants,eyes} of a.faces)skin.material=variants[eyes?eye:mouth]||variants[0]
}
// Preserve the native face and dress details when the spell takes effect.
// Pick the same pose for the ceremony, the assembly and a restored chapter.
const stoneVariants=new WeakMap();
function frozen(p,pose='tremble'){
 const a=p.animation;
 selectMotion(a,pose,0);
 a.frame=12;sampleBones(a,a.frame,1);a.frozen=true;
 for(const part of p.children){
  if(!part.isSkinnedMesh)continue;
  const src=part.material;
  if(!stoneVariants.has(src)){
   const stone=src.clone();stone.roughness=.96;
   stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',[
     '#include <map_fragment>',
     'float tone = dot(diffuseColor.rgb, vec3(0.2126,0.7152,0.0722));',
     'diffuseColor.rgb = vec3(0.94,0.97,1.0) * (0.105 + tone * 0.52);'
    ].join('\n'))
   };
   stoneVariants.set(src,stone)
  }
  part.material=stoneVariants.get(src)
 }
}
function sampleBones(anim,frame,blend){
 anim.cloth?.restore();
 if(anim.faces.length)expression(anim,frame);
 sampleJoints(anim.bones,anim.clip,frame,blend,0)
}
// The clips carry shoulder and step motion. Follow actual travel separately
// so the hem swings past a turn and settles even when the animation changes.
function mantleMotion(bones,scale=1){
 const strips=['R','C','L'].map((side,i)=>{
  const joint=level=>({
   pos:bones.find(b=>b.name==='cloak_'+level+'_'+side).position,
   x:0,back:0,vx:0,vb:0,dx:0,dy:0,dz:0
  });
  return {edge:i-1,mid:joint('mid'),hem:joint('hem')}
 });
 let lastX=0,lastZ=0,lastYaw,applied=false;
 // Undo only the secondary offset before the next animation blend.
 function restore(){
  if(!applied)return;
  for(const {mid,hem} of strips){undo(mid);undo(hem)}
  applied=false
 }
 function undo(j){
  j.pos.x-=j.dx;j.pos.y-=j.dy;j.pos.z-=j.dz
 }
 function swing(j,x,back,k,drag,h){
  j.vx+=((x-j.x)*k-j.vx*drag)*h;
  j.vb+=((back-j.back)*k-j.vb*drag)*h;
  j.x+=j.vx*h;j.back+=j.vb*h
 }
 function drape(j,length){
  // Limit inward travel at the legs. A swinging fold rises on an arc
  // from its hanging length. The waist's local axes are down, back, left.
  const x=length*.23*Math.tanh(j.x/(length*.23));
  const back=Math.max(-length*.045,Math.min(length*.24,j.back));
  const lift=(x*x+back*back)/(2*length)+Math.max(0,back)*.27;
  j.dx=-lift*scale;j.dy=back*scale;j.dz=x*scale;
  j.pos.x+=j.dx;j.pos.y+=j.dy;j.pos.z+=j.dz
 }
 function step(dt,x,z,yaw){
  const dx=x-lastX,dz=z-lastZ,angle=yaw-(lastYaw??yaw);
  const reset=lastYaw===undefined||dt>.25||Math.hypot(dx,dz)>16*dt;
  lastX=x;lastZ=z;lastYaw=yaw;
  const turn=Math.atan2(Math.sin(angle),Math.cos(angle));
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const side=(dz*s-dx*c)/Math.max(dt,.001);
  const forward=(dz*c+dx*s)/Math.max(dt,.001);
  const steps=Math.max(1,Math.ceil(120*dt)),h=dt/steps;
  const impulse=Math.max(-1.3,Math.min(1.3,turn));
  const lateral=Math.tanh(side/5)*.11,trail=Math.tanh(forward/5)*.105;
  for(const {mid,hem,edge} of strips){
   if(reset){
    for(const j of [mid,hem])j.vx=j.vb=j.x=j.back=0
   }else if(dt>0){
    // Rotation drags the outside corner farther than the inside one.
    mid.vx+=impulse*.65;hem.vx+=impulse*.95;
    mid.vb-=impulse*edge*.46;hem.vb-=impulse*edge*.74;
    for(let i=0;i<steps;i++){
     swing(mid,lateral*.38,trail*.38,300,18,h);
     swing(hem,mid.x+lateral*.62,mid.back+trail*.62,135,11,h)
    }
   }
   drape(mid,.24);drape(hem,.47)
  }
  applied=true
 }
 return {restore,step}
}
function sampleJoints(bones,clip,frame,blend,first){
 const {values,offset,vary,frames}=clip;
 const f=Math.min(Math.floor(frame),frames-1),t=frame-f;
 for(let i=first;i<bones.length;i++){
  const bone=bones[i],j=i*3;
  const s=offset[j]+vary[j]*f*3,q=offset[j+1]+vary[j+1]*f*4,p=offset[j+2]+vary[j+2]*f*3;
  // Whole frames use just the current key. Recheck the live rotation
  // even on constant tracks since gestures can override individual bones.
  tempVec.fromArray(values,s);
  if(t&&vary[j])tempVec.lerp(tempEnd.fromArray(values,s+3),t);
  bone.scale.lerp(tempVec,blend);
  tempQuat.fromArray(values,q);
  if(t&&vary[j+1])tempQuat.slerp(tempRot.fromArray(values,q+4),t);
  // A redundant copy also recalculates the bone's Euler angles in Three.
  if(blend!==1||!bone.quaternion.equals(tempQuat))bone.quaternion.slerp(tempQuat,blend);
  tempVec.fromArray(values,p);
  if(t&&vary[j+2])tempVec.lerp(tempEnd.fromArray(values,p+3),t);
  bone.position.lerp(tempVec,blend)
 }
}
function selectMotion(anim,name,fade=.1){
 const clip=anim.clips[name];
 if(!clip)throw Error('Unknown motion '+anim.key+'/'+name);
 decodeMotion(clip);
 anim.name=name;anim.clip=clip;anim.fade=fade;
 // Actors entering the same room should not all breathe in unison.
 anim.frame=name==='wait'?anim.clock%clip.frames:0;
 if(!fade)sampleBones(anim,anim.frame,1)
}
// The new faces use solid eyelids and lips. Work in bind space so every
// instance can blink or talk independently on the same shared geometry.
function expressionTarget(part){
 const geo=part.geometry;
 if(geo.morphAttributes.position)return;
 geo.computeBoundingBox();
 const centre=geo.boundingBox.getCenter(new V());
 const pos=geo.attributes.position.clone(),eye=part.name==='gaze';
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i)-centre.y;
  pos.setY(i,centre.y+y*(eye?.11:3.3)-(eye?0:.012));
  if(!eye)pos.setZ(i,pos.getZ(i)+.004)
 }
 geo.morphAttributes.position=[pos]
}
function riggedModel(key,source){
 const data=animationData[key],root=new T.Group();
 const joints=data.bones.map(b=>{
  const bone=new T.Bone();bone.name=b[0];
  bone.scale.fromArray(b,2);bone.rotation.set(b[5],b[6],b[7],'ZYX');bone.position.fromArray(b,9);
  return bone
 });
 data.bones.forEach(([,parent],i)=>(parent<0?root:joints[parent]).add(joints[i]));
 for(const i of data.compensate)joints[i].updateMatrix=segmentMatrix;
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(joints),faces=[],features={};
 for(const part of source.children){
  const expressive=data.donor&&(part.name==='gaze'||part.name==='smile');
  if(expressive)expressionTarget(part);
  const skin=new T.SkinnedMesh(part.geometry,part.material);
  if(expressive)features[part.name]=skin.morphTargetInfluences;
  skin.name=part.name;skin.castShadow=skin.receiveShadow=true;
  skin.bind(skeleton,new T.Matrix4());
  const slot=faceSlot(part,skin,data.faces);
  if(slot)faces.push(slot);
  skin.boundingSphere=new T.Sphere(new V(0,.8,0),3);
  root.add(skin)
 }
 const head=joints.findIndex(b=>b.name==='head');
 if(head>=0){
  // Attach objects authored in bind space without inheriting the joint's rest rotation.
  const socket=new T.Group();socket.matrixAutoUpdate=false;
  socket.matrix.copy(skeleton.boneInverses[head]);joints[head].add(socket);
  root.headSocket=socket
 }
 const a=root.animation={key,bones:joints,skeleton,faces,features,clock:17+(root.id*37)%199,clips:data.animations,previous:new V(),placed:false};
 if(key==='Vaati'&&joints.some(b=>b.name==='cloak_hem_C'))a.cloth=mantleMotion(joints);
 selectMotion(a,key==='Playerlink'?'idle_bare':'wait',0);
 return root
}

// A cue temporarily overrides locomotion. A looping follow-up stays until
// release, while a one-shot automatically hands back to the controller.
function cue(o,name,next=null,seconds=0,fade=.07){
 if(o===hero&&name.startsWith('dmg_'))stopMovingTool();
 const a=o.animation;
 selectMotion(a,name,fade);
 a.toolThrow=false;
 a.cue=true;a.next=next;a.once=false;
 a.rate=seconds?a.clip.frames/(60*seconds):1
}
function cueToolThrow(seconds,fade){
 cue(hero,'throw',null,seconds,fade);
 hero.animation.toolThrow=true
}
// Cap an otherwise looping reaction without changing the shared BFRES track.
function cueOnce(o,name){
 cue(o,name);o.animation.once=true
}
function release(o){
 const a=o.animation;
 a.cue=false;a.next=null;a.rate=1;a.once=false;a.toolThrow=false
}
function resetMotion(){
 if(active)for(const o of active.children)o.animation?.skeleton.dispose();
 release(hero);
 showBottleSwing(original,null);
 hero.animation.placed=hero.animation.guarding=false;
 selectMotion(hero.animation,blade?'wait':'idle_bare',0)
}

// Link's native bottle_swing sweeps itemA_L across the front of his
// body at frame four. The local angle lets the mouth lead the sweep.
function showBottleSwing(link,swing){
 let grip=link.bottleSwing;
 if(!swing){
  if(grip?.parent)grip.removeFromParent();
  return false
 }
 if(!grip){
  grip=link.bottleSwing=new T.Group();
  grip.name='Bottle grip';
  grip.quaternion.setFromUnitVectors(new V(0,1,0),new V(.62,0,.79).normalize());
  grip.empty=asset('ItemBottle',grip,0,0,.44,-.088);
  grip.empty.children.find(p=>p.name.startsWith('cap_')).visible=false;
  grip.filled=asset('ItemBottleFairy',grip,0,0,.44,-.088)
 }
 const f=swing.elapsed*60;
 if(!grip.parent)link.getObjectByName('itemA_L').add(grip);
 grip.visible=f<31-1e-8;
 grip.empty.visible=!swing.fairy;
 grip.filled.visible=!!swing.fairy;
 if(swing.fairy){
  const a=grip.filled.fairy.animation;
  sampleBones(a,f%a.clip.frames,1)
 }
 // The last frames tuck the hand against the hip. Stow the bottle
 // before the wrist drops and the sword returns to the shared socket.
 grip.scale.setScalar(Math.max(.01,Math.min(1,(31-f)/6)));
 return true
}

function passiveMotion(o,a,speed,speaker){
 const moving=speed>.05;
 if(o===hero){
  if(flippers.swimming)return flippers.motion(moving);
  // The LA push track braces both hands forward around the jar handles.
  if(!sequence&&gust.active)return 'push';
  if(!sequence&&shield&&(blocking>0||keys.g||(!blade&&holding))){
   if(!a.guarding){a.guarding=true;return a.name==='shieldhit'?'shield_lp':'shield_st'}
   if(a.name==='shield_st'&&a.frame<a.clip.frames)return a.name;
   return moving?'shield_hold_f':'shield_lp'
  }
  if(a.guarding){
   a.guarding=false;
   if(!sequence&&!slash)return 'shield_ed'
  }
  if(a.name==='shield_ed'&&a.frame<a.clip.frames&&!moving&&!sequence)return a.name;
  const onVine=typeof beanRooms!=='undefined'&&beanRooms.climbing?.();
  if(!sequence&&!gust.active&&!heldStone&&!roadItems.holding&&(sky.here()&&skyVeil.climbing?.()||ascent.mountain()||room==='wilds'||room==='ranchCave'||room==='h45_16'||onVine)){
   const p=o.position,c=groundCodes[Math.floor(p.z)*W+Math.floor(p.x)];
   if((!tiny||room==='h45_16')&&(c===43||c===41||c===23||onVine||sky.here()&&skyVeil.climbing?.())){
    const u=sin(o.rotation.y),v=cos(o.rotation.y);
    return !moving?'ladder_wait':abs(u)>abs(v)?u>0?'ladder_right':'ladder_left':v>0?'ladder_down':'ladder_up'
   }
   if(ascent.mountain()&&dungeon.road.bean&&(tiny||room==='pm0'))return 'idle_carry'
  }
  if(!sequence&&wildRoute.charging)return blade?'run':'run_bare';
  if(moving)return speed>6.25?(blade?'run':'run_bare'):(blade?'walk':'walk_bare');
  return blade?'wait':'idle_bare'
 }
 if(moving){
  if(speed>5.5&&a.clips.run)return 'run';
  if(a.clips.walk)return 'walk';
  if(a.clips.walk_b)return 'walk_b';
  if(a.clips.run)return 'run'
 }
 return (speaker===o||speaker===o.userData.speechProxy)&&a.clips.talk?'talk':'wait'
}

// Three tests the town skins' fixed bounds in both the view and shadow
// passes before updating the shared skeleton. Sample every local pose as
// usual, but only compose a bare rig's world matrices on that first draw.
// The skins remain visible siblings of the non-rendering bone branch.
function deferTownRig(o,a){
 a.rigChecked=true;
 const {bones,skeleton}=a,socket=o.headSocket;
 const roots=bones.filter(b=>b.parent===o),nodes=socket?[...bones,socket]:bones;
 if(!roots.length||nodes.some(n=>n.children.some(c=>!c.isBone&&c!==socket)))return;
 // A carried object can enter the view separately. Restore the normal
 // scene traversal as soon as any bone or head socket gains a child.
 function attached(){
  for(const node of nodes)node.removeEventListener('childadded',attached);
  for(const root of roots){root.visible=true;delete root.updateMatrixWorld}
  delete skeleton.update
 }
 for(const node of nodes)node.addEventListener('childadded',attached);
 for(const root of roots){root.visible=false;root.updateMatrixWorld=()=>{}}
 skeleton.update=function(){
  for(const root of roots)T.Bone.prototype.updateMatrixWorld.call(root,true);
  T.Skeleton.prototype.update.call(this)
 }
}
// Local rotations on Zelda's EOW rig. Bring the palms together just below
// her chin, then bow. The native wait clip still drives her breath and dress.
const wishPose={
 arm_L_a:[-.59467,.11685,-.67063,.42774],arm_R_a:[-.59436,.11429,-.67512,.42176],
 arm_L_b:[.03063,.16058,-.31268,.93568],arm_R_b:[.03932,.15789,-.30437,.93855],
 hand_L:[.48013,-.4365,-.24486,.72041],hand_R:[.47772,-.43464,-.2445,.72325],
 head:[.01162,.00254,-.04083,.9991]
};
function zeldaPrayer(a){
 a.wishJoints??=a.bones.filter(b=>Object.hasOwn(wishPose,b.name));
 for(const b of a.wishJoints){
  const weight=b.name==='head'?T.MathUtils.smoothstep(a.prayer,.32,1):T.MathUtils.smoothstep(a.prayer,0,.8);
  b.quaternion.slerp(tempQuat.fromArray(wishPose[b.name]).normalize(),weight)
 }
}
function advanceActor(o,dt,speaker){
 const a=o.animation;
 if(!a||a.frozen||!o.visible)return;
 if(!a.rigChecked&&o!==hero&&o.userData.character&&(room==='returnTown'||room==='town'))deferTownRig(o,a);
 a.speaking=speaker===o||speaker===o.userData.speechProxy;
 a.clock+=60*dt;
 if(o!==hero&&(a.faces.length||a.features.smile))a.voice=speakPose(a,a.speaking?dialog:null,dt);
 if(a.features.gaze){
  a.features.gaze[0]=eyelids(a);
  if(a.features.smile)a.features.smile[0]=a.voice||0
 }
 const pos=o.position;
 const d=a.placed?hypot(pos.x-a.previous.x,pos.z-a.previous.z):0;
 a.previous.copy(pos);a.placed=true;
 const speed=d<=dt*16?d/Math.max(.0001,dt):0;
 // The native float ends prone. Loop the upright part gently while
 // Link hangs from the bonnet, leaving the original clip untouched.
 const floating=o===hero&&a.name==='float'&&windCap.active;
 if(a.cue&&!floating&&(!a.clip.loop||a.once)&&a.frame>=a.clip.frames){
  if(a.hideAtEnd){o.visible=false;return}
  if(a.next)cue(o,a.next,null,0,.03);
  else release(o)
 }
 if(!a.cue){
  const name=passiveMotion(o,a,speed,speaker);
  if(a.name!==name)selectMotion(a,name);
  a.rate=1;
  if(/^(walk|run)/.test(name)){
   const stride=name.startsWith('run')?7.8:4.15;
   a.rate=Math.min(1.48,Math.max(.52,speed/stride))
  }
 }
 const end=a.clip.frames;
 // LA's non-looping push lets go after frame 20. Play the reach once,
 // then rock gently through the braced part while gripping the jar.
 if(o===hero&&!a.cue&&gust.active&&a.name==='push'){
  const f=gust.charge*60*.52;
  a.frame=f<12?f:12+6*sin((f-12)/6)
 }else a.frame+=dt*60*a.rate;
 a.frame=floating?7.7+.62*sin(a.clock*.115):
  a.clip.loop&&!a.once?a.frame%end:Math.min(a.frame,end);
 const blend=a.fade>0?Math.min(1,dt/a.fade):1;
 a.fade=Math.max(0,a.fade-dt);
 if(a.key==='Zelda')a.prayer=T.MathUtils.clamp((a.prayer||0)+dt*(o.userData.praying?2.5:-4),0,1);
 sampleBones(a,a.frame,blend);
 if(o===hero&&action?.adjustCap){
  // Keep the nod and leg motion. Blend just the arms back up toward
  // the brim three times, using the native overhead hold.
  const t=action.elapsed/action.duration;
  const hold=a.clips.item_get_lp;decodeMotion(hold);
  a.capArms??=a.bones.slice(0,a.bones.findIndex(b=>b.name==='head'));
  sampleJoints(a.capArms,hold,0,.94*sin(3*pi*t)**2,5)
 }
 // In Playerlink, waist and both legs are the final subtree. Keep each
 // tool's upper-body clip and advance the legs by actual travel distance.
 if(o===hero&&a.name.startsWith('ladder_'))o.rotation.y=pi;
 if(o===hero&&speed>.05&&(a.name==='idle_carry'||a.toolThrow||
    roadItems.holding&&a.name==='carry'||gust.active&&!a.cue&&a.name==='push'&&!jarBraced()||
    !sequence&&/^(bow_|rod_|shovel|ocarina_|bottle_swing)/.test(a.name))){
  const walk=a.clips.walk;decodeMotion(walk);
  a.stride=((a.stride||0)+d*60/4.15)%walk.frames;
  a.waist??=a.bones.findIndex(b=>b.name==='waist');
  if(a.waist>=0)sampleJoints(a.bones,walk,a.stride,1,a.waist)
 }
 if(o!==hero&&typeof townCastMotion!=='undefined')townCastMotion.pose(o,a,dt,speed,speaker);
 if(o!==hero&&typeof storyCastMotion==='function')storyCastMotion(o,dt,speaker);
 if(a.prayer)zeldaPrayer(a);
 a.cloth?.step(dt,pos.x,pos.z,o.rotation.y);
 if(o.attackPose)earlyEnemyMotion.pose(o,a,dt)
}
function animateCast(dt){
 let speaker=null;
 if(dialog){
  speaker=dialog.actor||people.filter(o=>o.visible&&o.userData.name===dialog.speaker)
    .sort((a,b)=>distance(a.position)-distance(b.position))[0]
 }
 advanceActor(hero,dt,speaker);
 if(hero.animation.name.startsWith('item_get')){
  for(const gift of hero.children)if(gift.fairy)advanceActor(gift.fairy,dt,null)
 }
 for(const o of active.children)if(o.animation)advanceActor(o,dt,speaker)
}
