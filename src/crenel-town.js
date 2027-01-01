'use strict';
// Return to Hyrule Town after LV1_CLEAR. Script coordinates stay in GBA
// pixels. Only the persistent items and local flags belong to the save.
const townVisit={
 actors:new Map(),guards:[],pupils:[],birds:[],mail:null,flags:{},spin:null,seal:null,icon:null,westRail:null
};
const townHurdy='HurdyGurdyManFirstKinstone',townIntro='Npc4EFirstKinstone';
const townParade=[townHurdy,'KidKinstone1','KidKinstone2','KidKinstone3'];
// A world-event camera rebuilds the street, but is still the same visit.
// Keep visit-local data and rebind it to the newly assembled actors.
function townStreetReturn(){
 const {flags,mail}=townVisit,deck=townBridge.current(),guardTalk=dungeon.road.guardTalk;
 const stock=[],willing=new Map();
 for(const {userData:d} of people){
  if(d.piece&&d.slot!=null)stock[d.slot]=d.piece;
  if(d.rom&&d.willing!=null)willing.set(d.rom,d.willing)
 }
 return ()=>{
  townBridge.sync(deck);
  townVisit.resume={flags,mail,guardTalk,stock,willing};
  try{populateJourney()}finally{delete townVisit.resume}
 }
}
function* townSpeech(p,group,n,...values){
 for(const page of textPages(p.userData.name,group,n,...values))yield {...page,actor:p}
}
function* townResident(p,entry){
 // npcUtils.c ShowNPCDialogue. SET_FLAG survives leaving the room, while
 // the stallholders alternate replies only for the current visit.
 const [command,flag,first,again]=entry;
 const r=dungeon.road,flags=flag>>12===1?(r.townFlags??={}):townVisit.flags;
 const next=command===6?(tiny?first:again):
  command===4&&flag===0x2012?(dungeon.wild?.carpetClean?again:first):
  flags[flag]?again:first;
 if(command===2)flags[flag]=true;
 if(command===3)flags[flag]=!flags[flag];
 yield* townSpeech(p,...next);
 if(command===2)saveGame();
 yield wait(15)
}
function townPerson(e,key,name,height,angle=0){
 const o=actor(name,key,e.x,e.y,height);
 Object.assign(o.userData,{script:e.script,rom:e.addr,type:e.type,fuser:townFusion.identify(e)});
 o.rotation.y=angle;
 townVisit.actors.set(e.script,o);
 return o
}
function townSocket(person,joint){
 const {bones,skeleton}=person.animation,i=bones.findIndex(b=>b.name===joint);
 const holder=group(bones[i]);holder.matrixAutoUpdate=false;
 holder.matrix.copy(skeleton.boneInverses[i]);
 return holder
}
// The sentry patrols at x=1.5. Keep the top rail just in front of his
// boots, with its outer face flush to the existing stop at x=1.88.
function westGateRail(open){
 const x=1.815,base=group(active,x,groundHeight(x,15),13);
 base.name='West gate';
 const timber=(parent,z,y,width,length,across=false)=>{
  const o=shrineModel('WoodFenceSingle',parent,0,z,width,length,width,y);
  if(across)o.rotation.x=pi/2;
  return o
 };
 const band=(parent,z,y,width,length,across=false)=>{
  const o=timber(parent,z,y,width,length,across);
  o.traverse(m=>{if(m.isMesh)shrineTint(m,0xffd481,0x71431a)})
 };
 for(const z of [-.12,4.12]){
  timber(base,z,-.08,.27,.87);
  band(base,z,.61,.296,.092)
 }
 if(open)return null;
 const rail=group(base);
 rail.name='Sentry barrier';
 timber(rail,-.12,.22,.094,4.24,true);
 timber(rail,-.12,.47,.13,4.24,true);
 timber(rail,2,.19,.108,.3);
 for(const z of [.08,1.3,2.58,3.8])band(rail,z,.47,.157,.12,true);
 return rail
}
function populateCrenelTown(){
 const r=dungeon.road,v=townVisit,visit=typeof wildTown!=='undefined'&&wildTown.roster();
 const d=visit?{...crenelTownData.dialog,...visit.dialog}:crenelTownData.dialog;
 v.actors.clear();v.guards=[];v.pupils=[];v.birds=[];v.mail=null;
 v.flags=v.resume?.flags||{};v.spin=null;v.icon=null;v.westRail=null;
 if(room==='dojo'){
  const e=crenelROM.entities.dojo.find(e=>e.script==='BladeBrothers'&&e.type===1);
  const master=townPerson(e,'FestivalTown13','Swiftblade',1.72);
  const sword=asset('ItemSwordLv1',townSocket(master,'waist'),-.37,-.07,1.08,1.02);
  sword.rotation.set(.35,-.3,2.52);
  npc(master,()=>townLesson(master));journeyLocks.push(master);
  return
 }
 // GuardWest clears MACHI_02_HEISHI_TALK when the USA street script
 // starts. A spin proof is valid only on the visit when he requested it.
 r.guardTalk=v.resume?.guardTalk||false;
 v.westRail=westGateRail(r.gate);
 const residents=visit?.residents||[...crenelROM.entities.returnTown,
  ...wildROM.townBefore.residents.filter(e=>e.list===0xef7a0&&!dungeon.town?.libraryQuest)];
 for(const e of residents){
  const {script:s,type:t}=e;
  // The street list at 0xef0b0 already includes the two dogs and three
  // cats at global progress 2, before the second sanctuary visit.
  if(!visit&&e.kind==='npc'&&(e.subtype===44||e.subtype===53)){
   wildTown.extra(e,wildROM.townBefore.dialog);continue
  }
  if(visit&&wildTown.extra(e,d))continue;
  if(s==='Postman'){
   // script_Postman checks for the bag at street entry. The tutorial
   // gives it after that check. A saved visit with the bag can have a
   // courier even if Link declined the first match.
   if(v.resume?v.resume.mail:r.kinstone)townPostman(e,d.Postman);
   continue
  }
  if(s==='Anju'){
   const p=townPerson(e,'FestivalTown14','Anju',1.45,(4-e.paramD)*pi/4);
   npc(p,()=>townAnju(p));journeyLocks.push(p);
   continue
  }
  if(e.kind==='npc'&&(e.subtype===0x54||e.subtype===0x55)){
   const chick=e.subtype===0x55,name=chick?'Cucco Chick':'Cucco';
   const p=townPerson({...e,script:name},'NpcCucco',name,chick?.46:.87);
   wildTown.trackAnimal(p,chick?'Chick':'Cucco',e.layer);
   // cucco.c and cuccoChick.c reserve interaction for Minish Link.
   if(!chick&&e.layer===2){
    // The rooster's anchor is on the outer edge of the roof. Its height
    // belongs to that deck even when Link arrives on the street below.
    p.position.y=townRoute.beamHeight+.04;
    p.userData.reach=.95;
    p.userData.approach=()=>tiny&&townRoute.layer()===e.layer;
    npc(p,function*(){
     sound('cuccoCry');
     yield* townSpeech(p,13,dungeon.town.fusions?.cursor?.[p.userData.fuser]?0xb5:0xb4)
    })
   }
   v.birds.push({p,chick,height:p.position.y,wait:chick?30:60,hops:0,frame:0});
   continue
  }
  if(townParade.includes(s)){
   if(r.fused)continue;
   const man=s===townHurdy;
   const p=man?townPerson(e,'FestivalPercy','Hurdy-Gurdy Man',1.59):
     townPerson(e,'FestivalKid'+t,'Child',1.04);
   if(man){
    const bag=asset('KinstoneBag',townSocket(p,'spine_a'),.28,-.28,.6,.14);
    bag.rotation.y=pi*.78;
    npc(p,()=>firstTownFusion(p,true))
   }else npc(p,()=>townSpeech(p,18,lines(s)[0]));
   // The orchestrator loads the list before walking the tour into view.
   p.visible=!!r.kinstone;
   if(p.visible){
    placeAt(p,...moves(s).at(man?-1:-2));
    p.rotation.y=pi-ops(s,'SetAnimationState').at(-1)[0]*pi/4;
    if(man)townFusionMarker(p)
   }
   journeyLocks.push(p);
   continue
  }
  if((s==='GuardNorth'||s==='GuardEast')&&dungeon.flame?.cane)continue;
  if(s==='GuardWest'||s==='GuardEast'||s==='GuardNorth'){
   const p=soldier(e);
   v.actors.set(s,p);
   p.rotation.y=pi-ops(s,'SetAnimationState')[0][0]*pi/4;
   npc(p,s==='GuardWest'?()=>townGuard(p):()=>townResident(p,d[s]));
   v.guards.push(p);journeyLocks.push(p);
   continue
  }
  // The schoolyard group has no talk command. Its LookAt table and
  // movement timer come from script_Kid3 and kid.c sub_08062698..6C0.
  if(s==='Kid3'){
   const p=townPerson(e,'FestivalKid'+[0,6,7,8,4,0][t],'Child',1.04);
   journeyLocks.push(p);
   v.pupils.push({p,time:0,targets:ops(s,'LookAt')});
   continue
  }
  let choice,entry=d[s];
  if(s==='Townsperson1'||s==='Townsperson2'){
  const role=({1:'Storyteller',16:'Town4',17:'Town5',18:'Town0',19:'Town13'})[t]||'Town'+t;
   choice=['Festival'+role,t===1?'Storyteller':'Townsfolk',1.38,(4-e.paramD)*pi/4];
   entry=d.town[t]??wildROM.townBefore.dialog.town[t]
  }else if(s==='Kid1'||s==='Kid2'){
   choice=['FestivalKid'+t,'Child',1.04,(4-e.paramD)*pi/4];entry=d.kid[t]
  }else if(s==='MaidTown')choice=['CastleMaid','Castle Maid',1.46];
  else if(s==='Teachers')choice=['FestivalTraveler9','Teacher',1.5];
  else if(s==='Pina'||s==='Brocco')choice=['Festival'+s,s,1.38];
  if(!choice)continue;
  const p=townPerson(e,...choice);
  npc(p,()=>townResident(p,entry));journeyLocks.push(p)
 }
 townCucco.restore()
}

