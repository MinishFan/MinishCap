'use strict';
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
 function* reveal(record,tiles,flag){
  dest=null;
  const tree=active.getObjectByName('TreeHidingPortal');
  sound('block');
  yield {...wait(15),step(t){if(tree)tree.rotation.z=.1*sin(pi*t*4)}};
  tree?.removeFromParent();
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
 return {register,here,objective,impact,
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
  if((entrance(id)||digging(id))&&dungeon.road[doorFlag(id)]){
   const e=R.exits[id];
   excavate((e.y/16-1)*W+(e.x>>4))
  }
  if(digging(id)){
   soil.clear();
   for(const i of dungeon.road[dugKey(id)]||[])excavate(i)
  }
 }
 function open(x,z){
  const i=index(x,z),t=landTypes[i];
  if(digging(room)&&t===618&&dungeon.fort?.mitts)return true;
  if(room==='wilds'&&dungeon.road.castorDoor&&t===624)return true;
  if(room===garden&&t===155)return true
 }
 function blocked(x,z){
  const i=index(x,z),t=landTypes[i];
  if(room===woods)return groundCodes[i]===33||t===115;
  if(digging(room))return groundCodes[i]===15&&t!==618
 }
 function transfer(x,y){
  const e=R.exits[room];
  if(!e)return;
  if(digging(room)){
   const u=x-e.x,v=y-e.y-24;
   if(abs(u)<=24&&abs(v)<=8&&(v>=0||abs(u)>12))
    return {...e,ty:e.ty+24}
   return
  }
  if(entrance(room)){
   if(dungeon.road[doorFlag(room)]&&!tiny&&x>=e.x-8&&x<e.x+8&&y>=e.y&&y<e.y+6)
    return {...e,tx:Math.floor(x),ty:e.ty+Math.floor(y)-e.y};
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
   const i=index(x+dx*.92,z+dz*.92);
   if(soilType(landTypes[i]))return {i,dx,dz,burrow:true};
   if(dz>0&&landTypes[i]===754&&soilType(landTypes[i+W]))return {i:i+W,dx,dz,burrow:true}
  }
 }
 function* dug({i,dx,dz,entry}){
  const glove=asset('ItemMoleMitts',hero,0,0,.49),speed=townButterfly.digRate();
  cue(hero,'shovel',null,.41/speed);yield wait(10/speed);sound('crack');
  if(entry){
   dungeon.road[doorFlag(room)]=true;
   burst('rock',entry.x/16,.55,entry.y/16,.89)
  }else for(const d of [0,-1,1]){
   const j=i+d*(dz+W*dx);
   if(!soilType(landTypes[j]))continue;
   excavate(j);(dungeon.road[dugKey(room)]??=[]).push(j);
   burst('rock',j%W+.5,.35,Math.floor(j/W)+.5,.65)
  }
  yield wait(14/speed);glove.removeFromParent();release(hero);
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
    else if(townFusion.give(amount))yield* townFusion.award(amount);
    journeyGoal()
   }))
  }
 }
 function populate(){
  if(!ids.includes(room))return;
  roadEnemies.spawn(R.entities[room]);
  if(room===woods||room===castor)treasures();
  if(room===castor){
   dungeon.town??={};windCombat.caveEnemies(R.entities[room])
  }
  if(digging(room)){
   for(let i=0;i<landTypes.length;i++)if(soilType(landTypes[i])){
    const mouth=landTypes[i]===615;
    const o=roadModel('ObjFilledWall',i%W+.5,(i/W|0)+(mouth?1:.5),mouth?2.54:.999,mouth?1.12:.64,mouth?1.1:.999,-.06,i%2*pi,0xe89d58);
    soil.set(i,o)
   }
   if(room===digCave&&typeof goronRooms!=='undefined')goronRooms.wall(R.entities[room])
  }
 }
 function objective(save){
  if(room===castor){
   const e=R.tileEntities[room].find(e=>!dungeon.road.caveChests?.[e.addr]),exit=R.exits[room];
   goal=e?{label:(e.paramB&255)===63?'Dig to the Mysterious Shells':'Dig to the Kinstone piece',
     x:(e.paramC&63)+.5,z:(e.paramC>>6)+.5,r:0,auto:false}:
    {label:'Return to Castor Wilds',x:exit.x/16,z:(exit.y+28)/16,r:0,auto:false};
   hud();if(save)saveGame();return
  }
  const e=R.entities[room].find(e=>e.kind==='object'&&e.subtype===0&&e.type===99);
  const taken=dungeon.fieldHearts?.[e.addr],x=hero.position.x*16;
  let exit=R.exits[room];
  if(room===woods)exit=exit[x<176?0:x<448?1:2];
  let [u,v,label]=[e.x,e.y,'Collect the Piece of Heart'];
  if(taken||room===woods&&x>=176&&hero.position.z>7){
   u=room===ranch?128:exit.x;
   v=room===ranch?796:room===digCave?exit.y+28:exit.y;
   label=room===woods&&!taken?'Return to the woods and enter the western opening':'Return to the entrance'
  }
  goal={label,x:u/16,z:v/16,r:0,auto:false};
  hud();if(save)saveGame()
 }
 function floor(id,{top}){
  const meadow=id===ranch,burrow=digging(id);
  top('rock',0,0,W,H,-.28,meadow?0x25481d:0x17142c);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i],c=groundCodes[i];
   if(c===33)continue;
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
  if(entrance(id)){
   const x=R.exits[id].x/16,z=R.exits[id].y/16+1;
   if(!dungeon.road[doorFlag(id)])put('ObjFilledWall',x,z,1.68,1.02,1.01,-.06,0,0xeaa565);
   return
  }
  if(id==='castleGarden'||id==='woods'||id==='ranch')return;
  if(id===garden)for(const x of [1.5,13.5])for(const z of [3.35,6.6])
   put('StonePillar',x,z,1.25,1.7,1.26,-.1,0,0xb4cdfd);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i],c=groundCodes[i];
   if(c===15&&t!==115&&t!==155&&t!==618&&!soilType(t)){
    if(id===garden){
     put('StoneWall',x,z,1.05,z>8?.57:.95,1.04,-.05,0,0x829ed0)
    }else if(id===ranch){
     if(x===1.5||x===13.5||z===1.5){
      put('ObjCaveRock',x,z,1.38,.84,1.26,-.1,i*.91,0x95b77a);
      if(i%3)put('LAGrassSingle',x,z,1.17,.92,1.17,.46,i,0x92e354)
     }
    }else{
     const edge=landTypes[i+W]===786||landTypes[i+W]===115;
     const h=edge?.58:1+.16*sin(i*3);
     put('ObjCaveRock',x,z,1.32,h,1.28,-.11,i*.91,digging(id)?0xd9ac76:0x92ba9d);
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
