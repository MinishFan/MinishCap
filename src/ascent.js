'use strict';
// The LA rig floats up and back on its own. Stage it over the water
// without moving the USA event or the point Link faces at (120,72).
function springFairy(e){
 const fairy=room==='greatFairy'?actor('Great Fairy','NpcGreatFairy',e.x,e.y,2.65):
  asset('NpcGreatFairy',active,e.x/16,e.y/16,2.65);
 const parts=[...fairy.children];
 const pose=group(fairy,0,-.2/fairy.scale.y,2.4/fairy.scale.z);
 pose.rotation.x=-.22;pose.add(...parts);
 fairy.userData.rom=e.addr;fairy.visible=false;
 return fairy
}
function frameSpring(fairy){
 const position=fairy.position.clone();
 // At Crenel, Link can back away while the fuse burns. The camera has
 // ten ticks to reach the pool instead of the walk up to the other springs.
 const bomb=room==='greatFairy';
 if(bomb)position.z=Math.min(9.4,Math.max(position.z,hero.position.z-2.3));
 // Keep the wings clear of the north edge and allow for phone rotation.
 const halfHeight=Math.max(5.8,position.z*viewAxis.y-.6);
 aim={position,hideLocation:true,cameraSpeed:bomb?3:1,get zoom(){
  const halfWidth=Math.max(4.5,abs(hero.position.x-position.x)+1.5);
  return Math.min(camera.top/halfHeight,camera.right/halfWidth)
 }}
}
// A single room-local overlay. Saved flags are kept in dungeon.road and
// static room grids are decoded afresh on every visit.
const ascent=(()=>{
 const data=ascentROM,R=()=>dungeon.road,here=(id=room)=>id in data.rooms,
 mountain=(id=room)=>id==='crenel'||here(id),
 outside=(id=room)=>cartridge.rooms[id]?.area==='MtCrenel',
 miniature=id=>/^pm[0-3]$/.test(id)||id==='mine'||id==='rockCrack'||id==='beanCave',
 px=()=>hero.position.x*16,py=()=>hero.position.z*16,
 at=(x,y)=>Math.floor(y/16)*W+Math.floor(x/16),
 list=()=>crenelROM.entities[room],
 object=id=>list().filter(e=>e.kind==='object'&&e.subtype===id);
 let dust,crew,runner,sword,bean,climbing,carriedBean,blocks,switchStone,mushrooms,giant,bridge;
 // The bottle purchase can leave Link short of the Grip Ring's 40
 // Rupees. The one-time purple Rupee chest is in the west ridge cave.
 const purse=()=>crenelROM.tileEntities.cc8.find(e=>e.type===2&&e.paramB===87);
 const needsRupees=()=>R().greenGrown&&!R().grip&&dungeon.rupees<40&&!R().caveChests?.[purse().addr];
 function goal(mark,n){
  const r=R(),x=px(),y=py(),exit=(label,to)=>{const e=roadExit(to);mark(label,e.x,e.y)};
  const mineral=bootsQuest.waterSlot('mineral');
  const climb='Climb the cliff with the Grip Ring',shrink='Shrink on the stone portal • R',grow='Grow on the stone portal • R';
  const short=needsRupees();
  switch(room){
   case 'crenel':
    if(short)mark('Climb the west vine to find Rupees',56,4);
    else if(r.greenGrown)mark('Climb the green vine',280,4);
    else if(r.planted&&mineral)tiny?mark(grow,280,200):mark('Equip mineral water for the green bean • H',280,40);
    else if(r.bean)mark('Plant the bean in the hole • E',280,40);
    else if(!mineral){
     if(tiny)mark('Enter the Minish path to the hot spring',882,236);
     else if(x>712&&y<336&&x<832){
      if(roadBoulders.has(14*W+51))mark('Bomb the cracked stone east of the portal',824,232);
      else mark(shrink,760,216)
     }
     else mark('Bomb the cracked wall and climb through',728,392)
    }else if(tiny&&x>600)mark(grow,760,216);
    else if(x>704&&y<336&&x<832)mark('Descend the timber stairs',728,340);
    else if(x<456&&x>=348&&y>=179&&y<352)mark('Ride the whirlwind to the western ledge',376,376);
    else if(x<274&&y>=263)mark('Climb the ladder and clear the dust • F',168,242);
    else if(y>=263||x>600)mark('Bomb the west wall by the whirlwind',312,312);
    else if(!r.portal)mark('Clear the dust with the Gust Jar • F',280,200);
    else if(!tiny)mark(shrink,280,200);else mark('Find the green bean',210,92);
    break;
   case 'pm1':mineral?mark('Return to the stone portal',128,796):mark('Fill the bottle at the hot spring • E',120,108);break;
   case 'pm0':if(r.planted||r.greenGrown)mark('Return to the mountain',128,796);
    else if(r.bean)mark('Carry the bean south • E to throw',128,796);
    else mark('Pick up the bean • E',...(r.beanPlace||[104,104]));break;
   case 'cc12':mineral?mark('Return to the base',120,156):mark('Climb the north ladder',120,5);break;
   case 'cc11':y>203?mark('Face the mushroom and hold F',72,248):mark('Climb the ladder',184,56);break;
   case 'cc10':mark('Pass the masked enemies and leave to the south',504,156);break;
   case 'ridge':
    if(x<180&&y>178)short?mark('Bomb the cave wall for Rupees',56,264):mark('Descend to the green vine',56,364);
    else if(short&&y<122&&x>=250&&x<=575)mark('Drop from the west ledge for Rupees',316,86);
    else if(short&&y>=122)mark('Return to the west vine for Rupees',280,364);
    else if(x>570&&y<160&&x<810)mark('Ride the whirlwinds west',680,120);
    else if(y<122&&x>=250&&x<=575)r.grip?mark('Descend the ledge to the west',316,86):mark('Climb the north ladder',504,4);
    else if(r.grip)mark(climb,56,4);
    else mark('Cross the east bridge and bomb the cracked wall',840,88);
    break;
   case 'cc8':
    if(short)mark('Blast the cracked stones and open the east chest',16*(purse().paramC%64)+8,16*(purse().paramC>>6)+8);
    else mark('Return through the passage',120,316);
    break;
   case 'cc7':mark('Climb the ladder in the northwest',56,40);break;
   case 'cc6':mark('Blast the cracked blocks, then push north',120,84);break;
   case 'cc4':case 'cc13':case 'cc15':
    if(room==='cc4'&&(r.grip||short)||room==='cc15'&&r.scrubs?.[room])mark('Return to the mountain',120,156);
    else mark(!r.scrubs?.[room]?'Face the Business Scrub and hold G':room==='cc4'?'Buy the Grip Ring for 40 Rupees':'Talk to the Business Scrub',120,40);
    break;
   case 'cliffs':mark(climb,232,4);break;
   case 'summit':
    if(crenelBoulders.goal(mark))break;
    if(x<464)mark('Use the Gust Jar on the mushroom • F',408,72);
    else if(x<736)tiny?mark('Slip under the fallen stones',720,152):mark(shrink,648,40);
    else if(tiny)mark(grow,904,40);else mark('Descend the mountain stairs',808,52);
    break;
   case 'pm2':mark('Dodge the rain and head east',796,80);break;
   case 'cc0':if(x<470)mark('Push through the stones to the west exit • E',88,476);
    else if(y>340)mark('Use the Gust Jar on the mushroom',584,376);
    else mark('Take the ladder to the lower cavern',568,184);break;
   case 'cc2':if(!r.bridge)mark('Throw a bomb across the gap at the switch',184,280);
    else mark('Cross the bridge and leave to the south',72,492);break;
   case 'cc1':if(crenelBoulders.goal(mark))break;
    if(!r.boulder)mark('Push the pillar north • E',72,72);
    else mark('Descend the ladder',56,40);break;
   case 'cc3':mark('Push past the blocks and go south',184,188);break;
   case 'flameGate':
    if(short&&y>394)mark('Return to the ridge for Rupees',120,604);
    else if(y>450||y>394&&x>190)r.grip?mark('Return west to the climbing wall',120,604):exit('Bomb the cracked wall to find the merchant','cc4');
    else if(r.mineOpen&&x<225)tiny?mark(grow,56,264):exit('Enter the Cave of Flames','flames');
    else if(y<128&&x>200)mark('Follow the upper ledge into the east cave',520,24);
    else if(x>420)exit('Enter the boulder cave','cc1');
    else if(!tiny)mark(shrink,312,296);
    else mark('Enter the Minish passage to the mines',238,264);
    break;
   case 'pm3':mark('Find the passage to Melari’s Mines',120,188);break;
   case 'mine':
    if(r.mineOpen)mark('Leave through the west passage',112,300);
    else if(r.melari)mark('Speak to the miner at the west exit',128,304);
    else mark('Find Melari in the workshop',400,320);break;
   case 'flames':goalComplete();break;
   case 'rockCrack':mark('Climb back up the ladder',152,36);break;
   case 'greatFairy':mark(r.bigBag?'Return to the cliff':'Throw a bomb into the spring',120,r.bigBag?284:72);break;
   default:{
    const e=roadExit('mine')||crenelROM.exits[room][0];
    mark('Return through the passage',e.x|| (e.shape==='BORDER_WEST'?4:W*8),e.y||(e.shape==='BORDER_NORTH'?4:e.shape==='BORDER_WEST'?H*8:H*16-4))
   }
  }
  return Math.max(n,r.enteredFlames?60:r.melari?59:room==='mine'?58:room==='summit'?57:r.grip?56:r.greenGrown?55:mineral?54:53)
 }
 function goalComplete(){setRoadEnd('Cave of Flames reached')}
 function portal(){
  if(!outside()||!mountain())return;
  const near=list().filter(e=>e.kind==='manager'&&e.subtype===3);
  if(room==='crenel'&&R().portal)near.push({x:280,y:200});
  return near.find(e=>hypot(px()-e.x,py()-e.y)<31)
 }
 function tiles(id){
  if(!mountain(id))return;
  ascentTravel.tiles(id);
  if((id==='pm0'||id==='pm1')&&typeof ascentTwigs!=='undefined')ascentTwigs.tiles(id);
  const r=R();
  if(id==='crenel'){
   if(r.greenGrown)roadTiles(data.bean.grown);else if(r.planted)roadTiles([data.bean.planted]);
   return
  }
  if(id==='flames'){
   groundCodes=Uint8Array.from(atob(terrain.top.collision),c=>c.charCodeAt(0));
   landTypes=new Uint16Array(raw64(terrain.top.types))
  }
  // An object ladder opens the two wall cells above the foot of the stairs.
  for(const e of data.entities[id])if(e.kind==='object'&&e.subtype===65){
   for(let z=0;z<=e.y>>4;z++){const i=z*W+(e.x>>4);groundCodes[i]=39;landTypes[i]=157}
  }
  
  if(id==='cc2'&&r.bridge)setBridge();
  if(r.pushes?.room===id){
   for(const [from,to] of r.pushes.cells){
    landTypes[to]=869;groundCodes[to]=15;
    landTypes[from]=11;groundCodes[from]=0
   }
  }
  if(typeof ascentLoot!=='undefined')ascentLoot.tiles(id)
 }
 function blocked(x,z){
  if(!mountain())return false;
  const i=Math.floor(z)*W+Math.floor(x),t=landTypes[i],c=groundCodes[i];
  if((room==='summit'||room==='cc1')&&crenelBoulders.blocked(i))return true;
  if(c===43&&!R().grip||c===33||t===1060||t===1061)return true;
  if(room==='crenel'&&t===113&&!R().greenGrown)return true;
  if(room==='mine'&&!R().mineOpen&&t===961&&x<9)return true;
  const o=blocks?.get(i);return !!o&&o.visible&&(o.kind!=='pot'||o.solid)
 }
 function passable(i){
  if(!mountain())return false;
  const t=landTypes[i],c=groundCodes[i];
  return room==='cc8'&&c===34||t===962
 }
 function permit(e){
  if(!mountain())return true;
  if(outside()&&tiny!==(e.shape==='SPECIAL'||e.to==='beanCave'))return false;
  // The left pm3 record is isolated behind solid rock and the east
  // trigger. Its destination is inside the two solid west columns of
  // the passage. Don't send an old checkpoint into those columns.
  if(room==='flameGate'&&e.to==='pm3'&&e.direction===2)return false;
  if(e.to==='flames'&&!R().mineOpen||room==='mine'&&e.to==='flameGate'&&!R().mineOpen)return false;
  if(e.to==='rockCrack'&&!R().crack)return false;
  return true
 }
 function contact(e,x,y){
  if(room==='rockCrack'&&e.to==='crenel'){
   const ladder=object(77).find(e=>e.type===11);
   return abs(x-ladder.x)<7&&y<=ladder.y
  }
  if(!mountain()||!e.rx)return false;
  if(room==='crenel'&&e.to==='cc12'&&e.y===340)return abs(x-e.x)<6&&abs(y-e.y)<=10;
  if(room==='summit'&&e.to==='cc0')return abs(x-e.x)<e.rx&&abs(y-e.y)<=10;
  return [145,146].includes(landTypes[at(e.x,e.y)])&&abs(x-e.x)<e.rx&&abs(y-e.y)<=12
 }
 function scaled(from,to){return outside(to)&&miniature(from)}
 function reset(){
  crenelBoulders.reset();
  dust=[];crew=[];carriedBean?.removeFromParent();
  runner=sword=bean=climbing=carriedBean=switchStone=giant=null;
  blocks=new Map();mushrooms=[];bridge=[]
 }

 function* talkId(name,id,amount){yield* textPages(name,id>>8,id&255,amount)}
 function* deal(p,e){
  const r=R(),s=data.merchants[e.type],name='Business Scrub';
  face(p,hero);
  if(e.type===6){
   yield* talkId(name,r.hintHeard?s.repeat:s.intro);r.hintHeard=true
  }else if(e.type===3&&r.grip)yield* talkId(name,s.repeat);
  else{
   yield* talkId(name,s.intro,s.price);
   if(!(yield* roadChoice('Sure','No, thanks')))yield* textPages(name,41,5);
   else if(dungeon.rupees<s.price)yield* textPages(name,41,3);
   else if(s.item===108&&r.bombs>=(bombCapacity(r)))yield* textPages(name,41,4);
   else{
    dungeon.rupees-=s.price;
    if(s.item===68)r.grip=true;else r.bombs=Math.min(bombCapacity(r),r.bombs+10);
    hud();yield* item(s.item,s.item===68?'GripRing':'ItemBomb');cue(p,'bow');yield* textPages(name,41,2)
   }
  }
  journeyGoal()
 }
 function* fountain(){
  const r=R(),name='Great Fairy';
  frameSpring(giant);yield wait(10);
  face(hero,giant);giant.visible=true;cue(giant,'heel_st','wait');sound(2);yield wait(50);
  if(!r.bigBag){
   yield* textPages(name,5,128);
   const answer=yield* roadOptions(['Golden Bomb','Silver Bomb','Neither']);
   yield* textPages(name,5,answer===2?130:129);
   // GreatFairyBombs shares script_0800B698 with both other springs.
   if(answer===2){
    r.bigBag=true;r.bombs=bombCapacity(r);yield* item(99,'BombBag');
    yield wait(30);yield* textPages(name,5,127)
   }else{r.bombs=0;sound('crack');flash=.35;hud();yield wait(180)}
  }else{
   yield* textPages(name,5,144);cue(giant,'heel_st','heel_lp');flash=.35;hp=maxHearts();yield wait(60);
   yield* textPages(name,5,127)
  }
  cue(giant,'depop');yield wait(48);giant.visible=false;aim=null;journeyGoal()
 }
 function forge(on){
  for(const p of crew){p.rotation.y=p===crew[0]?pi/2:-pi/2;mineForge(p,on)}
 }
 function* melari(p){
  const r=R();
  const walk=name=>follow(hero,moves(name),ops(name,'SetEntitySpeed')[0][0]/256);
  if(r.whiteSword){
   face(p,hero);yield* textPages('Melari',18,lines('Melari')[0])
  }else if(dungeon.fire){
   yield* walk('PlayerAtMelari');hero.rotation.y=pi/2;
   face(p,hero);yield* textPages('Melari',18,lines('Melari')[1]);
   yield* walk('PlayerPlaceBrokenSword');hero.rotation.y=0;p.rotation.y=pi/2;
   yield wait(15);sword.visible=false;r.whiteSword=true;
   yield* item(lines('PlayerGetWhiteSword')[0],'ItemSwordLv2');
   yield* textPages('Melari',18,lines('Melari')[2])
  }else if(!r.melari){
   yield* walk('PlayerAtMelari');hero.rotation.y=pi/2;
   forge(false);face(p,hero);yield* textPages('Melari',18,61);
   yield* walk('PlayerPlaceBrokenSword');hero.rotation.y=0;p.rotation.y=pi/2;
   cue(hero,'push');yield wait(16);sword.visible=true;r.melari=true;sound(3);release(hero);
   yield* textPages('Melari',18,62);yield wait(15);
   for(const helper of crew.slice(1))face(helper,p);
   yield wait(30);yield* textPages('Melari',18,63);
   forge(true);yield wait(60);yield* textPages(E,18,64)
  }else yield* textPages('Melari',18,62);
  yield wait(15);journeyGoal()
 }
 function* miner(p,e){
  const r=R(),i=e.type2,dir=(4-e.type)*pi/4;
  face(p,hero);yield* talkId('Mountain Minish',data.talk[i][r.whiteSword?3:dungeon.fire?2:r.melari?1:0]);yield wait(15);
  p.rotation.y=dir;
  if(i===4&&r.melari&&!r.mineOpen){
   const [x,y,size]=regions('MountainMinish4')[0];
   if(abs(px()-x)<(size&255)&&abs(py()-y)<(size>>8)){
    const name='PlayerAtMountainMinishExit',speed=ops(name,'SetEntitySpeed')[0][0]/256;
    yield motion(hero,[px(),py()+speed*ops(name,'WalkSouth')[0][0]],speed)
   }
   yield motion(p,moves('MountainMinish4')[0],1);p.rotation.y=-pi/2;
   sound('rockSlide');yield wait(30);r.mineOpen=true;
   // MountainMinish4 changes type after walking aside. Keep the same
   // actor and collision, with the moved record's idle and repeat talk.
   p.userData.rom=data.moved.addr;p.rotation.y=(4-data.moved.type)*pi/4;
   npc(p,()=>miner(p,data.moved));journeyGoal()
  }
 }
 function populateMine(){
  const r=R();
  for(let e of list().filter(e=>e.kind==='npc')){
   const master=e.script==='Melari';
   if(r.forgeClosed&&(master||e.type2===5||e.type2===6))continue;
   if(!master&&e.type2===4&&r.mineOpen)e=data.moved;
   const p=mineActor(master?'Melari':'Miner',e,master?melari:p=>miner(p,e));
   p.rotation.y=(4-e.type)*pi/4;
   if(master)crew.unshift(p);
   else if(e.type2===5||e.type2===6)crew.push(p);
   else if(e.type2===3)runner={p,time:0,index:0}
  }
  const pos=list().find(e=>e.script==='CutsceneMiscObjectBrokenSword');
  sword=roadModel(dungeon.fire?'ItemSwordLv2':'PicoriHilt',pos.x/16,pos.y/16,.53,1.51,.19,groundHeight(pos.x/16,pos.y/16)+.61);
  sword.rotation.x=pi/2;sword.visible=!!r.melari&&!r.whiteSword;forge(!!r.melari&&!dungeon.fire)
 }
 function updateMine(dt){
  const {p}=runner;
  // AnimationState changes and MoveTo commands in MountainMinish5.
  const path=[[2],[4],[6],[168],[6],[4],[2],[552]];
  const [v]=path[runner.index];
  runner.time+=dt*60;
  if(v<8){
   p.rotation.y=(4-v)*pi/4;if(runner.time<20)return
  }else{
   const dx=v/16-p.position.x;
   if(abs(dx)>dt*60/16){
    p.position.x+=Math.sign(dx)*dt*60/16;p.position.y=groundHeight(p.position.x,p.position.z)+.04;return
   }
   p.position.x=v/16
  }
  runner.time=0;runner.index=(runner.index+1)%path.length
 }
 function carryBean(){
  if(!carriedBean){
   carriedBean=makeBean({x:0,y:0});hero.add(carriedBean);
   carriedBean.position.set(0,1.76,.18);carriedBean.scale.setScalar(tiny?1.64:1)
  }
 }
 function* throwBean(){
  const r=R(),a=hero.rotation.y,p=hero.position.clone();
  // A carried seed can clear an arch. Land on the closest clear ground
  // before the end of the throw so the seed is always recoverable.
  let end=p.clone();
  for(let i=1;i<=16;i++){
   const x=p.x+i*.25*sin(a),z=p.z+i*.25*cos(a);
   if(x<2.8||z<2.8||x>W-2.8||z>H-2.8)break;
   if(valid(x,z))end.set(x,groundHeight(x,z)+.04,z)
  }
  cue(hero,'throw');yield wait(4);sound('throwStone');
  const start=p.clone();start.y+=1.76;
  carriedBean.removeFromParent();carriedBean=null;bean.visible=true;
  yield {duration:.53,step(t){
   bean.position.lerpVectors(start,end,t);bean.position.y+=1.15*sin(t*pi);
   bean.rotation.x=t*2*pi
  }};
  release(hero);r.bean=false;r.beanPlace=[end.x*16,end.z*16];journeyGoal()
 }
 function* pickBean(){
  const r=R();cue(hero,'carry','idle_carry');sound('lift');yield wait(22);
  bean.visible=false;r.bean=true;delete r.beanPlace;carryBean();release(hero);journeyGoal()
 }
 function* plant(slot){
  const r=R(),b=data.bean;
  if(r.greenGrown)return;
  if(r.bean){
   cue(hero,'push');yield wait(22);release(hero);sound(6);
   carriedBean?.removeFromParent();carriedBean=null;
   r.bean=false;r.planted=true;roadTiles([b.planted]);bean.visible=true;
   bean.target.userData.name='Water the green bean';bottleTarget(bean.target,'mineral');journeyGoal();return
  }
  if(!r.planted){note('The soil has a hole for a bean.');return}
  if(!slot||tiny){note(tiny?'Grow at the stone portal first.':'Bring Mt. Crenel Mineral Water.');return}
  bootsQuest.takeWater(slot);face(hero,bean);cue(hero,'item_get_st','item_get_lp');
  const bottle=asset('MineralWaterBottle',hero,0,.65,.66,1);bottle.userData.award=true;
  yield {duration:.68,step(t){bottle.rotation.z=2.3*t}};
  bottle.removeFromParent();release(hero);sound(6);roadTiles([b.wet]);
  yield {...wait(b.waterFrames),step:t=>bean.scale.setScalar(1+.12*sin(10*pi*t))};
  r.greenGrown=true;bean.visible=bean.target.visible=false;
  for(const [i,tile] of b.grown.entries()){
   roadTiles([tile]);const v=vineSegment(i,17.5,-21),ledge=bean.userData.shelf[i];
   if(ledge)burst('chip',ledge.position.x,ledge.position.y+.48,ledge.position.z,.68);
   yield {...wait(b.stepFrames),step(t){
    v.scale.setScalar(t);
    if(ledge)ledge.scale.y=1-t
   }};
   ledge?.removeFromParent()
  }
  sound(3);yield wait(b.secretFrames);journeyGoal()
 }
 function makeBean(e){
  const g=placeAt(group(active),e.x,e.y);
  shrineModel('ObjCaveRock',g,0,0,.74,.46,.54,0,.2,0xbcc53f,0x26390a);
  shrineModel('LotusLeaf',g,.15,.05,.51,.21,.34,.32,.4,0xa0ff58);
  return g
 }
 function revealDustPortal(){
  const stone=portalArt.stone(280/16,200/16);
  stone.position.y=groundBase(stone.position.x,stone.position.z)
 }
 function dustCloud(e){
  if(e.x===344?R().crack:R().portal)return;
  const g=placeAt(group(active),e.x,e.y);
  for(let n=0;n<3;n++){
   const a=n*2*pi/3;
   crenelScenery.stone('ObjCaveRock',.31*cos(a),.31*sin(a),.91,-.14,a,0xfff2d9,0x95836d,g)
  }
  dust.push({g,e})
 }
 // Air crosses the three pit rows in cc0. It stops at the walls, either
 // central rock, another pot, or a change of floor height.
 function acrossGap(q,o){
  const p=hero.position,x=q.x-p.x,z=q.z-p.z,r=hypot(x,z),a=hero.rotation.y;
  if(r>gust.range||x*sin(a)+z*cos(a)<.89*r||!onHeroLevel(groundHeight(q.x,q.z)))return false;
  for(let n=.25;n<r;n+=.25){
   const u=p.x+x*n/r,v=p.z+z*n/r,i=at(u*16,v*16);
   if(groundCodes[i]===33||blocks.get(i)===o)continue;
   if(!valid(u,v)||!onHeroLevel(groundHeight(u,v)))return false
  }
  return true
 }
 function vacuum(dt){
  if(gust.captive)return;
  if(!jarVacuum.active&&mushroomJar.pull(dt))return;
  if(room==='cc0')return jarVacuum.draw(dt,fixtures,acrossGap);
  const r=R();
  for(const d of dust){
   const q=d.g.position,x=q.x-hero.position.x,z=q.z-hero.position.z,dist=hypot(x,z);
   if(!d.g.visible||dist>gust.range||x*sin(hero.rotation.y)+z*cos(hero.rotation.y)<dist*.62)continue;
   // The solid portal stone sits under the middle of its own dust patch.
   if(!clearGustLine(q,d.e.x===344?-1:at(280,200)))continue;
   d.g.scale.multiplyScalar(Math.exp(-dt*10));
   if(d.g.scale.x<.11){
    d.g.visible=false;burst('leaf',...q.toArray());
    if(d.e.x===344){r.crack=true;entrances.crack()}
    else if(!r.portal&&!dust.some(b=>b.e.x!==344&&b.g.visible)){
     r.portal=true;revealDustPortal()
    }
    journeyGoal()
   }
  }
 }

 // sub_0801A9F0 tests the allowed side before starting a push. Two
 // adjacent stones can be in reach at once in the last bend of cc0.
 function blockSide(o){
  const p=o.position,dx=p.x-hero.position.x,dz=p.z-hero.position.z;
  const horizontal=abs(dx)>abs(dz);
  switch(o.record.type){
   case 864:return dx!==0||dz!==0;
   case 865:return !horizontal&&dz<0;
   case 866:return !horizontal&&dz>0;
   case 867:return horizontal&&dx<0;
   case 868:return horizontal&&dx>0;
   default:return false
  }
 }
 function* shove(o){
  if(room==='cc1'&&o.kind==='statue'&&!R().crenelStones?.[59])return;
  const q=o.position,dx=q.x-hero.position.x,dz=q.z-hero.position.z;
  const u=abs(dx)>abs(dz)?Math.sign(dx):0,v=u?0:Math.sign(dz);
  const x=q.x+u,z=q.z+v,i=Math.floor(q.z)*W+Math.floor(q.x),j=i+u+W*v;
  if((!valid(x,z)||[145,146,157,961].includes(landTypes[j]))||
   o.kind==='block'&&!blockSide(o)||!v&&!u){sound('block');return}
  const a=q.clone(),b=hero.position.clone();
  cue(hero,'push');face(hero,o);sound('lift');
  yield {duration:o.kind==='block'?32/60:.36,step(f){
   q.x=a.x+u*f;q.z=a.z+v*f;hero.position.lerpVectors(b,a,f);hero.position.y=b.y
  }};
  release(hero);blocks.delete(i);
  if(o.kind==='block'){
   // blockPushed.c settles a single tile as 0x365 (a fixed block).
   // Keep the original shadow and replace the marked top after landing.
   landTypes[i]=11;groundCodes[i]=0;landTypes[j]=o.record.type=869;groundCodes[j]=15;
   const stone=shrineBlock(869,true),old=o.children[0];
   stone.scale.copy(old.scale);old.removeFromParent();o.add(stone);
   delete o.userData.talk;delete o.userData.name;
   (R().pushes??={room,cells:[]}).cells.push([i,j])
  }
  blocks.set(j,o);
  if(o.kind==='statue')R().boulder=[16*x,16*z];
  if(o.kind==='pot')dungeon.objects[o.slot]=[16*x,16*z];
  journeyGoal()
 }
 function putBlock(o,name){
  const q=o.position;
  if(!o.visible)return;
  blocks.set(Math.floor(q.z)*W+Math.floor(q.x),o);
  useFixture(o,name,shove);
  if(o.kind!=='pot')registerPush(o);
  if(o.kind==='block')o.userData.approach=()=>blockSide(o);
  people.push(o)
 }
 function jarBreak(o){
  if(!mountain())return;
  for(const [i,v] of blocks)if(o===v)blocks.delete(i);
  if(o.record.type===93)R().bombs=Math.min(bombCapacity(R()),R().bombs+5);
  if(o.record.type===86)creditRupees(20);
  hud()
 }
 function strike(x,z,r,radial){
  if(!here())return;
  for(const o of fixtures)if(o.kind==='pot'&&o.solid&&o.visible){
   const q=o.position;
   if(radial?hypot(x-q.x,z-q.z)<=r:inSwordReach(q.x,q.z,1.67))breakJar(o,q.x,q.y,q.z,true)
  }
 }
 function setBridge(){
  for(let z=13;z<=15;z++){
   const i=z*W+11;groundCodes[i]=0;landTypes[i]=54
  }
 }
 function blast(x,z,r){
  if(!here())return;
  if(typeof ascentLoot!=='undefined')ascentLoot.blast?.(x,z,r);
  strike(x,z,r,true);
  if(room==='cc2'&&!R().bridge&&hypot(x-11.5,z-17.5)<=r){
   R().bridge=true;setBridge();sound(3);switchStone.rotation.y+=pi/2;
   for(const o of bridge)o.visible=true
  }
  if(room==='greatFairy'&&z<7.5&&abs(x-7.5)<3.7&&!sequence)begin(fountain())
 }
 function flight(x,z){
  const i=Math.floor(z)*W+Math.floor(x);
  return room==='cc2'&&(groundCodes[i]===33||landTypes[i]===54)||room==='greatFairy'&&z>=3&&z<9&&abs(x-7.5)<3.4
 }
 function* fling(o){
  if(room==='ridge')return yield* ascentTravel.glide([[792,116]]);
  const target=mushrooms.find(a=>a!==o);
  if(!target)return;
  const start=hero.position.clone(),q=o.position,end=target.position;
  face(hero,o);cue(hero,'push');sound('lift');
  yield {duration:.33,step(t){o.stretch((start.x-q.x)*t,(start.z-q.z)*t)}};
  const fly=motion(hero,[end.x*16,end.z*16],4.7,1.79);
  sound(6);cue(hero,'jump',null,fly.duration);
  yield {duration:fly.duration,step(t){
   fly.step(t);const s=Math.max(0,1-t*3);
   o.stretch((start.x-q.x)*s,(start.z-q.z)*s)
  }};
  o.stretch(0,0);cue(hero,'land');journeyGoal()
 }
 function populate(){
  if(room==='south'){
   for(const e of object(50))fixture('mushroom',e.x/16,e.y/16,e);
   return
  }
  if(!mountain())return;
  const r=R();
  if(typeof ascentLoot!=='undefined')ascentLoot.populate();
  if(outside())ascentTravel.populate();
  if(room==='mine')populateMine();
  if(r.forgeClosed)for(const e of sanctuaryROM.residents[room]||[]){
   const master=e.script==='MelariInRoom';
   const p=mineActor(master?'Melari':'Miner',e,function*(p){
    face(p,hero);yield* textPages(p.userData.name,...e.dialogue);yield wait(15);
    p.rotation.y=(4-e.direction)*pi/4
   });p.rotation.y=(4-e.direction)*pi/4
  }
  if(room==='pm2'&&typeof ascentRain!=='undefined')ascentRain.populate();
  if(room==='greatFairy'){
   const e=list().find(e=>e.script==='GreatFairyBombs');
   giant=springFairy(e)
  }
  if(room==='rockCrack'){
   const e=list().find(e=>e.kind==='npc');
   roadActor('Forest Minish','ForestMinish',e,1.34,()=>talkId('Forest Minish',data.crackMessage))
  }
  if(room==='cc14'){
   // sub_StateChange_CrenelCaves_Hermit sets bank 4 flag 0x70 on entry.
   (dungeon.town??={}).hermitVisited=true;
   roadActor('Crenel hermit','NpcGrandpaUlrira',list().find(e=>e.kind==='npc'),1.64,()=>talkId('Crenel hermit',data.hermit))
  }
  if(room==='pm1'){
   const e=object(110)[0];roadPoint('Fill bottle',e.x,e.y+32+12,()=>fillBottle('mineral'))
  }
  if((room==='pm0'||tiny)&&r.bean)carryBean();
  if(room==='pm0'&&!r.greenGrown&&!r.planted){
   bean=makeBean(object(107)[0]);bean.visible=!r.bean;
   if(r.beanPlace)placeAt(bean,...r.beanPlace);
   bean.userData.name='Lift the bean';people.push(npc(bean,pickBean))
  }
  if(room==='crenel'){
   const e=object(107)[0];
   if(r.greenGrown)for(let i=0;i<3;i++)vineSegment(i,17.5,-21);
   else{
    bean=makeBean(e);bean.visible=!!r.planted;bean.userData.shelf=greenBeanShelf();
    bean.target=roadPoint(r.planted?'Water the green bean':'Plant the green bean',e.x,e.y,plant)
    if(r.planted)bottleTarget(bean.target,'mineral')
   }
   if(r.portal)revealDustPortal();
   if(r.crack)entrances.crack();
   for(const d of list())if(d.subtype===20)dustCloud(d)
  }
  for(const e of list())if(e.kind==='enemy'&&e.subtype===22){
   const offer=p=>deal(p,e),friendly=r.scrubs?.[room];
   const p=roadActor('Business Scrub','BusinessScrub',e,1.37,friendly?offer:null);
   face(p,hero);merchant={actor:p,rock:makeRock(),offer,delay:.83}
  }
  for(const e of object(50)){
   const o=fixture('mushroom',e.x/16,e.y/16,e);
   mushrooms.push(o);useFixture(o,'Pull mushroom',fling);people.push(o)
  }
  for(const e of object(5)){
   const o=fixture('pot',e.x/16,e.y/16,e);placeJar(o);putBlock(o,'Lift jar')
  }
  for(const [i,t] of landTypes.entries())if(t>=864&&t<=869){
   const o=fixture('block',i%W+.5,Math.floor(i/W)+.5,{type:t},{tileType:t,oneWay:true});
   if(t!==869)putBlock(o,'Push block')
  }
  if(room==='cc1'){
   const e=object(39)[0],o=fixture('statue',e.x/16,e.y/16,e);
   o.kind='statue';o.record=e;if(r.boulder)placeAt(o,...r.boulder,0);putBlock(o,'Push pillar');
   o.userData.approach=()=>!!r.crenelStones?.[59]&&!tiny&&abs(o.position.x-hero.position.x)<.5
  }
  if(room==='summit'||room==='cc1')crenelBoulders.populate();
  if(room==='cc2'){
   const e=object(157)[0];
   switchStone=roadModel('ObjFootSwitch',e.x/16,e.y/16,1,.41,1);
   shrineModel('ObjBlueQuartz',switchStone,0,0,.54,.73,.54,.33,0,0xa7efff,0x3798cc);
   for(let i=0;i<10;i++){
    const o=roadModel('WoodFenceSingle',10.94,13.16+i*.298,.31,1.12,.31,-.02);
    o.rotation.z=-pi/2;o.visible=!!r.bridge;bridge.push(o)
   }
  }
 }
 function* hint(e){
  const msg=e.msg;yield wait(30);
  (R().hints??={})[msg]=true;
  yield* talkId(E,msg);journeyGoal()
 }
 function* enter(){
  // Finish the inward step after the scene has faded in. The marked
  // transition coordinates can be only two pixels off the return border.
  if(room==='flameGate'&&dungeon.fire&&!R().fireTalk){
   R().fireTalk=true;yield* textPages(E,28,lines('EzloTalkCoF')[0])
  }
  if(room==='summit'&&py()>210)yield motion(hero,[px(),204],1);
  if(room==='pm1'||room==='pm0')yield motion(hero,[128,784],1);
  if((room==='pm2'||room==='pm3')&&(px()<10||px()>790))yield motion(hero,[px()<10?16:784,py()],1);
  if(room==='summit'||/^pm[0123]$/.test(room))roadStart=[px(),py()];
  if(room==='flames'){
   // The mountain entrance changes the location index. The USA entry
   // routine (sub_0805329C) restores the three original minecart slots.
   // Interior stairs, warps and save restores never run this entrance.
   flames.state().carts=structuredClone(flameROM.minecarts);
   yield motion(hero,[136,152],1);R().enteredFlames=true;roadStart=[136,152];
   if(!R().hints?.[0xb13])yield* hint(list().find(e=>e.subtype===10))
  }
 }
 function update(dt,x,y){
  if(room==='south'&&gust.active){vacuum(dt);return}
  if(!mountain())return;
  if(typeof ascentLoot!=='undefined')ascentLoot.update(dt);
  if(sequence)return;
  const r=R();
  if(room==='mine')updateMine(dt);
  if(room==='pm2'&&typeof ascentRain!=='undefined')ascentRain.update(dt);
  if(room==='pm0'&&typeof ascentTwigs!=='undefined')ascentTwigs.update(dt);
  if(outside()&&ascentTravel.update(dt,x,y))return;
  if(gust.active){vacuum(dt);return}
  if(jarVacuum.active)jarVacuum.release(false);
  if(rolling||roadItems.holding)return;
  for(const e of list())if(e.kind==='ezlo_hint'&&!r.hints?.[e.msg]&&abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry&&
    (e.type!==2||tiny))return begin(hint(e));
  const now=room==='crenel'?[x>620,y>=345,y>=336,y>=263,x>832].join():
   room==='ridge'?y>216:room==='cc11'?y>203:room==='summit'?[x<464,x<736].join():room==='flameGate'?[y>394,x>190,x>420,y<160].join():null;
  if(now!==climbing){const moved=climbing!==null;climbing=now;journeyGoal(moved)}
 }
 function afterAnimation(){if(room==='mine'&&R().melari&&!dungeon.fire)updateMineForge(crew)}
 return {throwBean,afterAnimation,here,mountain,goal,needsRupees,portal,tiles,blocked,passable,permit,contact,scaled,reset,populate,enter,update,blast,flight,strike,jarBreak,shove}
})();

