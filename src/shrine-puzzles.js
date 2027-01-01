'use strict';
// A separate instance per entity lets the tile data stay immutable even
// when a movable object or a piece of a bridge changes the collision.
function fixture(kind,x,z,e={},opts={}){
 const o=shrineProp(kind,x,z,opts);
 Object.assign(o,{kind,record:e,width:opts.w||1,depth:opts.d||1});
 fixtures.push(o);return o
}
function useFixture(o,name,fn,range=1.48){
 o.userData.name=name;o.userData.talk=()=>fn(o);o.range=range
}
function propAt(kind){return fixtures.find(o=>o.kind===kind)}
function movable(o,key){
 o.solid=true;o.slot=room+'.'+key;
 const saved=dungeon.objects[o.slot];
 if(saved)placeAt(o,...saved,0);
 useFixture(o,o.kind==='block'?'Push':'Push or pull',o=>pushFixture(o,keys.shift),1.31);
 registerPush(o,{action:()=>pushFixture(o,false,true),allowTiny:true});
 if(o.kind!=='block'){
  o.userData.prompt=o.kind==='statue'?'Push statue':'Push pot';
  o.userData.alternate='Pull'
 }
}
// Small clay jars are separate from the heavy push/pull puzzle pots.
// A position survives a checkpoint in this room. Null means already broken.
function placeJar(o){
 registerPush(o,{allowTiny:isShrineRoom()||o.palaceJar});
 o.slot=room+'.j'+o.record.addr;
 const saved=dungeon.objects[o.slot];
 if(saved)placeAt(o,...saved,0);
 o.solid=o.visible=saved!==null;
 o.userData.name=o.palaceJar&&tiny?'Push jar':'Lift jar'
}
function reachableJar(o){
 if(!o.solid||!o.visible||heldStone||rockBusy()||gust.active||inLily()||slash||hurt)return false;
 const p=hero.position,q=o.position;
 if(distance(q)>1.48||abs(p.y-q.y)>.56)return false;
 // Ignore the jar itself while checking the short reach across a tile.
 if(o.dropletsJar)return dropletsTraps.reachable(o);
 if(o.palaceJar&&tiny)return room==='h112_26'&&!!dungeon.town.bracelets;
 if(room==='ranchHouse'||room==='ranchEast'||room==='castorPassage'||o.templeJar||o.dojoJar||o.fortJar)return !tiny;
 if(ascent.here()||flames.here())return true;
 return [.25,.5,.75].every(t=>dungeonValid(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t,o))
}
function useJar(o,push){
 if(!reachableJar(o))return;
 if(o.palaceJar&&tiny)return begin(bootsQuest.shove(o));
 if(push&&(room==='ranchHouse'||room==='ranchEast'||room==='castorPassage'||o.templeJar||o.dojoJar||o.fortJar||o.dropletsJar))return begin(bootsQuest.shove(o));
 if(push)return begin(flames.here()?flames.shove(o):ascent.here()?ascent.shove(o):pushFixture(o));
 o.solid=false;
 dungeon.objects[o.slot]=null;
 // Move the existing shadow to the ground so it never spins with the jar.
 const shade=o.jarShadow;
 active.add(shade);
 liftObject(o,shade)
}
function breakJar(o,x,y,z,cut=false){
 if(!o.visible)return;
 o.visible=o.solid=false;
 dungeon.objects[o.slot]=null;
 // The boss shaft swallows thrown pots and their contents. Both fixed
 // supplies and random drops on dry ground land at the point of impact.
 const bossSupply=(room==='f18'||darkCastle.here())&&(o.record.type===95||o.record.type===96);
 const landing=room==='f18'?flames.type(x,z):0;
 const templePot=o.templeJar&&temple.here();
 if(templePot)templeObjects.jarBreak(o,x,z);
 else if(landing<803||landing>811){
  if(bossSupply)itemDrops.spawn(o.record.type,x,z,room==='f18'?flames.layer(x,z):darkCastle.layer(x,z));
  // Other fixed Fairies, including the Veil Falls chest cave, must be
  // catchable at full life. The trap and Fortress handlers own their jars.
  else if(o.record.type===96&&!o.dropletsJar&&!o.fortJar)itemDrops.spawn(96,x,z);
  else itemDrops.jar(o,x,z)
 }
 if(o.dropletsJar)dropletsTraps.jarBreak(o,x,z);
 if(o.palaceJar&&o.record.type===94)windCombat.addArrows(5);
 if(o.templeJar&&!templePot&&o.record.type===93){const r=dungeon.road;r.bombs=Math.min(bombCapacity(r),(r.bombs||0)+5);hud()}
 if(o.fortJar)fortPuzzles.jarBreak(o,x,z);
 if(room==='castorPassage')windSide.jarBreak(o,x,z);
 if(room==='ranchHouse'||room==='ranchEast')bootsQuest.jarBreak(o,x,z);
 if(flames.here()){
  if(o.record.type===93){
   const r=dungeon.road;r.bombs=Math.min(bombCapacity(r),r.bombs+5);note('+5 bombs');hud()
  }
 }else if(ascent.here())ascent.jarBreak(o);
 burst('jar',x,y,z,.86);sound(cut?'jarCut':'jarBreak');
 // Pots with loose pickups pay once, on collection.
 if(!o.dropletsJar&&!o.fortJar&&!templePot&&!bossSupply&&hp>0&&hp<maxHearts()){
  if(o.record.type===95){recoverHearts(1);sound(3);hud()}
 }
 if(!sequence&&hp>0)saveGame()
}
function floatingItem(kind,model,x,z,e,height=.69){
 const o=asset(model,active,x,z,height,groundHeight(x,z)+.29);
 Object.assign(o,{kind,record:e,float:o.position.y});fixtures.push(o);
 o.floor=groundHeight(x,z);
 useFixture(o,{piece:'Take Piece of Heart',element:'Take Earth Element',heart:'Take Heart Container'}[kind],takeDrop);
 return o
}
function buildFixtures(){
 const made=new Set();
 for(const e of terrain.entities){
  const x=e.x/16,z=e.y/16,s=e.subtype,turn=-(e.type&3)*pi/2;
  // BridgeManager increments its tile position before laying each span.
  if(e.kind==='manager'&&s===5){
   const count=1+(e.type2>>2&15),dir=e.type2&3;
   const dx=[0,1,0,-1][dir],dz=[-1,0,1,0][dir],offset=(count+1)/2;
   const o=fixture('bridge',e.x+.5+dx*offset,e.y+.5+dz*offset,
    {...e,flag:e.flag===32768?'bridge':e.flag},{w:dx?count:1,d:dz?count:1});
   o.count=count;o.dx=dx;o.dz=dz
  }
  if(e.kind==='manager'&&s===32)movable(fixture('pushPot',x,z,e),e.addr);
  if(e.kind==='manager'&&s===23&&e.type===83){
   const o=fixture('key',x,z,e);o.floor=o.position.y;o.visible=false;
   useFixture(o,'Take Small Key',takeDrop)
  }
  if(e.kind==='projectile'&&s===21){
   const o=fixture(room==='shrine'?'cobweb':'web',x,z,e,{turn});
   o.solid=true;o.slot=e.flag||'web'+e.addr;continue
  }
  if(e.kind!=='object')continue;
  if(s===5&&!made.has(x+','+z)){
   made.add(x+','+z);placeJar(fixture('pot',x,z,e))
  }
  if(s===39)movable(fixture('statue',x,z,e),e.addr);
  if(s===8||s===57){
   if(room==='d0'&&e.type===1)continue;
   const locked=s===57&&room==='d23'||[8,9,11].includes(e.type);
   const o=fixture(s===57?'bossDoor':locked?'lockedDoor':'door',x,z,e,{turn});
   o.width=(e.type&1)?.94:s===57?3:1.55;o.depth=(e.type&1)?1.55:.94;
   if(locked)useFixture(o,s===57?'Use Big Key':'Unlock door',unlockDoor)
  }
  if(s===3)fixture('switch',x,z,e);
  if(s===84)useFixture(fixture('lever',x,z,e),'Pull lever',pullLever,1.63);
  if(s===50)useFixture(fixture('mushroom',x,z,e),'Pull mushroom',o=>spring(o,keys.shift),room==='d5'?3.76:1.53);
  if(s===51)fixture('rail',x,z,e).solid=true;
  if(s===52)fixture('warp',x,z,e,{red:e.type===1});
  if(s===0&&e.type===99)floatingItem('piece','ItemHeartPiece',x,z,e);
  if(s===172)floatingItem('element','EarthElement',x,z,e,1.2);
  if(s===71)floatingItem('heart','ItemHeartContainer',x,z,e,.88)
 }
 for(const e of terrain.tileEntities.filter(t=>t.item)){
  const big=e.type===3;
  const o=fixture(big?'bigChest':'chest',e.x/16,e.y/16,e);
  o.solid=true;o.width=big?1.64:1;
  useFixture(o,'Open chest',openChest,1.58)
 }
 for(let i=0;i<landTypes.length&&room!=='d32';i++){
  const t=landTypes[i],x=i%W+.5,z=(i/W|0)+.5;
  if(t===97||t===101){
   const o=fixture('dust',x,z);o.slot=room+'dust'+i
  }
  if(shrineBlocks.includes(t)){
   const o=fixture('block',x,z,{type:t},{tileType:t});
   if(t===869)o.solid=true;else movable(o,'b'+i)
  }
 }
 // A gate at a room boundary seals the same passage from both sides.
 if(room==='d1'||room==='d5'){
  const west=room==='d1',n=west?25:26;
  const web=fixture('web',west?2.5:12.5,west?9.5:2.5,{flag:n},{turn:west?pi/2:0});
  web.solid=true;web.slot=n
 }
 if(room==='d16')for(let i=0;i<4;i++)fixture('torch',i<2?7.5:13.5,i%2?10.5:6.5,{flag:56+i});
 if(room==='d6'){
  fixture('barrel',14.5,12.5);
  for(const [x,n] of [[4.5,21],[24.5,22]])fixture('vine',x,12.5,{flag:n})
 }
 if(room==='d32'){
  for(const e of terrain.barrelExits)fixture('hatch',0,0,e,{w:2,d:1.45});
  fixture('hatch',7.5,5,terrain.hole,{w:1.8,d:1.8});
  fixture('cobweb',7.5,5,terrain.hole).slot='barrelWeb';barrelView()
 }
 if(room==='d20'&&!dungeon.lily)dungeon.lily={room,x:7.5,z:12.5,aboard:false};
 if(dungeon.lily?.room===room){
  const l=dungeon.lily;
  const o=fixture('lily',l.x,l.z);o.vx=o.vz=0;
  useFixture(o,'Board lily pad',boardShrineLily,2.14)
 }
}
function revealed(n){
 switch(n){
  case 27:return dungeon.miniboss;
  case 61:return flag(77);
  case 39:return flag('twins');
  case 43:return flag('westDust');
  case 34:return flag(31);
  case 35:return flag(32);
  case 36:return flag(76);
  case 65:return flag(67);
  default:return true
 }
}
function switchFlag(e){
 if(e.flag<32768)return e.flag;
 return {d3:'bridge',d6:e.type===0?'westDust':e.flag===32768?'westA':'westB',d4:e.flag===32768?'twinA':'twinB',d9:46,d21:68}[room]
}
function doorOpen(e){
 switch(room){
  case 'd0':return dungeon.miniboss;
  case 'd6':return flag(e.flag||28);
  case 'd7':return flag(47);
  case 'd8':return flag(47);
  case 'd9':return flag(46)||flag(47);
  case 'dBoss':return dungeon.boss;
  default:return flag(e.flag)
 }
}
function syncFixtures(){
 for(const o of fixtures){
  const e=o.record,n=e.flag;
  switch(o.kind){
   case 'bigChest':case 'chest':
    o.visible=revealed(n);o.setOpen(+flag(n));o.used=flag(n);break;
   case 'switch':o.setOpen(+flag(switchFlag(e)));break;
   case 'torch':o.setOpen(+flag(n));break;
   case 'lever':o.setOpen(+flag(50));o.used=flag(50);break;
   case 'door':case 'lockedDoor':case 'bossDoor':
    o.solid=!doorOpen(e);o.used=!o.solid;o.setOpen(+o.used);break;
   case 'vine':o.visible=!flag(n);break;
   case 'bridge':o.enabled=flag(n);o.setOpen(+o.enabled);break;
   case 'rail':o.visible=!flag(68);break;
   case 'barrel':o.hatches(dungeon.barrel);o.brace(!flag(21),!flag(22));break;
   case 'warp':o.visible=e.type===2?dungeon.earth:e.type===1?flag(62):flag(84);break;
   case 'key':
    if(!o.visible&&flag(n)&&!flag(e.flag2))shrineKeyFall(o,0);
    o.visible=flag(n)&&!flag(e.flag2);break;
   case 'piece':o.visible=!flag(n);break;
   case 'heart':o.visible=dungeon.earth&&!flag(71);break;
   case 'element':o.visible=dungeon.boss&&!dungeon.earth;break;
   case 'cobweb':if(room==='d32')break;
   // Falls through to the shared visibility flag in all other rooms.
   case 'web':case 'dust':o.visible=!flag(o.slot);break
  }
 }
}
function shrineTarget(){
 if(gust.active||sequence)return;
 if(inLily()){
  const o=propAt('lily');
  if(o&&landing(o)){useFixture(o,'Step ashore',boardShrineLily,2.14);return o}
  return
 }
 const score=o=>{
  const dx=o.position.x-hero.position.x,dz=o.position.z-hero.position.z;
  return hypot(dx,dz)-.37*(dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y))
 };
 // Keep puzzle controls available when a row of jars borders a large
 // movable pot, especially on the narrow bank beside the river gate.
 const target=fixtures.filter(o=>o.visible&&!o.used&&o.userData.talk&&distance(o.position)<o.range&&
  // ACT_TILE_26 is opened looking north. Auto-face from the tile in
  // front, never over the back of the Compass or sanctum chest.
  (o.kind!=='chest'||hero.position.z>o.position.z+.5&&abs(hero.position.x-o.position.x)<.5)&&
  (o.kind==='lily'?abs(o.position.y-hero.position.y)<.98:onHeroLevel(o.floor??o.position.y))).sort((a,b)=>score(a)-score(b))[0];
 if(room==='d5'&&target?.kind==='mushroom'){
  // Only the south bank offers two destinations in springRoute().
  const south=hero.position.z>=11;
  target.userData.prompt=south?'Short jump':'Pull mushroom';
  target.userData.alternate=south?'Long jump':''
 }
 return target||fixtures.filter(o=>o.kind==='pot'&&reachableJar(o)).sort((a,b)=>score(a)-score(b))[0]
}
function* openChest(o){
 const e=o.record;
 if(flag(e.flag))return;
 face(hero,o);sound(3);
 yield {duration:.42,step(t){o.setOpen(t)}};
 setFlag(e.flag);
 yield* reward(e.item,e.amount);syncFixtures();dungeonGoal()
}
function* reward(n,amount){
 const models={17:'GustJar',63:'ItemSecretSeashell',80:'ItemDungeonMap',81:'ItemCompass',82:'ItemNightmareKey',83:'ItemSmallKey',86:'ItemRupeeRed',98:'ItemHeartContainer',99:'ItemHeartPiece'};
 if(n===83)dungeon.keys++;
 if(n===82)dungeon.bigKey=true;
 if(n===81)dungeon.compass=true;
 if(n===80)dungeon.map=true;
 if(n===17)dungeon.jar=true;
 if(n===63)dungeon.shells=Math.min(999,(dungeon.shells||0)+(amount||1));
 if(n===86)creditRupees(20);
 const id=n===99?24+(dungeon.pieces++%4):n;
 // Count the new piece first so a completed set also fills the extra heart.
 if(n===98||n===99){hp=maxHearts();hud()}
 yield* item(id,models[n],amount)
}
function* takeDrop(o){
 if(o.kind==='element')return yield* shrineSequence('element',o);
 if(o.kind==='key'&&(!o.visible||o.used||flag(o.record.flag2)))return;
 o.visible=false;setFlag(o.kind==='heart'?71:o.kind==='key'?o.record.flag2:o.record.flag);
 yield* reward({heart:98,piece:99,key:83}[o.kind]);dungeonGoal()
}
function* unlockDoor(o){
 const boss=o.kind==='bossDoor';
 if(boss?!dungeon.bigKey:!dungeon.keys){sound('block');note(boss?'The Big Key is needed.':'A small key is needed.');return}
 if(boss)dungeon.bigKey=false;else dungeon.keys--;
 face(hero,o);sound('lift');setFlag(o.record.flag);
 yield {duration:.48,step(t){o.setOpen(t)}};
 syncFixtures();dungeonGoal()
}
function* pullLever(o){
 face(hero,o);cue(hero,'push',null,.65);sound('lift');
 yield {duration:.65,step(t){o.setOpen(t)}};
 setFlag(50);yield* animateBridge();syncFixtures();dungeonGoal()
}
function* animateBridge(){
 const b=propAt('bridge');
 aim=b;const start=b.position.clone();
 yield wait(28);
 for(let i=1;i<=b.count;i++){
  const delta=(i-b.count)/2;
  b.position.set(start.x+delta*b.dx,start.y,start.z+delta*b.dz);
  b.setOpen(i/b.count);sound(3);yield wait(8)
 }
 aim=null
}
function* pushFixture(o,pullBack=false,forwardOnly=false){
 const p=hero.position,q=o.position;
 const dx=q.x-p.x,dz=q.z-p.z,ux=abs(dx)>abs(dz)?Math.sign(dx):0,uz=ux?0:Math.sign(dz);
 const mode=o.record.type;
 const available=(x,z)=>dungeonValid(x,z,o)&&
  ![145,146,157,961,980,1227].includes(landTypes[(z|0)*W+(x|0)])&&!fixtures.some(b=>b!==o&&b.visible&&b.kind==='mushroom'&&hypot(x-b.position.x,z-b.position.z)<.7);
 let pull=false;
 if(o.kind==='block'&&(mode===865&&!ux||mode===866&&!uz)){sound('block');return}
 if(o.kind==='pot'){
  const x=q.x+ux,z=q.z+uz;
  // A blocked jar stays put. Never pull it back over the player or
  // push it off a ledge, across a door sill, or into another fixture.
  if(!available(x,z)||abs(groundHeight(x,z)-q.y)>.3||
     fixtures.some(b=>b.visible&&['door','lockedDoor','bossDoor','warp'].includes(b.kind)&&hypot(x-b.position.x,z-b.position.z)<.88)){
   sound('block');return
  }
 }else if((pullBack&&o.kind!=='block')||!available(q.x+ux,q.z+uz)){
  if(forwardOnly||o.kind==='block'||!available(q.x-2*ux,q.z-2*uz)){sound('block');return}
  pull=true
 }
 const n=pull?-1:1,from=q.clone(),start=p.clone();
 face(hero,o);sound('lift');cue(hero,'push',null,.37);
 yield {duration:.36,step(t){
  q.x=from.x+n*ux*t;q.z=from.z+n*uz*t;
  p.x=start.x+(from.x+(n-1)*ux-start.x)*t;p.z=start.z+(from.z+(n-1)*uz-start.z)*t;
  if(o.kind==='pot'){q.y=groundHeight(q.x,q.z);p.y=footing(p.x,p.z)+.04}
 }};
 dungeon.objects[o.slot]=[q.x*16,q.z*16];
 yield* weighSwitches();dungeonGoal()
}
function switchDown(o,includeHero=true){
 const p=o.position;
 if(fixtures.some(b=>b.visible&&b.kind==='dust'&&b.position.distanceToSquared(p)<.12))return false;
 return includeHero&&distance(p)<.49&&onHeroLevel(p.y)||fixtures.some(b=>b.slot&&b.solid&&b.visible&&abs(b.position.y-p.y)<.55&&hypot(b.position.x-p.x,b.position.z-p.z)<.43)
}
function* weighSwitches(){
 let changed=false;
 for(const o of fixtures.filter(b=>b.kind==='switch')){
  const e=o.record,n=switchFlag(e);
  // The statues weigh down momentary plates. In the twin room the
  // chest stays once revealed. In the passage the shutter itself is
  // linked to the plate until the Mulldozers have been defeated.
  if((room==='d4'||room==='d9')&&e.type===1&&flag(n)&&!switchDown(o,false)){
   delete dungeon.flags[n];changed=true;syncFixtures();sound('block')
  }
  if(flag(n)||!switchDown(o))continue;
  if(e.type===1&&!switchDown(o,false)&&room!=='d6')continue;
  changed=true;setFlag(n);o.setOpen(1);sound(3);
  if(room==='d16'&&[56,57,58,59].every(flag))setFlag(77);
  if(room==='d4'&&flag('twinA')&&flag('twinB'))setFlag('twins');
  if(room==='d6'&&fixtures.filter(b=>b.kind==='switch'&&b.record.type===1).every(b=>switchDown(b)))setFlag(21);
  if(n===29)setFlag(84);
  if(n===29||n===62){
   const portal=propAt('warp');
   aim=portal;yield {duration:1,step(t){portal.visible=(t*20|0)%2===0}};aim=null
  }
  if(n===45||n==='bridge')yield* animateBridge();
  if(n===22||room==='d6'&&flag(21)&&!flag('burned')){
   const vine=fixtures.find(b=>b.kind==='vine'&&b.visible&&flag(b.record.flag));
   if(vine){
    if(n!==22)setFlag('burned');
    aim=vine;
    const fire=shrineProp('fire',vine.position.x,vine.position.z);
    yield wait(42);sound('crack');burst('leaf',vine.position.x,vine.position.y+.6,vine.position.z,1);
    fire.removeFromParent();aim=null
   }
  }
  syncFixtures()
 }
 if(changed)dungeonGoal()
}
function checkFixtures(){
 if(room==='d6'&&!flag(21)){
  for(const s of fixtures)if(s.kind==='switch'&&s.record.type===1&&!switchDown(s)){
   delete dungeon.flags[switchFlag(s.record)];s.setOpen(0)
  }
 }
 for(const o of fixtures)if(o.visible){
  if(!o.used&&['key','heart','piece','element'].includes(o.kind)&&distance(o.position)<.6&&onHeroLevel(o.floor)){
   begin(takeDrop(o));return true
  }
  if(o.kind==='warp'){
   if(distance(o.position)>=.32||!onHeroLevel(o.position.y))o.arrival=false;
   else if(!o.arrival){begin(dungeonPass(o.record,true));return true}
  }
  if(o.kind==='switch'&&!flag(switchFlag(o.record))&&switchDown(o)&&
   (o.record.type===0||room==='d6'||switchDown(o,false))){
   begin(weighSwitches());return true
  }
 }
 return false
}
function shrineStrike(){
 shrineFight.sword();
 for(const o of fixtures)if(o.kind==='pot'&&o.visible&&o.solid){
  const p=o.position;
  if(inSwordReach(p.x,p.z,1.67))breakJar(o,p.x,p.y,p.z,true)
 }
}

