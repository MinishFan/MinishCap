'use strict';
// PlayerRollUpdate in tmc/src/player.c starts at 2 px/frame and reaches 3.
// The LA jump is a complete forward somersault. Its hip translation is
// airborne, so bring the animated mesh down to its current contact point.
// Values are the measured lows of Link's skin at successive FSKA frames,
// in world units at his 1.67 height. The gameplay root stays on the terrain.
const rollContacts=[
 -.02,.08,.20,.36,.52,.62,.71,.63,.35,.17,.06,0,-.01,-.02,.01,.06,.12,.18,.24,
 .30,.36,.43,.50,.53,.54,.50,.47,.45,.43,.39,.33,.28,.23,.19,.14,.10,.06
];
const rollFrames=26;
let rolling=null;
// Ezlo's crest moves independently of Link. Find the low point of its
// current pose in the gameplay root's local space, including Minish scale.
const rollSpace=new T.Matrix4(),rollPart=new T.Matrix4(),rollVertex=new V();
function bonnetClearance(link){
 const bonnet=link.ezlo;
 bonnet.updateWorldMatrix(true,true);
 rollSpace.copy(link.parent.matrixWorld).invert();
 let low=0;
 // These rigid parts have no morph targets. The beak's three material
 // groups share all positions, so one group covers the entire upper bill.
 for(const name of ['Exelo__•__Huppe_en_spirale','Exelo__•__Tête','Exelo__•__Bec_supérieur_1']){
  const mesh=bonnet.getObjectByName(name);
  const m=rollPart.multiplyMatrices(rollSpace,mesh.matrixWorld).elements;
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++)low=Math.min(low,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13])
 }
 // When the neck curls tightly it can extend lower than the crest.
 // Use its live morph weights instead of the undeformed vertex positions.
 const neck=bonnet.getObjectByName(bonnetBody);
 rollPart.multiplyMatrices(rollSpace,neck.matrixWorld);
 for(let i=0;i<neck.geometry.attributes.position.count;i++){
  neck.getVertexPosition(i,rollVertex);
  low=Math.min(low,rollVertex.applyMatrix4(rollPart).y)
 }
 return -low
}
function tuckBonnet(link,tuck){
 const mount=link.ezloMount,gaze=link.ezlo.gaze;
 mount.scale.y=mount.scale.x*(1-.5*tuck);
 mount.rotation.x=-.084-.24*tuck;
 if(gaze&&link.ezlo.parent===mount){
  // Counter the compressed neck in the GLB's Z-up head space.
  gaze.scale.z=1/(1-.45*tuck);
  gaze.quaternion.setFromAxisAngle(beakAxis,.4*tuck)
 }
}
function rollPose(link,frame,worn){
 const top=rollContacts.length-1,f=Math.min(top,Math.max(0,frame));
 const i=Math.min(Math.floor(f),top-1),t=f-i;
 const contact=rollContacts[i]*(1-t)+rollContacts[i+1]*t;
 // Match the first frame's blend from standing on high refresh displays.
 link.position.y=-contact*Math.min(1,f*rollFrames/top);
 if(!worn)return;
 // Let the bonnet fold back over the shoulders, with the cuff still
 // anchored to the animated head. Leave clearance for the crest.
 const tuck=T.MathUtils.smoothstep(f,1,8)*(1-T.MathUtils.smoothstep(f,19,29));
 tuckBonnet(link,tuck);
 if(f>8&&f<23&&link.ezlo.gaze)link.position.y+=bonnetClearance(link)
}
function stopRoll(){
 if(!rolling)return;
 rolling=null;
 original.position.y=0;tuckBonnet(original,0);
 if(hero.animation.name==='jump')release(hero)
}
function canRoll(){
 if(movingTool)return false;
 return !wildRoute.sinking&&!windCap.active&&!roadItems.holding&&!roadItems.spinning&&!gust.active&&!inLily()&&!rolling&&!sequence&&$('shade').hidden&&hero.visible&&!heldStone&&!rockBusy()&&
  !hurt&&!slash&&!blocking&&!keys.g&&!holding&&stage!==14&&!ride&&
  !(tiny&&room==='woods'&&ridingPad(hero.position.x,hero.position.z))
}
function startRoll(){
 if(!canRoll())return;
 const dx=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0);
 const dz=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0);
 if(dx||dz)hero.rotation.y=Math.atan2(dx,dz);
 const x=sin(hero.rotation.y),z=cos(hero.rotation.y);
 dest=null;rolling={x,z,frame:0,blocked:false,dust:0};
 hero.animation.guarding=false;
 cue(hero,'jump',null,rollFrames/60,1/60);
 sound('roll')
}
function rollDust(p,r,splash=false){
 // FX_DASH is emitted roughly every five frames on ordinary ground.
 const models=impactModels??=buildImpactModels();
 if(splash&&!models.splash){
  models.splash=models.puffs[0].clone();models.splash.color.setHex(0x87edb4)
 }
 const puff=new T.Sprite(splash?models.splash:models.puffs[0]);
 const x=p.x-r.x*.32,z=p.z-r.z*.32;
 const y=groundHeight(x,z)+.08;
 puff.position.set(x,y,z);puff.scale.setScalar(0);active.add(puff);
 effectBursts.push({kind:'roll',root:puff,age:0,duration:.25,parts:[{
  step(t){
   const u=t/.25;
   puff.position.y=y+(splash?.43:.19)*u;
   puff.scale.setScalar(.29*sin(pi*Math.sqrt(u)))
  }
 }]})
}
// Rolls and formed copies share the same living enemy footprints. Keep
// these checks independent of the dash damage handlers that change fights.
const nonphysicalRollStates=new Set(['dead','dying','caught','thrown','ceiling','buried','hidden','item','latched','burn']);
function rollHitsEnemy(x,z){return touchesEnemy(x,z,hero.position)}
function touchesEnemy(x,z,from){
 function touches(p,radius=.75){
  const u=x-p.x,v=z-p.z;
  if(abs(u)>=radius||abs(v)>=radius)return false;
  // A moving enemy can already overlap Link at takeoff. Let him roll
  // away, but never farther into or through the enemy.
  if(u*u+v*v>=radius*radius)return false;
  if(from&&(p.x-from.x)*(x-from.x)+(p.z-from.z)*(z-from.z)<=0)return false;
  const floor=groundHeight(x,z);
  return abs(groundHeight(p.x,p.z,1)-floor)<.55&&p.y>=floor-.55&&p.y<=floor+1.12
 }
 function body(o,radius){return o.visible&&o.parent===active&&touches(o.position,radius)}
 function foe(e){
  if(!(e.hp>0)||e.carry||e.id===31||nonphysicalRollStates.has(e.state??e.mode??e.phase))return false;
  // The Acro-Bandits split into individual actors. The dormant leader
  // remains in the room list after its last follower has gone.
  if(e.band)return e.band.some(m=>!m.dead&&m.air<=.76&&body(m.actor,.68));
  const o=e.actor||e.o;
  if(!o.visible||o.parent!==active)return false;
  if(e.head&&(e.id===19||e.kind==='Chuchu')){
   return touches(e.head.position,1.17)||touches(o.position,1.21-.48*(e.suck||0))
  }
  if(e.parts&&e.trail)return e.parts.some((a,i)=>body(a,i ? .57 : .68));
  if(Array.isArray(e.tail)&&e.tail.some(a=>body(a,.57)))return true;
  const heavy=e.id===5||e.id===76||e.id===77;
  return touches(o.position,heavy ? .91 : .75)
 }
 if(stage===25)return mobs.some(o=>body(o,.89));
 if(firstRoadFight())return roadEnemies.enemies.some(foe);
 if(isShrineRoom())return shrineFight.enemies.some(foe);
 if(flames.here())return flameEnemies.enemies.some(foe);
 if(!onCrenelRoad())return false;
 if(mazaal.here())return mazaal.rollBlocked(touches);
 if(roadEnemies.enemies.some(foe))return true;
 if(sky.here()){
  if(skyActors.foes.some(foe))return true;
  if(skyCrypt.here())return skyCrypt.actors.some(foe);
  if(palace.here())return palaceEnemies.actors.some(foe)||gyorg.rollBlocked(touches);
  if(darkCastle.here())return darkEnemies.actors.some(foe)||vaatiBoss.rollBlocked(touches);
  return false
 }
 if(windCombat.targets.some(foe))return true;
 if(temple.here())return templeEnemies.actors.some(foe);
 if(fortRoute.here())return fortEnemies.actors.some(foe);
 return !tiny&&bombCaves.bats.some(b=>b.alive&&body(b.a,.7))
}
function advanceRoll(dt){
 const r=rolling,p=hero.position;
 // Integrate in cartridge frames, also on low-refresh devices. Check
 // every pixel against the same ROM mask as walking, including diagonals.
 let remaining=Math.min(rollFrames-r.frame,dt*60);
 while(remaining>1e-8){
  const frame=Math.floor(r.frame),step=Math.min(remaining,frame+1-r.frame);
  const pixels=frame<8?2+frame/8:frame<22?3:frame<25?2:0;
  const distance=step*pixels*(tiny?.5:1)/16;
  const checks=Math.ceil(distance*16);
  for(let i=0;i<checks&&!r.blocked;i++){
   const x=p.x+r.x*distance/checks,z=p.z+r.z*distance/checks;
   if(!heroStep(x,z)||rollHitsEnemy(x,z)){r.blocked=true;break}
   p.x=x;p.z=z;
   if(townBridge.present())townBridge.sync();
   if(flippers.unsafe(x,z))r.blocked=true
  }
  if(!tiny&&!r.blocked&&frame>=r.dust&&pixels){
   rollDust(p,r);r.dust=frame+5
  }
  remaining-=step;r.frame+=step
 }
}