// The mountain, ranch and marsh have the same south-facing jumps over
// two cliff rows. Only the step off the exposed lip commits a Cape jump
// to that crossing. A jump on the lower path must reach the current itself.
function capeWindContact(e,{origin,target,vx:dx,vz:dz}){
 if(tiny||origin.layer!==1||townBridge.current()!==1)return false;
 const x=hero.position.x*16,y=hero.position.z*16;
 if(hypot(x-e.x,y-e.y)<14)return true;
 const edge=e.y-40;
 if(dz<=0||y>=edge||y+dz/256<edge||origin.z*16>=edge||abs(x-e.x)>=8)return false;
 if(target&&(target.z*16<edge||abs(target.x*16-e.x)>=18))return false;
 if(abs(x+(e.y-y)*dx/dz-e.x)>=14)return false;
 const i=(edge>>4)*W+(e.x>>4);
 return landTypes[i]===428&&landTypes[i+W]===428
}
function* enterFieldWind(e,flight,jump){
 const p=hero.position.clone(),windOrigin=jump?.origin||p;
 if(!jump||hypot(p.x*16-e.x,p.z*16-e.y)>=14){
  const q=new V(e.x/16,groundHeight(e.x/16,e.y/16)+1.08,e.y/16);
  hero.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
  // Continue from the Cape's current height without a second takeoff.
  if(jump)cue(hero,'float',null,0,.1);
  else{stopRoll();cue(hero,'jump');sound(6)}
  yield {windOrigin,duration:.43,step(t){
   hero.position.lerpVectors(p,q,t);
   if(!jump)hero.position.y+=1.17*sin(t*pi)
  }}
 }
 // Retain the launch bank through each relay until the landing saves.
 for(const leg of flight)yield {...leg,windOrigin}
}