function* townAnju(p){yield* townCucco.offer(p)}
function townPostman(e,entry){
 const p=townPerson(e,'FestivalBeedle','Postman',1.43);
 const letter=asset('ItemDungeonMap',townSocket(p,'spine_a'),.28,.26,.4,.18);
 letter.rotation.set(-.27,-.12,.36);
 const talk=()=>townResident(p,entry);
 npc(p,talk);journeyLocks.push(p);
 townVisit.mail={p,talk,speed:ops('Postman','SetEntitySpeed')[0][0]/256,
  route:11,cursor:0,point:null,stop:false,blocked:0,hop:0,wait:0,layer:1}
 const previous=townVisit.resume?.mail;
 if(previous){
  Object.assign(townVisit.mail,previous,{p,talk});
  p.position.copy(previous.p.position);p.rotation.y=previous.p.rotation.y;
  p.visible=previous.p.visible;p.userData.airborne=!!previous.hop;
  if(previous.hop)p.userData.talk=null
 }
}
function nextMailStop(m){
 // postman.c sub_0806076C. Negative commands switch decks, jump,
 // disappear at the post office or start another delivery off camera.
 const {coords,paths}=crenelTownData.post;
 const p=m.p;
 m.layer=1;
 while(!m.point&&!m.wait){
  const path=paths[m.route],op=path[m.cursor++];
  if(op>0){m.point=coords[op];p.visible=true;break}
  if(op===-1){m.hop=.001;continue}
  if(op===-2||op===-3){m.layer=op===-2?1:2;continue}
  if(op===-4){p.visible=false;m.wait=30;break}
  const choices=path[m.cursor],first=Math.floor(gameRandom()*choices.length);
  m.cursor=0;
  for(let i=0;i<choices.length;i++){
   m.route=choices[(first+i)%choices.length];
   if(op===0)break;
   const [x,y]=coords[paths[m.route][0]];
   const hidden=abs(focus.x-x/16)>camera.right/camera.zoom+1||abs(focus.z-y/16)>viewHalfDepth()+1;
   if(hidden||i===choices.length-1){
    placeAt(p,x,y);p.visible=true;m.cursor=1;break
   }
  }
 }
}
function movePostman(m,dt){
 const {p}=m,pos=p.position,frames=dt*60;
 if(m.wait){m.wait=Math.max(0,m.wait-frames);return}
 if(!m.point)nextMailStop(m);
 if(!m.point)return;
 const dx=m.point[0]-pos.x*16,dy=m.point[1]-pos.z*16,len=hypot(dx,dy);
 if(!len){m.point=null;return}
 const u=dx/len,v=dy/len;
 p.rotation.y=Math.atan2(u,v);
 // gUnk_0810AA70 tests a box ahead of the courier. If Link keeps
 // blocking him for 300 frames he jumps and resumes the delivery.
 const range=m.stop?32:16;
 m.layer=townBridge.next(pos.x,pos.z,m.layer);
 const stop=m.layer===townBridge.current()&&!m.hop&&
  abs((hero.position.x-pos.x)*16-16*u)<range&&abs((hero.position.z-pos.z)*16-16*v)<range;
 m.blocked=Math.max(0,m.blocked+(stop?frames:-frames));
 if(m.blocked>=300){m.hop=.001;m.blocked=0}
 m.stop=stop&&!m.hop;
 if(m.stop)return;
 const step=Math.min(len,m.speed*frames);
 pos.x+=u*step/16;pos.z+=v*step/16;
 if(step===len)m.point=null;
 let jump=0;
 if(m.hop){
  m.hop+=frames;
  jump=Math.max(0,2*m.hop-.5*(24/256)*m.hop*m.hop)/16;
  if(!jump)m.hop=0
 }
 p.userData.talk=jump?null:m.talk;
 p.userData.airborne=!!jump;
 m.layer=townBridge.next(pos.x,pos.z,m.layer);
 pos.y=groundHeight(pos.x,pos.z,m.layer)+.04+jump
}
function moveTownBird(b,dt){
 if(b.wait>0){b.wait-=dt*60;return}
 if(!b.hops){
  b.p.rotation.y=gameRandom()<.5?pi/2:-pi/2;
  b.hops=1+Math.floor(gameRandom()*(b.chick?4:2))
 }
 b.frame+=dt*60;
 const speed=b.chick?1:1.5,gravity=(b.chick?48:40)/256;
 const h=Math.max(0,speed*b.frame-.5*gravity*b.frame*b.frame);
 b.p.position.y=b.height+h/16;
 if(h===0){
  b.frame=0;
  if(!--b.hops)b.wait=(b.chick?30:60)+Math.floor(gameRandom()*32)
 }
}

