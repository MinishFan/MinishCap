'use strict';
// A separate overlay keeps the early trip through the east field and
// the Castle escort on their original exits and entity lists.
Object.assign(cartridge.rooms,wildROM.rooms,windROM.rooms);
const wildRoute=(()=>{
 const R={...wildROM};
 for(const k of ['rooms','tileChanges','entities','tileEntities','exits','seams'])R[k]={...windROM[k],...wildROM[k]};
 R.exits.wilds=[...windROM.exits.wilds,...wildROM.exits.wilds];
 const here=(id=room)=>Object.hasOwn(R.rooms,id),state=()=>dungeon.wild??={};
 const names={westernWood:'Western Wood',woodCenter:'Western Wood',woodSouth:'Western Wood',
  wilds:'Castor Wilds',ranch:'Lon Lon Ranch',ranchCave:'Lon Lon Ranch',ranchHouse:'Ranch House',
  ranchEast:'Lon Lon Stable',lake:'Lake Hylia',syrup:'Syrup’s Hut',shoeShop:'Shoe Shop',shoeBench:'Rem’s Workbench'};
 const outside=id=>windRoute.outdoor(id)||['westernWood','woodCenter','woodSouth','wilds','ranch','lake'].includes(id);
 const region=id=>id.startsWith('ranch')?'LON LON RANCH':id.startsWith('shoe')?'HYRULE TOWN':
  id==='syrup'?'MINISH WOODS':id==='lake'?'EASTERN HYRULE':'WEST HYRULE';
 for(const [id,m] of Object.entries(R.rooms)){
  roadRooms[id]=windROM.rooms[id]?windRoute.title(id):[names[id],region(id),outside(id)?id==='wilds'?3:0:id==='ranchCave'?6:4];
  rooms[id]=[m.area,m.index,...roadRooms[id]]
 }
 const X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const index=(x,z)=>Math.floor(z)*W+Math.floor(x);
 const ranchInside=()=>room==='ranchHouse'||room==='ranchEast';
 let arrival,door,block,lamps,topLayer,anchor,onMud=false,soaked=0,charging=0,running=false,press=false;
 function reset(){
  bootsImpact.reset();windRoute.reset();ranchCane.reset();stones.clear();air.length=0;lastCell=-1;
  arrival=door=block=lamps=topLayer=anchor=null;soaked=charging=0;onMud=press=running=false
 }
 function tiles(id){
  roadTiles(R.tileChanges[id]);
  if(id==='wilds')wildArt.terraces();
  if(windRoute.here(id))windRoute.tiles(id);
  if(id==='shoeBench'&&!state().remAsleep&&!state().boots){
   roadTiles(R.benchBarrier);roadTiles(R.benchLip)
  }
  if(id==='ranchCave'){
   sanctuary.state().lit=[];
   if(state().block)moveBlock()
  }
  const top=R.rooms[id].top;
  if(top){
   topLayer={types:new Uint16Array(raw64(top.types)),codes:new Uint8Array(raw64(top.collision))};
   for(const e of R.tileChanges[id]||[])if(e.layer===2){
    topLayer.types[e.y*W+e.x]=e.type;topLayer.codes[e.y*W+e.x]=e.collision
   }
  }
 }
 function moveBlock(){
  // Move the entire two-tile face to the four sockets on the north side.
  for(let y=7;y<=8;y++)for(let x=10;x<=11;x++){
   const i=y*W+x;
   landTypes[i-2*W]=landTypes[i];groundCodes[i-2*W]=groundCodes[i];
   landTypes[i]=11;groundCodes[i]=0
  }
 }
 function upper(i){
  return topLayer&&topLayer.types[i]&&(landTypes[i]===784||room==='ranchCave'&&topLayer.types[i]===164)
 }
 function passable(i){
  const c=groundCodes[i];
  if(windRoute.here()&&windRoute.passable(i))return true;
  if(room==='ranch'&&ranchCane.open(i))return true;
  if(room==='shoeShop'&&tiny&&topLayer.types[i]===774)return true; // narrowed by blocked()
  if(upper(i))return topLayer.codes[i]===0||topLayer.codes[i]===39;
  return c===35||c===39||landTypes[i]===135||landTypes[i]===16407||room==='wilds'&&(landTypes[i]===458||landTypes[i]===460)
 }
 function blocked(x,z){
  const i=index(x,z);
  if(windRoute.here()&&windRoute.blocked(x,z))return true;
  if(room==='shoeShop'){
   // The pot's east exit is (70,43), on the lower layer under the
   // left shelf. The desk ladder at (116,88) is a separate transfer.
   if(topLayer.codes[i]===15&&!(tiny&&x>=4&&x<4.56&&z>=2&&z<3))return true;
   if(x>=5&&x<8&&z>=2&&z<4)return true; // enclosed space behind the desk
   if(tiny&&topLayer.types[i]===774){
    const ladder=R.exits.shoeShop.find(e=>e.to==='shoeBench');
    // Keep only the ladder and its south approach clear of the lower desk.
    return !specialWarpContact(ladder,x*16,Math.min(z*16,ladder.y))
   }
  }
  if(room==='shoeBench'&&bootsQuest.benchBlocked(x,z))return true;
  if(stones.has(i)||room==='wilds'&&roadEnemies.blocked?.(x,z))return true;
  if(room==='ranchHouse'&&!bootsQuest.doorOpen&&!tiny&&
    (abs(x-6.5)<.51&&abs(z-8.5)<.51||abs(x-11.5)<.51&&abs(z-5.5)<.51))return true;
  if(upper(i)&&topLayer.codes[i]===15)return true;
  if(ranchInside()&&!tiny&&fixtures.some(o=>o.kind==='pot'&&o.solid&&abs(x-o.position.x)<.49&&abs(z-o.position.z)<.49))return true;
  if(room==='ranch'&&!tiny&&!bootsQuest.doorOpen&&z>=39&&z<40&&(x>=21&&x<22||x>=24&&x<25))return true;
  return false
 }
 function portal(){
  if(!here())return;
  for(const e of R.entities[room]){
   const stone=e.kind==='object'&&e.subtype===56;
   if(!stone&&!(e.kind==='manager'&&e.subtype===3&&e.type===0&&landTypes[(e.y>>4)*W+(e.x>>4)]===401))continue;
   if(hypot(e.x-X(),e.y-Y())<(stone?30:32)&&onHeroLevel(groundHeight(e.x/16,e.y/16,1)))return stone?{...e,type:1,type2:2}:e
  }
 }
 function match(e,x,y){
  // Furniture installs ACT_TILE_63 at the head of the ladder.
  if(room==='shoeBench')return landTypes[index(x/16,y/16)]===16500;
  if(room==='ranchCave'&&e.shape==='BORDER_NORTH')return abs(x-56)<8&&y<=26;
  if(room==='ranchCave'&&e.shape==='BORDER_SOUTH')return abs(x-168)<8&&y>=236;
  if(e.shape==='ARMOS'||e.fusion&&!townFusion.done(e.fusion)||e.to==='ruins0'&&room==='wilds'&&!dungeon.wind?.opened)return false;
  if(e.minish){
   if(!tiny)return false;
   // At the water's north lip, the four-pixel route sample is y=110.
   // Test the next pixel of the attempted step before the water mask.
   if(room==='wilds'&&e.to==='castorPath'&&e.y===112&&Math.floor(y)===110&&
      (keys.s||keys.arrowdown||dest?.z>=7))return specialWarpContact(e,x,y+1);
   return specialWarpContact(e,x,y)
  }
  if(e.to==='castorMinish'||e.to==='ruinsMinish')return tiny&&abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry;
  // Minish crack rooms transfer at the north slit in the rock face.
  // The wall above the slit stays solid. Its front row is y=32.
  if(windRoute.crack(room)){
   const slit=R.entities[room].find(a=>a.kind==='object'&&a.subtype===77&&a.type===11);
   return abs(x-(slit?.x??120))<9&&y<=36
  }
  if(tiny&&room!=='shoeBench'&&!windRoute.large(room))return false;
  if(room==='ranchHouse'&&!bootsQuest.doorOpen)return false;
  // Type 416 blocks the lower half of the stair. Touch the accessible
  // lip of 413 with Link's feet, retaining the original return address.
  if(room==='ranch'&&e.to==='ranchCave'&&e.tx===56)
   return abs(x-e.x)<e.rx&&y>=e.y-8&&y<=e.y;
  if(room==='ranch'&&(e.to==='ranchHouse'||e.to==='ranchEast')&&!bootsQuest.doorOpen)return false;
  if(e.rx){
   const u=x-e.x,v=y-e.y;
   return abs(u)<e.rx&&abs(v)<e.ry||(e.direction===0||room==='castorPassage'||room==='darknutHall')&&abs(u)<e.rx&&v>=0&&v<=12||
    e.direction===6&&u>=0&&u<=11&&abs(v)<e.ry
  }
  return roadBorder(e.shape,x,y)
 }
 const ruinEdges=new Map();
 function tallGrassAt(m,x,y){
  if(!ruinEdges.has(m))ruinEdges.set(m,new Uint8Array(raw64(m.bottom.collision)));
  return ruinEdges.get(m)[(y>>4)*(m.w>>4)+(x>>4)]===95
 }
 function transfer(x,y){
  if(!dungeon.wild?.reunion)return;
  const special=windRoute.special(x,y);if(special||room.startsWith('armos'))return special;
  for(const e of R.exits[room]||[]){
   if(!match(e,x,y))continue;
   if(arrival?.addr===e.addr&&match(e,arrival.x,arrival.y))continue;
   const tx=e.tx===4095?x+e.dx:e.tx,ty=e.ty===4095?y+e.dy:e.ty;
   const m=cartridge.rooms[e.to];
   if(tx<0||ty<0||tx>=m.w||ty>=m.h)continue;
   return {...e,tx,ty,tiny:!!e.minish||room==='shoeBench'||windRoute.large(room)||windRoute.large(e.to)}
  }
  if(tiny&&!ranchInside()&&!windRoute.outdoor(room)&&!windRoute.large(room)||room==='ranchHouse'&&!bootsQuest.doorOpen)return;
  for(const e of R.seams[room]||[]){
   if(!roadBorder('BORDER_'+e.side,x,y))continue;
   const m=cartridge.rooms[e.to],direction={NORTH:0,EAST:2,SOUTH:4,WEST:6}[e.side],u=x+e.dx,v=y+e.dy;
   if(direction%4===0?(u<0||u>=m.w):(v<0||v>=m.h))continue;
   const tx=direction===2?10:direction===6?m.w-10:u,ty=direction===4?10:direction===0?m.h-10:v;
   // The cut on this side of the Wind Ruins only lasts for this visit.
   // Do not put Minish Link into standing tall grass on the opposite map.
   if(tiny&&windRoute.outdoor(room)&&tallGrassAt(m,tx,ty))continue;
   return {to:e.to,direction,tx,ty,tiny}
  }
 }
 function objective(mark,n){
  const w=state(),x=X(),y=Y();
  n=Math.max(n,w.crossed?84:w.boots?83:w.mushroom?82:w.ranchOpen?81:w.ranchKey?80:
   w.remMinish?79:w.remAsleep?78:w.dashHint?77:w.takeover?76:75);
  if(windROM.rooms[room]||room==='wilds'&&w.crossed)return windRoute.objective(mark,n);
  const back=w.dashHint&&!w.boots;
  const ranchChest=wildROM.tileEntities.ranchCave.find(e=>e.type===2);
  const unclaimed=!dungeon.road.caveChests?.[ranchChest.addr];
  switch(room){
   case 'returnTown':
    if(!back)mark('Take the west road to Trilby Highlands',4,240);
    else if(!w.remMinish||w.mushroom)mark('Visit Rem at the shoe shop',376,528);
    else mark('Take the east road to Lon Lon Ranch',1004,240);
    break;
   case 'trilby':
    if(back)mark('Return to Hyrule Town',476,560);
    else if(stones.size&&y<672&&x>176)mark('Take the east ladder into Trilby Passage',280,644);
    else if(stones.size&&y>=672&&x>240&&y<792)mark('Push the boulder north to open a shortcut',344,664);
    else mark('Head south to Western Wood',360,956);
    break;
   case 'tunnel':
    if(x<128||!canSlide())mark('Climb the west ladder',56,24);
    else if(sanctuary.clone)mark('Push the block west together',block.position.x*16,96);
    else mark('Charge the sword and use two panels in one column',248,88);
    break;
   case 'field':if(back)mark('Return to Hyrule Town',504,4);else mark('Head west to Western Wood',4,104);break;
   case 'westernWood':
    if(back)mark('Go north to Trilby Highlands',360,4);
    else if(x>230&&y<350)mark('Follow the road south around the trees',336,408);
    else mark('Cross the west bridge to Castor Wilds',4,88);
    break;
   case 'woodCenter':case 'woodSouth':mark('Return north to Western Wood',296,4);break;
   case 'wilds':
    if(!w.boots&&!w.seen?.[26])mark('Approach the edge of the swamp',928,536);
    else if(!w.boots)mark('Return to Hyrule Town for faster shoes',1004,568);
    else if(!w.crossed)mark('Hold Shift to dash west across the swamp',760,536);
    else setRoadEnd('Explore Castor Wilds');
    break;
   case 'shoeShop':
    if(!w.dashHint||w.boots||w.remMinish&&!w.mushroom&&!tiny)mark('Leave the shop to the east',236,88);
    else if(tiny&&w.remMinish||!tiny&&!w.remMinish)mark(tiny?'Grow at the pot • R':'Shrink at the pot • R',48,46);
    else if(tiny)mark('Climb onto Rem’s workbench',116,88);
    else mark('Wake Rem with the mushroom',104,81);
    break;
   case 'shoeBench':
    if(!w.remMinish)mark('Speak to the Town Minish',152,168);
    else mark('Climb down from the workbench',280,280);
    break;
   case 'ranch':
    if(tiny&&y<120&&x>=205){
     const chest=bootsBranchesROM.tileEntities.h39_0[0],opening=bootsBranchesROM.exits.ranch[0];
     if(dungeon.road.caveChests?.[chest.addr])mark('Grow at the stump • R',280,48);
     else mark('Cross the plank to the Minish opening',opening.x,opening.y)
    }
    else if(!tiny&&y<78&&x<=144)mark('Drop back to the ranch',88,72);
    else if(tiny&&!w.ranchOpen&&!w.ranchKey)mark('Enter the little hole on the left',316,632);
    else if(tiny)mark('Grow at the stump • R',344,544);
    else if(x<64&&abs(y-560)<48&&roadBoulders.size)mark('Bomb the cracked stones • B',56,560);
    else if(w.mushroom||w.boots||!w.remMinish){
     if(x>480&&y>866&&stones.has(index(30.5,56.5)))mark('Push the boulder west into the hole',488,904);
     else if(x>576&&y>570&&y<790)mark('Take the lower trail through Lake Hylia',716,760);
     else if(x>373&&y>430&&y<683)mark('Go back through the stable',392,632);
     else mark('Return to Hyrule Town',4,560)
    }else if(w.ranchKey)mark('Give the key to Talon',304,656);
    else if(!w.ranchOpen)mark('Shrink at the ranch stump • R',344,544);
    else if(y>=570&&x>576)mark('Take the eastern road to Lake Hylia',716,760);
    else if(x<370&&y>520)mark('Walk through the ranch house',344,632);
    else if(dungeon.rupees<60&&unclaimed&&y>400)mark('Find Rupees for Syrup in the ranch cave',232,436);
    else if(y<148&&x>=205&&x<=418)mark('Jump south into the first whirlwind',392,120);
    else if(y>=236&&y<352&&x>=358&&x<650)mark('Jump south into the second whirlwind',616,392);
    else if(y<232&&x>162||x>=640&&y<410)mark('Aim the Cane north into the hole',264,168);
    else if(x>370&&y>400)mark('Follow the pasture up the east side',664,400);
    else mark('Go north around the east side',664,202);
    break;
   case 'ranchHouse':case 'ranchEast':
    if(room==='ranchEast'&&!w.ranchOpen)mark('Enter the house on the left',4,88);
    else if(tiny&&!w.ranchKey)mark('Grow at the pot • R',48,94);
    else if(w.looseKey)mark('Pick up the ranch key',w.looseKey[0]*16,w.looseKey[1]*16);
    else if(!w.ranchOpen&&!w.ranchKey)mark('Find the key in the jars',168,56);
    else if(w.ranchKey){
     if(tiny)mark('Take the key through the small hole',56,128);
     else mark('Shrink at the pot • R',48,94)
    }else if(w.mushroom||w.boots){
     if(room==='ranchEast')mark('Head west through the house',4,88);
     else mark('Leave the house',104,156)
    }
    else mark(room==='ranchEast'?'Leave through the stable':'Go east into the stable',room==='ranchEast'?120:236,room==='ranchEast'?156:88);
    break;
   case 'ranchCave':
    if(w.block&&unclaimed)mark('Open the Rupee chest',136,88);
    else if(w.block)mark('Return to the pasture',168,248);
    else if(sanctuary.clone)mark('Push the block north together',176,132);
    else mark('Charge on one panel and step sideways',168,184);
    break;
   case 'lake':
    if(w.mushroom)mark('Return west on the southern trail',4,904);
    else if(y<520)mark('Go back to the ranch whirlwinds',4,440);
    else mark('Take the southern path to Minish Woods',168,956);
    break;
   case 'woods':
    if(!tiny&&x<144&&y<160){
     if(!dungeon.road.fairyWallet&&dungeon.rupees)mark('Enter the hollow tree',112,72);
     else mark('Return west to Eastern Hills',4,88)
    }
    else if(!tiny&&w.remMinish&&!w.mushroom&&!w.boots)mark('Buy a wake-up mushroom at Syrup’s hut',704,72);
    else if(!tiny&&w.mushroom)mark('Return north through Lake Hylia',408,4);
    break;
   case 'east':
    if(!tiny&&x>=368&&y<176){
     if(!dungeon.road.fairyWallet&&dungeon.rupees)mark('Follow the upper path into Minish Woods',476,88);
     else mark('Drop back to Eastern Hills',424,168)
    }
    break;
   case 'syrup':
    if(w.mushroom||w.boots)mark('Return to Rem in Hyrule Town',120,156);
    else if(bootsQuest.carrying)mark('Pay Syrup 60 Rupees',120,72);
    else mark('Pick up the wake-up mushroom',152,72);
    break
  }
  return n
 }
 function recoverGrass(){
  if(!tiny||room!=='ruins0'&&room!=='ruins3')return;
  const p=hero.position,i=index(p.x,p.z);
  if(landTypes[i]!==353||groundCodes[i]!==95||valid(p.x,p.z))return;
  // An older save can be inside the regrown strip. Walk the strip
  // inward to the nearest open cell without passing a wall or a ledge.
  const step=room==='ruins3'?1:-1;
  for(let x=Math.floor(p.x)+.5+step;x>0&&x<W;x+=step){
   if(groundCodes[index(x,p.z)]===95)continue;
   if(valid(x,p.z)){roadStart=[x*16,p.z*16];placeAt(hero,...roadStart)}
   break
  }
 }
 function populate(){
  if(!here())return;
  const w=state();if(room==='wilds')w.dashHint=true;
  const gate=R.exits[room].find(e=>match(e,X(),Y()));
  if(gate)arrival={addr:gate.addr,x:X(),y:Y()};
  if(room==='shoeBench'||windRoute.large(room)){hero.scale.setScalar(1);feet.scale.set(1.84,1.4168,1)}
  if(room==='wilds')anchor=tiny?dungeon.wind.lilyRide?.bank||[X(),Y()]:w.dry||[X(),Y()];
  const items=wildArt.moving(room);block=items.block;door=items.door;lamps=items.lamps;
  if(!windRoute.here())bootsQuest.populate();
  if(room==='ranch')ranchCane.populate();
  landmarks();if(!windROM.rooms[room])wildChests.populate();
  for(const e of R.entities[room])if(e.script==='Windcrest')spawnWindCrest(e);
  for(const e of R.tileEntities[room])if(e.type===5){
   const x=e.paramC%64,y=e.paramC>>6;
   roadPoint('Read sign',16*x+8,16*y+8,()=>textPages('Sign',e.paramD>>8,e.paramD&255))
  }
  if(windRoute.here()){windRoute.populate();recoverGrass()}else roadEnemies.spawn(R.entities[room])
 }
 // A MOVEABLE_OBJECT_MANAGER stores the socket coordinates in the low
 // twelve bits of its two packed room words. The stone only moves toward it.
 const stones=new Map(),air=[];
 let lastCell=-1;
 function landmarks(records=R.entities[room]){
  for(const e of records){
   if(e.kind==='object'&&e.subtype===94){
    const g=placeAt(group(active),e.x,e.y);
    flameProps.whirlwind(g);air.push(e)
   }
   if(e.kind!=='manager'||e.subtype!==32)continue;
   const x=e.x/16,z=e.y/16,u=(e.type2>>>16&4095)/16,v=(e.pointer&4095)/16;
   const i=index(x,z),j=index(u,v);
   if(state().sockets?.[e.addr]){groundCodes[i]=groundCodes[j]=0;continue}
   const root=group(active,u,groundHeight(u,v),v);
   asset('RanchFieldHole',root,0,0,-1.23,.016);
   const rock=roadModel('ObjHeavyRock',x,z,.971,.94,.98,groundHeight(x,z));
   const row={x,z,u,v,rock,root,i,j,e};
   stones.set(i,row);
   row.handle=roadPoint('Push boulder',e.x,e.y,()=>shove(row))
  }
 }
 // The two-row block in the bottle passage moves west one cell at a
 // time. Stop at the fixed rock in the lower row, leaving the ladder open.
 function canSlide(){
  const i=landTypes.indexOf(876);
  return i>0&&landTypes[i-1]===11&&landTypes[i+W-1]===11
 }
 function slide(){
  const top=landTypes.indexOf(876);
  for(const i of [top,top+W]){
   landTypes.copyWithin(i-1,i,i+2);groundCodes.copyWithin(i-1,i,i+2);
   landTypes[i+1]=11;groundCodes[i+1]=0
  }
 }
 function passageTiles(){
  sanctuary.state().lit=[];
  for(let n=dungeon.road.trilbyBlock||0;n>0&&canSlide();n--)slide()
 }
 function passage(){
  ({block,lamps}=wildArt.moving(room))
 }
 function* slideWest(){
  const p=hero.position,u=p.x,x=block.position.x;
  dest=null;cue(hero,'push',null,32/60);sound('lift');
  yield {duration:32/60,step(t){p.x=u-t;block.position.x=x-t;sanctuary.sync(0)}};
  slide();dungeon.road.trilbyBlock=(dungeon.road.trilbyBlock||0)+1;release(hero);
  if(!canSlide()){sanctuary.dispel();sound(3)}
  journeyGoal()
 }
 function passageUpdate(dt){
  if(!dungeon.sanctuary?.infused)return;
  sanctuary.outdoorSplit(dt);
  const twin=sanctuary.clone,p=hero.position,b=block.position;
  if(!twin||twin.contact||twin.dx||abs(twin.dz)!==1||!canSlide())return;
  if(p.x<b.x+1||p.x>b.x+1.6||abs(p.z+twin.dz/2-b.z)>.44||sin(hero.rotation.y)>-.7)return;
  if(keys.a||keys.arrowleft||dest&&dest.x<b.x+1)begin(slideWest())
 }
 function aligned(row){
  const {x,z,u,v}=row,p=hero.position;
  return !tiny&&hypot(p.x-x,p.z-z)<1.17&&onHeroLevel(row.rock.position.y)&&(x-p.x)*(u-x)+(z-p.z)*(v-z)>.39&&
   abs((p.x-x)*(v-z)-(p.z-z)*(u-x))<.55
 }
 function* shove(row){
  if(!aligned(row)||!stones.has(row.i))return;
  const {x,z,u,v,rock,root,i,j,e}=row;
  const y=rock.position.y,p=hero.position.clone();
  dest=null;stopRoll();hero.rotation.y=Math.atan2(u-x,v-z);cue(hero,'push',null,.56);
  yield {duration:.56,step(t){
   rock.position.set(x+t*(u-x),y-.84*t**6,z+t*(v-z));
   hero.position.set(p.x+t*(x-p.x),y+.04,p.z+t*(z-p.z))
  }};
  release(hero);sound(3);groundCodes[i]=groundCodes[j]=0;stones.delete(i);
  row.handle.visible=false;rock.visible=root.visible=false;
  (state().sockets??={})[e.addr]=true;journeyGoal()
 }
 function nearStone(){
  if(!stones.size||tiny||rolling||slash||roadItems.holding||roadItems.charging)return false;
  const dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));
  const dz=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup));
  for(const row of stones.values()){
   if(!aligned(row))continue;
   const {x,z,u,v}=row;
   if(dx*(u-x)+dz*(v-z)>0||dest&&hypot(dest.x-x,dest.z-z)<.63){
    begin(shove(row));return true
   }
  }
  return false
 }
 function* soar(e,tx,ty,relay){
  // Type 0 currents catch a jumping player. Keep both the jump and
  // the timed glide in one sequence, with the player on the landing
  // before control and save ownership are returned.
  dest=null;stopRoll();cue(hero,'jump');sound(6);
  let p=hero.position.clone();
  const q=new V(e.x/16,groundHeight(e.x/16,e.y/16)+1.08,e.y/16);
  hero.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
  yield {duration:.43,step(t){hero.position.lerpVectors(p,q,t);hero.position.y+=1.17*sin(t*pi)}};
  // The two southern ranch currents cross a second ridge. Refill at
  // the west current without landing on the lane below it.
  const landing=new V(tx/16,groundHeight(tx/16,ty/16)+.04,ty/16);
  const legs=relay?[new V(relay.x/16,groundHeight(relay.x/16,relay.y/16)+1.08,relay.y/16),landing]:[landing];
  for(const target of legs){
   windCap.fill();p=hero.position.clone();
   hero.rotation.y=Math.atan2(target.x-p.x,target.z-p.z);
   const duration=Math.min(2.49,p.distanceTo(target)/6.6);
   yield {duration,step(t,dt){
    windCap.advance(dt,target===landing?duration*(1-t):Infinity);hero.position.lerpVectors(p,target,t);
    hero.position.y+=2.35*sin(t*pi)
   }}
  }
  windCap.reset();cue(hero,'land');
  // Death revives the east Eyegore. The north cave on its far side
  // is no longer a safe retry point once Link has crossed the cliff.
  if(room==='wilds')roadStart=state().dry=anchor=[tx,ty];
  journeyGoal()
 }
 function* westDrop(){
  const p=hero.position.clone(),q=new V(13.5,groundHeight(13.5,36.5)+.04,36.5);
  dest=null;stopRoll();hero.rotation.y=0;cue(hero,'jump');sound(6);
  yield {duration:.52,step(t){hero.position.lerpVectors(p,q,t);hero.position.y+=1.13*sin(t*pi)}};
  cue(hero,'land');townBridge.sync(1);roadStart=state().dry=anchor=[216,584];journeyGoal()
 }
 function launch(){
  if(tiny||rolling||heldStone||rockBusy()||roadItems.holding||gust.active)return false;
  if(room==='wilds'&&abs(X()-216)<8&&Y()>=530&&Y()<544&&onHeroLevel(wildArt.deckHeight)&&
    (keys.s||keys.arrowdown||dest&&dest.z*16>=540&&abs(dest.x*16-216)<16)){
   begin(westDrop());return true
  }
  for(const e of air){
   const relay=room==='ranch'&&e.x===408&&e.y===856&&air.find(a=>a.x===264&&a.y===808);
   const landing=relay?[136,920]:e.x===392?[464,264]:e.x===616?[644,622]:e.x===344?[216,472]:e.x===920?[728,932]:null;
   if(room==='wilds'&&(abs(X()-e.x)>=8||Y()<e.y-56))continue;
   if(!landing||abs(X()-e.x)>15||Y()>e.y-32||Y()<e.y-84)continue;
   if(!onHeroLevel(groundHeight(e.x/16,(e.y-56)/16,1)))continue;
   if(!(keys.s||keys.arrowdown||dest&&dest.z*16>=e.y-62&&abs(dest.x*16-e.x)<18))continue;
   if(!valid(landing[0]/16,landing[1]/16))continue;
   begin(soar(e,...landing,relay));return true
  }
  return false
 }
 function* push(){
  const p=hero.position.clone(),o=block.position.clone();
  cue(hero,'push',null,.62);sound(6);
  yield {duration:.62,step(t){hero.position.z=p.z-2*t;block.position.z=o.z-2*t;sanctuary.sync(0)}};
  moveBlock();state().block=true;sanctuary.dispel();release(hero);sound(3);journeyGoal()
 }
 function* hint(e){
  yield wait(30);yield* textPages(E,e.msg>>8,e.msg&255);yield wait(30);
  (state().seen??={})[e.flag]=true;journeyGoal()
 }
 function update(dt){
  const w=state(),x=X(),y=Y();
  if(arrival&&!match(R.exits[room].find(e=>e.addr===arrival.addr),x,y))arrival=null;
  if(room==='westernWood'&&reunion.atTakeover())return begin(reunion.takeover());
  if(windRoute.here()){if(windRoute.update(dt))return true}
  else bootsQuest.update(dt);
  if(sequence)return;
  if(room==='ranch'&&(ranchCane.update(dt)||launch())||room==='wilds'&&launch())return;
  if(nearStone())return;
  if(room==='ranch'||room==='westernWood'||windRoute.here()){
   const i=index(x/16,y/16);
   if(lastCell!==i){lastCell=i;journeyGoal(false)}
  }
  if(room==='ranchCave'){
   sanctuary.outdoorSplit(dt);
   const twin=sanctuary.clone;
   if(twin&&!w.block&&abs(twin.dx)===1&&!twin.dz&&abs(x+8*twin.dx-176)<6&&y>=144&&y<=153&&cos(hero.rotation.y)<-.7)
    return begin(push())
  }
  if(room==='wilds'){
   if(swamp(dt)||soaked||tiny)return;
  }
  if(room==='wilds'||room==='ranch'){
   for(const e of R.entities[room])if(e.kind==='ezlo_hint'&&!w.seen?.[e.flag]&&!(e.list===0xd9ca8&&w.boots)&&
     abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry)return begin(hint(e))
  }
 }
 // The game charges for 0x1e ticks and uses surface 19 (tile 62) for mud.
 function speed(dt,moving){
  if(!dungeon.wild?.boots||!moving||!(keys.shift||press)||rolling||hurt||slash||holding||keys.g||blocking||
    roadItems.holding||roadItems.charging||gust.active||heldStone||rockBusy()||movingTool||windCombat.aiming){
   if(running)bootsImpact.end();
   charging=0;running=false;return null
  }
  const old=charging;charging+=dt*60;
  if(!tiny&&(old>>3)!==(charging>>3)){
   const p=hero.position,a=hero.rotation.y,mud=room==='wilds'&&landTypes[index(p.x,p.z)]===62;
   rollDust(p,{x:sin(a),z:cos(a)},mud)
  }
  running=charging>=30;
  // sub_08076A88 stores pixels per frame as 8.8 fixed point.
  // Walk on the ordinary terrain until the dash can deal damage.
  return running?(tiny?0x280:0x300)*60/(256*16):null
 }
 function swamp(dt){
  const w=state(),p=hero.position;
  if(tiny&&townLilies.riding){
   soaked=0;dungeon.wind.lilyRide.bank=anchor;
   return false
  }
  if(landTypes[index(p.x,p.z)]!==62){
   if(soaked>0)soaked=0;
   if(tiny&&valid(p.x,p.z))anchor=[X(),Y()];
   if(!tiny&&valid(p.x,p.z)&&!rolling){
    if(w.boots&&onMud&&!w.crossed&&(X()<850||Y()<420)){
     w.crossed=true;journeyGoal()
    }
    onMud=false;anchor=[X(),Y()];w.dry=anchor
   }
   return false
  }
  if(running&&!tiny){soaked=0;onMud=true;return false}
  soaked+=dt*60;
  p.y-=Math.min(1.12,soaked/195);
  if(soaked<240&&!tiny)return false;
  const [x,y]=anchor||roadStart;
  stopRoll();roadItems.cancel();dest=null;keys={};press=onMud=false;soaked=0;
  placeAt(hero,x,y);roadStart=[x,y];hurt=0;roadHurt();return true
 }
 function attach(){
  const b=$('dash');
  b.onpointerdown=e=>{press=true;b.setPointerCapture?.(e.pointerId)};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{press=false}
 }
 function animate(dt){
  bootsImpact.update(dt);
  if(windRoute.here()||windCombat.aiming)windCombat.animate(dt);
  if(door)door.visible=!bootsQuest.doorOpen;
  if(lamps)for(const {i,light} of lamps)light.visible=sanctuary.state().lit.includes(i)||!!sanctuary.clone
 }
 return {here,outside,reset,tiles,passable,blocked,portal,transfer,objective,populate,update,speed,attach,animate,
  landmarks,nearStone,passageTiles,passage,passageUpdate,
  get sinking(){return soaked>0&&!running},get charging(){return charging>0&&!running},get dashing(){return running},get pressing(){return press}}
})();

