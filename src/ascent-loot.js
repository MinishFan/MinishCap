'use strict';
// ItemOnGround, SmallChest and the twin buttons in the passage to Grayblade.
// Keep optional prizes separate from the ascent's story and checkpoint flags.
const ascentLoot=(()=>{
 const pickups=[],plates=[],chests=[],cracks=[];
 let gate;
 // The base belongs to the first mountain map set. Its western vine
 // carries an ItemOnGround record, just like the prizes in the caves.
 const state=()=>dungeon.road,objects=id=>(crenelROM.entities[id]||[]).filter(e=>e.kind==='object');
 const cell=e=>(e.y>>4)*W+(e.x>>4);
 const treasure=id=>(ascentROM.tileEntities[id]||[]).filter(e=>e.type===2);
 const buttons=id=>id==='cc16'?objects(id).filter(e=>e.subtype===3):[];
 const unlocked=()=>!!state().graybladeGate;
 function tiles(id){
  for(const e of treasure(id))bombCaves.chestTile(e);
  if(id==='cc16'&&!unlocked()){
   const door=objects(id).find(e=>e.subtype===8);
   groundCodes[cell(door)]=15
  }
 }
 function reveal(p){
  const {e,x,z}=p;
  const heart=e.type===99;
  const key=heart?'ItemHeartPiece':e.type===86?'ItemRupeeRed':'ItemRupeeBlue';
  const base=groundHeight(x,z);
  if(e.type===92){
   p.actor=townRent.stone(townFusionData.shapes[e.type2&255],0,active,1.05);
   p.actor.position.set(x,base+.24,z)
  }else p.actor=asset(key,active,x,z,heart?.83:.55,base+.24);
  p.actor.userData.rom=e.addr;p.actor.userData.name=heart?'Piece of Heart':e.type===92?'Kinstone piece':'Rupee';
  p.shade=shadow(active,x,z,heart?.56:.4);
  p.shade.position.y=base+.025;
  if(!heart)itemDrops.trackPickup(p.actor,base,()=>collect(p),()=>!p.taken,p.shade)
 }
 function populate(){
  pickups.length=plates.length=chests.length=cracks.length=0;gate=null;
  for(let i=0;i<landTypes.length;i++){
   // Cleared ACT_TILE_46 blocks have already been replaced by floor.
   if(landTypes[i]!==871&&landTypes[i]!==872)continue;
   const x=i%W+.5,z=Math.floor(i/W)+.5;
   const o=roadModel('ObjSplitCaveRock',x,z,1.08,.94,1.05,groundHeight(x,z)-.028,.24,0xffcf82);
   o.name='Cracked block';cracks.push({i,o})
  }
  for(const e of treasure(room))chests.push(bombCaves.spawnChest(e));
  for(const e of objects(room)){
   if(e.subtype===0&&[85,86,92,99].includes(e.type)&&!state().groundPrizes?.[e.addr]){
    const p={e,x:e.x/16,z:e.y/16,t:0,original:landTypes[cell(e)]};
    if((e.type2>>8&255)!==7)reveal(p);
    pickups.push(p)
   }
  }
  if(room==='cc16'){
   for(const e of buttons(room)){
    const o=shrineProp('switch',e.x/16,e.y/16);
    o.userData.rom=e.addr;plates.push({e,o,hold:0})
   }
   const e=objects(room).find(e=>e.subtype===8);
   const o=shrineProp('door',e.x/16,e.y/16,{w:1.75,h:1.68,open:unlocked()});
   o.userData.rom=e.addr;
   gate={o,e,progress:+unlocked()}
  }
 }
 function mark(p){
  (state().groundPrizes??={})[p.e.addr]=true;
  p.taken=true;p.shade.removeFromParent()
 }
 function* take(p){
  const {e}=p;
  mark(p);p.actor.removeFromParent();
  if(e.type===99)yield* reward(99);
  else if(e.type===92)yield* townFusion.chestPiece(e.type2&255);
  journeyGoal()
 }
 function collect(p){
  const {e,actor}=p;
  if(e.type===99||e.type===92)return take(p);
  mark(p);
  const value=e.type===86?20:5;
  creditRupees(value);
  const y=actor.position.y;
  effectBursts.push({kind:'pickup',root:actor,age:0,duration:.52,parts:[{step:t=>{
   actor.position.y=y+sin(pi*t/.52);actor.rotation.y=t*8
  }}]});
  note('+'+value+' Rupees');sound(2);journeyGoal()
 }
 function pressure(dt){
  if(dungeon.sanctuary?.infused&&dungeon.sanctuary.cloned&&!unlocked())sanctuary.outdoorSplit(dt);
  for(const p of plates){
   const {position:v}=p.o;
   const hit=(dx,dz)=>abs(hero.position.x+dx-v.x)<.49&&abs(hero.position.z+dz-v.z)<.49;
   const depressed=!tiny&&abs(hero.position.y-v.y)<.38&&
       (hit(0,0)||sanctuary.clones.some(c=>!c.contact&&hit(c.dx,c.dz)));
   const was=p.hold>0;
   // Type 1 is momentary. The 24-frame release delay never latches a
   // single button, and both flags must be live in the same frame.
   p.hold=depressed?24/60:Math.max(0,p.hold-dt);
   if(was!==(p.hold>0)){
    landTypes[cell(p.e)]=p.hold?120:119;
    p.o.setOpen(p.hold?1:0);sound(3)
   }
  }
  if(!unlocked()&&plates.length===2&&plates.every(p=>p.hold>0)){
   state().graybladeGate=true;
   groundCodes[cell(gate.e)]=39;
   sanctuary.dispel();sound(3);
   journeyGoal()
  }
  if(unlocked()&&gate.progress<1){
   gate.progress=Math.min(1,gate.progress+dt*2);
   gate.o.setOpen(gate.progress)
  }
 }
 function blast(x,z,radius){
  for(const {i,o} of cracks){
   if(!o.visible||o.parent!==active)continue;
   const p=o.position;
   if(hypot(p.x-x,p.z-z)>radius||abs(groundHeight(x,z)-p.y)>.8)continue;
   o.visible=false;groundCodes[i]=0;landTypes[i]=11;
   bombCaves.brokenTile(i);
   burst('stone',p.x,p.y+.14,p.z,1.06)
  }
 }
 // DoItemTileInteraction(0xd) uses the USA front offsets at 08007DF4.
 // In Melari's Mines soil 9 and 10 point to entries 36 and 40 at
 // 080047F6. Both replace just the struck tile with walkable dirt.
 function dig(){
  if(room!=='mine'||tiny||!dungeon.fort?.mitts)return;
  const a=Math.round(hero.rotation.y/(pi/2))*pi/2;
  const x=hero.position.x+Math.round(sin(a)),z=hero.position.z+Math.round(cos(a))-3/16;
  if(x<0||x>=W||z<0||z>=H)return;
  const i=Math.floor(z)*W+Math.floor(x),type=landTypes[i];
  if((type===9||type===10)&&groundCodes[i]===0)return {i,a,type}
 }
 function* excavate({i,a,type}){
  hero.rotation.y=a;
  yield* fortRoute.shovel(true,()=>{
   const x=i%W+.5,z=Math.floor(i/W)+.5,h=groundHeight(x,z);
   landTypes[i]=type===9?26:27;
   asset('RanchFieldHole',active,x,z,-.75,h+.034);
   burst('rock',x,h+.24,z,.65);sound('crack');
  });
  journeyGoal()
 }
 function update(dt){
  if(gate)pressure(dt);
  // DestructibleTileObserveManager observes the result of the block
  // puzzle. An explosion near the empty floor does not solve it.
  if(room==='cc6'){
   for(const e of ascentROM.tileEntities.cc6){
    if(e.type!==10||state().broken[e.addr])continue;
    if(landTypes[cell(e)]===e.replacement)state().broken[e.addr]=true
   }
  }
  for(const p of pickups){
   if(p.taken)continue;
   if(!p.actor){
    // Ground kind 7 in Melari's Mines starts buried until a non-solid
    // tile change. Do not hand out all eight treasures on room entry.
    const i=cell(p.e);
    if(groundCodes[i]===15||landTypes[i]===p.original)continue;
    reveal(p)
   }
   if(itemDrops.carried(p.actor))continue;
   const actor=p.actor,h=groundHeight(p.x,p.z);
   p.t+=dt;
   actor.rotation.y=.56*sin(2.15*p.t);
   actor.position.y=h+.25+.09*sin(3.35*p.t+p.e.x);
   if(!sequence&&distance(actor.position)<.68&&abs(hero.position.y-h)<.69){
    const award=collect(p);
    if(award)begin(award);
    return
   }
  }
 }
 return {tiles,populate,update,blast,chests,pickups,plates,cracks,dig,excavate}
})();