// Whirlwinds are object 0x5e. Arrival and exit points use the walkable
// shelf on either side. Terrain collision stays active during ground travel.
const ascentTravel=(()=>{
 let currents=[],ash=[],airborne=false;
 function tiles(id){
  const cleared=dungeon.road.ash?.[id];
  if(cleared)for(const i of cleared){groundCodes[i]=0;landTypes[i]=9}
 }
 function populate(){
  currents=[];ash=[];airborne=false;
  for(let i=0;i<landTypes.length;i++)if(landTypes[i]===111){
   const x=i%W+.5,z=Math.floor(i/W)+.5;
   const o=group(active,x,groundHeight(x,z),z);
   // A compact pale mound identifies vacuumable ash, distinct from fixed red stone.
   for(let j=0;j<4;j++){
    const a=2*pi*j/3+(z%2)*.34,r=j===3?0:.28;
    crenelScenery.stone('ObjCaveRock',r*cos(a),r*sin(a),j===3?.65:.55,j===3?.058:-.09,a,0xfff4e3,0x877668,o)
   }
   ash.push({i,o})
  }
  for(const e of crenelROM.entities[room])if(e.kind==='object'&&e.subtype===94){
   const g=placeAt(group(active),e.x,e.y);
   flameProps.whirlwind(g);
   currents.push({e,g})
  }
 }
 function* glide(points){
  airborne=true;dest=null;
  const windHere=()=>currents.some(({g})=>distance(g.position)<14/16);
  if(windHere())windCap.fill();
  else{cue(hero,'jump','float');sound(6)}
  let launch=hero.position.clone();
  for(let j=0;j<points.length;j++){
   const [x,y]=points[j],last=j===points.length-1;
   const q=new V(x/16,groundHeight(x/16,y/16)+.04+(last?0:1.75),y/16);
   hero.rotation.y=Math.atan2(q.x-launch.x,q.z-launch.z);
   const duration=Math.max(.35,q.distanceTo(launch)/6.6);
   yield {duration,step(t,dt){
    if(windCap.active)windCap.advance(dt,last?duration*(1-t):Infinity);
    hero.position.lerpVectors(launch,q,t);hero.position.y+=sin(t*pi)*(j===0?2.45:.86)
   }};
   if(!last&&windHere())windCap.fill();
   launch=q
  }
  windCap.reset();cue(hero,'land');airborne=false;journeyGoal()
 }
 function routeFrom(e){
  return room==='crenel'?(e.x===376?[[296,352],[200,312]]:[[200,312]]):
   e.x===680?[[600,120],[536,104]]:[[536,104]]
 }
 function catchCape(jump){
  for(const {e} of currents){
   if(!capeWindContact(e,jump))continue;
   const path=routeFrom(e),[x,y]=path.at(-1);
   if(!valid(x/16,y/16))continue;
   palaceMotion.releaseCape();begin(enterFieldWind(e,glide(path),jump));return true
  }
  return false
 }
 function update(dt,x,y){
  for(const {e} of currents){
   if(!tiny&&!airborne&&!gust.active&&!roadItems.holding&&hypot(x-e.x,y-e.y)<14){
    begin(glide(routeFrom(e)));return true
   }
  }
  if(airborne||tiny||roadItems.holding)return;
  if(gust.active){
   for(const {i,o} of ash)if(o.visible){
    const u=o.position.x-x/16,v=o.position.z-y/16;
    if(hypot(u,v)>4.4||u*sin(hero.rotation.y)+v*cos(hero.rotation.y)<hypot(u,v)*.64)continue;
    o.scale.multiplyScalar(Math.exp(-dt*9));
    if(o.scale.x<.13){
     o.visible=false;groundCodes[i]=0;landTypes[i]=9;
     ((dungeon.road.ash??={})[room]??=[]).push(i);burst('leaf',...o.position.toArray());saveGame()
    }
   }
   return false
  }
  if(descent.jump(x,y))return true;
  if(room==='crenel'&&x>368&&x<384&&y>326&&y<337){
   begin(glide([[376,376],[296,352],[200,312]]));return true
  }
  if(room==='ridge'&&x>=664&&x<=695&&y>=69&&y<=82){
   begin(glide([[680,120],[600,120],[536,104]]));return true
  }
  // The upper shelf loops back to the merchant. Permit the existing
  // one-way drop to reach the Rupee chest if Link cannot pay for the ring.
  if(room==='ridge'&&x>=302&&x<=334&&y>80&&y<98&&
     (dungeon.road.grip||stage===55&&ascent.needsRupees())){
   begin(glide([[312,136]]));return true
  }
 }
 return {populate,tiles,update,glide,catchCape}
})();

