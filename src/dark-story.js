'use strict';
// Four Sword, the stained glass chamber and the petrified castle staff.
const darkStory=(()=>{
 const data=darkEndingData,adj=darkROM.adjunct,castle=()=>darkCastle.state();
 const X=()=>sky.X(),Y=()=>sky.Y(),sword=()=>dungeon.sanctuary;
 const roomFlag=n=>darkCastle.flag(n),set=n=>darkCastle.set(n);
 const pages=(actor,name,n=0)=>darkEnding.say(actor,data.messages[name][n]);
 const waits=name=>ops(name,'Wait').flat();
 const speed=name=>ops(name,'SetEntitySpeed')[0][0]/256;
 const cast=[],rays=[];
 let released;
 function reset(){cast.length=rays.length=0;released=null}
 function restore(n){
  // Recover incomplete late saves without changing a previous chapter's gear.
  const s=dungeon.sanctuary??={};
  if(n>=169){s.tablet=false;s.intro=s.backDoor=s.four=true;s.triple=s.infused=s.cloned=s.door=s.gate=true}
  if(n>=170)castle().revealed=true;
  if(n>=181){
   (dungeon.fort??={}).mitts=true;
   dungeon.jar=true;(dungeon.flame??={}).cane=true;
   (dungeon.temple??={}).lantern=true;(dungeon.palace??={}).cape=true;
   const w=dungeon.wind??={};w.bow=true;w.arrows??=30
  }
 }
 function goal(mark){
  if(stage===187&&dungeon.dark?.ended)return mark('Explore Hyrule');
  const s=sword();
  if(room==='stainedGlass')return castle().revealed?mark('Return to the sanctuary',152,320):mark('Examine the stained glass',152,80);
  if(room==='sanctuary'){
   if(!s.four)return mark('Place the sword on the pedestal',232,328);
   if(castle().revealed&&s.returnGate)return sanctuary.clones.length?
    mark('Walk south onto both switches',X(),552):mark('Charge the sword and cross the four panels',184,520);
   return castle().revealed?mark('Leave through the south doorway',232,636):mark('Enter the chamber to the north',232,40)
  }
  if(room==='sanctuaryHall')return castle().revealed?mark('Return to the courtyard',200,508):mark('Cross the hall to the altar',200,2);
  if(room==='sanctuaryGate')return mark('Enter the Elemental Sanctuary',136,56);
  if(room==='castleCellar')return mark('Go north to the courtyard',280,456);
  if(room==='castleGarden')return s.four?mark('Enter Dark Hyrule Castle',504,40):mark('Use the hidden ladder in the garden');
  if(room==='castleNorth')return mark('Cross the bridge to the castle',504,56);
  if(room==='returnTown')return mark('Take the north gate to the castle',504,4);
  return mark(s.four?'Return to Dark Hyrule Castle':'Take the Wind Element to the Elemental Sanctuary')
 }
 function* prevent(){
  yield* pages(E,'Npc4EPreventPlayerLeaving');
  yield relativeMarch(hero,0,-ops('PlayerSanctuary','WalkNorth')[0][0]);hero.rotation.y=pi
 }
 function* openGallery(){
  const s=sword(),script='Npc4EFinalSwordRumble',w=waits(script);
  hero.rotation.y=pi;equip();
  const [x,y]=spots('Npc4EThirdSanctuary')[0];
  const tablet=adj.sanctuary.entities.find(e=>e.script==='CutsceneMiscObjectTextBoard');
  const obj=people.find(o=>o.userData.name==='Read tablet');
  const wind=active.children.find(o=>o.userData.wind);
  const water=active.children.find(o=>o.userData.water);
  retireActor(people.find(o=>o.userData.name==='Place sword'));
  if(wind&&water){
   // Settle the last element into the same pose as the other plinths
   // before the camera moves north and the tablet breaks.
   wind.position.y=water.position.y;wind.rotation.copy(water.rotation)
  }
  yield* pan(x,y,.76);
  // gPlayerMacroSanctuary holds the equipped sword and releases a spin.
  yield* roadItems.demo();release(hero);
  const beam=roadItems.spark(active);
  yield {duration:.55,step(t){
   beam.position.set(x/16,hero.position.y+.74,(Y()+(tablet.y-Y())*t)/16);
   beam.rotation.z=10*t;beam.scale.setScalar(1.42+.2*sin(24*t))
  }};
  beam.removeFromParent();retireActor(obj);
  s.tablet=false;sound('crack');burst('stone',tablet.x/16,1.3,tablet.y/16,1.3);
  yield {...wait(w[0]),exclamation:true};
  const base=aim.position.x;
  yield {...wait(w[1]),step(t){aim.position.x=base+.081*sin(t*150)*(1-t)}};
  yield wait(w[2]);yield* pan(...spots(script)[0],w[3]/60);
  s.backDoor=true;sound('lift');yield wait(w[4]);
  yield* pan(X(),Y(),w[5]/60);aim=null;
  yield* pages(E,script);
  sky.milestone(169);journeyGoal()
 }
 const picture='MinishVillageObjectPictureBackRoom';
 function gallery(){
  if(!castle().revealed)return;
  const e=adj.stainedGlass.entities.find(e=>e.script==='Npc4ELookAtPictureAgain');
  roadPoint('Examine stained glass',e.x,e.y,()=>pages('Link',e.script))
 }
 function look(){
  if(castle().revealed||sequence)return;
  const [x,y,size]=regions(picture)[0];
  if(abs(X()-x)<(size&255)&&abs(Y()-y)<(size>>>8))begin(reveal())
 }
 function* reveal(){
  const script='VaatiSanctuary',w=waits(script),aw=waits('08013494');
  yield motion(hero,moves('PlayerAtPicture')[0],speed('PlayerAtPicture'));hero.rotation.y=pi;
  yield* pages(E,picture);
  yield relativeMarch(hero,0,-ops('PlayerMoveToPicture','WalkNorth')[0][0],speed('PlayerMoveToPicture'));
  const curtain=$('curtain');
  yield {duration:.3,step(t){curtain.style.opacity=t}};
  const [x,y]=spots(script)[0];
  const king=daltus(x,y),mage=actor(Vt,'Vaati',x,y,1.76);
  king.rotation.y=mage.rotation.y=0;mage.visible=false;
  placeAt(hero,...spots('PlayerSanctuaryIntro')[0]);hero.rotation.y=pi;
  aim={position:hero.position.clone()};aim.position.z-=1;
  yield {duration:.35,step(t){curtain.style.opacity=1-t}};
  yield* pages(K,picture,1);
  flash=.6;sound('portalSpell');king.visible=false;
  yield wait(waits('FakeKingDaltus')[0]);
  mage.visible=true;cue(mage,'popup','wait',w[0]/60);yield wait(w[0]);release(mage);
  soundtrack.cue(soundtrack.vaati);
  const distance=ops('PlayerDistanceFromVaati','WalkSouth')[0][0];
  yield relativeMarch(hero,0,distance,speed('PlayerDistanceFromVaati'));hero.rotation.y=pi;
  yield wait(w[1]);cue(mage,'shot',null,w[2]/60);
  const orb=darkMagic('Vaati’s spell');orb.visible=true;
  orb.position.copy(mage.position);orb.position.y+=1.13;
  sound('portalSpell');
  yield {...wait(aw[0]),step(t){orb.pulse(t,1.5*t)}};
  const target=motion(orb,moves('08013494')[0],speed('08013494'));
  yield {duration:target.duration,step(t){target.step(t);orb.pulse(1,t)}};
  orb.removeFromParent();flash=.7;release(mage);sound('linkHurt');
  cue(hero,'dmg_air','ev_sleep_lp',.48);
  yield wait(52);yield* pages(Vt,picture,2);
  cue(mage,'vanish_st',null,w[3]/60);
  yield {...wait(w[3]),step(t){mage.scale.y=Math.max(.001,1-t)}};
  mage.visible=false;soundtrack.cue(null);
  yield {duration:.34,step(t){curtain.style.opacity=t}};
  retireActor(king);retireActor(mage);
  yield wait(waits(picture)[0]);aim=null;
  curtain.style.opacity=0;
  yield* pages(E,picture,3);
  cue(hero,'ev_wakeup_st','ev_wakeup_lp',.68);sound('jarFly');
  yield wait(48);release(hero);hero.rotation.y=0;
  yield* pages(E,picture,4);
  castle().revealed=true;dungeon.town.globalProgress=9;sky.milestone(170);
  gallery();soundtrack.cue(soundtrack.track(room));journeyGoal()
 }
 function materialize(b){
  for(const [part,material] of b.materials)part.material=material;
  b.o.animation.frozen=false;release(b.o);b.frozen=false
 }
 function staff(e,f,local){
  const o=e.subtype===36?daltus(e.x,e.y):e.subtype===37?potho(e.x,e.y):soldier(e);
  const b={e,o,f,local,frozen:!!f&&!roomFlag(f),materials:[]};
  cast.push(b);o.userData.rom=e.addr;o.userData.script=e.script;
  o.rotation.y=e.script==='MinisterPothoCell'?pi/2:0;
  if(e.script==='GuardStone2'&&roomFlag(115))placeAt(o,...moves(e.script).at(-1));
  if(b.frozen){
   for(const p of o.children)if(p.isSkinnedMesh)b.materials.push([p,p.material]);
   frozen(o,'wait')
  }else o.userData.talk=()=>talk(b)
 }
 function* talk(b){
  const {e,o}=b;face(hero,o);face(o,hero);
  const king=e.script==='KingDaltusStone';
  const i=king&&roomFlag(113)||e.script==='GuardStone2'&&roomFlag(115)?1:0;
  yield* pages(o.userData.name,e.script,i);yield wait(15);
  if(king&&!i){
   set(113);darkCastle.milestone(173);yield* darkItems.award(83,0)
  }
 }
 function* stepAside(){
  const b=cast.find(b=>b.e.script==='GuardStone2');
  if(!b)return;
  b.o.userData.talk=null;yield* follow(b.o,moves(b.e.script));face(b.o,hero);
  b.o.userData.talk=()=>talk(b);set(115);darkCastle.save()
 }
 function* free(b){
  const {e,o}=b,w=waits(e.script);set(0x8000+b.local);
  for(const r of rays)r.o.removeFromParent();rays.length=0;
  const p=o.position;
  yield wait(w[0]);sound('crack');burst('stone',p.x,p.y+.9,p.z,.8);
  yield wait(w[1]);flash=.36;sound('portalSpell');materialize(b);
  yield wait(w[2]);sound(3);
  if(o.animation.clips.surprise_st)cue(o,'surprise_st','surprise_lp',.48);
  else cue(o,'brace');
  yield wait(w[3]);release(o);yield wait(w[4]);face(o,hero);
  set(b.f);o.userData.talk=()=>talk(b);
  if(e.script==='GuardStone1'||e.script==='MinishterPothoStone'){
   yield wait(w[5]);yield* pages(o.userData.name,e.script)
  }
  if(room==='h137_1'&&roomFlag(147)&&roomFlag(148)&&roomFlag(149)&&!roomFlag(115))yield* stepAside();
  darkCastle.save()
 }
 function populate(){
  if(castle().escape)return;
  if(room==='h137_1'){
   for(const e of darkROM.entities[room]){
    const i=['MinishterPothoStone','GuardStone1','GuardStone2'].indexOf(e.script);
    if(i>=0)staff(e,147+i,i)
   }
  }else if(room==='h136_57'){
   for(const e of darkROM.entities[room]){
    if(e.script==='KingDaltusStone')staff(e,150,0);
    else if(e.kind==='npc'&&roomFlag(1))staff(e,0,0)
   }
  }
 }
 function open(x,z){
  // The sentry seals the full one-tile lane, including subpixel approaches.
  if(room==='h137_1'&&!roomFlag(115)&&x>=8&&x<9&&abs(z-24)<.5)return false;
  if(cast.some(b=>abs(x-b.o.position.x)<.47&&abs(z-b.o.position.z)<.47&&abs(groundHeight(x,z)-b.o.position.y)<.58))return false
 }
 function strike(x,z,radius,kind){
  if(kind!=='spin'||!sword().four||tiny||!cast.some(b=>b.frozen))return;
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const o=roadItems.spark(active);o.position.set(x,hero.position.y+.76,z);
   rays.push({o,u,v,d:0})
  }
 }
 function update(dt){
  if(released&&!roadItems.spinning){
   const b=released;released=null;begin(free(b));return true
  }
  for(let i=rays.length-1;i>=0;i--){
   const r=rays[i],p=r.o.position,k=dt*7;
   p.x+=k*r.u;p.z+=k*r.v;r.d+=k;r.o.rotation.z+=dt*12;
   const b=cast.find(b=>b.frozen&&hypot(p.x-b.o.position.x,p.z-b.o.position.z)<.74&&onHeroLevel(b.o.position.y));
   if(b&&!released)released=b;
   if(b||r.d>=10||!darkCastle.open(p.x,p.z)){
    r.o.removeFromParent();rays.splice(i,1)
   }
  }
 }
 function objective(){
  if(room==='h137_1'&&!roomFlag(115))return 'Release a charged spin toward the stone figures';
  if(room==='h137_1')return 'Enter the castle through the south gate';
  if(room==='h136_57'&&roomFlag(129)&&!roomFlag(113))return roomFlag(150)?'Speak to King Daltus':'Aim a charged spin at the stone king'
 }
 return {reset,restore,goal,prevent,openGallery,gallery,look,populate,open,strike,update,objective}
})();