// A long pull and a short pull reach different platforms in the west gallery.
// Round trips are possible from either bank without moving the fixed stalk.
function springRoute(o,long){
 const p=hero.position,q=o.position;
 switch(room){
  case 'd10':
   if(p.z>10||p.z<6||p.x<5)return [8.5,8.5];
   return p.x-q.x>abs(p.z-q.z)?[4.5,8.5]:[8.5,4.5];
  case 'd5':return p.z<11?[3.5,13.5]:[3.5,long?3.5:8.5];
  case 'd7':return q.x>8?p.z>10?[12.5,7.5]:[12.5,12.5]:p.z>16?[4.5,12.5]:[4.5,19.5];
  case 'd17':
   if(q.x<6)return p.z<6?[4.5,8.5]:[4.5,3.5];
   if(q.x<12)return [9.5,3.5];
   if(q.x>17)return [19.5,3.5];
   return [12.5,7.5];
  case 'd23':
   // The east stairs face the same mushroom as the shallow south
   // bank. Pull across the pool first, then approach it from below.
   if(p.x>=14)return [6.5,9.5];
   if(p.x<7)return [14.5,9.5];
   return p.z<7?[10.5,13.5]:[10.5,5.5]
 }
}
function* spring(o,long=false){
 const target=springRoute(o,long);if(!target)return;
 const q=o.position,start=hero.position.clone(),[x,z]=target;
 const dx=x-start.x,dz=z-start.z,n=hypot(dx,dz)||1;
 const far=distance(q)>1.65;
 const pull=far?0:room==='d5'&&z<5?2.45:1.13;
 const sx=start.x-pull*dx/n,sz=start.z-pull*dz/n;
 cancelGust();face(hero,o);sound('lift');cue(hero,'push',null,.47);
 yield {duration:.47,step(t){
  hero.position.x=start.x+(sx-start.x)*t;hero.position.z=start.z+(sz-start.z)*t;
  o.stretch((sx-q.x)*t,(sz-q.z)*t)
 }};
 sound(6);const flight=motion(hero,[16*x,16*z],4.7,1.66);
 cue(hero,'jump',null,flight.duration);
 yield {duration:flight.duration,step(t){flight.step(t);const k=Math.max(0,1-t*3);o.stretch((sx-q.x)*k,(sz-q.z)*k)}};
 o.stretch(0,0);dungeonGoal()
}
function barrelView(){
 const a=dungeon.angle;
 setBarrelTravel((a-160)/16);
 for(const o of fixtures)if(o.kind==='hatch'||o.kind==='cobweb'){
  const e=o.record,visible=a>=e.minAngle&&a<=e.maxAngle;
  o.visible=visible;
  if(e.rects&&visible){
   const [x,y,w,h]=e.rects[(a-e.minAngle)>>3];
   o.position.set((x+w/2)/16,.02,(y+h/2)/16)
  }else if(!e.rects){
   o.visible=abs(a-286)<31&&(o.kind==='hatch'||!dungeon.hole);
   o.position.z=5-(a-286)/8
  }
 }
}
function rotateBarrel(dt){
 if(!flag(21)||!flag(22)||gust.active||!(keys.w||keys.s||keys.arrowdown||keys.arrowup||dest||rolling))return;
 if(spinPause>0){spinPause-=dt;return}
 const y=hero.position.z*16,dir=y<73?-1:y>87?1:0;
 if(!dir)return;
 const old=dungeon.angle;
 let a=old+dir*dt*60*(.25+.1875*Math.floor(abs(y-80)/8));
 for(const stop of [72,160,240,286])if((stop!==286||dungeon.jar)&&(old-stop)*dir<0&&(a-stop)*dir>=0){
  a=stop;spinPause=stop===286?1.6:.75;sound('block')
 }
 dungeon.angle=(a+512)%512;barrelView()
}
function jarRoom(){
 if(!toolsAvailable())return false;
 if(fortRoute.here())return !tiny&&!mazaal.here();
 if(!tiny)return true;
 if(room==='returnTown'&&townRoute.active()&&!dungeon.wild?.carpetClean)return true;
 return sky.here()||temple.here()||room==='h46_2'||room==='h98_20'||room==='castorPath'||room==='h17_4'||isShrineRoom()||ascent.mountain()||flames.here()||(room==='south'||room==='center')&&onCrenelRoad()||
  typeof townButterfly!=='undefined'&&townButterfly.present()
}
// Air can cross a gap or water. Stop the visible stream at solid walls.
function gustReach(ux,uz,limit,ignore=-1){
 const p=hero.position;
 for(let d=.5;d<limit;d+=.25){
  const x=Math.floor(p.x+ux*d),z=Math.floor(p.z+uz*d),i=x+W*z;
  if(x<0||x>=W||z<0||z>=H||i!==ignore&&groundCodes[i]===15)return d
 }
 return limit
}
function clearGustLine(q,ignore){
 const p=hero.position,dx=q.x-p.x,dz=q.z-p.z,n=hypot(dx,dz);
 return n<=1.05||gustReach(dx/n,dz/n,n-.55,ignore)===n-.55
}
// A plant and the pickup it releases must be in the same stream. Keep
// the nozzle wide when strafing and exclude both exact one-tile edges.
function gustPickupDistance(q,inhaling=false){
 const p=hero.position,dx=q.x-p.x,dz=q.z-p.z,dist=hypot(dx,dz);
 const u=sin(hero.rotation.y),v=cos(hero.rotation.y),front=dx*u+dz*v;
 const inStream=front>.83*dist||abs(dx*v-dz*u)<1-1e-8;
 // A drop already traveling with uprooted leaves follows a turn while
 // the jar stays open. It still needs a clear path on Link's floor.
 return dist<=gust.range&&(inhaling||front>1e-8&&inStream)&&clearGustLine(q)?dist:0
}
function jarBraced(){
 const p=hero.position;
 return mushroomJar.braced||inLily()||temple.here()&&room!=='h96_3'&&templePuzzles.riding(p.x,p.z)
}
function startGust(){
 if(darkEnemies.cursed())return;
 if(windCap.active||!jarRoom()||!dungeon.jar||sequence||rolling||heldStone||rockBusy()||slash>0||gust.active||
  roadItems.holding||roadItems.spinning||roadItems.charging||palaceMotion.airborne()||!$('shade').hidden)return;
 if(jarBraced())dest=null;
 gust.active=true;gust.charge=0;
 if(!gust.tool){
  gust.tool=asset('GustJar',hero,0,.49,.78,.585);gust.tool.rotation.x=pi/2;
  const geo=new T.SphereGeometry(.036,6,4),mat=new T.MeshBasicMaterial({color:0xbafff7,transparent:true,opacity:.77});
  gust.trails=Array.from({length:18},()=>{
   const s=new T.Mesh(geo,mat);s.scale.z=5;hero.add(s);return s
  })
 }
 gust.tool.visible=true;advanceGust(0);
 if(!muted){
  const a=gust.sound=new Audio('audio/effects/SE_ENE_KIRBY/075_0006_SE_ENE_KIRBY_VACUUM_WIND.wav');
  a.loop=true;a.volume=.26*effectsVolume;a.play().catch(()=>{})
 }
}
function cancelGust(){
 if(!gust.active)return;
 gustShot.cancel();itemDrops.cancelPull();
 mushroomJar.detach();gust.active=false;gust.tool.visible=false;
 gust.pointerAim=gust.stickAim=null;
 gust.sound?.pause();
 for(const s of gust.trails)s.visible=false
}
// All rooms share the held item's simulation clock. Puzzle handlers may
// change reach or end a pull, but never need to advance the charge.
function advanceGust(dt){
 const age=gust.charge+=dt;
 const plugged=gustShot.loaded();
 if(plugged)gustShot.pose();
 // Draw one clump every five game ticks. A quick tap only fires air.
 else if(cutInstances.size&&Math.floor(age*12+1e-8)>Math.floor((age-dt)*12+1e-8)&&gustShot.available())inhaleFoliage();
 const p=gust.pull,yaw=hero.rotation.y;
 // Follow an offset cap all the way to the nozzle as its stalk stretches.
 const reach=Math.max(.09,p?-(p.dx*p.ux+p.dz*p.uz)*(1-p.progress):
  gustReach(sin(yaw),cos(yaw),gust.range)-1.27);
 const side=p?(p.dz*p.ux-p.dx*p.uz)*(1-p.progress):0;
 gust.trails.forEach((s,i)=>{
  // Once the nozzle plugs, air curls tightly around the rim instead
  // of streaming through the body from across the room.
  if(plugged){
   const a=age*13+i*2.4,t=(i/gust.trails.length+age*1.6)%1,r=.56-.29*t;
   s.visible=true;s.scale.setScalar(.54);s.scale.z=1.6;
   s.position.set(r*cos(a),.585+r*sin(a),1.27+.54*(1-t));
   s.rotation.x=.8*cos(a);s.rotation.y=.8*sin(a);return
  }
  s.scale.set(1,1,5);s.rotation.y=0;
  const t=1-(age*1.7+i/gust.trails.length)%1,r=.09+.6*t,a=age*6+i*2.4;
  s.visible=!gust.pull||gust.pull.progress<.99;
  s.position.set(r*cos(a)+side*t,.585+r*sin(a),1.27+reach*t);s.rotation.x=.1*sin(a)
 })
}
function releaseGust(){
 if(!gust.active)return;
 if(gust.pull?.progress===1&&!sequence)return mushroomJar.launch();
 if(sequence||gust.pull)return cancelGust();
 const power=.53+.47*Math.min(1,2*gust.charge);
 // A release fires either the captive or air. The puzzle handlers
 // launch their own cargo and still apply the lily pad's recoil.
 if(gust.captive||!gustShot.loaded())gustShot.fire(power);
 cancelGust();sound('spit');
 if(sky.here()||fortRoute.here()){
  if(room==='h136_17')darkEnemies.spitBomb();
  return
 }
 if(temple.here()){templePuzzles.blow(power);return}
 if(room==='castorPath'||room==='h17_4'){castorPads.blow(power);return}
 if(flames.here()){flames.wind();return}
 if(room==='cc0')jarVacuum.release(true);
 if(isShrineRoom()&&inLily()){
  const b=propAt('lily'),a=hero.rotation.y;
  b.vx=-6*power*sin(a);b.vz=-6*power*cos(a)
 }
}
function drawingLily(o=propAt('lily')){
 if(!o||inLily())return false;
 const p=hero.position,a=hero.rotation.y,dx=o.position.x-p.x,dz=o.position.z-p.z,r=hypot(dx,dz);
 return r<=gust.range&&dx*sin(a)+dz*cos(a)>r*.87&&clearGustLine(o.position)
}
function vacuum(dt){
 if(gust.captive)return;
 if(mushroomJar.pull(dt))return;
 const p=hero.position,a=hero.rotation.y;
 for(const o of fixtures){
  if(o.kind==='lily'&&drawingLily(o)){
   const q=o.position,dx=p.x-q.x,dz=p.z-q.z,r=hypot(dx,dz);
   if(r>1.3){
    const l=dungeon.lily,move=dt*3.2/r;
    if(waterAt(l.x+dx*move,l.z))l.x+=dx*move;
    if(waterAt(l.x,l.z+dz*move))l.z+=dz*move;
    q.set(l.x,groundHeight(l.x,l.z)+.018,l.z)
   }
  }
  if(!o.visible||!['cobweb','web','dust'].includes(o.kind))continue;
  const q=o.position,dx=q.x-p.x,dz=q.z-p.z,front=dx*sin(a)+dz*cos(a),side=abs(dx*cos(a)-dz*sin(a));
  if(front<-.05||front>gust.range||side>.68+front*.19||!clearGustLine(q))continue;
  if(room==='d32'&&abs(dungeon.angle-286)>6)continue;
  o.sucked=(o.sucked||0)+dt/(o.kind==='dust'?.19:room==='d32'?2:.65);
  o.scale.setScalar(Math.max(.04,1-.93*o.sucked));
  if(o.sucked<1)continue;
  setFlag(o.slot);o.visible=false;sound(3);
  if(room==='d32'){dungeon.hole=true;dungeonGoal()}
  else if(o.kind==='dust')shrineFight.uncover(q.x,q.z);
  else {burst('leaf',q.x,q.y+.3,q.z,.47);saveGame()}
 }
}
function waterAt(x,z){
 if(x<0||x>=W||z<0||z>=H)return false;
 const i=(z|0)*W+(x|0);
 if(room==='d21'&&!flag(68)&&z>=4&&z<5)return false;
 if(room==='d20'&&x>=6&&x<9&&z>=15&&z<18)return true;
 return [57,60].includes((onDeck(x,z)?shrineUpper:landTypes)[i])
}
function landing(o){
 const q=o.position;
 for(const [x,z] of ({d20:[[11.5,12.5],[6.5,4.5],[6.5,5.5],[6.5,6.5],[6.5,3.5]],
   d21:[[6.5,6.5]],d18:[[14.5,9.5],[13.5,9.5],[16.5,9.5],[12.5,7.5],[7.5,9.5],[6.5,9.5]]}[room]||[])){
  if(hypot(x-q.x,z-q.z)<=2.12&&dungeonValid(x,z))return [x,z]
 }
}
function* boardShrineLily(o){
 const l=dungeon.lily,shore=l.aboard?landing(o):[l.x,l.z];
 if(!shore)return;
 sound(6);o.vx=o.vz=0;
 yield motion(hero,shore.map(n=>n*16),1.69,.75);
 l.aboard=!l.aboard;shrineLayer=deckLayer(hero.position.x,hero.position.z);
 o.userData.name=l.aboard?'Step ashore':'Board lily pad';dungeonGoal()
}
function driveLily(dt){
 const o=propAt('lily'),l=dungeon.lily;
 if(!o)return;
 if(room==='d20'&&l.z>=15&&l.z<18&&l.x>=6&&l.x<9)o.vz=4.5;
 const x=Math.max(.22,Math.min(W-.22,l.x+o.vx*dt)),z=Math.max(.22,Math.min(H-.22,l.z+o.vz*dt));
 if(waterAt(x,l.z))l.x=x;else o.vx=0;
 if(waterAt(l.x,z))l.z=z;else o.vz=0;
 o.vx*=Math.exp(-dt*.86);o.vz*=Math.exp(-dt*.86);
 o.position.set(l.x,groundHeight(l.x,l.z)+.018,l.z);
 hero.position.copy(o.position);hero.position.y+=.17
}
