// The village flags correspond to the intro and 0x80 / 0x81 / 0x82 / 0x83
// in bank 2, the Jabber Nut item, and the one-time dungeon hint.
'use strict';
let jabberNut=false,elderTalk=false,priestTalk=false,shrineOpen=false,villageIntro=false,shrineIntro=false;
let elderCurtain=null,elderAtPassage=false;
let metBrewer=false,boxes=[],pads=[],railTime=0,ride=null,journeyLocks=[],savedBoxes=null;
const villageRooms={
 path:['Minish Paths','MINISH WOODS',3],village:['Minish Village','MINISH WOODS',5],
 side:['Minish Village','EAST BANK',5],elder:['Gentari’s House','MINISH VILLAGE',7],
 elderExit:['Gentari’s House','WEST PASSAGE',7],abbey:['Festari’s Abbey','MINISH VILLAGE',7],
 red:['Red House','MINISH VILLAGE',7],green:['Green House','MINISH VILLAGE',7],
 blue:['Blue House','MINISH VILLAGE',7],sideHouse:['Minish House','EAST BANK',7],
 shoe:['Shoe House','MINISH VILLAGE',7],pot:['Pot House','MINISH VILLAGE',7],
 barrel:['Barrel House','MINISH VILLAGE',7],shrineEntry:['Deepwood Shrine','APPROACH',3],
 shrine:['Deepwood Shrine','ENTRANCE',6]
};
for(const [id,title] of Object.entries(villageRooms)){
 const {area,index}=cartridge.rooms[id];rooms[id]=[area,index,...title]
}
function journeyFlags(){
 return {jabberNut,elderTalk,priestTalk,shrineOpen,villageIntro,shrineIntro,metBrewer,
  elderAtPassage:room==='elder'&&elderAtPassage,
  crates:room==='barrel'?boxes.map(b=>[b.position.x*16,b.position.z*16]):null}
}
function setJourneyFlags(s){
 jabberNut=!!s.jabberNut;elderTalk=!!s.elderTalk;priestTalk=!!s.priestTalk;shrineOpen=!!s.shrineOpen;
 villageIntro=!!s.villageIntro;shrineIntro=!!s.shrineIntro;metBrewer=!!s.metBrewer;
 savedBoxes=s.crates||null;elderAtPassage=!!s.elderAtPassage
}
function exitTo(id){return terrain.exits.find(e=>e.to===id)}
// The route search ends at the centre of a four-pixel cell. Switch
// landmarks when within that cell, even if a tap stopped a little short.
function southboundTarget(y){
 return y<676?680:y<804?808:exitTo('abbey').y
}
function journeyGoal(save=true){
 if(isShrineRoom())return dungeonGoal(save);
 if(onCrenelRoad())return roadGoal(save);
 const x=hero.position.x*16,y=hero.position.z*16;
 function mark(label,x,y){goal={label,x:x/16,z:y/16,auto:false,r:1}}
 const target=(label,id)=>{const e=exitTo(id);mark(label,e.x,e.y)};
 if(dungeon.earth&&room==='shrineEntry')mark('Return south to Minish Village',120,H*16-4);
 else if(dungeon.earth&&room==='woods'&&tiny&&y<884){
  const next=southboundTarget(y);
  if(next===680)mark('Follow the stone arch south',456,next);
  else if(next===808)mark('Continue south through the passage',456,next);
  else target('Return through Festari’s abbey','abbey')
 }else if(dungeon.earth&&room==='abbey')target('Return south to Minish Village','village');
 else if(dungeon.earth&&room==='village'){
  if(!dungeon.elderReported)target('Tell Gentari about the Earth Element','elder');
  else if(x<64&&y<160)mark('Leave the village to find Belari',4,104);
  else target('Follow Gentari’s west passage','elder')
 }else if(dungeon.earth&&room==='elder'){
  if(dungeon.elderReported)mark('Follow the west passage',...elderArch('elder'));
  else mark('Show Gentari the Earth Element',...fromCast('Gentari'))
 }else if(room==='elderExit')target('Leave by the west door','village');
 else if(room==='woods'){
  if(!tiny)mark('Return to the stump and shrink',...portalPos);
  else if(y>=884){
   if(x>544)mark('Follow the hollow log west',536,968);
   else if(y>944)mark('Ride a lily pad north',515,968);
   else target('Enter the Minish path','path')
  }else if(y>750)mark('Follow the narrow passage north',456,808);
  else if(y>680)mark('Pass through the stone arch',456,680);
  else target('Approach Deepwood Shrine','shrineEntry')
 }else if(room==='path')mark('Follow the trail north',120,4);
 else if(room==='side')mark('Return to Minish Village',4,120);
 else if(room==='village'){
  if(!villageIntro)mark('Enter Minish Village',...regions('CutsceneOrchestratorVillageIntro')[0]);
  else if(!priestTalk)target('Find someone who understands you','abbey');
  else if(!jabberNut)target('Find the Jabber Nut in the barrel house','barrel');
  else if(!elderTalk)target('Speak with the village elder','elder');
  else target(shrineOpen?'Return to the abbey':'Ask Festari about the shrine','abbey')
 }else if(room==='abbey'){
  if(shrineOpen)target('Leave through the north door','woods');
  else if(!priestTalk||elderTalk)mark('Speak to Festari',232,72);
  else target(jabberNut?'Go to the village elder':'Look for the barrel house','village')
 }else if(room==='elder'&&jabberNut&&!elderTalk)mark('Speak to Gentari',120,48);
 else if(room==='barrel'&&!jabberNut){
  if(boxes.some(b=>b.position.x===7.5&&b.position.z===7.5))mark('Push the middle crate sideways',120,120);
  else mark('Examine the Jabber Nut',48,64)
 }else if(room==='shrineEntry')target('Enter Deepwood Shrine','shrine');
 else mark('Return to Minish Village',W*8,H*16-4);
 stage=dungeon.elderReported?dungeon.road.progress:dungeon.earth?44:shrineIntro?36:shrineOpen?35:elderTalk?34:jabberNut?33:priestTalk?32:villageIntro?31:
   room==='village'?30:room==='path'?29:28;
 hud();if(save)saveGame()
}
function journeySpawn(e,key,name,height=1.36){
 const o=actor(name,key,e.x,e.y,height);o.userData.rom=e.addr;o.userData.type=e.type2&255;
 o.rotation.y=pi-(e.type2>>8&3)*pi/2;
 return o
}
function* minishSpeech(actor,group,id){
 for(const page of textPages('Forest Minish',group,id))yield {...page,actor}
}
// script_ForestMinish10 and sub_08060354. Each new ingredient starts
// a fresh counter. The next harvest is claimed on a return visit.
function* picoResearch(o){
 const say=id=>minishSpeech(o,33,id);
 if(!metBrewer){
  yield* say(61);metBrewer=true;saveGame();return
 }
 const state=dungeon.picoBloom??={harvests:0},i=state.harvests;
 if(i===3)return yield* say(74);
 if(state.started!==undefined){
  if((archive.enemyTotal||0)-state.started<[5,10,15][i])return yield* say(64);
  state.harvests++;delete state.started;
  yield* say(65+4*i);saveGame();return
 }
 yield* say(62+4*i);
 // Prefer an opened bottle of milk. All three ingredients can be in any slot.
 const milk=n=>bootsQuest.bottles.find(id=>wildTown.milkCount(id)===n);
 const slot=i===0?milk(1)||milk(2):i===1?bootsQuest.waterSlot('mineral'):
  bootsQuest.bottles.find(id=>bootsQuest.potion(id)===36);
 if(!slot)return;
 yield* say(75+i);
 if(!(yield* roadChoice()))return yield* say(78);
 if(i===0)wildTown.fillMilk(slot,0);
 else if(i===1)bootsQuest.takeWater(slot);
 else{
  delete dungeon.road.brews?.[slot];delete dungeon.road.redPotions?.[slot]
 }
 state.started=archive.enemyTotal||0;
 sound(3);hud();yield* say(63+4*i);saveGame()
}
function* forestChat(e,o){
 const n=e.type2&255;
 if(n===22&&jabberNut&&room==='barrel')return yield* picoResearch(o);
 const [group,num]=forestMessages[n][dungeon.earth?2:+jabberNut];
 yield* minishSpeech(o,group,num);
 yield wait(15)
}
function forestResident(e){
 const o=journeySpawn(e,'ForestMinish','Forest Minish',1.12);
 npc(o,()=>forestChat(e,o));journeyLocks.push(o)
}
function populateJourney(){
 if(!darkCastle.here()&&stage>=186&&!dungeon.dark?.ended){
  if(sanctuary.here())sanctuaryArt.populate();
  return darkEnding.populate?.()
 }
 fieldHearts.populate();
 if(isShrineRoom())return spawnDungeon();
 if(onCrenelRoad())return populateRoad();
 boxes=[];journeyLocks=[];pads=[];ride=null;railTime=0;
 elderCurtain=null;
 if(room!=='elder'||!dungeon.elderReported)elderAtPassage=false;
 if(room==='woods'){
  for(const record of terrain.lilies){
   const model=asset('LotusLeaf',active,record.x/16,record.y/16,-1.1,.024);
   pads.push({record,model})
  }
  for(const [x,y,north] of [[516,968,true],[472,940,false]]){
   const o=placeAt(group(active),x,y);o.userData.name='Ride lily pad';
   o.userData.ride=true;people.push(npc(o,()=>boardLily(north)))
  }
 }
 for(const e of terrain.entities||[]){
  if(room==='elder'&&e.kind==='object'&&e.subtype===88)elderCurtain=makeElderCurtain(e);
  if(e.kind==='npc'){
   if(e.script==='Festari'){
    const p=journeySpawn(e,'Festari','Festari',1.68);
    if(shrineOpen)p.position.x+=1;
    p.rotation.y=0;npc(p,()=>festari(p));journeyLocks.push(p);continue
   }
   if(e.script==='Gentari'){
    const p=journeySpawn(e,'Gentari','Gentari',1.68);
    if(elderAtPassage)placeAt(p,...moves('Gentari')[0]);
    p.rotation.y=0;npc(p,()=>gentari(p));journeyLocks.push(p);continue
   }
   if(e.subtype!==3||!forestMessages[e.type2&255])continue;
   if(room==='village'){
    // sub_StateChange_MinishVillage_Main in roomInit.c
    const lists=jabberNut?[0xdc430]:priestTalk?[0xdc390]:[0xdc390,0xdc3f0];
    if(jabberNut&&!dungeon.jar)lists.push(0xdc530);
    if(dungeon.jar&&!dungeon.elderReported)lists.push(0xdc470);
    if(!lists.includes(e.list))continue
   }
   if(e.list===0xdab64&&!jabberNut)continue;
   forestResident(e)
  }
  if(room==='barrel'&&e.kind==='object'){
   if(e.subtype===76){
    const [x,y]=savedBoxes?.[boxes.length]||[e.x,e.y];
    const b=asset('ObjWoodenBox',active,x/16,y/16,-.98,.02);
    b.userData.rom=e.addr;b.userData.name='Push crate';b.userData.box=true;
    boxes.push(b);people.push(npc(b,()=>pushBox(b)))
   }
   if(e.subtype===106&&e.type===7&&!jabberNut){
    const fruit=asset('ItemGuardianAcorn',active,e.x/16,e.y/16,1.14,.08);
    fruit.userData.name='Jabber Nut';fruit.userData.rom=e.addr;
    people.push(npc(fruit,()=>takeNut(fruit)))
   }
  }
 }
 if(room==='elder'&&typeof fuserRooms!=='undefined')fuserRooms.populate();
 if(dungeon.elderReported)heartRooms.populate();
 if(room==='path'&&dungeon.road?.fused)townFusion.populate();
 savedBoxes=null
}

