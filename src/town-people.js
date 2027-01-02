'use strict';
// Add the seller, listener and greeting tracks to the upper body only.
// The ROM still drives every root, floor, facing direction and contact.
const townCastMotion=(()=>{
 const town=/^(?:returnTown|dojo\d*|ranch(?:House|East)?|shoeShop|shoeBench|syrup|h(?:3[2-6]|40|45|46|48)_\d+|fuse(?:Crack|House)\d+)$/;
 const visitors=/^(?:WindTribespeople|Talon|Malon|Dampe|Carpenter|Mutoh|Farmer|Goron|Percy|Siroc|Gregal)/;
 function applies(o){
  if(room==='town'||!o.userData.character||!o.animation)return false;
  const {key}=o.animation;
  if(key==='CastleGuard'||key==='Zelda'||key==='BusinessScrub'||key==='Vaati')return false;
  return town.test(room)||visitors.test(o.userData.script)||key==='NpcQuadrupletGreen'||key==='TingleSibling'||
   key==='NpcFox'||key==='TownDog'||key.startsWith('TownCat')||
   key==='NpcGhost'||key==='NpcDanpei'||key==='NpcGreatFairy'
 }

 // The same mesh stands in for more than one person. Dye only the
 // separate clothing shapes. Keep faces, eyes, hair and paws untouched.
 // Allocate the material slots once at startup, outside room RNG streams.
 const colors={
  'Pita':0xffc990,'Mama':0x99deff,'Emma':0xf6baff,'Stamp':0xa9d1ff,
  'LibrarianLeft':0x81efff,'LibrarianLeftWithQuest':0x81efff,'LibrarianRight':0xf2c8a4,
  'Stockwell':0xffe6a3,'Wheaton':0xffb287,'MutohInMill':0x9ecfff,'Carlov2':0xffbd8f,
  'Carlov':0x88eccc,'CarlovGame':0x88eccc,'Simon':0xc3acff,'Marcy':0xffbcd8,
  'DogPersonInCatHouse':0xb2d5ff,'TownspersonInDogHouse':0xb2d5ff,
  'CatPerson':0xe1bcff,'CatPersonTalkingToDogPerson':0xe1bcff,
  'Wind Tribe':0x8ddafd,'Caprice':0xa4dbff,'Hailey':0xd9b5ff,'Siroc':0x91e5ff,
  'Gale':0xbef2fd,'Strato':0xa0e3ff,'Gregal':0xa7befc,
  'h45_0':0xfad578,'h45_1':0xfe9bca,'h45_2':0x77d6fe,'h45_3':0xffa471,'h45_4':0xc684ff,
  'fuseHouse32':0xffa187,'fuseHouse33':0xffdc5d,'fuseHouse34':0xb0f473,'fuseHouse36':0x7fe2ff
 };
 const cloth=new Map(Object.keys(colors).map(k=>[k,{target:new T.MeshStandardMaterial()}]));
 function costume(o,a){
  const {script,name}=o.userData;
  const key=a.key==='ForestMinish'?room:cloth.has(script)?script:room.startsWith('h48_')?name:null;
  const slot=cloth.get(key);
  if(!slot)return;
  const shape=a.key==='ForestMinish'?'leaf_coat':a.key==='NpcDrWrite'?'jacket_low__MI_body':'body_low__MI_body';
  const mesh=o.children.find(m=>m.isSkinnedMesh&&m.name===shape);
  if(!mesh)return;
  if(!slot.source){
   slot.source=mesh.material;
   slot.target.copy(mesh.material);
   slot.target.color.multiply(new T.Color(colors[key]))
  }
  if(mesh.material===slot.source)mesh.material=slot.target
 }

 const decoded=new WeakMap();
 function prepare(o,a){
  costume(o,a);
  const joints=Object.fromEntries(a.bones.map(b=>[b.name,b]));
  const seed=(o.userData.rom||Math.round(o.position.x*116+o.position.z*207))%179;
  const s=a.townPose={joints,seed,time:seed,look:0,nod:0,gesture:0,elapsed:0};
  const source=a.key==='TingleSibling'?'NpcQuadrupletGreen':a.key.startsWith('Oracle')?'NpcMarin':a.key;
  const spec=townCastClips[source];
  if(spec){
   if(!decoded.has(spec)){
    const clip={...spec};decodeMotion(clip);decoded.set(spec,clip)
   }
   s.clip=decoded.get(spec);
   // n_hara supplies the source/destination scale ratio on export.
   // Discard its sampled transform so neither hip nor foot can shift.
   s.upper=spec.joints.map(k=>k==='n_hara'?
    {position:new V(),quaternion:new T.Quaternion(),scale:new V(1,1,1)}:joints[k])
  }
  return s
 }
 function gesture(o,a,s,dt,speaking){
  // The right librarian's desk leaves no space for an outstretched hand.
  if(!s.clip||o.userData.script==='LibrarianRight')return;
  const {clip}=s;
  const child=a.key.startsWith('FestivalKid'),clock=dt*60;
  // Give children a short shared greeting, then let them settle at
  // different times. Hand gestures stop between speakers.
  const wave=child&&!speaking&&s.time%346<clip.frames&&s.near;
  const start=speaking||wave;
  if(start&&!s.playing)s.elapsed=0;
  s.playing=start;
  s.elapsed+=clock;
  const span=child?clip.frames:clip.frames*1.35;
  const playing=start&&s.elapsed<span;
  s.gesture=Math.max(0,Math.min(1,s.gesture+(playing?clock/10:-clock/14)));
  if(s.gesture<=0)return;
  const amount=child?.74:a.key==='NpcFox'?.87:a.key==='NpcDrWrite'?.44:.64;
  const frame=s.elapsed*(child?1:.74);
  sampleJoints(s.upper,clip,clip.loop?frame%clip.frames:Math.min(clip.frames,frame),
   amount*s.gesture*s.gesture*(3-2*s.gesture),0)
 }
 function pose(o,a,dt,speed,speaker){
  if(!applies(o))return;
  const s=a.townPose||prepare(o,a),b=s.joints;
  s.time+=dt*60;
  if(a.key.startsWith('Oracle')&&oracleMotion(o,a,s,dt,speed,speaker))return;
  const sibling=a.key==='TingleSibling';
  if(sibling){
   if(tingleFusion.pose(o,a,dt))return;
   // script_TingleSiblings polls a 40-pixel square every 16 ticks.
   s.poll=(s.poll||0)-dt*60;
   if(!sequence&&s.poll<=0){
    s.poll=16;
    const x=Math.floor(hero.position.x*16)-o.position.x*16;
    const z=Math.floor(hero.position.z*16)-o.position.z*16;
    if(hero.visible&&!tiny&&onHeroLevel(o.position.y)&&abs(x)<=40&&abs(z)<=40&&(x||z)){
     o.rotation.y=Math.round(Math.atan2(x,z)*4/pi)*pi/4
    }
   }
  }
  // Do not play over the sleeping pose, trainer demonstrations, cat
  // swipes, Cucco flights or cutscene cues. The mixing loop keeps its
  // own arm timing while Syrup looks down into the cauldron.
  const mixing=a.key==='NpcSyrup'&&a.name==='mix';
  // Keep the seated elder's chair and head clear of the back wall.
  if(a.fade>0||a.cue&&!mixing||o.userData.script==='GregalSick'||a.key==='NpcGrandpaUlrira')return;
  const t=s.time,speaking=speaker===o,moving=speed>.05;
  const dx=hero.position.x-o.position.x,dz=hero.position.z-o.position.z;
  const localX=dx*cos(o.rotation.y)-dz*sin(o.rotation.y);
  const localZ=dx*sin(o.rotation.y)+dz*cos(o.rotation.y);
  const range=dx*dx+dz*dz;
  const close=hero.visible&&(!sibling||!tiny)&&range<13&&range>.008&&localZ>-.1&&
   abs(hero.position.y-o.position.y)<.48;
  s.near=close;
  const yaw=close?Math.max(-.55,Math.min(.55,Math.atan2(localX,localZ))):0;
  const look=moving?0:yaw;
  const ease=1-Math.exp(-dt*8);
  s.look+=(look-s.look)*ease;
  s.nod+=((speaking?1:0)-s.nod)*ease;
  if(!moving)gesture(o,a,s,dt,speaking);
  else{s.gesture=0;s.playing=false}
  if(a.key==='NpcFox'){
   const dog=o.userData.animal?.kind==='Dog',alert=close||speaking;
   const wag=dog?(alert?.45:.21)*sin(t*(alert?.32:.17)):.23*sin(t*.09);
   b.tail_a.rotateY(wag);
   b.tail_b.rotateY(wag*.53);
   b.tail_c.rotateY(.24*sin(t*(dog?.19:.106)-1));
   const flick=Math.max(0,1-abs(t%127-8)/8);
   b.ear_L_a.rotateX(flick*.46);
   b.ear_R_a.rotateX(-Math.max(0,1-abs((t+4)%127-8)/8)*.36);
   b.head.rotateX(s.look*.94);
   b.head.rotateY(dog&&alert?.18*sin(t*.08):.06*sin(t*.07));
   return
  }
  if(a.key==='TownDog'||a.key.startsWith('TownCat')){
   b.head.rotateX(s.look*.65);
   if(speaking)b.head.rotateZ(.06*sin(t*.17));
   return
  }
  if(a.key==='TownHorse'){
   b.head.rotateY(s.look*.67);
   b.head.rotateX(.13*sin(t*.063)+.12*s.nod);
   b.tail.rotateZ(.44*sin(t*.129)*Math.max(0,sin(t*.041)));
   return
  }
  if(!b.head)return;
  // LA and EOW Hylian head joints use local X for yaw and -Z for pitch.
  if(a.key==='NpcCucco'||a.key==='NpcBirdOrange'){
   const peck=moving||speaking?0:Math.max(0,1-abs(t%111-19)/19);
   const dip=peck*(.64+.36*cos((t%111-19)*.36));
   b.neck?.rotateZ(-.46*dip);
   b.head.rotateZ(-.53*dip);
   b.head.rotateX(.94*s.look+.22*sin(t*.095));
   b.tail?.rotateY(.18*sin(t*.15));
   return
  }
  if(moving)return;
  if(a.key==='Rem'){
   // His long moustache already rests just above the counter.
   // Turn toward a customer with the chin slightly raised.
   b.head.rotateX(s.look*.68);
   b.head.rotateZ(.055*s.nod);
   return
  }
  const idle=.10*sin(t*.033)*Math.max(0,sin(t*.016));
  const nod=s.nod*(.065+.072*sin(t*.16))+.022*sin(t*.063);
  b.head.rotateX(s.look*.82+idle*(close?.15:1));
  b.head.rotateZ(-nod+(mixing?-.12:0));
  b.head.rotateY(.055*sin(t*.078)*(s.nod+.25));
  if(a.key==='NpcToolShopkeeper'){
   // A small bow at the sale counter. Do not move the counter or the
   // item anchor while Link carries a product.
   b.spine_b.rotateZ(-s.nod*(.07+.045*sin(t*.097)))
  }
 }
 return {applies,pose}
})();

