'use strict';
const dropletsTraps=(()=>{
 const jars=[],blades=[],fairies=[];
 let owner,pickup,ice;
 // The two west rental jars sit directly in the moving shelf's path.
 const hasJars=(id=room)=>id==='h34_1'||id==='h98_0'||id==='h98_2'||id==='h98_19';
 const flags=()=>dungeon.town.caveItems??={};
 function populate(){
  owner=active;jars.length=blades.length=fairies.length=0;pickup=ice=null;
  if(room==='h98_18')return frozenChest();
  if(dungeon.town?.thawedChest)delete dungeon.town.thawedChest;
  if(!hasJars()&&room!=='h98_16')return;
  for(const record of townRoomsData.entities[room]){
   const x=record.x/16,z=record.y/16,y=groundHeight(x,z);
   if(record.kind==='enemy'&&record.subtype===31){
    const actor=asset('ObjBladeTrap',active,x,z,.64,y+.04);
    actor.userData.rom=record.addr;
    const shade=shadow(active,x,z,.53);shade.position.y=y+.026;
    blades.push({actor,shade,record,x,z,phase:'idle'});
    continue
   }
   if(record.kind!=='object')continue;
   if(record.subtype===5){
    const o=fixture('pot',x,z,record);
    o.userData.rom=record.addr;o.dropletsJar=true;
    placeJar(o);jars.push(o)
   }
   if(record.subtype===0&&(record.type===99||record.type===87)&&!flags()[record.pointer>>>16]){
    const piece=record.type===99,sunken=record.type2>>>8===8;
    const actor=asset(piece?'ItemHeartPiece':'ItemRupeePurple',active,x,z,piece?.76:.59,y+.27);
    actor.userData.rom=record.addr;
    actor.visible=!sunken; // ItemOnGround_Sunken_Init keeps the item hidden.
    pickup={actor,record,y,sunken}
   }
  }
 }
 // Area 98, room 18. BIG_ICE_BLOCK type 1 shares its flag with the
 // chest. An opened lid stays open, but leaving before taking the
 // shells resets the ice. A reload in this same room keeps the thaw.
 function frozenChest(){
  const e=townRoomsData.entities[room].find(r=>r.kind==='object'&&r.subtype===133&&r.type===1);
  const treasure=townRoomsData.tileEntities[room].find(r=>r.type===2&&r.paramA===e.pointer>>>16);
  const chest=journeyLocks.find(o=>o.userData.rom===treasure.addr);
  if(!chest?.userData.talk||dungeon.town.thawedChest===e.addr)return;
  const x=e.x/16,z=e.y/16,o=group(active,x,groundHeight(x,z),z);
  o.userData.rom=e.addr;
  ice={e,x,z,o,big:true,r:1,chest,talk:chest.userData.talk};
  delete chest.userData.talk;chest.userData.name='Frozen chest';
  templePuzzles.iceModel(ice,true)
 }
 function thaw(dt){
  const b=ice,s=dungeon.temple;
  if(!b.melted){
   if(!s?.lantern||!s.lit||flippers.swimming||!onHeroLevel(b.o.position.y))return;
   const p=hero.position,a=hero.rotation.y;
   const dx=abs(p.x+.76*sin(a)-b.x)-b.r,dz=abs(p.z+.76*cos(a)-b.z)-b.r;
   if(hypot(Math.max(0,dx),Math.max(0,dz))>.73)return;
   templePuzzles.startSteam(b)
  }
  templePuzzles.steam(b,dt);
  // BigIceBlock_Action3 restores the covered cells at tick 12 of 60.
  if(b.talk&&b.melting<=.8){
   b.chest.userData.name='Open chest';b.chest.userData.talk=b.talk;
   b.talk=null;dungeon.town.thawedChest=b.e.addr;saveGame()
  }
  if(!b.melting)ice=null
 }
 function reachable(o){
  if(room==='h34_1'&&tiny)return false;
  const p=hero.position,q=o.position;
  return [.25,.5,.75].every(t=>{
   const x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t;
   return abs(x-q.x)<.5&&abs(z-q.z)<.5||valid(x,z)
  })
 }
 function blocked(x,z){
  if(owner!==active||room==='h34_1'&&townRoute.layer()===2)return false;
  if(ice?.talk&&x>=ice.x-1&&x<ice.x+1&&z>=ice.z-1&&z<ice.z+1)return true;
  return jars.some(o=>o.solid&&Math.floor(x)===Math.floor(o.position.x)&&Math.floor(z)===Math.floor(o.position.z))
 }
 function strike(x,z,radius,radial){
  if(owner!==active)return;
  for(const o of jars){
   const p=o.position;
   if(o.solid&&o.visible&&hypot(p.x-x,p.z-z)<=radius&&abs(groundHeight(x,z)-p.y)<.55&&
       (radial||inSwordReach(p.x,p.z,radius)))breakJar(o,p.x,p.y,p.z,true)
  }
 }
 function flip(x,z){
  if(owner!==active)return false;
  const o=jars.find(o=>o.solid&&hypot(o.position.x-x,o.position.z-z)<.59&&onHeroLevel(o.position.y));
  if(!o)return false;
  flipJar(o);return true
 }
 function jarBreak(o,x,z){
  if(o.record.type===95)itemDrops.spawn(95,x,z,1);
  if(o.record.type===96){
   const actor=asset('ItemFairy',active,x,z,.58,groundHeight(x,z)+.72);
   actor.traverse(m=>{if(m.isMesh)shrineTint(m,0xffd5ec,0x652940)});
   const f={actor,x,z,age:0};
   fairies.push(f);
   itemDrops.trackFairy(actor,()=>fairies.splice(fairies.indexOf(f),1))
  }
 }
 function* take(){
  const {record,actor}=pickup;
  flags()[record.pointer>>>16]=true;
  pickup=null;
  if(record.type===99){
   actor.removeFromParent();yield* reward(99,0)
  }else{
   // ItemOnGround_Action4 reveals the submerged prize for 14 frames.
   actor.visible=true;sound(2);
   yield {duration:14/60,step(t){
    const n=t*14;
    actor.position.copy(hero.position);actor.position.y+=(4+2*n-20*n*(n-1)/256)/16
   }};
   actor.removeFromParent();creditRupees(50);note('+50 Rupees')
  }
  journeyGoal()
 }
 function trap(e,dt){
  const a=e.actor,p=a.position,h=hero.position;
  // SensorBladeTrap uses a 14px alignment check and a 12px probe.
  // The low and high halves of the record are independent travel limits.
  const dx=h.x-p.x,dz=h.z-p.z;
  if(e.phase==='idle'&&Math.min(abs(dx),abs(dz))<=14/16&&onHeroLevel(p.y-.04)){
   const alongX=abs(dx)>abs(dz);
   e.u=alongX?Math.sign(dx):0;e.v=alongX?0:Math.sign(dz)||1;
   const range=alongX?e.record.pointer&65535:e.record.pointer>>>16;
   if(range&&valid(p.x+e.u*.75,p.z+e.v*.75)){
    e.range=range/16;e.phase='attack';a.rotation.y=Math.atan2(e.u,e.v);
    cue(a,'attack_st','attack')
   }
  }
  if(e.phase==='attack'){
   const speed=(0x100+0x80*e.record.type)*60/4096;
   const step=Math.min(speed*dt,e.range),x=p.x+e.u*step,z=p.z+e.v*step;
   const clear=valid(x,z)&&abs(groundHeight(x,z)-p.y)<.58;
   if(clear){p.x=x;p.z=z;e.range-=step}
   if(!clear||e.range<=0){
    e.phase='return';a.rotation.y+=pi;cue(a,'attack_ed','wait');sound('block')
   }
  }else if(e.phase==='return'){
   const step=0xc0*60/4096*dt;
   if(hypot(p.x-e.x,p.z-e.z)<=step){p.x=e.x;p.z=e.z;e.phase='idle';release(a)}
   else{p.x-=e.u*step;p.z-=e.v*step}
  }
  p.y=groundHeight(p.x,p.z)+.04;rockShadow(e.shade,p,p.y-.04);
  if(distance(p)<.77&&onHeroLevel(p.y-.04))roadHurt()
 }
 function update(dt){
  if(owner!==active||sequence)return false;
  if(ice)thaw(dt);
  for(const b of blades){
   trap(b,dt);if(sequence)return true
  }
  for(let i=fairies.length-1;i>=0;i--){
   const f=fairies[i],p=f.actor.position;
   f.age+=dt;p.x=f.x+.44*sin(3*f.age);p.z=f.z+.28*sin(6*f.age);
   const y=groundHeight(p.x,p.z);p.y=y+.67+.16*sin(4*f.age);
   if(distance(p)<.85&&onHeroLevel(y)){
    f.actor.removeFromParent();fairies.splice(i,1);hp=maxHearts();sound(3);hud();saveGame()
   }
  }
  if(pickup){
   const {actor:a,record,y,sunken}=pickup;
   a.position.y=y+.31+.073*sin(time*4);
   if(record.type===99)a.rotation.set(-.86,.34*sin(time*2),0);
   else a.rotation.y+=3*dt;
   const level=sunken?flippers.diving&&(!tiny||townRoute.macro()):onHeroLevel(y);
   if(distance(a.position)<.72&&level&&!rolling&&!heldStone){
    begin(take());return true
   }
  }
  return false
 }
 return {populate,update,blocked,strike,hasJars,reachable,jarBreak,flip}
})();
