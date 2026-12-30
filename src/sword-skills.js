'use strict';
// Runtime only. Completion and the current lesson are saved by dojoRooms.
const swordSkills=(()=>{
 const has=i=>dojoRooms.learned(i);
 let beam=null,slide=null,dashBlade=null,mirrorLock=0;
 const reflections=[];
 function clearBeam(){
  beam?.o.removeFromParent();beam=null
 }
 function reset(){
  clearBeam();slide=null;
  for(const b of reflections)b.o.removeFromParent();
  reflections.length=mirrorLock=0;
  dashBlade?.removeFromParent();dashBlade=null
 }
 function roll(){
  if(!rolling||!blade||tiny||hurt||sequence||darkEnemies.cursed()||!has(4))return;
  // ANIM_ROLLATTACK_SLIDE in itemSword.c lasts 0x14 ticks.
  slide={x:rolling.x,z:rolling.z,left:20};
  stopRoll();dest=null;
  slash=20/60;cue(hero,'slash_hold_ed',null,slash,.02);sound(4);
  dojoRooms.performed(4)
 }
 function advanceSlide(dt){
  if(hurt||sequence||!slash){slide=null;return}
  const s=slide,p=hero.position,n=Math.min(dt*60,s.left);
  const d=n/16,steps=Math.ceil(n);
  for(let i=0;i<steps&&!s.blocked;i++){
   const x=p.x+s.x*d/steps,z=p.z+s.z*d/steps;
   if(!playerStep(x,z)||rollHitsEnemy(x,z)){s.blocked=true;break}
   p.x=x;p.z=z
  }
  s.left-=n;
  if(!s.hit&&s.left<=13){
   s.hit=true;cutNearby();roadStrike(p.x,p.z,1.94)
  }
  if(s.left<=0)slide=null
 }
 function dash(){
  if(!blade||tiny||!has(2))return;
  if(!dashBlade){
   dojoRooms.performed(2);
   dashBlade=asset('ItemSwordLv2',hero,.19,.61,1.44,.72);
   dashBlade.rotation.x=pi/2
  }
  cutNearby()
 }
 // Use each encounter's existing armored-enemy contact checks. Projectiles
 // cannot set eye switches or defeat a protected boss by acting as arrows.
 function impact(b){
  let touched=false;
  const contact=(actor,shade,hit)=>{
   if(touched||!actor.visible)return;
   const p=actor.position;
   if(abs(p.y-b.y)>1.12||hypot(b.x-p.x,b.z-p.z)>.72)return;
   touched=true;hit()
  };
  if(isShrineRoom())shrineFight.dash(contact);
  else if(flames.here())flameEnemies.dash(contact);
  else if(!mazaal.here()){
   roadEnemies.dash(contact);
   if(sky.here())sky.dash(contact);
   else if(temple.here())templeEnemies.dash(contact);
   else{
    if(windRoute.here()||fortRoute.here()||windCombat.lakeCave())windCombat.dash(contact);
    if(fortRoute.here())fortEnemies.dash(contact);
    else bombCaves.dash(contact)
   }
  }
  return touched
 }
 function beamArt(parent,low){
  const o=group(parent),color=low?0xff7354:0x9deaff;
  const sword=shrineModel('ItemSwordLv2',o,0,0,.26,.92,.19,0,0,color,low?0xc52c18:0x147fdb);
  sword.rotation.x=pi/2;
  const light=roadItems.spark(o);light.scale.setScalar(.43);light.position.z=.42;
  return o
 }
 function fire(){
  if(beam||tiny||!blade||!onCrenelRoad()||palaceMotion.airborne()||flippers.swimming)return;
  // The lesson enables the demonstrated beam even if Link collects the
  // nearby Piece of Heart. Outside that room the usual health rules apply.
  const practice=dojoRooms.practice();
  const skill=practice===5||practice===6?practice:
   hp===maxHearts()&&has(5)?5:hp>0&&hp<=1&&has(6)?6:0;
  if(!skill)return;
  const k=(Math.round(hero.rotation.y/(pi/2))+4)%4,a=k*pi/2;
  const [x,y]=[[2,0],[1,-4],[-3,-8],[-1,-4]][k],p=hero.position;
  const o=beamArt(active,skill===6);o.rotation.y=a;
  const h=groundHeight(p.x,p.z);
  beam={o,x:p.x+x/16,z:p.z+y/16,y:h,dx:sin(a),dz:cos(a),left:60,skill};
  o.position.set(beam.x,h+.74,beam.z);dojoRooms.performed(skill);
  return beam
 }
 // The Mirror Shield spawns a separate shot on projectile contact. Its
 // six flash durations lock out another return for 1+2+4+2+3+2 frames.
 function reflect(dx,dz){
  if(mirrorLock||tiny)return;
  const len=hypot(dx,dz);
  if(!len)return;
  mirrorLock=14;
  const p=hero.position,o=roadItems.spark(active);
  o.scale.setScalar(1.34);o.rotation.y=Math.atan2(dx,dz);
  const b={o,x:p.x,z:p.z,y:groundHeight(p.x,p.z),dx:dx/len,dz:dz/len,left:60};
  o.position.set(b.x,b.y+.74,b.z);reflections.push(b)
 }
 function advanceBeam(b,dt,speed){
  if(sequence||b.o.parent!==active)return false;
  // PlayerItemSwordBeam moves 0x380 / 256 pixels per tick for 60 frames.
  // PlayerItemFireRodProjectile from a shield moves 0x400 / 256.
  // Test at one-pixel intervals so thin edges do not disappear at ×5.
  const n=Math.min(dt*60,b.left),d=n*speed/16,steps=Math.ceil(d*16);b.left-=n;
  for(let i=0;i<steps;i++){
   b.x+=b.dx*d/steps;b.z+=b.dz*d/steps;
   const x=b.x,z=b.z,h=groundHeight(x,z);
   // Match the Cucco's 12-pixel contact radius before valid() stops the beam.
   if(x<0||x>=W||z<0||z>=H||abs(h-b.y)>.56||
      room==='returnTown'&&!b.hitCucco&&townCucco.strike(x,z,12/16,true,b.y)||
      !valid(x,z)&&!flippers.water(x,z)||impact(b)){
    burst('chip',x,b.y+.68,z,.26);return false
   }
   b.o.position.set(x,h+.74,z)
  }
  return b.left>0
 }
 function landing(){
  dojoRooms.performed(3);
  const p=hero.position;
  cutNearby();roadStrike(p.x,p.z,1.84,true);
  burst('chip',p.x,p.y,p.z,.67);sound(4)
 }
 function update(dt){
  if(slide)advanceSlide(dt);
  if(beam&&!advanceBeam(beam,dt,3.5))clearBeam();
  mirrorLock=Math.max(0,mirrorLock-60*dt);
  for(let i=reflections.length-1;i>=0;i--){
   const b=reflections[i];b.o.rotation.z+=dt*13;
   if(!advanceBeam(b,dt,4)){b.o.removeFromParent();reflections.splice(i,1)}
  }
  if(dashBlade&&(!wildRoute.dashing||sequence)){
   dashBlade.removeFromParent();dashBlade=null
  }
 }
 return {reset,roll,dash,landing,fire,beamArt,reflect,update,get projectile(){return beam}}
})();
