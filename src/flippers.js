'use strict';
// SurfaceAction_Water / SurfaceAction_ShallowWater (player.c) and
// PlayerSwimming / ToggleDiving (playerUtils.c). One world unit is 16 px.
const flippers=(()=>{
 let swimming=false,diveFrames=0,speed=0,subframe=0,clock=0,nextRing=0;
 // PlayerSwimming and PlayerUpdateSwimming add 0x40 to both Q8.8 speeds
 // only after collecting the Joy Butterfly, not just fusing its halves.
 const swimSpeed=()=>townFusion.claimed(25)?0x100:0xc0;
 let spray,rings=[],dye=[],tints=new WeakMap(),ringGeometry;
 // USA gMapTileTypeToActTile, including the village banks, cave mouths
 // and Lake Hylia's replacement shallows. Collision codes alone also
 // describe dry slopes. Read the live tile after bridge and fusion edits.
 const shallow=new Set([56,58,1058,1162,1163,1176,1179,1181,1182,1183,1207,1209,1212,1356,0x4091]);
 const deep=new Set([...crenelROM.waterTypes,1347,1348]);
 let bank=null,falling=false;
 // Both North Hyrule Field layouts draw open water beside the castle
 // drawbridge. Only these six type-988 squares override the solid rim.
 function moatEdge(x,z){
  return (room==='north'||room==='castleNorth')&&z>=5&&z<8&&
   ((x|0)===29||(x|0)===33)&&landTypes[(z|0)*W+(x|0)]===988
 }
 function surface(x,z,layer=townBridge.current()){
  if(!terrain||x<0||z<0||x>=W||z>=H)return 0;
  const u=Math.floor(x),v=Math.floor(z),t=landTypes[v*W+u];
  const depth=deep.has(t)||moatEdge(x,z)?2:shallow.has(t)?1:t===60?3:0;
  // These rooms have their own active layers, ice, rafts and currents.
  if(sky.here())return sky.depth(x,z);
  if(temple.here())return temple.depth(x,z);
  if(isShrineRoom())return shrineDepth(x,z);
  if(!depth)return 0;
  if(townBridge.present()&&townBridge.next(x,z,layer)===2||
     townRoute.active()&&townRoute.layer()===2||
     room==='woods'&&tiny&&ridingPad(x,z)||
     townRoute.dryCrossing(x,z,t))return 0;
  return depth
 }
 function canSwim(){return !!dungeon.town?.flippers&&!isShrineRoom()}
 function unsafe(x,z,layer){
  return !canSwim()&&surface(x,z,layer)===2
 }
 function blocked(x,z,layer,enterDeep=false){
  const depth=surface(x,z,layer);
  return depth===3||depth===2&&!enterDeep&&!canSwim()
 }
 function water(x,z,layer=townBridge.current()){
  if(!canSwim())return false;
  const depth=surface(x,z,layer);
  return depth===2||depth===1&&tiny
 }
 // Older checkpoints could place Link in the middle of a river. Wait
 // until the room's pads and bridge layers have been reconstructed.
 function restorePosition(){
  const p=hero.position;
  if(!blocked(p.x,p.z)||inLily())return;
  const layer=townBridge.current(),road=onCrenelRoad();
  let best=Infinity,bank;
  // Use the same four-pixel samples as tap navigation. Avoid isolated
  // pixels and return triggers. A valid save never enters this search.
  for(let z=.375;z<H-.25;z+=.25)for(let x=.375;x<W-.25;x+=.25){
   const d=(x-p.x)**2+(z-p.z)**2;
   if(d>=best||surface(x,z,layer)>1||!valid(x,z,layer))continue;
   if(room==='wilds'&&landTypes[(z|0)*W+(x|0)]===62)continue;
   if(townBridge.present()&&townBridge.next(x,z,layer)!==layer)continue;
   if(road?roadTransfer(x*16,z*16):stage>=28&&terrain.exits&&journeyExit(x*16,z*16))continue;
   if(![[-.25,0],[.25,0],[0,-.25],[0,.25]].some(([u,v])=>playerStep(x+u,z+v,layer,x,z)))continue;
   best=d;bank=[x*16,z*16]
  }
  if(!bank)return;
  placeAt(hero,...bank);dest=null;
  if(road)roadStart=bank;
  if(!small)focus.copy(p)
 }
 function planeY(p=hero.position){
  if(isShrineRoom())return shrineGroundHeight(p.x,p.z)-.17;
  if(sky.here())return sky.ground(p.x,p.z);
  if(temple.here())return temple.ground(p.x,p.z);
  if(townRoute.here())return -.13;
  const i=Math.floor(p.z)*W+Math.floor(p.x),t=landTypes[i];
  if(room==='village'||room==='side')return t===56?-.045:-.29;
  if(room==='court'||room==='castleGarden')return groundBase(p.x,p.z)-.12;
  if(t===56||t===58)return shallowWaterY(room,landTypes,i);
  if(t===0x4091)return groundHeight(p.x,p.z);
  return -.23
 }
 function restoreTint(){
  for(const [object,material,cast] of dye){object.material=material;object.castShadow=cast}
  dye=[]
 }
 function reset(){
  if(falling){original.position.z=0;tuckBonnet(original,0)}
  bank=null;falling=false;
  if(!swimming&&!spray)return;
  swimming=false;diveFrames=speed=subframe=clock=nextRing=0;
  restoreTint();original.position.y=0;
  $('roll').hidden=$('talk').hidden=false;
  if(spray){for(const o of rings)o.material.dispose();spray.removeFromParent();spray=null;rings=[]}
  if(/^(?:swim|u_swim|enter_water|leave_water|dive|fall_water)/.test(hero.animation.name))release(hero)
 }
 function ripple(large=false,p=hero.position){
  if(!spray){
   spray=group(active);spray.name='Flipper ripples';
   ringGeometry??=new T.RingGeometry(.93,1,44);
   for(let i=0;i<5;i++){
    const o=new T.Mesh(ringGeometry,new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xe1ffff}));
    o.rotation.x=-pi/2;o.visible=false;spray.add(o);rings.push(o)
   }
  }
  const o=rings.shift();
  rings.push(o);o.position.set(p.x,planeY()+.035,p.z);
  o.born=clock;o.size=(large?1.3:1)*Math.max(.4,hero.scale.x);
  o.visible=true;o.material.opacity=.72;o.scale.setScalar(.23*o.size)
 }
 function sync(quiet=false){
  const p=hero.position;
  const wet=water(p.x,p.z);
  if(wet===swimming)return;
  if(!wet){
   reset();
   if(!quiet){
    sound('swimExit');cue(hero,'leave_water',null,0,.03)
   }
   hud();return
  }
  stopRoll();stopMovingTool();cancelGust();roadItems.cancel();
  if(heldStone)launchRock(true);
  holding=false;blocking=slash=0;hero.animation.guarding=false;
  swimming=true;speed=swimSpeed();
  if(quiet)selectMotion(hero.animation,'swim_wait',0);
  else{cue(hero,'enter_water',null,.3,.04);sound('swimEnter')}
  ripple(true);nextRing=8;hud()
 }
 function toggleDive(){
  if(!swimming||sequence)return;
  if(diveFrames){diveFrames=0;release(hero);sound('swimExit')}
  else{diveFrames=120;cue(hero,'dive',null,0,.025);sound('swimDive')}
  ripple(true)
 }
 function stroke(){
  if(!swimming||diveFrames||sequence)return;
  speed=swimSpeed()+0xc0;
  cue(hero,'swim_fast',null,0,.035);
  sound('swimStroke');ripple(true)
 }
 function key(k){
  if(!swimming||sequence)return false;
  if(k===' '||k==='b'){toggleDive();return true}
  return ['n','v','c','f','x','g','q'].includes(k)
 }
 function advance(dt,moving){
  sync();
  if(!swimming){
   // Record the approach side before a walk, roll or dash. Prefer the
   // last dry step, even if a different shore is closer across a pond.
   const {x,z}=hero.position;
   if(!canSwim()&&!inLily()){
    const depth=surface(x,z);
    const mud=room==='wilds'&&landTypes[(z|0)*W+(x|0)]===62;
    if(!mud&&(!depth||depth===1&&!bank)&&valid(x,z))
     bank={x,z,layer:townBridge.current(),shrineLayer}
   }
   return
  }
  subframe+=dt*60;
  const v=speed;
  while(subframe>=1-1e-8){
   subframe--;clock++;
   if(diveFrames&&!--diveFrames){release(hero);sound('swimExit');ripple(true)}
   speed=Math.max(swimSpeed(),speed-4)
  }
  if(clock>=nextRing){
   if(!diveFrames)ripple();
   nextRing=clock+(moving?8:16)
  }
  animateRings();
  return v*60/(256*16)
 }
 function animateRings(){
  for(const o of rings)if(o.visible){
   const t=Math.min(1,(clock-o.born)/31);
   o.scale.setScalar((.24+t*.78)*o.size);o.material.opacity=.68*(1-t);o.visible=t<1
  }
 }
 function tryFall(){
  const {x,z}=hero.position;
  if(!unsafe(x,z)||inLily())return false;
  begin(fall());
  return true
 }
 function* fall(){
  const landing=bank;
  falling=true;stopRoll();cancelGust();gameControls.pause();
  wildRoute.speed(0,false);
  holding=false;blocking=slash=0;hero.animation.guarding=false;
  // The native clip falls onto Link's back. Carry the model off the lip
  // without moving the collision point or crossing a narrow pool.
  const p=hero.position,dx=sin(hero.rotation.y),dz=cos(hero.rotation.y),scale=hero.scale.x;
  let reach=0;
  for(let d=1/16;d<=1.5*scale;d+=1/16){
   const x=p.x+dx*d,z=p.z+dz*d;
   if(!unsafe(x,z)||!heroStep(x,z))break;
   reach=d
  }
  const center=p.clone(),y=planeY(),lift=Math.max(0,p.y-y)/scale;
  hero.visible=true;hero.position.y=y;original.position.y=lift;
  cue(hero,'fall_water',null,1,.04);sound('swimEnter');ripple(true);
  let splash=0;
  yield {duration:1,step(t){
   clock=t*60;
   const u=Math.min(1,clock/14),distance=reach*u*(2-u);
   original.position.z=distance/scale;
   original.position.y=(1-u)*(lift+.8*u);
   if(clock>=10+splash*12&&splash<3){
    center.set(p.x+dx*distance,y,p.z+dz*distance);
    ripple(splash===0,center);splash++
   }
   animateRings()
  }};
  reset();gameControls.pause();
  if(landing&&valid(landing.x,landing.z,landing.layer)){
   shrineLayer=landing.shrineLayer;
   placeAt(hero,landing.x*16,landing.z*16);
   if(townBridge.present())townBridge.sync(landing.layer);
   hero.position.y=footing(landing.x,landing.z)+.04
  }else restorePosition();
  cue(hero,'land',null,0,0);sound('linkHurt');payFallDamage();
  if(!hp){
   if(isShrineRoom())return yield* shrineSequence('death');
   enemyLife.revive();hp=maxHearts();hurt=1;hud();
   if(onCrenelRoad()&&roadStart){
    yield* fadeTo(room,...roadStart,populateJourney);
    restorePosition();journeyGoal()
   }
  }
 }
 function motion(moving){
  return diveFrames?(moving?'u_swim':'u_swim_wait'):(moving?'swim':'swim_wait')
 }
 function pose(){
  if(falling&&cap){
   // Fold the bonnet against the moving head as Link lands on his
   // back. Keep the crest above the splash until the rig sinks.
   const tuck=T.MathUtils.smoothstep(clock,0,9);
   tuckBonnet(original,tuck);
   if(clock<32&&original.ezlo.gaze){
    const afloat=tuck*(1-T.MathUtils.smoothstep(clock,17,32));
    original.position.y+=Math.min(.36,bonnetClearance(original))*afloat
   }
  }
  if(!swimming)return;
  // Preserve gameplay height and attached equipment sockets. Use the
  // actual LA underwater rig under a blue surface tint, keeping Link
  // visible through the otherwise opaque water without exposing him
  // through bridges or walls.
  const scale=hero.scale.x,depth=Math.min(1,(120-diveFrames)/10);
  const submerged=diveFrames?depth:0;
  original.position.y=(planeY()-hero.position.y)/scale-.14+submerged*1.04;
  if(submerged){
   // The dive moves the root after the equipment sockets were sampled.
   // Update the skinned copy together with Ezlo even on a single draw.
   hero.updateMatrixWorld(true);hero.animation.skeleton.update()
  }
  if(submerged&&dye.length===0){
   original.traverseVisible(o=>{
    if(!o.isMesh||!o.material?.color)return;
    const source=o.material;
    let tint=tints.get(source);
    if(!tint){
     tint=source.clone();tint.color.multiplyScalar(.54);
     if(tint.emissive)tint.emissive.setHex(0x096281);
     tints.set(source,tint)
    }
    dye.push([o,source,o.castShadow]);o.material=tint;o.castShadow=false
   })
  }else if(!submerged&&dye.length)restoreTint()
 }
 // Keep the floating hint and the face buttons on the same commands.
 // A submerged stroke is ignored by stroke(), even on the first frame.
 const above=[{key:'e',label:'Stroke'},{key:' ',label:'Dive'}];
 const below=[{key:' ',label:'Surface'}];
 function actions(){
  return !swimming||sequence?[]:diveFrames?below:above
 }
 function prompts(){
  for(const id of ['roll','gust','dash','guard','bomb','cane','bow','dig','pull','fuseTown'])$(id).hidden=true;
  $('talk').hidden=!!diveFrames;
  for(const {key,label} of actions()){
   const button=$(key==='e'?'talk':'swing');
   if(button.dataset.label!==label){button.dataset.label=label;button.innerHTML=gameControls.tag(key)+' '+label}
   button.hidden=false
  }
 }
 return {reset,sync,surface,water,blocked,moatEdge,unsafe,tryFall,restorePosition,restoreTint,planeY,toggleDive,stroke,key,advance,motion,pose,prompts,actions,
  savePosition:()=>falling?bank:null,get falling(){return falling},
  get swimming(){return swimming},get diving(){return diveFrames>0}}
})();
