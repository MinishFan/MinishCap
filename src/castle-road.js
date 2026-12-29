'use strict';
// During free movement the GBA hands Zelda between its scripted actor and
// ZELDA_FOLLOWER. Keep one model and follow the ground path Link has walked.
const roadEntry=cartridge.rooms.court.entry;
const scrubPoint=spots('ZeldaIntroBusinessScrub')[0];
const scrubWaiting=moves('ZeldaIntroBusinessScrub').at(-1);
const [ambushX,ambushY,ambushBox]=regions('080157AC')[1];
const escortGap=1.28;
function escortZelda(){
 delete zelda.userData.talk;
 zelda.trail=[hero.position.clone()];
 face(zelda,hero)
}
function castlePassenger(){
 if(![12,13,14,15].includes(stage)||!zelda||zelda.parent!==active)return;
 return {x:zelda.position.x*16,y:zelda.position.z*16,heading:zelda.rotation.y,
  lead:zelda.lead?.map(v=>[v.x*16,v.z*16]),trail:zelda.trail?.map(v=>[v.x,v.z])}
}
function castleScrub(){
 scrub=actor('Business Scrub','BusinessScrub',584,491,1.37);
 journeyLocks.push(scrub);
 face(scrub,zelda)
}
function gardenArrival(){
 minister=potho(...fromCast('MinisterPothoIntroCastle'));
 journeyLocks.push(minister);
 for(const a of cartridge.actors.filter(a=>a.addr>=0xf0660&&a.addr<0xf06a0)){
  const g=soldier(a);journeyLocks.push(g);g.rotation.y=a.x<roadEntry.tx?pi/2:-pi/2
 }
}
function leadToScrub(){
 return [moves('ZeldaIntroBusinessScrub')[1],[568,584],scrubPoint].map(([x,y])=>new V(x/16,0,y/16))
}
function restoreEscort(s){
 const state=s.escort,atGarden=room==='court';
 const startLead=stage===13&&!state&&s.y>760;
 const fallback=stage===12?stops[4]:stage===13?(startLead?moves('ZeldaIntroBusinessScrub')[0]:scrubPoint)
  :atGarden?[roadEntry.tx,roadEntry.ty]:scrubWaiting;
 zelda=princess(...(state?[state.x,state.y]:fallback));
 if(stage===13||stage===14){
  castleScrub();
  if(stage===13){
   zelda.lead=startLead?leadToScrub():state?.lead?.map(([x,y])=>new V(x/16,0,y/16));
   zelda.rotation.y=-pi/2
  }else{
   nut=makeRock();resetNut();npc(zelda,()=>speak(Z,103));face(zelda,hero)
  }
 }else{
  if(atGarden)gardenArrival();
  escortZelda();if(state?.trail)zelda.trail=state.trail.map(([x,z])=>new V(x,0,z))
 }
 if(state)zelda.rotation.y=state.heading
}
function movePrincess(track,dt,speed,spacing){
 const p=zelda.position;
 let length=0,last=p;
 for(const v of track){length+=hypot(v.x-last.x,v.z-last.z);last=v}
 let travel=Math.min(dt*speed,length-spacing);
 while(travel>.00001&&track.length){
  const v=track[0],x=v.x-p.x,z=v.z-p.z,n=hypot(x,z);
  if(n<.00001){track.shift();continue}
  const step=Math.min(n,travel);
  p.x+=x*step/n;p.z+=z*step/n;travel-=step;
  p.y=groundHeight(p.x,p.z)+.04;zelda.rotation.y=Math.atan2(x,z);
  if(step>=n)track.shift()
 }
}
function advanceEscort(dt){
 if(!zelda||zelda.parent!==active)return;
 if(zelda.lead){
  movePrincess(zelda.lead,dt,7.5,0);
  if(!zelda.lead.length){zelda.lead=null;zelda.rotation.y=-pi/2}
 }else if(zelda.trail){
  const q=zelda.trail.at(-1),p=hero.position;
  if(!q||hypot(p.x-q.x,p.z-q.z)>.035)zelda.trail.push(p.clone());
  movePrincess(zelda.trail,dt,9,escortGap)
 }
}
// Catch the leading edge of each approach. Finish aligning by walking from
// the current position, including when a roll crosses a trigger in one tick.
function castleRoadTrigger(){
 const x=hero.position.x*16,y=hero.position.z*16;
 if(stage===13){
  if(y>792)return begin(turnBackToCastle());
  const half=ambushBox&255,front=ambushY+(ambushBox>>8);
  // The west side of this bend opens onto the same ambush.
  if(y<=front&&x>=28*16&&x<=ambushX+half)return begin(ambush())
 }
 if(stage===15&&room==='north'&&y<=136&&abs(x-roadEntry.x)<32)return begin(enterGarden());
 if(stage===15&&room==='court'&&y<=spots('ZeldaIntroCastle')[0][1]&&abs(x-roadEntry.tx)<=104)return begin(ceremony())
}
function* festivalTurnBack(){
 stopRoll();
 if(stage===12)yield* speak(Z,108);
 else yield* fair(Z,6);
 yield motion(hero,[200,913],1.2)
}
function* turnBackToCastle(){
 stopRoll();
 yield* fair(Z,6);yield motion(hero,[504,754],1.2)
}
function* north(){
 yield* fadeTo('north',504,784,()=>{
  zelda=princess(504,797);castleScrub()
 });
 yield motion(zelda,moves('ZeldaIntroBusinessScrub')[0],1.5);
 face(zelda,hero);yield* speak(Z,17);
 // The original relocates the off-camera sprite at the bend. The wider
 // 3D view shows both marks, so walk the open east side of the tree line.
 zelda.lead=leadToScrub();
 setGoal(13,'Follow Zelda up the road',ambushX,ambushY,false)
}
function* ambush(){
 stopRoll();
 while(zelda.lead)yield wait(1);
 face(zelda,scrub);aim=zelda;
 yield wait(ops('080157AC','Wait')[0][0]);
 yield motion(hero,moves('PlayerIntroBusinessScrub1')[0]);face(hero,zelda);
 nut=makeRock();yield* scriptedShot(scrub,zelda,nut);flash=.15;
 cue(zelda,'surprise_st','surprise_lp');
 yield motion(zelda,[scrubPoint[0],scrubPoint[1]+ops('ZeldaIntroBusinessScrub','WalkSouth')[0][0]],2,.38);
 yield motion(hero,moves('PlayerIntroBusinessScrub2')[0]);face(hero,scrub);face(zelda,hero);
 yield* speak(Z,lines('080157AC')[0]);release(zelda);
 yield motion(zelda,scrubWaiting);face(zelda,hero);npc(zelda,()=>speak(Z,103));resetNut();
 setGoal(14,'Block the nut with your shield',584,491,false)
}
function* apology(){
 nut.visible=false;aim={position:new V(584/16,0,520/16)};
 yield motion(hero,moves('PlayerIntroBusinessScrub3')[0]);face(hero,scrub);face(scrub,hero);
 release(scrub);
 yield* speak('Business Scrub',lines('080157AC')[1]);
 cue(scrub,'bow');
 yield wait(ops('BusinessScrubIntro','Wait')[0][0]);
 const start=scrub.position.y;
 yield {duration:.52,step(t){scrub.position.y=start-1.6*t*t}};
 scrub.visible=false;face(hero,zelda);face(zelda,hero);aim=hero;
 yield wait(28);yield* speak(Z,lines('080157AC')[2]);
 escortZelda();setGoal(15,'Continue north to the castle',roadEntry.x,104,false)
}
function* enterGarden(){
 stopRoll();
 if(hero.position.z*16>104)yield motion(hero,[roadEntry.x,104],1.25);
 if(hero.position.z*16>roadEntry.y)yield motion(hero,[roadEntry.x,roadEntry.y],1.25);
 yield* fadeTo('court',roadEntry.tx,roadEntry.ty,()=>{
  gardenArrival();zelda=princess(roadEntry.tx,roadEntry.ty+20);
  hero.rotation.y=zelda.rotation.y=pi;escortZelda()
 });
 yield motion(hero,[roadEntry.tx,458],1.25);
 setGoal(15,'Approach Minister Potho',roadEntry.tx,152,false)
}
function maid(restored=false){
 const [x,y]=fromCast('CastleMaid');
 const attendant=actor('Castle Maid','CastleMaid',restored?x-16:x,y);
 journeyLocks.push(attendant);
 if(restored)face(attendant,hero);
 return npc(attendant,()=>speak('Castle Maid',maidVisits++?96:95))
}
function* guestRoom(){
 let attendant;
 yield* fadeTo('guest',176,52,()=>{attendant=maid()});
 yield wait(ops('CastleMaid','Wait')[0][0]);
 // sub_080646A4 allows a one-tile patrol. Keep the bedside clear.
 yield relativeMarch(attendant,-16,0,.5);face(attendant,hero);
 yield wait(30);
 yield* wakeUp([93,85]);face(attendant,hero);face(hero,attendant);
 yield* attendant.userData.talk();
 setGoal(16,'Enter the royal assembly',15,136)
}

