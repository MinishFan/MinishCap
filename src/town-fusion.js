'use strict';
const townFusion=(()=>{
 const R=townFusionData;
 const isWall=id=>id>=102&&id<=106;
 // Keep the town export's assigned room names, tile changes and sprites.
 // The complete table also includes the standalone golden interactions.
 Object.assign(R.partners,fuserData.partners);
 for(const [id,e] of Object.entries(fuserData.events))R.events[id]??=e;
 const wall=townPeopleData.wall;
 // The wall lives in the town actor export. Register its partner record
 // with its events so saved cursors and pending offers validate too.
 Object.assign(R.events,wall.events);
 R.partners[wall.id]=wall;
 if(typeof fusionRewards!=='undefined')fusionRewards.bind(R);
 const partner=n=>R.partners[n];
 const state=()=>((dungeon.town??={}).fusions??={done:{},cursor:{},offers:{},claimed:{}});
 // Only while constructing the first view of a terrain change. Never
 // roll back a completed pairing or a spent half in the save itself.
 let beforeChange;
 function done(id){
  if(beforeChange===id)return false;
  const s=dungeon.town;
  if(id>=1&&id<=5)return !!dungeon.sky?.cloud?.flags?.['pair'+id];
  if(id===9)return !!dungeon.sky?.source;
  if(id===50)return !!dungeon.road?.fused;
  if(id===27)return !!s?.eastHouse;
  if(id===11)return !!s?.carpenterFused;
  if(id===44&&s?.marcy)return true;
  return !!(s?.fusions?.done?.[id]||dungeon.wind?.fused?.[id])
 }
 function total(){
  let n=0;
  for(let id=1;id<=100;id++)if(done(id))n++;
  return n
 }
 // The bag lists pieces still in hand. The tutorial and golden matches
 // keep their own story records so they cannot spend ordinary halves.
 function bag(){
  const {road,flame,wind,sky}=dungeon;
  const starter=!!road?.kinstone&&!road.fused;
  const regular=(road?.cavePieces?.length||0)+(flame?.kinstones?.length||0)+Number(starter);
  // Castor Wilds keeps the chest flags after the statues take the pieces.
  // Cloud Tops removes each spent piece from its array immediately.
  const wilds=wind?.opened?0:[6,7,8].filter(id=>wind?.pieces?.[windFusionData[id].piece]&&!done(id)).length;
  const royal=!!sky?.gustaf&&!sky.source;
  const clouds=sky?.cloud?.pieces?.length||0;
  const golden=wilds+Number(royal)+clouds;
  if(road?.kinstone||regular||golden)return {held:regular+golden,golden,starter,wilds,royal,clouds}
 }
 function count(piece){
  return [dungeon.road?.cavePieces,dungeon.flame?.kinstones].reduce((n,b)=>n+(b?.filter(i=>i===piece).length||0),0)
 }
 function give(piece){
  if(!R.shapes[piece]||count(piece)>=99)return false;
  (dungeon.road.cavePieces??=[]).push(piece);return true
 }
 function* award(piece){
  const half=townRent.stone(R.shapes[piece],0,hero,1.35);
  // The player's half occupies the left of the paired sprite. Keep its
  // visible portion centered over the item pose, above Link's forehead.
  half.center.set(.38,.24);
  yield* item(92,'KinstoneBag',undefined,half)
 }
 // USA AddKinstoneToBag caps stock at 99. A chest still opens and
 // presents its assigned half, even when the count cannot increase.
 function* chestPiece(piece){
  give(piece);
  yield* award(piece)
 }
 function identify(e){return R.actors[e.addr]??fuserData.actors[e.addr]}
 function claimed(id){
  if(id===58)return !!dungeon.road?.caveChests?.[1016808];
  if((id===92||id===93)&&dungeon.sky?.valley?.chests?.['fusion'+id])return true;
  return !!dungeon.town?.fusions?.claimed?.[id]
 }
 function claim(id){state().claimed[id]=true}
 // Only offer pieces after the bag tutorial. The mood belongs to the
 // actor's current visit. The pending half belongs to the save slot.
 const small=id=>id===57||id===72||id>=77&&id<=101||id>=112;
 // The village, Woods and Crenel use a normal-sized player rig indoors.
 // The outdoor size flag is restored only on the way out. The resident
 // remains a Minish partner throughout that visit.
 const enlarged=new Set(['belari','elder','sideHouse','rockCrack','mine','mine16','mine17']);
 const minishVisit=()=>tiny||enlarged.has(room);
 let marker,target;
 function eligible(f){
  return !!(f&&dungeon.road?.fused&&dungeon.road.kinstone&&townRoute.progress()>=f.level)
 }
 function shared(){
  const start=Math.floor(gameRandom()*R.shared.length);
  for(let n=0;n<R.shared.length;n++){
   const id=R.shared[(start+n)%R.shared.length];
   if(!done(id))return id
  }
 }
 function offer(p){
  const n=p.userData.fuser,f=partner(n);
  if(isWall(n)){
   if(!dungeon.road?.kinstone||townRoute.progress()<f.level)return
  }else if(!eligible(f)||!!minishVisit()!==small(n))return;
  // The scrub becomes friendly when Link reflects its nut. This can
  // happen after the room's actors have already been created.
  if(n>=109&&n<=111&&!dungeon.road.scrubs?.[room])return;
  // TingleSiblings_MakeInteractable suppresses the follow-up offer
  // after each sibling's tree opens, including on a restored visit.
  if(!dungeon.town?.magicBoomerang&&(n===59&&done(89)||n===62&&done(90)))return;
  const s=state();
  let id=s.offers[n],i=s.cursor[n]||0;
  if(!id||done(id)){
   for(;i<f.offers.length;i++){
    id=f.offers[i];
    if(id===255)id=shared();
    if(id&&!done(id))break
   }
   s.cursor[n]=i;
   if(i>=f.offers.length){delete s.offers[n];return}
   s.offers[n]=id
  }
  // Existing landlord/tenant code stages the first two house events.
  if(id===11||id===27)return;
  // Din, Nayru and Farore all suppress later offers until progress 7.
  if(n>=66&&n<=68&&i&&townRoute.progress()<7)return;
  p.userData.willing??=gameRandom()*100<f.stability;
  if(!p.userData.willing)return;
  return id
 }
 function wallContact(p){
  if(p.userData.fuser!==wall.id)return goronRooms.wallContact(p);
  // NPC4E_ChangeInteractableHitbox(5) and GetInteractableObject.
  const dir=Math.round((pi-hero.rotation.y)*2/pi)&3;
  const [dx,dz,w,h,mask]=wall.hit,i=(tiny?8:0)+dir*2;
  if(mask&(1<<dir))return false;
  const u=Math.floor(hero.position.x*16),v=Math.floor(hero.position.z*16);
  const x=u+wall.offsets[i]-p.position.x*16-dx;
  const z=v+wall.offsets[i+1]-p.position.z*16-dz;
  return x>=-w&&x<w&&z>=-h&&z<h&&groundCodes[(v>>4)*W+(u>>4)]!==15
 }
 function nearby(){
  if(sequence||!dungeon.road?.kinstone||!hero.visible||!$('shade').hidden||!toolsAvailable()||
     movingTool||rolling||slash||heldStone||gust.active||rockBusy()||windCombat.aiming||
     roadItems.holding||roadItems.spinning||roadItems.charging||flames.casting||fortRoute.digging||
     wildRoute.dashing||wildRoute.sinking||flippers.falling||flames.inPit||windCap.active||palaceMotion.airborne()||sky.busy())return;
  // Keep the Left shortcut, touch button and replay on the same partner.
  // The tutorial and housing scripts take priority over ordinary offers.
  if(onCrenelRoad()){
   const man=crenelFusionPartner();
   if(man)return {p:man,tutorial:true};
   const rent=townRent.nearby();
   if(rent)return rent
  }else if(!['smith','elder','sideHouse','village','side'].includes(room))return;
  let found,dist=Infinity;
  for(const p of people){
   if(!p.userData.fuser||!p.visible)continue;
   if(isWall(p.userData.fuser)?!wallContact(p):!withinReach(p))continue;
   if(p===townVisit.mail?.p&&(townVisit.mail.hop||townVisit.mail.layer!==townBridge.current()))continue;
   const d=talkDistance(p),id=offer(p);
   if(!id||d>=dist)continue;
   found={p,id};dist=d
  }
  return found
 }
 function tick(){
  const found=nearby();
  target=found?.p;
  $('fuseTown').hidden=!found;
  if(marker)marker.visible=false;
  if(!found||found.tutorial)return; // Hurdy has his own bobbing half.
  const {p}=found,shape=R.shapes[R.events[found.f?.offer??found.id].piece];
  if(marker?.parent!==active||marker.userData.shape!==shape.shape){
   marker?.removeFromParent();
   marker=townRent.stone(shape,1,active,1.08);marker.userData.shape=shape.shape
  }
  marker.position.copy(p.position);marker.position.y+=tiny&&!townRoute.macro()?1.12:2.1;
  marker.visible=true
 }
 function fuse(){
  const found=nearby();
  if(!found)return false;
  if(found.tutorial)return tryCrenelFusion(found.p);
  if(found.f)return townRent.fuse(found);
  begin(match(found.p,found.id));return true
 }
 function* say(p,id){if(id)yield* townSpeech(p,id>>8,id&255)}
 function* match(p,id){
  const n=p.userData.fuser,f=partner(n),e=R.events[id];
  if(!e||offer(p)!==id||isWall(n)&&!wallContact(p))return;
  const lines=n===65&&id===33?f.first:f.lines;
  const angle=p.rotation.y,origin=room,address=p.userData.rom;
  face(hero,p);face(p,hero);if(marker)marker.visible=false;
  yield* say(p,lines[0]);
  const data=R.shapes[e.piece],bag=townRent.bagFor(e.piece);
  const pair=group(active,p.position.x,p.position.y+2.35,p.position.z);
  if(p.animation?.key==='TingleSibling')tingleFusion.start(p,pair);
  const a=townRent.stone(data,0,pair,2.25),b=townRent.stone(data,1,pair,2.25);
  a.position.x=-1.12;b.position.x=1.12;
  if(!bag){
   a.material=a.material.clone();a.material.opacity=.23;
   yield* roadOptions(['No matching '+(e.piece<113?'red':e.piece<115?'blue':'green')+' piece']);
   a.material.dispose()
  }
  if(!bag||!(yield* roadChoice('Fuse','Cancel'))){
   pair.removeFromParent();yield* say(p,lines[1]);p.rotation.y=angle;saveGame();return
  }
  yield {duration:.52,step(t){a.position.x=-1.12*(1-t*t);b.position.x=-a.position.x}};
  a.visible=b.visible=false;
  const filled=townRent.stone(data,2,pair,2.25);
  sound(7);yield {duration:.8,step(t){
   filled.scale.setScalar(2.25+.56*sin(pi*t));filled.position.y=.35*sin(pi*t)
  }};
  pair.removeFromParent();
  const index=bag.indexOf(e.piece);
  if(index<0||done(id))return;
  bag.splice(index,1);
  const s=state();s.done[id]=true;s.cursor[n]=isWall(n)||n===63?f.offers.length:(s.cursor[n]||0)+1;
  if(isWall(n))p.visible=false;
  for(const key of Object.keys(s.offers))if(s.offers[key]===id)delete s.offers[key];
  if(id===44)dungeon.town.marcy=true;
  if(total()===100)dungeon.road.allFusions=true;
  if(isWall(n)||n===63){
   if(typeof goronRooms!=='undefined')yield* goronRooms.reveal(id,e)
  }else if(id===31||id===18)yield* bankChange(id,e);
  else if(typeof fusionRewards!=='undefined')yield* fusionRewards.match(id,e);
  // A cutaway may have rebuilt the source room and all of its actors.
  if(room===origin&&!people.includes(p)){
   p=people.find(o=>address&&o.userData.rom===address)||people.find(o=>o.userData.fuser===n)
  }
  if(id===28)p=yield* fuserRooms.cutaway(p);
  else if(id===44||id===51)p=yield* cutaway(id,e,p);
  else yield* reveal(id);
  if(p){
   face(p,hero);yield* say(p,lines[2]);p.rotation.y=angle
  }
  if(room==='smith')saveGame();else journeyGoal()
 }
 // The east-bank Forest Minish opens the seven-by-four bank first,
 // then the one-tile Minish hole. The event scroll is not centred on
 // the changed tile. Rebuild the map for both actual collision states.
 function* bankChange(id,e){
  const from=room,here=hero.position.clone(),angle=hero.rotation.y,size=tiny;
  const {layer,room:lastRoom}=dungeon.town,deck=townBridge.current();
  function frame(){
   hero.visible=false;
   aim={position:new V((e.scrollX+120)/16,0,(e.scrollY+80)/16),offsetZ:0,zoom:Math.max(1,camera.right/7.5)};
   if(id===31)skyVeil.digMouth(skyROM.dig[e.to].find(a=>a.x===(e.x>>4)))
  }
  townRent.preview(true);
  try{
   tiny=false;beforeChange=id;
   yield* fadeTo(e.to,e.x,e.y,()=>{beforeChange=undefined;frame()});
   yield wait(36);
   sceneFor(e.to,e.x,e.y);frame();
   sound('block');
   const x=e.x/16,z=e.y/16;
   if(id===31){
    for(let i=-2;i<=2;i++)burst('chip',x+i,.15,z+.6,.68)
   }else burst('rock',x,.13,z,.64);
   yield wait(84)
  }finally{townRent.preview(false);beforeChange=undefined;tiny=size}
  dungeon.town.layer=layer;dungeon.town.room=lastRoom;
  yield* fadeTo(from,here.x*16,here.z*16,()=>{
   townBridge.sync(deck);populateJourney();hero.rotation.y=angle
  })
 }
 // Stamp and the traveling merchant have scripted scenes. Keep the
 // Postman's current path and bridge deck across the scene change.
 function* cutaway(id,e,p){
  const from=room,here=hero.position.clone(),angle=hero.rotation.y,addr=p.userData.rom;
  const deck=townBridge.current(),location=p.position.clone();
  const resume=from==='returnTown'?townStreetReturn():()=>{townBridge.sync(deck);populateJourney()};
  const s=dungeon.town,{layer,room:lastRoom}=s;
  const [x,y]=R.cameos[id];
  let actorHere;
  townRent.preview(true);
  try{
   yield* fadeTo(e.to,x,y,()=>{
    hero.visible=false;
    aim={position:new V((e.scrollX+120)/16,0,(e.scrollY+80)/16),offsetZ:0,zoom:Math.max(1,camera.right/7.5)};
    actorHere=id===44?actor('Stamp','NpcDrWrite',x,y,1.5):actor('Goron Merchant','GoronWorker2',x,y,1.72)
   });
   if(id===44){
    yield wait(60);yield* townSpeech(actorHere,14,4);yield wait(120)
   }else{
    yield motion(actorHere,[928,248],.25);yield wait(30);
    yield* townSpeech(actorHere,14,6);yield wait(15);yield motion(actorHere,[896,248],.25)
   }
  }finally{townRent.preview(false)}
  s.layer=layer;s.room=lastRoom;
  let speaker;
  yield* fadeTo(from,here.x*16,here.z*16,()=>{
   resume();hero.rotation.y=angle;
   speaker=people.find(o=>o.userData.rom===addr);
   if(speaker)speaker.position.copy(location)
  });
  return speaker
 }
 function* reveal(id){yield {speaker:'Map of Hyrule',html:mapGraphic(true,id),id:'fusionMap'}}
 function tiles(key){
  if(!dungeon.road?.fused)return;
  for(const [id,e] of byRoom[key]||[]){
   if(e.tiles&&done(id)!==(e.kind===4||e.kind===6||e.kind===7))roadTiles(e.tiles);
   if(e.kind===2&&done(id)){
    const i=(e.y>>4)*W+(e.x>>4);
    groundCodes[i]=R.chestMasks[+claimed(id)];landTypes[i]=claimed(id)?116:115
   }
  }
 }
 const byRoom={};
 for(const [key,e] of Object.entries(R.events))if(e.to)(byRoom[e.to]??=[]).push([Number(key),e]);
 function chest(id,e){
  const o=shrineProp('chest',e.x/16,e.y/16);
  o.userData.fusion=id;o.setOpen(+claimed(id));journeyLocks.push(o);
  if(claimed(id))return;
  o.userData.name='Open chest';
  people.push(npc(o,function*(){
   if(claimed(id))return;
   face(hero,o);sound(3);yield {duration:.42,step(t){o.setOpen(t)}};
   delete o.userData.talk;claim(id);
   const i=(e.y>>4)*W+(e.x>>4);groundCodes[i]=R.chestMasks[1];landTypes[i]=116;
   if(e.item===92)yield* chestPiece(e.amount);
   else if(e.item===63)yield* reward(63,e.amount);
   else if(e.item===101||e.item===30)yield* fusionRewards.chest(id,e);
   else{creditRupees(200);yield* item(e.item,'ItemRupeeGold')}
   journeyGoal()
  }))
 }
 function populate(){
  marker=target=null;
  if(typeof fuserRooms!=='undefined')fuserRooms.populate();
  if(room==='ranch'&&!done(41)){
   const p=townPerson(R.ranch,'GoronWorker1','Goron',1.72,pi);
   journeyLocks.push(p);
   fullSizeNpc(p,()=>say(p,R.goronLines[done(47)?0:1]))
  }
  if(!dungeon.road?.fused)return;
  if(!dungeon.road.allFusions&&total()===100)dungeon.road.allFusions=true;
  // Create pending offers before the entry checkpoint. Active and
  // inactive sizes share the same partner record.
  for(const p of people){
   const k=fuserData.actors[p.userData.rom];
   if(k>=77&&k<=94||k>=109&&k<=111)p.userData.fuser=k;
   if(townVisit.resume?.willing.has(p.userData.rom))p.userData.willing=townVisit.resume.willing.get(p.userData.rom);
   if(p.userData.fuser)offer(p)
  }
  for(const [id,e] of byRoom[room]||[]){
   if(e.kind===2&&done(id))chest(id,e);
   if(e.kind===24&&done(id)){
    // skyCloud.fieldWarp handles travel and records the first visit.
    const warp=shrineProp('warp',e.actor.x/16,e.actor.y/16);
    warp.userData.rom=e.actor.addr;warp.userData.fusion=id
   }
   if(e.kind===7&&e.index!==128&&id!==50)populateCrenelTree(e.actor,done(id))
  }
  townGolden.populate();townLilies.populate();townButterfly.populate()
 }

 return {identify,offer,match,count,give,award,chestPiece,done,total,bag,claimed,claim,populate,tiles,tick,fuse,get target(){return target}}
})();
