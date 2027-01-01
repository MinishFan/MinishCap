'use strict';
// Dungeon state is saved separately from the ephemeral actors. Coordinates at
// a door are cartridge pixels, gameplay coordinates are 16-pixel tiles.
const shrineLabels={shrine:'Entrance hall',d0:'Madderpillar',d1:'Dust hall',d2:'East gallery',
 d3:'Pot bridge',d4:'Twin statues',d5:'West gallery',d6:'Rolling barrel',d7:'Mushroom crossing',
 d8:'Mulldozers',d9:'Statue passage',d10:'Drawbridge',d16:'Four torches',d17:'Big Key',
 d18:'Compass chamber',d20:'Underground river',d21:'River gate',d23:'Sanctum approach',
 d32:'Inside the barrel',dBoss:'Big Green Chuchu'};
for(const [id,m] of Object.entries(shrineRooms))if(id!=='d19')
 rooms[id]=[m.area,m.index,'Deepwood Shrine',((m.floor||'B1')+'  ·  '+shrineLabels[id]).toUpperCase(),6];
function newDungeon(){
 return {flags:{},cleared:{},visited:{},keys:0,barrel:0,angle:160,jar:false,earth:false,boss:false,
  reported:false,elderReported:false,road:{bag:false,bombs:0,spin:false,gate:false,kinstone:false,
   training:false,guardTalk:false,fused:false,boughtBottle:false,progress:45,broken:{},crests:{}},miniboss:false,intro:false,shells:0,pieces:0,rupees:0,objects:{},lily:null}
}
let dungeon=newDungeon(),shrineLayer=1,upperCodes,entrance,entryBlock,shrineClock=0,spinPause=0;
const gust={active:false,charge:0,range:9},fixtures=[],shrineBlocks=[864,865,866,867,868,869];
const flag=n=>!!dungeon.flags[n],setFlag=n=>dungeon.flags[n]=true;
function isShrineRoom(id=room){return id!=='d19'&&!!shrineRooms[id]}
function maxHearts(){
 return 3+Number(!!dungeon.palace?.heart)+Number(!!dungeon.temple?.heart)+Number(!!dungeon.fort?.heart)+
  Number(!!dungeon.flame?.heart)+Number(flag(71))+Number(!!dungeon.town?.librariHeart)+Math.floor(dungeon.pieces/4)
}
// gWalletSizes in itemUtils.c. Each of the three upgrades adds a tier
// regardless of which one was collected first.
function walletCapacity(){
 const upgrades=[dungeon.town?.wallet,dungeon.road.fairyWallet,dungeon.road.ranchWallet];
 return [100,300,500,999][upgrades.filter(Boolean).length]
}
function creditRupees(amount){
 // Older exports could exceed the current tier. Keep that money until
 // it is spent, and only accept pickups that fit the current wallet.
 const balance=dungeon.rupees||0;
 const added=Math.max(0,Math.min(amount,walletCapacity()-balance));
 dungeon.rupees=balance+added;
 return added
}
function inLily(){return room==='castorPath'||room==='h17_4'?castorPads.aboard:isShrineRoom()&&dungeon.lily?.room===room&&dungeon.lily.aboard}
function leaveDungeonRoom(){
 cancelGust();mushroomJar.clear();shrineFight.clear();fixtures.length=0;entryBlock=null;shrineClock=spinPause=0
}
function dungeonGoal(save=true){
 const f=flag;
 stage=dungeon.elderReported?dungeon.road.progress:dungeon.reported?44:dungeon.visited.dBoss?42:f(63)?41:dungeon.visited.d20?40:dungeon.jar?39:dungeon.visited.d6?37:36;
 const task={
 shrine:dungeon.earth?'Leave through the south door':
    dungeon.jar&&f(84)&&!f(79)?'Take the blue warp for the Piece of Heart':
    f(63)?f(74)?'Take the east stairs to the sanctum':'Take the west stairs for treasure':
    dungeon.jar?'Vacuum the webs over the stairs':'Move the center statue',
 d16:f(60)?'Continue north':f(61)?'Unlock the north door':f(77)?'Open the chest between the torches':'Light the four torches',
 d10:!f(50)?'Pull the lever on the east wall':hero.position.z<5&&hero.position.x<14||hero.position.x<5?'Take the north door':'Pull from the east and spring west',
 d6:!f(22)?'Climb the east stairs':!f(21)?'Release the western vine':dungeon.jar?'Find the web inside the barrel':!f(39)?'Leave by the southwest hatch':'Open the east door',
 d32:!f(21)?'Cross to the northwest hatch':dungeon.hole?'Drop through the central hole':dungeon.jar?'Turn the barrel and clear its web':'Walk north or south to roll the barrel',
 d5:!f(41)?'Shift + E for a long mushroom jump':'Spring across to the west passage',
 d3:'Weigh down the switch with the pot',
 d4:!f('twins')?'Move both statues onto the switches':hero.position.x>7&&hero.position.x<10?
    f(39)?'Push a statue out to leave':'Open the Small Key chest':
    f(39)?'Return to the rolling barrel':'Pull a statue clear of the opening',
 d7:!f(47)?'Cross the islands to the southeast':'Climb the stairs to the north',
 d9:f(47)||f(46)&&hero.position.x<9?'Take the north door':
    fixtures.some(o=>o.kind==='statue'&&o.position.x>10)?'Push the left statue onto the switch':'Shift + E pulls the right statue past the switch',
 d8:!f(47)?'Defeat the Mulldozers':!f(48)?'Take the Small Key':'Take the west passage',
 d2:'Explore the west gallery',d1:!f(28)?'Open the south shortcut':!dungeon.jar?'Unlock the west door':'Clear the dust with the Gust Jar',
 d0:!dungeon.miniboss?'Stun the head, then strike the tail':!dungeon.jar?'Open the large chest':
    !f(82)?'Take the south passage for the Piece of Heart':'Return east to the dust hall',
 d20:f(69)||f(65)?'Reach the northwest door':inLily()?'Release F to propel the lily pad':'Use F to draw the lily pad closer',
 d21:!f(68)?'Open the river gate':f(65)?'Take the lily pad west':'Follow the river north',
 d18:!propAt('lily')?'Return upstairs to the gallery':f(65)?'Return to the river':!f(67)?'Place a pot on the switch':
    !inLily()&&hero.position.x<8&&hero.position.z>=8?'Open the Small Key chest':'Ride to the southwest bank',
 d17:!f(63)?'Pull the mushrooms with the Gust Jar':f(62)?'Step into the red warp':'Activate the red warp',
 d23:hero.position.x>=14?'Aim the Gust Jar west across the pool':
    hero.position.x<5?f(74)?'Return upstairs for the east passage':'Push the block and open the chest':
    hero.position.z>=7?'Aim north from the shallow bank':'Reach the door with the Big Key',
 dBoss:!dungeon.boss?'Vacuum the base, then strike the head':!dungeon.earth?'Collect the Earth Element':!f(71)?'Pick up the Heart Container north of the warp':'Return through the warp'
 };
 goal={label:task[room],x:hero.position.x,z:hero.position.z,r:0,auto:false};
 hud();if(save)saveGame()
}
function* dungeonAdvice(){
 const e=terrain.entities.find(e=>e.kind==='ezlo_hint'&&(!e.type||e.type===3));
 if(dungeon.elderReported)note(goal.label);
 else if(dungeon.earth)yield* textPages(E,28,1);
 else if(e)yield* textPages(E,e.msg>>8,e.msg&255);
 else note(goal.label)
}
// The border landing is outside the combat shutter. Keep that landing
// for the walk-in only. A retry must start on the fighting side, even
// after restoring a save made midway through the encounter.
function shrineFightEntry(from){
 const approach={d0:'d1',d8:'d9',dBoss:'d23'}[room];
 if(!approach)return;
 const gate=fixtures.find(o=>o.kind==='bossDoor'||o.kind==='door'&&o.record.type!==131);
 const region=terrain.entities.find(e=>e.kind==='manager'&&e.subtype===30);
 // RegionTriggerManager halves each size, then CheckPlayerInRegion
 // includes the east/south limit. Madderpillar's 157 px becomes 156.
 let {x,y}=gate.record;
 if(room==='d0')x=region.x+(region.type2&0xfffe);
 if(room==='d8')y=region.y+(region.type2>>>16&0xfffe);
 if(room==='dBoss'){
  y-=25;
  // Four movable heart jars can occupy the normal return point.
  x=[0,-16,16,-32,32].map(dx=>x+dx).find(u=>dungeonValid(u/16,y/16))
 }
 if(gate.solid){
  Object.assign(entrance,{x,y});
  if(from===approach){gate.setOpen(1);return gate}
 }
 const p=hero.position,anchor={x:x/16,z:y/16};
 // The tiles behind a closed gate can be perfectly walkable. Check
 // connectivity on the same four-pixel grid used by tap movement.
 if(dungeonValid(p.x,p.z)){
  if(!gate.solid)return;
  const end=route(anchor,p)[0]||anchor;
  if(hypot(p.x-end.x,p.z-end.z)<.26)return
 }
 if(room==='d0'){
  // The old walk-in ended at x=207, one pixel into the pillar.
  // Move only as far as the open lane for this legacy checkpoint.
  const box=propAt('bigChest').record;
  if(p.x*16===207&&p.z*16===88)x=208;
  else if(dungeon.miniboss&&hypot(box.x-p.x*16,box.y-p.z*16)<20){x=box.x;y=box.y+16}
 }
 placeAt(hero,x,y);
 if(!gate.solid)Object.assign(entrance,{x,y})
}
function spawnDungeon(from){
 dungeon.visited[room]=true;
 if(room==='d8'&&(flag(47)||dungeon.cleared.d8)){
  dungeon.cleared.d8=true;setFlag(47);setFlag(83)
 }
 if(room==='d0'&&flag(23))dungeon.miniboss=true;
 upperCodes=new Uint8Array(raw64(terrain.top.collision));
 const p=hero.position;
 if(room==='d1'&&p.z<7.5&&p.x>=12&&p.x<17)shrineLayer=2;
 entrance={x:p.x*16,y:p.z*16,layer:shrineLayer,lily:dungeon.lily&&{...dungeon.lily}};
 buildFixtures();syncFixtures();
 const gate=shrineFightEntry(from);
 shrineFight.spawn();
 // Only latch the trigger Link actually arrived on. Border doors put
 // him 8 px inside the room, already clear of their return strip.
 entryBlock=dungeonThreshold();
 for(const o of fixtures)if(o.kind==='warp'&&o.visible&&distance(o.position)<.32)o.arrival=true;
 return gate
}
function onDeck(x,z){
 if(shrineLayer===1&&shrinePassage(room,x,z))return false;
 return shrineDeck(room,x,z)
}
function deckLayer(x,z){
 const ramp=shrineRamp(room,x,z);
 return (ramp===null?onDeck(x,z):ramp>=.5)?2:1
}
function bridgeHere(x,z){
 return fixtures.some(o=>o.kind==='bridge'&&o.enabled&&abs(o.position.x-x)<o.width/2&&abs(o.position.z-z)<o.depth/2)
}
function shrineMask(c,x,z){
 if(!c)return true;
 const u=x*16&15,v=z*16&15;
 if(c<16)return !(c&(8>>((u>>3)+2*(v>>3))));
 return !(cartridge.playerMasks[cartridge.playerLookup[c-16]??15][v]&(0x8000>>u))
}
function shrineDepth(x,z){
 const t=(onDeck(x,z)?shrineUpper:landTypes)[(z|0)*W+(x|0)];
 if(t!==56&&t!==57&&t!==58&&t!==60&&t!==1207&&t!==1224)return 0;
 // Water is below a deployed bridge or the occupied lily. The lily
 // covers only its own footprint, never the rest of the river.
 const l=dungeon.lily;
 if(bridgeHere(x,z)||inLily()&&hypot(x-l.x,z-l.z)<=1)return 0;
 if(t===60)return 3;
 return t===57||t===1224?2:1
}
function dungeonValid(x,z,ignore=null,enterDeep=false){
 if(x<.15||z<.15||x>W-.15||z>H-.15)return false;
 const i=(z|0)*W+(x|0),upper=onDeck(x,z),type=upper?shrineUpper[i]:landTypes[i];
 if(fixtures.some(o=>o!==ignore&&o.visible&&o.solid&&abs(x-o.position.x)<o.width/2&&abs(z-o.position.z)<o.depth/2))return false;
 if(room==='d32')return x>=2&&x<13&&z>=1&&z<9;
 if(room==='d6'&&x>=9&&x<20&&z>=6&&z<19){
  if((x|0)!==11&&(x|0)!==17)return false;
  return z<9||z>=16
 }
 if(bridgeHere(x,z))return true;
 // The river requires the lily. Only an attempted step may trigger a
 // fall. Route searches, enemies and puzzle objects cannot use the water.
 // Keep a sustained pull on the bank while the leaf comes into reach.
 if(enterDeep&&gust.active&&(type===57||type===1224)&&drawingLily())return false;
 if(type===57)return enterDeep;
 if(type===1224)return enterDeep&&shrineMask(upper?upperCodes[i]:groundCodes[i],x,z);
 if(type===60)return false;
 if(shrineRamp(room,x,z)!==null)return true;
 if(type===784)return false;
 if(upper!==(shrineLayer===2)&&['d5','d2','d1'].includes(room)){
  if(room==='d5'&&z>=3&&z<4&&x>=4&&x<8)return true;
  return false
 }
 if([145,146,157,961,980,119,121,1227].includes(type)||shrineBlocks.includes(type))return true;
 return shrineMask(upper?upperCodes[i]:groundCodes[i],x,z)
}
function dungeonExit(){
 const e=dungeonThreshold();
 if(entryBlock===e)return;
 entryBlock=null;
 return e
}
function dungeonThreshold(x=hero.position.x*16,y=hero.position.z*16){
 if(room==='d32'){
  const a=dungeon.angle,h=terrain.hole;
  if(dungeon.hole&&a>=h.minAngle&&a<=h.maxAngle&&abs(x-h.x)<h.rx&&abs(y-h.y)<h.ry)return h;
  for(const e of terrain.barrelExits){
   if(a<e.minAngle||a>e.maxAngle)continue;
   const [u,v,w,b]=e.rects[(a-e.minAngle)>>3];
   if(x>=u&&x<u+w&&y>=v&&y<v+b)return e
  }
  return
 }
 for(const e of terrain.exits){
  if(e.to==='d32'&&e.state!==dungeon.barrel)continue;
  if(e.rx?abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry:
    e.shape==='BORDER_NORTH'?y<7:e.shape==='BORDER_SOUTH'&&y>H*16-7){
   if(room==='dBoss'&&!dungeon.boss||room==='d23'&&e.to==='dBoss'&&!flag(73))continue;
   return e
  }
 }
 for(const e of terrain.edges){
  if(!!e.water!==!!inLily())continue;
  if((e.side==='N'?y<=6:e.side==='S'?y>=H*16-6:e.side==='W'?x<=6:x>=W*16-6)&&
   (e.side==='N'||e.side==='S'?abs(x-e.x)<8.1:abs(y-e.y)<8.1))return e
 }
}
function* dungeonPass(e,warp=false){
 const from=room,boat=inLily(),going=e.to,layer=e.layer||1;
 if(from==='d32'&&going==='d20'){
  dungeon.lily=null;
  yield motion(hero,[terrain.hole.x,terrain.hole.y]);
  sound(6);yield {duration:.35,step(t){
   hero.rotation.y=t*2*pi;hero.scale.setScalar(1-t);hero.position.y=.04-.38*t
  }}
 }
 if(going==='d32'){dungeon.angle=e.entryAngle;dungeon.barrel=e.state}
 if(from==='d32'&&going==='d6')dungeon.barrel=e.state;
 if(warp){yield motion(hero,[e.x,e.y],1);yield* warpSpin(false)}
 if(boat)dungeon.lily={room:going,x:e.tx/16,z:e.ty/16,aboard:true};
 // Push blocks and loose jars reset on fresh visits. Large puzzle pots
 // and statues still retain their positions across room transitions.
 for(const k of Object.keys(dungeon.objects))if(k.startsWith(from+'.b')||k.startsWith(from+'.j'))delete dungeon.objects[k];
 shrineLayer=layer;
 let shutter;
 yield* fadeTo(going,e.tx,e.ty,()=>{
  hero.rotation.y=pi-(e.direction||0)*pi/4;
  if(isShrineRoom()){
   shrineLayer=deckLayer(hero.position.x,hero.position.z);
   hero.position.y=footing(hero.position.x,hero.position.z)+.04;
   shutter=spawnDungeon(from)
  }else populateJourney();
  if(warp)hero.scale.setScalar(0)
 });
 // The ROM gives border coordinates. Finish walking through the door
 // before the combat shutter drops behind Link.
 if(shutter){
  yield motion(hero,[entrance.x,entrance.y],1.25);
  sound('block');yield {duration:.25,step(t){shutter.setOpen(1-t)}};
  entryBlock=null
 }
 if(warp)yield* warpSpin(true);
 if(from==='dBoss'&&going==='shrineEntry'){
  if(!dungeon.reported){
   yield* textPages(E,28,ops('EzloTalkDWS','EzloMessage')[0][1]);dungeon.reported=true
  }
 }
 journeyGoal()
}
function* warpSpin(arriving){
 sound(6);yield {duration:96/60,step(t){
  hero.rotation.y=8*pi*t;hero.scale.setScalar(arriving?t:1-t);
  hero.position.y=groundHeight(hero.position.x,hero.position.z)+.04+.95*(arriving?1-t:t)
 }};
 hero.scale.setScalar(1);hero.rotation.y=0
}
function* shrineHint(e){
 setFlag(e.flag);yield wait(30);yield* textPages(E,e.msg>>8,e.msg&255);yield wait(30);
 dungeonGoal()
}
function* jumpDown(x,z){
 sound(6);cue(hero,'jump',null,.51);yield motion(hero,[x*16,z*16],1.54,.56);
 shrineLayer=1;dungeonGoal()
}
function updateDungeon(dt){
 const p=hero.position;
 shrineLayer=deckLayer(p.x,p.z);
 if(shrineLayer===2&&room==='d2'&&p.z<8.71&&p.x>=11&&p.x<14&&cos(hero.rotation.y)<-.45)return begin(jumpDown(12.5,5.5));
 if(shrineLayer===2&&room==='d5'&&p.z>15.73&&p.x>=7&&p.x<9&&cos(hero.rotation.y)>.45)return begin(jumpDown(8,18.5));
 if(room==='d32')rotateBarrel(dt);
 if(inLily())driveLily(dt);
 if(gust.active)vacuum(dt);
 if(sequence)return;
 // Let the jar land before a door or warp can unload its room.
 if(thrownRocks.length)return shrineFight.update(dt,gust.active);
 if(checkFixtures())return;
 const exit=dungeonExit();
 if(exit)return begin(dungeonPass(exit));
 for(const e of terrain.entities)if(e.kind==='ezlo_hint'&&!e.type&&!flag(e.flag)&&
    (room!=='shrine'||!shrineIntro)&&(!e.flag2||(e.flag2===1045?flag(21)&&flag(22):flag(e.flag2)))&&
    abs(p.x*16-e.x)<=e.rx&&abs(p.z*16-e.y)<=e.ry)return begin(shrineHint(e));
 shrineFight.update(dt, gust.active)
}
// ItemOnGround kind 2 starts 128 pixels overhead. GravityUpdate moves
// before changing velocity, giving 65 frames down and one 25-frame hop.
function shrineKeyFall(o,frame){
 const t=o.dropFrame=Math.min(frame,90),bounce=t-65;
 const px=t<65?Math.max(0,128-t*(t-1)/32):bounce*(25-bounce)*5/64;
 o.used=t<90;o.float=o.used?0:o.floor+.36;
 o.position.y=o.floor+.36+px/16;o.rotation.y=t*pi/45
}
function animateDungeon(dt){
 shrineClock+=dt;updateShrineArt(dt);
 if(sequence)cancelGust();
 // Re-entering before collection repeats the fall without replaying
 // the fight, closing the doors or locking the player in a cutscene.
 if(room==='d8'&&!sequence){
  const key=propAt('key');
  if(key.visible&&key.used)shrineKeyFall(key,key.dropFrame+dt*60)
 }
 for(const o of fixtures)if(o.visible&&o.float){
  o.rotation.y+=dt*1.7;o.position.y=o.float+.12*sin(shrineClock*3)
 }
}
function shrineEvent(name,actor){
 if(sequence)return;
 begin(shrineSequence(name,actor))
}
function* shrineSequence(name,actor){
 if(name==='death'){
  enemyLife.revive();
  yield wait(35);hp=maxHearts();hurt=1;shrineLayer=entrance.layer;
  dungeon.lily=entrance.lily&&{...entrance.lily};
  yield* fadeTo(room,entrance.x,entrance.y,()=>spawnDungeon())
 }else if(name==='intro'){
  dungeon.intro=true;yield* shrineFight.intro()
 }else if(name==='miniboss'){
  dungeon.miniboss=true;setFlag(23);yield wait(30);sound(2);
  syncFixtures();shrineFightEntry()
 }else if(name==='clear'){
  dungeon.cleared[room]=true;
  if(room==='d8'){
   const key=propAt('key'),secret=terrain.entities.find(e=>e.kind==='manager'&&e.subtype===46);
   setFlag(secret.flag);syncFixtures();
   if(!flag(key.record.flag2)){
    yield wait((secret.type2>>8)&255);
    setFlag(secret.flag2);sound(3);syncFixtures();
    yield {duration:90/60,step(t){shrineKeyFall(key,t*90)}}
   }
  }
 }else if(name==='boss'){
  yield* shrineFight.defeat();dungeon.boss=true;
  yield wait(60);
  const el=fixtures.find(o=>o.kind==='element');
  soundtrack.cue(soundtrack.element);el.visible=true;el.float=0;aim=el;
  yield {duration:184/60,step(t){el.position.y=12-11.5*t;el.rotation.y=t*4*pi}};
  el.float=.5;aim=null;syncFixtures()
 }else if(name==='element'){
  actor.visible=false;yield* item(64,'EarthElement');dungeon.earth=true;setFlag(16386);syncFixtures();
  soundtrack.cue(soundtrack.track(room))
 }
 dungeonGoal()
}
function* shrineElementLight(gift,fire=false){
 yield wait(45);
 const glow=new T.PointLight(fire?0xff6912:0x87ff9a,0,9);gift.add(glow);
 const ring=group(hero);
 const sparks=Array.from({length:12},(_,i)=>asset(fire?'FireElement':'EarthElement',ring,0,0,.14,0));
 yield {duration:420/60,step(t){
  const k=sin(pi*t);glow.intensity=8*k;
  gift.rotation.y=pi*6*t;
  for(let i=0;i<sparks.length;i++){
   const a=pi*(i/6+4*t);
   sparks[i].visible=k>.04;
   sparks[i].position.set(k*2.7*sin(a),2.1+.65*sin(3*a),k*2.7*cos(a))
  }
 }};
 ring.removeFromParent();glow.removeFromParent()
}
