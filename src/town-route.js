'use strict';
// Hyrule Town, HouseInteriors and the connected Minish rooms.
// Room positions and transfers are in USA pixels. The two rendered
// streets (festival and later) intentionally do not share these exits.
const townRoute=(()=>{
 const R=townRoomsData;
 const carlovDoor=R.exits.returnTown.find(e=>e.to==='h36_16');
 // The manager stores tile addresses with a 64-cell stride. Saved soil
 // uses the actual room width and the upper centre of the 3×2 wall.
 const digWall=(tile,width)=>((tile>>6)-1)*width+(tile&63);
 const digGates=id=>R.exits[id].filter(e=>e.shape==='DIG');
 const inbound=gate=>R.exits[gate.to].find(e=>e.shape==='DIG'&&e.src===gate.dst);
 const labels={
  h12_0:'Lake Woods Cave',h32_39:'Lake Minish House',h15_0:'Digging Cave',h17_2:'Schoolyard Path',h32_37:'Town Minish House',
  h33_0:'Mayor’s House',h33_2:'Library · 2F',h33_3:'Library · 1F',h33_4:'Inn · 1F',
  h33_8:'Inn · West Wing',h33_9:'Inn · East Wing',h33_10:'Inn · Minish Room',
  h33_11:'School · West',h33_12:'School · East',h34_0:'Stranger’s House',
  h34_4:'Dr. Left’s House',h34_6:'Romio’s House',h34_7:'Julietta’s House',
  h34_11:'Garden Oracle House',h34_12:'Cucco House',h35_0:'Stockwell’s Shop',h35_1:'Café',h35_3:'Bakery',h35_4:'Simon’s Simulation',
  h35_6:'Borlov’s Lobby',h35_7:'Carlov’s Figurines',h35_8:'Borlov’s Game',
  h36_16:'Stairs to Carlov',h40_0:'Carpenter’s House',h40_5:'Mayor’s Lake Cabin',h17_4:'Lake Minish Path',h45_0:'Mayor’s House',
  h45_4:'Café',h45_16:'Library Bookshelf',h45_17:'Librari’s Book House',
  h46_0:'Café Rafters',h46_1:'Stockwell’s Rafters',h46_2:'Dr. Left’s Rafters',h46_3:'Bakery Rafters',
  h50_11:'Waterfall Cave',h65_0:'Town Underground',h65_1:'Town Well'
 };
 const areaNames={12:'LakeWoodsCave',15:'DiggingCave',17:'MinishPaths',32:'MinishHouseInteriors',33:'HouseInteriors1',
  34:'HouseInteriors2',35:'HouseInteriors3',36:'TreeInteriors',40:'HouseInteriors4',45:'TownMinishHoles',
  46:'MinishRafters',50:'Caves',65:'TownUnderground',98:'TownMinishCaves'};
 const here=(id=room)=>Object.hasOwn(R.rooms,id);
 const macro=(id=room)=>[17,32,45,46,96,98].includes(R.rooms[id]?.area);
 for(const [id,m] of Object.entries(R.rooms)){
  const area=areaNames[m.area],n=m.no;
  const title=labels[id]||(m.area===34?(n<4?'West Oracle House':'East Oracle House'):m.title);
  (source.bounds[area]??=[])[n]=[...m.origin,m.w,m.h];
  rooms[id]=[area,n,title,id==='h12_0'?'MINISH WOODS':macro(id)?'TOWN MINISH':'HYRULE TOWN',4];
  cartridge.rooms[id]=m
 }
 const state=()=>dungeon.town??={};
 const bookshelf=()=>!!state().shelfMoved;
 const progress=()=>Math.max(dungeon.town?.globalProgress||0,dungeon.fort?.boss||dungeon.fort?.ocarina?5:dungeon.wild?.takeover?4:dungeon.earth?2:1);
 const inArea=()=>here()||['returnTown','lake'].includes(room)&&stage>=28&&onCrenelRoad();
 const digging=(id=room)=>id==='h12_0'||id==='h15_0';
 const dugKey=(id=room)=>id==='h12_0'?'dugWoods':'dug';
 function dugEntrance(e){
  return state()[dugKey(e.to)]?.includes(digWall(e.dst,R.rooms[e.to].w/16))
 }
 function rememberWall(id,tile){
  const i=digWall(tile,R.rooms[id].w/16),dug=state()[dugKey(id)]??=[];
  if(!dug.includes(i))dug.push(i);
  return i
 }
 // Streets, forest and the unused map border are scenery beyond the
 // transfers. The first row of paving (11) is the walk-out strip.
 function caveExterior(i){
  const t=landTypes[i];
  return t===9||t===28||t===135||t===948||t>=991&&t<=993||t===1054||
   t===11&&!crossings.some(e=>e.shape==='DIG'&&(i/W|0)===(e.y>>4))
 }
 const index=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const layer=()=>state().room===room&&state().layer===2?2:1;
 let upper,upperTypes,solid,props=[],pots=[],crossings=[],links=[],arrival,rails,targets=[];
 let streetEntries,cabinLeaf;
 const D=[[0,-1],[1,0],[0,1],[-1,0]];
 function objects(){return props}
 function portals(){return pots}
 function mask(i){
  if(!solid)return groundCodes[i];
  const a=groundCodes[i],b=upper?.[i]||0;
  if(solid[i]===15)return 15;
  if(a<16)return a|(b<16?b:0)|solid[i];
  return a
 }
 function prepare(id){
  if(typeof palaceMotion!=='undefined'&&palaceMotion.airborne())palaceMotion.reset();
  streetEntries=cabinLeaf=null;
  upper=upperTypes=solid=arrival=rails=null;props=[];pots=[];crossings=[];links=[];targets=[];
  wildTown.resetCats();
  // The woods still use the outdoor stump and path managers. Only
  // the two independently opened walls belong to the cave here.
  if(id==='woods'&&onCrenelRoad()){
   crossings=digGates(id);
   for(const e of crossings)if(dugEntrance(e))excavated(digWall(e.src,W));
   return
  }
  if(!inArea())return;
  const s=state();
  if(s.room!==room){s.room=room;s.layer=1}
  if(!tiny&&room==='returnTown'&&s.layer===2)s.layer=1;
  upper=terrain.top?new Uint8Array(raw64(terrain.top.collision)):new Uint8Array(W*H);
  upperTypes=terrain.top?new Uint16Array(raw64(terrain.top.types)):new Uint16Array(W*H);
  if(sky.here(id))return sky.prepare(id,upper,upperTypes,blocked);
  if(temple.here(id))return temple.prepare(id,upper,upperTypes,blocked);
  libraryBooks.prepare(id,upper,upperTypes);
  if(typeof townRent!=='undefined')townRent.prepare(id,upper,upperTypes);
  if(id==='lake'&&s.cabinStump)uncoverStump();
  solid=new Uint8Array(W*H);
  if(typeof townIce!=='undefined')townIce.prepare(id);
  props=(R.entities[id]||[]).filter(o=>o.kind==='object'&&(!o.conditional||
   (id==='h33_2'&&o.list===(s.booksReturned===3?0xd6618:0xd6638))||(id==='h46_2'&&s.libraryQuest&&!s.bookFell)));
  // A local flag reverses the pot's starting orientation (jarPortal.c).
  pots=props.filter(o=>o.subtype===56).map(o=>({...o,up:!!o.type2!==!!s.jars?.[o.addr]}));
  crossings=(R.exits[id]||[]).filter(e=>e.to==='returnTown'||e.to==='lake'||e.to==='woods'||here(e.to));
  if(townRent.thirdTenant()){
   if(id==='returnTown')crossings.push(townRent.thirdDoor);
   if(id===townRent.thirdDoor.to)crossings=[townRent.thirdExit]
  }
  links=R.seams[id]||[];
  // A tap searches four-pixel cells across the entire town. Index only
  // nearby thresholds, leaving their exact masks and conditions live.
  if(id==='returnTown'){
   for(const e of digGates(id))if(dugEntrance(e))excavated(digWall(e.src,W));
   streetEntries=new Map();
   for(const e of crossings){
    const r=e.shape==='HOLE'?32:Math.max(10,e.rx,e.ry);
    for(let z=(e.y-r)>>4;z<=(e.y+r)>>4;z++)for(let x=(e.x-r)>>4;x<=(e.x+r)>>4;x++){
     const i=x+W*z;
     if(!streetEntries.has(i))streetEntries.set(i,[]);
     streetEntries.get(i).push(e)
    }
   }
  }
  if(here())for(const o of props){
   if(o.subtype===77){
    if([32,256,512].includes(o.furnitureFlags)||!o.width)continue;
    // FurnitureInit writes rows starting at the anchor, extending one
    // row down for 32px props and in both directions for 48px props.
    const top=(o.y&~15)-(o.height===48?16:0);
    for(let v=top;v<top+o.height;v+=8)
     for(let u=o.x-o.width/2;u<o.x+o.width/2;u+=8)block(u,v)
   }else if(o.subtype===34&&id==='h35_7'&&o.type<2){
    const i=(o.x>>4)+W*(o.y>>4);
    solid.fill(15,i-1,i+2)
   }else if(o.subtype===138){
    if(o.type===0)for(let y=4;y<6;y++)solid.fill(15,y*W+6,y*W+9);
    if(o.type===1){solid[4*W+2]=solid[5*W+2]=15;solid[5*W+3]=10}
    if(o.type===2)for(let y=7;y<9;y++)solid.fill(15,y*W+2,y*W+4)
   }else if(o.subtype===139){
    solid.fill(15,4*W+5,4*W+8);shelfMask();
   }else if(o.subtype===76||o.subtype===146){
    const w=o.subtype===76?24:40;
    for(let x=o.x-w/2;x<o.x+w/2;x+=8)for(const y of [o.y-8,o.y])block(x,y)
   }else if(o.subtype===5&&o.prop===1&&!dropletsTraps.hasJars(id)){
    const i=(o.x>>4)+(o.y>>4)*W;
    solid[i]=15
   }
  }
  function block(u,v){
   if(u>=0&&u<terrain.w&&v>=0&&v<terrain.h)
    solid[(u>>4)+(v>>4)*W]|=8>>(((u>>3)&1)+2*((v>>3)&1))
  }
  // Narrow upper paths are separate from walkable ground below them.
  if(id==='h35_1'){
   // Earlier saves on the beam already climbed the uncovered ladder.
   if(s.layer===2)s.cafeShelf=true;
   cafeMask()
  }
  rails=new Set();
  for(let i=0;i<upper.length;i++){
   const k=upper[i];
   if(room==='returnTown'?k===66||k===67:[70,71,72,96,97,98,99].includes(k))rails.add(i)
  }
  if(digging(id)){
   // The town cave only has one opening. Preserve old saves in its
   // underground branch even if they predate persistent door state.
   if(id==='h15_0')rememberWall(id,digGates(id)[0].src);
   for(const i of s[dugKey()]||[])if(townArt.soilType(landTypes[i]))excavated(i)
  }
  if(id==='h34_7'||id==='h40_5'){
   const x=id==='h34_7'?5:6;
   for(let z=2;z<6;z++)for(let j=0;j<3;j++)
    rails.add(W*z+x+j+(z===5&&id==='h34_7'&&!bookshelf()?1:0))
  }
  if(here()&&rails.size){
   // The north beam continues through the empty upper-layer cells
   // between its ladder and wall openings.
   const anchors=[...rails].filter(i=>Math.floor(i/W)===2).map(i=>i%W);
   for(const e of crossings)if(e.minish&&e.y>=32&&e.y<48)anchors.push(e.x>>4);
   for(let x=Math.min(...anchors);x<=Math.max(...anchors);x++)
    if(!upper[2*W+x]&&!libraryBooks.gap(id,x))rails.add(2*W+x)
  }
 }
 function shelfMask(){
  const start=W*5+(bookshelf()?5:6);
  solid.fill(0,W*5+5,W*5+9);solid.fill(15,start,start+3)
 }
 function cafeMask(){
  // PushableFurniture type 3 occupies one tile and the west half of
  // the next. Neither of the adjacent fixed cabinets moves with it.
  const {x,y,travel}=townGamesData.cafeShelf,i=(x>>4)+W*(y>>4);
  solid.fill(0,i-1,i+2);
  const start=i+(state().cafeShelf?travel/16:0);
  solid[start]=15;solid[start+1]=10
 }
 function blocked(c,u,v,mini){
  if(c<16)return !!(c&(8>>(((u>>3)&1)+2*((v>>3)&1))));
  const k=(mini?cartridge.tinyLookup:cartridge.playerLookup)[c-16]??15;
  return !!(cartridge.playerMasks[k][v&15]&(0x8000>>(u&15)))
 }
 function onBeam(i){return rails?.has(i)||libraryBooks.rail(i)}
 function elevated(x,z){
  return room==='returnTown'&&tiny&&layer()===2&&onBeam(index(x,z))
 }
 function dryCrossing(x,z,t){
  if(room==='pm2'&&t===56)return true; // rain on the cobbled path
  if(room==='castorPath'||room==='h17_4')return castorPads.supports(x,z);
  if(room!=='h40_5'||!tiny)return false;
  if(x>=11&&x<12&&z>=3&&z<5)return true;
  const p=cabinLeaf?.model.position;
  return !!(p&&state().cabinRide&&abs(x-p.x)<.5&&abs(z-p.z)<.5)
 }
 // LILYPAD_SMALL at 0xF3A28. Property 11 at 0xF3B74 travels the
 // perimeter in 256 frames with a 64-frame stop at each landing.
 function cabinPad(){
  const e=R.entities.h40_5.find(e=>e.kind==='object'&&e.subtype===115);
  const steps=[[1,0,16],[0,0,64],[1,0,16],[0,0,8],[0,1,16],[0,0,8],
   [-1,0,16],[0,0,64],[-1,0,16],[0,0,8],[0,-1,16],[0,0,8]]
   .map(([dx,dy,frames])=>({dx,dy,frames}));
  const record={...e,steps},clock=state().cabinRide?.clock||0,{x,z}=lilyPoint(record,clock);
  const model=shrineModel('LotusLeaf',active,x,z,1.08,.12,1.03,-.05);
  model.userData.rom=e.addr;
  cabinLeaf={model,record,clock}
 }
 function requestCabinRide(target){
  if(!tiny||state().flippers||layer()!==1||sequence||rolling)return false;
  const p=hero.position;
  if(p.x<11||p.x>=12)return false;
  const south=p.z<5&&(target?target.x<9||target.z>=7:p.z>4.88&&(keys.s||keys.arrowdown));
  const north=p.z>=7&&p.z<7.3&&(target?target.x>=11&&target.x<12&&target.z<5:keys.w||keys.arrowup);
  if(!south&&!north)return false;
  const clock=cabinLeaf.clock,phase=(clock+(south?0:128))%256;
  // Wait on land until the leaf docks. Leave time to step onto it.
  const delay=phase<=16?16-phase:phase<=64?0:272-phase;
  state().cabinRide={south,clock,remaining:delay,aboard:false};
  return true
 }
 function cabinRide(dt){
  if(!cabinLeaf)return false;
  const a=cabinLeaf,ticks=dt*60;
  a.clock=(a.clock+ticks)%256;
  const {x,z}=lilyPoint(a.record,a.clock);
  a.model.position.set(x,-.05+.009*sin(a.clock*pi/32),z);
  if(!state().cabinRide&&!requestCabinRide())return false;
  const ride=state().cabinRide,p=hero.position;
  ride.clock=a.clock;
  if(!ride.aboard&&(ride.remaining-=ticks)<=0){
   ride.aboard=true;
   ride.remaining=(256+(ride.south?144:16)-a.clock)%256
  }else if(ride.aboard&&(ride.remaining-=ticks)<=0){
   p.set(11.5,.04,ride.south?7.22:4.5);
   delete state().cabinRide;
   if(dest)delete dest.path;
   return true
  }
  if(ride.aboard)p.set(x,a.model.position.y+.12,z);
  else p.set(11.5,.04,ride.south?4.7:7.22);
  return true
 }
 function open(x,z){
  if(dropletsTraps.blocked(x,z)||dropletsCaves.blocked(x,z))return false;
  if(sky.here())return sky.open(x,z);
  if(temple.here())return temple.open(x,z);
  const u=Math.floor(x*16),v=Math.floor(z*16),i=index(x,z),mini=tiny&&!macro(),t=landTypes[i];
  if(digging()&&caveExterior(i))return crossings.some(e=>e.shape==='DIG'&&matches(e,u,v));
  if(room==='returnTown'&&t===624&&crossings.some(e=>e.shape==='DIG'&&i===digWall(e.src,W)+W))
   return !mini&&!!dungeon.fort?.mitts;
  if(room==='returnTown'&&layer()===1&&wildTown.dogBlocks(i))return false;
  if(mini&&layer()===2&&rails.size){
   if(!onBeam(i)||libraryBooks.maskAt(i))return false;
   // At the head of the ladder the horizontal beam meets its side.
   // Keep the half-width mask below the lip and the row's narrow lane.
   if((upper[i]===98||upper[i]===99)&&!blocked(70,u,v,true))return true;
   return !blocked(upper[i],u,v,true)
  }
  // The surface check in valid distinguishes a safe step from a fall
  // into deep water. Keep the furniture masks and exit locks separate.
  if(pots.some(e=>abs(u-e.x)<13&&abs(v-e.y)<14))return false;
  if(groundCodes[i]===48)return !blocked(solid[i],u,v,mini);
  if(!here())return;
  if(room==='h35_5'&&!state().phonographOpen&&u>=208&&v>=80&&v<112)return false;
  // Tile 145/146 possesses an area transition on the first solid step.
  if((t===145||t===146)&&crossings.some(e=>e.rx&&index(e.x/16,e.y/16)===i))return true;
  if(room==='h35_1'&&!state().cafeShelf&&layer()===1&&upper[i]===97)return false;
  if(mini&&onBeam(i)&&upper[i]>=96&&upper[i]<=99)return !blocked(upper[i],u,v,true);
  const a=groundCodes[i],b=upper[i];
  if(blocked(solid[i],u,v,mini))return false;
  if(room==='h98_3'||upperPath(x,z))return !blocked(b,u,v,false);
  // Side tunnels are the lower route under a solid top row.
  if(terrain.area===98&&(a===35||a===39))return true;
  if(a===33&&t===818)return false;
  if(a!==35&&a!==39&&blocked(a,u,v,mini))return false;
  if(!digging()&&b>0&&b<16&&blocked(b,u,v,mini))return false;
  return true
 }
 function upperPath(x,z){
  return room==='h98_1'&&x>=19&&z>=7&&z<10||room==='h98_2'&&z<4&&x>=6&&x<11
 }
 // Door conditions are independent of whether the destination map exists.
 function locked(e){
  if(libraryBooks.locked(e))return true;
  if(room==='h45_17'&&e.shape==='HOLE')return !state().trapOpen||state().flippers;
  if(room==='h35_5'&&e.shape==='BORDER_EAST')return !state().phonographOpen;
  if(room==='h35_6'&&e.to==='h35_8')return !state().chestGame;
  if(room==='h45_16'&&e.to==='h45_17')return state().libraryQuest&&state().booksReturned!==3;
  if(room!=='returnTown')return false;
  const s=state();
  if(e.to==='h50_11')return !s.flippers||!townFusion.done(66);
  if(e.to==='h98_21')return !s.flippers;
  if(e.to==='h32_37')return !!(s.workSite||s.westHouse);
  if(!e.minish&&townRent.blocked?.(e))return true;
  if(e.to==='h34_1')return !s.westHouse;
  if(e.to==='h34_9')return !s.eastHouse;
  if(e.to==='h34_4'&&!e.minish)return !s.leftOpen;
  return false
 }
 // The town ghost sits over the street-level crack until his brother's
 // second match. The regular front door and chimney are separate exits.
 const ghostBlocks=e=>e.to==='h34_12'&&e.minish&&e.bits===1&&!townFusion.done(40);
 function available(e){
  if(ghostBlocks(e))return false;
  if(libraryBooks.locked(e))return false;
  if(e.gate===5||e.gate===6)return false;
  if(e.shape==='DIG')return !tiny&&(!digging(e.to)||!!dungeon.fort?.mitts);
  if(e.minish){
   if(!tiny)return false;
   if(e.shape==='CRACK'&&here()&&rails.size&&(layer()===2)!==onBeam(index(e.x/16,e.y/16)))return false;
   if(e.shape==='CRACK'&&room==='returnTown'&&layer()===2)return false;
   if(e.shape==='SPECIAL'&&(e.bits&3)&&room==='returnTown'&&(e.bits&3)!==layer())return false;
   return true
  }
  if(macro())return true;
  return tiny===macro(e.to)
 }
 function matches(e,x,y){
  if(e.shape.startsWith('BORDER'))return roadBorder(e.shape,x,y);
  const a=Math.floor(x)-e.x,b=Math.floor(y)-e.y;
  if(e.shape==='DIG')return digPassage.matches(x,y,e.x,e.y,digging())&&(digging()||dugEntrance(e));
  if(e.shape==='HOLE'&&room==='returnTown')return x>=752&&x<768&&y>=621&&y<624;
  if(e.shape==='SPECIAL')return specialWarpContact(e,x,y);
  if(e.shape==='CRACK')return abs(a)<=4&&abs(b)<=4;
  if(abs(a)<=e.rx&&abs(b)<=e.ry)return true;
  if(!e.shape.startsWith('AREA_'))return false;
  if(here())return abs(a)<=e.rx&&abs(b)<=10&&[143,144,145,146].includes(landTypes[index(e.x/16,e.y/16)]);
  // A solid facade is reached at its lip, one half-tile from the
  // centre. Never activate it from the back or the neighbouring bay.
  const [dx,dz]=D[e.direction/2];
  return dx?abs(b)<=e.ry&&a*dx>=-10&&a*dx<=0:
    abs(a)<=e.rx&&b*dz>=-10&&b*dz<=0
 }
 function seam(x,y){
  if(dropletsCaves.blocked(x/16,y/16))return;
  for(const s of links){
   if(!roadBorder('BORDER_'+s.side,x,y))continue;
   const dest=R.rooms[s.to],u=x+s.dx,v=y+s.dy;
   if(!dest)continue;
   const n=['NORTH','EAST','SOUTH','WEST'].indexOf(s.side);
   if(n%2? v<0||v>=dest.h : u<0||u>=dest.w)continue;
   return {...s,tx:n===1?10:n===3?dest.w-10:u,ty:n===2?10:n===0?dest.h-10:v,direction:n*2,shape:'SEAM'}
  }
 }
 function contact(x,y,walking=false){
  if(sky.here())return sky.contact(x,y);
  if(temple.here())return temple.contact(x,y);
  if(!inArea()&&room!=='woods')return;
  const list=streetEntries?streetEntries.get(index(x/16,y/16)):crossings;
  if(!list)return;
  for(const e of list){
   if(!matches(e,x,y)||!available(e)||locked(e))continue;
   if(e.shape==='HOLE'&&room==='returnTown'&&!(keys.s||keys.arrowdown||dest?.z*16>=624&&dest.z*16<644&&abs(dest.x*16-760)<11))continue;
   if(arrival?.has(e))continue;
   if(e.shape==='DIG')return {...e,tx:e.tx+Math.floor(x)-e.x,ty:e.ty+Math.floor(y)-e.y,direction:digging()?4:0};
   if(walking&&e.shape==='CRACK'){
    const [dx,dz]=D[e.facing/2];
    if(!toward(dx,dz,e))continue
   }
   return e
  }
  return seam(x,y)
 }
 function toward(dx,dz,e){
  if(dest&&hypot(dest.x*16-e.x,dest.z*16-e.y)<14)return true;
  return dx<0?keys.a||keys.arrowleft:dx>0?keys.d||keys.arrowright:
   dz<0?keys.w||keys.arrowup:keys.s||keys.arrowdown
 }
 function nav(x,z){
  if(sky.here())return sky.nav(x,z);
  if(temple.here())return temple.nav(x,z);
  // A route may end at a passage, never cross another one en route.
  return !contact(x*16,z*16)
 }
 function latch(){
  const p=hero.position;
  arrival=new Set(crossings.filter(e=>matches(e,p.x*16,p.z*16)));
  if(p.z<1)gameControls.releaseStick('w');
  if(p.x<1)gameControls.releaseStick('a');
  if(p.z>H-1)gameControls.releaseStick('s');
  if(p.x>W-1)gameControls.releaseStick('d')
 }
 function scale(){
  const k=tiny&&!macro()?.23:1;
  hero.scale.setScalar(k);feet.scale.set(1.84*k,1.4168*k,1)
 }
 function objective(save){
  if(sky.here())return sky.objective(save);
  if(temple.here())return temple.objective(save);
  if(room==='h68_0')return townDream.objective(save);
  if(room==='h12_0'){
   // Only the west branch reaches the ladder for the third library book.
   const s=state();
   if(s.pin?.[0]==='woods'&&s.pin[1]===504&&s.booksReturned===2&&!s.book&&dropletsQuest.objective(save))return
  }
  const out=crossings.find(e=>e.to==='returnTown'&&available(e));
  // This landing also leads downstairs. Keep its name visible in Easy
  // mode instead of sending visitors straight back through the tree.
  const label=digging()?'Dig with the Mole Mitts • N · Exit south':
   out&&room!=='h36_16'?'Return to Hyrule Town':rooms[room][2];
  goal={label,auto:false,complete:true};hud();if(save)saveGame()
 }
 function arrivalLayer(e){
  const i=index(e.tx/16,e.ty/16);
  if(tiny&&here()&&!macro()&&onBeam(i))return 2;
  return e.layer===2&&tiny?2:1
 }
 function* pass(e){
  if(yield* townGames.preventExit(e))return;
  const s=state(),from=room,inside=here(e.to);
  if(!inside&&!['returnTown','lake','woods'].includes(e.to))return;
  if(!here(from))s.pin=[from,e.x,e.y];
  if(e.shape==='DIG')rememberWall(inside?e.to:from,inside?e.dst:e.src);
  const direction=e.direction??(e.shape==='DIG'&&inside?0:4);
  const next=macro(e.to)||!!e.minish||tiny;
  const tx=e.tx===4095?hero.position.x*16:e.tx,ty=e.ty===4095?hero.position.z*16:e.ty;
  if(e.to==='h33_0')libraryBooks.mayorEntry(from);
  s.room=e.to;s.layer=e.layer===2?2:1;
  if(e.shape==='HOLE'){
   if(from==='returnTown')yield motion(hero,[760,636]);
   const k=hero.scale.x;
   yield {duration:.32,step(t){hero.scale.setScalar(k*(1-t*t));hero.rotation.y=2*pi*t}}
  }
  tiny=next;
  yield* fadeTo(e.to,tx,ty,()=>{
   hero.rotation.y=pi-direction*pi/4;
   s.layer=arrivalLayer(e);
   populateJourney();
   if(!here())settle()
  });
  yield* dropletsQuest.arrival();
  journeyGoal()
 }
 // Door and ladder interaction stands on the near side of a solid
 // threshold. The source rectangle and arrival pixel stay in ROM space.
 function access(e,x,y){
  if(!available(e)||e.shape.startsWith('BORDER')||e.shape==='HOLE')return false;
  if(e.shape==='DIG'||e.gate===5||e.gate===6)return false;
  const a=x-e.x,b=y-e.y;
  if(e.minish){
   if(room==='returnTown'&&layer()===2&&!(e.bits&2))return false;
   return abs(a)<=Math.max(9,e.rx+4)&&abs(b)<=Math.max(10,e.ry+4)
  }
  const [dx,dz]=D[(e.direction??0)/2];
  if(room==='returnTown'&&a*dx+b*dz>e.rx)return false;
  return abs(a)<=Math.max(e.rx,dx?22:14)&&abs(b)<=Math.max(e.ry,dz?22:14)
 }
 function marker(x,y,name,talk){
  const o=new T.Object3D();o.position.set(x/16,groundHeight(x/16,y/16)+.04,y/16);
  o.userData.name=name;o.userData.talk=talk;return o
 }
 
 function tap(p){
  if(sky.here())return sky.tap(p);
  if(temple.here())return temple.tap(p);
  if(townCucco.playing)return false;
  if(sequence||rolling)return false;
  for(const gate of crossings)if(gate.shape==='DIG'&&digPassage.tap(p,gate.x,gate.y,digging())){
   const e=contact(hero.position.x*16,gate.y);
   if(e?.shape==='DIG'){begin(pass(e));return true}
  }
  if(!inArea())return false;
  if(digging())digPassage.aim(p);
  if(cabinLeaf&&(state().cabinRide||requestCabinRide(p)))return true;
  // The wall west of the inlet is closer to its exit than the ladder
  // is. Redirect the unfinished tap to the boarding point just once.
  if(cabinLeaf&&tiny&&!state().flippers&&dest===p&&!p.cabinApproach&&p.x>=11&&p.x<12&&p.z<5&&hero.position.x<11){
   p.cabinApproach=true;p.path=route(hero.position,{x:11.5,z:7.18});
   return !!p.path.length
  }
  if(ledge())return true;
  const book=libraryBooks.prompt();
  if(book&&hypot(p.x-book.position.x,p.z-book.position.z)<.93){
   begin(book.userData.talk());return true
  }
  if((room==='h98_17'||room==='h65_0')&&typeof townIce!=='undefined'&&townIce.tap(p))return true;
  if(room==='returnTown'&&!tiny&&abs(p.x*16-760)<11&&abs(p.z*16-632)<12&&abs(hero.position.x*16-760)<=8&&abs(hero.position.z*16-624)<6){
   begin(pass(crossings.find(e=>e.shape==='HOLE')));return true
  }
  const rung=ladder();
  if(rung&&hypot(p.x-rung.position.x,p.z-rung.position.z)<.73){
   begin(rung.userData.talk());return true
  }
  for(const o of targets){
   const e=o.userData.gate;
   if(hypot(p.x*16-e.x,p.z*16-e.y)>12||!access(e,hero.position.x*16,hero.position.z*16))continue;
   begin(door(e));return true
  }
  return false
 }
 function prompt(){
  if(sky.here())return sky.prompt();
  if(temple.here())return room==='h96_3'?undefined:templePuzzles.prompt()?.b.o;
  if(!inArea()||sequence)return;
  const book=libraryBooks.prompt();if(book)return book;
  const x=hero.position.x*16,y=hero.position.z*16;
  let best=Infinity,chosen;
  for(const o of targets){
   const e=o.userData.gate;
   if(!access(e,x,y))continue;
   if(arrival?.has(e)&&room==='h35_0'&&y>42)return ladder();
   const d=hypot(e.x-x,e.y-y);
   if(d<best){best=d;chosen=o}
  }
  return chosen
 }
 function* door(e){
  if(locked(e)){
   if(room==='returnTown'&&!e.minish&&townRent.blocked?.(e))yield* townRent.deny(e);
   else yield* townPeople.denied(e);
   if(locked(e))return
  }
  yield* pass(e)
 }
 function target(e){
  if(e.shape.startsWith('BORDER')||e.shape==='DIG'||e.shape==='HOLE')return;
  if(e.gate&&e.gate!==4||e.shape!=='SPECIAL'&&locked(e)&&!['h34_4','h34_9','h45_0','h45_17'].includes(e.to)&&!townRent.blocked?.(e))return;
  const o=marker(e.x,e.y,rooms[e.to][2],()=>door(e));
  o.userData.gate=e;targets.push(o)
 }
 const beamHeight=3.12;
 function height(x,z,y){
  if(elevated(x,z))return beamHeight;
  return y
 }
 // TreeHidingPortal at 680,720. CreateMinishEntrance writes 0x185
 // through 0x198 to the 5×4 patch centred on the manager at 680,736.
 function uncoverStump(){
  for(let n=0;n<20;n++){
   const i=(44+Math.floor(n/5))*W+40+n%5;
   landTypes[i]=389+n;
   groundCodes[i]=[0,0,0,0,0,0,5,15,10,0,0,5,15,10,0,0,0,0,0,0][n]
  }
 }
 function lakeArt(){
  const place=(key,x,z,w,h,d,y=0)=>shrineModel(key,active,x,z,w,h,d,groundBase(x,z)+y);
  place('BdUlrira',42,54.48,3.98,3.32,2.95);
  for(let n=0;n<5;n++)place('ShrineBoard',41.2+.4*n,56.89,.39,.09,1.84,.014);
  place('PanelUpstairs',42,56.15,1.93,.115,.59,.041);
  // Do not cover the middle of the waterline passage or its return pixel.
  for(const x of [12.5,42.5]){
   const z=x===12.5?25.76:49.92;
   place('RanchFieldHole',x,z+.15,.68,0,.49,.036);
   for(const a of [-1,1]){
    place('LAGrassSingle',x+a*.45,z+.16,.5,.38,.45,.04);
    place('ObjBlueQuartz',x+a*.33,z+.26,.12,.17,.12,.07)
   }
  }
  // On reload nature.js has already built a stump from tile 396.
  if(!state().cabinStump)portalArt.hidePortal(place('Tree2',42.5,45.46,4.78,4.29,3.67,-.05))
 }
 function* reveal(){
  yield* portalArt.shakeTree(.058,6);
  for(const [x,z] of [[0,0],[-1,-.5],[1,-.5],[0,.6]])burst('leaf',42.5+x,.91,45.45+z,.92);
  uncoverStump();portalArt.stump(42.5,46);
  yield wait(60);state().cabinStump=true;sound(6);saveGame()
 }
 function treeImpact(){
  if(room!=='lake'||!things.portalTree||!wildRoute.dashing||tiny||sequence)return false;
  const {x,z}=hero.position,a=hero.rotation.y;
  // Sample the blocked pixel just ahead, including a partially solid side.
  const u=x+.19*sin(a),v=z+.19*cos(a);
  if(u<40||u>=45||v<44||v>=47||valid(u,v))return false;
  begin(reveal());return true
 }
 function streetArt(){
  const place=(name,x,z,w,h,d,y=0,yaw=0,tint=0)=>shrineModel(name,active,x,z,w,h,d,y,yaw,tint);
  // The upper strips end north of the roof ridges. Seat each opening on
  // a timber landing and run its braces down the back slope into the roof.
  // These are scenery only. Both walking levels keep their original masks.
  function roofLanding(x,z,lowRoof){
   const y=beamHeight,oak=0xd29b60;
   place('ShrineBoard',x,z,.99,.21,.91,y-.28,0,oak);
   const run=1.24,drop=lowRoof?1.12:.9;
   const length=hypot(run,drop),pitch=Math.atan2(drop,run);
   for(const side of [-1,1]){
    const u=x+side*.36;
    place('WoodFenceSingle',u,z-.32,.17,.98,.17,y-.26,0,oak).rotation.x=pi/2;
    place('WoodFenceSingle',u,z+.18,.18,length,.18,y-.25,0,oak).rotation.x=pi/2+pitch
   }
   for(const offset of [-.16,.16]){
    place('ShrineBoard',x+offset,z+.18+run/2,.32,.11,length,y-.23-drop/2,0,0xffcb89).rotation.x=pitch
   }
   // Match the Cucco roof's stone rim. Keep the centre below Link's
   // feet and the chimney smoke, at the exact upper transfer pixel.
   place('TownWell',x,z,.84,.59,.84,y-.53);
   place('RanchFieldHole',x,z,.53,0,.53,y+.005,0,0x38251f)
  }
  // Upper collision strips 66 and 67 are the two laundry lines and
  // the Cucco roof. They do not occupy street level.
  for(const i of rails){
   const x=i%W+.5,z=Math.floor(i/W)+(upper[i]===66?.25:.75);
   place('ShrineBoard',x,z,.995,.075,.46,beamHeight-.075,0,0xb67c48);
   for(const dz of [-.21,.21])place('WoodFenceSingle',x-.5,z+dz,.052,1,.052,beamHeight-.016).rotation.z=-pi/2;
   if(i%2&&upper[i]===66)place('FairCarpet',x,z+.19,.68,.014,.65,beamHeight-.33,0,0xe3bc76).rotation.x=pi/2
  }
  for(const e of crossings){
   if(e===townRent.thirdDoor)continue; // The garden cottage has its own raised doorstep.
   if(e.to==='h50_11')continue; // The arch and its two streams share one placement.
   if(ghostBlocks(e)||e.gate&&e.gate!==4||['h34_1','h32_37'].includes(e.to)&&locked(e))continue;
   const x=e.x/16,z=e.y/16;
   if(e.minish){
    const high=(e.bits&3)===2,dir=e.facing??e.direction??0;
    const [dx,dz]=D[dir/2];
    const y=high?beamHeight:.013;
    if(high&&e.to==='h34_12'){
     // Carry the single upper walking strip out to the house ridge.
     // Leave the street and its separate Minish crack clear beneath it.
     for(let j=0;j<5;j++)place('ShrineBoard',x+.31+j*.335,z+.97,.332,.14,2.52,y-.23,0,0xcc965c);
     for(const edge of [x+.24,x+1.66])
      place('WoodFenceSingle',edge,z-.25,.12,2.38,.13,y-.24).rotation.x=pi/2;
     place('TownWell',x,z,.64,.87,.63,y-.75);
     continue
    }
    if(high){
     roofLanding(x,z,e.to==='h46_0'||e.to==='h34_6');
     continue
    }
    // The west rental's crack continues up the stone foundation.
    if(e.to==='h34_1')place('RanchFieldHole',x,z+.004,.54,0,.38,.106,0,0x38251f).rotation.x=pi/2;
    place('RanchFieldHole',x-.18*dx,z-.18*dz,.56,0,.48,y,-dir*pi/4);
    for(const n of [-1,1])place('LAGrassSingle',x+n*dz*.33-dx*.17,z+n*dx*.33-dz*.17,.25,.23,.21,y,n*.57);
    continue
   }
   if(e.shape==='DIG'){entrances.digging(x,z,1,!dugEntrance(e));continue}
   if(e.shape==='HOLE')continue;
   const [dx,dz]=D[(e.direction??0)/2];
   if(e.to==='h32_37')place('RanchFieldHole',x,z+.36,.79,0,.74,.01);
   else if(e===carlovDoor){
    // The two roots span the solid halves of the entrance. Leave the
    // centre open and mark the figurine shop with its shell currency.
    const tree=hollowTree(e,'Carlov’s hollow tree');
    townPlaque(tree,'ItemSecretSeashell',-1.21,.38,.57,.17,.65);
    shrineModel('WoodFenceSingle',tree,1.22,.39,.62,.56,.62,-.04);
    shrineModel('FlameLantern',tree,1.22,.39,.45,.69,.45,.52);
    shrineFire(active,x+1.22,tree.position.y+.9,z+.39,.45);
    place('PanelUpstairs',x,z+.49,1.74,.085,.68,tree.position.y-.032)
   }else if(e.to==='h65_0'){
    place('RanchFieldHole',x,z+.21,1.48,0,.89,.012);
   }else{
    // One timber sill across the foot of the facade. Even a side door
    // remains legible from the camera, without changing its entrance.
    const rental=e.to==='h34_1'||e.to==='h34_9';
    const setback=e.to==='h34_9'?.45:.55;
    place('PanelUpstairs',x-dx*setback,z-dz*setback,1.17,rental?.34:.085,.73,-.032,-e.direction*pi/4);
    if(locked(e)&&e.to!=='h34_4')place('ObjClosedDoor',x-.22*dx,z-.22*dz,1.08,1.38,.26,.02,-e.direction*pi/4)
   }
  }
 }
 function potArt(e){
  const u=e.x/16,v=e.y/16;
  const root=group(active,u,groundBase(u,v)+.56,v);
  shrineModel('ObjBigPot',root,0,0,1.36,1.12,1.34,-.56,0,0x67999b);
  root.name='Town portal pot';
  const leaves=shrineModel('LAGrassSingle',root,0,0,.79,.31,.74,.45,.56,0x88df58);
  const shine=shrineModel('ObjBlueQuartz',root,0,0,.2,.26,.2,.86,0,0xffdb71,0xffa933);
  root.rotation.z=e.up?0:pi;
  Object.assign(e,{root,leaves,shine,base:root.position.y});
  leaves.visible=shine.visible=e.up
 }
 // Detached houses keep their own room/transfer handlers but use the
 // same jar orientation flag, Cane collision and portal animation.
 function installJar(e){
  const o={...e,up:!!e.type2!==!!state().jars?.[e.addr]};
  pots.push(o);potArt(o);flames.outdoorPacci.install({open:()=>false})
 }
 function updatePots(dt){
  if(flames.outdoorPacci.update(dt))return true;
  for(const e of pots){
   e.shine.rotation.y+=dt*3;e.shine.position.y=.9+.07*sin(time*4);
   if(!e.flip)continue;
   e.flip=Math.max(0,e.flip-dt);
   const t=e.flip/.52;
   e.root.rotation.z=pi*(e.up?t:1-t);
   e.root.position.y=e.base+3.8*t*(1-t);
   if(!e.flip){e.leaves.visible=e.shine.visible=e.up;saveGame()}
  }
 }
 function portal(){
  if(room!=='h34_20'&&(!inArea()||macro()||layer()!==1))return;
  for(const o of pots)if(o.up&&!o.flip&&abs(hero.position.x*16-o.x)<24&&abs(hero.position.z*16-o.y)<24)
   return {x:o.x,y:o.y,type:1,type2:2}
 }
 function hitJar(x,z){
  if(dropletsTraps.flip?.(x,z))return true;
  const o=pots.find(p=>p.root&&!p.flip&&hypot(x-p.x/16,z-p.y/16)<.82);
  if(!o)return false;
  o.flip=.52;o.up=!o.up;
  const flags=state().jars??={};flags[o.addr]=!flags[o.addr];
  o.shine.visible=o.leaves.visible=false;sound(6);return true
 }
 function nearbyStep(x,z){
  if(valid(x,z))return [x,z];
  // For a scripted exit embedded in a wall (e.g. fireplace), finish
  // the step on the closest clear pixel on the room side of that lip.
  for(let n=1;n<=32;n++)for(let j=0;j<=n*2;j++){
   const k=j%2?-(j+1)/2:j/2;
   for(const [a,b] of [[k,n],[n,k],[-n,k],[k,-n]]){
    const u=x+a/16,v=z+b/16;
    if(valid(u,v))return [u,v]
   }
  }
 }
 function settle(){
  const p=hero.position;
  if(digging()){
   const gates=digGates(room),x=p.x*16,y=p.z*16;
   let gate=gates.find(e=>matches(e,x,y));
   // Older saves can be beyond a transfer on disconnected scenery.
   // Prefer their recorded entrance to opening the other woods tunnel.
   if(gate||caveExterior(index(p.x,p.z))){
    const pin=state().pin;
    gate??=gates.find(e=>pin?.[0]===e.to&&pin[1]===inbound(e).x&&pin[2]===inbound(e).y)??
     gates.sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y))[0];
    const entry=inbound(gate);
    placeAt(hero,entry.tx,entry.ty);focus.copy(p)
   }
   // The centre of the first paving row is still inside the cave.
   // A pre-fix save there also needs the wall behind it unsealed.
   const i=index(p.x,p.z);
   gate??=gates.find(e=>i===digWall(e.src,W)+W||landTypes[i]===11&&(i/W|0)===(e.y>>4));
   if(gate){
    const plug=rememberWall(room,gate.src);
    if(landTypes[plug]===615){excavated(plug);townArt.removeSoil(plug)}
    hero.rotation.y=pi
   }
  }
  const q=nearbyStep(p.x,p.z);
  if(q)placeAt(hero,q[0]*16,q[1]*16);
  roadStart=[p.x*16,p.z*16];latch()
 }
 function resized(){
  if(!inArea())return;
  state().layer=1;scale();
  if(here())townPeople.resize();
  settle()
 }
 function* climb(x,z){
  const p=hero.position,a=p.clone(),up=layer()!==2;
  state().layer=up?2:1;
  const end=nearbyStep(x,z+(up?-1:room==='h35_3'?2:1));
  if(!end){state().layer=up?1:2;return}
  const b=new V(end[0],groundHeight(...end)+.04,end[1]);
  yield {duration:.44,step(t){p.lerpVectors(a,b,t)}};
  latch();journeyGoal()
 }
 function* pushShelf(){
  const o=townArt.shelf(),x=o.position.x;
  hero.rotation.y=-pi/2;cue(hero,'push',null,.48);sound('bookSlide');
  yield {duration:.48,step(t){o.position.x=x-t}};
  release(hero);state().shelfMoved=true;
  shelfMask();rails.delete(5*W+8);rails.add(5*W+5);
  saveGame()
 }
 function byCafeShelf(){
  if(room!=='h35_1'||tiny||layer()!==1||state().cafeShelf)return false;
  const {x,y}=townGamesData.cafeShelf,p=hero.position;
  return p.x*16>=x+12&&p.x*16<x+29&&abs(p.z*16-y)<9
 }
 function byHouseShelf(){
  const p=hero.position;
  return room==='h34_7'&&tiny&&state().bracelets&&!bookshelf()&&p.x>=9&&p.x<10.35&&abs(p.z-5.5)<.74
 }
 function* slideCafeShelf(){
  if(!byCafeShelf())return;
  const e=townGamesData.cafeShelf,o=townArt.shelf(),p=hero.position,start=p.x;
  hero.rotation.y=-pi/2;cue(hero,'push',null,32/60);sound('bookSlide');
  yield {...wait(32),step(t){
   o.position.x=(e.x+e.travel*t)/16;
   p.x=start+e.travel*t/16
  }};
  state().cafeShelf=true;cafeMask();release(hero);journeyGoal()
 }
 function ladder(){
  if(!rails||!here()||macro())return;
  const p=hero.position;
  if(room==='h35_1'&&!state().cafeShelf){
   if(byCafeShelf())return marker(townGamesData.cafeShelf.x,townGamesData.cafeShelf.y,'Push shelf',slideCafeShelf);
   return
  }
  if(byHouseShelf())
   return marker(136,88,'Push shelf',pushShelf);
  if(!tiny)return;
  const up=layer()!==2;
  function next(x,z){
   // The bakery oven covers the normal foot of its rungs. Climb
   // directly from the first free row south of the oven.
   if(hypot(p.x-x,p.z-z)>(room==='h35_3'&&up?2.45:1.49))return;
   return marker(x*16,z*16,up?'Climb up':'Climb down',()=>climb(x,z))
  }
  if(room==='h34_7'&&bookshelf()){
   const o=next(5.5,5.63);if(o)return o
  }
  for(const i of rails){
   if(upper[i]!==98&&upper[i]!==99)continue;
   const x=i%W+(upper[i]===98?.25:.75),z=Math.floor(i/W)+1.5;
   // Use the ladder's actual landing half, including the narrow slot
   // to the right of the carpenter's cabinet.
   if(libraryBooks.ladderBlocked(x*16,(z+1)*16))continue;
   const o=next(x,z);
   if(o)return o
  }
 }
 function excavated(i){
  if(landTypes[i]===615){
   // sub_0807B820 changes a 3×2 wall into the cave mouth.
   for(let n=0;n<6;n++){
    const j=i+n%3-1+(n>2?W:0);
    landTypes[j]=[620,621,622,623,624,626][n];groundCodes[j]=n%3===1?39:15;
    if(n<3&&upper){upperTypes[j]=627+n;upper[j]=15}
   }
   // Stop a roll within the outdoor re-entry strip.
   if(!digging())groundCodes[i]=15;
   return
  }
  landTypes[i]=756;groundCodes[i]=0;
  // Both the town tunnel and the Lake Woods cave use this rim. Leaving
  // its lower half solid cuts off the town's western chest and ladder.
  if(landTypes[i-W]===754){landTypes[i-W]=756;groundCodes[i-W]=0}
 }
 function dig(){
  if(townCucco.playing)return false;
  if(!dungeon.fort?.mitts||tiny||room!=='woods'&&!inArea())return;
  const p=hero.position;
  if(digging()){
   const k=Math.round(hero.rotation.y*2/pi+4)%4,[dx,dz]=D[(2-k+4)%4];
   let i=index(p.x,p.z)+dx+dz*W;
   if(dz>0&&landTypes[i]===754)i+=W;
   if(groundCodes[i]===15&&townArt.soilType?.(landTypes[i])&&landTypes[i]!==618)return {soil:i};
   if(dz<=0)return
  }
  return (room==='woods'?R.exits.woods:crossings).find(e=>e.shape==='DIG'&&abs(p.x*16-e.x)<18&&abs(p.z*16-e.y)<25)
 }
 function* tunnel(e){
  yield* fortRoute.shovel(true,()=>{
   sound('crack');
   if(e.soil!==undefined){
    excavated(e.soil);
    (state()[dugKey()]??=[]).push(e.soil);townArt.removeSoil(e.soil);
    burst('rock',e.soil%W+.5,.45,(e.soil/W|0)+.5,.65)
   }
  });
  if(e.soil!==undefined)saveGame();else yield* pass(e)
 }
 // Tile entities use a 64-wide metatile address for small chests. The
 // large ones store the actual X and Y in separate halfwords instead.
 function addTreasures(){
  if(room==='h35_5'?!state().phonographOpen:room!=='returnTown'&&room!=='h17_2'&&![12,15,46,50,65,98].includes(terrain.area))return;
  for(const record of R.tileEntities[room]||[]){
   const {addr,type,paramB,paramC,paramD}=record;
   if(type!==2&&type!==3)continue;
   const x=type===2?(paramC&63)+.5:paramC/16,z=type===2?(paramC>>6)+.5:paramD/16;
   const id=paramB&255,amount=paramB>>8;
   if((id===69||id===70)&&!dropletsCaves.cleared())continue;
   if(room==='h65_0'&&record.paramA===10&&!townUnderground.delivered())continue;
   if(journeyLocks.some(o=>o.userData.rom===addr))continue;
   // Both outdoor boxes sit on the upper tile over a blank lower tile.
   // Keep the 15 mask here so the open lid is just as solid as the closed one.
   if(room==='returnTown'&&type===2&&(paramD&1)){
    const i=index(x,z);
    if(landTypes[i]===784)groundCodes[i]=upper[i]
   }
   const o=shrineProp('chest',x,z);
   o.userData.rom=addr;
   if(type===3)o.scale.multiplyScalar(1.38);
   journeyLocks.push(o);
   const taken=!!dungeon.road.caveChests?.[addr];
   o.setOpen(Number(taken));
   if(taken)continue;
   if(room==='returnTown')o.userData.approach=()=>!tiny;
   o.userData.name='Open chest';
   people.push(npc(o,function*(){
    if(dungeon.road.caveChests?.[addr])return;
    face(hero,o);sound(3);
    yield {duration:.42,step(t){o.setOpen(t)}};
    delete o.userData.talk;
    (dungeon.road.caveChests??={})[addr]=true;
    if(id===69||id===70){
     state()[id===69?'bracelets':'flippers']=true;
     yield* item(id,id===69?'ItemPowerBraceletLv1':'ItemFlippers')
    }else if(id===92){
     yield* townFusion.chestPiece(amount)
    }else if(id===63)yield* reward(id,amount);
    else{
     creditRupees([50,100,200][id-87]);
     yield* item(id,['ItemRupeePurple','ItemRupeeSilver','ItemRupeeGold'][id-87])
    }
    journeyGoal()
   }))
  }
 }
 // The north lip of the Pacci chamber is two rows of cliff over a
 // single socket. Resolve the shot and the wind-up with the same logic
 // used by Lon Lon Ranch and the Cave of Flames.
 function launch(x,z,[dx,dz],high){
  if(high&&dz===-1&&valid(x,3.5))return [x,3.5];
  for(const [a,b] of [[dx,dz],[-dx,-dz],[-dz,dx],[dz,-dx]])
   if(valid(x+a,z+b)&&groundHeight(x+a,z+b)<.5)return [x+a,z+b];
  return [x,z+1]
 }
 function ledge(){
  if(sequence||rolling||!['h98_1','h98_2'].includes(room))return false;
  const {x,z}=hero.position;
  if(!upperPath(x,z))return false;
  if(room==='h98_2'){
   if(z<3.36||abs(x-8.5)>.54||!(dest?dest.z>4:keys.s||keys.arrowdown))return false;
   begin(flames.outdoorPacci.drop(8.5,7.5))
  }else{
   if(x>19.65||abs(z-8.5)>.54||!(dest?dest.x<19:keys.a||keys.arrowleft))return false;
   // Both wall columns (17 and 18) are solid on the lower layer.
   begin(flames.outdoorPacci.drop(16.5,8.5))
  }
  return true
 }
 function populate(){
  if(!inArea())return;
  scale();
  if(sky.here())return sky.populate();
  if(temple.here())return temple.populate();
  if(room==='h17_4')castorPads.populate();
  if(room==='h68_0')return townDream.populate();
  if(room==='h65_0'||room==='h15_0')roadEnemies.spawn(R.entities[room]);
  if(room==='h65_0'){
   // smokeParticle.c treats ACT_TILE_46 (0x367, 0x368) as split rock.
   // Use the ordinary blast list and bombCaves' tile-address save keys.
   for(let i=0;i<landTypes.length;i++){
    if(landTypes[i]!==871&&landTypes[i]!==872)continue;
    const x=i%W+.5,z=Math.floor(i/W)+.5;
    const o=roadModel('ObjSplitCaveRock',x,z,1.08,.94,1.05,-.028,.24,0xacc7dd);
    o.name='Cracked block';
    roadBoulders.set(i,{o,e:{x:x*16,y:z*16,addr:room+':'+i,replacement:11}})
   }
  }
  if(room==='returnTown'&&typeof townRent!=='undefined')townRent.populate();
  if(room==='returnTown')townGames.street();
  if(room==='h34_7'||room==='h35_1'){
   townArt.installShelf();
   const cafe=room==='h35_1';
   registerPush(townArt.shelf(),{width:cafe?1.5:3,allowTiny:!cafe,
    action:dx=>dx<0&&(cafe?byCafeShelf()&&slideCafeShelf():byHouseShelf()&&pushShelf())})
  }
  if(digging())townArt.installSoil?.();
  if(typeof townIce!=='undefined')townIce.populate(addTreasures);
  if(splitRoom())splitBlock();
  addTreasures();
  if(room==='h98_2')flames.outdoorPacci.install({open:i=>landTypes[i]===113,target:launch});
  if(pots.length){
   flames.outdoorPacci.install({open:()=>false});
   for(const e of pots)potArt(e)
  }
  if(room==='h40_5')cabinPad();
  if(here())townPeople.populate(room);
  if(room==='lake')lakeArt();
  libraryBooks.populate();dropletsQuest.populate();dropletsTraps.populate();
  for(const e of crossings)target(e);
  if(room==='returnTown'){
   restoreMarketPosition();
   // Older saves can be centred on the alley tile now occupied by the
   // dog. Leave a grown player north of the gate without opening it.
   const p=hero.position;
   if(!tiny&&wildTown.dogBlocks(index(p.x,p.z))&&valid(120/16,522/16)){
    placeAt(hero,120,522);roadStart=[120,522]
   }
  }
  dropletsCaves.populate(addTreasures);
  if((here()||tiny&&room==='returnTown')&&!inLily()&&!state().trials?.[room]?.active)settle();else latch();
  flippers.sync(true)
 }
 function update(dt){
  if(splitRoom())sanctuary.outdoorSplit(dt);
  if(room==='returnTown')townGames.carpetFrame(dt);
  if(room==='returnTown'&&townGames.bellFrame(dt))return true;
  if(sky.here())return sky.update(dt);
  if(temple.here())return temple.update(dt);
  if(room==='h17_4'&&castorPads.update(dt))return true;
  if(room==='h68_0')return townDream.update(dt);
  if(room==='lake'&&dropletsLedges.update(dt))return true;
  if(treeImpact())return true;
  if(typeof townIce!=='undefined'&&townIce.update(dt))return true;
  if((room==='h46_2'||room==='h98_20')&&gust.active)vacuum(dt);
  if(dropletsQuest.checkHint()||dropletsCaves.update(dt)||dropletsTraps.update(dt))return true;
  if(libraryBooks.tick(dt))return true;
  wildTown.watchCats(dt);if(sequence)return true;
  if(here()&&typeof townPeople!=='undefined')townPeople.tick?.(dt);
  if(ledge())return true;
  if((pots.length||room==='h98_2')&&updatePots(dt))return true;
  if(sequence||rolling||gust.active||roadItems.holding||roadItems.spinning)return true;
  if(byCafeShelf()&&hero.position.x*16<=175&&(keys.a||keys.arrowleft)){
   begin(slideCafeShelf());return true
  }
  const x=hero.position.x*16,y=hero.position.z*16;
  if(arrival?.size)for(const e of arrival)if(!matches(e,x,y))arrival.delete(e);
  const e=contact(x,y,true);
  if(e){begin(pass(e));return true}
  return false
 }
 // sub_0801A570 checks the corner type and the entire leading row.
 // The school block (0x36a) is north-only. The underground block
 // (0x369) has walls at the sides and can slide along the passage.
 function splitRoom(){return room==='h17_2'||room==='h65_0'}
 function splitBlock(){
  const school=room==='h17_2',key=school?'schoolPush':'undergroundPush';
  const first=landTypes.indexOf(school?874:873),left=first%W,row=first/W|0;
  const width=landTypes.indexOf(879,first)-first+1;
  if(first<0||width!==(school?4:3))throw Error('Missing split block in '+room);
  const s=state(),center=left+width/2;
  let top=row;
  sanctuary.state().lit=[];
  for(const [i,t] of landTypes.entries())if(t===789){
   const x=i%W+.5,z=(i/W|0)+.5;
   shrineModel('ShrinePlate',active,x,z,.93,.046,.93,.008,0,0x7aff96,0x2d9a51);
   shrineModel('ObjBlueQuartz',active,x,z,.32,.073,.32,.056,.76,0xffffa7,0x99cc33)
  }
  const stone=shrineProp('block',center,row+width/2,{w:width-.04,d:width-.04,h:1.26,tileType:school?865:866,oneWay:school});
  const directions=school?[-1]:[-1,1];
  const points=directions.map(d=>roadPoint('Push together',center*16,0,()=>push(d)));
  // The prompt markers are on the two edges. Test contact against the
  // stone itself and keep the same permitted faces and clone checks.
  registerPush(stone,{width,allowTiny:true,action:(_,dz)=>
   directions.includes(dz)&&free(dz)&&(!tiny||s.bracelets)&&push(dz)});
  function free(d){
   const i=(d<0?top-1:top+width)*W+left;
   for(let n=0;n<width;n++)if(groundCodes[i+n]!==0)return false;
   return true
  }
  function move(d){
   const from=(d<0?top+width-1:top)*W+left,to=(d<0?top-1:top+width)*W+left;
   groundCodes.fill(0,from,from+width);groundCodes.fill(15,to,to+width);
   top+=d;refresh()
  }
  function refresh(){
   stone.position.z=top+width/2;
   points.forEach((p,i)=>{
    p.position.z=top+(directions[i]<0?width:0);
    p.userData.reach=width/2+.1;p.visible=free(directions[i])
   })
  }
  const offset=s[key]||0,dir=-Math.sign(offset);
  if(directions.includes(dir))for(let n=0;n<Math.abs(offset)&&free(dir);n++)move(dir);
  if(top===row)refresh();
  function* push(d){
   const edge=top+(d<0?width:0),p=hero.position,u=p.x-left,v=(edge-p.z)*d;
   if(v<0||v>1.1||u<0||u>=width||!free(d))return;
   if(tiny&&!s.bracelets){sound('block');return}
   const group=[0,...sanctuary.clones.filter(c=>!c.contact&&!c.dz).map(c=>c.dx)];
   const columns=new Set(group.map(dx=>Math.floor(u+dx)));
   for(let n=0;n<width;n++)if(!columns.has(n)){
    sound('block');note(school?'Line up four Links along the south edge.':'Line up three Links along the block.');return
   }
   const x=p.x,z=p.z;
   hero.rotation.y=d<0?pi:0;cue(hero,'push',null,32/60);sound('lift');
   yield {...wait(32),step(t){
    stone.position.z=top+width/2+d*t;
    p.x=x+(Math.floor(x)+.5-x)*t;p.z=z+(edge+d*.5-z)*t
   }};
   move(d);s[key]=row-top;release(hero);journeyGoal()
  }
 }
 return {here,macro,splitRoom,bookshelf,active:inArea,layer,objects,portals,progress,prepare,mask,blocked,open,dryCrossing,cabinRide,obstacles:()=>solid,
  height,beamHeight,carlovDoor,streetArt,populate,pass,contact,objective,nav,update,portal,hitJar,installJar,updatePots,resized,ladder,prompt,arrivalLayer,
  dig,tunnel,available,locked,settle,access,tap,caveExterior}
})();

