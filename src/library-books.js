'use strict';
// Book route fixtures. Ground masks live below the separate Minish path.
// Furniture coordinates and signed stops come from PushableFurnitureManager.
const libraryBooks=(()=>{
 const state=()=>dungeon.town??={};
 const hearths={h34_6:'fireOut',h34_4:'leftFireOut'};
 // Additional PushableFurnitureManager lists outside the library quest.
 // The west rental uses local flags 49 and 50. The carpenter's type 1
 // crates are one tile wide, unlike the 24-pixel cases beside the ladders.
 const houseFurniture={
  h34_1:[
   {addr:0xf1ea0,flag:49,type:3,move:-32,x:124,y:72},
   {addr:0xf1ea8,flag:50,type:3,move:-40,x:156,y:72},
   {addr:0xf1eb0,flag:0,type:2,move:0,x:196,y:72}
  ],
  h40_0:[
   {addr:0xf33a0,flag:128,type:2,move:0,x:60,y:72},
   {addr:0xf33a8,flag:128,type:1,move:0,x:40,y:72},
   {addr:0xf33b0,flag:128,type:1,move:0,x:40,y:88},
   {addr:0xf33b8,flag:128,type:1,move:0,x:40,y:104}
  ]
 };
 let fire,smoke=[],shelves=[],pushing=0,pushTime=0,masks=[],hints=[];
 // The west mask has a permanent flag. The other three stay down for
 // this visit, including the trip through the Minish opening and saves.
 function mayorEntry(from){
  const s=state();
  s.mayorMasks=(from==='h45_0'?15:(s.mayorMasks||0)&1)
 }
 function maskAt(i){return masks.some(m=>m.i===i)}
 function nextMask(){
  const e=masks[0]?.e;
  if(!e)return null;
  const other=masks.find(m=>m.e.x>e.x&&m.e.x-e.x<(e.type2>>>8));
  return [other?(other.e.x+e.x)/2:e.x,e.y+24]
 }
 function* dropMasks(hit){
  const s=state();
  sound('crack');cue(hero,'dmg_b');
  // mask.c raises the sprite by two tiles and moves its landing point
  // south by the same amount. The impact restores the original rail.
  yield {...wait(42),step(t){
   for(const {e,o} of hit){
    o.position.z=e.y/16+2*t;
    o.position.y=.06+2*(1-t*t)+1.2*sin(pi*t);
    o.rotation.z=(e.type?1:-1)*t*2.7
   }
  }};
  release(hero);sound('jarBreak');
  for(const m of hit){
   const {e,o}=m;
   masks.splice(masks.indexOf(m),1);
   s.mayorMasks=(s.mayorMasks||0)|m.bit;
   o.removeFromParent();burst('jar',o.position.x,.16,o.position.z,.8);
   itemDrops.spawn(itemDrops.roll(3),e.x/16,(e.y+32)/16,1);
   if(e.type2&128)sound(3)
  }
  journeyGoal()
 }
 function bonk(){
  if(!masks.length||tiny||!wildRoute.dashing||cos(hero.rotation.y)>-.92)return false;
  const {x,z}=hero.position;
  if(valid(x,z-3/16))return false;
  const hit=masks.filter(({e})=>z*16<=e.y+40&&abs(e.x-x*16)<(e.type2>>>9));
  if(!hit.length)return false;
  begin(dropMasks(hit));return true
 }
 function clue(){
  if(!hints.length||flippers.swimming||hurt)return false;
  const s=state(),p=hero.position;
  // A local flag number can also occur in a later cave bank.
  const e=hints.find(r=>!s.bookHints?.[r.flag]&&(!r.type||tiny)&&
   abs(Math.floor(p.x*16)-r.x)<r.rx&&abs(Math.floor(p.z*16)-r.y)<r.ry);
  if(!e)return false;
  begin((function*(){
   yield wait(30);yield* textPages(E,e.msg>>8,e.msg&255);yield wait(30);
   (s.bookHints??={})[e.flag]=true;saveGame()
  })());
  return true
 }
 function setFire(){
  const {i,upper,kinds,key}=fire,out=!!state()[key];
  landTypes[i]=0x4000+(out?98:97);
  upper[i]=groundCodes[i]=out?80:15;
  kinds[i]=out?780:779
 }
 function prepare(id,upper,kinds){
  smoke=[];fire=null;shelves=[];pushing=pushTime=0;masks=[];hints=[];
  // Older saves recorded the fallen volumes but not their prerequisites.
  const s=state();
  const records=townRoomsData.entities[id]||[];
  if(s.libraryQuest&&!s.flippers&&['h33_0','h33_2','h34_6','h34_7','h35_1'].includes(id))
   hints=records.filter(e=>e.kind==='ezlo_hint'&&(!e.conditional||!s.booksReturned&&s.book!==57));
  if(id==='h33_0'){
   // Saves made on the beam before the masks existed must still have
   // a clear way to the ladder. A new street entry resets temporary bits.
   if(s.layer===2&&s.mayorMasks===undefined)s.mayorMasks=15;
   if(s.cabinMarked||s.booksReturned===3)s.mayorMasks=(s.mayorMasks||0)|1;
   for(const e of records)if(e.kind==='object'&&e.subtype===92){
    const bit=1<<((e.pointer>>>16)-27);
    if(!(s.mayorMasks&bit))masks.push({e,bit,i:(e.x>>4)+W*(e.y>>4)})
   }
  }
  if(s.fallen?.[0]||s.book===57||s.booksReturned)s.fireOut??=true;
  if(s.bookFell||s.book===58||s.booksReturned>=2)s.leftBridge??=true;
  if(s.leftBridge)s.leftFireOut??=true;
  if(hearths[id]){
   const e=townRoomsData.entities[id].find(o=>o.kind==='object'&&o.subtype===141);
   fire={e,key:hearths[id],i:(e.x>>4)+W*(e.y>>4),upper,kinds};
   setFire()
  }
  for(const e of townPeopleData.furniture[id]||houseFurniture[id]||[]){
   const solved=id==='h34_4'&&s.leftBridge||id==='h40_5'&&(s.fallen?.[2]||s.book===59||s.booksReturned>=3);
   const d=s.furniture?.[e.flag]??(solved?e.move:0);
   const shift=Number.isInteger(d/8)&&d*Math.sign(e.move)>=0&&abs(d)<=abs(e.move)?d:0;
   const half=e.type===1?8:12;
   shelves.push({...e,left:e.x-half+shift,right:e.x+half+shift,shift})
  }
  mask()
 }
 function mask(){
  if(!shelves.length)return;
  // Clear the travel lanes of movable cabinets before stamping their
  // current halves. A fixed prop never erases an underlying floor mask.
  for(const e of shelves){
   if(!e.move)continue;
   const row=(e.y>>4)*W;
   for(let x=Math.min(e.x-12,e.x+e.move-12);x<Math.max(e.x+12,e.x+e.move+12);x+=8)
    groundCodes[row+(x>>4)]&=~(x&8?5:10)
  }
  for(const e of shelves)for(let x=e.left;x<e.right;x+=8)
   groundCodes[(e.y>>4)*W+(x>>4)]|=x&8?5:10
 }
 function locked(e){
  if(room==='h33_0'&&e.to==='h45_0')return !!masks.length;
  if(e.shape!=='SPECIAL')return false;
  if(room==='returnTown'){
   const c=townPeopleData.chimneys[e.to];
   return !!c&&abs(c.x-e.x)<=4&&!state()[hearths[e.to]]
  }
  return !!fire&&e.x===fire.e.x&&!state()[fire.key]
 }
 function gap(id,x){return id==='h34_4'&&x>=6&&x<=8||id==='h40_5'&&x===5}
 function rail(i){
  if(i<2*W||i>=3*W||!gap(room,i%W))return false;
  return shelves.length>0&&shelves.every(e=>e.shift===e.move)
 }
 function ladderBlocked(x,y){
  return townRoute.layer()!==2&&shelves.some(e=>e.y===y&&x>=e.left&&x<e.right)
 }
 function populate(){
  effects.bookSlide='SE_MAPOBJ/008_0066_SE_MAP_WOOD_STATUE_SLIDE';
  effects.bookFall='SE_MAPOBJ/008_0280_SE_MAP_BOOK_FALL';
  effects.libraryStairs='SE_MAPOBJ/008_0272_SE_MAP_LAST_STAIRS';
  for(const m of masks){
   const {e}=m;
   m.o=shrineModel('ObjHiploopMask',active,e.x/16,e.y/16,1.02,1.22,1.42,2.06,-pi/2,
    e.type2&1?0x81d9d4:0xffb05b);
   m.o.userData.rom=e.addr
  }
  if(fire&&!state()[fire.key]){
   const {x,y}=fire.e;
   fire.model=shrineFire(active,x/16,.17,y/16+.39,1.14)
  }
  if(room==='returnTown'){
   for(const [id,c] of Object.entries(townPeopleData.chimneys)){
    if(state()[hearths[id]])continue;
    const models=impactModels??=buildImpactModels();
    const parent=group(active,c.x/16,3.24,c.y/16);parent.userData.rom=c.addr;
    for(let i=0;i<3;i++){
     const puff=new T.Sprite(models.puffs[2]);
     parent.add(puff);smoke.push({puff,age:i/3})
    }
   }
  }
  for(const e of shelves){
   const o=e.model=group(active,(e.x+e.shift)/16,0,e.y/16);
   o.userData.rom=e.addr;
   if(houseFurniture[room]){
    if(e.type===1)shrineModel('ObjWoodenBox',o,0,0,.946,.99,.946);
    else shrineModel(e.move?'TownLibrary':'HomeShelf',o,0,0,1.45,e.move?1.84:1.28,.94);
    continue
   }
   shrineModel('TownLibrary',o,0,0,1.48,2.06,.96);
   if(e.move)shrineModel('ShrineBoard',o,0,-1.74,1.49,.18,2.54,1.88)
  }
 }
 function marker(x,y,name,talk){
  const o=new T.Object3D();
  o.position.set(x/16,.04,y/16);Object.assign(o.userData,{name,talk});return o
 }
 function* pour(slot){
  const key=fire.key;
  hero.rotation.y=pi;cue(hero,'item_get_st','item_get_lp');
  const bottle=asset(bootsQuest.waterIn(slot)==='water'?'WaterBottle':'MineralWaterBottle',hero,0,.65,.66,1);
  bottle.userData.award=true;
  yield {duration:.68,step(t){bottle.rotation.z=2.3*t}};
  bottle.removeFromParent();release(hero);sound(6);
  yield {duration:.22,step(t){if(fire.model)fire.model.scale.setScalar(1.14*(1-t))}};
  if(fire.model)fire.model.visible=false;
  bootsQuest.takeWater(slot);state()[key]=true;setFire();sound(3);journeyGoal()
 }
 function edge(x,y){
  if(!bootsQuest.openBottle())return;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const ix=(x>>4)+dx,iy=(y>>4)+dy,u=ix*16+8,v=iy*16+8;
   if(hypot(u-x,v-y)<=21&&crenelROM.waterTypes.includes(landTypes[ix+W*iy]))return marker(u,v,'Fill bottle',fillBottle)
  }
 }
 function movable(x,y){
  if(tiny&&!state().bracelets||townRoute.layer()===2)return;
  for(const e of shelves){
   const dir=Math.sign(e.move);
   if(e.shift===e.move||abs(y-e.y)>10)continue;
   const d=dir>0?e.left-x:x-e.right;
   if(d<0||d>(tiny?10:17))continue;
   // The eight-pixel slot between the cases only fits Minish Link.
   // Leave it accessible until the first cabinet reaches its stop.
   if(!tiny&&!townRoute.open((dir>0?e.left-12:e.right+12)/16,e.y/16))continue;
   if(room==='h34_1'&&dropletsTraps.blocked((e.left-4)/16,e.y/16))continue;
   const travel=e.move-e.shift;
   if(shelves.some(f=>f!==e&&e.left+travel<f.right&&e.right+travel>f.left))continue;
   return e
  }
 }
 function* push(e){
  const dir=Math.sign(e.move),a=hero.position.clone(),b=e.model.position.x;
  hero.rotation.y=dir*pi/2;cue(hero,'push');sound('bookSlide');
  yield {duration:(tiny?32:16)/60,step(t){
   e.model.position.x=b+dir*t*.5;
   hero.position.x=a.x+dir*t*.5
  }};
  release(hero);
  e.shift+=dir*8;e.left+=dir*8;e.right+=dir*8;mask();
  const s=state();(s.furniture??={})[e.flag]=e.shift;
  if(e.shift===e.move)sound(3);
  if(room==='h34_4')s.leftBridge=shelves.every(f=>f.shift===f.move);
  journeyGoal()
 }
 function prompt(){
  const x=hero.position.x*16,y=hero.position.z*16;
  if(!tiny&&room==='returnTown'&&townRoute.layer()===1)return edge(x,y);
  if(!tiny&&fire&&!state()[fire.key]&&abs(x-fire.e.x)<=16&&y-fire.e.y>=7&&y-fire.e.y<=26)
   return bottleTarget(marker(fire.e.x,fire.e.y,'Douse fire',pour),'either');
  const e=movable(x,y);
  if(e)return marker(e.x+e.shift,e.y,'Push shelf',()=>push(e))
 }
 function tick(dt){
  if(!sequence&&(bonk()||clue()))return true;
  for(const o of smoke){
   o.age=(o.age+dt*.54)%1;
   o.puff.position.set(-o.age*.43+.09*sin(o.age*pi*2),o.age*1.72,.05);
   o.puff.scale.setScalar(.52*sin(pi*o.age))
  }
  if(fire?.model?.visible&&!sequence)fire.model.scale.y=1.14+.11*sin(time*12)+.06*cos(time*21);
  if(sequence||rolling||!shelves.length||gust.active||roadItems.holding||roadItems.spinning)return false;
  const x=hero.position.x*16,y=hero.position.z*16;
  const e=movable(x,y);
  const dir=+(!!(keys.d||keys.arrowright))-+(!!(keys.a||keys.arrowleft));
  if(!e||dir!==Math.sign(e.move)||abs(x-(dir>0?e.left:e.right))>(tiny?4:8)){
   pushing=pushTime=0;return false
  }
  if(pushing!==e){pushing=e;pushTime=0}
  if((pushTime+=dt*60)<12)return false;
  pushing=pushTime=0;begin(push(e));return true
 }
 return {prepare,populate,prompt,locked,gap,rail,ladderBlocked,tick,mayorEntry,maskAt,nextMask}
})();