// Most quest marks already identify the right door, chest or switch.
// Track moving actors and the next step within a puzzle between marks.
function guideWild(){
 const w=dungeon.wild||{},s=dungeon.wind||{},x=hero.position.x*16,y=hero.position.z*16;
 const point=o=>o&&[o.position.x*16,o.position.z*16];
 function closest(actors,match){
  let chosen;
  for(const e of actors)if(e.hp&&match(e)&&(!chosen||distance(e.position)<distance(chosen.position)))chosen=e;
  return point(chosen)
 }
 const guards=windCombat.targets;
 switch(room){
  case 'tunnel':{
   const first=dungeon.sanctuary?.lit?.[0];
   if(!sanctuary.clone&&first!=null)return [(first%W)*16+8,(first/W|0)===5?104:88];
   break
  }
  case 'trilby':
   if(!w.sockets?.[1016012]&&x>=240&&y>=672&&y<792)return [344,664];
   break;
  case 'ranch':
   if(!tiny&&w.ranchKey)return point(people.find(o=>o.userData.name==='Talon'));
   break;
  case 'ranchHouse':
   if(!tiny&&!w.ranchKey&&!w.ranchOpen&&!w.looseKey)
    return point(fixtures.find(o=>o.kind==='pot'&&o.record.type===55&&o.solid));
   break;
  case 'ranchCave':{
   const first=dungeon.sanctuary?.lit?.[0];
   if(w.block)break;
   if(sanctuary.clone)return [176-8*sanctuary.clone.dx,148];
   if(first!=null)return [first%W===10?184:168,184];
   break
  }
  case 'castorPath':
   // Columns 3 and 4 stay open around all three islands, both ways.
   if(castorPads.aboard)return x>68?[56,y]:[56,s.fromNorth?H*16-46:46];
   if((y<80)===!!s.bow)return point(people.find(o=>o.visible&&o.userData.name==='Board lily pad'&&(o.position.z<5)===(y<80)));
   break;
  case 'bowCave':
   if(!s.bowReady&&!s.bow)return closest(roadEnemies.enemies,e=>e.record.list===0xdcb60);
   break;
  case 'darknut':
   if(s.darknut==='active')return closest(guards,e=>e.id===5);
   break;
  case 'wilds':
   if(!tiny&&w.crossed&&s.bow){
    const eye=guards.find(e=>e.id===43&&e.hp&&e.record.x===goal.x*16&&e.record.y===goal.z*16);
    if(eye)return point(eye);
    if(goal.z*16===852)return [goal.x*16,876]
   }
   break;
  case 'ruins2':
   if(!s.gates?.tektites)return closest(roadEnemies.enemies,e=>e.record.list===0xddec8);
   break;
  case 'ruins0':case 'ruins4':case 'ruins5':{
   const slot=room==='ruins0'?1:room==='ruins4'?7:2;
   const a=guards.find(e=>e.slot===slot&&e.hp);
   if(tiny){
    // The slot occupies the eight pixels immediately north of the feet.
    if(a&&!a.parked&&windCombat.armed(slot)===(slot===2))return [a.position.x*16,a.position.z*16-4];
    break
   }
   if(room==='ruins5'){
    if(windCombat.armed(2)||s.armosPos?.[2]?.y>128)break;
    if(!s.gates?.armos)return closest(guards,e=>e.record.list===0xde260);
    if(!s.gates.beetles&&(x>385||y>=176))return closest(roadEnemies.enemies,e=>e.record.list===0xde2b0);
   }else if(room==='ruins0'&&y<280){
    const first=guards.find(e=>e.slot===0&&e.hp);
    if(first)return point(first)
   }else if(a&&windCombat.armed(slot)&&(room==='ruins0'||x<200))return point(a);
   break
  }
 }
}