function crenelTownGoal(){
 const r=dungeon.road;
 if(room==='dojo'){
  const e=crenelROM.entities.dojo.find(e=>e.script==='BladeBrothers');
  if(r.spin)return {label:'Leave the dojo',x:120,y:H*16-4};
  if(r.training)return {label:'Hold Space to charge, then release',x:120,y:80};
  return {label:'Talk to Swiftblade',x:e.x,y:e.y}
 }
 if(!r.kinstone){
  const [x,y]=regions(townIntro)[0];return {label:'Walk under the south bridge',x,y}
 }
 if(!r.fused){
  const [x,y]=moves(townHurdy)[1];return {label:'Fuse Kinstones with ← or Interact',x,y}
 }
 if(!r.spin){
  const {x,y}=crenelROM.exits.returnTown.find(e=>e.to==='dojo');
  return {label:'Visit Swiftblade’s school',x,y}
 }
 if(!r.gate)return {label:r.guardTalk?'Show the guard a Spin Attack':'Talk to the west guard',x:40,y:248};
 return null
}

function* townLesson(master){
 const r=dungeon.road,m=crenelTownData.master;
 if(r.spin&&typeof dojoRooms!=='undefined'&&dojoRooms.lesson)return yield* dojoRooms.lesson(master);
 if(r.spin)return yield* townSpeech(master,...m.newSword);
 if(r.training)return yield* townSpeech(master,...m.remind);
 yield* townSpeech(master,...m.hello);
 yield* townSpeech(master,...m.offer);
 if(!(yield* roadChoice('Please','No, thanks'))){
  yield* townSpeech(master,70,95);master.rotation.y=0;return
 }
 yield motion(hero,moves('PlayerAtBladeBrothers')[0]);
 hero.rotation.y=pi;face(master,hero);
 do{
  yield* townSpeech(master,...m.lesson)
 }while(!(yield* roadChoice()));
 const delays=ops('BladeBrothers','Wait');
 yield wait(delays[0][0]);cue(master,'teach');
 yield* townSpeech(master,...m.possess);
 cueOnce(master,'show');
 yield wait(22);
 yield* roadItems.demo();
 yield wait(delays[1][0]);
 release(master);
 yield* townSpeech(master,...m.tryIt);
 r.training=true;journeyGoal()
}
function* townPassLesson(master){
 const r=dungeon.road;
 soundtrack.cue(null);
 sound(7);yield wait(ops('BladeBrothers','Wait')[2][0]);
 soundtrack.cue(soundtrack.trained);
 face(master,hero);face(hero,master);
 yield* townSpeech(master,...crenelTownData.master.success);
 yield* item(72,'TigerScroll');
 soundtrack.cue(soundtrack.track(room));
 master.rotation.y=0;r.training=false;r.spin=true;
 journeyGoal()
}
function* townGuard(p){
 const r=dungeon.road,[unsafe,open,request]=lines('GuardWest');
 r.guardTalk=!!r.spin&&!r.gate;
 yield* townSpeech(p,52,r.gate?open:r.spin?request:unsafe);
 journeyGoal()
}
function* townOpenGate(p){
 face(p,hero);sound(7);
 yield* townSpeech(p,52,lines('GuardWest')[3]);
 // Retract on the same timeline as the guard's scripted walk.
 const rail=townVisit.westRail,walk=motion(p,moves('GuardWest')[0]);
 yield {duration:walk.duration,step(t){
  walk.step(t);rail.position.y=-.64*t*t*(3-2*t)
 }};
 rail.removeFromParent();townVisit.westRail=null;
 p.rotation.y=pi/2;
 dungeon.road.gate=true;journeyGoal()
}
function townInRegion(x,y,extent){
 return abs(hero.position.x*16-x)<=(extent&255)&&abs(hero.position.z*16-y)<=(extent>>8)
}
function crenelTownSpin(){
 if(sequence)return;
 const r=dungeon.road,v=townVisit;
 if(room==='dojo'&&r.training&&!r.spin)v.spin=townPassLesson(v.actors.get('BladeBrothers'));
 if(room!=='returnTown'||!r.spin||r.gate||!r.guardTalk)return;
 const p=v.actors.get('GuardWest');
 if(p&&townInRegion(p.position.x*16,p.position.z*16,ops('GuardWest','CheckPlayerInRegion2')[0][0]))
  v.spin=townOpenGate(p)
}
function crenelTownBlocked(x,z){
 if(room!=='returnTown')return false;
 // Until the guard gives permission his spear spans the west passage,
 // even when a roll or a pointer route would otherwise pass on one side.
 return !dungeon.road.gate&&x<1.88&&z>=13&&z<17
}

