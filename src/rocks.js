'use strict';
// A loose rock keeps its original LA mesh throughout pickup, carry and flight.
// Large stones forming an arch or a wall are part of the scenery.
const roomRocks=new Map(),thrownRocks=[];
let heldStone=null;
function registerRock(i,model){
 model.userData.rockCell=i;
 model.userData.name='Lift rock';
 roomRocks.set(i,model)
}
function resetRocks(){
 roomRocks.clear();heldStone=null;thrownRocks.length=0;jarVacuum.reset()
}
// Dungeon and mountain pots share the same USA pull resistance, motion
// and landing. Each room supplies its own fixtures and visibility test.
const jarVacuum=(()=>{
 let held=null;
 function release(launch){
  if(!held)return;
  const o=held,s=o.pull,p=o.position;
  held=null;delete o.pull;o.rotation.z=0;
  if(!o.visible||s.resistance>0)return;
  if(!launch||!s.attached){breakJar(o,p.x,p.y,p.z);return}
  o.jarShadow.visible=true;active.add(o.jarShadow);
  tossObject(o,o.jarShadow,hero.rotation.y,7.7,3.3);
  sound('jarFly')
 }
 function draw(dt,props,inDraw){
  if(!held){
   if(tiny||!gust.active||gust.captive)return;
   for(const jar of props){
    if(jar.kind!=='pot'||!jar.solid||!jar.visible||!inDraw(jar.position,jar))continue;
    if(!held||distance(jar.position)<distance(held.position))held=jar
   }
   if(!held)return;
   held.pull={resistance:48,speed:0}
  }
  const o=held,s=o.pull,p=o.position,h=hero.position,a=hero.rotation.y;
  if(!gust.active||!o.visible||!s.attached&&!inDraw(p,o)){release(!gust.active);return}
  const ticks=dt*60,power=gust.charge>=4?3:gust.charge>=2?2:1;
  if(s.resistance>0){
   s.resistance-=power*ticks;
   o.rotation.z=.08*sin(s.resistance*pi/2);
   if(s.resistance>0)return;
   o.solid=false;o.rotation.z=0;o.jarShadow.visible=false;
   dungeon.objects[o.slot]=null
  }
  // Native pot.c starts the pull only after the 48 resistance points.
  // physics.c accelerates in units of 1/256 pixel up to five pixels/tick.
  const x=h.x+sin(a)*.95,z=h.z+cos(a)*.95;
  s.speed=Math.min(5,s.speed+.25*power*ticks);
  const d=hypot(x-p.x,z-p.z),k=s.attached||d<.25?1:Math.min(1,s.speed*ticks/(16*d));
  p.x+=(x-p.x)*k;p.z+=(z-p.z)*k;p.y+=(h.y+.49-p.y)*k;
  if(k===1)s.attached=true
 }
 return {draw,release,reset(){held=null},get active(){return !!held},get attached(){return !!held?.pull?.attached}}
})();
function reachableRock(o){
 if(tiny||heldStone||stage===14||distance(o.position)>1.48)return false;
 const a=hero.position,b=o.position;
 if(!onHeroLevel(groundHeight(b.x,b.z,1)))return false;
 // Stop at the near edge of the target cell. Do not reach through a fence.
 for(const t of [.25,.5,.75]){
  const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  if(Math.floor(x)+W*Math.floor(z)!==o.userData.rockCell&&!valid(x,z))return false
 }
 return true
}
function closestRock(){
 let best=null,priority=Infinity;
 for(const o of roomRocks.values()){
  if(!reachableRock(o))continue;
  const dx=o.position.x-hero.position.x,dz=o.position.z-hero.position.z;
  const score=hypot(dx,dz)-.28*(dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y));
  if(score<priority){priority=score;best=o}
 }
 return best
}
function liftRock(o){
 const i=o.userData.rockCell;
 if(rockBusy()||slash>0||hurt>0||roomRocks.get(i)!==o||!reachableRock(o))return;
 roomRocks.delete(i);
 o.userData.unpackRock?.();
 if(o.userData.beetle)o.userData.beetle();
 else if(o.userData.skull){o.userData.skull.carry=true;o.userData.skull.shade.visible=false}
 else groundCodes[i]=0;
 liftObject(o,shadow(active,o.position.x,o.position.z,.61))
}
// Both loose rocks and jars stay on Link's animated hand until release.
function liftObject(o,shade){
 face(hero,o);dest=null;holding=false;blocking=0;
 heldStone={o,shade,start:o.position.clone(),phase:'lift',socket:original.getObjectByName('itemA_L')};
 hero.animation.guarding=false;
 cue(hero,'carry','idle_carry',0,.035);
 sound('lift');equip()
}
function throwRock(){
 if(heldStone?.phase!=='hold')return;
 heldStone.phase='release';dest=null;
 cue(hero,'throw',null,0,.022)
}
function rockBusy(){
 return (heldStone&&heldStone.phase!=='hold')||(hero.animation.name==='throw'&&hero.animation.cue)
}
function launchRock(drop=false){
 const r=heldStone;
 if(!r)return;
 heldStone=null;
 // A curled Rollobite uses the same hand socket as a jar, but can roll
 // into a pit and become a floor tile instead of shattering on landing.
 if(r.o.throwRoller)return r.o.throwRoller(r,drop);
 tossObject(r.o,r.shade,hero.rotation.y,drop?0:7.7,drop?0:3.3);
 if(!drop)sound(r.o.kind==='pot'?'jarFly':'throwStone');
 if(stage===22&&room==='east'&&cartridge.breakables.some(b=>b.y*W+b.x===r.o.userData.rockCell)){
  goal.label='Cross the bridge to Minish Woods';hud()
 }
}
function flipJar(o){
 // Detach the shadow and remove the jar from interaction immediately.
 // The regular landing code handles its shards, sound and contents once.
 o.solid=false;active.add(o.jarShadow);
 tossObject(o,o.jarShadow,hero.rotation.y,0,6.8,true);sound('jarFly')
}
function tossObject(o,shade,angle,speed,vy,flip=false){
 const jar=o.kind==='pot'?o:null,p=o.position;
 const half=jar?cache.ObjDungeonPot.size.y*jar.getObjectByName('ObjDungeonPot').scale.y*.5:cache[o.userData.skull?'ObjSkullStone':'ObjRock'].size.y*o.scale.y*.5;
 // Spin around the object's centre, keeping its base as the floor contact.
 const pivot=group(active,p.x,p.y+half,p.z);
 pivot.rotation.y=angle;
 o.position.set(0,-half,0);o.rotation.y-=angle;pivot.add(o);
 thrownRocks.push({pivot,half,jar,skull:o.userData.skull,shade,dx:sin(angle),dz:cos(angle),speed,vy,flip,age:0})
}
function rockShadow(shade,p,floor){
 shade.position.set(p.x,floor+.034,p.z);
 const size=1.28/(1+.24*Math.max(0,p.y-floor));
 shade.scale.set(size,.76*size,1)
}
function updateCarry(){
 const r=heldStone;
 if(!r)return;
 const a=hero.animation,p=r.o.position;
 // The native carry track holds itemA_L on the ground through frame 18.
 // Blend the exact map position into that socket as the hands close.
 if(r.phase==='lift'&&a.name==='idle_carry'){
  r.phase='hold';sound('carry')
 }
 const f=a.frame;
 if(r.phase!=='lift'||f>=15){
  r.socket.getWorldPosition(p);
  const t=r.phase==='lift'?Math.min(1,(f-15)/7):1;
  if(cap){
   p.x+=sin(hero.rotation.y)*.34*t;p.z+=cos(hero.rotation.y)*.34*t
  }
  p.lerp(r.start,1-t)
 }
 rockShadow(r.shade,p,groundHeight(p.x,p.z));
 if(r.phase==='release'&&f>=3)launchRock()
}
function flyStone(r,dt){
 const p=r.pivot.position;
 // Substeps keep the trajectory and wall tests stable on slow frames.
 while(dt>0){
  const step=Math.min(dt,1/90);dt-=step;r.age+=step;
  let x=p.x+r.dx*r.speed*step,z=p.z+r.dz*r.speed*step;
  let floor=groundHeight(x,z);
  const i=Math.floor(z)*W+Math.floor(x);
  const bottom=p.y-r.half;
  const outside=x<.12||z<.12||x>W-.12||z>H-.12;
  const low=roomRocks.has(i)||cutInstances.has(i)||r.jar&&fixtures.some(o=>o.kind==='pot'&&o.solid&&abs(x-o.position.x)<.5&&abs(z-o.position.z)<.5);
  const water=landTypes[i]===56||landTypes[i]===57||landTypes[i]===58;
  // The cc0 mushroom gap blocks steps. Airborne jars can cross it.
  const gap=r.jar&&room==='cc0'&&groundCodes[i]===33;
  if(outside||(!gap&&!water&&!valid(x,z)&&(!low||bottom<floor+(r.jar?.85:.65)))){
   if(!r.jar)return true;
   // Stop at a wall, but keep falling until the jar hits the floor.
   r.speed=0;x=p.x;z=p.z;floor=groundHeight(x,z)
  }
  p.x=x;p.z=z;
  p.y+=r.vy*step-11*step*step;r.vy-=22*step;
  if(r.flip)r.pivot.rotation.x=pi*T.MathUtils.smoothstep(r.age,.085,.425);
  else r.pivot.rotation.x+=step*9;
  rockShadow(r.shade,p,floor);
  if(stage===25)for(const m of mobs){
   const b=m.position;
   if(hypot(p.x-b.x,p.z-b.z)<.83&&p.y-r.half<b.y+1.12&&p.y+r.half>b.y){
    defeatEnemy(m);return true
   }
  }
  if(p.y<=floor+r.half||r.age>2){
   p.y=floor+r.half;return true
  }
 }
 return false
}
function updateThrown(dt){
 for(let i=thrownRocks.length-1;i>=0;i--){
  const r=thrownRocks[i];
  if(!flyStone(r,dt))continue;
  const p=r.pivot.position;
  if(flames.here())flames.douse(p.x,p.z);
  if(r.jar)breakJar(r.jar,p.x,p.y-r.half,p.z);
  else if(r.skull)fortEnemies.crack(r.skull,p);
  else burst('stone',p.x,p.y-r.half,p.z);
  r.pivot.removeFromParent();r.shade.removeFromParent();thrownRocks.splice(i,1)
 }
}
