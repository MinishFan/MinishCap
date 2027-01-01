'use strict';
const fuserRooms=(()=>{
 const R=fuserRoomsROM;
 const names=['Tingle','Ankle','Knuckle','David Jr.'];
 // Suit and shorts use the USA palette order 71, 74, 73, 72. Shade the
 // shared cloth separately from the face, hands and blue clock pendant.
 const colors=[[0x43c540,0xde2929],[0xde5aef,0xbd00c5],[0x42b5ff,0x1839da],[0xf5f3ed,0xad820f]];
 const outfits=[];
 const percy=()=>dungeon.road.percy??={};
 const siblings=new Set(['field','ranch','trilby','lake']);
 const intro=new Set([0xf2ec4,0xda5c4,0xf618c,0xf62a4,0xf6304,0xf63e4,0xf6504,0xf6564,0xf6584]);
 let lamps=[],disguise,dog,walk,dish;
 function bind(p,e,n){
  Object.assign(p.userData,{fuser:n,rom:e.addr,script:e.script,type:e.type});
  return p
 }
 function* tingle(p){
  const u=p.userData,r=dungeon.road,t=u.type;
  const progress=dungeon.town?.fusions?.cursor?.[u.fuser]||0;
  const left=100-townFusion.total();
  // sub_08064F28 alternates a personal greeting with a remaining-count
  // report. Only the second branch can actually award the trophy.
  const i=u.report?(left>69?4:left>39?5:left>9?6:left>0?7:8):
    progress>=2?3:dungeon.town?.magicBoomerang?2:progress?1:0;
  const id=R.tingle[t][i];
  face(p,hero);yield* townSpeech(p,id>>8,id&255,left);
  if(i===8&&!r.tingleTrophy){
   r.allFusions=r.tingleTrophy=true;
   // Project the whole plinth above Ezlo's beak during the item pose.
   const trophy=asset('TingleTrophy',hero,0,-.91,1.33);
   yield* item(149,trophy.name,undefined,trophy)
  }
  u.report=!u.report;r.tingleTalked=true;saveGame()
 }
 function siblingRecord(id){
  if(!siblings.has(id))return;
  const e=R.roster[id][0],progress=townRoute.progress();
  if(progress<=3||e.type&&!dungeon.road.tingleTalked||e.flags&&!(e.flags&(1<<progress)))return;
  return e
 }
 function sibling(){
  const e=siblingRecord(room);
  if(!e)return;
  const t=e.type;
  const p=bind(roadActor(names[t],'TingleSibling',e,1.39,tingle),e,59+t);
  // AddInteractableWhenBigFuser gates both talking and matching.
  p.userData.approach=()=>!tiny;
  const outfit=outfits[t]??=new Map();
  for(const part of p.children){
   if(part.name!=='suit'&&part.name!=='shorts')continue;
   if(!outfit.has(part.name)){
    const material=part.material.clone();
    material.color.setHex(colors[t][part.name==='suit'?0:1]);
    outfit.set(part.name,material)
   }
   part.material=outfit.get(part.name)
  }
 }
 function* trade(p){
  const r=dungeon.road,remote=!!r.remoteBombs;
  face(p,hero);
  yield* townSpeech(p,31,remote?17:r.tradedBombs?20:14);
  if(yield* roadOptions(['Sure',remote?'Maybe later':'No, thanks'])){
   yield* townSpeech(p,31,remote?19:16)
  }else{
   yield wait(8);r.remoteBombs=!remote;r.tradedBombs=true;
   // BombMinish clears planted bombs on either exchange. No ammo is
   // awarded for switching between the two item behaviours.
   roadItems.reset();
   yield* item(remote?28:8,'ItemBomb');yield wait(8);
   p.rotation.y=pi;yield* townSpeech(p,31,remote?16:19)
  }
  p.rotation.y=0;journeyGoal()
 }
 function* cutaway(p){
  const from=room,here=hero.position.clone(),loc=p.position.clone(),angle=hero.rotation.y;
  const e=R.belari,addr=p.userData.rom;
  let speaker;
  yield* fadeTo('belari',e.x,e.y,()=>{
   hero.visible=false;
   speaker=actor('Belari','ForestMinish',e.x,e.y,1.34);speaker.userData.rom=e.addr
  });
  yield wait(60);yield* townSpeech(speaker,14,5);yield wait(120);
  yield* fadeTo(from,here.x*16,here.z*16,()=>{
   populateJourney();hero.rotation.y=angle;
   speaker=people.find(o=>o.userData.rom===addr);
   if(speaker)speaker.position.copy(loc)
  });
  return speaker
 }
 function* poet(p){
  const s=percy(),t=p.userData.type2;
  face(p,hero);
  if(t===0){
   yield* townSpeech(p,35,townFusion.done(33)?16:s.spoken?13:12);s.spoken=true
  }else if(t===2){
   yield* townSpeech(p,35,17);yield wait(15)
  }else{
   yield* townSpeech(p,35,18);
   if(t===4&&!s.paid){
    yield* townSpeech(p,35,21);s.paid=true;townFusion.claim(33);
    if(dungeon.allFigurines){
     creditRupees(100);yield* item(88,'ItemRupeeSilver')
    }else yield* reward(63,100);
    yield wait(45)
   }
  }
  p.rotation.y=0;journeyGoal()
 }
 function* impostor(p){
  const s=percy();face(p,hero);
  if(p===disguise){
   yield* townSpeech(p,35,s.hint&&dungeon.wild?.boots?3:2);s.hint=true
  }else{
   yield* townSpeech(p,35,4);
   if(!s.rescued){
    s.rescued=true;creditRupees(50);
    yield* item(87,'ItemRupeeSilver')
   }
  }
  p.rotation.y=0;journeyGoal()
 }
 function houseGuest(e){
  if(e.subtype===58){
   const p=bind(roadActor('Percy','FestivalPercy',e,1.58,poet),e,65);
   p.userData.type2=e.type2
  }else if(e.subtype===6)disguise=roadActor('Woman','FestivalTown11',e,1.58,impostor);
  else roadActor('Moblin Lady','EnemyMoblinSpear',e,1.56,impostor)
 }
 function* reveal(){
  dest=null;
  retireActor(disguise);disguise=null;
  burst('leaf',7.5,1,5.5,2);
  houseGuest(R.roster.h34_8.find(e=>e.script==='MoblinLady'));
  yield wait(60);sound(3);percy().revealed=true;yield wait(30);journeyGoal()
 }
 function stockwell(){
  townRoute.installJar(R.entities.h34_20.find(o=>o.subtype===56));
  const e=R.entities.h34_20.find(o=>o.script==='ShopwellsDog');
  dog=bind(wildTown.animal(e,'Dog'),e,112);
  npc(dog,function*(){
   face(dog,hero);
   const id=R.dog[tiny?1:0];
   yield* townSpeech(dog,id>>8,id&255);
   dog.rotation.y=0;dog.userData.spoken=true;journeyGoal()
  });
  if(!tiny&&!dungeon.road.dogBottle)walk={frames:0};
  if(dungeon.town?.dogFood&&!dungeon.road.dogBottle){
   const bowl=R.roster.h34_20[0];
   dish=bottleTarget(roadPoint('Fill the dog dish',bowl.x,bowl.y,feed),'food');
   dish.userData.rom=bowl.addr;dish.visible=!tiny
  }
 }
 function* feed(){
  if(tiny||!dungeon.town?.dogFood||dungeon.road.dogBottle)return;
  // cutsceneMiscObject.c type 6 queues PLAYER_EMPTYBOTTLE, removes
  // the single-use interaction, then creates ITEM_BOTTLE1 once.
  dish.visible=false;walk=null;
  const bottle=asset('ItemBottle',hero,0,.54,.72,.92);
  yield {...wait(24),step(t){bottle.rotation.z=2.28*sin(pi*t)}};
  bottle.removeFromParent();face(dog,dish);sound(3);
  retireActor(dish);dish=null;
  dungeon.town.dogFood=false;dungeon.road.dogBottle=true;
  yield* item(32,'ItemBottle');yield wait(60);journeyGoal()
 }
 function populate(){
  lamps=[];disguise=dog=walk=dish=null;
  if(room==='smith'&&visitingHome()&&smith)smith.userData.rom=0xf2ec4;
  // Reuse story actors after their own scene scripts have determined
  // which location is active, including Siroc's two possible neighbours.
  for(const p of people){
   const addr=p.userData.rom;
   if(intro.has(addr))p.userData.fuser=addr===0xda5c4?72:addr===0xf2ec4?1:townFusion.identify({addr})
  }
  sibling();
  if(room==='belari'&&townFusion.done(28)){
   const p=people.find(o=>o.userData.rom===0xdb3a0);
   if(p)npc(p,()=>trade(p))
  }
  if(room==='h34_20')stockwell();
  if(room==='h36_17'&&!townFusion.done(33))houseGuest(R.roster[room][0]);
  if(room==='woodCenter'&&townFusion.done(33)&&!percy().rescued)houseGuest(R.roster[room][0]);
  if(room==='h34_8'&&townFusion.done(33)){
   const s=percy(),rows=R.roster[room];
   const list=s.rescued?(s.paid?0xf2798:0xf27d8):s.revealed?0xf2758:0xf2718;
   for(const e of rows.filter(e=>e.list===list)){
    if(e.kind==='npc')houseGuest(e);
    else if(e.kind==='manager'){
     const x=e.x/16,z=e.y/16;
     const lamp=group(active,x,groundHeight(x,z),z);
     shrineModel('ObjDungeonStandLamp',lamp,0,0,.89,.83,.89);
     palaceArt.lampRim(0,0,0,1.05,false,lamp);
     const fire=shrineFire(lamp,0,.76,0,1.18);fire.visible=!!s.revealed;
     lamps.push({e,x,z,fire})
    }
   }
  }
 }
 function update(dt){
  if(room==='h34_8'&&disguise){
   const p=hero.position,a=hero.rotation.y,x=p.x+.76*sin(a),z=p.z+.76*cos(a);
   if(dungeon.temple?.lantern&&dungeon.temple.lit){
    for(const t of lamps)if(!t.fire.visible&&hypot(t.x-x,t.z-z)<1.06){
     t.fire.visible=true;sound('lift');objective(false)
    }
   }
   if(percy().hint&&dungeon.wild?.boots&&lamps.length===2&&lamps.every(t=>t.fire.visible)){
    begin(reveal());return true
   }
  }
  if(room==='h34_20'&&townRoute.updatePots(dt))return true;
  if(room==='h34_20'&&dish) dish.visible=!tiny&&!dungeon.road.dogBottle;
  if(room==='h34_20'&&walk){
   // script_ShopwellsDog starts at (104,72) and runs at one pixel/frame.
   const old=walk.frames;walk.frames+=60*dt;
   if(old<30&&walk.frames>=30)sound('lift');
   const t=Math.min(1,Math.max(0,(walk.frames-30)/hypot(34,18)));
   const x=(104+34*t)/16,z=(72+18*t)/16;
   if(t>0&&wildTown.touchesLink(dog,x,z)){walk.frames=Math.max(30,old);return}
   dog.position.set(x,groundHeight(x,z)+.04,z);
   if(t>0&&t<1)dog.rotation.y=Math.atan2(34,18);
   if(t===1){dog.rotation.y=0;walk=null}
  }
 }
 function transfer(x,y){
  const e=R.exits[room];
  if(!e||tiny)return;
  if(room==='woodCenter'&&!townFusion.done(33))return;
  // The door itself is solid (tile 160). Only the north approach
  // probes past the sill. The 20-pixel return landing must stay clear.
  if(room==='lake'||room==='woodCenter'){
   if(cos(hero.rotation.y)<0&&y>=e.y+8&&roadContact(e,x,y-8))return e
  }else if(roadContact(e,x,y))return e
 }
 function objective(save){
  let x=120,y=H*16-4,label='Return to the entrance';
  if(room==='h34_20'){
   if(tiny){
    if(!townFusion.done(81)&&dog?.userData.willing!==false&&!dog?.userData.spoken){
     x=dog.position.x*16;y=dog.position.z*16;label='Talk to the dog as a Minish'
    }else{
     const jar=townRoute.portals()[0];
     x=jar.x;y=jar.y;label='Grow at the pot'
    }
   }else if(dungeon.town?.dogFood&&!dungeon.road.dogBottle){
    const bowl=R.roster.h34_20[0];x=bowl.x;y=bowl.y;label='Fill the dog dish'
   }
  }else if(room==='h34_8'&&townFusion.done(33)){
   const s=percy(),lamp=lamps.find(t=>!t.fire.visible);
   if(!s.hint){y=88;label='Talk to the woman'}
   else if(!s.revealed&&lamp&&dungeon.wild?.boots&&dungeon.temple?.lantern){
    x=lamp.e.x;y=lamp.e.y;label='Light both lamps with the Flame Lantern'
   }else if(s.revealed&&!s.rescued){y=88;label='Talk to the Moblin Lady'}
   else if(s.rescued&&!s.paid&&people.some(p=>p.userData.fuser===65)){y=88;label='Speak to Percy'}
  }else if(room==='h36_17'&&!townFusion.done(33)&&townRoute.progress()>=4){
   y=88;label='Meet Percy and fuse Kinstones'
  }
  goal={label,x:x/16,z:y/16,r:0,auto:false};hud();if(save)saveGame()
 }
 function prepare(id){
  if(id==='westernWood'&&!townFusion.done(33))roadTiles(R.forest)
 }
 function floor(id,tools){
  if(id==='h36_17')return roadSurfaces('heartTree',tools,id);
  const {top,skirt}=tools;
  const tint=id==='h34_8'?0xffdba9:0xf9e4b7;
  wildArt.boards(top,id,1.45,1.3,13.55,H-1.6,tint,[[3.65,2.4],[12,2.4]]);
  for(const x of [1.45,13.55])skirt('wood',x,1.3,x,H-1.6,-.52,0,tint);
  for(const z of [1.3,H-1.6])skirt('wood',1.45,z,13.55,z,-.52,0,tint);
  top('wood',7,H-1.6,8,H,0,0xffde9d);
  top('ceramic',6,H-3,9,H-2,.01,0xffe6ba);
  if(id==='h34_20'){
   top('paving',2,2,8,6,.01,0xffca51);
   top('rug',2.12,2.12,7.88,5.88,.018,0xfff9f4,3,[0,0,1,1])
  }else top('earth',2,5.5,5.22,8.94,.014,0xeead70);
  return true
 }
 function art(id){
  const put=roadModel;
  if(id==='westernWood'){
   if(!townFusion.done(33))for(const e of R.forest){
    if(e.layer===2&&e.type>=508)put('RiverTree',e.x+.5,e.y+.8,1.89,2.43,2.23,-.03,e.x*.76)
   }
   return
  }
  if(id==='trilby')return populateCrenelTree(R.exits[id],true);
  if(id==='woodCenter'||id==='lake'){
   const e=R.exits[id],x=e.x/16,z=e.y/16;
   if(id==='woodCenter'){
    put('BdUlrira',x,z-1.25,4.4,3.3,3.66,-.08);
    if(!townFusion.done(33))put('ObjClosedDoor',x,z+.39,1.53,1.48,.22)
   }
   put('PanelUpstairs',x,z+.65,1.55,.085,.73,-.032);
   return
  }
  // Both writers' bookcases and Stockwell's crates sit on the same
  // object anchors as their footprints. The cabinets fill the gaps.
  if(id==='h36_17')buildRoadArt('heartTree');
  for(const e of R.entities[id])if(e.kind==='object'&&e.subtype===77){
   const x=e.x/16,z=e.y/16;
   if(e.type===0)put('TownLibrary',x,z,2.95,1.94,.94);
   if(e.type===1)put('ObjWoodenBox',x,z,.94,.92,.94);
   if(e.type===3)put('HomeShelf',x,z,1.45,1.08,.94)
  }
  for(const x of indoorFurniture.cabinets[id]||[])put('TownLibrary',x/16,2.5,1.46,1.56,.94);
  if(id==='h36_17'){
   put('HomeTable',7.5,4,2.92,1.1,1.9);
   // The supplied table includes a tea set above the wooden surface.
   put('TownLedger',6.82,4.03,.89,.16,.68,.617,-.23);
   put('TownEnvelope',7,4.01,.39,.04,.3,.777,.14);
   for(const x of [5.5,9.5]){
    put('HomeSeat',x,4,.91,.53,.91);
    put('ObjDungeonStandLamp',x,2.5,.74,.98,.74);
    palaceArt.lampRim(x,2.5,groundBase(x,2.5),1.15);
    shrineFire(active,x,.83,2.5,.89)
   }
   return
  }
  // A deep oak back rail frames Percy's books. Stockwell's lake house
  // has a lighter finish. Short posts mark the single south doorway.
  const timber=id==='h34_8'?0xecab76:0xf9e4b7;
  const wall=(x,z,w,h,angle=0)=>finishHomeWall(put('HomeWall',x,z,w,h,.5,-.05,angle,timber));
  const post=(x,z,h)=>shadeCavernWall(put('WoodFenceSingle',x,z,.49,h,.49,-.04,0,timber));
  wall(7.5,1.53,11.54,2.38);
  for(const s of [-1,1]){
   const x=7.5+s*5.79;
   wall(x,H/2-.055,H-3.17,1.28,-s*pi/2);
   wall(7.5+s*3.34,H-1.64,4.9,.54,pi);
   post(x,1.53,2.51);post(x,H-1.64,1.33);post(7.5+s*.77,H-1.64,.72);
   wall(7.5+s*.77,H-.96,1.82,.3,-s*pi/2)
  }
  put('Drawer',12,2.44,1.93,1.26,1.08);
  shrineBeacon(12.49,2.34,1.3);
  if(id==='h34_8'){
   // The drawer projects another half tile at the west end only.
   // Leave the narrow lane along the wall and the east corner open.
   put('Drawer',3.75,2.43,2.46,.99,1.09);
   put('MarketTable',3.25,3.24,1.47,.37,.48);
   put('TownBook',3.52,3.24,.55,.13,.34,.37,-.08);
   lightCandle(put('TownCandle',3.13,2.43,.33,.62,.32,1.04));
   put('TownEnvelope',11.99,2.34,.45,.06,.39,1.26,.27);
   put('TownLedger',4.2,2.41,.7,.25,.49,1);
   put('HomeTable',11.5,6,2.95,1.13,1.9);
   put('HomeSeat',11.5,4.5,.91,.53,.91);
   put('HomeSeat',12,7.5,.91,.53,.91);
   // The two end posts leave a walkable side opening into the straw.
   for(let i=0;i<6;i++)shadeCavernWall(put('WoodFenceSingle',2.25+i*.5,5.25,.5,.61,.46));
   for(const z of [5.5,8.5])shadeCavernWall(put('WoodFenceSingle',5.25,z,.44,.68,.89));
   // Keep the straw in the pen, clear of the disguised guest at (120,88).
   for(const [x,z] of [[3,6.41],[4,8.1],[4.28,6.77]])put('LAGrassSingle',x,z,1.52,.105,1.19,.02,.4,0xffd24b)
  }else{
   put('ObjBed2',3,3.25,1.94,1.48,2.49,.023);
   put('HomeShelf',10,2.44,1.99,1.71,1.08);
   put('TownPlant',10.46,2.39,.65,.79,.64,1.71);
   put('TownBook',9.6,2.36,.74,.19,.59,1.71,0,0xe98151);
   // The bowl's low rim leaves the dog visible at the end of its walk.
   put('HomeBucket',9.5,5.5,.85,.31,.85,.012);
   put('ObjWoodenBox',10.5,5.5,.91,.73,.92)
  }
 }
 heartRooms.register({...R,hosts:['trilby','lake','woodCenter','westernWood'],transfer,update,prepare,floor,art,objective,
  labels:{h36_17:['Percy’s Treehouse','TRILBY HIGHLANDS',7],h34_8:['Percy’s House','WESTERN WOOD',7],
   h34_20:['Stockwell’s House','LAKE HYLIA',7]}});
 return {populate,cutaway,siblingRecord}
})();