// The boots stop at the same collision pixels as walking. Only the segment
// actually travelled after charging can strike, even on a slow frame.
const bootsImpact=(()=>{
 const touched=new Set(),pushes=[];
 function reset(){touched.clear();pushes.length=0}
 function sweep(x,z){
  const h=hero.position,dist=hypot(h.x-x,h.z-z);
  if(!dist||tiny&&!windRoute.large(room)||windCap.active||flames.inPit||sequence)return;
  const dx=(h.x-x)/dist,dz=(h.z-z)/dist;
  function contact(actor,shade,hit){
   if(!actor.visible||touched.has(actor))return;
   const p=actor.position,u=p.x-x,v=p.z-z,along=u*dx+v*dz,side=v*dx-u*dz;
   const tip=blade&&!tiny&&dojoRooms.learned(2)?.76:0;
   if(along<0||abs(side)>.84||hypot(Math.max(0,along-dist-tip),side)>.94)return;
   const floor=groundHeight(h.x,h.z);
   if(abs(groundHeight(p.x,p.z,1)-floor)>.55||p.y-floor>1.12)return;
   // A narrow wall can separate two actors standing at the same height.
   const n=Math.ceil(hypot(p.x-h.x,p.z-h.z)*16);
   for(let i=1;i<n;i++){
    const a=h.x+(p.x-h.x)*i/n,b=h.z+(p.z-h.z)*i/n;
    if(!valid(a,b)||abs(groundHeight(a,b)-floor)>.57)return
   }
   touched.add(actor);
   if(!hit())return;
   // Choose the struck side of the lane. If pinned against a wall
   // use the other side. Trace at one-pixel intervals to respect ledges.
   function clearance(sign){
    const y=groundHeight(p.x,p.z,1);
    let steps=0;
    for(let i=1;i<=19;i++){
     const a=p.x-sign*dz*i/16,b=p.z+sign*dx*i/16;
     if(!valid(a,b,1)||abs(groundHeight(a,b,1)-y)>.52)break;
     steps=i
    }
    return steps/16
   }
   let sign=side<0?-1:1,span=clearance(sign);
   if(span<.55){
    const other=clearance(-sign);
    if(other>span){sign=-sign;span=other}
   }
   if(span)pushes.push({p,shade,dx:-sign*dz*span,dz:sign*dx*span,age:0})
  }
  if(isShrineRoom())return shrineFight.dash(contact);
  if(flames.here())return flameEnemies.dash(contact);
  if(!onCrenelRoad()||mazaal.here())return;
  roadEnemies.dash(contact);
  if(sky.here())return sky.dash(contact);
  if(temple.here())return templeEnemies.dash(contact);
  if(windRoute.here()||fortRoute.here()||windCombat.lakeCave())windCombat.dash(contact);
  if(fortRoute.here())fortEnemies.dash(contact);
  else bombCaves.dash(contact)
 }
 function update(dt){
  for(let i=pushes.length-1;i>=0;i--){
   const o=pushes[i],p=o.p,from=1-o.age;
   o.age=Math.min(1,o.age+dt/.21);
   const delta=from*from-(1-o.age)**2;
   const x=p.x+o.dx*delta,z=p.z+o.dz*delta;
   if(!valid(x,z,1)){pushes.splice(i,1);continue}
   const dy=groundHeight(x,z,1)-groundHeight(p.x,p.z,1);
   p.set(x,p.y+dy,z);
   o.shade.position.set(x,o.shade.position.y+dy,z);
   if(o.age===1)pushes.splice(i,1)
  }
 }
 return {sweep,reset,update,end:()=>touched.clear()}
})();