// Hyrule Town, HouseInteriors 1–4, TownMinishHoles and MinishRafters.
// All placements use USA room records, including delayed NPCStruct entries.
// The sprite's direction only changes the rig. The base stays in ROM pixels.
const townPeople=(()=>{
 const db=townPeopleData;
 const state=()=>dungeon.town??={};
 const level=()=>Math.min(5,Math.max(2,townRoute.progress()));
 const macro=()=>townRoute.macro(room);
 const recipe={
  Mayor:['NpcTarin','Hagen'], Stamp:['NpcDrWrite','Stamp'], Marcy:['FestivalTown10','Marcy'],
  Sturgeon:['NpcGrandpaUlrira','Sturgeon'], LibraryVisitor:['FestivalTown0','Townsperson'],
  LibrarianLeft:['FestivalTown10','Librarian'], LibrarianRight:['FestivalTown11','Librarian'],
  LibrarianLeftWithQuest:['FestivalTown10','Librarian'], Emma:['FestivalTown7','Emma'],
  // Match Malon's shoulder height, allowing for the ponytail, curl and buns.
  Din:['OracleDin','Din',1.74], Nayru:['OracleNayru','Nayru',1.56], Farore:['OracleFarore','Farore',1.42],
  WindTribespeopleVisitor:['FestivalStoryteller','Stranger'], DrLeft:['NpcDrWrite','Dr. Left'],
  TownspersonInDogHouse:['FestivalTown8','Romio'], DogPersonInCatHouse:['FestivalTown8','Romio'],
  CatPerson:['FestivalTown11','Julietta'], CatPersonTalkingToDogPerson:['FestivalTown11','Julietta'],
  Mama:['FestivalTown6','Mama'], HurdyGurdyMan:['FestivalBeedle','Hurdy-Gurdy Man'],
  Stockwell:['NpcToolShopkeeper','Stockwell'], Wheaton:['MasterSmith','Wheaton'], Pita:['FestivalTown10','Pita'],
  Simon:['FestivalStoryteller','Simon'], Carlov:['NpcGameShopOwner','Borlov'],
  CarlovGame:['NpcGameShopOwner','Borlov'], Carlov2:['NpcTarin','Carlov'],
  MutohInMill:['MasterSmith','Mutoh'], Librari:['Gentari','Librari',1.45],
  ForestMinish3:['ForestMinish','Forest Minish',1.18], SmallTownMinish:['ForestMinish','Town Minish',.29],
  AnjuInside:['FestivalPina','Anju']
 };
 const townSkins={0:0,3:4,5:5,7:7,8:8,9:10,13:8,14:11,16:6,20:13};
 let walker,shop,books,rafters,bindings,boundSize,children,looseBook,pen;
 function enabled(e){
  if(/^(Din|Farore|Nayru)/.test(e.script)&&typeof townRent!=='undefined')return townRent.visible(e);
  const n=level(),progress=townRoute.progress(),s=state(),quest=s.libraryQuest&&!s.flippers;
  if(e.flags!=null)return !!(e.flags&(1<<progress));
  if(!e.conditional)return true;
  switch(e.list){
   case 0xd6340:return !!s.marcy;
   case 0xd6578:return !s.flippers;
   case 0xd6558:return !!s.flippers;
   case 0xd66f4:return !(quest&&s.jotori);
   case 0xd6734:return !!(quest&&s.jotori);
   case 0xd6714:return n>4;
   case 0xd6bf4:return n>=4&&!s.eastHouse&&!s.westHouse;
   // Late children move to the inn, school, Romio's, Julietta's and
   // Simon's. HouseInteriors1–3 use the full global progression value.
   case 0xd6924:case 0xd71a0:case 0xd71f0:return progress>=8;
   case 0xf23bc:case 0xf2600:case 0xf5dd0:return progress>=8;
   case 0xd7038:case 0xd71d0:return progress<8;
   case 0xd7140:return progress===6;
   case 0xd7170:return progress===7;
   case 0xf1c68:return !s.gloveHint;
   case 0xf1c88:return !!s.gloveHint;
   case 0xf236c:return !quest;
   case 0xf238c:return !!quest;
   case 0xf2570:return progress===2||progress===4||progress===5&&!quest&&!s.flippers;
   case 0xf2590:return progress>5||progress===5&&!!s.flippers;
   case 0xf5f38:return n>4;
   case 0xf5f58:return true;
   case 0xf3260:return !!dungeon.flame?.cane;
   case 0xdb4a0:return !s.mayorHint||s.flippers||s.book===59||s.booksReturned===3;
   case 0xdb4d0:return !!s.mayorHint&&!s.flippers&&s.book!==59&&s.booksReturned!==3;
   case 0xdb820:return !!quest;
   case 0xdba08:return !!s.flippers||s.booksReturned!==3;
   default:return false
  }
 }
 function actorFor(e){
  const t=e.type,id=e.type2&255,key=e.script;
  if(key==='Phonograph'||key==='CarlovChest')return null;
  if(!key&&(e.subtype===44||e.subtype===53))return wildTown.animal(e,e.subtype===44?'Cat':'Dog');
  let art=recipe[key]||recipe[key?.match(/^(Din|Farore|Nayru)/)?.[0]],face=0;
  if(key==='Teachers')art=[t?'FestivalTown6':'FestivalStoryteller','Teacher'];
  if(key==='SittingPerson')art=['FestivalTown'+[4,11,8][id],'Guest',1.32];
  if(key==='CarpenterOutsideTown')art=[['FestivalBrocco','FestivalTown2',null,'FestivalTown4'][t],'Carpenter'];
  if(key?.startsWith('Kid'))art=['FestivalKid'+[0,4,6,7,8,4,6,7,8][t],'Child',1.05];
  if(key?.startsWith('TownMinish')||!key&&e.subtype===3){
   art=[e.subtype===3?'ForestMinish':t===3?'Festari':'ForestMinish',
    e.subtype===3?'Forest Minish':id===0?'Jotori':'Town Minish',1.21];
   face=pi-(e.type2>>8&3)*pi/2
  }
  if(!art&&townSkins[t]!=null&&key)art=['FestivalTown'+townSkins[t],'Townsperson'];
  if(!art)return null;
  const p=townPerson(e,art[0],art[1],art[2]??1.5,face);
  // The travelling Tarin rig includes a full backpack. Hagen's chair
  // sits directly behind him, so use the same indoor skin as Talon.
  if(key==='Mayor')for(const part of p.children)if(/^(backpack|strap)_/.test(part.name))part.visible=false;
  if(key==='CafeGuy')walker={p,x:40};
  if(key==='KidInn')children.push({p,time:0});
  return p
 }
 // Shrinking on a pot happens without reloading the room. Keep the
 // resident and each visual item in place, swap just its interaction.
 function interact(p,action,when=()=>!tiny,solid=false){
  bindings.push({p,action,when,solid})
 }
 function resize(){
  if(!bindings)return;
  boundSize=tiny;
  if(shop?.selected&&tiny)putBack();
  for(const {p,action,when,solid} of bindings){
   const enabled=when();
   npc(p,enabled?action:null);
   if(p.userData.script==='SmallTownMinish')p.visible=enabled;
   if(!solid)continue;
   const index=journeyLocks.indexOf(p);
   // Shrinking changes who can speak to Link. Only a resident who
   // actually disappears should also lose their physical footprint.
   if(p.visible&&index<0)journeyLocks.push(p);
   if(!p.visible&&index>=0)journeyLocks.splice(index,1)
  }
 }
 function* speak(p,g,n,...args){
  // The door script keeps choices separate. Do not pause on a blank page
  // for strings made up exclusively of response labels (e.g. TEXT_HAPPY_HEARTH 02).
  for(const page of townSpeech(p,g,n,...args))if(page.html.replace(/<[^>]*>/g,'').trim())yield page
 }
 function* byId(p,id){yield* speak(p,id>>8,id&255)}
 function* entry(p,row){
  const [op,key,first,next]=row;
  const flags=key>>12===1?(dungeon.road.townFlags??={}):townVisit.flags;
  const second=op===6?!tiny:op===4?(key===0x4046&&state().flippers||key===0x2029&&state().bookHint):
   (op===2||op===3)&&flags[key];
  if(op===2)flags[key]=true;
  if(op===3)flags[key]=!flags[key];
  yield* speak(p,...(second?next:first));
  if(op===2||op===3&&key>>12===1)saveGame()
 }
 function* talk(p,e){
  const n=level(),s=state(),key=e.script,t=e.type,id=e.type2&255;
  if(/^(Din|Farore|Nayru)/.test(key)&&typeof townRent!=='undefined')return yield* townRent.oracle(p,e);
  if(e.subtype===53&&!key)return yield* byId(p,db.dog[tiny?s.libraryQuest&&!s.flippers?(s.fireOut?2:1):3:4]);
  if(e.subtype===44&&!key)return yield* speak(p,78,tiny?24:23);
  if(key==='ForestMinish3'){
   const i=s.flippers?(s.metAfter?3:2):s.libraryQuest?1:0;
   yield* byId(p,db.lake[i]);
   if(s.flippers)s.metAfter=true;
   s.libraryQuest=true;journeyGoal();return
  }
  if(!key&&e.subtype===3)return yield* entry(p,db.forest[id]);
  if(key==='TownMinish4'||key==='TownMinish5'){
   if(s.cabinMarked)return yield* speak(p,76,key==='TownMinish4'?22:21);
   const other=townVisit.actors.get(key==='TownMinish4'?'TownMinish5':'TownMinish4');
   yield wait(10);yield* speak(p,76,7);face(other,p);yield* speak(p,76,8);
   face(other,hero);yield* speak(p,76,9);s.cabinMarked=true;
   yield {speaker:'Map of Hyrule',html:mapGraphic(true,'cabin'),id:'map'};
   journeyGoal();return
  }
  if(key.startsWith('TownMinish'))return yield* minish(p,id);
  const progress=Math.max(n,townRoute.progress());
  if(key.startsWith('Kid'))return yield* entry(p,db.kid[t][progress]);
  switch(key){
   case 'Mayor':{
    const index=n!==5?n:s.flippers?s.mayorAfter?14:13:s.bookHint===3?s.mayorHint?12:11:10;
    yield* entry(p,db.Mayor[index]);
    if(index===11){s.mayorHint=true;journeyGoal()}
    if(index===13){s.mayorAfter=true;saveGame()}
    return
   }
   case 'Stamp':return yield* entry(p,db.Stamp);
   case 'Marcy':
    if(s.issues>=8)return yield* speak(p,64,11);
    if(s.newIssue){s.newIssue=false;yield* speak(p,64,9);saveGame();return}
    if(s.ordered)return yield* speak(p,64,10);
    yield* speak(p,64,4);
    if(!(yield* roadChoice()))return yield* speak(p,64,6);
    if(dungeon.rupees<200)return yield* speak(p,64,8);
    dungeon.rupees-=200;s.ordered=true;hud();saveGame();return yield* speak(p,64,7);
   case 'Mama':case 'WindTribespeopleVisitor':case 'MutohInMill':case 'HurdyGurdyMan':
    return yield* entry(p,db[key][n]);
   case 'Teachers':return yield* entry(p,db.Teachers[t][progress]);
   case 'SittingPerson':return yield* entry(p,db.SittingPerson[id][progress]);
   case 'Sturgeon':return yield* byId(p,db.Sturgeon[s.flippers?2:s.booksReturned===3?1:0]);
   case 'LibrarianRight':return yield* speak(p,73,s.flippers?18:s.libraryQuest?16:15);
   case 'LibrarianLeft':return yield* speak(p,73,18);
   case 'LibrarianLeftWithQuest':return yield* returns(p);
   case 'Librari':return yield* dropletsQuest.librari(p);
   case 'SmallTownMinish':return yield* speak(p,78,s.gloveHint?s.bracelets?30:29:28);
   case 'Emma':return yield* inn(p);
   case 'Din':case 'Nayru':case 'Farore':return yield* speak(p,69,{Din:21,Nayru:19,Farore:20}[key]);
   case 'DrLeft':
    yield* speak(p,77,s.flippers||s.booksReturned>=2?7:s.book===58?15:s.leftTalk?6:5);
    s.leftTalk=true;journeyGoal();return;
   case 'AnjuInside':return yield* speak(p,79,34);
   case 'Stockwell':return shop.selected?yield* checkout():yield* speak(p,44,s.dogFood?34:1);
   case 'Wheaton':return yield* speak(p,60,shop.selected?9:8);
   case 'Pita':return shop.selected?yield* checkout():yield* speak(p,60,7);
   case 'Carlov':return yield* borlov(p);
   case 'CarlovGame':return yield* speak(p,66,s.chestGame?.hard?22:21);
   case 'Carlov2':return yield* trade(p);
   case 'Simon':return yield* townDream.offer(p,speak);
   case 'CarpenterOutsideTown':return yield* speak(p,27,[13,24,35,38][t])
  }
  const row=db.town[t][progress];
  if(row[0]===5)return yield* byId(p,db.catPerson[s.bookHint?s.booksReturned?2:1:0]);
  yield* entry(p,row)
 }
 function* minish(p,id){
  const s=state(),q=s.libraryQuest;
  if(id===0){
   if(!q)return yield* speak(p,74,17);
   if(s.booksReturned!==3){s.jotori=true;yield* speak(p,74,1);journeyGoal();return}
   if(s.flippers||s.jotoriReward)return yield* speak(p,74,s.flippers?19:5);
   yield* speak(p,74,3);
   s.jotoriReward=true;creditRupees(50);
   yield* item(87,'ItemRupeePurple');hud();saveGame();return
  }
  if(id===1)return yield* speak(p,74,q?s.booksReturned===3?12:11:9);
  if(id===7||id===8)return yield* speak(p,75,(id===7?31:34)+(s.flippers?2:q&&!s.bookFell?0:1));
  if(id===9)return yield* speak(p,75,s.clearedDust?38:37);
  if(id===10){
   if(!s.bracelets)s.gloveHint=true;
   yield* speak(p,77,townRoute.progress()>5?14:s.bracelets?s.metAfterGlove?13:12:11);
   s.metAfterGlove=s.bracelets;journeyGoal();return
  }
  yield* entry(p,db.minish[id][level()])
 }
 // Interactable anchors are at the player's standing height. A counter,
 // shelf or lever raises only its visual mesh, keeping reach checks on the
 // appropriate floor even while the model bobs or an item is purchased.
 function anchor(e,name,key,lift=.04,height=.49,reach=1.88){
  const x=e.x/16,z=e.y/16,p=group(active,x,groundHeight(x,z)+.04,z);
  Object.assign(p.userData,{name,rom:e.addr,reach,product:e.type});
  p.display=asset(key,p,0,0,height,lift-.04);
  people.push(p);return p
 }
 // CutsceneOrchestratorAllBooksCollected and SturgeonAllBooksCollected.
 // The librarian calls upstairs; Sturgeon runs to the desk, picks up
 // the three volumes in order and carries them back to the north stairs.
 function* shelve(){
  const e=db.shelve,clerk=townPerson(e,...recipe.Sturgeon,1.5);
  // Book_Action5 positions each volume 4 pixels above its predecessor.
  // Keep the stack in scene coordinates, independent of the actor's scale.
  const stack=group(active);
  const follow=()=>{
   const face=Math.round(2*(pi-clerk.rotation.y)/pi)&3;
   stack.position.copy(clerk.position);
   stack.position.y+=-e.lift[face]/16+.28
  };
  aim={position:new V(6.5,.04,6.5)};sound('libraryStairs');yield wait(30);
  yield* speak(clerk,73,13);
  for(const [i,pos] of e.path.entries()){
   const walk=motion(clerk,pos,3);
   yield {...walk,step(t){walk.step(t);follow()}};
   if(i===5)break;
   yield wait(15);
   if(i>=1&&i<=3){
    clerk.rotation.y=0;sound('lift');follow();
    const o=books[i-1],a=o.position.clone(),b=stack.position.clone();
    a.y=1.03;b.y+=(i-1)/4;
    yield {...wait(15),step(t){
     o.position.lerpVectors(a,b,t);o.position.y+=.36*sin(t*pi)-.99
    }};
    o.visible=false;asset('TownBook',stack,0,0,.22,(i-1)/4)
   }
   if(i===0||i===3||i===4){
    clerk.rotation.y=i===0?pi/2:i===3?-pi/2:pi;
    follow();yield wait(i===3?30:15)
   }
  }
  sound('libraryStairs');stack.removeFromParent();
  for(const book of books)retireActor(book);
  books=[];townVisit.actors.delete(e.script);retireActor(clerk);
  yield wait(15);aim=null;yield wait(30);yield wait(15);sound(3)
 }
 function* returns(p){
  const s=state(),count=s.booksReturned||0;
  if(count===3)return yield* speak(p,73,19);
  if(s.book===57+count){
   yield* speak(p,73,6+count);
   sound(2);
   const o=books[count],a=p.position.clone(),b=o.position.clone();
   // Carry the actual desk mesh from the librarian's hands to the shelf.
   o.visible=true;
   yield {...wait(24),step(t){
    o.position.lerpVectors(a,b,t);o.position.y+=.54*sin(t*pi)
   }};
   s.booksReturned=count+1;s.book=0;
   if(s.booksReturned===3){
    yield* speak(p,73,12);yield* shelve();
    yield* speak(p,73,19)
   }
  }else{
   yield* speak(p,73,s.bookHint?2+count:1);s.bookHint=count+1
  }
  journeyGoal()
 }
 function book(e){
  const s=state(),i=e.type,returned=s.booksReturned||0;
  if(e.type2===3){
   if(!s.jotori||returned===3)return;
   const o=anchor(e,'Library book','TownBook',1.03,.22);
   o.visible=returned>i;books[i]=o;return
  }
  if(!s.libraryQuest||s.flippers||s.book||returned!==i||i===1&&!s.bookFell)return;
  const drop=s.fallen??={};
  const pos={...e,y:e.y+(drop[i]&&i!==1?48:0)};
  const o=anchor(pos,'Library book','TownBook',.06,.27,drop[i]?1.8:1);
  o.userData.prompt=()=>drop[i]||i===1?'Pick up book':'Push book';
  o.position.y=drop[i]?.04:i===1?(e.y+16)/16:2.06;
  looseBook={o,i,drop,press:0,steps:0,cooldown:0};
  interact(o,handleBook,()=>o.visible&&(i===1?!tiny:!!drop[i]!==tiny))
 }
 function* landBook(){
  const {o,i,drop}=looseBook,dy=o.position.y-.04,z=o.position.z;
  yield {duration:i===1?.49:.38,step(t){
   o.position.z=z+(i===1?0:t*2);o.position.y=.04+dy*(1-t*t)
  }};
  sound('bookFall');
  yield {...wait(14),step(t){o.position.y=.04+.21*sin(pi*t)}};
  o.position.y=.04;drop[i]=true;o.userData.reach=1.8;resize();journeyGoal()
 }
 function* handleBook(auto=false){
  const s=state(),b=looseBook,{o,i,drop}=b;
  if(!drop[i]&&i===1){yield* landBook();if(auto)return}
  if(!drop[i]){
   if(!tiny||townRoute.layer()!==2)return;
   // Book_Action1: 22 frames against the north edge. Two short shoves
   // alternate with a 24-frame cooldown. A tap performs both shoves.
   while(b.steps<2){
    if(!auto)yield wait(22+b.cooldown);
    const z=o.position.z,p=hero.position.clone();
    cue(hero,'push');hero.rotation.y=0;sound('bookSlide');
    yield {...wait(30),step(t){
     o.position.z=z+.5*t;
     hero.position.z=Math.min(p.z+.5*t,z+.5*t-.15)
    }};
    release(hero);b.steps++;b.press=0;
    if(b.steps===1){b.cooldown=24;if(auto)return}
   }
   yield* landBook();return
  }
  if(tiny||s.book||!o.visible)return;
  o.visible=false;s.book=57+i;yield* item(s.book,'TownBook');journeyGoal()
 }
 function bookContact(dt){
  const b=looseBook;
  if(!b||sequence||!b.o.visible||rolling)return;
  const {o,i,drop}=b,p=hero.position;
  const dx=abs(p.x-o.position.x)*16,dz=(p.z-o.position.z)*16,dy=abs(dz);
  if(drop[i]){
   if(!tiny&&dx<=9&&dy<=9)begin(handleBook(true))
  }else if(i===1)begin(handleBook(true));
  else{
   const south=(keys.s||keys.arrowdown)&&!(keys.a||keys.d||keys.arrowleft||keys.arrowright);
   const press=tiny&&townRoute.layer()===2&&south&&dx<=6&&dy<=12;
   // Keep the player braced against the book during the two holds.
   if(press&&dz>=-3&&dz<4)p.z=o.position.z-3/16;
   if(b.cooldown>0)b.cooldown=Math.max(0,b.cooldown-dt*60);
   else if(!press)b.press=0;
   else if((b.press+=dt*60)>=22)begin(handleBook(true))
  }
 }
 function* inn(p){
  const s=state();
  yield* speak(p,69,1);
  const c=yield* roadOptions(['Forget it','50 Rupee room','200 Rupee room','400 Rupee room']);
  if(!c)return yield* speak(p,69,9);
  const price=[0,50,200,400][c];
  yield* speak(p,69,2+c,price);
  if(dungeon.rupees<price)return yield* speak(p,69,7);
  dungeon.rupees-=price;hud();yield* speak(p,69,8);
  const to='h33_'+(8-c),loot=db.inn[to];
  s.innRoom=to;s.innPrize=loot[Math.floor(gameRandom()*loot.length)];
  recoverHearts(5);hud();
  yield* townRoute.pass({to,tx:c===1?96:80,ty:56,direction:4,layer:1});
  cue(hero,'ev_sleep_lp');yield wait(60);yield {key:true};release(hero)
 }
 function gift(id){
  const s=state(),[x,y]=db.inn[id][0];
  const o=anchor({x,y},'Treasure chest','ObjTreasureBox',.03,.78,1.52);
  o.userData.prompt='Open chest';
  if(id===s.innRoom&&s.innPrize)npc(o,function*(){
   const prize=s.innPrize[2];
   s.innPrize=null;o.userData.talk=null;o.display.rotation.x=-.14;
   yield* townFusion.chestPiece(prize);saveGame()
  })
 }
 const stock={
  11:['Boomerang','ItemBoomerang'],13:['Shield','ItemShield'],54:['Bottle','ItemBottle'],97:['Mysterious Shells','ItemSecretSeashell'],
  100:['Wallet','TownSack'],101:['Bomb Bag','BombBag'],102:['Quiver','ItemArrow'],
  104:['Brioche','TownCandy'],105:['Croissant','TownCandy'],106:['Fruit pie','TownCandy'],107:['Cake','TownCandy'],
  108:['Bombs','ItemBomb'],109:['Bombs','ItemBomb'],110:['Arrows','ItemArrow'],111:['Arrows','ItemArrow']
 };
 function available(i){
  if(i===97)return !dungeon.allFigurines;
  const r=dungeon.road,s=state(),w=dungeon.wind;
  if(i===54)return !!(dungeon.wild?.boots||dungeon.wild?.mushroom)&&!s.dogFood&&!r.dogBottle;
  if(i===11)return s.wallet&&!s.boomerang&&!s.magicBoomerang;
  if(i===100)return !s.wallet;
  if(i===101)return s.wallet&&(s.boomerang||s.magicBoomerang)&&!s.bombUpgrade;
  if(i===102)return w?.bow&&!s.quiver;
  if(i===109)return s.wallet&&bombCapacity(r)>=30;
  if(i===110)return w?.bow;
  if(i===111)return w?.bow&&s.quiver;
  return !!stock[i]
 }
 function* buy(e){
  const r=dungeon.road,s=state(),w=dungeon.wind,i=e.type;
  const [price,g,msg,award]=db.goods[i],bake=g===60,p=shop;
  if(tiny||!available(i))return;
  yield* speak(p,g,msg,price);
  if(!(yield* roadChoice('Buy',"Don't buy")))return yield* speak(p,g,bake?3:12);
  if(i===13&&shield)return yield* speak(p,44,11);
  if((i===108||i===109)&&r.bombs>=(bombCapacity(r))||
   (i===110||i===111)&&w.arrows>=[30,50,70,99][w.quiver||0]||i===97&&dungeon.shells>=999)
   return yield* speak(p,44,14);
  if(dungeon.rupees<price)return yield* speak(p,g,bake?4:13);
  dungeon.rupees-=price;
  if(i===13){shield=true;delete state().shieldThief;equip()}
  if(i===97)dungeon.shells=Math.min(999,dungeon.shells+30);
  if(i===11)s.boomerang=true;
  if(i===100)s.wallet=true;
  if(i===101){r.shopBombBag=true;s.bombUpgrade=true;r.bombs=bombCapacity(r)}
  if(i===102){w.quiver=Math.min(3,(w.quiver||0)+1);s.quiver=true;windCombat.addArrows(99)}
  if(i===108||i===109)r.bombs=Math.min(bombCapacity(r),r.bombs+(i===108?10:30));
  if(i===110||i===111)windCombat.addArrows(i===110?10:30);
  if(!bake)s.purchases=(s.purchases||0)+1;
  for(const [id,o] of shop.products)o.visible=!!available(id);
  hud();
  yield* item(award,stock[i][1],30);
  if(bake){
   recoverHearts(2);
   const prize=!s.bakery||(gameRandom()*256|0)<=[32,64,96,128][i-104];
   s.bakery=true;
   if(prize){
    const roll=gameRandom()*256|0;
    (r.cavePieces??=[]).push(110+[16,32,48,80,112,160,208,256].findIndex(x=>roll<x))
   }
   yield* textPages('Link',60,prize?5:6)
  }else yield* speak(p,44,s.purchases>=10?17:price>=100?16:15);
  hud();saveGame()
 }
 // As in Syrup's hut, the selection belongs to the room, never the save.
 // The sale script runs at the appropriate counter (Pita, not Wheaton).
 function putBack(){
  const {o,start,name}=shop.selected;
  o.userData.name=name;o.display.position.copy(start);
  shop.selected=null;release(hero);hud()
 }
 function heldPosition(o){
  o.display.position.copy(hero.position).sub(o.position);
  o.display.position.y+=1.91;
  o.display.position.z+=.26*cos(hero.rotation.y);o.display.position.x+=.26*sin(hero.rotation.y)
 }
 function* take(o,e){
  if(shop.selected){
   const same=o===shop.selected.o;
   putBack();if(same)return
  }
  const start=o.display.position.clone(),name=o.userData.name;
  o.rotation.y=0;shop.selected={o,e,start,name};sound('lift');cue(hero,'carry','idle_carry');
  yield {...wait(24),step(t){
   heldPosition(o);o.display.position.lerp(start,1-t)
  }};
  o.userData.name='Put back '+name.toLowerCase();hud()
 }
 function* checkout(){
  const {e}=shop.selected;
  putBack();yield* buy(e)
 }
 function* fifi(o){
  yield* speak(shop,44,22);
  if(!(yield* roadChoice("I'll do it",'No, thanks')))return yield* speak(shop,44,23);
  yield* speak(shop,44,24);yield* item(54,'DogFoodBottle');
  o.visible=false;state().dogFood=true;saveGame();
  yield* speak(shop,44,25)
 }
 function merchandise(e){
  const i=e.type;
  if(!stock[i]||!shop)return;
  const o=anchor(e,...stock[i],i===54?.04:.895,i>=104&&i<=107?.36:.52,1.7);
  // The shelves select an item. Only Stockwell or Pita can charge for it.
  const quantity=i===108||i===110?10:i===109||i===111||i===97?30:0;
  const label=stock[i][0]+(quantity?' × '+quantity:'');
  o.userData.prompt=()=>i===54?'Check bottle':shop.selected?.o===o?'Put back '+label:'Pick up '+label;
  o.visible=!!available(i);
  if(i>=104&&i<=107){
   o.display.rotation.y=(i-104)*pi/2;
   const glaze=[0xffd184,0xffac65,0xff8989,0xffe6f4][i-104];
   o.display.traverse(m=>{if(m.isMesh)shrineTint(m,glaze)});
   if(i===106)asset('ObjAppleRed',o,0,0,.2,1.16)
  }
  if(i===13||i===11)o.display.rotation.x=-.48;
  if(i===109||i===111)asset(stock[i][1],o,.18,.1,.44,.86);
  shop.products.set(i,o);
  interact(o,i===54?()=>fifi(o):()=>take(o,e))
 }
 const {borlov,trade,figurine,display,music}=townGames;
 function* newsletter(o,n){
  yield* speak(o,3,n+1);
  if(!(yield* roadChoice()))return;
  for(let page=0;page<4;page++){
   yield* speak(o,3,9+4*n+page);
   if(page<3&&!(yield* roadChoice('Continue reading',"That's enough")))break
  }
 }
 // GiantBookLadder_OnEnterRoom installs columns on top of the original
 // blocked shelf tiles. Use the same live codes for walking, taps and
 // saves in the middle of a climb. No teleport or extra room transition.
 function shelfRecords(entries){
  const s=state();
  return s.libraryQuest&&s.booksReturned!==3?db.overdue:entries
 }
 function bookshelf(entries){
  const set=(i,n)=>{landTypes[i]=0x4000+n;groundCodes[i]=db.collision[n]};
  for(const e of shelfRecords(entries)){
   if(e.kind!=='object')continue;
   if(e.subtype===101){
    // LadderHoleInBookshelf graphics cover the seam between books.
    // An empty slot has no climbable surface.
    if(!e.type)shrineModel('RanchFieldHole',active,e.x/16,e.y/16,1.83,.07,.87,.046);
    continue
   }
   if(e.subtype!==70)continue;
   const x=e.x>>4,z=(e.y>>4)-(e.type===1?0:4),rows=[7,3,5][e.type];
   const top=z*W+x;
   if(e.type!==1){
    set(top-2,108);set(top+1,109);
    if(e.type===2)for(const j of [5,6]){
     set(top+j*W-1,114);set(top+j*W,114)
    }
   }
   for(let j=0;j<rows;j++){
    const n=j===0&&e.type!==1?143:142;
    set(top+j*W-1,n);set(top+j*W,n)
   }
   // The two ladders printed on the GBA background have type2=1.
   // These still need physical rails in the three-dimensional scene.
   const rail=shrineModel('TownLadder',active,x,z+rows-.04,1.52,rows-.08,.165,.135,0,
    e.type2?0xd4a068:0xffe6a3);
   rail.rotation.x=-pi/2;
   rail.userData.rom=e.addr;rail.userData.bridge=true
  }
 }
 // macroBook.c patches a 4x5 footprint into the lower grid. The last
 // row is two holes followed by two blocks. Restore every tile on falling.
 function weight(entries){
  const s=state(),powder=[],pads=[],under=[];
  rafters={powder,pads,under,age:0,heavy:0};
  for(let i=0;i<landTypes.length;i++){
   const k=landTypes[i];
   if(k!==105&&k!==106)continue;
   const x=i%W+.5,z=(i/W|0)+.5;
   if(k===106){
    const base=shrineModel('ObjHorseNeckPedestal',active,x,z,.95,.064,.95,.04,0,0x39b8cf,0x094f87);
    const light=shrineModel('ShrinePlate',active,x,z,.6,.078,.6,.067,0,0xffd856,0xfdbc19);
    base.visible=light.visible=false;pads.push({i,base,light})
   }
   const o=shrineModel('TownPowder',active,x,z,.86,.27,.87,.04,0,0xb39772);
   const patch={o,i,x,z,size:o.scale.clone(),removing:0};
   powder.push(patch);
   if(s.dust?.[i])clearDust(patch)
  }
  if(!s.libraryQuest||s.bookFell)return;
  const e=entries.find(e=>e.kind==='object'&&e.subtype===136);
  const x=(e.x-8)>>4,z=e.y>>4;
  for(let j=0;j<20;j++){
   const i=(z-2+(j>>2))*W+x-2+(j&3);
   under.push([i,groundCodes[i]]);
   if(j<16)groundCodes[i]=db.collision[116];else if(j>=18)groundCodes[i]=db.collision[34]
  }
  rafters.book=shrineModel('TownBook',active,x,z,4,.26,4,-.17);
  rafters.friend=townVisit.actors.get('TownMinish3');
  sanctuary.state().lit=[]
 }
 function clearDust(patch){
  const s=state();
  (s.dust??={})[patch.i]=true;patch.o.visible=false;
  const pad=rafters.pads.find(p=>p.i===patch.i);
  if(pad){
   pad.base.visible=true;landTypes[pad.i]=789;
   s.clearedDust=rafters.pads.length===4&&rafters.pads.every(p=>p.base.visible)
  }
 }
 function* tumble(){
  const {book,friend,under}=rafters;
  const a=friend.position.clone(),b=hero.position.clone();
  sound('crack');sanctuary.dispel();
  yield {duration:.54,step(t){
   friend.position.lerpVectors(a,new V(24.5,.04,5.5),t);
   hero.position.lerpVectors(b,new V(23.5,.04,5.5),t);
   hero.position.y+=1.17*sin(pi*t);friend.position.y+=1.42*sin(pi*t);
   book.rotation.z=.34*t;book.position.y=-.17-t*t*3
  }};
  for(const [i,code] of under)groundCodes[i]=code;
  book.visible=false;rafters.book=null;
  state().bookFell=true;townRoute.settle();journeyGoal()
 }
 function bookTick(dt){
  const {powder,pads,book}=rafters,p=hero.position,k=hero.rotation.y;
  for(const patch of powder){
   const {o,x,z,size}=patch;
   if(!o.visible)continue;
   const d=hypot(x-p.x,z-p.z);
   if(!patch.removing&&gust.active&&d<3.6&&(d<1||(x-p.x)*sin(k)+(z-p.z)*cos(k)>.48*d))patch.removing=.001;
   if(!patch.removing)continue;
   patch.removing=Math.min(1,patch.removing+dt*3);
   const t=patch.removing;
   o.position.set(x+(p.x-x)*t,.05+.53*t,z+(p.z-z)*t);
   o.scale.copy(size).multiplyScalar(1-.9*t);
   if(t===1){clearDust(patch);saveGame()}
  }
  if(!book||sequence)return;
  rafters.age+=dt;
  sanctuary.outdoorSplit(dt);sanctuary.sync(dt);
  const twin=sanctuary.clone;
  for(const pad of pads)pad.light.visible=pad.base.visible&&(!!twin||sanctuary.state().lit.includes(pad.i));
  // The resident weighs down one corner. Both Links have to pass x=346.
  const inside=abs(p.x*16-364)<=32&&abs(p.z*16-88)<=34;
  const ready=inside&&twin&&!twin.contact&&p.x*16<=346&&(p.x+twin.dx)*16<=346;
  rafters.heavy=ready&&rafters.age>128/60?rafters.heavy+dt:0;
  book.rotation.z=(inside?.027:.01)*sin(rafters.age*5)+.055*rafters.heavy;
  if(rafters.heavy>=90/60)begin(tumble())
 }
 // cuccoChickAggr.c uses one to four wandering hops. On noticing a
 // Minish visitor, a chick bobs three times before six aimed jumps.
 function chickJump(c,v){
  c.p.rotation.y=Math.atan2(hero.position.x-c.p.position.x,hero.position.z-c.p.position.z);
  c.v=v
 }
 function chickStep(c){
  const o=c.p,p=o.position,h=hero.position;
  if(c.wait>0&&--c.wait>0)return;
  if(c.phase==='idle'){
   c.phase='wander';c.left=1+(gameRandom()*4|0);
   o.rotation.y=(gameRandom()*32|0)*pi/16;c.v=1
  }
  if(c.phase==='wander'&&!c.z&&tiny&&abs(h.x-p.x)<=36/16&&abs(h.z-p.z)<=36/16){
   c.phase='alert';c.left=3;chickJump(c,.75)
  }
  if(c.phase!=='alert'){
   const step=(c.phase==='chase'?.75:.5)/16;
   const x=p.x+step*sin(o.rotation.y),z=p.z+step*cos(o.rotation.y);
   if(wildTown.touchesLink(o,x,z))c.touch=true;
   else{
    if(wildTown.canMoveAnimal(o,x,p.z))p.x=x;
    if(wildTown.canMoveAnimal(o,p.x,z))p.z=z
   }
  }
  c.z=Math.max(0,c.z+c.v);c.v-=(c.phase==='alert'?40:32)/256;
  p.y=groundHeight(p.x,p.z)+.04+c.z/16;
  if(c.z)return;
  if(--c.left){
   if(c.phase==='wander'){c.wait=4;c.v=1}
   else chickJump(c,c.phase==='alert'?1:.75)
  }else if(c.phase==='alert'){
   c.phase='chase';c.left=6;c.wait=8;chickJump(c,.75)
  }else{
   c.phase='idle';c.wait=8+(gameRandom()*16|0)
  }
 }
 function henhouse(dt){
  const h=hero.position,{x,y,type2}=pen.trigger;
  if(tiny&&townFusion.done(40)&&!townFusion.claimed(40)&&
    h.x*16>=x&&h.x*16<x+(type2&65535)&&h.z*16>=y&&h.z*16<y+(type2>>>16)){
   townFusion.claim(40);saveGame()
  }
  pen.frames+=dt*60;
  while(pen.frames>=1&&!sequence){
   pen.frames--;
   for(const c of pen.chicks){
    chickStep(c);
    // USA collision row 4, columns 0 and 1. Only Minish Link takes
    // the two health units, with 30 frames of invulnerability.
    const p=c.p.position;
    if(tiny&&(c.touch||abs(h.x-p.x)<=5/16&&abs(h.z-p.z)<=4/16))roadHurt(2/8,30/60);
    c.touch=false;
    if(sequence)return
   }
  }
 }
 function* housewarming(e,door){
  // The resident walks in once. Her normal conversation and charm are
  // available inside, using the same actor record as the first two homes.
  const [key,name,height]=recipe[townRent.leases[e.subtype]];
  const guest=actor(name,key,door.x,door.y+3,height);
  guest.position.y+=.223; // Second tread of the raised doorstep.
  const {tx,ty}=townRent.thirdExit;
  face(hero,guest);face(guest,hero);
  yield {speaker:name,actor:guest,id:'dlc:welcome',html:'My own front door! Thank you, Link.<br>Come in and visit!'};
  yield motion(guest,[door.x,door.y],.65);
  guest.position.y+=.085; // Top tread is level with the door sill.
  yield motion(guest,[door.x,door.y-9],.65);
  retireActor(guest);
  yield motion(hero,[tx,ty]);
  hero.rotation.y=pi
 }
 function populate(id){
  let entries=townRoomsData.entities[id]||[];
  if(id===townRent.thirdDoor.to&&townRent.thirdTenant())entries=entries.concat(townRent.resident());
  townVisit.flags={};townVisit.actors.clear();
  walker=shop=rafters=looseBook=null;books=[];bindings=[];children=[];
  pen=id==='h34_12'?{frames:0,chicks:[],trigger:entries.find(e=>e.kind==='manager'&&e.subtype===30)}:null;
  for(const entry of entries){
   if(pen&&entry.kind==='enemy'&&entry.subtype===12){
    const p=townPerson(entry,'NpcCucco','Cucco Chick',.46);
    wildTown.trackAnimal(p,'Chick',entry.layer);
    pen.chicks.push({p,phase:'idle',wait:8+(gameRandom()*16|0),z:0});continue
   }
   if(entry.kind!=='npc'||!enabled(entry))continue;
   let e=entry;
   if(!e.script){
    const script=e.subtype===28?'Stockwell':e.subtype===26?'Sturgeon':e.subtype===3&&id==='h32_39'?'ForestMinish3':null;
    if(script)e={...e,script}
   }
   const key=e.script;
   if(key==='MysteriousWall'&&e.addr===db.wall.addr){
    // NPC4E is an invisible fuser on the cave wall, with no Talk action.
    const o=placeAt(group(active),e.x,e.y);
    Object.assign(o.userData,{name:'Mysterious Wall',rom:e.addr,script:key,fuser:db.wall.id});
    if(townFusion.offer(o))people.push(o);
    else o.removeFromParent();
    continue
   }
   if(key==='Phonograph'){
    const machine=anchor(e,'Phonograph','ItemConchHorn',.91,.73,2.4);
    machine.userData.prompt='Play music';
    interact(machine,()=>music(machine));
    continue
   }
   if(key==='TownMinish3'&&(!state().libraryQuest||state().bookFell))e={...e,x:392,y:152};
   const p=actorFor(e);if(!p)continue;
   if(key==='Stockwell'||key==='Pita'){
    shop=p;shop.products=new Map();
    p.userData.prompt=()=>shop.selected?'Check out · '+db.goods[shop.selected.e.type][0]+' Rupees':p.userData.name
   }
   if(key==='LibrarianLeftWithQuest')p.userData.prompt=()=>{
    const s=state(),count=s.booksReturned||0;
    return count<3&&s.book===57+count?'Return book':p.userData.name
   };
   const counter=['Pita','Stockwell','Emma','Stamp','Marcy','LibrarianRight','LibrarianLeft','LibrarianLeftWithQuest','Wheaton',
    'Mama','Simon','Carlov2','DrLeft','Mayor'].includes(key);
   p.userData.reach=counter?2.45:key==='SmallTownMinish'?.88:1.76;
   if(id==='h46_0'&&key==='TownMinish2'){
    // The café host stands two tiles behind the south edge of the
    // counter. Extend Talk only along its centre, clear of the aisles.
    const close=p.userData.reach;
    p.userData.reach=2.45;
    p.userData.approach=()=>distance(p.position)<close||
     hero.position.z>=p.position.z+2&&abs(hero.position.x-p.position.x)<=.5
   }
   const small=key==='SmallTownMinish';
   // The four-pixel resident beside the north crack stands two pixels
   // from the Minish arrival in each axis. Leave its exact landing free.
   if(small)p.userData.contactRadius=2/16;
   interact(p,function*(){
    const angle=p.rotation.y;
    if(!counter)face(p,hero);
    yield* talk(p,e);
    p.rotation.y=angle
   },()=>small?tiny:!tiny||macro()||e.subtype===53||e.subtype===44,true)
  }
  // sub_StateChange_HouseInteriors1_PostOffice counts acquired scrolls
  // and delivers just one ordered issue per entry, independent of order.
  const s=state();
  if(id==='h33_1'&&s.marcy&&s.ordered){
   // The post office lists USA item IDs. The dojos save lesson indices,
   // in a different order. Count each earned item once, including saves
   // keyed directly by item, and exclude the three waterfall upgrades.
   const {spin,skills}=dungeon.road;
   const learned=townFusionData.scrolls.filter(item=>item===72?spin:
    skills?.[item]||dojoROM.lessons.some((lesson,i)=>lesson.item===item&&skills?.[i]));
   if((s.issues||0)<learned.length){
    s.ordered=false;s.newIssue=true;s.issues=(s.issues||0)+1
   }
  }
  for(const e of entries){
   if(e.kind!=='object')continue;
   if(id==='h33_1'&&e.subtype===96&&e.type<s.issues){
    const o=anchor(e,'Swordsman Newsletter','TownBook',.9,.17);
    o.userData.prompt='Read issue '+(e.type+1);
    interact(o,()=>newsletter(o,e.type))
   }
   if(e.subtype===2&&shop)merchandise(e);
   if(e.subtype===140)book(e);
   if(e.subtype===34&&id==='h35_7'){
    const p=townVisit.actors.get('Carlov2');
    const o=anchor(e,e.type?'Lever':'Figurines',e.type?'ObjLever':'NpcMarin',1.2,e.type?.47:.99,2);
    if(e.type)o.userData.prompt=()=>s.draw?'Pull lever':!s.figurines?.length||s.carlovMedal?'Check lever':'Trade shells';
    else o.userData.prompt=()=>s.figurines?.length?'View figurines':'Check display';
    // LA's pull handle includes a very long shaft. Fit the mechanism
    // to its three-tile pedestal, outside the player's aisle.
    if(e.type){
     const m=cache.ObjLever.size;
     o.display.scale.set(.75/m.x,.47/m.y,.79/m.z);
     o.display.position.z=.41;
     o.display.traverse(m=>{if(m.isMesh)shrineTint(m,0xffba70,0x6a1910)})
    }
    npc(o,()=>e.type?figurine(p):display(p))
   }
  }
  townGames.chests(id);
  if(db.inn[id])gift(id);
  if(id==='h45_16')bookshelf(entries);
  if(id==='h46_2')weight(entries);
  if(['h33_3','h34_7','h40_5'].includes(id)){
   const signs=townRoomsData.tileEntities[id].filter(e=>e.type===5);
   const x=signs.reduce((sum,e)=>sum+(e.paramC%64)*16+8,0)/signs.length;
   const e=signs[0],y=(e.paramC>>6)*16+8;
   const sign=placeAt(group(active),x,y);
   Object.assign(sign.userData,{name:'Read note',reach:1.75,rom:e.addr});
   people.push(sign);interact(sign,()=>textPages(id==='h33_3'?'Library':'Note',e.paramD>>8,e.paramD&255))
  }
  resize()
 }
 function tick(dt){
  if(boundSize!==tiny)resize();
  if(pen&&!sequence)henhouse(dt);
  bookContact(dt);
  if(rafters&&room==='h46_2')bookTick(dt);
  if(shop?.selected&&!sequence){
   if(rolling||slash||roadItems.holding||hero.position.z>H-1)putBack();
   else heldPosition(shop.selected.o)
  }
  if(sequence)return;
  // KidInn: four script destinations, ROM speed [192,255]/256 and
  // 64–95 frames per leg. Only the animation and roaming are transient.
  for(const child of children){
   const p=child.p;
   if((child.time-=60*dt)<=0){
    child.speed=(192+(gameRandom()*64|0))/256;
    child.time=64+(gameRandom()*32|0);
    const index=gameRandom()*4|0;
    child.x=index&1?88:56;child.y=index&2?200:152
   }
   const x=p.position.x*16,z=p.position.z*16,dx=child.x-x,dz=child.y-z;
   const length=hypot(dx,dz),step=child.speed*dt*60;
   if(length<=step){placeAt(p,child.x,child.y);child.time=0}
   else{p.rotation.y=Math.atan2(dx,dz);placeAt(p,x+step*dx/length,z+step*dz/length)}
  }
  if(!walker||room!=='h35_1')return;
  const p=walker.p,delta=walker.x/16-p.position.x;
  if(walker.pause>0){
   walker.pause-=dt;
   if(walker.pause<1)p.rotation.y=walker.pause<.5?Math.sign(delta)*pi/2:0;
   return
  }
  if(abs(delta)<.002){walker.pause=1.5;walker.x=walker.x===40?72:40;return}
  p.position.x+=Math.sign(delta)*Math.min(abs(delta),dt*15/16);
  p.rotation.y=Math.sign(delta)*pi/2;
  p.position.y=.04+groundHeight(p.position.x,p.position.z)
 }
 // DrLeftDoor first opens the door; the next interaction crosses it.
 // PlayerAtDrLeftDoor turns Link south and takes eight single-pixel steps.
 function* denied(e){
  const s=state();
  if(room==='returnTown'&&e.to==='h34_4'){
   if(s.bookHint>=2){
    yield* textPages('Dr. Left',77,2);
    s.leftOpen=true;journeyGoal()
   }else{
    yield* textPages('Dr. Left',77,1);
    hero.rotation.y=0;
    const x=hero.position.x,z=hero.position.z;
    let pixels=0;
    while(pixels<8&&valid(x,z+(pixels+1)/16))pixels++;
    if(pixels)yield motion(hero,[x*16,z*16+pixels])
   }
   yield wait(15);return
  }
  if(room==='returnTown'&&['h34_1','h34_9'].includes(e.to))return yield* textPages(E,11,0x62);
  if(room==='h35_6'&&e.to==='h35_8')return yield* borlov(townVisit.actors.get('Carlov'));
  if(room==='h45_16'&&e.to==='h45_17'){
   const clerk=people.find(o=>o.userData.name==='Jotori');
   return yield* (clerk?minish(clerk,0):textPages('Town Minish',74,s.libraryQuest?11:9))
  }
  if(room==='h45_17'&&e.shape==='HOLE')return yield* townVisit.actors.get('Librari').userData.talk()
 }
 function pupilAt(x,y){
  return townRoomsData.entities.h33_12.some(e=>e.kind==='npc'&&e.x===x&&e.y===y&&enabled(e))
 }
 return {populate,tick,resize,denied,pupilAt,housewarming,shelfRecords,get carryingStock(){return !!shop?.selected}}
})();