// Start all five village scripts on their actual sync bits. The orchestrator
// can wait while other NPCs continue to move independently.
function* villageWelcome(){
 const script='CutsceneOrchestratorVillageIntro',crowd=new Map(),jobs=new Map();
 for(const e of terrain.entities.filter(e=>e.kind==='npc'&&e.list===0xdc4c0)){
  const key=e.resolvedScript;
  const p=journeySpawn(e,'ForestMinish','Forest Minish',1.12);p.visible=false;
  const phases=[];let speed=1,id;
  for(const [op,a,b] of source.commands[key]){
   if(op==='SetEntitySpeed')speed=a/256;
   if(op==='WaitForSyncFlagAndClear'){id=a;phases.push([])}
   if(op==='MoveTo')phases.at(-1).push({point:[a,b],speed});
   if(op==='SetAnimationState'&&phases.length)phases.at(-1).push({facing:a});
   if(op==='Fall')phases.at(-1).push({jump:a/256,gravity:b/256});
   if(op==='DoPostScriptAction'&&a===6)phases.at(-1).push({hide:true})
  }
  crowd.set(id,{p,phases})
 }
 function start(bit){
  const {p,phases}=crowd.get(bit);p.visible=true;
  jobs.set(bit,{p,steps:phases.shift(),elapsed:0,action:null})
 }
 function step(dt){
  for(const [bit,job] of jobs){
   const {p,steps}=job;
   while(!job.action&&steps.length){
    const s=steps.shift();
    if(s.point)job.action=motion(p,s.point,s.speed);
    if(s.facing!==undefined)p.rotation.y=pi-s.facing*pi/4;
    if(s.hide)p.visible=false;
    if(s.jump){
     sound(6);
     const y=p.position.y;
     job.action={duration:2*s.jump/s.gravity/60,step(t){p.position.y=y+2*s.jump**2/s.gravity/16*t*(1-t)}}
    }
   }
   if(!job.action){jobs.delete(bit);continue}
   job.elapsed+=dt;
   const progress=Math.min(1,job.elapsed/job.action.duration);
   job.action.step(progress);
   if(progress===1){job.action=null;job.elapsed=0}
  }
 }
 function* run(frames,bit){
  // The runner supplies normalized time; use elapsed deltas for concurrent jobs.
  if(frames){
   let last=0;
   yield {duration:frames/60,step(t){step((t-last)*frames/60);last=t}}
  }else if(jobs.has(bit))yield {duration:Infinity,step(t,dt){step(dt);if(!jobs.has(bit))this.duration=0}}
 }
 yield motion(hero,moves('PlayerAtVillageIntro')[0],1);
 yield motion(hero,moves('PlayerAtVillageIntro')[1],.5);hero.rotation.y=pi;
 // MessageFromTarget follows the last completed character action.
 let speaker;
 for(const [op,arg,id] of source.commands[script]){
  if(op==='Wait')yield* run(arg);
  if(op==='SetSyncFlag')start(arg);
  if(op==='WaitForSyncFlagAndClear'&&arg>2){
   yield* run(0,arg/2);speaker=crowd.get(arg/2).p
  }
  if(op==='PlayerIdleWest')hero.rotation.y=-pi/2;
  if(op==='PlayerIdleEast')hero.rotation.y=pi/2;
  if(op==='PlayerIdleNorth')hero.rotation.y=pi;
  if(op==='MessageFromTarget'||op==='EzloMessage'){
   if(id===38)cue(hero,'ev_kyoro');
   if(op==='EzloMessage')yield* textPages(E,17,id);
   else yield* minishSpeech(speaker,17,id)
  }
 }
 villageIntro=true;journeyGoal()
}
function* festari(p){
 if(!shrineOpen){
  yield motion(hero,moves('PlayerAtFestari')[0]);
  hero.rotation.y=pi;p.rotation.y=0;yield wait(15)
 }
 const ids=lines('Festari');
 if(dungeon.earth){
  face(p,hero);yield* textPages('Festari',31,ids[dungeon.elderReported?5:4]);yield wait(10);p.rotation.y=0
 }else if(!jabberNut){
  yield* textPages('Festari',31,ids[0]);yield wait(10);priestTalk=true
 }else if(!elderTalk){
  yield* textPages('Festari',31,ids[1]);yield wait(10)
 }else{
  if(!shrineOpen){
   yield* textPages('Festari',31,ids[2]);yield wait(10);
   const length=ops('Festari','WalkEast')[0][0]*.5;
   yield motion(p,[p.position.x*16+length,p.position.z*16],.5);p.rotation.y=0;
   yield wait(15);sound(3);shrineOpen=true
  }
  yield* textPages('Festari',31,ids[3]);yield wait(10)
 }
 journeyGoal()
}
function* gentari(p){
 const ids=lines('Gentari');
 if(elderAtPassage){
  face(p,hero);yield* textPages('Gentari',17,ids[9]);yield wait(10);p.rotation.y=0;return
 }
 yield motion(hero,[hero.position.x*16,hero.position.z*16+ops('PlayerAtGentari','WalkSouth')[0][0]]);
 yield motion(hero,moves('PlayerAtGentari')[0]);hero.rotation.y=pi;p.rotation.y=0;yield wait(15);
 if(dungeon.earth){
  if(dungeon.elderReported){
   yield* textPages('Gentari',17,ids[10]);yield wait(10);return
  }
  // script_0800C824 sets bank 2's M_ELDER_TALK2ND once Gentari reaches the curtain.
  yield* textPages('Gentari',17,ids[6]);
  // The owl rig has no walk clip. Rock the long robe with each short
  // step over the idle pose, leaving the MoveTo path and timing intact.
  const walk=motion(p,moves('Gentari')[0],ops('Gentari','SetEntitySpeed')[0][0]/256);
  yield {duration:walk.duration,step(t){
   walk.step(t);
   const shift=sin(t*12*pi);
   p.rotation.z=.064*shift;
   p.position.y+=.038*abs(shift)
  }};
  p.rotation.z=0;
  yield wait(15);
  dungeon.elderReported=elderAtPassage=true;
  yield {...wait(60),step:t=>elderCurtain.open(t)};
  sound(3);yield wait(60);
  face(p,hero);p.rotation.y+=pi;
  yield* textPages('Gentari',17,ids[7]);yield* textPages(E,17,ids[8]);
  yield wait(10);p.rotation.y=0;journeyGoal();return
 }
 if(!jabberNut){yield* textPages('Gentari',33,ids[0]);return}
 if(!elderTalk){
  yield* hatOrElder(1);yield* hatOrElder(2);
  p.rotation.y=pi;cue(p,'serious_talk');
  yield* hatOrElder(3);release(p);
  sound(7);yield {speaker:'Map of Hyrule',html:mapGraphic(true),id:'elements'};
  elderTalk=true
 }
 yield* hatOrElder(4);yield wait(10);journeyGoal();
 function* hatOrElder(i){yield* textPages(i===2?E:'Gentari',17,ids[i])}
}
function* takeNut(fruit){
 yield* textPages(E,31,31);retireActor(fruit);
 jabberNut=true;yield* item(91);
 // BarrelMinish exchanges the nut in 0xDAB44 for the resident in
 // 0xDAB64. Keep the existing crates and their pushed positions.
 for(const e of terrain.entities)if(e.list===0xdab64&&e.kind==='npc')forestResident(e);
 journeyGoal()
}


