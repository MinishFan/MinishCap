'use strict';
// World events are keyed by pairing ID. Multiple pairs can affect one
// destination, and collecting the treasure is independent of doing the match.
const fusionRewards=(()=>{
 const D=fusionRewardData;
 const index=(x,z)=>Math.floor(z)*W+Math.floor(x);
 const state=()=>dungeon.road.fusionCaves??={};
 const inside=id=>Object.hasOwn(D.rooms,id);
 const trees=id=>id.startsWith('h36_');
 const doors=Object.entries(D.doors).map(([id,e])=>({...e,id:+id,from:D.events[id].to}));
 const switches=D.entities.h50_0.filter(e=>e.kind==='manager'&&e.subtype===35);
 const boomerangChest=D.tileEntities.h50_0.find(e=>e.paramB===12);
 function restoreBoomerang(){
  // Only an opened center chest or the upgrade itself proves ownership.
  // The four switches alone merely reveal the chest.
  if(!dungeon.town?.magicBoomerang&&!dungeon.road.fusionCaves?.[boomerangChest.addr])return;
  const town=dungeon.town??={};
  town.magicBoomerang=town.boomerang=true
 }
 const center=()=>switches.every(e=>state()[e.addr]);
 const forest=[58,72,76];
 const hosts=[...new Set([...doors.map(e=>e.from),'westernWood'])];
 const labels=Object.fromEntries(Object.keys(D.rooms).map(k=>[k,[
  k==='h50_0'?'Magic Boomerang':trees(k)?'Hollow Tree':k==='h50_15'?'Wallet Cave':
  k==='h66_1'||k==='h50_22'?'Fairy Fountain':'Rupee Cave',
  k==='h66_1'?'HYRULE CASTLE GARDEN':k==='h50_15'?'LON LON RANCH':k==='h50_16'?'SOUTH HYRULE FIELD':
  k==='h50_17'?'TRILBY HIGHLANDS':'NORTH HYRULE FIELD',trees(k)?7:6]]));
 let loose=[],plates=[],arriving=new Set();
 function bind(R){
  // Royal Valley uses its own chest actors and permanent flag bank.
  for(const [id,e] of Object.entries(D.events)){
   if(+id===92||+id===93)continue;
   Object.assign(R.events[id],e)
  }
 }
 function* match(id,e){
  if(id===40||id===48||id===49)yield* skyValley.reveal(id,e);
  if(id===14&&typeof goronRooms!=='undefined')yield* goronRooms.reveal(id,e);
  if(e.kind===10&&typeof beanRooms!=='undefined'&&beanRooms.reveal)yield* beanRooms.reveal(id);
  if(e.to===room){
   townFusion.tiles(room);
   if(e.kind===1)townGolden.populate()
  }
 }
 function* chest(id,e){
  const r=dungeon.road;
  if(e.item===101){
   r.fusionBag=true;r.bombs=bombCapacity(r);
   yield* item(99,'BombBag')
  }else if(e.item===30){
   r.fusionBottle=true;yield* item(32,'ItemBottle')
  }
 }
 function prepare(id){
  if(id!=='h50_0')return;
  // Ladder shaft and center chest have distinct triggers. Keep the four
  // corner ladders available for return trips after the last switch.
  if(center())groundCodes[index(10.5,7.5)]=15
 }
 // In both Rupee Caves the stone landing meets the one-tile walk-out.
 // Fade only its exposed edges, keeping the cave's UVs and corner light.
 const paved=t=>t===786||t===157;
 function landing(quad,x,z,light){
  const joins=(u,v)=>paved(landTypes[v*W+u]);
  const point=(u,v)=>[x+u,.005,z+v],center=point(.5,.5);
  const rim=crenelScenery.contour(x,z,joins,point,.49);
  const shade=townArt.caveShadeAt(x,z,light),tint=new T.Color(2.1,1.93,1.58);
  const band=(row,alpha)=>quad('path_altarStone',...row,row.flatMap(([u,,v])=>[u/3.8,v/3.8]),
   tint,row.map(shade),alpha);
  let prev=rim.at(-1);
  for(const p of rim){
   const a=prev.vertex([.38]),b=p.vertex([.38]);
   band([center,b,a,center],[1,1,1,1]);
   if(p.face)band([a,b,p.vertex([0]),prev.vertex([0])],[1,1,0,0]);
   prev=p
  }
 }
 function floor(id,tools){
  if(trees(id))return roadSurfaces('heartTree',tools,id);
  const {top}=tools,shade=townArt.caveLight(),spring=id==='h66_1'||id==='h50_22';
  const rupeeCave=id==='h50_16'||id==='h50_17';
  for(let i=0;i<groundCodes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i],pool=t===56||t===57||groundCodes[i]===48;
   const light=shade(x,z);
   if(rupeeCave&&paved(t)){
    top('dirt',x,z,x+1,z+1,0,0xddad81,3.8,null,light);
    landing(tools.quad,x,z,light);
    continue
   }
   const tint=pool?0x91f8ff:t===786?new T.Color(2.1,1.93,1.58):
    spring?new T.Color(.94,1.32,1.41):id==='h50_0'?0xc7a3a8:0xddad81;
   top(pool?'shallows':t===786?'altarStone':spring?'forest':'dirt',x,z,x+1,z+1,pool?-.09:0,tint,3.8,null,light);
   if(pool)top('caustic',x,z,x+1,z+1,-.078,0xc0feff,2.8,null,light)
  }
  return true
 }
 function art(id){
  if(!inside(id)){
   if(id==='westernWood'&&dungeon.road?.fused)for(const n of forest){
    if(townFusion.done(n))continue;
    const e=D.events[n].tiles[0];
    for(const i of [1,3])roadModel('RiverTree',e.x+i,e.y+1.6,2.52,2.56,2.45,-.03,i*.78)
   }
   for(const e of doors)if(e.from===id&&townFusion.done(e.id)&&!trees(e.to))
    roadModel('PanelDownstairs',e.x/16,e.y/16,1.35,.17,1.34,groundHeight(e.x/16,e.y/16)-.05);
   if(id==='castleNorth'&&center())roadModel('PanelDownstairs',31.5,21.25,1.4,.15,1.36,groundHeight(31.5,21.25)+.025);
   return
  }
  if(trees(id)){
   buildRoadArt('heartTree');
   // The fairy tree's four lamps stand on the upper-layer bases.
   const types=new Uint16Array(raw64(D.rooms[id].top.types));
   for(const [i,t] of types.entries())if(t===118)cavernLamp(i%W+.5,(i/W|0)+.5);
   const e=D.exits[id][0];
   roadModel('PanelDownstairs',e.x/16,e.y/16,1.22,.25,1.15,.011);
   return
  }
  for(let i=0;i<groundCodes.length;i++){
   if(groundCodes[i]!==15||[115,117].includes(landTypes[i]))continue;
   if(id==='h50_0'&&i===index(10.5,7.5))continue;
   const x=i%W,z=i/W|0;
   if(x&&x<W-1&&z&&z<H-1&&[i-1,i+1,i-W,i+W].every(j=>groundCodes[j]===15))continue;
   const spring=id==='h66_1'||id==='h50_22',h=cavernRidgeHeight(i,(z>H/2?.69:1.42)+.12*sin(1.47*i));
   cavernWallRock('ObjCaveRock',x+.5,z+.5,1.14,h,1.18,-.07,i*1.22,spring?0x72bca7:0xbda597);
   if(landTypes[i]===916&&groundCodes[i+W]===0&&x%3===0)
    townArt.caveCrest(x+.5,z+.5,h-.16,spring?(x%2?'ivy':'blue'):x%2?'amber':'lamp')
   else if(id==='h50_0'&&[912,904].includes(landTypes[i])&&(z===8||z===12))
    townArt.caveCrest(x+.5,z+.5,h-.16,z===8?'lamp':'blue')
  }
  for(const e of D.exits[id])if(e.rx&&id==='h50_0'&&(e.to!=='castleNorth'||center()))
   roadModel('TownLadder',e.x/16,e.y/16,.86,.98,.85,.015)
 }
 function exits(){
  if(inside(room))return D.exits[room].filter(e=>e.to!=='castleNorth'||room!=='h50_0'||center());
  const list=doors.filter(e=>e.from===room&&townFusion.done(e.id));
  if(room==='castleNorth'&&center())list.push(D.ladder);
  return list
 }
 function transfer(x,y){
  if(tiny||!dungeon.road?.fused)return;
  for(const e of exits()){
   // The center tile of the five-by-five opening is solid. Probe
   // through the lip, keeping the return landing outside its bounds.
   const lip=e.id&&[30,53,63,88].includes(e.id)&&y>=e.y+8&&y<e.y+12&&roadContact(e,x,y-6);
   if(!lip&&!roadContact(e,x,y)){arriving.delete(e.addr);continue}
   if(!arriving.has(e.addr))return e
  }
 }
 function open(x,z){
  if(!inside(room))return;
  const i=index(x,z),t=landTypes[i];
  if(t===155||t===145||t===146||t===135)return true;
  if(trees(room)&&Math.abs(x*16-120)<8&&Math.abs(z*16-D.exits[room][0].y)<9)return true
 }
 function createChest(e){
  const key=e.addr,small=e.type===2;
  const x=small?(e.paramC%64)+.5:e.paramC/16,z=small?(e.paramC>>6)+.5:e.paramD/16;
  const o=shrineProp('chest',x,z);
  groundCodes[index(x,z)]=15;journeyLocks.push(o);
  o.userData.rom=key;o.setOpen(+!!state()[key]);if(state()[key])return;
  o.userData.name='Open chest';
  people.push(npc(o,function*(){
   if(state()[key])return;
   face(hero,o);sound(3);yield {duration:.42,step(t){o.setOpen(t)}};
   delete o.userData.talk;state()[key]=true;
   const itemId=e.paramB&255,amount=e.paramB>>8;
   if(itemId===12){
    restoreBoomerang();
    yield* item(12,'ItemBoomerang')
   }else if(itemId===100){
    dungeon.road.ranchWallet=true;townFusion.claim(30);yield* item(100,'TownSack')
   }else if(itemId===63)yield* reward(63,amount);
   else if(itemId===92)yield* townFusion.chestPiece(amount);
   journeyGoal()
  }))
 }
 function populate(){
  loose=[];plates=[];arriving=new Set();
  if(!dungeon.road?.fused)return;
  for(const e of exits())if(roadContact(e,hero.position.x*16,hero.position.z*16))arriving.add(e.addr);
  if(room==='castleNorth')for(const e of doors){
   if(e.from===room&&e.id!==45)populateCrenelTree(e,townFusion.done(e.id))
  }
  if(room==='westernWood'){
   const s=state();
   for(const e of wildROM.entities[room]){
    if(e.kind!=='object'||![87,89].includes(e.type)||s[e.addr])continue;
    const fusion=e.type===87?72:76;
    if(!townFusion.done(fusion))continue;
    const x=e.x/16,z=e.y/16,h=groundHeight(x,z);
    const o=asset(e.type===87?'ItemRupeePurple':'ItemRupeeGold',active,x,z,.55,h+.26);
    o.userData.rom=e.addr;loose.push({o,e,fusion});
    itemDrops.trackPickup(o,h,()=>collect(o,e,fusion),()=>!tiny)
   }
  }
  if(!inside(room))return;
  const s=state();
  for(const e of D.tileEntities[room]){
   if(e.type===2||e.type===3&&(room!=='h50_0'||center()))createChest(e)
  }
  for(const e of D.entities[room]){
   if(e.kind!=='object'||s[e.addr])continue;
   if(e.subtype===0&&e.type===85||e.subtype===64&&e.type===96){
    const o=asset(e.type===85?'ItemRupeeBlue':'ItemFairy',active,e.x/16,e.y/16,.53,.26);
    o.userData.rom=e.addr;loose.push({o,e});
    if(e.type===96)itemDrops.trackFairy(o,()=>claim(o,e));
    else itemDrops.trackPickup(o,0,()=>collect(o,e),()=>!tiny)
   }
  }
  if(room==='h50_0')for(const e of switches){
   const x=e.x/16,z=e.y/16;
   const pad=roadModel('ObjFootSwitch',x,z+1,.88,.12,.88,.012);
   const lamp=roadModel('ObjDungeonStandLamp',x,z,.77,1.29,.77);
   palaceArt.lampRim(x,z,lamp.position.y+.39,1);
   const glow=shrineFire(active,x,lamp.position.y+1.11,z,1.06);
   glow.visible=!!s[e.addr];pad.position.y=glow.visible?-.07:.012;
   plates.push({e,pad,lamp,glow})
  }
 }
 function claim(o,e,fusion){
  o.visible=false;state()[e.addr]=true;
  if(!loose.some(p=>p.o.visible&&p.fusion===fusion))townFusion.claim(fusion||({h50_16:88,h50_17:63,h50_22:45,h66_1:53})[room])
 }
 function collect(o,e,fusion){
  if(fusion)creditRupees(e.type===87?50:200);
  else if(e.type===85)creditRupees(5);
  else hp=maxHearts();
  claim(o,e,fusion);sound(3);
  hud();saveGame()
 }
 function update(){
  if((!inside(room)&&room!=='westernWood')||sequence||tiny)return;
  for(const {e,o,fusion} of loose){
   if(!o.visible||itemDrops.carried(o))continue;
   o.rotation.y=time*2.7;
   if(distance(o.position)>.66)continue;
   collect(o,e,fusion)
  }
  for(const {e,pad,glow} of plates){
   if(glow.visible||distance(pad.position)>.53)continue;
   state()[e.addr]=glow.visible=true;pad.position.y=-.07;sound(3);
   if(center())sound(7);
   journeyGoal()
  }
 }
 heartRooms.register({...D,labels,hosts,prepare,floor,art,populate,transfer,update,open});
 function tree(id,x,z){
  if(!dungeon.road?.fused)return false;
  return [17,39,45,64,77,89,90].some(n=>{
   const e=townFusionData.events[n];
   return e.to===id&&x===e.x/16&&Math.abs(z-e.y/16)<2
  })
 }
 return {bind,match,chest,tree,restoreBoomerang}
})();

function bombCapacity(r){return [10,30,50,99][+!!r.bigBag + +!!r.fusionBag + +!!r.shopBombBag]}
