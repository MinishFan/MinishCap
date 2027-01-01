'use strict';
// DiggingCaveEntranceManager uses the top six pixels of an open
// exterior tile. The return strip is one row below the inside mouth.
// Callers supply the centre of the relevant strip in room pixels.
const digPassage=(()=>{
 function matches(x,y,cx,cy,inside){
  const u=Math.floor(x)-cx,v=Math.floor(y)-cy;
  return inside?abs(u)<=24&&abs(v)<=8&&(v>=0||abs(u)>12):
   u>=-8&&u<8&&v>=-3&&v<3
 }
 function tap(p,cx,cy,inside){
  const x=p.x*16,y=p.z*16;
  // The last four-pixel route sample can stop just shy of the gate.
  // Let a tap on either chevron complete that step from the same lane.
  // On the Eastern Hills slope a click on the arch projects up to
  // five pixels down the bank. Walking still uses the six-pixel strip.
  const arch=!inside&&room==='east'&&x>=cx-8&&x<cx+8&&y>=cy&&y<=cy+5;
  return abs(hero.position.z*16-cy)<=(inside?11:6)&&matches(hero.position.x*16,cy,cx,cy,inside)&&
   (matches(x,y,cx,cy,inside)||arch||inside&&abs(x-cx)<=7&&abs(y-cy)<=4)
 }
 function aim(p){
  const x=Math.floor(p.x),z=Math.floor(p.z),t=landTypes[x+z*W];
  if(!(t>=663&&t<=677||t===615||t===618||t===631||t===634))return;
  const dx=x-Math.floor(hero.position.x),dz=z-Math.floor(hero.position.z);
  if(abs(dx)+abs(dz)===1||!dx&&dz===2&&landTypes[x+(z-1)*W]===754)p.facing=Math.atan2(dx,dz)
 }
 // Only repair the centre column of the doorway, never an adjacent
 // path. The south part of an open entrance is a valid resting place.
 function trapped(cx,cy){
  const u=Math.floor(hero.position.x*16),v=Math.floor(hero.position.z*16);
  if(u<cx-8||u>=cx+8||v<cy-19||v>=cy+13)return false;
  const t=landTypes[(v>>4)*W+(u>>4)];
  return v<cy+3||t===618||t===634
 }
 function restoreOutside(){
  if(tiny||!dungeon.elderReported)return;
  const veil=room==='h10_0';
  if(!veil&&room!=='woods'&&room!=='returnTown')return;
  const gates=veil?skyROM.dig[room]:townRoomsData.exits[room];
  for(const e of gates){
   if(!veil&&e.shape!=='DIG')continue;
   const x=veil?e.x*16+8:e.x,y=veil?e.y*16+3:e.y;
   if(!trapped(x,y))continue;
   placeAt(hero,x,y+21);focus.copy(hero.position);
   return
  }
 }
 function marker(cx,cy){
  for(const v of [-.17,.17])for(const s of [-1,1]){
   const x=cx/16+s*.17,z=cy/16+v;
   shrineModel('ShrineBoard',active,x,z,.55,.024,.145,.014,s*pi/4,0x704128);
   shrineModel('ShrineBoard',active,x,z,.49,.025,.085,.039,s*pi/4,0xffedb0,0xbe8747)
  }
 }
 // A soil cell can own the southern half of the row above it or both
 // rows of a closed doorway. Size one removable mesh to the full mask.
 // Instanced caves reuse the root, so set both values on every call.
 function fitEarth(o,i){
  const lip=landTypes[i-W]===754?.5:0;
  const door=landTypes[i]===615&&landTypes[i+W]===618?1:0;
  o.position.z=(i/W|0)+.5+(door-lip)*.5;
  o.scale.z=(.998+door+lip)/cache.ObjFilledWall.size.z
 }
 return {matches,tap,aim,trapped,restoreOutside,marker,fitEarth}
})();