// Each actor advances independently until the 0x40 dialogue cue and
// the four arrival bits. A textbox pauses the current movement together.
function townProcession(departing){
 const jobs=townParade.map((script,i)=>{
  const p=townVisit.actors.get(script),pts=moves(script);
  p.visible=true;
  const speed=ops(script,'SetEntitySpeed')[+departing][0]/256;
  if(!departing)return {p,pts:i?pts.slice(0,-1):pts,speed,script,delay:0};
  const x=p.position.x*16,y=p.position.z*16;
  if(!i)return {p,pts:[[x+ops(script,'MoveToOffset')[0][0],y]],speed,delay:0};
  const dx=ops(script,'WalkEast')[0]?.[0]||0,dy=ops(script,'WalkNorth')[0][0];
  const path=dx?[[x+dx,y]]:[];
  path.push([x+dx,y-dy],pts.at(-1));
  return {p,pts:path,speed,delay:ops(script,'Wait')[0][0]/60}
 });
 let remaining=Math.max(...jobs.map(({p,pts,speed,delay})=>{
  let x=p.position.x*16,y=p.position.z*16,total=delay;
  for(const [u,v] of pts){total+=hypot(x-u,y-v)/(speed*60);x=u;y=v}
  return total
 }));
 return frames=>{
  const duration=frames===undefined?remaining:frames/60;
  remaining-=duration;
  let progress=0;
  return {duration,step(t){
   const dt=(t-progress)*duration;progress=t;
   for(const job of jobs){
    const {p,pts,speed,script}=job;
    let left=dt;
    if(job.delay>0){const d=Math.min(job.delay,left);job.delay-=d;left-=d}
    while(left>1e-8&&pts.length){
     if(!job.move){job.move=motion(p,pts[0],speed);job.elapsed=0}
     const step=Math.min(left,job.move.duration-job.elapsed);
     job.elapsed+=step;left-=step;
     job.move.step(job.elapsed/job.move.duration);
     if(job.elapsed+1e-8<job.move.duration)break;
     pts.shift();job.move=null;
     if(!pts.length){
      if(departing)p.visible=false;
      else p.rotation.y=pi-ops(script,'SetAnimationState').at(-1)[0]*pi/4
     }
    }
   }
  }}
 }
}
function* townKinstoneIntro(){
 const who=townVisit.actors.get(townHurdy),[invite,bag,explain]=lines(townIntro);
 const player='PlayerAtFirstKinstone';
 hero.rotation.y=-pi/2;
 yield wait(ops(player,'Wait')[0][0]);
 yield motion(hero,moves(player)[0],ops(player,'SetEntitySpeed')[0][0]/256);
 hero.rotation.y=-pi/2;
 const walk=townProcession(false);
 const [first]=moves(townHurdy)[0];
 yield walk((first-who.position.x*16)*256/ops(townHurdy,'SetEntitySpeed')[0][0]);
 yield* townSpeech(who,18,invite);
 yield walk();hero.rotation.y=pi;
 yield* townSpeech(who,18,bag);
 cueOnce(who,'give');
 yield* item(103,'KinstoneBag');
 hero.rotation.y=pi;
 townFusionMarker(who);
 yield wait(ops(townHurdy,'Wait')[0][0]);
 do{
  yield* townSpeech(who,18,explain)
 }while(!(yield* roadChoice()));
 yield* townSpeech(who,18,5);
 dungeon.road.kinstone=true;
 journeyGoal()
}