// TABIDACHI is set after the map presentation, before LV1_CLEAR. Reuse
// the USA castle maps and seams without unlocking the White Sword route.
const castleDeparture=(()=>{
 const patrols=[];
 const hallGuards=[
  {addr:0xd73e0,x:184,y:88,script:'GuardHall',text:99},
  {addr:0xd73f0,x:184,y:440,script:'GuardHall',text:100}
 ];
 function objective(){
  if(room==='castleGuest')return ['Return to the throne room',4,136];
  if(room==='castleGarden')return ['Leave the garden for North Hyrule Field',504,524];
  return ['Leave the castle to the south',W*8,H*16-4]
 }
 function guard(e){
  const p=soldier(e),patrol=e.script==='GuardHall';
  journeyLocks.push(p);
  if(patrol){
   p.rotation.y=pi/2;
   patrols.push({p,row:e.y+2,remaining:30,turn:0,dx:1})
  }
  npc(p,function*(){
   const heading=p.rotation.y;
   face(p,hero);yield* speak('Guard',e.text);p.rotation.y=heading
  })
 }
 // The two hall guards use paths 4 and 5 at 0x10f6bc. They walk at
 // half a pixel per frame, looking south before reversing at either end.
 function patrol(dt){
  for(const g of patrols){
   const {p,row,dx}=g;
   if(g.remaining>0){
    g.remaining-=dt*60;
    if(g.remaining<=0&&g.turn){
     p.rotation.y=g.turn===2?0:dx*pi/2;
     g.turn--;g.remaining+=30
    }
    continue
   }
   const speed=dt*30,x=p.position.x*16,y=p.position.z*16;
   const end=dx>0?312:184,d=Math.min(speed,abs(end-x));
   const u=(x+dx*d)/16,v=(y+Math.min(speed,row-y))/16;
   if(abs(u-hero.position.x)<.49&&abs(v-hero.position.z)<.49)continue;
   p.position.set(u,groundHeight(u,v)+.04,v);
   if(d===abs(end-x)){g.dx=-dx;g.turn=2;g.remaining=30}
  }
 }
 function populate(){
  patrols.length=0;
  if(room==='council')return assemblyCast(true);
  if(room==='castleThrone'){
   // The return list at 0xd7588 moves Smith and the king back to
   // their stationary marks. Do not replay the sword or map gifts.
   const king=daltus(136,88);minister=potho(104,88);
   smith=actor(S,'MasterSmith',168,120,1.62);zelda=princess(184,88);frozen(zelda);
   for(const [p,id,addr] of [[minister,90,0xd7588],[king,88,0xd7598],[smith,94,0xd75a8],[zelda,113,0xd75b8]]){
    p.userData.rom=addr;journeyLocks.push(p);
    npc(p,function*(){
     const heading=p.rotation.y;
     if(p!==zelda)face(p,hero);
     yield* speak(p===zelda?'Link':p.userData.name,id);p.rotation.y=heading
    })
   }
   return
  }
  if(room==='castleEntry'||room==='castleHall'){
   // Object 8 at 0xd7328 and 0xd73b0 blocks the three cellar stairs
   // until the Cave of Flames is finished. The east entrance is sealed
   // throughout both visits by the permanent object at 0xd7308.
   for(const e of sanctuaryROM.exits[room])if(e.to==='castleCellar')
    groundCodes[(e.y>>4)*W+(e.x>>4)]=15;
   if(room==='castleHall')hallGuards.forEach(guard);
   else for(const e of sanctuaryROM.entities[room])if(e.script==='GuardAtEntry')guard({...e,text:98});
   return
  }
  // The garden and guest room already use the correct post-assembly
  // actors, including the maid's changed line about the curse.
  sanctuary.populate()
 }
 function* enter(e){
  stopRoll();
  yield* fadeTo(e.to,e.tx,e.ty,()=>{
   hero.rotation.y=pi-e.direction*pi/4;
   populate()
  });
  setGoal(18,...objective(),false)
 }
 function update(dt){
  if(room==='castleHall')patrol(dt);
  const id=room==='council'?'castleThrone':room,x=hero.position.x*16,y=hero.position.z*16;
  for(const e of sanctuaryROM.seams[id]){
   if(!roadBorder('BORDER_'+e.side,x,y))continue;
   const direction={NORTH:0,EAST:2,SOUTH:4,WEST:6}[e.side],m=cartridge.rooms[e.to];
   const tx=direction===2?10:direction===6?m.w-10:x+e.dx;
   const ty=direction===4?10:direction===0?m.h-10:y+e.dy;
   if(tx>=0&&tx<m.w&&ty>=0&&ty<m.h)return begin(enter({to:e.to,tx,ty,direction}))
  }
  for(const e of sanctuaryROM.exits[id]){
   if(e.to==='castleCellar'||!roadContact(e,x,y))continue;
   return begin(e.to==='castleNorth'?returnRoad():enter(e))
  }
 }
 return {objective,populate,enter,update}
})();