// Optional visits preserve the current story checkpoint. The shared
// fieldHearts handler owns the pieces, flags, pickup sequence and healing.
const heartRooms=(()=>{
 const R=heartRoomsROM,owners=new Map(),routes=new Map();
 // Keep each room's ordinary play route separate from the optional
 // activities that share its exterior. Never replace a host room's data.
 function register(route){
  for(const [id,m]of Object.entries(route.rooms||{})){
   if(owners.has(id))throw Error('Two optional routes own '+id);
   owners.set(id,route);
   R.rooms[id]=cartridge.rooms[id]=m;
   R.entities[id]=route.entities?.[id]||[];
   R.tileEntities[id]=route.tileEntities?.[id]||[];
   roadRooms[id]=route.labels[id];
   const n=m.index??m.no;
   rooms[id]=[m.area,n,...roadRooms[id]];
   (source.bounds[m.area]??=[])[n]??=[...m.origin,m.w,m.h]
  }
  for(const id of new Set([...Object.keys(route.rooms||{}),...route.hosts||[]])){
   if(!routes.has(id))routes.set(id,[]);
   routes.get(id).push(route)
  }
 }
 function visit(id,name,...args){
  for(const r of routes.get(id)||[])r[name]?.(...args)
 }
 function first(name){
  return (...args)=>{
   for(const r of routes.get(room)||[]){
    const result=r[name]?.(...args);
    if(result)return result
   }
  }
 }
 const here=(id=room)=>owners.has(id);
 function objective(save){
  const owner=owners.get(room);
  if(owner?.objective)return owner.objective(save);
  const piece=R.entities[room].find(e=>e.kind==='object'&&e.subtype===0&&e.type===99);
  const [x,y,label='Return to the entrance']=owner.returns?.[room]||[W*8,H*16-4];
  goal=!piece||dungeon.fieldHearts?.[piece.addr]?
   {label,x:x/16,z:y/16,r:0,auto:false}:
   {label:'Collect the Piece of Heart',x:piece.x/16,z:piece.y/16,r:0,auto:false};
  hud();if(save)saveGame()
 }
 function transfer(x,y){
  const e=R.exits[room];
  if(!e||tiny!==e.tiny)return;
  if(room==='westernWood'&&!townFusion.done(17))return;
  if(room==='field'&&!dungeon.town?.flippers)return;
  if(roadContact(e,x,y))return e
 }
 function populate(){
  if(room==='fieldMinishHeart'){hero.scale.setScalar(1);feet.scale.set(1.84,1.4168,1)}
 }
 function tap(p){
  if(tiny||sequence||rolling)return false;
  const gate=R.exits[room];
  const entries=goronRoomsROM.exits[room];
  if(gate?.shape!=='DIG'&&!entries)return false;
  const enter=(x,y,inside)=>{
   if(!digPassage.tap(p,x,y,inside))return false;
   const e=heartRooms.transfer(hero.position.x*16,y);
   if(e?.shape!=='DIG')return false;
   begin(roadPass(e));return true
  };
  if(gate?.shape==='DIG'){
   const inside=gate.direction===4;
   digPassage.aim(p);
   return enter(gate.x,gate.y+(inside?24:3),inside)
  }
  for(const e of entries)if(e.shape==='DIG'){
   digPassage.aim(p);
   if(enter(e.x,e.y,e.mode))return true
  }
  return false
 }
 function* reveal(record,tiles,flag){
  dest=null;
  sound('block');
  yield* portalArt.shakeTree();
  roadTiles(tiles);
  const x=record.x/16,z=record.y/16;
  portalArt.stump(x,z+1);
  burst('leaf',x,.9,z+.5,2);
  dungeon.road[flag]=true;
  yield wait(60);sound(3);journeyGoal()
 }
 function impact(){
  const ranch=room==='ranch',flag=ranch?'ranchStump':'fieldStump',record=ranch?R.ranchTree:R.tree;
  if(!wildRoute.dashing||tiny||dungeon.road[flag])return false;
  // TreeHidingPortal reacts to a charged dash striking ACT_TILE_84.
  const p=hero.position,a=hero.rotation.y;
  const x=p.x*16+sin(a)*4,y=p.z*16+cos(a)*4;
  if(abs(x-record.x)>24||abs(y-record.y)>32||landTypes[(y>>4)*W+(x>>4)]!==1014)return false;
  begin(reveal(record,ranch?R.ranchTiles:R.tiles,flag));return true
 }
 register({rooms:{westernHeart:R.rooms.westernHeart,fieldMinishHeart:R.rooms.fieldMinishHeart},
  entities:R.entities,tileEntities:R.tileEntities,hosts:['westernWood','field'],transfer,populate,
  labels:{westernHeart:['Hollow Tree','WESTERN WOOD',7],fieldMinishHeart:['Minish Cave','SOUTH HYRULE FIELD',6]},
  returns:{westernHeart:[120,156,'Return to Western Wood'],fieldMinishHeart:[120,236,'Return to South Hyrule Field']}});
 return {register,here,objective,impact,tap,
  prepare:id=>visit(id,'prepare',id),art:id=>visit(id,'art',id),populate:()=>visit(room,'populate'),
  outdoor:(id=room)=>!!owners.get(id)?.outdoor?.(id),large:(id=room)=>!!owners.get(id)?.large?.(id),
  floor:(id,tools)=>owners.get(id)?.floor?.(id,tools),
  transfer:first('transfer'),update:first('update'),open:first('open'),blocked:first('blocked'),
  passable:first('passable'),dig:first('dig'),strike:first('strike'),dug:first('dug'),excavated:first('excavated')}
})();

