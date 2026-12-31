'use strict';
// USA area 09 and the rooms along the two approaches. Re-entering the
// scrolling maze rebuilds its single room, not a row of invented copies.
const skyValley=(()=>{
 const R=skyROM,main='h9_0',maze='h9_1',hut='h34_18',fairy='h41_0',
  cave='h50_1',hall='h50_21',west='h52_0',east='h52_1',crypt='h104_8';
 const here=(id=room)=>[main,maze,hut,fairy,cave,hall,west,east].includes(id);
 const splitRoom=()=>[main,cave,west].includes(room);
 const state=()=>sky.state().valley??={};
 const actors=()=>R.entities[room],record=name=>actors().find(e=>e.script===name);
 const u16=(a,i)=>a[i]|a[i+1]<<8,s16=(a,i)=>u16(a,i)<<16>>16;
 const center=i=>[(i%64)+.5,(i>>6)+.5];
 const inRect=(x,y,w,h)=>sky.X()>=x-w&&sky.X()<x+w&&sky.Y()>=y-h&&sky.Y()<y+h;
 const crown=0x56,guest=0x57,heart=0x58;
 const isOpen=f=>!!(f===crown?state().crypt:f===guest?townFusion.done(48):f&&state().graves?.[f]);
 const rockCells=[],panels=[],switches=[],graves=[],solid=[];
 let block,sign,gate,seal,thief,key,loose,fountain,piece,hint,hutMask,light=0,timer=0;
 // Partner rows and matching world events at 08001DCC and 080FE320.
 // Share the town bag, offers, and completed fusion bits across visits.
 for(const [id,level,offers,start] of [[58,7,[48,65],0xd71],[69,6,[49,40],0xd80],[70,5,[66,58,255],0xd83]]){
  townFusionData.partners[id]={level,stability:100,offers,lines:[start,start+1,start+2]}
 }
 for(const [id,piece,event,kind,index,area,no,x,y,mx,my,scrollX,scrollY,bank,flag,marker] of [
  [48,114,79,15,0,9,0,392,136,1400,360,240,96,2,87,5],
  [65,115,59,8,0,5,2,200,88,440,2936,0,0,3,164,5],
  [40,113,78,14,0,2,0,904,824,2392,2344,768,736,3,210,5],
  [66,115,64,9,1,2,0,240,392,1736,1912,112,304,5,14,5],
  [58,115,47,6,0,3,8,216,296,1240,2488,112,224,2,157,7],
  [92,115,26,2,0,9,0,56,88,1064,280,0,0,2,189,2],
  [93,116,27,2,0,9,0,424,88,1432,280,240,0,2,190,2]
 ])townFusionData.events[id]??={piece,event,kind,index,area,room:no,x,y,mx,my,scrollX,scrollY,bank,flag,marker,condition:id===48?10:1};

 function reset(){
  block=sign=gate=seal=thief=key=loose=fountain=piece=hint=hutMask=null;
  rockCells.length=panels.length=switches.length=graves.length=solid.length=timer=0
 }
 function prepare(id,codes,types,blocked){
  const s=state();
  if(id===hut)hutMask=(i,x,z)=>blocked(codes[i],Math.floor(x*16),Math.floor(z*16),false);
  if(id===maze)s.maze??={step:1,extra:0};
  if(id===main){
   if(sky.state().gustaf){
    s.key=2;s.lost=s.found=s.crypt=true;
    dungeon.town.globalProgress=Math.max(7,dungeon.town.globalProgress||0)
   }
   if(dungeon.road.broken?.[R.tileEntities[main].find(e=>e.type===4).addr])s.wall=true;
   // The valley has no exposed split tiles. 91 hides a panel, 85
   // hides ordinary turf. Their removal uses the normal carry system.
   for(let i=0;i<landTypes.length;i++)if(landTypes[i]===91||landTypes[i]===85)rockCells.push(i);
   if(s.key!==2)for(let y=22;y<=23;y++)for(let x=14;x<=15;x++){
    const i=y*W+x;landTypes[i]=378+(y-22)*2+x-14;groundCodes[i]=15
   }
  }
  if(id===cave||id===west){
   const i=landTypes.indexOf(876);
   if(i>=0){
    const x=i%W+1.5,z=(i/W|0)+1.5;
    block={x:s.block?.room===id?s.block.x:x,z:s.block?.room===id?s.block.z:z};
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
     const cell=i+j*W+k;landTypes[cell]=33;groundCodes[cell]=0
    }
   }
  }
  if(id!==s.block?.room)delete s.block
 }
 // Only the two stair flights change elevation in the outdoor room.
 function layer(){return 1}
 function ground(x,z){
  if(room!==main)return;
  if(sky.type(x,z,1)===135)return;
  return (z<5&&x>=11&&x<19||x>=18&&z>=35&&z<41)?shrineStep:0
 }
 function open(x,z){
  const i=sky.index(x,z);
  if(hutMask?.(i,x,z))return false;
  if(block&&x>=block.x-1.5&&x<block.x+1.5&&z>=block.z-1.5&&z<block.z+1.5)return false;
  if(solid.some(o=>o.visible&&Math.floor(o.position.x)+W*Math.floor(o.position.z)===i))return false;
  if(room===main){
   if(graves.some(a=>a.cell===i||a.flag===crown&&a.cell-1===i))return false;
   if(z>=22&&z<24&&x>=14&&x<16&&state().key!==2)return false;
   if(z>=25&&z<26&&x>=25&&x<27)return true;
   if(z>=41&&z<43&&x>=25&&x<26)return !!state().wall;
   if(z>=2&&z<3&&x>=14&&x<16)return isOpen(crown);
   if(z>=8&&z<9&&(x>=5&&x<6||x>=24&&x<25))return isOpen(x<6?heart:guest)
  }
  const t=landTypes[i];
  if(t===143||t===144||t===157||t===160||t===162||t===1004)return true;
  if(t===784)return false
 }
 function point(o,name,talk,reach=1.55){
  o.userData.name=name;o.userData.reach=reach;
  people.push(npc(o,talk));return o
 }
 function inhabit(e,name,model,height,fuser,talk){
  const p=actor(name,model,e.x,e.y,height);
  p.userData.rom=e.addr;p.userData.script=e.script;p.userData.fuser=fuser;
  journeyLocks.push(p);
  npc(p,()=>talk(p));return p
 }
 function model(key,x,z,w,h,d,rise=0,tint=0,glow=0){
  return shrineModel(key,active,x,z,w,h,d,sky.ground(x,z)+rise,0,tint,glow)
 }
 function panel(i){
  if(panels.some(p=>p.i===i))return;
  const x=i%W+.5,z=(i/W|0)+.5;
  landTypes[i]=789;
  model('ShrinePlate',x,z,.93,.046,.93,.018,0x68db96,0x267d48);
  const lamp=model('ObjBlueQuartz',x,z,.42,.09,.42,.064,0xffffa7,0xaab02a);
  lamp.rotation.y=pi/4;panels.push({i,lamp})
 }
 function grave(e,opened=isOpen(e.pointer>>>16)){
  const flag=e.pointer>>>16,large=flag===crown;
  const x=e.x/16,z=(e.y+(large?opened?-22:2:opened?-16:0))/16;
  const o=large?model('ObjGhostsGrave',x,z,2.4,1.66,1.16):model('ObjGrave',x,z,.97,1.25,.84);
  o.userData.rom=e.addr;
  const a={o,e,flag,cell:sky.index(x,z),opened};graves.push(a);
  if(e.type2&&!opened&&flag!==guest)point(o,'Push grave',()=>moveGrave(a),1.43);
  if(!large&&o.userData.talk)registerPush(o);
  return a
 }
 // kinstone.c loads one of these two separate World Event 15 records.
 // Neither is in the ordinary Royal Valley room list.
 function ginaGrave(opened){
  const {x,y,flag}=townFusionData.events[48];
  return grave({x,y,addr:opened?0xfee58:0xfee48,pointer:flag<<16,type2:opened?2:0},opened)
 }
 function* moveGrave(a){
  const large=a.flag===crown,p=a.o.position;
  if(!large&&a.flag!==guest){
   if(sky.Y()<a.e.y+6||abs(sky.X()-a.e.x)>10){sound('block');return}
   face(hero,a.o);cue(hero,'push',null,64/60)
  }else if(large){
   // PushableGrave_Action2 waits 60 ticks, holds the camera for 120,
   // then slides north by a quarter pixel per frame for 96 ticks.
   yield wait(60);aim=a.o;yield wait(120)
  }
  sound('lift');const start=p.z;
  yield {duration:(large?96:64)/60,step(t){p.z=start-t*(large?1.5:1)}};
  if(large){yield wait(20);aim=null;state().crypt=true;sanctuary.dispel()}
  else if(a.flag!==guest)(state().graves??={})[a.flag]=true;
  a.opened=true;a.cell=sky.index(p.x,p.z);delete a.o.userData.talk;
  sound(3);if(a.flag!==guest)journeyGoal()
 }
 // World Events 14, 15 and 21 use the camera encoded in the fusion
 // table. Leave the player's position and progress in the source room.
 function* reveal(id,e){
  const from=room,here=hero.position.clone(),angle=hero.rotation.y;
  const {layer,room:lastRoom}=dungeon.town;
  let target;
  townRent.preview(true);
  try{
   yield* fadeTo(e.to,e.x,e.y,()=>{
    hero.visible=false;
    aim={position:new V((e.scrollX+120)/16,0,(e.scrollY+80)/16),offsetZ:0,zoom:Math.max(1,camera.right/7.5)};
    if(id===48){
     for(const a of actors())if(a.kind==='object'&&a.subtype===113)grave(a);
     target=ginaGrave(false)
    }else{
     target=id===49?actor('Borlov','NpcGameShopOwner',e.x,e.y):actor('Ghost','NpcGhost',e.x,e.y,1.14);
     target.userData.rom=id===49?0xff264:0xff17c
    }
   });
   if(id===48)yield* moveGrave(target);
   else{
    yield {...wait(60),exclamation:true};
    yield* textPages(target.userData.name,14,id===49?3:7);
    if(id===40){
     target.rotation.y=pi;yield wait(60);
     // GhostBrothers starts the fade after 30 ticks and steps down
     // one alpha coefficient every other tick.
     const faded=[];
     target.traverse(o=>{
      if(!o.isMesh)return;
      o.material=o.material.clone();o.material.transparent=true;faded.push(o.material)
     });
     yield {...wait(120),step(t){
      const alpha=Math.max(0,Math.min(16,16-Math.floor((120*t-30)/2)));
      for(const m of faded)m.opacity=alpha/16;
      target.visible=alpha>0
     }};
     for(const m of faded)m.dispose()
    }
   }
   if(id!==40)yield wait(120)
  }finally{townRent.preview(false)}
  dungeon.town.layer=layer;dungeon.town.room=lastRoom;
  yield* fadeTo(from,here.x*16,here.z*16,()=>{populateJourney();hero.rotation.y=angle})
 }
 function gateTiles(){
  for(let y=22;y<=23;y++)for(let x=14;x<=15;x++){
   const i=y*W+x;landTypes[i]=382+2*(y-22)+x-14;groundCodes[i]=x===14?10:5
  }
 }
 // Operand values and native Q8.8 movement steps, checked against the
 // scene pointers, Dampé text tables and LinearMoveUpdate in the USA ROM.
 const keyScene={
  inside:[0x2801,0x2808,0x2804],outside:[0x2802,0x2803,0x2804],gift:0x53c,
  theft:0x2809,recovery:0x280a,waits:[10,50,30],fly:[0x300,0x300],
  recoil:0x400,west:4,delay:30,fall:[0x200,32],gravity:0x1800,
  steps:[[18,94],[121,-295],[53,79],[-236,-97],[-53,79]]
 };
 function* keeper(p){
  const s=state();face(hero,p);face(p,hero);
  if(room===hut){
   const first=!s.talked&&!s.lost&&!s.key;
   yield* sky.say('Dampé',keyScene.inside[s.key===2?2:first?0:1]);
   if(first){
    cueOnce(p,'give');yield* item(keyScene.gift&255,'ItemSmallKey');
    s.talked=true;s.key=1
   }
  }else{
   yield* sky.say('Dampé',keyScene.outside[s.key||0]);
   if(s.key===1){
    sound('lift');const base=gate.position.y;
    yield {duration:.68,step(t){gate.position.y=base+2.35*t}};
    gate.visible=false;s.key=2;gateTiles();sound(3);sky.milestone(136)
   }
  }
  journeyGoal()
 }
 function* ghost(p){
  const s=state();face(hero,p);face(p,hero);
  if(room===east){
   yield* sky.say('Gina',p.userData.greeting);s.gina=true;journeyGoal()
  }else yield* sky.say('Spookter',0x3f31)
 }
 function populateMain(){
  const s=state();
  hint=actors().find(e=>e.kind==='ezlo_hint');
  light=targetDarkness();
  const door=record('GraveyardHouseDoor');
  model('BdUlrira',door.x/16,(door.y-32)/16,4.35,3.54,3.28);
  if(s.key!==2){
   gate=model('ObjKanaletCastleGate',15,22.72,2.02,2.32,.42);
   if(s.lost)inhabit(record('DampeOuside'),'Dampé','NpcDanpei',1.42,58,keeper)
  }
  // Keep the fairy entrance behind the blast actor. The explosion only
  // removes the seal, so the open arch survives both the blast and reload.
  const wall=R.tileEntities[room].find(e=>e.type===4);
  const x=wall.x/16,z=wall.y/16;
  entrances.stone(active,x,sky.ground(x,z),z,1,'valley');
  if(!s.wall){
   seal=group(active,x,sky.ground(x,z),z);seal.userData.rom=wall.addr;
   shrineModel('ObjSplitCaveRock',seal,0,.48,1.56,1.44,1.01,-.12,.04,0xead8ff,0x261731)
  }
  const brother=inhabit(record('GhostBrothers'),'Spookter','NpcGhost',1.25,69,ghost);
  // The USA tile at (136,280) is a pair of low stone posts.
  const ghostParts=brother.children.slice(),hover=group(brother,0,.82/brother.scale.y,0);
  for(const part of ghostParts)hover.add(part);
  brother.traverse(m=>{if(m.isMesh)shrineTint(m,0x96baff,0x122666)});
  ginaGrave(isOpen(guest));
  for(const e of actors()){
   if(e.kind==='object'&&e.subtype===113)grave(e);
   if(e.kind==='object'&&e.subtype===3){
    const o=shrineProp('switch',e.x/16,e.y/16,{w:.92,d:.92});
    o.userData.rom=e.addr;switches.push({e,o})
   }
  }
  for(const i of rockCells){
   const x=i%W+.5,z=(i/W|0)+.5;
   registerRock(i,asset('ObjRock',active,x,z,.77,sky.ground(x,z)))
  }
  if(s.lost&&!s.found){
   if(s.drop)dropKey(s.drop);
   else perch(s.perch??actors().find(e=>e.subtype===151&&e.type===3).type2)
  }
  for(const id of [92,93])if(townFusion.done(id)){
   const e=townFusionData.events[id];chest(e.x/16,e.y/16,'fusion'+id,92,id===92?112:111)
  }
 }
 // MiscManager_Type7 and LerpLightLevel. The cemetery and the keeper's
 // porch are bright. The southern approach is half-lit.
 function targetDarkness(){
  if(inRect(240,832,240,176)||inRect(384,632,96,56))return 128;
  return inRect(240,176,240,176)||inRect(392,400,40,48)?0:256
 }
 function darkness(){return room===main?light:256}
 function strike(x,z,radius,kind){
  if(kind!=='bomb'||!seal?.visible||hypot(x-seal.position.x,z-seal.position.z)>radius+.6)return;
  seal.visible=false;state().wall=true;
  (dungeon.road.broken??={})[seal.userData.rom]=true;bombCaves.remember();
  burst('stone',seal.position.x,.63,seal.position.z,1.4);sound(3);journeyGoal()
 }
 // Two different scripted birds fly in from beyond the east boundary.
 // The third is the persistent tree actor, not either ordinary Takkuri.
 function bird(x,y,h){
  const o=asset('EnemyCrowly',active,x/16,y/16,.98,h);
  o.rotation.y=-pi/2;return o
 }
 // CheckOnScreen (080040A8) tests the GBA scroll window with 63 pixels
 // of overscan. Preserve that boundary independently of browser zoom.
 function onScreen(x,y){
  const left=Math.max(0,Math.min(W*16-240,Math.floor(sky.X())-120))-63;
  const top=Math.max(0,Math.min(H*16-160,Math.floor(sky.Y())-80))-63;
  return x>=left&&x<left+366&&y>=top&&y<top+286
 }
 function departure(o,speed,token){
  const p=o.position,start=p.clone(),dx=sin(o.rotation.y)*speed,dz=cos(o.rotation.y)*speed;
  function fly(n){
   p.x=start.x+dx*n/16;p.z=start.z+dz*n/16;
   if(token)token.position.set(p.x,p.y,p.z+.5);
   return onScreen(p.x*16,p.z*16-16)
  }
  return fly
 }
 function* steal(){
  const a=record('CameraTarget7FirstCrow'),b=record('CameraTarget7SecondCrow');
  const x=sky.X(),y=sky.Y(),s=state();
  const {waits,west,delay,fall}=keyScene,speed=keyScene.fly.map(n=>n/256);
  const knocked=x-west*keyScene.recoil/256;
  hero.rotation.y=pi/2;yield {...wait(waits[0]),question:true};
  hero.rotation.y=-pi/2;yield {...wait(waits[1]),question:true};
  const one=bird(a.x,a.y,1);
  cue(one,'fly_lp');yield motion(one,[x,y],speed[0]);sound('linkHurt');
  hero.rotation.y=0;cue(hero,'fall_batabata');
  // The first bird keeps flying while Link reels four frames west.
  const hit=motion(hero,[knocked,y],keyScene.recoil/256);
  hero.rotation.y=0;
  const fly=departure(one,speed[0]);
  yield {...wait(west),step(t){hit.step(t);fly(west*t)}};
  yield {...wait(delay),step(t){fly(west+delay*t)}};
  const token=asset('ItemSmallKey',active,knocked/16,y/16,.68,.5);
  const second=bird(b.x,b.y,1);cue(second,'fly_lp');
  let elapsed=west+delay;
  for(const [ticks,h,v] of [[37,8,2],[17,0,1]]){
   const from=token.position.x;
   yield {duration:ticks/60,step(t){
    const n=t*ticks;
    if(one.parent&&!fly(elapsed+n))one.removeFromParent();
    token.position.x=from-n/16;token.position.y=.12+Math.max(0,h+n*v-n*(n-1)/16)/16
   }};
   elapsed+=ticks;
   sound('carry')
  }
  one.removeFromParent();
  yield motion(second,[token.position.x*16,y],speed[1]);
  const carry=departure(second,speed[1],token);
  let exitTick=1;
  while(carry(exitTick))exitTick++;
  carry(0);
  yield {...wait(exitTick),step(t){carry(t*exitTick)}};
  second.removeFromParent();token.removeFromParent();
  // ScriptCommand_Fall uses vertical velocity and gravity even when
  // Link's horizontal position is unchanged.
  const [v,g]=fall,frames=1+2*v/g,base=hero.position.y;
  sound(6);cue(hero,'jump',null,frames/60);
  yield {...wait(frames),step(t){
   const n=t*frames;hero.position.y=base+(n*v-n*(n-1)*g/2)/4096
  }};
  release(hero);s.key=0;s.lost=true;hero.rotation.y=-pi/2;
  inhabit(record('DampeOuside'),'Dampé','NpcDanpei',1.42,58,keeper);
  perch(actors().find(e=>e.subtype===151&&e.type===3).type2);
  yield wait(waits[2]);yield* sky.say(E,keyScene.theft);sky.milestone(134);journeyGoal()
 }
 const path=R.paths[0x124132],dirs=R.paths[0x124128];
 function perch(slot){
  const x=u16(path,slot*4),y=u16(path,slot*4+2)+64;
  const side=dirs[slot+5]===8?1:-1;
  const o=bird(x,y,4);
  o.rotation.y=side*pi/2;
  key=asset('ItemSmallKey',active,(x+16*side)/16,(y+8)/16,.83,4);
  key.rotation.y=.6;
  thief={o,side,slot,delay:10};state().perch=slot
 }
 function dropKey(pos){
  loose=asset('ItemSmallKey',active,pos[0]/16,pos[1]/16,.81,.21);
  loose.userData.name='Graveyard Key'
 }
 function* takeKey(){
  const s=state();loose.removeFromParent();loose=null;
  yield* item(61,'ItemSmallKey');
  s.key=1;s.found=true;delete s.drop;
  yield* sky.say(E,keyScene.recovery);sky.milestone(135);journeyGoal()
 }
 // gUnk_08124158 has four directional bounce boxes around each of the
 // five roost origins. A slow approach makes the bird switch trees.
 function crow(dt){
  if(loose){
   if(distance(loose.position)<.86)begin(takeKey());
   return
  }
  if(!thief)return;
  const {slot,side,o}=thief;
  if(thief.flying){
   thief.flying+=60*dt;
   o.position.x+=side*Math.min(4,thief.flying/4)*dt*60/16;
   if(key&&side*(o.position.x-key.position.x)>=0)thief.carry=true;
   if(thief.carry)key.position.set(o.position.x,o.position.y,o.position.z+.5);
   if(!onScreen(o.position.x*16,o.position.z*16-64)){
    o.removeFromParent();thief=null;
    if(key){
     key.removeFromParent();
     perch(path[20+slot*2+(gameRandom()<.5?0:1)])
    }
   }
   return
  }
  const x=u16(path,70+slot*4),y=u16(path,72+slot*4);
  for(let i=38;i<70;i+=8){
   if(!inRect(x+s16(path,i),y+s16(path,i+2),path[i+4],path[i+5]))continue;
   const dir=(Math.round((pi-hero.rotation.y)*2/pi)&3)*2;
   if(wildRoute.dashing&&dir===path[i+6]){
    thief.flying=1;cue(o,'fly_lp');begin(displace(slot,dir))
   }else if((thief.delay-=60*dt)<0){
    thief.flying=1;cue(o,'fly_lp');sound('scrubHurt')
   }
   return
  }
  thief.delay=10
 }
 function* displace(slot,dir){
  // GraveyardKey types 2..6 and BounceUpdate. The first fall starts
  // 64 pixels up, the second has the scripted 0x1800 << 3 velocity.
  const [vx,vz]=keyScene.steps[slot];
  const start=key.position.clone(),p=hero.position.clone();
  const gravity=keyScene.gravity/65536;
  sound('block');const base=hero.position.y;
  const dx=-sin(dir*pi/4)*.43,dz=cos(dir*pi/4)*.43;
  const recoil=sky.open(p.x+dx,p.z+dz);
  let elapsed=0;
  for(const [h,v,frames] of [[64,1,50],[0,8*gravity,17]]){
   yield {duration:frames/60,step(t){
    const n=t*frames,frame=elapsed+n;
    key.position.x=start.x+frame*vx/4096;key.position.z=start.z+frame*vz/4096;
    key.position.y=.12+Math.max(0,h+n*v-gravity*n*(n-1)/2)/16;key.rotation.y=.6+frame*.16;
    const u=Math.min(1,frame/16);hero.position.y=base+.23*sin(u*pi);
    if(recoil){hero.position.x=p.x+u*dx;hero.position.z=p.z+u*dz}
   }};
   elapsed+=frames;sound('carry')
  }
  const x=key.position.x*16,y=key.position.z*16;
  key.removeFromParent();key=null;thief.o.removeFromParent();thief=null;
  state().drop=[x,y];dropKey(state().drop);sound(3);journeyGoal()
 }
 function chest(x,z,flag,id,n){
  const s=state(),opened=!!s.chests?.[flag];
  const o=shrineProp('chest',x,z);o.setOpen(+opened);solid.push(o);
  if(!opened)point(o,'Open chest',function*(){
   face(hero,o);sound(3);
   yield {duration:.43,step(t){o.setOpen(t)}};
   delete o.userData.talk;(s.chests??={})[flag]=true;
   if(id===92)yield* townFusion.chestPiece(n);
   else yield* reward(id,n);
   journeyGoal()
  })
 }
 // Reproduce sub_0804C128's two counters. A wrong turn clears
 // the current sequence. The next scroll restores the first sign.
 function advance(m,d){
  const normal=R.paths[0xd9338],hidden=R.paths[0xd9340];
  m.clear=m.chest=false;
  if(!m.step){if(!m.extra)m.step=1}
  else m.step=normal[m.step]===d?m.step+1:0;
  if(!m.step)m.extra=hidden[m.extra]===d?m.extra+1:0;
  if(m.step===6||m.extra===6){
   m.clear=true;m.chest=m.extra===6;m.step=m.extra=0
  }
 }
 function mazeRoom(){
  const m=state().maze;
  if(m.step){
   const data=R.paths[0xd9348],j=m.step*4;
   const e=R.tileEntities[maze].find(t=>t.type===5&&t.paramC===u16(data,j+2));
   const [x,z]=center(e.paramC);
   sign=model('ObjSignboard',x,z,.93,1.29,.43);sign.userData.rom=e.addr;
   landTypes[sky.index(x,z)]=u16(data,j);
   solid.push(sign);
   point(sign,'Read',function*(){face(hero,sign);yield* sky.say('Sign',e.paramD)});
   registerSign(sign,sign)
  }
  if(m.chest&&!state().chests?.[R.extraTiles[maze][0].paramA]){
   const e=R.extraTiles[maze][0];chest(...center(e.paramC),e.paramA,e.paramB&255,e.paramB>>>8)
  }
 }
 function contact(x,y){
  if(room!==maze)return;
  const d=y<=6?0:x>=W*16-6?1:x<=6?3:-1;
  if(d<0)return;
  if(d===0&&state().maze.clear)return {to:main,tx:120,ty:632,layer:1,direction:0};
  return {to:maze,tx:d===1?10:d===3?W*16-10:x,ty:d===0?H*16-10:y,layer:1,direction:d*2,scroll:d}
 }
 function exit(e){
  if(room!==main)return;
  if(e.to===crypt&&!isOpen(crown)||e.to===west&&!isOpen(heart)||e.to===east&&!isOpen(guest)||
     e.to===fairy&&!state().wall)return false
 }
 function* pass(e){
  const s=state();
  if(e.to===maze){
   if(room===maze)advance(s.maze,e.scroll);
   else s.maze=e.direction===4?{step:7,extra:0,clear:true}:{step:1,extra:0}
  }
  if(room===maze&&e.to===main){
   if(e.direction===0){sound(3);sky.milestone(133)}
   delete s.maze
  }
  if(e.to===crypt)sky.milestone(137);
  yield* sky.go(e.to,e.tx,e.ty,e.layer,e.direction);
  if(e.to===main&&s.key===1&&!s.lost)yield* steal()
 }
 // The 3x3 seal is one pushed object. The three cells on its
 // leading edge must all be clear. Leave the uncovered cells passable.
 function* push(){
  const b=block,p=hero.position,u=b.x-p.x,v=b.z-p.z;
  const dx=abs(u)>abs(v)?Math.sign(u):0,dz=dx?0:Math.sign(v);
  const links=[{dx:0,dz:0},...sanctuary.clones.filter(c=>!c.contact)];
  const aligned=[-1,0,1].every(k=>links.some(c=>
    abs(c.dx-u+2*dx-k*dz)<=.54&&abs(c.dz-v+2*dz-k*dx)<=.54));
  if(!aligned){sound('block');note('Line up three Links along one side.');return}
  for(let n=-1;n<=1;n++){
   const x=b.x+dx*2+n*dz,z=b.z+dz*2+n*dx;
   if(!sky.open(x,z)||![11,32,33,786,789].includes(sky.type(x,z))){sound('block');return}
  }
  const from=p.clone();
  hero.rotation.y=Math.atan2(dx,dz);cue(hero,'push',null,32/60);sound('lift');
  yield {duration:32/60,step(t){
   b.o.position.x=b.x+dx*t;b.o.position.z=b.z+dz*t;
   p.x=from.x+dx*t;p.z=from.z+dz*t
  }};
  b.x+=dx;b.z+=dz;state().block={room,x:b.x,z:b.z};journeyGoal()
 }
 function* heal(){
  cue(fountain,'heel_st','heel_lp');sound(3);yield wait(36);
  hp=maxHearts();hud();flash=.23;
  cueOnce(fountain,'heel_ed');yield wait(30)
 }
 function* spring(){
  const s=state(),name='Great Dragonfly Fairy',say=id=>textPages(name,5,id);
  s.visitedSpring=true;frameSpring(fountain);
  yield* follow(hero,[[120,sky.Y()],[120,144]]);hero.rotation.y=pi;
  fountain.visible=true;cue(fountain,'heel_st','wait');yield wait(48);
  if(s.quiver){
   yield* say(144);yield* heal();yield* say(127)
  }else{
   yield* say(131);
   const choices=n=>source.groups[5][n].split(/\{Choice:[^}]+\}/).slice(1).map(label=>label.trim());
   if((yield* roadOptions(choices(131)))!==0)yield* say(125);
   else{
    yield wait(15);yield* say(132);
    // The selected USA message contains both its acknowledgement and
    // the link to the next question. Follow it once, including failures.
    for(let n=132;n<=136;n++){
     const option=yield* roadOptions(choices(n));
     const reply=parseInt([...source.groups[5][n].matchAll(/\{Choice:05:([\dA-F]{2})\}/g)][option][1],16);
     yield* say(reply);
     if(reply===138){
      sound('crack');flash=.35;dungeon.wind.arrows=0;hud();yield wait(180);break
     }
     if(reply===139){
      s.quiver=true;dungeon.wind.quiver=Math.min(3,(dungeon.wind.quiver||0)+1);
      windCombat.addArrows(99);yield* item(102,'ItemArrow');yield wait(30);yield* say(127);break
     }
    }
   }
  }
  cueOnce(fountain,'depop');yield wait(38);fountain.visible=false;aim=null;yield wait(30);journeyGoal()
 }
 function populate(){
  const s=state();
  if(room===main)populateMain();
  if(room===maze)mazeRoom();
  if(room===hut){
   // The theft on leaving the hut moves Dampé outside. Taking the
   // key alone leaves him here for his follow-up line, even on reload.
   if(!s.lost||s.key===2)inhabit(record('DampeInside2'),'Dampé','NpcDanpei',1.42,58,keeper);
   const table=actors().find(e=>e.kind==='object'&&e.subtype===77);
   const occupied=group(active,table.x/16,0,table.y/16);solid.push(occupied)
  }
  if(room===cave)for(const e of actors().filter(e=>e.kind==='object'&&e.subtype===65)){
   const ladder=model('TownLadder',e.x/16,e.y/16,.86,1.42,.95,.04);
   ladder.userData.rom=e.addr
  }
  if(block){
   block.o=shrineProp('block',block.x,block.z,{w:2.96,h:1.55,d:2.96,tileType:876});
   registerPush(point(block.o,'Push together',push,2.54),{width:3});
   for(let i=0;i<landTypes.length;i++){
    if(landTypes[i]===789)panel(i);
    if(landTypes[i]===869)shrineProp('block',i%W+.5,(i/W|0)+.5,{tileType:869})
   }
  }
  if(room===west||room===hall){
   const e=actors().find(e=>e.kind==='object'&&e.type===99);
   if(!s.pieces?.[room]){
    piece=asset('ItemHeartPiece',active,e.x/16,e.y/16,.83,.2);piece.userData.rom=e.addr
   }
  }
  if(room===east){
   const e=R.tileEntities[room].find(e=>e.type===2);
   chest(...center(e.paramC),e.paramA,e.paramB&255,e.paramB>>>8);
   // The script checks the visit flag before entering its interaction
   // loop, so a repeat talk on the same visit still uses message 19.
   const gina=inhabit(record('Gina'),'Gina','NpcGhost',1.3,70,ghost);
   gina.userData.greeting=s.gina?0x3f1a:0x3f19
  }
  if(room===fairy){
   const e=record('GreatFairyArrows');
   fountain=springFairy(e);
   if(sky.Y()>=200)s.visitedSpring=false
  }
 }
 function* takeHeart(){
  piece.removeFromParent();piece=null;yield* reward(99);(state().pieces??={})[room]=true;journeyGoal()
 }
 function buttons(){
  if(isOpen(crown))return;
  const x=sky.X(),y=sky.Y();
  const hit=(e,u,v)=>abs(u-e.x)<8&&abs(v-e.y)<8;
  for(const a of switches){
   a.down=hit(a.e,x,y)||sanctuary.clones.some(c=>!c.contact&&hit(a.e,x+c.dx*16,y+c.dz*16));
   a.o.setOpen(+a.down)
  }
  if(switches.length===3&&switches.every(a=>a.down))begin(moveGrave(graves.find(a=>a.flag===crown)))
 }
 function animate(dt){
  timer+=dt;
  if(room===main){
   light+=Math.max(-240*dt,Math.min(240*dt,targetDarkness()-light));
   if(loose){loose.position.y=.23+.09*sin(timer*4.2);loose.rotation.y+=dt*1.6}
   // liftRock removes the registered cell as soon as the lift starts.
   for(const i of rockCells)if(landTypes[i]===91&&!roomRocks.has(i)&&!groundCodes[i])panel(i)
  }
  if(piece){piece.position.y=.21+.075*sin(timer*4);piece.rotation.y+=dt*1.55}
  for(const p of panels)p.lamp.visible=sanctuary.state().lit?.includes(p.i)||Math.sin(timer*3)>.02
 }
 function update(dt){
  if(room===main){
   const s=state();
   if(s.key===1&&!s.lost){begin(steal());return true}
   if(!s.hint&&inRect(hint.x,hint.y,hint.rx,hint.ry)){
    begin((function*(){yield* sky.say(E,hint.msg);s.hint=true;journeyGoal()})());return true
   }
   crow(dt);if(sequence)return true;
   buttons();if(sequence)return true;
   const visitor=graves.find(a=>a.flag===guest);
   if(visitor&&!visitor.opened&&isOpen(guest)){begin(moveGrave(visitor));return true}
  }
  if(piece&&distance(piece.position)<.86){begin(takeHeart());return true}
  if(room===fairy&&!state().visitedSpring&&inRect(120,184,96,16)){begin(spring());return true}
  return false
 }
 function objective(){
  const s=state();
  if(room===maze){
   if(s.maze.step===7&&sky.state().gustaf)return 'Leave the forest to the south';
   return s.maze.clear?'Leave the forest to the north':'Follow the signs through the woods'
  }
  if(room===cave){
   if(!dungeon.sanctuary?.triple)return s.pieces?.[hall]?'Return to North Hyrule Field':'Take the eastern stairs to the lower passage';
   return block?.x<=7.5?'Climb the west ladder':'Use three Links to push the stone west'
  }
  if(room===hall||room===west)return s.pieces?.[room]?'Return to the passage':'Collect the Piece of Heart';
  if(room===east)return 'Visit Gina';
  if(room===fairy)return 'Approach the spring';
  if(room===hut)return !s.lost&&!s.key?'Speak to Dampé':'Return to the graveyard';
  if(sky.state().gustaf)return 'Return to North Hyrule Field and head east';
  if(s.crypt)return 'Enter the Royal Crypt';
  if(s.key===2)return 'Lift the stones and cover all three switches';
  if(s.found)return 'Return the key to Dampé';
  if(s.lost)return loose?'Pick up the graveyard key':'Dash into the tree holding the crow';
  return sky.Y()>680||sky.X()>=288&&sky.Y()>=560?'Find the forest path to the northwest':'Visit Dampé in his house'
 }
 // The west ladder exits on the upper side of both south-facing ledges
 // in North Hyrule Field. The lever between them controls the old bridge.
 // ranchCane already marks and handles the lower ledge over the
 // Pacci pit at (88,536). Its dry landing is one tile beyond the pit.
 const drops=[[25,4,7]];
 let pushing=0;
 function fieldPopulate(){
  pushing=0;
  if(!dungeon.temple?.water)return;
  for(const [lip,left,right] of drops){
   const x=(left+right)/2,z=lip-.5,h=groundHeight(x,z)+.03;
   for(const v of [-.185,.185])for(const s of [-1,1]){
    shrineModel('ShrineBoard',active,x+s*.17,z+v,.54,.028,.14,h,s*pi/4,0x68401c);
    shrineModel('ShrineBoard',active,x+s*.17,z+v,.48,.026,.083,h+.026,s*pi/4,0xffedb0,0xbe8747)
   }
  }
 }
 function* fieldDrop(x,z){
  const p=hero.position,start=p.clone(),end=new V(x,groundHeight(x,z)+.04,z);
  hero.rotation.y=0;wildRoute.speed(0,false);cue(hero,'h_jump','land',.45);sound(6);
  yield {duration:.45,step(t){p.lerpVectors(start,end,t);p.y+=3.96*t*(1-t)}};
  p.copy(end);cue(hero,'land');roadStart=[x*16,z*16];journeyGoal()
 }
 function fieldUpdate(dt){
  if(room==='castleNorth'&&dungeon.temple?.water&&!sequence&&!rolling&&!gust.active&&!heldStone&&
     !rockBusy()&&!slash&&!hurt&&!roadItems.spinning&&!roadItems.holding&&!flippers.swimming){
   const {x,z}=hero.position,approach=dest?.25:wildRoute.dashing?.2:Math.max(.14,dt*5.2+.001);
   for(const [lip,left,right] of drops){
    if(z<lip-approach||z>=lip||x<left+.25||x>right-.25)continue;
    if(dest?dest.z<lip-.1||abs(dest.x-x)>.72:!(keys.s||keys.arrowdown))continue;
    if(![x-.24,x+.24].every(u=>{
     const i=lip*W+Math.floor(u);
     return landTypes[i]===428&&groundCodes[i]===15
    })||!valid(x,z)||!valid(x,lip+2.5))continue;
    pushing+=dt*60;
    if(!dest&&!wildRoute.dashing&&pushing<6)return false;
    pushing=0;begin(fieldDrop(x,lip+2.5));return true
   }
  }
  pushing=0;return false
 }
 return {here,reset,prepare,populate,layer,ground,open,contact,exit,pass,splitRoom,animate,update,strike,objective,darkness,fieldPopulate,fieldUpdate,keyScene,reveal}
})();
