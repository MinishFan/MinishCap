'use strict';
// The two flashbacks run synchronously inside the field event. They never
// replace the player's checkpoint with coordinates from a cutaway.
cartridge.rooms.ezloMemory=reunionROM.room;
roadRooms.ezloMemory=['Ezlo’s Workshop','THE MINISH',7];
rooms.ezloMemory=['EzloCutscene',0,...roadRooms.ezloMemory];
const reunion=(()=>{
 const R=sanctuaryROM,D=reunionROM;
 const state=()=>dungeon.wild??={};
 const waiting=()=>!!dungeon.sanctuary?.door&&!state().reunion;
 const speed=name=>ops(name,'SetEntitySpeed')[0][0]/256;
 const waits=name=>ops(name,'Wait').map(([n])=>n);
 const walk=(o,name,i=0)=>motion(o,moves(name)[i],speed(name));
 const say=(name,id)=>textPages(name,19,id);
 const point=(x,y)=>new V(x/16,0,y/16);
 const inside=e=>abs(hero.position.x*16-e.x)<e.rx&&abs(hero.position.z*16-e.y)<e.ry;
 function atTakeover(){
  return room==='westernWood'&&dungeon.sanctuary?.door&&!state().takeover&&inside(D.trigger)
 }
 function objective(mark,n){
  const s=state();
  switch(room){
   case 'sanctuary':mark('Leave through the south doorway',232,636);break;
   case 'sanctuaryHall':mark('Return to the courtyard',200,508);break;
   case 'sanctuaryGate':mark('Return to the cellar',136,428);break;
   case 'castleCellar':mark('Climb back up to the entrance hall',136,632);break;
   case 'castleGuest':mark('Return to the throne room',4,136);break;
   case 'castleThrone':case 'castleHall':case 'castleEntry':mark('Leave the castle to the south',W*8,H*16-4);break;
   case 'castleGarden':mark('Leave through the south gate',504,H*16-4);break;
   case 'castleNorth':{
    const mob=roadEnemies.enemies.find(e=>e.hp);
    if(s.ambush&&mob)mark('Defeat the Spear Moblins',mob.position.x*16,mob.position.z*16);
    else if(!s.reunion)mark('Follow the road south',R.triggers.reunion.x,R.triggers.reunion.y);
    else if(dungeon.sanctuary?.bridge&&!s.takeover)mark('Cross the west bridge to Trilby Highlands',4,608);
    else mark('Return to Hyrule Town',504,H*16-4);
    break
   }
  }
  return Math.max(n,s.reunion?75:74)
 }

 // EzloCutscene_0 is a 15 by 20 tile workshop. The carpet runs under both
 // rows of windows, with a three-tile runner centred on Vaati and Ezlo.
 function surfaces({top}){
  const rug=(x,z)=>z>=7&&z<18&&x>=6&&x<9||x>=2&&x<13&&(z>=8&&z<11||z>=13&&z<16);
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
   top('altarStone',x,z,x+1,z+1,0,new T.Color().setRGB(3.2,1.81,.67),3.7);
   if(!rug(x,z))continue;
   top('carpet',x,z,x+1,z+1,.012,new T.Color().setRGB(15.7,.1,.76),2.1);
   for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){
    if(rug(x+a,z+b))continue;
    const l=x+(a===1?.92:0),r=x+(a===-1?.08:1),t=z+(b===1?.92:0),v=z+(b===-1?.08:1);
    top('altarFloor',l,t,r,v,.019,new T.Color().setRGB(5,2.1,.66),1.25)
   }
  }
 }
 function build(){
  const panel=(x,z,w,h,turn=0)=>finishHomeWall(roadModel('HomeWall',x,z,w,h,.88,0,turn,0xf5c289));
  for(const z of [.62,19.44])for(const x of [2.5,7.5,12.5])panel(x,z,5.08,z<1?1.98:.78);
  for(const x of [.64,14.36]){
   for(let z=2.5;z<H;z+=5)panel(x,z,5.07,1.24,pi/2);
   for(const z of [.6,6.45,12.5,19.38])roadModel('WoodFenceSingle',x,z,1.08,1.71,1.08);
   for(const z of [9.5,14.5]){
    const l=x<7?1.38:13.62;
    lightSconce(roadModel('WallSconce',l,z,.92,1.24,.57,.53,x<7?pi/2:-pi/2),.53)
   }
  }
  for(const x of [8,11.75])for(const z of [2.39,5.08]){
   roadModel('HomeTable',x,z,3.8,.83,1.8);
   roadModel('ObjBook',x-.61,z,.78,.18,.61,.85,-.16);
   roadModel('ObjHousePot',x+.94,z-.23,.48,.56,.48,.85)
  }
 }
 function* fade(dark,iris=false){
  const mask=$('curtain').style;
  yield {...wait(22),step(t){
   const k=dark?t:1-t;
   if(!iris){mask.opacity=k;return}
   const r=(1-k)*Math.hypot(innerWidth,innerHeight)*.53;
   mask.background='radial-gradient(circle at center, transparent '+r+'px,#080811 '+(r+1)+'px)';
   mask.opacity=1
  }};
  mask.background='';mask.opacity=dark?1:0
 }
 function cameraAt([x,y],offset=0){
  aim={position:point(x,y),offsetZ:offset}
 }
 function* appear(entry){
  const [length,rest]=waits(entry.script);
  vaati=actor(Vt,'Vaati',entry.x,entry.y,1.76);
  vaati.userData.rom=entry.addr;vaati.visible=false;
  const vortex=darkMagic('Vaati arrival');
  vortex.position.copy(vaati.position);vortex.position.y+=.92;
  vortex.visible=true;
  yield {...wait(length),step(t){
   vortex.pulse(Math.min(1,t*3),time);
   vortex.rotation.y=t*4*pi;
   vortex.scale.multiplyScalar(1+1.6*t*t)
  }};
  vortex.removeFromParent();flash=.36;vaati.visible=true;
  cue(vaati,'popup');yield wait(rest);vaati.rotation.y=pi;yield wait(26);release(vaati)
 }
 function* vanish(frames){
  cue(vaati,'vanish_st');
  effects.vaatiVanish='SE_ENE_WIZROBE/120_0002_SE_ENE_WIZROBE_DEPOP';
  sound('vaatiVanish');yield wait(51);vaati.visible=false;
  yield wait(frames-51)
 }
 const walls=new Map();
 function wave(records,raise){
  for(const e of records){
   const i=e.y*W+e.x;
   if(raise){
    const x=e.x+.5,z=e.y+.5;
    const rock=asset('ObjHeavyRock',active,x,z,-1.1,groundHeight(x,z));
    rock.rotation.y=(e.type-467)*pi/2;
    walls.set(i,{rock,type:landTypes[i],code:groundCodes[i]})
   }else{
    const prev=walls.get(i);
    prev.rock.removeFromParent();groundCodes[i]=prev.code;landTypes[i]=prev.type;walls.delete(i)
   }
  }
  if(raise)roadTiles(records)
 }
 const script='CutsceneOrchestratorVaatiAppears';
 function* stoneWaves(raise){
  const pauses=waits(script),look='PlayerStoneWallsAppear',turns=ops(look,'SetAnimationState');
  // The ten-frame glances run concurrently with the four-frame rock waves.
  let age=0;
  function faceWalls(t){
   if(!raise)return;
   const n=Math.max(0,Math.floor(t/waits(look)[0]));
   hero.rotation.y=pi-turns[Math.min(n,turns.length-1)][0]*pi/4
  }
  for(const [i,group] of R.wallWaves.entries()){
   for(const e of group)burst('chip',e.x+.5,groundHeight(e.x+.5,e.y+.5)+.28,e.y+.5,.8);
   const n=pauses[(raise?1:9)+i];
   yield {...wait(n),step(t){if(i)faceWalls(age+t*n)}};
   if(i)age+=n;
   wave(group,raise);sound('crack')
  }
  yield {...wait(pauses[raise?6:14]),step(t){faceWalls(age+pauses[6]*t)}}
 }
 function spawnFight(){
  const [x,y]=moves('PlayerTryToFollowVaati')[0];
  roadStart=[x,y];cameraAt([x,y]);
  // The cutscene seals all four approaches. Outside the stones there is
  // walkable field, but no way back to the two Moblins until victory.
  const posts=R.wallWaves.flat(),cols=posts.map(e=>e.x),rows=posts.map(e=>e.y);
  const p=hero.position;
  if(p.x<Math.min(...cols)+1||p.x>=Math.max(...cols)||
     p.z<Math.min(...rows)+1||p.z>=Math.max(...rows)||!valid(p.x,p.z)){
   placeAt(hero,x,y);shrineLayer=sanctuary.layer(p.x,p.z)
  }
  // Keep the entire arena and the spears in view even in portrait.
  aim.zoom=Math.min(1,camera.right/7.6,camera.top/5.8);
  roadEnemies.spawn(R.moblins);soundtrack.cue(soundtrack.fight)
 }
 function populate(){
  walls.clear();
  // sub_unk3_HyruleField_OutsideCastle substitutes the entire normal list.
  if(!waiting())return false;
  if(state().ambush){
   for(const group of R.wallWaves)wave(group,true);
   spawnFight()
  }
  return true
 }
 function* confrontation(){
  stopRoll();release(hero);soundtrack.cue(null);
  const entry=R.reunion.find(e=>e.kind==='npc'),messages=lines(script);
  cameraAt(spots(script)[0]);yield walk(hero,'PlayerAtVaatisAppearance');hero.rotation.y=0;
  yield* say(Vt,messages[0]);
  yield {...wait(waits(script)[0]),exclamation:true};
  yield* appear(entry);soundtrack.cue(soundtrack.vaati);
  for(const i of [1,2,3,4])yield* say(i%2?E:Vt,messages[i]);
  const rate=speed(entry.script),frames=ops(entry.script,'WalkSouth')[0][0];
  yield relativeMarch(vaati,0,rate*frames,rate);vaati.visible=false;
  yield* say(E,messages[5]);soundtrack.cue(null);
  const camera=spots(script)[1],run=walk(hero,'PlayerTryToFollowVaati');
  const panTo=motion(aim,camera,3);
  yield marchTogether([run,panTo]);hero.rotation.y=0;
  yield* stoneWaves(true);
  for(const e of R.moblins)burst('enemy',e.x/16,.48,e.y/16,1.16);
  sound(5);yield wait(waits(script)[7]);
  state().ambush=true;spawnFight();journeyGoal()
 }
 function update(){
  if(!waiting())return;
  if(state().ambush){
   if(!roadEnemies.enemies.some(e=>e.hp))return begin(victory());
   const first=roadEnemies.enemies.find(e=>e.hp);
   if(goal?.x!==first.position.x||goal?.z!==first.position.z)journeyGoal(false)
  }else if(inside(R.triggers.reunion))begin(confrontation())
 }
 function* victory(){
  soundtrack.cue(null);stopRoll();release(hero);
  yield walk(hero,'PlayerDefeatedMoblins');hero.rotation.y=0;
  yield wait(waits(script)[8]);yield* stoneWaves(false);
  sound(3);aim=null;
  yield* say(E,lines(script)[6]);yield* fade(true,true);
  yield* memory();
  const target=spots('PlayerSeenOriginStory')[0],entry=R.storyEzlo[0];
  // Select the ordinary field roster before the fade-in. The Kinstone
  // trees and bridge are placed on entry, separately from the terrain.
  delete state().ambush;state().reunion=true;
  sceneFor('castleNorth',...target);populateJourney();soundtrack.cue(null);
  hero.rotation.y=-pi/2;cap=false;
  ezlo=capGround=group(active);ezlo.userData.name=E;placeAt(ezlo,entry.x,entry.y);
  people.push(ezlo);groundBonnet(ezlo,companion);face(ezlo,hero);equip();
  yield* fade(false,true);
  yield* say(E,lines(entry.script)[0]);
  yield* joinEzlo();yield wait(waits(entry.script)[0]);
  hero.rotation.y=0;yield* say(E,lines(script)[7]);
  journeyGoal();soundtrack.cue(soundtrack.track(room))
 }
 function* memory(){
  const [camera,teacher,capEntry,student]=D.memory;
  const sequenceName=camera.script,dialogue=lines(sequenceName),curse=lines('CutsceneOrchestratorCameraTarget');
  const pause=waits(sequenceName),studentWait=waits(student.script),mark=spots(sequenceName);
  sceneFor('ezloMemory',...mark[0]);hero.visible=false;sanctuaryArt.populate();
  cameraAt(mark[0]);aim.zoom=.97;
  // Use the existing Minish skeletons for Vaati's apprentice form and
  // Ezlo's workshop robes. Each change of form has its own animated rig.
  const master=actor(E,'Gentari',teacher.x,teacher.y,1.52);
  master.userData.rom=teacher.addr;master.rotation.y=pi;
  for(const part of master.children){
   if(part.name==='needle_and_thread')part.visible=false;
   if(part.name==='scarlet_cap'||part.name==='elder_robes')shrineTint(part,0x68c45e,0x12361a)
  }
  const pupil=actor(Vt,'ForestMinish',student.x,student.y,1.22);
  pupil.userData.rom=student.addr;pupil.rotation.y=pi;
  for(const p of pupil.children)if(p.name==='scarlet_cap'||p.name==='leaf_coat')shrineTint(p,0xb083ff,0x30105a);
  vaati=actor(Vt,'Vaati',student.x,student.y,1.76);vaati.visible=false;
  const hat=asset('Vaati',active,capEntry.x/16,capEntry.y/16,1.65,.91);
  for(const child of hat.children)if(child.isSkinnedMesh)child.visible=child.name==='sorcerer_cap';
  hat.userData.rom=capEntry.addr;
  const glow=new T.PointLight(0xffcb70,4,4);hat.add(glow);glow.position.y=1.35;
  yield* fade(false);yield wait(pause[0]);
  const lift=walk(hat,capEntry.script);
  yield {...lift,step(t){lift.step(t);hat.rotation.y=pi*t*2;hat.position.y+=.24*sin(pi*t)}};
  pupil.rotation.y=pi/2;yield wait(studentWait[0]);pupil.rotation.y=0;
  yield {...wait(24),step(t){hat.position.y=.91-1.11*t*t;glow.intensity=4+3*t}};
  yield wait(waits(capEntry.script)[0]);yield wait(studentWait[1]-waits(capEntry.script)[0]);
  yield {...wait(studentWait[2]),exclamation:true};
  cameraAt(mark[1]);aim.zoom=.96;yield* say(E,dialogue[0]);
  yield walk(master,teacher.script);master.rotation.y=pi;
  flash=.49;sound(3);hat.visible=pupil.visible=false;vaati.visible=true;
  cue(vaati,'popup');yield wait(pause[1]);
  for(const i of [1,2,3,4])yield* say(i%2?E:Vt,dialogue[i]);
  const orb=darkMagic('The curse'),magic='CutsceneMiscObjectDarkMagic';
  yield* chargeMagic(orb,master,waits(magic)[0]);
  const end=i=>{const p=point(...moves(magic)[i]);p.y=.78;return p};
  yield magicFlight(orb,end(0),speed(magic));
  flash=.32;sound(5);
  const push=walk(master,teacher.script,1),from=orb.position.clone();
  yield {...push,step(t){
   push.step(t);master.rotation.y=pi;
   orb.position.lerpVectors(from,end(1),t);orb.pulse(1,time);
   aim.position.x=7.5+.09*sin(t*34)
  }};
  aim.position.x=7.5;yield* say(E,curse[0]);
  const [hold,beat,again]=waits(teacher.script);
  yield {...wait(hold+beat+again),step(t){
   master.rotation.y=pi+t*pi*6;master.scale.setScalar(1.52/cache.Gentari.size.y*(1-.98*t));
   orb.pulse(1,time);orb.scale.multiplyScalar(1+sin(t*pi))
  }};
  flash=.46;sound(5);master.visible=false;orb.removeFromParent();
  cap=false;equip();ezlo=capGround=group(active);ezlo.userData.name=E;
  placeAt(ezlo,...moves(teacher.script)[1]);ezlo.rotation.y=pi;
  groundBonnet(ezlo,companion);yield wait(26);
  yield* say(Vt,curse[1]);yield* vanish(studentWait[4]);
  soundtrack.cue(null);yield* fade(true);
  ezlo=capGround=null
 }

 function* takeover(){
  if(!atTakeover())return;
  const origin=room,player='PlayerAtTakeover',entry=D.throne[0],name=entry.script;
  stopRoll();release(hero);yield walk(hero,player);hero.rotation.y=0;
  cueOnce(hero,'ev_kyoro');yield wait(hero.animation.clip.frames);
  yield* say(E,lines(player)[0]);yield* fade(true,true);
  const [start,,kingCall,,final]=spots(name),pause=waits(name);
  sceneFor('castleThrone',...start);hero.visible=false;sanctuaryArt.populate();
  const [,ruler,mage,statue]=D.throne;
  const king=daltus(ruler.x,ruler.y),stone=princess(statue.x,statue.y);
  frozen(stone);king.userData.rom=ruler.addr;stone.userData.rom=statue.addr;
  const calls=lines(ruler.script),changes=waits(mage.script);
  cameraAt(start);soundtrack.cue(null);yield* fade(false);yield wait(pause[0]);
  cameraAt(spots(name)[1]);yield wait(pause[1]);soundtrack.cue(soundtrack.vaati);yield* appear(mage);
  cameraAt(kingCall);yield wait(pause[2]);
  cue(king,'surprise_st','surprise_lp');yield wait(waits(ruler.script)[0]);yield* say(K,calls[0]);
  cameraAt(spots(name)[3]);yield wait(pause[3]);yield* vanish(changes[2]);
  cameraAt(final);yield wait(pause[4]);
  placeAt(vaati,...spots(mage.script)[0]);vaati.rotation.y=0;
  const presence=darkMagic('Vaati possession');
  presence.position.copy(vaati.position);presence.position.y+=.84;presence.visible=true;
  yield {...wait(changes[3]),step(t){presence.pulse(Math.min(t*3,1),time)}};
  presence.removeFromParent();flash=.34;vaati.visible=true;cue(vaati,'popup');
  yield wait(changes[4]);yield* say(K,calls[1]);
  cue(vaati,'shot');yield wait(changes[5]);yield* say(Vt,lines(mage.script)[0]);
  yield* fade(true);vaati.visible=false;release(king);soundtrack.cue(null);
  const [ministerEntry,...guards]=D.court;
  const minister=potho(ministerEntry.x,ministerEntry.y);minister.userData.rom=ministerEntry.addr;
  const formation=guards.map(soldier);
  for(const g of formation)g.rotation.y=pi;
  yield wait(pause[5]);yield* fade(false);soundtrack.cue(soundtrack.digging);
  // ScriptCommand_WalkNorth counts frames at 0x80 / 256 pixels per tick.
  const guard=guards[0].script,step=speed(guard),travel=ops(guard,'WalkNorth')[0][0]*step;
  yield marchTogether(formation.map(g=>relativeMarch(g,0,-travel,step)));
  yield wait(waits(guard)[0]);yield* say(M,lines(ministerEntry.script)[0]);
  yield* say(K,calls[2]);yield wait(pause[6]);yield* say(K,calls[3]);
  yield* fade(true);soundtrack.cue(null);
  sceneFor(origin,...moves(player)[0]);populateJourney();
  hero.rotation.y=0;yield* fade(false,true);
  yield* say(E,lines(D.takeover.script)[0]);state().takeover=true;journeyGoal()
 }
 return {atTakeover,takeover,objective,populate,update,build,surfaces}
})();
