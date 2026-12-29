'use strict';
// Hyrule Town's treasure game, figure shop, collector and Goron stall.
// Keep transient actor handles out of dungeon.town, which is serialized.
// Use the same extracted bottle, with just the liquid tinted in asset().
for(const name of ['YellowPicolyteBottle','BluePicolyteBottle','OrangePicolyteBottle'])
 library[name]=library.WhitePicolyteBottle;
const townGames=(()=>{
 const db=townGamesData;
 const state=()=>dungeon.town??={};
 const random=n=>Math.floor(Math.random()*n);
 function* speak(p,g,n,...args){
  // Some messages link to a page made up entirely of choice labels.
  for(const page of townSpeech(p,g,n,...args))if(page.html.replace(/<[^>]*>/g,'').trim())yield page
 }
 const citizen=name=>townVisit.actors.get(name);
 const door=to=>townRoomsData.exits[room].find(e=>e.to===to);
 // On a controller the vertical axis adjusts the number directly.
 // The same actions are visible as buttons for touch or mouse users.
 function* picker(p,id,caption,labels,adjust,cancel){
  let choice=0;
  const page={speaker:p.userData.name,id,select(value,key,shift){
   if(typeof value==='number')choice=value;
   else if(['w','s','arrowup','arrowdown'].includes(key)){
    adjust((value?1:-1)*(shift?10:1));choice=0
   }else choice=(choice+labels().length+(value?-1:1))%labels().length;
   const buttons=labels().map((label,i)=>
    '<button data-answer="'+i+'" style="min-width:3em" aria-pressed="'+(choice===i)+'">'+label+'</button>');
   page.html=$('speech').innerHTML=caption()+'<br>'+buttons.join('')
  }};
  if(cancel!=null)page.cancel=()=>{choice=cancel;ack=true};
  choiceOpen=true;page.select(0);
  try{yield page}finally{choiceOpen=false}
  return choice
 }

 // PicolyteBottle's eight possible rows per difficulty. Generate once
 // per bet, so a save in the back room cannot reshuffle the winning box.
 let boxes=[];
 function* borlov(p){
  const s=state();
  if(!s.chestGame){
   yield* speak(p,66,2);
   yield* speak(p,66,3);
   if(!(yield* roadChoice('Give it a try','Quit')))return yield* speak(p,66,5);
   if((dungeon.rupees||0)<10)return yield* speak(p,66,4);
   let hard=false;
   if(townFusion.done(49)){
    yield* speak(p,66,11);
    hard=!(yield* roadChoice('Level 1: Easy','Level 2: Hard'))
   }
   dungeon.rupees-=10;
   s.chestGame={row:random(8),prize:10,hard};
   hud();
   yield* speak(p,66,12);
   yield motion(p,[120,-24],1.75)
  }
  yield* townRoute.pass(door('h35_8'));
  yield* speak(citizen('CarlovGame'),66,s.chestGame.hard?22:21)
 }
 function chests(id){
  boxes=[];
  if(id!=='h35_8'||!state().chestGame)return;
  const cols=state().chestGame.hard?[56,88,120]:[72,104];
  for(const [index,x] of cols.entries()){
   const o=shrineProp('chest',x/16,72/16,{w:1.16,rise:.03});
   Object.assign(o.userData,{name:'Treasure chest',reach:1.52});
   people.push(npc(o,()=>wager(index)));journeyLocks.push(o);boxes.push(o)
  }
 }
 function* wager(index){
  const s=state(),g=s.chestGame,p=citizen('CarlovGame');
  if(!g||room!=='h35_8')return;
  const row=(g.hard?db.hard:db.easy)[g.row];
  const prize=row[index]?Math.min(999,g.prize*row.length):0;
  // All chests reveal together. The prize remains provisional until
  // cashing out or reaching the original 999 Rupee ceiling.
  const winner=asset('ItemRupeeRed',boxes[row.indexOf(1)],0,0,.53,.9);
  sound(prize?3:1);
  yield {duration:.42,step(t){
   for(const o of boxes)o.setOpen(t);
   winner.position.y=.58+.81*t
  }};
  if(prize===999)yield* speak(p,66,27);
  else if(prize){
   yield* speak(p,66,24,prize);
   if(yield* roadChoice("Let's do it!",'No, thanks')){
    g.row=random(8);g.prize=prize;
    winner.removeFromParent();
    for(const o of boxes)o.setOpen(0);
    saveGame();
    return yield* speak(p,66,25)
   }
   yield* speak(p,66,26)
  }else yield* speak(p,66,28);
  delete s.chestGame;
  creditRupees(prize);
  hud();
  yield* townRoute.pass(door('h35_6'));
  yield* speak(citizen('Carlov'),66,prize?31:32,prize)
 }
 function* preventExit(){
  const s=state();
  if(room==='h35_8'&&s.chestGame){
   yield* textPages(E,66,23);
   yield motion(hero,[184,120],.875)
  }else if(room==='h35_7'&&s.draw){
   yield* textPages(E,67,31);
   yield motion(hero,[120,104],.875)
  }else return false;
  yield wait(16);return true
 }

 // FigurineDevice, USA. Its ten story tiers are independent of the
 // street roster's global progression. Specific fusions and side-room
 // visits are checked separately, including on an older chapter replay.
 const staffRoll=s=>s.staffRoll||dungeon.dark?.creditsSeen;
 function tier(s){
  const progress=townRoute.progress();
  if(staffRoll(s))return 9;
  if(s.lv5Clear||progress>=8)return 7;
  if(s.palaceEntrance||dungeon.sky?.palace)return 6;
  if(s.royalCrypt||progress>=7)return 5;
  if(s.lv4Clear||progress>=6)return 4;
  if(progress>=5)return 3;
  if(progress>=4)return 2;
  return dungeon.fire?1:0
 }
 const fused=id=>townFusion.done(id);
 function unlocked([bank,flag,condition],level,s){
  if(condition<=level)return true;
  if(condition===0x10)return fused(flag);
  if(condition===0x40&&bank===0x400)return flag===0x70?s.hermitVisited:s.goronCaveVisited;
  if(condition===8&&bank===0x740)return s.bigBlueChuchu||dungeon.temple?.flags?.[72];
  if(condition===0x20)switch(flag){
   case 0:return [0x20,0x10,0x19].some(fused);
   case 1:return level>=5&&fused(0x28);
   case 2:return [0x54,0x56,0x3d].some(fused);
   case 3:return [0x3b,0x4a,0xd].some(fused);
   case 4:return [0x49,0x55,0x3c].some(fused);
   case 5:return level>=2&&dungeon.wild?.carpetClean
  }
  return false
 }
 function pool(){
  const s=state(),level=tier(s),owned=new Set(s.figurines),all=new Set(),fresh=new Set();
  for(let id=1;id<db.figures.length;id++)if(unlocked(db.figures[id],level,s)){
   all.add(id);
   if(!owned.has(id))fresh.add(id)
  }
  const chance=fresh.size?Math.max(1,Math.floor(100*fresh.size/all.size)):0;
  return {all,owned,fresh,chance}
 }
 function* trade(p){
  const s=state();
  if(s.carlovMedal)return yield* speak(p,67,47);
  if(s.draw)return yield* speak(p,67,30);
  const {all,owned,fresh,chance}=pool();
  let message;
  if(!owned.size){
   yield* speak(p,67,5);
   if(!dungeon.shells)return yield* speak(p,67,7);
   message=6
  }else if(s.machineSize&&s.machineSize<all.size)message=owned.size===130?21:14;
  else if(!fresh.size)message=owned.size===130?20:17;
  else message=townVisit.flags.carlov?12:11;
  s.machineSize=all.size;
  townVisit.flags.carlov=true;
  yield* speak(p,67,message);
  if(!(yield* roadChoice('Trade',"Don't trade")))return yield* speak(p,67,8);
  if(!dungeon.shells)return yield* speak(p,67,7);
  const max=chance?Math.min(dungeon.shells,101-chance):1;
  let amount=1;
  const adjust=d=>amount=Math.max(1,Math.min(max,amount+d));
  const caption=()=>{
   const [label,values]=source.groups[67][24].trim().split('\n');
   return values.replace('{Var:1}',amount).replace('{Var:2}',label+' '+(chance+amount-1))
    .replace('{Symbol:12}','%').replace(/\{04:\w+\}/g,'').replace(/  +/g,' &nbsp; ')
  };
  const deltas=max===1?[0]:max<10?[0,1,-1]:[0,1,10,-1,-10];
  const labels=()=>deltas.map(d=>d===0?'Trade':(d>0?'+':'')+d);
  do{
   yield* speak(p,67,23);
   while(true){
    const choice=yield* picker(p,'67:24',caption,labels,adjust);
    if(!choice)break;
    adjust(deltas[choice])
   }
   yield* speak(p,67,26,amount)
  }while(!(yield* roadChoice()));
  // Legacy saves already paid for their draw. New bets debit at the
  // lever as in FigurineDevice_Draw, never twice on a restored save.
  s.draw=amount;s.drawUnpaid=true;
  saveGame();
  yield* speak(p,67,30)
 }
 function* showFigure(id){
  const name=source.groups[8][id].replaceAll('{Player}','Link').replaceAll('{Symbol:0D}','&');
  const portrait='<img alt="" style="float:left;width:clamp(39px,8vw,72px);height:2.4em;object-fit:contain;image-rendering:pixelated;margin-right:.65em" src="data:image/png;base64,'+db.portraits[id]+'">';
  for(const page of textPages(id+'. '+name,9,id))yield {...page,html:portrait+page.html}
 }
 function* display(p){
  const collection=[...new Set(state().figurines)].sort((a,b)=>a-b);
  if(!collection.length)return yield* speak(p,67,46);
  let i=0;
  while(true){
   yield* showFigure(collection[i]);
   if(collection.length===1)return;
   const choice=yield* roadOptions(['Close','◀','▶']);
   if(!choice)return;
   i=(i+collection.length+(choice===1?-1:1))%collection.length
  }
 }
 // Reuse Carlov's LA face and its eye/mouth UVs in bind pose.
 // Only the front half of his head is embossed on the medal.
 let relief;
 function medal(parent){
  if(!relief){
   relief=new T.Group();
   if(!cache.NpcTarin)asset('NpcTarin',new T.Group());
   const gold=new T.MeshStandardMaterial({color:0xffbd30,emissive:0x5c2800,metalness:.25,roughness:.43});
   for(const part of cache.NpcTarin.root.children){
    if(!/^(beard|face|nose)_/.test(part.name))continue;
    const geo=part.geometry.clone(),p=geo.attributes.position,tri=geo.index.array,front=[];
    for(let i=0;i<tri.length;i+=3){
     if(Math.max(p.getZ(tri[i]),p.getZ(tri[i+1]),p.getZ(tri[i+2]))>0)front.push(tri[i],tri[i+1],tri[i+2])
    }
    geo.setIndex(front);
    const face=part.name.startsWith('face_'),skin=face?part.material.clone():gold;
    if(face)skin.color.setHex(0xffc545);
    const m=new T.Mesh(geo,skin);
    m.position.y=-.26;m.scale.z=.52;relief.add(m)
   }
  }
  const o=relief.clone();parent.add(o);o.scale.setScalar(.78);o.position.z=.24;
  return o
 }
 function* figurine(p){
  const s=state();
  if(!s.draw)return yield* (s.figurines?.length?trade(p):speak(p,67,43));
  const {all,fresh,owned,chance}=pool();
  const floor=owned.size<50?15:owned.size<80?12:owned.size<110?9:6;
  const win=fresh.size>0&&random(100)<Math.max(floor,chance+s.draw-1);
  const first=random(128);
  let id;
  for(let i=0;i<136;i++){
   const index=1+(first+i)%136;
   if(all.has(index)&&fresh.has(index)===win){id=index;break}
  }
  if(!id)return;
  if(s.drawUnpaid)dungeon.shells=Math.max(0,dungeon.shells-s.draw);
  delete s.draw;delete s.drawUnpaid;
  if(win)(s.figurines??=[]).push(id);
  else creditRupees(5);
  const total=s.figurines.length;
  if(total===136)dungeon.allFigurines=s.carlovMedal=true;
  hud();saveGame();
  const lever=people.find(o=>o.userData.name==='Lever')?.display;
  if(lever)yield {duration:.5,step(t){lever.rotation.x=.52*sin(pi*t)}};
  sound(win?2:3);
  yield* showFigure(id);
  if(!win){
   yield* speak(p,67,34,5);
   return yield* speak(p,67,38)
  }
  if(fresh.size>1)return yield* speak(p,67,37);
  yield* speak(p,67,total===136?41:total===130&&!staffRoll(s)?40:39);
  if(total===136)yield* item(150,'NpcTarin',0,medal(hero))
 }

 // SittingPerson, variants 3 and 4, appear outside the collection room.
 function* collector(p){
  const s=state(),owned=new Set(s.figurines);
  let reply=3;
  if(!s.metCollector){s.metCollector=true;reply=0}
  else if(!s.phonographOpen){
   reply=1;
   let id=1;
   while(id<=130&&owned.has(id))id++;
   if(id>130){
    reply=2;s.phonographOpen=true;
    townArt.openPhonograph()
   }
  }
  saveGame();
  const line=db.collectorLines[townRoute.progress()-6][reply];
  yield* speak(p,line>>8,line&255)
 }
 function* neighbor(p){
  const s=state(),first=!s.metNeighbor;
  const line=db.neighborLines[first?0:1];
  yield* speak(p,line>>8,line&255);
  if(first){
   s.metNeighbor=true;
   const given=townFusion.give(0x70);
   saveGame();
   if(given)yield* townFusion.award(0x70)
  }
 }
 const stallMaterials=new Map();
 // HyruleTownBellManager_Main (0x080EEABC). The bell is visible even
 // without the cape. Only the manager and its loose heart are transient.
 let bell;
 function bellFrame(dt){
  if(!bell||state().bellHeart||sequence||townCucco.playing)return;
  const {x,z}=hero.position;
  if(!bell.rang){
   const u=520-Math.floor(x*16),v=336-Math.floor(z*16);
   if(u<0||u>=32||v<0||v>=32||!canUseCape()||palaceMotion.height()<=24/16)return;
   sound('bell');bell.rang=true;return
  }
  bell.frame+=dt*60;
  const f=bell.frame;
  bell.actor.rotation.z=f<90?.55*(1-f/90)*sin(f*pi/12):0;
  if(f<90)return;
  if(!bell.piece)bell.piece=asset('ItemHeartPiece',active,31.5,20,.8,bell.base+1.5);
  // GraveyardKey type 1, initial height 24, gravity 0x1800 per frame.
  const h=Math.max(0,24-(f-90)*(f-91)*3/64);
  const p=bell.piece;
  p.position.y=bell.base+.22+h/16;p.rotation.y+=dt*2;
  if(h>0||tiny||palaceMotion.airborne()||!onHeroLevel(bell.base)||hypot(x-31.5,z-20)>.78)return;
  state().bellHeart=true;p.removeFromParent();
  begin((function*(){yield* reward(99);journeyGoal()})());
  return true
 }
 function fly(dt){
  palaceMotion.update(dt);palaceMotion.animate(dt);bellFrame(dt)
 }
 // Town room list 0x0EECBC, DUST 0x53. Sprite 0x1EB frame 1 at
 // 0x321D72 holds eleven five-byte records. The loose pieces spawn
 // at their signed x and y offsets plus eight pixels (sub_08044310).
 const carpetOffsets=[[10,9],[-2,21],[8,-5],[-9,8],[23,0],[-26,4],
  [-2,-11],[-14,-5],[18,-14],[5,-24],[-18,-16]];
 let dust=[],suction=0;
 function carpet(){
  dust=[];suction=0;
  if(dungeon.wild?.carpetClean)return;
  for(const [u,v] of carpetOffsets){
   const x=(544+u)/16,z=(592+v)/16,y=groundHeight(x,z)+.04;
   const o=shrineModel('ShrineDust',active,x,z,1.24,.32,1.16,y,u,0xffefd0,0x927342);
   o.userData.rom=0xeecbc;
   dust.push({o,x,z,y,size:o.scale.clone(),elapsed:0})
  }
 }
 function carpetFrame(dt){
  if(!dust.length)return;
  const p=hero.position,dx=34-p.x,dz=37-p.z,d=hypot(dx,dz),a=hero.rotation.y;
  if(gust.active&&!tiny&&(d<1||d<4.5&&dx*sin(a)+dz*cos(a)>.74*d)){
   suction+=dt*60;
   while(suction>=8){
    suction-=8;
    const piece=dust.findLast(q=>!q.elapsed);
    if(!piece)break;
    piece.elapsed=.001;
    if(piece===dust[0]){
     (dungeon.wild??={}).carpetClean=true;
     sound(3);saveGame()
    }
   }
  }else suction=0;
  for(const q of dust){
   if(!q.elapsed||!q.o.visible)continue;
   const t=Math.min(1,q.elapsed+=dt*4);
   q.o.position.set(q.x+(p.x-q.x)*t,q.y+.52*t,q.z+(p.z-q.z)*t);
   q.o.scale.copy(q.size).multiplyScalar(1-.95*t);
   if(t===1){q.o.visible=false;if(q===dust[0])dust=[]}
  }
 }
 // beedle.c sub_0806346C. The two middle lanes can select either the
 // shopkeeper or a bottle depending on the direction Link faces.
 function target(){
  const {x,z}=hero.position;
  const col=Math.max(0,Math.min(5,(Math.floor(x*16)-db.beedle.x+48)>>4));
  const row=Math.max(0,Math.min(4,(Math.floor(z*16)-db.beedle.y+24)>>4));
  const direction=Math.round(2-hero.rotation.y*2/pi)&3;
  return db.targets[row][4*col+direction]
 }
 function beedle(){
  const e=db.beedle;
  if(!dungeon.wild?.carpetClean||!(e.flags&(1<<townRoute.progress())))return;
  const p=townPerson(e,'FestivalBeedle','Beedle',1.43);
  let greeted=false;
  function* speakToShop(i,type){
   face(p,hero);
   try{
    if(!greeted){greeted=true;yield* speak(p,43,16)}
    if(!i)return yield* speak(p,43,13);
    if(!type)return yield* speak(p,43,14);
    yield* speak(p,43,type.offer,type.price);
    if(!(yield* roadChoice('Buy',"Don't buy")))return yield* speak(p,43,8);
    if(dungeon.rupees<type.price)return yield* speak(p,43,9);
    const slot=bootsQuest.openBottle();
    if(!slot)return yield* speak(p,43,10);
    if(Object.values(dungeon.road.brews||{}).includes(type.id))return yield* speak(p,43,11);
    yield* speak(p,43,7);
    yield* bootsQuest.fill(slot,type.id);saveGame();
    yield* speak(p,43,12)
   }finally{p.rotation.y=0}
  }
  db.counters.forEach(([dx,dy],i)=>{
   let point=p,type=null;
   if(i){
    const id=db.products[i];
    // Beedle's rack unlocks yellow, blue, then orange in harvest order.
    const needed=({5:1,1:2,4:3})[i]||0;
    if((dungeon.picoBloom?.harvests||0)>=needed)type={...bootsQuest.brew(id),id};
    point=roadPoint(type?.name||'Empty Bottle',e.x+dx,e.y+dy,null);
    point.userData.rom=db.rack.addr;
    asset(type?.model||'ItemBottle',point,0,0,.79,0)
   }
   point.userData.marketDisplay=true;
   journeyLocks.push(point);
   if(!tiny){
    point.userData.approach=()=>target()===i;
    npc(point,()=>speakToShop(i,type))
   }
  })
 }
 function street(){
  carpet();
  beedle();
  const base=groundHeight(31.5,20);
  // LA ItemSeaLilysBell, also used in the Dark Hyrule Castle tower.
  // Carry the bell on the two tower caps, leaving the street open below.
  for(const side of [-1,1]){
   const span=shrineModel('StoneWall',active,31.5+1.24*side,20,2.7,.42,.71,base+3.75,0,0x96a7bf);
   span.rotation.z=-side*.22
  }
  shrineModel('StonePillar',active,31.5,20,.61,.65,.82,base+3.89,0,0xffd284);
  bell={actor:asset('DarkBell',active,31.5,20,1.15,base+2.87),base,frame:0};
  const level=townRoute.progress();
  function resident(e,key,name,height,action){
   if(!(e.flags&(1<<level))||people.some(p=>p.userData.rom===e.addr))return;
   const p=townPerson(e,key,name,height);
   p.userData.type2=e.type2;
   if(!tiny)npc(p,function*(){
    const angle=p.rotation.y;
    face(p,hero);yield* action(p);p.rotation.y=angle
   });
   journeyLocks.push(p);
   return p
  }
  resident(db.collector,'FestivalTown8','Herb',1.32,collector);
  resident(db.neighbor,'FestivalTown11','Townsperson',1.32,neighbor);
  if(!townFusion.done(51))return;
  const merchant=resident(db.merchant,'NpcTarin','Goron Merchant',1.72,greeting);
  if(!merchant)return;
  // GoronMerchantShopManager rerolls unsold pieces on each entry.
  // Restock all three only on a later visit after that dungeon clears.
  const s=state(),shop=s.goronShop??={level:0,sold:0};
  const restock=[dungeon.earth,dungeon.fire,level>=5,s.lv4Clear||level>=6];
  if(shop.sold===7&&restock[shop.level]){
   shop.sold=0;shop.level++
  }
  db.stock.forEach(([min,count,x,y],slot)=>{
   if(shop.sold&(1<<slot))return;
   const piece=min+random(count),o=group(active);
   placeAt(o,x,y);
   Object.assign(o.userData,{name:'Kinstone piece',piece,slot,reach:1.75});
   o.display=townRent.stone(townFusionData.shapes[piece],0,o,.89);
   // The fusion overlay normally draws over the hero. An item on the
   // market rug belongs behind somebody walking past it.
   if(!stallMaterials.has(piece)){
    const m=o.display.material.clone();m.depthTest=true;m.alphaTest=.2;
    stallMaterials.set(piece,m)
   }
   o.display.material=stallMaterials.get(piece);
   o.display.position.y=.69;
   people.push(o);
   if(!tiny)npc(o,()=>purchase(o,merchant,shop))
  })
 }
 function* greeting(p){
  const {level,sold}=state().goronShop;
  if(sold===7&&level===4)return yield* speak(p,63,57);
  yield* speak(p,44,sold===7?27:26)
 }
 function* purchase(o,p,shop){
  const {piece,slot}=o.userData,price=db.prices[shop.level][slot];
  if(shop.sold&(1<<slot))return;
  yield* speak(p,44,28,price);
  if(!(yield* roadChoice('Buy',"Don't buy")))return yield* speak(p,44,29);
  if((dungeon.rupees||0)<price)return yield* speak(p,44,30);
  if(!townFusion.give(piece))return yield* speak(p,44,31);
  dungeon.rupees-=price;shop.sold|=1<<slot;
  o.visible=false;npc(o,null);hud();saveGame();
  yield* townFusion.award(piece);
  yield* speak(p,44,shop.sold===7?33:32)
 }

 // Match each USA track number to a different supplied LA recording.
 // Use the same song registry, loop samples and playback as room cues.
 let records;
 function library(){
  function tune(name,start=0){
   const index=songs.indexOf(name);
   if(index!==-1)return index;
   soundtrack.loopStart.push(start/48000);
   return songs.push(name)-1
  }
  return {
   1:tune('06_Field_First'),3:tune('84_Title_NoIntro'),4:tune('08_Fanfare_Sword'),
   5:tune('05_BigItemGetFanfare'),6:tune('16_Fairy'),9:tune('82_Ending'),
   10:tune('83_GameOver',114688),11:tune('20_MarineSing',372736),12:tune('21_ItemGetFanfare'),
   13:tune('77_LastBoss_DemoText'),14:tune('07_Owl'),15:tune('04_House_First'),
   17:tune('79_LastBossWin',587776),19:tune('65_ResuscitationOfChiken'),
   20:tune('19_House'),21:tune('66_ChikenHut',186368),22:tune('15_Shop'),
   23:tune('34_Dangeon2_PotCave',86016),24:tune('46_DreamShrine'),25:tune('10_Field_Normal'),
   26:tune('38_Dangeon_Castle'),28:tune('42_AnimalVillage'),29:tune('12_StrangeForest'),
   30:tune('RecorderField_TaruTaru'),31:tune('RecorderField_FushigiNoMori'),32:tune('11_Meve'),
   33:tune('55_GhostHouse',157696),34:tune('50_TaruTaru_AfterRescue',6924288),
   35:tune('76_Dangeon_HolyEgg',243712),36:tune('44_DreamShrine_Entrance'),
   37:tune('23_Dangeon1_TailCave'),38:tune('72_Dangeon7_TurtleRock'),
   39:tune('67_Dangeon7_TowerOfEagle'),40:tune('52_Dangeon4_BasinAngler',258048),
   41:tune('57_Dangeon5_CatFish',129024),42:tune('07_OwlLast',387072),
   43:tune('24_Dangeon_2DCave',1017856),44:tune('ShellHouse'),
   45:tune('25_Dangeon_BossMiddle'),46:tune('26_Dangeon_Boss'),
   47:tune('69_Dangeon7_Boss_event',1792000),48:tune('78_LastBoss_Appear-Battle',903168),
   49:tune('58_DefeatLoop',487424),50:tune('LastBossFinal',1376256),
   51:tune('71_Dangeon7_EntranceBattle',989184),52:tune('22_Cave'),53:tune('PanelShadowLink'),
   54:tune('03_NameInput',831488),55:tune('50_TaruTaru'),56:tune('18_GameShop'),
   58:tune('32_Wright'),59:tune('62_Dangeon6_TempleOfFace')
  }
 }
 function* phonograph(p){
  yield* speak(p,51,1);
  if(!(yield* roadChoice()))return;
  records??=library();
  const max=state().gameClear||dungeon.dark?.gameClear||staffRoll(state())?52:28;
  let playing=0;
  p.track??=1;
  const adjust=d=>p.track=1+(p.track-1+max+Math.sign(d))%max;
  const caption=()=>source.groups[51][2].split('{Color:Blue}')[0].trim()
   .replace('{Var:1}',p.track).replace(/\{04:\w+\}/g,'');
  const labels=()=>[playing===p.track?'Stop':'Play','▲','▼','Quit'];
  soundtrack.cue(null);
  try{
   for(;;){
    const choice=yield* picker(p,'51:2',caption,labels,adjust,3);
    if(choice===3)return;
    if(choice)adjust(choice===1?1:-1);
    else{
     playing=playing===p.track?0:p.track;
     if(!playing){soundtrack.cue(null);continue}
     const [id,frames]=db.tracks[playing],index=records[id];
     soundtrack.cue(index);
     if(music?.track===index){
      music.currentTime=0;
      // Fanfare and ending slots play once. Let the supplied LA
      // recording finish at its own length rather than cutting it.
      if(frames>0){
       const recording=music;
       recording.loop=false;
       recording.onended=()=>{
        if(music!==recording||zone!==index)return;
        playing=0;soundtrack.cue(null);
        if(dialog?.id==='51:2')dialog.select(0)
       }
      }
     }
    }
   }
  }finally{soundtrack.cue(soundtrack.track(room))}
 }
 return {borlov,chests,street,fly,bellFrame,carpetFrame,preventExit,trade,figurine,display,medal,music:phonograph,pool}
})();
