'use strict';
// Optional encounters in the Castor Wilds passage and Minish rooms.
const windSide=(()=>{
 const ordinary=new Set(['ruinsCrack','castorCrackNorth','castorCrackWest','castorCrackMiddle','tektiteCrack','bowNext','castorMinish']);
 const boxes=id=>ordinary.has(id)?windROM.tileEntities[id].filter(e=>e.type===2):[];
 const stoneRoom=id=>id==='castorMinish2'||id==='castorHeart';
 // ItemOnGround_Sunken_Action2 uses the high byte for the pickup mode.
 // The low byte identifies the specific Kinstone half, even after fusion.
 const submerged=wildROM.entities.wilds.filter(e=>e.kind==='object'&&e.subtype===0&&e.type===92&&e.type2>>>8===8);
 const found=[];
 function moveCell(i,j){
  landTypes[j]=869;groundCodes[j]=15;
  landTypes[i]=11;groundCodes[i]=0
 }
 function tiles(id){
  for(const e of boxes(id))bombCaves.chestTile(e);
  const saved=dungeon.wind.blockMoves;
  if(stoneRoom(id)&&saved?.room===id){
   for(const [i,j] of saved.cells)moveCell(i,j)
  }else delete dungeon.wind.blockMoves
 }
 // Only the face opposite the carved arrow is usable. At the northeast
 // corner of castorHeart two different blocks are equally close.
 const offsets={865:[0,-1],866:[0,1],867:[-1,0],868:[1,0]};
 function pushable(o){
  registerPush(o);
  const [u,v]=offsets[o.record.type],q=o.position;
  o.userData.name='Push block';
  Object.defineProperty(o.userData,'talk',{configurable:true,get(){
   const dx=q.x-hero.position.x,dz=q.z-hero.position.z;
   if(dx*u+dz*v>.35&&abs(dx*v-dz*u)<.59&&distance(q)<=1.44)return ()=>shove(o,u,v)
   return undefined
  }});
  people.push(o)
 }
 function* shove(o,u,v){
  o.rotation.y=0;
  const q=o.position,i=Math.floor(q.z)*W+Math.floor(q.x),j=i+u+W*v;
  if(landTypes[j]!==11||!valid(q.x+u,q.z+v)){sound('block');return}
  const a=q.clone(),b=hero.position.clone();
  cue(hero,'push');face(hero,o);sound('lift');
  yield {duration:.36,step(f){
   q.x=a.x+u*f;q.z=a.z+v*f;hero.position.lerpVectors(b,a,f);hero.position.y=b.y
  }};
  release(hero);moveCell(i,j);delete o.userData.talk;
  const fixed=shrineBlock(869,true);fixed.scale.copy(o.children[0].scale);
  o.children[0].removeFromParent();o.add(fixed);o.record.type=869;
  (dungeon.wind.blockMoves??={room,cells:[]}).cells.push([i,j]);journeyGoal()
 }
 function* deal(p){
  const w=dungeon.wind,base=windROM.merchants[0],s=w.bow?windROM.merchants[base.flag]:base;
  const name='Business Scrub';
  face(p,hero);yield* textPages(name,s.intro>>8,s.intro&255,s.price);
  if(!w.bow)return;
  if(!(yield* roadChoice('Sure','No, thanks')))yield* textPages(name,41,5);
  else if(dungeon.rupees<s.price)yield* textPages(name,41,3);
  else if(w.arrows>=[30,50,70,99][w.quiver||0])yield* textPages(name,41,4);
  else{
   dungeon.rupees-=s.price;windCombat.addArrows(30);hud();
   yield* item(s.item,'ItemArrow');cue(p,'bow');yield* textPages(name,s.repeat>>8,s.repeat&255)
  }
  journeyGoal()
 }
 function populate(){
  found.length=0;
  for(const e of boxes(room)){
   const {obj,open}=bombCaves.spawnChest(e);
   obj.userData.box=true;
   if(!open){
    const take=obj.userData.talk;
    obj.userData.talk=()=>{obj.rotation.y=0;return take()}
   }
  }
  if(room==='castorNorth'){
   const e=windROM.entities[room].find(e=>e.kind==='enemy'&&e.subtype===22);
   const p=roadActor('Business Scrub','BusinessScrub',e,1.37,dungeon.road.scrubs?.[room]?deal:null);
   face(p,hero);merchant={actor:p,rock:makeRock(),offer:deal,delay:.83}
  }else if(room==='castorPassage'){
   for(const e of windROM.entities[room])if(e.kind==='object'&&e.subtype===5)placeJar(fixture('pot',e.x/16,e.y/16,e))
  }else if(stoneRoom(room)){
   for(const [i,t] of landTypes.entries())if(t>=865&&t<=869){
    const o=fixture('block',i%W+.5,Math.floor(i/W)+.5,{type:t},{tileType:t,oneWay:true});
    if(t!==869)pushable(o)
   }
  }
 }
 function update(dt){
  if(room==='castorNorth'&&merchant)merchantFire(dt);
  if(room!=='wilds')return;
  const p=hero.position,w=dungeon.wind;
  if(!tiny&&flippers.diving)for(const e of submerged){
   const flag=e.pointer>>>16,piece=e.type2&255;
   if(w.sunken?.[flag]||abs(p.x*16-e.x)>9||abs(p.z*16-e.y)>9||!townFusion.give(piece))continue;
   (w.sunken??={})[flag]=true;
   const o=townRent.stone(townFusionData.shapes[piece],0,active,.83);
   o.userData.rom=e.addr;found.push({o,age:0});
   sound(2);note('Kinstone piece');saveGame()
  }
  // The 14-frame reveal follows Link and leaves his swim controls active.
  for(let i=found.length-1;i>=0;i--){
   const a=found[i],n=a.age+=dt*60;
   if(n>=14){a.o.removeFromParent();found.splice(i,1);continue}
   a.o.position.copy(p);a.o.position.y+=(4+2*n-20*n*(n-1)/256)/16
  }
 }
 function blocked(x,z){
  return room==='castorPassage'&&fixtures.some(o=>o.kind==='pot'&&o.solid&&abs(x-o.position.x)<.49&&abs(z-o.position.z)<.49)
 }
 function strike(x,z,radius,radial=false){
  if(room!=='castorPassage'||tiny)return;
  for(const o of fixtures)if(o.kind==='pot'&&o.solid&&o.visible){
   const p=o.position;
   if(radial?hypot(x-p.x,z-p.z)<=radius:inSwordReach(p.x,p.z,1.67))breakJar(o,p.x,p.y,p.z,true)
  }
 }
 function jarBreak(o,x,z){if(o.record.type===93)itemDrops.spawn(93,x,z)}
 return {tiles,populate,update,blocked,strike,jarBreak}
})();