// The two Minish approaches, digging caves and castle fountain.
// The Ranch uses a SpecialWarpManager and the digging cave uses a separate
// tile-based manager. Neither entrance appears in the ordinary exit table.
heartRooms.register((()=>{
 const R=heartRoomsROM,ranch='h17_3',digCave='h20_0',castor='h23_0',woods='h53_9',garden='h66_0';
 const ids=[ranch,digCave,castor,woods,garden],hosts=['ranch','cliffs','wilds','woods','castleGarden'];
 const digging=id=>id===digCave||id===castor;
 const entrance=id=>id==='cliffs'||id==='wilds';
 const doorFlag=id=>id===castor||id==='wilds'?'castorDoor':'crenelDoor';
 const dugKey=id=>id===castor?'castorDug':'crenelDug';
 const large=id=>id===ranch||id===woods;
 const index=(x,z)=>(x|0)+(z|0)*W;
 const soil=new Map();
 const soilType=t=>t>=663&&t<=677||t===615;
 const mouth=e=>(e.y>>4)*W+(e.x>>4);
 // These two maps include a copy of the outdoor scenery. Preserve the
 // rim, tunnels, gate and paving under the heart and the exit strip.
 function backdrop(i){
  const t=landTypes[i];
  if(t===11)return (i/W|0)>((R.exits[room].y+24)>>4);
  return groundCodes[i]!==15&&t!==621&&t!==624&&(t<754||t>756)
 }
 function excavate(i){
  if(landTypes[i]===615){
   // Opening the exit clears a three by two panel (sub_0807B820).
   for(let n=0;n<6;n++){
    const j=i+n%3-1+(n>2?W:0);
    landTypes[j]=[620,621,622,623,624,626][n];groundCodes[j]=n%3===1?39:15
   }
  }else if(soilType(landTypes[i])){
   groundCodes[i]=0;landTypes[i]=756;
   if(landTypes[i-W]===754){landTypes[i-W]=756;groundCodes[i-W]=0}
  }
  soil.get(i)?.removeFromParent();soil.delete(i)
 }
 function prepare(id){
  if(id==='ranch'&&dungeon.road.ranchStump)roadTiles(R.ranchTiles);
  // Both of these caves have only one entrance. An older save inside
  // proves that the player already broke the seal on the other side.
  if(digging(id))dungeon.road[doorFlag(id)]=true;
  if((entrance(id)||digging(id))&&dungeon.road[doorFlag(id)]){
   excavate(mouth(R.exits[id])-W)
  }
  if(digging(id)){
   soil.clear();
   for(const i of dungeon.road[dugKey(id)]||[])excavate(i)
  }
 }
 function open(x,z){
  const i=index(x,z),t=landTypes[i];
  if(entrance(room)&&t===624&&i===mouth(R.exits[room]))return true;
  if(room===garden&&t===155)return true
 }
 function blocked(x,z){
  const i=index(x,z),t=landTypes[i];
  if(room===woods)return groundCodes[i]===33||t===115;
  if(entrance(room)&&i===mouth(R.exits[room])-W)return true;
  if(digging(room)){
   const e=R.exits[room];
   if(backdrop(i))return t!==11||!digPassage.matches(x*16,z*16,e.x,e.y+24,true);
   return groundCodes[i]===15
  }
 }
 function transfer(x,y){
  const e=R.exits[room];
  if(!e)return;
  if(e.shape==='DIG'){
   const inside=digging(room);
   if(!tiny&&dungeon.road[doorFlag(room)]&&digPassage.matches(x,y,e.x,e.y+(inside?24:3),inside))
    return {...e,tx:e.tx+Math.floor(x)-e.x,ty:e.ty+Math.floor(y)-e.y};
   return
  }
  if(room==='castleGarden'){
   if(tiny||!townFusion.done(24))return;
   // The active fountain uses solid tile 549. Probe north across the lip
   // from tile 554. Its arrival pixel is outside this narrow approach.
   if(y>=e.y+8&&y<e.y+12&&roadContact(e,x,y-6))return e
  }
  if(Array.isArray(e))return e.find(r=>tiny===r.tiny&&roadContact(r,x,y));
  if(tiny!==e.tiny)return;
  // The Ranch landing is at y=792. Its first lateral tap sample is on
  // the south threshold at y=794 even for a tap all the way north.
  if(room===ranch&&dest&&dest.z*16<H*16-6&&y<=H*16-6)return;
  if(room==='ranch'?specialWarpContact(e,x,y):roadContact(e,x,y))return e
 }
 function dig(){
  if(!dungeon.fort?.mitts||tiny)return;
  const a=Math.round(hero.rotation.y/(pi/2))*pi/2,dx=Math.round(sin(a)),dz=Math.round(cos(a));
  const {x,z}=hero.position;
  if(entrance(room)){
   const e=R.exits[room];
   if(dz<0&&abs(x*16-e.x)<15&&z*16>=e.y+16&&z*16<e.y+34)
    return {entry:{...e,ty:e.ty+3},burrow:true};
  }else if(digging(room)){
   const i=index(x,z)+dx+dz*W;
   if(soilType(landTypes[i]))return {i,dx,dz,burrow:true};
   if(dz>0&&landTypes[i]===754&&soilType(landTypes[i+W]))return {i:i+W,dx,dz,burrow:true}
  }
 }
 function* dug({i,dx,dz,entry}){
  yield* fortRoute.shovel(true,()=>{
   sound('crack');
   if(entry){
    dungeon.road[doorFlag(room)]=true;
    burst('rock',entry.x/16,.55,entry.y/16,.89)
   }else for(const d of [0,-1,1]){
    const j=i+d*(dz+W*dx);
    if(!soilType(landTypes[j]))continue;
    excavate(j);(dungeon.road[dugKey(room)]??=[]).push(j);
    burst('rock',j%W+.5,.35,Math.floor(j/W)+.5,.65)
   }
  });
  if(entry)yield* roadPass(entry);else saveGame()
 }
 function treasures(){
  for(const e of R.tileEntities[room]){
   if(e.type!==2)continue;
   const x=(e.paramC&63)+.5,z=(e.paramC>>6)+.5,o=shrineProp('chest',x,z);
   const got=!!dungeon.road.caveChests?.[e.addr];
   o.userData.rom=e.addr;o.setOpen(+got);journeyLocks.push(o);
   if(got)continue;
   o.userData.name='Open chest';
   people.push(npc(o,function*(){
    if(dungeon.road.caveChests?.[e.addr])return;
    face(hero,o);sound(3);
    yield {duration:.42,step(t){o.setOpen(t)}};
    delete o.userData.talk;
    (dungeon.road.caveChests??={})[e.addr]=true;
    const amount=e.paramB>>8;
    if((e.paramB&255)===63)yield* reward(63,amount);
    else yield* townFusion.chestPiece(amount);
    journeyGoal()
   }))
  }
 }
 function recover(){
  const e=R.exits[room],p=hero.position,i=index(p.x,p.z),inside=digging(room);
  if(inside?backdrop(i)||digPassage.matches(p.x*16,p.z*16,e.x,e.y+24,true):digPassage.trapped(e.x,e.y+3)){
   roadStart=[e.x,e.y+(inside?3:24)];
   placeAt(hero,...roadStart);focus.copy(p)
  }
  if(inside&&index(p.x,p.z)===mouth(e))hero.rotation.y=pi
 }
 function populate(){
  if(entrance(room)||digging(room))recover();
  if(!ids.includes(room))return;
  roadEnemies.spawn(R.entities[room]);
  if(room===woods||room===castor)treasures();
  if(room===castor){
   dungeon.town??={};windCombat.caveEnemies(R.entities[room])
  }
  if(digging(room)){
   const e=R.exits[room];
   digPassage.marker(e.x,e.y+24);
   for(let i=0;i<landTypes.length;i++)if(soilType(landTypes[i])){
    const o=roadModel('ObjFilledWall',i%W+.5,(i/W|0)+.5,.999,.64,.999,-.06,i%2*pi,0xe89d58);
    digPassage.fitEarth(o,i);
    soil.set(i,o)
   }
   if(room===digCave&&typeof goronRooms!=='undefined')goronRooms.wall(R.entities[room])
  }
 }
 function objective(save){
  const exitGoal=exit=>abs(hero.position.x*16-exit.x)<=12&&abs(hero.position.z*16-exit.y)<=24?
   {label:'Dig with the Mole Mitts • N · Exit south',complete:true,auto:false}:
   {label:room===castor?'Return to Castor Wilds':'Return to the entrance',x:exit.x/16,z:(exit.y+24)/16,r:0,auto:false};
  if(room===castor){
   const e=R.tileEntities[room].find(e=>!dungeon.road.caveChests?.[e.addr]),exit=R.exits[room];
   goal=e?{label:(e.paramB&255)===63?'Dig to the Mysterious Shells':'Dig to the Kinstone piece',
     x:(e.paramC&63)+.5,z:(e.paramC>>6)+.5,r:0,auto:false}:exitGoal(exit);
   hud();if(save)saveGame();return
  }
  const e=R.entities[room].find(e=>e.kind==='object'&&e.subtype===0&&e.type===99);
  const taken=dungeon.fieldHearts?.[e.addr],x=hero.position.x*16;
  let exit=R.exits[room];
  if(taken&&room===digCave){
   goal=exitGoal(exit);hud();if(save)saveGame();return
  }
  if(room===woods)exit=exit[x<176?0:x<448?1:2];
  let [u,v,label]=[e.x,e.y,'Collect the Piece of Heart'];
  if(taken||room===woods&&x>=176&&hero.position.z>7){
   u=room===ranch?128:exit.x;
   v=room===ranch?796:exit.y;
   label=room===woods&&!taken?'Return to the woods and enter the western opening':'Return to the entrance'
  }
  goal={label,x:u/16,z:v/16,r:0,auto:false};
  hud();if(save)saveGame()
 }
 function floor(id,{top,quad}){
  const meadow=id===ranch,burrow=digging(id);
  const pit=i=>groundCodes[i]===33;
  const depth=id===woods?-.73:-.28;
  top('rock',0,0,W,H,depth,meadow?0x25481d:0x17142c);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i],c=groundCodes[i];
   if(c===33){
    crenelScenery.drop(quad,x,z,pit,()=>0,depth,'forest',0x91bb77);
    continue
   }
   if(burrow&&backdrop(i)){
    if(t===11)top('paving',x,z,x+1,z+1,0,0x684933,2);
    continue
   }
   if(burrow&&t===11&&z===(R.exits[id].y>>4)+1){
    top('paving',x,z,x+1,z+1,0,0xedc694,2);
    continue
   }
   if([56,57,58].includes(t)){
    top('shallows',x,z,x+1,z+1,-.055,t===56?0x95fccd:0x52bbf3);
    top('caustic',x,z,x+1,z+1,-.048,0xadecdc);
   }else if(t===61){
    top('shallows',x,z,x+1,z+1,.002,0xb7eaff);
    top('caustic',x,z,x+1,z+1,.006,0xeafaff)
   }else if(c!==15||t===115||t===155||soilType(t)){
    const path=t===786?'altarStone':burrow||meadow?'earth':id===garden?'shrineFloor':'forest';
    const tint=burrow?0xf3bd81:meadow?0xfce58b:id===garden?0x9cafde:0xe9f9cb;
    top(path,x,z,x+1,z+1,0,tint,4)
   }
  }
  return true
 }
 function art(id){
  const put=roadModel;
  if(entrance(id)||id==='castleGarden'||id==='woods'||id==='ranch')return;
  if(id===garden)for(const x of [1.5,13.5])for(const z of [3.35,6.6])
   put('StonePillar',x,z,1.25,1.7,1.26,-.1,0,0xb4cdfd);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i],c=groundCodes[i];
   if(id===woods&&c>0&&c<15)passageArt.curb(i,0x92ba9d);
   if(digging(id)&&t===754&&!soilType(landTypes[i+W]))passageArt.curb(i,0xd9ac76);
   if(digging(id)&&backdrop(i)&&t!==11&&[i-1,i+1,i-W,i+W].some(j=>landTypes[j]===11)){
    cavernWallRock('ObjCaveRock',x,z,1.22,passageArt.rise(i,.84),1.17,-.11,i*.91,0xd9ac76);
    continue
   }
   if(c===15&&t!==115&&t!==155&&t!==618&&!soilType(t)){
    if(id===garden){
     passageArt.masonry(i,z>8?.57:.95,'fountain')
    }else if(id===ranch){
     if(x===1.5||x===13.5||z===1.5){
      cavernWallRock('ObjCaveRock',x,z,1.38,.84,1.26,-.1,i*.91,0x95b77a);
      if(i%3)put('LAGrassSingle',x,z,1.17,.92,1.17,.46,i,0x92e354)
     }
    }else{
     const edge=landTypes[i+W]===786||landTypes[i+W]===115;
     const h=passageArt.rise(i,edge?.58:1+.16*sin(i*3));
     cavernWallRock('ObjCaveRock',x,z,1.23,h,1.22,-.11,i*.91,digging(id)?0xd9ac76:0x92ba9d);
     if(!edge&&i%8===1)put('ShrineIvy',x,z,1.08,.44,1.12,h-.31,i,0x9be870)
    }
   }
  }
  if(id===ranch)for(const e of R.entities[id]){
   if(e.kind==='object'&&e.subtype===120){
    const o=put('ObjCaveRock',e.x/16,e.y/16,3.8,2.36,3.92,-.13,e.type2,0xa7c680);
    o.userData.rom=e.addr;
    put('LAGrassSingle',e.x/16,e.y/16,1.78,1.27,1.66,1.74,e.type2,0x8bee62)
   }
  }
 }
 return {rooms:Object.fromEntries(ids.map(id=>[id,R.rooms[id]])),entities:R.entities,tileEntities:R.tileEntities,
  labels:{h17_3:['Minish Path','LON LON RANCH',7],h20_0:['Digging Cave','MT. CRENEL',6],
   h23_0:['Digging Cave','CASTOR WILDS',6],h53_9:['Southwest Cave','MINISH WOODS',6],h66_0:['East Fountain','HYRULE CASTLE GARDEN',6]},
  hosts,large,prepare,art,open,blocked,transfer,dig,dug:e=>e.burrow?dug(e):null,populate,objective,floor,
  update:dt=>room===castor?windCombat.update(dt):room==='ranch'&&heartRooms.impact(),
  excavated:(x,y)=>digging(room)&&landTypes[index(x/16,y/16)]===756}
})());