// The south faces are still solid from below. Jump only where a gap in
// the upper railing exposes both rows of cliff, with a clear landing.
const descent=(()=>{
 const lips={flameGate:{left:32,right:48,edge:336,land:392},crenel:{left:224,right:256,edge:384,land:434}};
 function* drop(x,y){
  cue(hero,'h_jump','idle_bare');sound(6);
  yield motion(hero,[x,y],2,.9);
  placeAt(hero,x,y);cue(hero,'land');journeyGoal()
 }
 function jump(x,y){
  const lip=lips[room];
  if(!lip||rolling||roadItems.spinning||x<lip.left||x>=lip.right||y<lip.edge-8||y>=lip.edge)return false;
  const south=dest?dest.z*16>=lip.edge-4:keys.s||keys.arrowdown;
  const i=lip.edge/16*W+(x>>4);
  if(!south||landTypes[i]!==428||landTypes[i+W]!==428||!valid(x/16,lip.land/16))return false;
  begin(drop(x,lip.land));return true
 }
 function goal(mark,n){
  const x=hero.position.x*16,y=hero.position.z*16;
  if(room==='flameGate'){
   if(tiny)mark('Grow at the stone portal • R',56,264);
   else if(y<336)mark('Jump from the southwest ledge',40,334);
   else mark('Descend the south ladders',120,604)
  }else if(room==='ridge'){
   if(y<100&&x>250)mark('Drop from the west ledge',316,86);
   else mark('Descend the green vine',280,364)
  }else if(room==='crenel'){
   if(x<480&&y<384)mark('Jump from the south ledge',248,382);
   else mark('Follow the lower trail east to Trilby',1004,408)
  }
  return n
 }
 return {jump,goal}
})();