// Preserve each raw map. Apply the same special tiles as macroAcorn.c and
// giantLeaf.c to the live path buffer only.
function pathObjects(){
 const stamp=(x,y,n)=>{groundCodes[y*W+x]=({34:15,108:16,109:17,110:18,111:19,116:0})[n]};
 for(const e of terrain.entities){
  const x=e.x>>4,y=e.y>>4,t=e.type;
  if(e.subtype===154){
   for(let j=-1;j<2;j++)for(let i=-2;i<2;i++)stamp(x+i,y+j,34);
   stamp(x-2,y+1,110);stamp(x+1,y+1,111);
   if(t&1)stamp(x+1,y-1,109);else stamp(x-2,y-1,108);
   if(t===2){stamp(x+3,y-1,34);stamp(x+4,y-1,109)}
   if(t===3){stamp(x-4,y-1,34);stamp(x-5,y-1,108)}
  }
  if(e.subtype===63){
   for(const [dy,l] of [[1,-2],[0,-2],[-1,-1]])for(let dx=l;dx<l+4;dx++)stamp(x+(t?-dx:dx),y+dy,116);
   stamp(x+(t?-2:2),y-2,116)
  }
 }
}
// Solid characters use the script anchor at their feet, independent of
// their animated bones. A route search can be testing either bridge level.
function blocksPerson(p,x,z,bridgeLayer,fromX,fromZ){
 if(!p.visible||p.userData.airborne)return false;
 const a=p.position,dx=x-a.x,dz=z-a.z;
 const extent=p.userData.contactRadius??.49;
 if(abs(dx)>=extent||abs(dz)>=extent)return false;
 // Only characters can yield to someone already standing in their space.
 // Stationary scenery (chests, pedestals, etc.) retains its full mask.
 if(!p.userData.character)return true;
 const radius=tiny&&townRoute.active()&&!townRoute.macro() ? Math.min(.38,extent) : extent;
 if(radius!==extent&&(abs(dx)>=radius||abs(dz)>=radius))return false;
 if(abs(a.y-groundHeight(x,z,bridgeLayer))>.84)return false;
 if(fromX!==undefined&&fromZ!==undefined){
  const u=fromX-a.x,v=fromZ-a.z;
  if(abs(u)<radius&&abs(v)<radius&&dx*dx+dz*dz>u*u+v*v&&u*(x-fromX)+v*(z-fromZ)>=0)return false
 }
 return true
}
function blockedByActor(x,z,bridgeLayer=townBridge.current(),ignore,fromX,fromZ){
 if(onCrenelRoad()&&roadBlocked(x,z))return true;
 if(room==='elder'&&elderCurtain?.blocks(x,z))return true;
 if(room==='abbey'&&!shrineOpen&&z<4.6&&abs(x-14.5)<.51)return true;
 return journeyLocks.some(p=>p!==ignore&&(p.userData.animal?
   wildTown.blocksAnimal(p,x,z,bridgeLayer,fromX,fromZ,ignore):
   blocksPerson(p,x,z,bridgeLayer,fromX,fromZ)))||
  boxes.some(o=>abs(x-o.position.x)<.55&&abs(z-o.position.z)<.55)
}
function* pushBox(box){
 const b=box.position,side=Math.sign(b.x-hero.position.x);
 if(abs(b.x-hero.position.x)<.53||abs(b.z-hero.position.z)>.65||
    !valid(b.x+side,b.z)){note('Stand beside the middle crate and push it sideways');return}
 face(hero,box);cue(hero,'push',null,.52);
 const old=b.x,h=hero.position.x;
 yield {duration:.52,step(t){
  const u=Math.min(1,Math.max(0,(t-.15)/.75));
  b.x=old+side*u;hero.position.x=h+side*u
 }};
 journeyGoal()
}
function lilyPoint(record,clock){
 let {x,y}=record;
 for(const {dx,dy,frames} of record.steps){
  const count=Math.min(clock,frames);x+=count*dx;y+=count*dy;
  clock-=count;if(!clock)break
 }
 return {x:x/16,z:y/16}
}
function ridingPad(x,z){
 return pads.find(({model:{position:p}})=>abs(x-p.x)<=.5&&abs(z-p.z)<=.5)
}
function movePads(dt){
 if(room!=='woods'||!pads.length||!tiny)return;
 const rider=ride||(!sequence&&ridingPad(hero.position.x,hero.position.z));
 railTime=(railTime+dt*60)%448;
 for(const p of pads){
  const old=p.model.position,next=lilyPoint(p.record,railTime);
  if(p===rider){
   hero.position.x+=next.x-old.x;hero.position.z+=next.z-old.z;
   if(dest)delete dest.path
  }
  old.set(next.x,.022+.012*sin(railTime/18),next.z)
 }
}
// Touch and keyboard assistance. Wait for a real pad at the shore and ride
// that same instance until it reaches the opposite bank.
function* boardLily(north){
 if(!tiny)return;
 const shore=north?[514,968]:[472,942];
 yield motion(hero,shore,.75);
 let pad;
 note('Wait for a lily pad to reach the bank');
 while(!pad){
  pad=pads.find(({model:{position:b}})=>abs(b.x*16-(north?504:472))<2.6&&abs(b.z*16-(north?968:952))<3);
  if(!pad)yield wait(1)
 }
 ride=pad;hero.position.copy(pad.model.position);hero.position.y=.12;
 while(north?abs(hero.position.x*16-472)>3||hero.position.z*16>954:
  abs(hero.position.z*16-968)>3||hero.position.x*16<502)yield wait(1);
 ride=null;
 yield motion(hero,north?[472,936]:[520,968],.75);
 journeyGoal()
}
// The two Gentari rooms share a scrolling boundary. Their archways are
// objects, so the cartridge has no door transition record between them.
function elderArch(id){
 const type=id==='elder'?2:4;
 const arch=cartridge.rooms[id].entities.find(e=>e.kind==='object'&&e.subtype===111&&e.type===type);
 return [arch.x,arch.y]
}
function journeyExit(x,y){
 // The east bank starts at metatile 63, where the main map ends. This
 // is a scrolling seam with a shared opening at y=104..135, not a door.
 if((room==='village'&&x>=W*16-6||room==='side'&&x<=6)&&valid(x/16,y/16)){
  const east=room==='village',to=east?'side':'village',next=cartridge.rooms[to];
  return {to,tx:east?10:next.w-10,ty:y+(terrain.origin[1]-next.origin[1])*16,direction:east?2:6}
 }
 if(room==='village'&&dungeon.elderReported&&x<=6&&abs(y-104)<10){
  return terrain.exits.find(e=>e.shape==='BORDER_WEST_NORTH')
 }
 if(dungeon.elderReported&&(room==='elder'||room==='elderExit')){
  const west=room==='elder',[ax,ay]=elderArch(room);
  if(abs(y-ay)<14&&(west?x<=ax+4:x>=ax-4)){
   const to=west?'elderExit':'elder',[tx,ty]=elderArch(to);
   return {to,tx:tx+(west?-16:16),ty,direction:west?6:2}
  }
 }
 for(const e of terrain.exits){
  if((e.to==='elderExit'&&!dungeon.elderReported)||(room==='village'&&e.to==='woods'))continue;
  if(room==='woods'&&(!tiny||e.shape!=='SPECIAL'||e.to==='village'))continue;
  // SpecialWarpManager excludes the north and west limits. Festari's
  // north door places Link on the north limit of its return rectangle.
  if(e.shape==='SPECIAL'){
   if(specialWarpContact(e,x,y))return e;
   continue
  }
  if(e.shape==='BORDER_SOUTH'&&y>=H*16-6||e.shape==='BORDER_NORTH'&&y<=6||
     e.shape==='BORDER_EAST'&&x>=W*16-6||e.shape==='BORDER_WEST'&&x<=6)return e;
  // scroll.c IsPosInTransitionRect includes both endpoints. The barrel
  // house's upper door meets the last route sample exactly at y=558.
  if(e.rx&&abs(Math.floor(x)-e.x)<=e.rx&&abs(Math.floor(y)-e.y)<=e.ry)return e
 }
}
function* passage(exit){
 tiny=exit.to==='woods';
 if(tiny)dungeon.road.west=room==='village';
 yield* fadeTo(exit.to,exit.tx,exit.ty,()=>{
  hero.rotation.y=pi-exit.direction*pi/4;populateJourney()
 });
 if(room==='shrine'&&!shrineIntro){
  const hint=terrain.entities.find(e=>e.kind==='ezlo_hint');
  if(abs(exit.tx-hint.x)<=hint.rx&&abs(exit.ty-hint.y)<=hint.ry){
   yield wait(30);yield* textPages(E,hint.msg>>8,hint.msg&255);yield wait(30);shrineIntro=true;setFlag(hint.flag)
  }
 }
 journeyGoal()
}
function journeyUpdate(dt){
 if(fieldHearts.update())return;
 if(room==='field'&&townFusion.done(15)&&skyCloud.fieldUpdate())return true;
 if(onCrenelRoad())return updateRoad(dt);
 const x=hero.position.x*16,y=hero.position.z*16;
 if(dungeon.elderReported){
  if(heartRooms.update(dt)||sequence)return;
  const door=heartRooms.transfer(x,y);
  if(door)return begin(roadPass(door))
 }
 if(room==='woods'){
  if(tiny){
   const inLog=x>597&&x<683&&abs(y-984)<5;
   const inPass=abs(x-456)<5&&((y>737&&y<813)||(y>657&&y<685));
   hero.visible=!(inLog||inPass);

   if(ridingPad(x/16,y/16))hero.position.y=.12
  }
  if(!tiny)return;
  // Refresh only as the next landmark changes.
  if(dungeon.earth&&y<884){
   if(goal.z*16!==southboundTarget(y))journeyGoal(false)
  }else if((goal.x===540/16&&x<=544)||(goal.x===515/16&&(y<=944||x>544))||
    (goal.z===904/16&&y>944)||(goal.z===808/16&&y<=750)||
    (goal.z===680/16&&y<=680))journeyGoal(false)
 }
 if(room==='village'&&!villageIntro){
  const [a,b,size]=regions('CutsceneOrchestratorVillageIntro')[0];
  if(abs(x-a)<(size&255)&&abs(y-b)<(size>>8))return begin(villageWelcome())
 }
 const e=journeyExit(x,y);
 if(e)begin(passage(e))
}

function* ezloAdvice(){
 if(sky.here()||dungeon.temple?.water&&!temple.here()&&!fortRoute.here()&&!flames.here()&&onCrenelRoad())yield* sky.advice();
 else if(temple.here())yield* temple.advice();
 else if(fortRoute.here())yield* fortRoute.advice();
 else if(dungeon.fort?.ocarina&&onCrenelRoad())yield* dropletsQuest.advice();
 else if(dungeon.fire&&onCrenelRoad())yield* sanctuary.advice();
 else if(isShrineRoom())yield* dungeonAdvice();
 else if(dungeon.elderReported)note(goal.label);
 else if(dungeon.earth)yield* textPages(E,28,1);
 else if(elderTalk)yield* hat(43);
 else if(villageIntro&&!priestTalk)yield* hat(41);
 else yield* textPages(E,34,room==='woods'&&!tiny?2:3)
}
