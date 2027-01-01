'use strict';
Object.assign(cartridge.rooms,flameROM.rooms);
for(const [id,m] of Object.entries(flameROM.rooms)){
 const floor=flameROM.minimap[id].floor;
 roadRooms[id]=[id==='gleerok'?'Gleerok':'Cave of Flames',floor+' • MT. CRENEL',6];
 rooms[id]=[m.area,m.index,...roadRooms[id]]
}
const flames=(()=>{
 const F=flameROM,here=(id=room)=>Object.hasOwn(F.rooms,id),layers={};
 const state=()=>dungeon.flame??={};
 let data,entries,props=[],bolts=[],safePoint,casting=null,outdoor=null;
 function reset(){
  if(data)shrineEffects.length=0;
  vents.clear();charge=pit=null;movingCart=null;windCap.reset();
  if(typeof flameEnemies!=='undefined')flameEnemies.reset();
  gleerok.reset();
  data=outdoor=null;props=[];bolts=[];casting?.removeFromParent();casting=null
 }
 function tiles(id){
  data=state();
  for(const key of ['walls','flags','chests','cleared','filled','visited','hints','blocks'])data[key]??={};
  data.keys??=0;
  data.carts??=structuredClone(F.minecarts);
  data.visited[id]=true;bombCaves.remember(false);
  // The door and the encounter manager read the same clear flag in the
  // ROM. Older saves can have only one of our two representations.
  const flag=flagFor[id];
  if(flag&&(data.cleared[id]||data.flags[flag]))data.cleared[id]=data.flags[flag]=true;
  if(id==='gleerok'&&dungeon.fire)data.boss=true;
  layers[1]={types:landTypes,collision:groundCodes};
  layers[2]={types:new Uint16Array(raw64(terrain.top.types)),collision:new Uint8Array(raw64(terrain.top.collision))};
  entries=F.entities[id].filter(e=>e.kind==='object')
 }
 const index=(x,z)=>(z|0)*W+(x|0),inBounds=(x,z)=>x>=0&&x<W&&z>=0&&z<H;
 const flags=n=>!!data?.flags[n],set=n=>data.flags[n]=true;
 const all=kind=>props.filter(p=>p.kind===kind&&p.visible);
 const by=(kind,addr)=>props.find(p=>p.kind===kind&&(addr===undefined||p.record.addr===addr));
 const entities=n=>entries.filter(e=>e.subtype===n);
 const model=(kind,x,z,e)=>{const o=flameProps.make(kind,x,z,e);props.push(o);return o};
 const fix=(kind,x,z,e,opts)=>{const p=fixture(kind,x,z,e,opts);props.push(p);return p};
 const flagFor={f1:22,f7:34,f21:49};
 // Area 80. The edge is the high-side boundary, [from,to) runs along
 // it. Keep the rendering, tap targets and the actual jump in sync.
 // collision.c and playerUtils.c map 936..939 to north/south/west/east.
 function ledgeDrop(tile,edge,from,to,landing,opts={}){
  const [dx,dz]=[[0,-1],[0,1],[-1,0],[1,0]][tile-936];
  const mid=opts.mid??(from+to)/2,offset=opts.offset??.565;
  const x=dx?edge-dx*offset:mid,z=dz?edge-dz*offset:mid;
  return {tile,edge,from,to,landing,dx,dz,x,z,size:Math.min(1,(to-from)*.94),...opts}
 }
 const north=(...args)=>ledgeDrop(936,...args),south=(...args)=>ledgeDrop(937,...args);
 const west=(...args)=>ledgeDrop(938,...args),east=(...args)=>ledgeDrop(939,...args);
 const caneDrop=west(14,6.5,9,11.5);
 const dropSites={
  f0:[north(12,5,11,8.5),north(12,11,12,8.5,{lava:true,size:0})],
  f1:[caneDrop],
  f4:[east(6,7,8,8.5),east(6,9,10,8.5)],
  f8:[...[5,7,15,17].map(x=>south(7,x,x+1,9.5)),south(10,11,12,12.5,{wind:true})],
  // The Kinstone jump starts just inside the low south rail. Its arc
  // clears both chest poses. The east opening is half a cell wide and
  // also leads Minish Link down from the tunnel to the resizing stone.
  f9:[east(6,10.5,11,8.5,{size:.59,minish:true}),south(13,3,5.5,17,{chest:true,offset:1.26})],
  f16:[east(26,26,27,29.5),north(21,28,29,18.5),
       east(31,22,24,33.5,{mid:22.5,across:22.5}),south(24,30,31,26.5)],
  f17:[south(7,23,24,9.5),south(7,25,25.5,9.5,{size:.59})],
  f19:[east(10,11,12,12.5),east(10,9,10,13.5),east(10,6,8,13.5),
       west(8,6,8,5),south(4,4,5,6.5)],
  f20:[south(4,13,14,6.5,{wind:true}),north(11,7,10,8.5)],
  f23:[south(5,38,39,7.5,{wind:true}),north(10,12,13,6.6),north(10,15,16,6.6),
       east(16,10,12,18.5,{mid:11.5}),north(25,37,40,22.5),
       east(28,17,21,30.5,{mid:20.5}),south(21,25.5,26.5,23.5,{wind:true,across:26})]
 };
 const inCaneArena=()=>room==='f1'&&hero.position.x<caneDrop.edge;
 let movingCart=null,floorLock=null,immune=0,charge,pit,clock=0;
 function under(x,z){
  return room==='f4'&&shrineLayer===1&&(z>=7&&z<10&&x>=15&&x<27||x>=30&&x<33&&z>=3&&z<6)||
   room==='f16'&&tiny&&z>=9&&z<10&&x>=18&&x<24
 }
 function layer(x,z){
  const i=index(x,z),t=layers[2].types[i],b=landTypes[i];
  if(!t||under(x,z))return 1;
  if(room==='gleerok')return 2;
  if(b===784||b===0)return 2;
  if(room==='f6'&&b===961&&t===961)return 2;
  if([135,137,145,146,157,980].includes(b)||b===961&&room!=='f4')return 1;
  if(room==='f16'&&z<14&&x>=19&&x<23&&z>3&&z<5)return 1;
  if(t===940&&b===11)return 1;
  if(t>=161&&t<=170&&b!==784)return 1;
  return 2
 }
 const type=(x,z)=>outdoor?landTypes[index(x,z)]:layers[layer(x,z)].types[index(x,z)];
 function height(x,z){
  if(!inBounds(x,z))return 0;
  if(!here())return groundHeight(x,z);
  if(room==='gleerok')return gleerok.height(x,z)??0;
  if(under(x,z))return 0;
  if(platformAt(x,z))return .03;
  return typeof flameArt==='undefined'?0:flameArt.height(x,z)
 }
 function wall(x,z){
  // Connect both sides of each broken seam, including its concealed partner.
  if(room==='f22'&&z<3&&(x|0)===7||room==='f21'&&z>=10&&(x|0)===7)return 52;
  if(room==='f6'&&x<3&&(z|0)===12||room==='f7'&&x>=12&&(z|0)===12)return 31;
  if(room==='f6'&&z<2&&(x|0)===34||room==='f2'&&z>=10&&(x|0)===34)return 26;
  return 0
 }
 function gateAt(x,z){
  return entries.find(e=>[8,57].includes(e.subtype)&&e.type!==18&&
   abs(x-e.x/16)<(e.subtype===57?1.49:e.type&1?1.05:.51)&&abs(z-e.y/16)<(e.type&1?.51:1.04))
 }
 function passage(x,z){return !!(wall(x,z)||gateAt(x,z))}
 const minish=t=>t>=123&&t<=126||[917,918,919,950,984,985].includes(t);
 const pad=(x,z)=>room+'.'+index(x,z);
 const rail=t=>t>=851&&t<=863;
 function safeLava(x,z){
  return movingCart||windCap.active||platformAt(x,z)||room==='gleerok'&&gleerok.safe(x,z)
 }
 function platformAt(x,z){return props.find(o=>o.kind==='platform'&&o.visible&&!o.inverted&&!o.flipping&&abs(x-o.position.x)<1.07&&abs(z-o.position.z)<1.07)}
 // Both floor styles map to ACT_TILE_25. A seated pillar takes the
 // socket out of play even when the new switch is not solid.
 function openHole(x,z,t=type(x,z)){
  if(outdoor)return outdoor.open(index(x,z));
  if(t!==113&&t!==114||data.filled[pad(x,z)])return false;
  return !entries.some(e=>e.subtype===109&&flags(e.flag)&&index(e.tx/16,e.ty/16)===index(x,z))
 }
 function nav(x,z,target){
  const t=type(x,z);
  // The patterned hole at the south door of f2 spans the entire
  // doorway. Its short hop is part of the route in both directions.
  if(room!=='f2'&&!windCap.active&&openHole(x,z,t)&&charge?.i!==index(x,z))
   return !!target&&index(target.x,target.z)===index(x,z);
  if(t===793)return room==='gleerok'&&data.boss||!!safeLava(x,z);
  if(!windCap.active&&(room==='f8'||room==='f17')&&props.some(o=>o.kind==='roller'&&o.solid&&!o.plug&&!o.stun&&hypot(o.position.x-x,o.position.z-z)<.8))return false;
  return t!==843&&t!==844||windCap.active
 }
 function valid(x,z,ignore=null){
  if(!inBounds(x,z))return false;
  const i=index(x,z),l=layer(x,z),t=layers[l].types[i];
  if(room==='gleerok'){
   const v=gleerok.valid(x,z);if(v!==undefined)return v
  }
  if(!windCap.active&&props.some(o=>o!==ignore&&o.solid&&o.visible&&
   abs(x-o.position.x)<(o.wide||.49)&&abs(z-o.position.z)<(o.deep||.49)&&
   !(under(x,z)&&o.upper)))return false;
  const a=wall(x,z);if(a)return !!data.walls[a];
  if(gateAt(x,z))return true;
  if(room==='f4'&&shrineLayer===1&&z>=7&&z<10&&x>=15&&x<27&&landTypes[i]!==961)return false;
  if(windCap.active&&(
    room==='f19'&&x>=3&&x<6&&z>=4&&z<6||
    room==='f20'&&x>=3&&x<10&&z>=9&&z<11||
    room==='f23'&&x>=37&&x<40&&z>=23&&z<25||
    room==='f23'&&x>=12&&x<16&&z>=14&&z<16))return true;
  if(windCap.active&&[793,843,113,937,938,939,936,112,978].includes(t))return true;
  if(room==='f23'&&data.big&&z<5&&x>=9&&x<13&&t===980)return true;
  if(minish(t))return tiny;
  if(t===113||t===114)return ignore===hero||!openHole(x,z,t);
  if([135,137,145,146,157,961,980,990,115,121,888,987].includes(t)||shrineBlocks.includes(t))return true;
  if(t===793)return true;
  if(t===784||t===0||t>=897&&t<=902||t===911)return false;
  if(rail(t))return !tiny;
  if(t>=936&&t<=940)return false;
  const c=layers[l].collision[i];
  if(tiny&&c>=16)return !(cartridge.playerMasks[cartridge.tinyLookup[c-16]??15][z*16&15]&(0x8000>>(x*16&15)));
  return shrineMask(c,x,z)
 }
 function gate(e){
  const boss=e.subtype===57,locked=!!(e.type&8),side=e.type&1;
  const o=fix(boss?'bossDoor':locked?'lockedDoor':'door',e.x/16,e.y/16,e,{turn:-pi*(e.type&3)/2});
  o.solid=o.visible=!flags(e.flag);o.wide=boss?1.59:side?.48:.76;o.deep=side?.78:.48;
  if(locked||boss)useFixture(o,boss?'Use Big Key':'Use small key',function*(){
   if(boss?!data.big:!data.keys){note(boss?'Find the Big Key':'A small key is needed');sound('block');return}
   if(boss)data.big=false;else data.keys--;
   sound('lift');set(e.flag);yield {duration:.42,step:t=>o.setOpen(t)};
   sync();objective()
  })
 }
 function sync(){
  for(const o of props){
   const f=o.record?.flag;
   if(['door','bossDoor','lockedDoor'].includes(o.kind))o.visible=o.solid=!flags(f);
   if(o.kind==='portal'){o.visible=room!=='f7'||!!data.cleared.f7;o.userData.name=tiny?'Grow':'Shrink'}
   if(o.kind==='chest'||o.kind==='bigChest'){
    const e=o.record,open=!!data.chests[e.paramA];
    o.visible=(!e.condition||flags(e.condition))&&(e.paramA!==38||flags(37));
    o.solid=o.visible;o.setOpen(+open);
    o.userData.name=open?'':'Open chest'
   }
   if(o.kind==='lever'||o.kind==='switch'||o.kind==='track')o.setOpen(+flags(f));
   if(o.kind==='warp')o.visible=f?flags(f):!!dungeon.fire;
   if(o.kind==='bollard')o.visible=o.solid=!flags(46)
  }
 }
 function* unlock(e,o){
  if(data.chests[e.paramA])return;
  face(hero,o);sound('lift');
  yield {duration:.42,step:t=>o.setOpen(t)};
  const n=e.paramB&255;
  data.chests[e.paramA]=true;
  if(n===18)data.cane=true;
  if(n===80)data.map=true;
  if(n===81)data.compass=true;
  if(n===82)data.big=true;
  if(n===83){data.keys++;data.firstKey=true}
  if(n===87||n===88)creditRupees((n===87?50:100));
  // Both storage lists belong to the same 99-piece stack in the USA bag.
  if(n===92&&townFusion.count(e.paramB>>8)<99)(data.kinstones??=[]).push(e.paramB>>8);
  const keys={18:'ItemMagicRod',80:'ItemDungeonMap',81:'ItemCompass',82:'ItemNightmareKey',83:'ItemSmallKey',87:'ItemRupeePurple',88:'ItemRupeeSilver'};
  if(n===92)yield* townFusion.award(e.paramB>>8);
  else yield* item(n,keys[n]);
  sync();objective()
 }
 function chest(e){
  const big=e.type===3,source=entities(12).find(a=>a.type2===e.paramA);
  const x=big?e.paramC/16:e.paramC%64+.5,z=big?e.paramD/16:(e.paramC>>6)+.5;
  const o=fix(big?'bigChest':'chest',x,z,{...e,condition:source?.flag||source?.pointer>>>16});
  useFixture(o,'Open chest',function*(){yield* unlock(e,o)},1.64);
  if(big)o.wide=.88
 }
 // A last hit can land while Link stands on the hidden reward tile.
 // Keep the new chest from sealing his feet inside its collision mask.
 function chestLanding(o){
  if(o?.kind!=='bigChest'||!o.visible)return;
  const p=hero.position,q=o.position;
  if(abs(p.x-q.x)>=o.wide||abs(p.z-q.z)>=.49)return;
  if(valid(p.x,q.z+1.36))return [p.x*16,(q.z+1.36)*16]
 }
 // The west ledge in the map room ends against a wall immediately
 // behind chest 41. Its front is the first clear landing on this line.
 function westLanding(){
  const {x,z}=by('chest').position;
  const front=z+1.5;
  if(valid(x,front)&&nav(x,front))return [x,front]
 }
 function clearRoom(){
  if(!flagFor[room]||data.cleared[room])return;
  data.cleared[room]=true;set(flagFor[room]);sync();
  const focus=by('portal')||by('bigChest'),landing=chestLanding(focus);
  function reveal(){
   sound(3);
   if(focus)burst('chip',...focus.position.toArray(),1.1);
   checkpoint();
   objective()
  }
  if(!landing)return reveal();
  if(sequence){placeAt(hero,...landing);return reveal()}
  focus.visible=focus.solid=false;
  begin((function*(){
   yield motion(hero,landing,1.65);face(hero,focus);sync();reveal()
  })())
 }
 function* hint(n){
  if(data.hints[n])return;
  data.hints[n]=true;yield* textPages(E,11,n);objective()
 }
 function target(){
  if(!data||windCap.active)return null;
  return props.filter(o=>o.visible&&o.userData.name&&(o.userData.talk||o.kind==='pot'&&reachableJar(o))&&
   (!tiny||o.kind==='portal')&&distance(o.position)<(o.range||1.46)&&
   onHeroLevel(o.position.y)&&
   // The chest pillar is within arm's reach through the cart fence.
   (o.kind!=='pillar'||o.userData.approach())
  ).sort((a,b)=>distance(a.position)-distance(b.position))[0]||null
 }
 function portal(){return data&&all('portal').find(o=>distance(o.position)<1.56&&onHeroLevel(o.position.y))}
 function currentAt(x,z){
  return props.find(o=>o.kind==='whirl'&&o.visible&&hypot(x-o.position.x,z-o.position.z)<.68)
 }
 // Keep a single contact lock across walking, Cape jumps and gliding.
 // Leaving a restored current in midair must also re-arm it.
 function takeCurrent(breeze,cape=false){
  if(!breeze)floorLock=null;
  if(!breeze||tiny||breeze===floorLock||roadItems.holding||heldStone)return false;
  if(cape)palaceMotion.releaseCape();
  stopRoll();cancelGust();roadItems.cancel();
  windCap.fill();floorLock=breeze;
  return true
 }
 function catchCape({target,vx:dx,vz:dz}){
  const {x,z}=hero.position;
  if(takeCurrent(currentAt(x,z),true)){
   dest=target;return true
  }
  // Four south-facing arrows cross a two-tile wall. Commit to their
  // normal one-way path only from the marked lane, heading over the lip.
  if(dz<=0)return false;
  const end=landings(x,z,{dx,dz});
  if(!end)return false;
  palaceMotion.releaseCape();
  begin(jumpDown(...end,1,{target:target?.z>end[1]?target:null}));
  return true
 }
 function savePosition(){
  const p=hero.position;
  if(outdoor&&pit&&safePoint)return safePoint;
  // The dragon's lowered neck is temporary. A reload starts with the
  // neck raised, so a save on the bridge needs the dry side of the pool.
  if(room==='gleerok'&&data&&!data.boss&&type(p.x,p.z)===793)return safePoint;
  return here()&&safePoint&&(pit||action?.windDrop||windCap.active||currentAt(p.x,p.z))?safePoint:p
 }
 // Keep a combat retry separate from the exact position in a normal
 // save. These are the landing side of the B1 ledge, the first clear
 // tile inside each bomb seam, and the ROM hole destination on B3.
 function arenaRetry(){
  if(room==='gleerok'&&!data.boss)return [F.hole.tx,F.hole.ty];
  if(!flagFor[room]||data.cleared[room])return;
  if(room==='f1'){
   // Before the west jump Link can still return on foot or by cart.
   // A previous Ezlo warning identifies an older mid-fight save.
   if(inCaneArena()||data.hints[2]&&!data.cane)return [caneDrop.landing*16,120]
  }else if(room==='f7')return [184,200];
  else if(room==='f21')return [120,152]
 }
 function arenaFloor(x,z){
  if(!valid(x,z)||transfer(x,z)||type(x,z)===793)return false;
  const door=by('door');
  // The walkable strip on the far side of the closed west shutter is
  // disconnected from both the fight and its reward.
  if(door?.solid&&x<door.position.x)return false;
  return room!=='f1'||x<caneDrop.edge
 }
 // Both kinds of lethal damage use roadStart. Lava also uses the last
 // safe footing. A size change invalidates both former positions.
 function checkpoint(){
  const retry=arenaRetry();
  if(retry){
   // Neither one-way drop has a portal below it. An old small-size
   // checkpoint there disables combat and the Cane with no way back.
   if(tiny&&(room==='f1'||room==='gleerok')){
    tiny=false;hero.scale.setScalar(1);feet.scale.set(1.84,1.4168,1)
   }
   if(!arenaFloor(hero.position.x,hero.position.z))placeAt(hero,...retry);
   shrineLayer=layer(hero.position.x,hero.position.z)
  }
  safePoint=hero.position.clone();
  // Loading a save in a depression must not make it the next lava
  // or death checkpoint, especially for Minish Link.
  const {x,z}=safePoint;
  // Old saves can already be in the centre of a current on dry ground.
  // Re-arm that current only after Link has walked out of it.
  if(type(x,z)!==793)floorLock=currentAt(x,z);
  if(openHole(x,z)){
   const bank=hopTarget((x|0)+.5,(z|0)+.5,[0,-1],false);
   if(bank)safePoint.set(bank[0],height(...bank)+.04,bank[1])
  }
  roadStart=retry||[safePoint.x*16,safePoint.z*16]
 }
 function portalLanding(o){
  const {x,z}=o.position,dir=o.record.type2&3;
  const u=x+[0,1,0,-1][dir],v=z+[-1,0,1,0][dir];
  if(valid(u,v))return [u*16,v*16];
  if(valid(x,z+1))return [x*16,(z+1)*16]
 }
 function* resizeLink(){
  const o=portal();if(!o)return;
  const p=o.position,start=hero.position.clone(),lip=p.clone().add(new V(0,.39,0));
  const size=hero.scale.x,to=tiny?1:.23;
  cue(hero,'h_jump','idle_bare');sound(6);
  yield {duration:.49,step(t){hero.position.lerpVectors(start,lip,t);hero.position.y+=sin(pi*t)}};
  const ring=group(active,p.x,p.y,p.z);
  for(let i=0;i<8;i++)asset('ItemMagicRod',ring,.8*sin(i*pi/4),.8*cos(i*pi/4),.27,.53);
  yield {duration:1.8,step(t){
   ring.rotation.y=t*4*pi;ring.position.y=p.y+sin(t*pi)*.75;
   hero.rotation.y=t*6*pi;hero.scale.setScalar(size+(to-size)*T.MathUtils.smoothstep(t,.3,.92));
   hero.position.y=lip.y+sin(pi*t)*.99
  }};
  ring.removeFromParent();tiny=!tiny;feet.scale.set(1.84*to,1.4168*to,1);
  yield motion(hero,portalLanding(o),1.3,.33);
  hero.position.y=height(hero.position.x,hero.position.z)+.04;
  release(hero);sync();checkpoint();objective()
 }
 function* victory(){
  data.boss=true;hp=Math.max(1,hp);hud();
  const e=F.reward.gleerok.find(a=>a.subtype===172);
  // script_PlayerGetElement and sub_080A0464 position Link 24 pixels
  // south of the drop. FourElements_Action1 lowers it 1 px per frame.
  const timings=ops('PlayerGetElement','Wait').flat();
  const speeds=ops('PlayerGetElement','SetEntitySpeed').map(a=>a[0]/256);
  const frames=ops('PlayerGetElement','WalkNorth')[0][0];
  soundtrack.cue(null);yield wait(timings[0]);soundtrack.cue(soundtrack.element);
  yield motion(hero,[e.x,e.y+24],speeds[0]);
  hero.rotation.y=pi;yield wait(timings[1]);
  const el=drop(e,'element','FireElement'),q=el.position;
  sound(3);aim={position:new V(q.x,0,q.z)};
  yield {duration:184/60,step(t){q.y=(192-184*t)/16;el.rotation.y=pi*4*t}};
  yield {...wait(timings[2]),step(t){q.y=[7,8,9,10,11,10,9,8][Math.floor(t*timings[2]/8)%8]/16}};
  aim=null;yield motion(hero,[e.x,e.y+24-speeds[1]*frames],speeds[1]);
  yield* take(el);
 }
 function drop(e,kind,key){
  const o=asset(key,active,e.x/16,e.y/16,kind==='element'?1.36:.82,.45);
  Object.assign(o,{record:e,kind,floatScale:o.scale.x});props.push(o);
  if(kind==='element'){
   o.rotation.x=-.79;
   const glow=new T.PointLight(0xff7621,1.5,4);o.add(glow)
  }
  useFixture(o,kind==='element'?'Take Fire Element':'Take Heart Container',take);return o
 }
 function* take(o){
  o.visible=false;
  if(o.kind==='heart'){
   data.heart=true;yield* reward(98)
  }else{
   yield* item(65,'FireElement');dungeon.fire=true;data.fire=true;
   rewardRoom();sync()
  }
  objective()
 }
 function rewardRoom(){
  if(!data.boss)return;
  if(!dungeon.fire){
   if(!by('element'))drop(F.reward.gleerok.find(e=>e.subtype===172),'element','FireElement');
   return
  }
  for(const e of F.cleared.gleerok){
   if(e.subtype===71&&!data.heart&&!by('heart'))drop(e,'heart','ItemHeartContainer');
   if(e.subtype===52&&!by('warp'))warp(e)
  }
 }
 function warp(e){
  const o=fix('warp',e.x/16,e.y/16,{...e,flag:room==='gleerok'?0:room==='flames'?(e.type?53:21):e.flag},{red:!!e.type});
  useFixture(o,'Warp',function*(){
   const to=room==='flames'?(e.type?'f23':'f0'):'flames',exit=F.entities[to].find(p=>p.subtype===52&&p.type===e.type);
   sound(6);yield {duration:.56,step(t){hero.rotation.y=pi*4*t;hero.position.y=o.position.y+t*t*2}};
   yield* visit(to,exit?.x??136,(exit?.y??136)+16,2)
  })
 }
 function hurtPlayer(amount=1,source){
  if(sequence||hurt>0||rolling||!data||windCap.active||hp<=0)return false;
  roadItems.cancel();cancelGust();hurt=1.5;takeHeartDamage(amount);
  sound('linkHurt');cue(hero,'dmg_b');
  if(source){
   const p=hero.position,a=Math.atan2(p.x-source.x,p.z-source.z);
   for(let i=0;i<5;i++){
    const x=p.x+sin(a)*.12,z=p.z+cos(a)*.12;
    if(!valid(x,z)||type(x,z)===793)break;p.x=x;p.z=z
   }
  }
  hud();
  if(!hp)begin((function*(){
   enemyLife.revive();
   const [x,y]=roadStart;
   yield wait(35);hp=maxHearts();hurt=1;hero.visible=true;
   yield* visit(room,x,y,2)
  })());
  return true
 }
 function objective(save=true){
  const x=hero.position.x,z=hero.position.z;
  let n=Math.max(60,dungeon.road.progress||0);
  const mark=(label,x,z)=>goal={label,x,z,auto:false,r:0};
  if(flags(49)||data.compass)n=Math.max(n,61);
  if(data.firstKey)n=Math.max(n,62);
  if(data.cane)n=Math.max(n,63);
  if(data.visited.f16)n=Math.max(n,64);
  if(data.big||flags(54))n=Math.max(n,65);
  if(data.visited.gleerok)n=Math.max(n,66);
  if(dungeon.fire)n=Math.max(n,dungeon.road.progress,67);
  switch(room){
   case 'flames':if(dungeon.fire)mark('Return to Melari’s Mines',8.5,12.5);else if(flags(53))mark('Use the red warp',10.5,7.5);else if(flags(21))mark('Use the blue warp',6.5,7.5);else if(flags(49))mark('Return to the lower mines',8.5,1);else mark('Search the east chamber',16,6.5);break;
   case 'f22':mark(data.walls[52]?'Go north':'Bomb the cracked north wall',7.5,2.5);break;
   case 'f21':if(!flags(49))mark('Flip the armored beetles',7.5,6.5);else if(!data.compass)mark('Open the compass chest',7.5,6.5);else mark('Follow the west passage',1,5.5);break;
   case 'f5':mark('Take the stairs down',8.5,1.5);break;
   case 'f4':if(data.firstKey&&!flags(29))mark('Unlock the east gate',42.5,3.5);else if(flags(29)&&!flags(28))mark('Strike the rail switch',23.5,5.5);else mark('Ride the mine cart',47.5,6.5);break;
   case 'f6':
    if(tiny)mark('Follow the Minish tunnels south',34.5,16);
    else if(z<8&&x>=31)mark(flags(60)?'Return to the north gallery':'Take the Piece of Heart',flags(60)?34.5:37.5,flags(60)?.5:4.75);
    else if(z<8)mark('Take the north passage',8.5,.5);
    else if(data.firstKey)mark('Ride back to the lock',35.5,13.5);
    else mark('Search the cracked west wall',2.5,12.5);
    break;
   case 'f7':if(tiny)mark('Use the narrow tunnel',14.5,4.5);else mark(flags(34)?'Shrink on the portal • R':'Pull off the iron masks • F',7.5,8.5);break;
   case 'f9':if(tiny)mark('Grow on the portal • R',15.5,10.5);else if(!data.map)mark('Open the map chest',18,3.5);else if(!flags(40))mark('Cross the lava to the switch',5.5,19.5);else mark('Exit west',3,23.5);break;
   case 'f8':
    if(flags(36))mark('Exit north',11.5,.5);
    else if(flags(37))data.firstKey?mark('Step on the door switch',19.5,3.5):mark('Collect the small key',8.5,4.5);
    else if(z>12&&!data.filled['f8.282'])mark('Fill the pit beside the jars',6.5,12.5);
    else if(x<15&&!data.blocks['f8.107'])mark('Jump south from the high ledge',11.5,9.5);
    else mark('Move the pillar into the socket',17.5,4.5);
    break;
   case 'f2':
    if(!data.cane)mark('Cross the rail and enter the north room',38.5,.5);
    else if(!data.chests[24])mark('Flip the mine cart with the Cane',9.5,6.5);
    else mark('Return to the blue warp',8.5,1);
    break;
   case 'f1':
    if(!data.cane&&!inCaneArena())mark('Jump off the west ledge',caneDrop.edge+.125,caneDrop.z);
    else if(!data.cane)mark(flags(22)?'Take the Cane of Pacci':'Defeat the Spiny Chuchus',8,7.5);
    else if(inCaneArena())mark('Continue west',3.5,7.5);
    else if(!data.chests[24])mark('Move the pillar to the socket',16.5,3.5);
    else mark('Ride the cart back',18.5,7.5);
    break;
   case 'f0':
    if(!flags(21))mark('Flip the platform and charge the hole • C',8.5,9.5);
    else if(!flags(20)&&!data.keys)mark('Find the cart to the south',8.5,16);
    else mark('Take the north stairs',8.5,3.5);
    break;
   case 'f16':
    if(z>15)mark('Find the lava basin',41,21.5);
    else if(data.carts[2].room!=='f16'){
     // An older save or a ride followed by a warp can leave the cart
     // downstairs. Only the outdoor entrance returns it to this room.
     if(tiny)mark('Grow on the eastern portal • R',36.5,9.5);
     else if(x<20)mark('Shrink on the western portal • R',4.5,4.5);
     else mark('Return to the entrance and re-enter the cave',26.5,2.5);
    }
    else if(tiny)mark('Follow the low tunnel west',4.5,4.5);
    else if(x<20)mark(data.carts[2].flipped?'Flip the cart with the Cane':flags(43)?'Ride the cart south':'Ride the cart east',15.5,7.5);
    else if(data.carts[2].x<320)mark('Shrink on the eastern portal • R',36.5,9.5);
    else if(!flags(43))mark('Switch the track south',35.5,6.5);
    else mark('Ride the cart south',36.5,4.5);
    break;
   case 'f17':if(!flags(46))mark('Fill the pits and move the pillar',38.5,10.5);else mark('Climb the west steps',24.5,7.5);break;
   case 'f23':
    if(data.big||flags(54))mark('Open the boss door',10.5,2.5);
    else if(data.visited.f20)mark('Ride the thermals to the Big Key',14,10.5);
    else if(x<6)mark('Clear the flames with the Gust Jar',5.5,9.5);
    else if(x<17&&z<8&&!flags(53))mark('Activate the red warp',15.5,6.5);
    else mark('Cross the moving platforms to the north',33.5,.5);
    break;
   case 'f19':
    if(x>15&&z>10)mark('Leave by the high south passage',17.5,14.5);
    else if(z<4)mark('Follow the upper path east',20.5,2.5);
    else if(x<7)mark('Ride the updraft north',4.5,9.5);
    else if(x<10&&z<8)mark('Jump west to the updraft',8.5,7);
    else if(x<10&&z>=9)mark('Jump east above the stairs',9.5,9.5);
    else if(z>=11)mark('Climb the west stairs',10.5,12.5);
    else mark('Charge the west pit with the Cane',12.5,7.5);
    break;
   case 'f20':mark('Glide to the southwest ledge',8.5,11.5);break;
   case 'f18':mark('Drop into the pit',10.5,6);break;
   case 'gleerok':if(!data.boss)mark('Flip Gleerok’s shell • C',12,9.5);else if(!dungeon.fire)mark('Take the Fire Element',12,9);else if(!data.heart)mark('Take the Heart Container',10.5,3.5);else mark('Leave the cave through the warp',12,3.5);break
  }
  stage=dungeon.road.progress=n;hud();if(save)saveGame()
 }
 function collectRupee(o){
  o.visible=false;set(o.record.pointer>>>16);
  creditRupees(1);sound(3);objective()
 }
 function populate(){
  clock=0;charge=pit=null;immune=.2;floorLock=null;
  if(room==='gleerok'){

   gleerok.populate();rewardRoom();sync();checkpoint();return
  }
  for(const e of entries){
   const x=e.x/16,z=e.y/16;
   switch(e.subtype){
    case 0:if(!flags(e.pointer>>>16)){
     const piece=e.type===99,h=height(x,z);
     const o=asset(piece?'ItemHeartPiece':'ItemRupeeGreen',active,x,z,piece?.65:.42,h+.16);
     Object.assign(o,{record:e,kind:piece?'piece':'rupee'});props.push(o);
     if(!piece)itemDrops.trackPickup(o,h,()=>collectRupee(o),()=>!tiny&&!windCap.active)
    }break;
    case 3:flameProps.floorSwitch(fix('switch',x,z,e));break;
    case 5:placeJar(fix('pot',x,z,e));break;
    case 8:if(e.type!==18)gate(e);break;
    case 19:model('track',x,z,e);break;
    case 47:model('lever',x,z,e);break;
    case 51:{
     const o=fix('lockBlock',x,z,e);o.kind='bollard';break
    }
    case 52:warp(e);break;
    case 57:gate(e);break;
    case 94:model('whirl',x,z,e);break;
    case 108:{
     const door=fix('door',x,z,e,{turn:-e.type*pi/2,w:1.26,h:1.44});
     door.kind='cartDoor';door.solid=true;break
    }
    case 109:pillar(e);break
   }
  }
  for(const e of F.entities[room]){
   const x=e.x/16,z=e.y/16;
   if(e.kind==='manager'&&e.subtype===3){
    const o=model('portal',x,z,e);useFixture(o,tiny?'Grow':'Shrink',resizeLink)
   }
   if(e.kind!=='enemy')continue;
   if(e.subtype===4){
    const o=model('roller',x,z,e);
    if(data.filled[e.addr]){
     const [a,b]=data.filled[e.addr];o.position.set(a,height(a,b)-.47,b);o.plug=true
    }else{
     o.solid=true;useFixture(o,'Nudge Rollobite',pushRoller,1.36);
     o.throwRoller=(r,drop)=>roll(o,hero.position.x,hero.position.z,r,drop)
    }
   }
   if(e.subtype===47)pathStart(model('trap',x,z,e),F.traps[room][e.type])
  }
  for(const e of F.tileEntities[room]){
   if(e.type===2||e.type===3){
    chest(e);
    // A type 1 pillar becomes the floor chest when it seats in its socket.
    const source=entities(109).find(a=>a.type===1&&a.tx/16===e.paramC%64+.5&&a.ty/16===(e.paramC>>6)+.5);
    if(source)props.at(-1).record.condition=source.flag
   }
   if(e.type===4&&!data.walls[e.flag]){
    const o=model('wall',e.x/16,e.y/16,e);o.solid=true;o.rotation.y=e.flag===31?pi/2:0
   }
  }
  for(const [i,t] of landTypes.entries()){
   const x=i%W+.5,z=(i/W|0)+.5,b=layers[2].types[i],k=shrineBlocks.includes(b)?b:t;
   if(t===843)vents.set(i,flameArt.floorFire(x,height(x,z)+.08,z,i));
   if(!shrineBlocks.includes(k))continue;
   const o=fix('block',x,z,{i,type:k},{tileType:k,oneWay:true});
   o.solid=true;o.upper=k===b;
   // The fixed blocks over the main cart underpass stay on the deck
   // even when Link loads on the lower path beneath them.
   if(o.upper&&k===869)o.position.y=flameArt.height(x,z);
   o.traverse(m=>{if(m.isMesh&&m.material.emissive)shrineTint(m,k===869?0xff927d:0xffde9d,k===869?0x551529:0x704116)});
   if(k!==869){
    const save=data.blocks[room+'.'+i];
    if(save)placeAt(o,...save,0);else useFixture(registerPush(o),'Push block',shove)
   }
  }
  for(const e of F.platforms[room]){
   const o=model('platform',e.x/16,e.y/16,e);
   o.inverted=!!e.type2;o.position.y=-.12;pathStart(o,e)
  }
  for(const e of data.carts)if(e.room===room){
   const o=model('cart',e.x/16,e.y/16,e);o.solid=true;o.upper=room!=='f16'&&room!=='f17';
   useFixture(o,'Ride cart',rideCart,1.76)
  }
  sync();
  if(flagFor[room]&&data.cleared[room]){
   const landing=chestLanding(by('bigChest'));
   if(landing)placeAt(hero,...landing)
  }
  const p=hero.position;
  // Opening the chest at the old jump endpoint saved Link in tile 916.
  // Only repair blocked positions behind or inside this particular chest.
  if(room==='f9'&&!valid(p.x,p.z)){
   const q=by('chest').position;
   if(abs(p.x-q.x)<.5&&p.z>=q.z-1.5&&p.z<q.z+.5){
    const landing=westLanding();
    if(landing)placeAt(hero,landing[0]*16,landing[1]*16)
   }
  }
  // Old saves can contain a grown Link inside a Minish-only tunnel.
  // Leave legal saves (including tiny Link in that tunnel) untouched.
  if(!tiny&&minish(type(p.x,p.z))&&!valid(p.x,p.z)){
   const landing=all('portal').filter(o=>o.visible)
    .sort((a,b)=>distance(a.position)-distance(b.position)).map(portalLanding).find(Boolean);
   if(landing)placeAt(hero,...landing)
  }
  faceInward();
  checkpoint();
  if(typeof flameEnemies!=='undefined')flameEnemies.populate()
 }
 function* visit(to,x,y,dir=2){
  if(to==='flameGate'){yield* roadPass(F.exits.flames[0]);return}
  cancelGust();stopRoll();shrineLayer=to==='gleerok'?2:1;
  yield* fadeTo(to,x,y,()=>{hero.rotation.y=pi-dir*pi/2;populateJourney()});
  if(to==='gleerok'&&!data.boss&&!data.gleerokIntro)yield* gleerok.intro();
  objective()
 }
 function transfer(x,z){
  const w=wall(x,z);
  if(w&&!data.walls[w])return;
  for(const e of F.exits[room]){
   if(e.rx&&abs(x*16-e.x)<=e.rx&&abs(z*16-e.y)<=e.ry)return [e.to,e.tx,e.ty,e.direction/2];
   if(e.shape==='BORDER_SOUTH'&&z>=H-.44)return [e.to,e.tx===4095?x*16:e.tx,e.ty,2];
   if(e.shape==='BORDER_NORTH_WEST'&&x<21&&z<=.44)return [e.to,x*16,e.ty,0]
  }
  const side=x<.42?'WEST':x>W-.42?'EAST':z<.42?'NORTH':z>H-.42?'SOUTH':'';
  if(!side)return;
  for(const s of F.seams[room]){
   if(s.side!==side)continue;
   const a=x*16+s.dx,b=z*16+s.dy,r=F.rooms[s.to];
   if(side==='NORTH'||side==='SOUTH'){
    if(a>=0&&a<r.w)return [s.to,a,side==='NORTH'?r.h-13:13,side==='NORTH'?0:2]
   }else if(b>=0&&b<r.h)return [s.to,side==='WEST'?r.w-13:13,b,side==='WEST'?3:1]
  }
 }
 function* fall(){
  const e=data.boss?F.clearedHole:F.hole;
  cue(hero,'jump');sound(6);
  yield {duration:.68,step(t){hero.rotation.y=t*4*pi;hero.position.y=sin(t*pi)-t*1.25;hero.scale.setScalar(1-t*.99)}};
  yield* visit(e.to,e.tx,e.ty,2)
 }
 function* shove(o){
  const q=o.position,p=hero.position,x=q.x,z=q.z;
  const [dx,dz]=axis(x-p.x,z-p.z),u=x+dx,v=z+dz;
  // beanstalkSubtask.c sub_0801A9F0. A direction-marked block only
  // moves once, along its arrow. The upper lane in f8 opens northward.
  if(o.kind==='block'){
   const direction=o.record.type;
   if(direction===865&&dz!==-1||direction===866&&dz!==1||
      direction===867&&dx!==-1||direction===868&&dx!==1||
      abs(dx*(z-p.z)-dz*(x-p.x))>.68){sound('block');return}
  }
  if(!valid(u,v,o)||[793,843].includes(type(u,v))||abs(height(u,v)-q.y)>.54){sound('block');return}
  face(hero,o);cue(hero,'push');sound('lift');
  yield {duration:o.kind==='block'?32/60:.36,step(t){q.x=x+dx*t;q.z=z+dz*t}};
  if(o.kind==='pot')dungeon.objects[o.slot]=[u*16,v*16];
  else{data.blocks[room+'.'+o.record.i]=[u*16,v*16];o.userData.name=''}
  release(hero);objective()
 }
 const axis=(dx,dz)=>abs(dx)>abs(dz)?[Math.sign(dx),0]:[0,Math.sign(dz)||1];
 function pillar(e){
  const tx=e.tx/16,tz=e.ty/16;
  if(flags(e.flag)){
   if(e.type===2)model('lever',tx,tz,{flag:e.hitFlag});
   return
  }
  const [x,z]=data.blocks['p'+e.addr]||[e.x/16,e.y/16];
  const o=model('pillar',x,z,e);o.solid=true;
  if(e.type===1)shrineProp('chest',0,0,{parent:o,rise:1.11,w:.94});
  else flameProps.pillarSwitch(o);
  // Capture before begin() clears held inputs, including the touch Pull button.
  useFixture(registerPush(o),'Push or pull',()=>slide(!!keys.shift),1.48);
  o.userData.approach=()=>valid((hero.position.x+o.position.x)/2,(hero.position.z+o.position.z)/2,o);
  o.userData.prompt='Push pillar';o.userData.alternate='Pull';
  function* slide(pull){
   const p=hero.position,q=o.position.clone(),[a,b]=axis(q.x-p.x,q.z-p.z);
   const free=(x,z)=>valid(x,z,o)&&layer(x,z)===e.sourceLayer&&
     ![793,843,135,137,157].includes(type(x,z))&&abs(q.y-height(x,z))<.1&&
     (type(x,z)!==113||data.filled[pad(x,z)]);
   const dir=pull?-1:1;
   const x=q.x+a*dir,z=q.z+b*dir,u=x-a,v=z-b;
   if(abs(a*(q.z-p.z)-b*(q.x-p.x))>.68||!(x===tx&&z===tz)&&!free(x,z)||
      pull&&!free(u,v)){sound('block');return}
   const start=p.clone();face(hero,o);cue(hero,'push');sound('lift');
   yield {duration:32/60,step(t){
    o.position.set(q.x+t*dir*a,q.y,q.z+t*dir*b);
    p.x=start.x+(u-start.x)*t;p.z=start.z+(v-start.z)*t
   }};
   release(hero);data.blocks['p'+e.addr]=[x,z];
   if(x===tx&&z===tz){
    yield {duration:.27,step(t){o.position.y=q.y-1.11*t}};
    set(e.flag);o.visible=o.solid=false;burst('stone',x,q.y,z);
    if(e.type===2)model('lever',tx,tz,{flag:e.hitFlag});
    sync()
   }
   objective()
  }
 }
 function pathStart(o,p){
  o.path=p.path;o.loop=p.loop;o.segment=0;o.frame=0
 }
 function movePath(o,frames){
  if(!o.path.length)return;
  while(frames>0){
   const k=o.path[o.segment],n=Math.min(k.frames-o.frame,frames);
   if(k.dir!==255){
    const step=k.speed*n/4096,a=k.dir*pi/16;
    o.position.x+=sin(a)*step;o.position.z-=cos(a)*step
   }
   frames-=n;o.frame+=n;
   if(o.frame>=k.frames){
    o.frame=0;if(++o.segment>=o.path.length)o.segment=o.loop||0
   }
   if(!k.frames)break
  }
 }
 function animate(dt){
  clock+=dt;immune=Math.max(0,immune-dt);
  const aboard=platformAt(hero.position.x,hero.position.z);
  for(const o of props){
   const p=o.position;
   if(o.kind==='platform'){
    const a=p.x,b=p.z;
    movePath(o,dt*60);
    if(o.flipping){
     o.flipping=Math.max(0,o.flipping-dt*3.1);
     o.pivot.rotation.x=pi*(o.inverted?1-o.flipping:o.flipping);
     p.y=-.12+.55*sin(pi*o.flipping)
    }
    if(o.sunk>0){
     o.sunk-=dt*60;p.y=-.12-Math.min(.81,o.sunk*.035);
     if(o.sunk<=0){p.y=-.12;o.visible=true;o.wobble=0}
     continue
    }
    if(o===aboard){
     const x=hero.position.x+p.x-a,z=hero.position.z+p.z-b;
     if(valid(x,z)){
      hero.position.x=x;hero.position.z=z;
      if(dest?.path?.length){
       // A target on a moving raft follows its deck. Do not drag a
       // destination on the bank or a different raft along with it.
       for(const q of dest.path)if(abs(q.x-a)<1.07&&abs(q.z-b)<1.07){
        q.x+=p.x-a;q.z+=p.z-b
       }
      }
     }
     o.wobble=(o.wobble||0)+dt*60;
     if(o.wobble>.65*o.record.wobbleTime)o.pivot.rotation.z=.065*sin(50*clock);
     if(o.wobble>=o.record.wobbleTime){o.visible=false;o.sunk=o.record.respawnTime;o.pivot.rotation.z=0}
    }else{o.wobble=0;o.pivot.rotation.z=0}
   }
   if(!o.visible)continue;
   if(o.kind==='trap'){
    movePath(o,dt*60);o.rotation.y+=dt*4;
    if(flameEnemies.bladeContact(p)&&onHeroLevel(p.y))hurtPlayer(1,p)
   }
   if(o.kind==='piece'||o.kind==='rupee'&&!itemDrops.carried(o))o.rotation.y+=dt*2.7;
   if(o.kind==='heart'||o.kind==='element'){o.rotation.y+=dt*1.6;p.y=.51+.1*sin(clock*3)}
   if(o.kind==='cart'&&o.flipping){
    o.flipping=Math.max(0,o.flipping-dt*2.7);o.pivot.rotation.z=pi*(o.record.flipped?1-o.flipping:o.flipping);o.pivot.position.y=.6+sin(pi*o.flipping)*.79
   }
   if(o.kind==='roller'&&!o.plug)rollTick(o,dt)
  }
 }
 function* leg(o,points){
  const p=hero.position;
  for(const [x,z] of points){
   const a=o.position.clone(),yaw=Math.atan2(x-a.x,z-a.z);
   hero.rotation.y=o.rotation.y=yaw;
   yield {duration:Math.max(.03,hypot(x-a.x,z-a.z)/26.25),step(t){
    const u=a.x+(x-a.x)*t,v=a.z+(z-a.z)*t;
    const h=room==='f4'||room==='f6'||room==='f2'||room==='f1'?1.17:.06;
    o.position.set(u,h+.026*sin(t*24),v);p.copy(o.position);p.y+=.46;
    for(const door of props)if(door.kind==='cartDoor')door.setOpen(T.MathUtils.smoothstep(3-distance(door.position),0,1.5))
   }}
  }
 }
 // The three ROM cart slots keep their own endpoint and inversion state.
 // Bends are tile centres. Pairs on either side of a border keep the camera
 // and player in the same cart through the room transfer.
 function itinerary(slot){
  if(slot===0)return [['f2',[[9.5,6.5],[41.5,6.5],[41.5,.5]]],['f1',[[18.5,16.5],[18.5,7.5]]]];
  if(slot===1)return [
   ['f4',[[47.5,6.5],[47.5,13.5],[22.5,13.5],[22.5,9.5],[19.5,9.5],...(flags(28)?[[19.5,3.5],[.5,3.5]]:[[19.5,13.5],[.5,13.5]])]],
   ['f6',flags(28)?[[42.5,3.5],[22.5,3.5]]:[[42.5,13.5],[35.5,13.5]]]
  ];
  return flags(43)?[
   ['f16',[[15.5,7.5],[15.5,4.5],[33.5,4.5],[33.5,20.5],[36.5,20.5],[36.5,29.5]]],
   ['f17',[[36.5,.5],[36.5,6.5]]]
  ]:[['f16',[[15.5,7.5],[15.5,4.5],[36.5,4.5]]]]
 }
 function* rideCart(o){
  const e=o.record,slot=data.carts.indexOf(e);
  if(e.flipped){note('Flip the cart with the Cane of Pacci');return}
  let itineraryNow=itinerary(slot);
  const reverse=slot===2?room==='f17'||o.position.x>30:room===itineraryNow.at(-1)[0];
  if(reverse)itineraryNow=itineraryNow.reverse().map(([r,v])=>[r,v.reverse()]);
  // A switched junction connects the two unoccupied ends until the next ride.
  if(slot===2&&room==='f16'&&o.position.x>30&&flags(43)){
   itineraryNow=itinerary(2);itineraryNow[0][1].splice(0,2,[36.5,4.5])
  }
  movingCart=o;cue(hero,'h_jump','idle_bare');
  yield motion(hero,[e.x,e.y],1.6,.85);
  sound('lift');shrineLayer=2;
  for(const [id,path] of itineraryNow){
   if(id!==room){
    const [x,z]=path.shift();
    e.room=id;e.x=x*16;e.y=z*16;
    sceneFor(id,e.x,e.y);populateJourney();
    movingCart=o=by('cart',e.addr);hero.position.y=o.position.y+.45;shrineLayer=2
   }
   yield* leg(o,path)
  }
  e.x=o.position.x*16;e.y=o.position.z*16;
  const [dx,dz]=room==='f6'?[-1.42,0]:room==='f4'?[0,-1.45]:room==='f1'?[0,-1.44]:room==='f2'?[-1.4,0]:room==='f17'?[0,1.45]:[0,1.4];
  movingCart=null;
  for(const gate of all('cartDoor'))gate.setOpen(0);
  const tx=e.x/16+dx,tz=e.y/16+dz;
  yield motion(hero,[tx*16,tz*16],1.55,.61);placeAt(hero,tx*16,tz*16);release(hero);
  checkpoint();
  if(room==='f6'&&!data.hints[57])yield* hint(57);
  objective()
 }
 // Tiles 843 and 844 use the same USA extinguish effect (22) and
 // random drop selector (20). The arena owns its separate upper layer.
 const vents=new Map();
 function extinguish(x,z){
  burst('chip',x,height(x,z)+.32,z,.48);
  itemDrops.spawn(itemDrops.roll(20),x,z)
 }
 function douse(x,z){
  if(room==='gleerok')return gleerok.extinguish(x,z);
  const i=index(x,z),g=vents.get(i);
  if(!g||!g.visible)return false;
  g.visible=false;vents.delete(i);
  landTypes[i]=38;groundCodes[i]=0;
  extinguish(g.position.x,g.position.z);
  return true
 }
 // Check the whole line to the jar. Air crosses a lava gap but cannot
 // pull a pot through a closed door, a wall or a different floor.
 function inDraw(q,ignore){
  const p=hero.position,dx=q.x-p.x,dz=q.z-p.z,r=hypot(dx,dz),a=hero.rotation.y;
  if(r>gust.range||dx*sin(a)+dz*cos(a)<.89*r||!onHeroLevel(height(q.x,q.z)))return false;
  for(let n=.25;n<r-.26;n+=.25){
   const x=p.x+dx*n/r,z=p.z+dz*n/r,t=type(x,z);
   if(t!==793&&t!==113&&t!==114&&(!valid(x,z,ignore)||!onHeroLevel(height(x,z))))return false
  }
  return true
 }
 function wind(dt=0){
  if(gust.captive)return;
  if(rollWind())return;
  jarVacuum.draw(dt,props,inDraw);
  for(const g of vents.values())if(inDraw(g.position))douse(g.position.x,g.position.z)
 }
 function caneAvailable(){
  return !!(dungeon.flame?.cane||dungeon.fire)&&(!tiny||room==='h98_2')&&toolsAvailable()
 }
 function cast(){
  if(darkEnemies.cursed())return;
  if(!caneAvailable()||windCap.active||sequence||movingTool||rolling||slash||heldStone||rockBusy()||roadItems.holding||
     roadItems.charging||roadItems.spinning||windCombat.aiming||gust.active||casting||!$('shade').hidden)return;
  const a=toolHeading(),p=hero.position;
  hero.rotation.y=a;
  // The rod and sword share Link's grip. Only the mesh follows the hand.
  // The bolt takes its position and direction immediately on the cast.
  casting=asset('ItemMagicRod',original.getObjectByName('itemA_L'),0,-.139,.86);
  casting.rotation.x=pi/2;casting.timer=.3;
  cue(hero,'rod_st',null,0,.028);
  const o=flameProps.make('bolt',p.x,p.z);o.position.y=p.y+.48;o.rotation.y=a;
  bolts.push({o,dx:sin(a),dz:cos(a),length:0});sound('spit')
 }
 function animateCharge(dt){
  if(!charge)return;
  const {x,z}=charge.glow.position;
  charge.time-=dt;charge.glow.advance(dt);
  if(charge.time<=0||!openHole(x,z)){charge.glow.removeFromParent();charge=null}
 }
 function fire(dt){
  if(!casting&&!bolts.length)return;
  if(casting){
   casting.timer-=dt;
   const name=hero.animation.name,posing=name==='rod_st'||name==='rod_ed';
   if(casting.timer<=1e-8||!posing||gust.active||flippers.swimming){
    casting.removeFromParent();casting=null;
    if(posing)release(hero)
   }else if(name==='rod_st'&&casting.timer<=14/60){
    // Fit the follow-through into the existing 18-tick cast window.
    cue(hero,'rod_ed',null,14/60,.02)
   }
  }
  for(const b of [...bolts]){
   const p=b.o.position;
   for(let left=dt*14;left>0;left-=.16){
    const n=Math.min(left,.16);p.x+=b.dx*n;p.z+=b.dz*n;b.length+=n;
    if(b.length>10||!inBounds(p.x,p.z)||impact(b.o)){
     // A charged hole took ownership of the shot and its tail.
     if(b.o.parent===active)b.o.removeFromParent();
     bolts.splice(bolts.indexOf(b),1);break
    }
   }
  }
 }
 function impact(bolt){
  const {x,y,z}=bolt.position,floor=y-.48;
  if(fortRoute.here()&&fortEnemies.cane(x,z,floor))return true;
  if(darkCastle.here()){
   if(darkCastle.cane(x,z))return true;
   const o=darkCastle.potAt(x,z);
   if(o&&abs(o.position.y-floor)<.56){flipJar(o);return true}
  }
  if(palace.here()){
   if(palaceEnemies.cane?.(x,z))return true;
   const o=palace.potAt(x,z);
   if(o&&abs(o.position.y-floor)<.56){flipJar(o);return true}
  }
  if(!here()){
   if((room==='h34_20'||townRoute.active())&&townRoute.hitJar(x,z))return true;
   const jar=fixtures.find(o=>o.kind==='pot'&&o.solid&&o.visible&&
    abs(o.position.y-floor)<.56&&hypot(o.position.x-x,o.position.z-z)<.59);
   if(jar){flipJar(jar);return true}
   // Only installed Pacci targets interpret the local tiles as launch
   // sockets. Ordinary rooms have no Cave of Flames layers or flags.
   if(!outdoor)return groundCodes[index(x,z)]===15
  }
  if(room==='gleerok')return gleerok.cane(x,z);
  if(!outdoor)flameEnemies.cane(x,z);
  for(const o of props){
   if(!o.visible||o.flipping||hypot(o.position.x-x,o.position.z-z)>(o.kind==='platform'?1:.65))continue;
   if(o.kind==='pot'&&o.solid&&abs(o.position.y-floor)<.56){
    flipJar(o);return true
   }
   if(o.kind==='platform'){
    if(o===platformAt(hero.position.x,hero.position.z))continue;
    o.flipping=1;o.inverted=!o.inverted;sound(6);return true}
   if(o.kind==='cart'){o.record.flipped=!o.record.flipped;o.flipping=1;sound(6);objective();return true}
   if(o.kind==='roller'&&!o.plug){o.stun=5;return true}
  }
  const t=type(x,z);
  if(openHole(x,z,t)&&abs(height(x,z)-floor)<.56){
   charge?.glow.removeFromParent();
   const glow=flameProps.orbit(bolt,(x|0)+.5,(z|0)+.5);
   charge={glow,i:index(x,z),time:8};sound(6);return true
  }
  if(outdoor)return groundCodes[index(x,z)]===15;
  return ![113,114,793,843].includes(t)&&layers[layer(x,z)].collision[index(x,z)]===15&&!minish(t)
 }
 function enteringHole(){
  const p=hero.position;
  return (here()||!!outdoor)&&!windCap.active&&openHole(p.x,p.z)
 }
 const hopKeys={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]};
 const moveKeys=[...Object.keys(hopKeys),'arrowup','arrowleft','arrowdown','arrowright'];
 function aimJump(dir){
  pit.out=dir;
  hero.rotation.y=Math.atan2(dir[0],dir[1])
 }
 function pitKey(key){
  if(!pit||pit.jumping)return;
  const dir={arrowup:'w',arrowleft:'a',arrowdown:'s',arrowright:'d'}[key]||key;
  if(pit.charged){
   if(hopKeys[dir])aimJump(hopKeys[dir]);
   return
  }
  pit.out=hopKeys[dir]||pit.heading;pit.walkTo=null
 }
 function pitTap(target){
  if(!pit||pit.jumping||index(target.x,target.z)===pit.i)return;
  const dir=axis(target.x-pit.x,target.z-pit.z);
  if(pit.charged)return aimJump(dir);
  pit.out=dir;
  pit.walkTo=new V(target.x,0,target.z)
 }
 function hopTarget(u,v,[dx,dz],high){
  if(outdoor)return outdoor.target(u,v,[dx,dz],high);
  const level=height(u,v);
  // A Pacci launch can clear a two-tile wall only from the low side
  // of a matching one-way lip. Check the real landing on this row.
  if(high){
   const lip=dx===1?938:dx===-1?939:dz===1?936:937;
   if(groundCodes[index(u+dx,v+dz)]&&type(u+2*dx,v+2*dz)===lip){
    const x=u+3*dx,z=v+3*dz;
    // playerUtils.c sub_0807A2F8 requires a clear upper collision byte.
    // The f16 north parapet (969, mask 3) is not a landing.
    if(!layers[2].collision[index(x,z)]&&valid(x,z)&&height(x,z)>level+.5)return [x,z]
   }
  }
  // Prefer one dry step in the requested direction. In the four-hole
  // bridge, the nearest bank may be across several adjacent open holes.
  let fire;
  // Only an ordinary escape hop may choose a different bank. If a
  // charged jump is aimed into a wall, rise and return to the same hole.
  const directions=high?[[dx,dz]]:[[dx,dz],[-dx,-dz],[-dz,dx],[dz,-dx]];
  for(const [a,b] of directions){
   for(let n=1;n<=4;n++){
    const x=u+a*n,z=v+b*n,t=type(x,z);
    if(openHole(x,z,t))continue;
    if(valid(x,z)&&abs(height(x,z)-level)<.55&&![793,961,157,980].includes(t)){
     if(t!==843)return [x,z];
     fire??=[x,z]
    }
    break
   }
  }
  return fire??(high?[u,v]:undefined)
 }
 function* smallHole(target){
  const p=hero.position,start=p.clone(),u=(p.x|0)+.5,v=(p.z|0)+.5;
  const i=index(u,v),charged=charge?.i===i,heading=axis(sin(hero.rotation.y),cos(hero.rotation.y));
  pit={x:u,z:v,i,charged,heading};
  if(target&&!charged){
   pitTap(target);
   if(pit.walkTo){
    const next=target.path?.findLast(q=>index(q.x,q.z)!==i);
    if(next)pit.out=axis(next.x-u,next.z-v)
   }
  }
  const glow=charged?charge.glow:null;
  if(charged){charge=null;aimJump(heading)}
  casting?.removeFromParent();casting=null;
  cancelGust();stopRoll();holding=false;hero.visible=true;
  // Use a shallower pose by the blue warp's foreground railing.
  const bottom=new V(u,height(u,v)-(type(u,v+1)===949?.49:.83),v+.125);
  cue(hero,'fall_batabata');
  yield {duration:.21,step(t,dt){p.lerpVectors(start,bottom,t);p.y+=.16*sin(pi*t);glow?.advance(dt)}};
  cue(hero,'idle_bare');
  if(charged){
   sound(6);
   yield {duration:40/60,step(t,dt){
    p.y=bottom.y+.09*sin(t*pi*6)*t;glow.advance(dt,t)
   }};
   glow.removeFromParent()
  }else{
   if(!pit.out&&!moveKeys.some(gameControls.stillHeld))note('Press a key or tap outside to jump out');
   while(!pit.out){
    if(dest){pitTap(dest);dest=null}
    const held=moveKeys.find(gameControls.stillHeld);
    if(held)pitKey(held);
    if(!pit.out)yield wait(1)
   }
  }
  pit.jumping=true;
  const [x,z]=hopTarget(u,v,pit.out||heading,charged)??[safePoint.x,safePoint.z];
  const end=new V(x,height(x,z)+.04,z),duration=charged?.73:.36;
  if(!charged)hero.rotation.y=Math.atan2(x-u,z-v);
  cue(hero,'h_jump','land',duration);sound(6);
  yield {duration,step(t){
   p.lerpVectors(bottom,end,t);p.y+=4*(charged?2.65:1.04)*t*(1-t)
  }};
  const walkTo=pit.walkTo;
  pit=null;p.copy(end);if(!outdoor)shrineLayer=layer(x,z);cue(hero,'land');
  if(x===u&&z===v)return;
  if(type(x,z)!==843&&!currentAt(x,z))safePoint.copy(p);
  if(outdoor)journeyGoal(charged);else objective(charged);
  return {walkTo}
 }
 // Rollobite_OnGrabbed starts at 60 resistance. Keep the draw on the
 // room actor so leaving or restoring a room cannot duplicate a ball.
 function rollWind(){
  if(room!=='f8'&&room!=='f17')return false;
  const held=props.find(o=>o.kind==='roller'&&o.suction);
  if(held){
   // Only releaseGust calls wind with suction off. A cancelled action
   // (damage, pause, disconnect) is put back in rollTick instead.
   if(!gust.active)endDraw(held,true);
   return true
  }
  if(!gust.active||tiny||jarVacuum.active)return false;
  const o=all('roller').filter(o=>o.stun&&!o.plug&&!o.moving&&o!==heldStone?.o&&inDraw(o.position,o))
   .sort((a,b)=>distance(a.position)-distance(b.position))[0];
  if(!o)return false;
  o.suction={start:o.position.clone(),resistance:60,speed:0,attached:false};
  o.userData.name='';o.solid=false;
  return true
 }
 function endDraw(o,launch){
  const s=o.suction;
  o.suction=null;o.pivot.position.x=0;o.pivot.scale.setScalar(1);
  o.stun=180/60;o.userData.name='Lift Rollobite';
  if(launch&&s.attached){
   roll(o,hero.position.x,hero.position.z,null,false,'jar');
   if(o.moving)return
  }
  o.position.copy(s.start)
 }
 function drawRoller(o,dt){
  const s=o.suction;
  if(!gust.active||!s.attached&&!inDraw(s.start,o))return endDraw(o,false);
  const strength=gust.charge>=4?3:gust.charge>=2?2:1;
  if(s.resistance>0){
   s.resistance-=60*dt*strength;
   o.pivot.position.x=.125*sin(s.resistance*pi/2);
   return
  }
  o.pivot.position.x=0;
  const lip=gust.tool.localToWorld(new V(0,cache.GustJar.size.y,0));
  lip.y-=o.pivot.position.y;
  // physics.c accelerates by 0x40 per charge level, up to 5 px/tick.
  s.speed=Math.min(5,s.speed+.25*strength*60*dt);
  const r=o.position.distanceTo(lip),step=s.speed*60*dt/16;
  if(!s.attached&&r>step+.25){
   o.position.lerp(lip,step/r);o.pivot.rotation.x+=step*2;return
  }
  if(!s.attached){sound('lift');s.attached=true}
  o.position.copy(lip);o.pivot.scale.setScalar(.68)
 }
 function roll(o,x,z,carry=null,drop=false,mode='strike'){
  if(o.plug||o.moving||o.suction||heldStone?.o===o)return;
  const jar=mode==='jar',launch=carry||jar;
  const start=o.position.clone(),[dx,dz]=launch||start.x===x&&start.z===z?
   axis(sin(hero.rotation.y),cos(hero.rotation.y)):axis(start.x-x,start.z-z);
  const sx=Math.floor(launch?x:start.x)+.5,sz=Math.floor(launch?z:start.z)+.5;
  const base=height(sx,sz);
  const curl=!o.stun&&!carry&&mode==='strike';
  o.stun=180/60;o.pivot.position.x=o.pivot.position.z=0;
  // Resolve the destination before moving. A rejected hit must not leave
  // a half-tile offset or let two simultaneous blows occupy the same pit.
  let tx=sx,tz=sz,hole=false;
  // The first hit curls in place. E retains its one-tile nudge.
  // playerItemGustBig.c launches the captured actor at 4 px/tick for 86 ticks.
  const reach=drop||curl?0:jar?Math.floor(86*4/16):carry?4:1;
  for(let n=1;n<=reach;n++){
   const a=sx+n*dx,b=sz+n*dz,t=type(a,b);
   if(!inBounds(a,b)||abs(height(a,b)-base)>.2||t===793||
      props.some(q=>q!==o&&(q.moving?.tx===a&&q.moving.tz===b||
       q.kind==='roller'&&!q.plug&&index(q.position.x,q.position.z)===index(a,b))))break;
   // The patterned socket in Tompa's Doom belongs to the lever pillar.
   if(entities(109).some(e=>e.tx===a*16&&e.ty===b*16))break;
   hole=t===113&&!data.filled[pad(a,b)];
   if(!hole&&!valid(a,b,o))break;
   tx=a;tz=b;
   if(hole)break
  }
  const span=hypot(tx-sx,tz-sz);
  if(jar&&!span)return;
  o.userData.name='';
  o.moving={start,tx,tz,base,hole,age:0,carry,dx,dz,span,curl,duration:jar?span*16/240:carry?.29+span*.064:.21};
  if(carry&&!drop)sound('throwStone')
 }
 // eslint-disable-next-line require-yield -- The interaction runner expects an iterator even when the roller starts moving immediately.
 function* pushRoller(o){
  if(o.moving||o.plug||o.suction||gust.active||slash||heldStone||rockBusy())return;
  if(!o.stun){roll(o,hero.position.x,hero.position.z,null,false,'push');return}
  o.solid=false;o.userData.name='';
  const shade=o.children.find(c=>c.material===shadeMat);
  active.add(shade);
  liftObject(o,shade)
 }
 function rollTick(o,dt){
  const p=o.position,b=o.moving;
  if(heldStone?.o===o)return;
  if(o.suction)return drawRoller(o,dt);
  if(!b){
   o.stun=Math.max(0,(o.stun||0)-dt);
   o.pivot.position.x=o.pivot.position.z=0;
   if(!o.stun){
    // Keep the idle shuffle inside the spawn tile. The chest one tile
    // east of the throwing lane must never steal the roller prompt.
    const phase=clock+(o.record.addr&255)/16;
    const [dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][Math.floor(phase/2)%4];
    const d=.22*Math.max(0,sin(phase*pi));
    o.pivot.position.x=dx*d;o.pivot.position.z=dz*d;
    if(distance(p)>.74)o.solid=true
   }
   o.userData.name=o.stun?'Lift Rollobite':'Nudge Rollobite';
   o.pivot.rotation.x=o.stun?pi:sin(clock*3)*.17;
   if(!o.stun&&distance(p)<.77&&onHeroLevel(p.y))hurtPlayer(1,p);
   return
  }
  const t=Math.min(1,(b.age+=dt)/b.duration);
  p.set(b.start.x+(b.tx-b.start.x)*t,b.start.y+(b.base-b.start.y)*t+
        (b.carry?.66:.23)*sin(pi*t)-(b.hole?.47:0)*t*t,b.start.z+(b.tz-b.start.z)*t);
  o.pivot.rotation.set(b.curl?pi*t:pi+b.dz*b.span*pi*t,0,-b.dx*b.span*pi*t);
  if(b.carry)rockShadow(b.carry.shade,p,b.base);
  if(t<1)return;
  o.moving=null;
  o.pivot.rotation.set(pi,0,0);
  if(b.carry){
   const shade=b.carry.shade;
   shade.position.set(0,.062,0);shade.scale.set(1.12,.86,1);o.add(shade)
  }
  if(!b.hole){o.solid=!b.curl;o.userData.name='Lift Rollobite';return}
  o.plug=true;o.solid=false;
  data.filled[o.record.addr]=[b.tx,b.tz];data.filled[pad(b.tx,b.tz)]=true;
  sound('lift');
  objective()
 }
 function strike(x,z,radius,radial=false,bomb=false){
  if(room==='gleerok')return gleerok.strike(x,z,radius,bomb);
  flameEnemies.strike(x,z,radius,radial,bomb);
  for(const g of vents.values()){
   const q=g.position,dx=q.x-x,dz=q.z-z,r=hypot(dx,dz);
   if(r>radius||!radial&&dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)<r*.38||abs(q.y-height(x,z))>.77)continue;
   douse(q.x,q.z)
  }
  for(const o of props){
   if(!o.visible||!['lever','pot','roller'].includes(o.kind))continue;
   const p=o.position,dx=p.x-x,dz=p.z-z,r=hypot(dx,dz);
   if(r>radius||!radial&&dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)<r*.38||abs(p.y-height(x,z))>.77)continue;
   if(o.kind==='pot'&&o.solid)breakJar(o,p.x,p.y,p.z,true);
   if(o.kind==='roller')roll(o,x,z);
   if(o.kind==='lever'&&(!o.last||clock-o.last>.4)){
    const f=o.record.flag;o.last=clock;data.flags[f]=!flags(f);sound('lift');sync();objective()
   }
  }
 }
 function blast(x,z,radius){
  for(const o of all('wall')){
   if(hypot(o.position.x-x,o.position.z-z)>radius+.18)continue;
   o.visible=o.solid=false;data.walls[o.record.flag]=true;
   burst('stone',...o.position.toArray(),1.42);sound(3);bombCaves.remember();objective()
  }
  strike(x,z,radius,true,true)
 }
 function* jumpDown(x,z,lift=2.1,windDrop=null){
  // Interpolate between the two floors. Sampling the wall underneath
  // mid-flight would pull Link down through the lid of an open chest.
  const p=hero.position,start=p.clone(),end=new V(x,height(x,z)+(windDrop?1.5:.04),z);
  hero.rotation.y=Math.atan2(x-start.x,z-start.z);
  cue(hero,'h_jump','idle_bare');
  yield {windDrop,duration:hypot(x-start.x,z-start.z)*16/(1.65*60),step(t){
   p.lerpVectors(start,end,t);p.y+=4*lift*t*(1-t)
  }};
  if(windDrop&&takeCurrent(currentAt(x,z))){
   shrineLayer=layer(x,z);return {walkTo:windDrop.target}
  }
  placeAt(hero,x*16,z*16);shrineLayer=1;release(hero);
  if(inCaneArena()&&!data.cleared.f1){checkpoint();objective()}
  else if(inCaneArena()||room==='f19')objective(false)
 }
 // A restored checkpoint right on a lip must wait for new input before
 // taking the jump again. This applies to both lava recovery and revival.
 function faceInward(){
  const p=hero.position;
  if(landings(p.x,p.z))hero.rotation.y+=pi
 }
 function* coolOff(){
  const p=hero.position;
  burst('chip',p.x,p.y,p.z,.8);sound('linkHurt');cancelGust();stopRoll();
  cue(hero,'dmg_b');
  yield {duration:.38,step(t){p.y=.66*sin(pi*t)-.87*t}};
  p.copy(safePoint);floorLock=currentAt(p.x,p.z);hero.visible=true;hurt=1.5;takeHeartDamage(1);
  if(hp<=0){enemyLife.revive();hp=maxHearts();yield* visit(room,...roadStart)}
  else faceInward();
  hud()
 }
 function landings(x,z,cape){
  const sites=dropSites[room];
  if(!sites||rolling||gust.active||windCap.active||layer(x,z)!==2)return;
  for(const d of sites){
   if(tiny&&!d.minish||cape&&!d.wind)continue;
   const {edge,from,to,dx,dz,landing}=d;
   const lane=dx?z:x,back=dx?(edge-x)*dx:(edge-z)*dz;
   if(lane<from||lane>=to||back<0||back>(d.chest?1.62:1.04))continue;
   // Check both the approach mask and the original high-side lip.
   const lip=index(dx?edge+dx*.5:x,dz?edge+dz*.5:z);
   if(layers[2].types[lip]!==d.tile||!valid(x,z))continue;
   const nearEdge=back<=(d.chest?1.04:.54);
   if(cape){
    // The Cape moves in 1/256-pixel steps. Check the attempted step at
    // the wall and the projected path, so a diagonal miss stays a miss.
    if(back>cape.dz/(256*16)||!currentAt(x+(landing-z)*cape.dx/cape.dz,landing))continue
   }else if(dest){
    const along=dx?dest.z:dest.x;
    const past=dx?(dest.x-edge)*dx:(dest.z-edge)*dz;
    const onArrow=d.size&&hypot(dest.x-d.x,dest.z-d.z)<.51&&distance(dest)<.27;
    const aimed=along>=from&&along<to&&past>=-(d.chest?1:.35);
    if(!onArrow&&!(nearEdge&&(aimed||d===caneDrop&&past>2)))continue
   }else{
    const pressed=dx<0?keys.a||keys.arrowleft:dx>0?keys.d||keys.arrowright:
     dz<0?keys.w||keys.arrowup:keys.s||keys.arrowdown;
    if(!nearEdge||(!pressed&&!d.wind&&!d.lava)||dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)<.45)continue
   }
   if(d.chest){
    const end=westLanding();if(end)return [...end,1.9];
    continue
   }
   const across=d.across??lane,u=dx?landing:across,v=dz?landing:across;
   if(!valid(u,v)||type(u,v)===843)continue;
   if(type(u,v)===793&&!d.lava&&!(d.wind&&currentAt(u,v)))continue;
   return [u,v]
  }
 }
 function tryDrop(){
  if(rolling||roadItems.spinning||roadItems.holding||gust.active)return false;
  const end=landings(hero.position.x,hero.position.z);
  if(!end)return false;
  begin(jumpDown(...end));return true
 }
 function update(dt){
  animate(dt);if(sequence)return;
  const p=hero.position,x=p.x,z=p.z;
  shrineClock+=dt;
  if(gust.active)wind(dt);else if(jarVacuum.active)jarVacuum.release(false);
  if(room==='gleerok'){
   // A restore bypasses visit(). Resume an interrupted entrance once
   // instead of leaving the dragon in its inert intro mode forever.
   if(gleerok.state?.mode==='intro')return begin((function*(){yield* gleerok.intro();objective()})());
   gleerok.update(dt)
  }else flameEnemies.update(dt);
  if(sequence)return;
  if(room==='f4'){
   if(z<7&&x<8||x<6||x>39||z>10)shrineLayer=2;
   if(z>=7&&z<10&&x>8&&x<15||x>=27&&x<36&&z>=7&&z<10)shrineLayer=1
  }else shrineLayer=layer(x,z);
  if(under(x,z)&&room==='f4'&&(x>16&&x<26||z<5.4)||tiny&&minish(type(x,z)))hero.visible=false;
  const t=type(x,z);
  if(room==='f18'&&t>=803&&t<=811)return begin(fall());
  // A new current refills the cap. Hovering over one current cannot
  // keep it full, even through the descent and the landing.
  const breeze=currentAt(x,z);
  takeCurrent(breeze);
  if(windCap.active){
   windCap.advance(dt);
   p.y=windCap.active?windCap.altitude(height(x,z)+.04):height(x,z)+.04;
   if(!windCap.active){
    cue(hero,'land');
    if(!playerStep(x,z))return begin(coolOff())
   }
  }
  if(!windCap.active&&openHole(x,z,t))return begin(tiny?coolOff():smallHole(dest));
  if(!windCap.active&&(t===843||t===844)&&!rolling)hurtPlayer();
  if(!windCap.active&&!(room==='gleerok'&&data.boss)&&t===793&&!safeLava(x,z))return begin(coolOff());
  // A jump can end over lava or an updraft. Only record dry footing.
  if(!breeze&&!windCap.active&&!safeLava(x,z)&&valid(x,z)&&![793,843,844,961,157,980].includes(t))safePoint.copy(p);
  if(!windCap.active)for(const s of all('switch')){
   if(!flags(s.record.flag)&&distance(s.position)<.56&&onHeroLevel(s.position.y)){
    set(s.record.flag);sync();sound(3);objective()
   }
  }
  if(!tiny&&!windCap.active)for(const o of props){
   if(!o.visible||!['piece','rupee'].includes(o.kind)||itemDrops.carried(o)||distance(o.position)>.55||!onHeroLevel(o.position.y-.16))continue;
   if(o.kind==='piece'){
    o.visible=false;set(o.record.pointer>>>16);
    return begin((function*(){yield* reward(99);objective()})())
   }
   collectRupee(o)
  }
  if(!tiny)for(const kind of ['element','heart']){
   const o=by(kind);if(o?.visible&&distance(o.position)<.68)return begin(take(o))
  }
  if(clock%0.45<dt&&['f8','f16','f23','f19'].includes(room))objective(false);
  if(rolling||roadItems.spinning||roadItems.holding||gust.active)return;
  // Keep the arrival guard on transfers. An immediate tap on a nearby
  // arrow can complete before the guard expires.
  if(immune){if(dest)tryDrop();return}
  for(const e of F.entities[room]){
   if(e.kind!=='ezlo_hint'||room==='flames'||data.hints[e.msg&255])continue;
   if(room==='f21'&&flags(49)||room==='f7'&&!flags(34)||room==='gleerok'&&(data.boss||!data.gleerokIntro)||room==='f1'&&(flags(22)||!inCaneArena()))continue;
   if(abs(e.x-16*x)<e.rx&&abs(e.y-16*z)<e.ry)return begin(hint(e.msg&255))
  }
  if(tryDrop())return;
  const e=transfer(x,z);if(e)return begin(visit(...e))
 }
 // Reuse the rod, projectile, orbital trail, input and jump timing in a
 // field room without loading dungeon layers or creating dungeon progress.
 const outdoorPacci={
  install(host){
   outdoor=host;safePoint=hero.position.clone()
  },
  update(dt){
   if(!outdoor||sequence)return false;
   animateCharge(dt);
   if(enteringHole()){begin(smallHole(dest));return true}
   if(!windCap.active)safePoint.copy(hero.position);
   return false
  },
  *drop(x,z){
   yield* jumpDown(x,z,1.42);
   // The bracelet room's return ledge has no rod socket to install.
   safePoint=hero.position.clone();roadStart=[x*16,z*16];journeyGoal()
  }
 };
 return {here,nav,layers,state,reset,tiles,populate,objective,update,valid,height,hurt:hurtPlayer,victory,portal,target,cast,fire,caneAvailable,outdoorPacci,animateCharge,strike,blast,layer,type,under,passage,clearRoom,shove,resize:resizeLink,wind,caneDrop,inCaneArena,tryDrop,openHole,enteringHole,pitKey,pitTap,savePosition,douse,extinguish,
  catchCape,get inPit(){return !!pit},get canHop(){return !!pit&&!pit.charged&&!pit.jumping&&!pit.out},
  get drops(){return dropSites[room]||[]},get flying(){return here()&&windCap.active},get casting(){return !!casting},get props(){return props}}
})();