// KINSTONE_72 from itemUtils.c and Hurdy's KINSTONE_32 use matching
// shape 15. Use their actual blue OBJ images and the fused graphic.
const fusionMaterials=[];
function townStone(index,parent,size){
 if(!fusionMaterials[index]){
  const map=albedoMap(crenelTownData.fusion.sprites[index]);
  map.flipY=true;map.magFilter=T.NearestFilter;
  fusionMaterials[index]=new T.SpriteMaterial({map,depthTest:false,depthWrite:false})
 }
 const sprite=new T.Sprite(fusionMaterials[index]);
 sprite.scale.setScalar(size);sprite.renderOrder=40;parent.add(sprite);
 return sprite
}
function townFusionMarker(p){
 const icon=townVisit.icon=townStone(1,active,1.18);
 icon.position.copy(p.position);icon.position.y+=2.12
}
function crenelFusionPartner(){
 if(room!=='returnTown'||sequence||!dungeon.road?.kinstone||dungeon.road.fused)return;
 const man=townVisit.actors.get(townHurdy);
 if(man?.visible&&distance(man.position)<=1.76)return man
}
function tryCrenelFusion(man=crenelFusionPartner()){
 if(!man)return false;
 face(hero,man);face(man,hero);
 begin(firstTownFusion(man,false));return true
}
function* firstTownFusion(p,interact){
 const f=crenelTownData.fusion;
 if(interact)yield* townSpeech(p,18,8);
 yield* townSpeech(p,...f.start);
 townVisit.icon.visible=false;
 const pair=group(active,p.position.x,p.position.y+2.55,p.position.z);
 const a=townStone(0,pair,2.52),b=townStone(1,pair,2.52);
 a.position.x=-1.24;b.position.x=1.24;
 if(!(yield* roadChoice('Fuse','Cancel'))){
  pair.removeFromParent();townVisit.icon.visible=true;
  yield* townSpeech(p,...f.cancel);
  return
 }
 yield {duration:.52,step(t){
  a.position.x=-1.24*(1-t*t);b.position.x=-a.position.x
 }};
 a.visible=b.visible=false;
 const filled=townStone(2,pair,2.52);
 sound(7);yield {duration:.8,step(t){
  filled.scale.setScalar(2.52+.58*sin(pi*t));
  filled.position.y=.38*sin(pi*t)
 }};
 pair.removeFromParent();
 // World event 58 uses the same room and camera landmark as the actual
 // playable Heart Piece entrance. Return to the player's exact position.
 const x=hero.position.x*16,y=hero.position.z*16,tree=crenelROM.fusionTree,resume=townStreetReturn();
 yield* fadeTo('field',tree.x,tree.y,()=>{
  hero.visible=false;populateCrenelTree();
  aim={position:new V((tree.scrollX+120)/16,0,(tree.scrollY+80)/16),offsetZ:0,
   zoom:Math.max(1,camera.right/7.5)}
 });
 yield wait(30);
 const stopper=townVisit.seal;
 // WorldEvent_7_2 clears both TreeThorns objects in a white flash. The
 // resulting shot holds for 120 frames before returning to the bridge.
 flash=.5;stopper.visible=false;sound(7);
 burst('leaf',tree.x/16,.86,tree.y/16,.86);
 yield wait(120);
 yield* fadeTo('returnTown',x,y,resume);
 const man=townVisit.actors.get(townHurdy);
 townVisit.icon.visible=false;face(hero,man);face(man,hero);
 yield* townSpeech(man,...f.finish);
 const leave=townProcession(true);
 yield leave(ops(townIntro,'Wait')[0][0]);hero.rotation.y=pi/2;yield leave();
 for(const name of townParade){
  retireActor(townVisit.actors.get(name));
  townVisit.actors.delete(name)
 }
 townVisit.icon.removeFromParent();townVisit.icon=null;
 dungeon.road.fused=true;
 journeyGoal()
}
function hollowTree(f,name){
 const x=f.x/16,z=f.y/16;
 const arch=group(active,x,groundHeight(x,z),z);
 arch.name=name;
 // RiverTree_01 has uninterrupted roots across the passage. Retain the
 // native foliage mesh and mount it over two separate tree root clusters.
 if(!library.HollowCrown){
  const [shapes,maps]=library.RiverTree;
  library.HollowCrown=[shapes.filter(p=>p[0].endsWith('RiverTree_02')),maps]
 }
 shrineModel('HollowCrown',arch,0,-1.34,4.11,1.88,3.54,.99);
 for(const sign of [-1,1]){
  const root=shrineModel('LATrunk',arch,sign*1.07,-.29,1.34,1.86,1.9,-.08,sign*.59);
  root.rotation.z=sign*.29
 }
 // Tilt a dark end-grain face into the hollow. Its rounded front reads
 // from the regular game camera even with Link elsewhere in the room.
 const shadow=shrineModel('WoodFenceSingle',arch,0,-.24,2.11,.26,2.14,.42,0,0x190f21);
 shadow.rotation.x=1.02;
 return arch
}
function populateCrenelTree(f=crenelROM.fusionTree,open=dungeon.road.fused){
 const arch=hollowTree(f,'South Hyrule Field hollow tree');
 const lid=group(arch,0,.76,.34);
 if(f===crenelROM.fusionTree)townVisit.seal=lid;
 lid.name='TreeThorns';lid.userData.rom=f.actorAddr??f.addr;
 for(const sign of [-1,1]){
  const stem=group(lid,-sign*.86,-.73,sign*.08);
  stem.rotation.set(-.14,0,-sign*.91);
  shrineModel('WoodFenceSingle',stem,0,0,.26,2.21,.26,0,0,0x90d451,0x366810);
  for(let i=0;i<5;i++){
   const side=i%2?1:-1;
   const thorn=shrineModel('TreeThorn',stem,.16*side,.11,.29,.26,.38,.27+i*.39,0,0xffdb91,0x5c3115);
   thorn.rotation.y=side*.98
  }
 }
 lid.visible=!open
}
function* townTurnBack(i){
 const p=townVisit.actors.get(townHurdy);
 face(p,hero);yield wait(60);yield* townSpeech(p,18,6);
 const step=['WalkEast','WalkWest','WalkSouth','WalkNorth'][i];
 const n=ops('PlayerAtHurdyGurdyManFirstKinstone'+(i+1),step)[0][0];
 yield motion(hero,[hero.position.x*16+[n,-n,0,0][i],hero.position.z*16+[0,0,n,-n][i]]);
 p.rotation.y=0
}
function updateCrenelTown(dt=1/60){
 const v=townVisit,r=dungeon.road;
 if(sequence)return false;
 if(v.spin&&!roadItems.spinning){
  const scene=v.spin;v.spin=null;begin(scene);return true
 }
 if(room!=='returnTown')return false;
 if(v.patrol?.length)wildTown.update(dt);
 if(v.mail)movePostman(v.mail,dt);
 for(const b of v.birds)moveTownBird(b,dt);
 for(const p of v.guards){
  const s=p.userData.script;
  if(s==='GuardWest'&&r.gate)continue;
  // guardWithSpear.c moves up to two pixels per frame across the open lane.
  const north=s==='GuardNorth',axis=north?'x':'z',pos=p.position;
  const [lo,hi]=north?[488,520]:[216,264];
  const target=Math.max(lo,Math.min(hi,hero.position[axis]*16))/16;
  pos[axis]+=T.MathUtils.clamp(target-pos[axis],-7.5*dt,7.5*dt);
  pos.y=groundHeight(pos.x,pos.z)+.04;face(p,hero)
 }
 for(const child of v.pupils){
  if((child.time-=dt)<=0||child.t>=1){
   child.time=(64+Math.floor(gameRandom()*32))/60;
   const point=child.targets[Math.floor(gameRandom()*child.targets.length)];
   child.move=motion(child.p,point,(192+Math.floor(gameRandom()*64))/256);
   child.t=0
  }
  const pos=child.p.position,t=Math.min(1,child.t+dt/child.move.duration);
  const x=pos.x,z=pos.z;
  child.move.step(t);
  // A LookAt target can be occupied by another pupil or the player.
  // Stop short until the next movement choice. Allow separating steps.
  const crowded=p=>p!==child.p&&p.visible&&abs(p.position.y-pos.y)<.55&&
   hypot(p.position.x-pos.x,p.position.z-pos.z)<Math.min(.73,hypot(p.position.x-x,p.position.z-z));
  if(crowded(hero)||people.some(crowded))child.move.step(child.t);
  else child.t=t
 }
 if(!dungeon.wild?.reunion&&!r.kinstone&&townInRegion(...regions(townIntro)[0])){
  begin(townKinstoneIntro());return true
 }
 if(!dungeon.wild?.reunion&&r.kinstone&&!r.fused){
  const x=hero.position.x*16,y=hero.position.z*16;
  const [[,a],[,b],[,c],[,d]]=ops(townHurdy,'CallWithArg');
  const i=[x<a,x>b,y<c,y>d].indexOf(true);
  if(i>=0){begin(townTurnBack(i));return true}
  v.icon.position.y=2.2+.102*sin(time*4)
 }
 return false
}
