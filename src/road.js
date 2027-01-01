'use strict';
// A separate overlay keeps post-shrine room state out of the festival and
// first visit. All imported actor/door coordinates below are room pixels.
Object.assign(cartridge.rooms,crenelROM.rooms);
const roadRooms={
 belari:['Belari’s House','MINISH WOODS',7],dojo:['Swiftblade’s Dojo','HYRULE TOWN',4],
 trilby:['Trilby Highlands','WEST HYRULE',0],tunnel:['Trilby Passage','TRILBY HIGHLANDS',6],
 bottle:['Business Scrub','TRILBY HIGHLANDS',6],crenel:['Mt. Crenel’s Base','MOUNT CRENEL',3],
 heartTree:['Hollow Tree','SOUTH HYRULE FIELD',7]
};
for(const [id,m] of Object.entries(crenelROM.rooms))rooms[id]=[m.area,m.index,...roadRooms[id]];
function onCrenelRoad(id=room){
 if(!dungeon.elderReported)return false;
 if(typeof townRoute!=='undefined'&&townRoute.here(id))return true;
 return id==='woods'?!!dungeon.road.west:id in roadRooms||['south','center','east','field','returnTown'].includes(id)
}
let roadStart,roadStop,roadWall,merchant,sprout,choiceOpen=false;
const roadBoulders=new Map();
function resetRoad(){
 if(typeof sky!=='undefined')sky.reset();
 if(typeof darkEnding!=='undefined'&&!darkCastle.here())darkEnding.reset?.();
 if(typeof temple!=='undefined')temple.reset();
 fortRoute.reset();wildRoute.reset();sanctuary.reset();flames.reset();
 ascent.reset();
 roadItems.reset();roadBoulders.clear();roadWall=merchant=sprout=roadStart=roadStop=null;
 if(typeof roadEnemies!=='undefined')roadEnemies.reset();
 choiceOpen=false
}
function roadExit(id){return crenelROM.exits[room]?.find(e=>e.to===id)}
function setRoadEnd(label){goal={label,complete:true,auto:false}}
function roadGoal(save=true){
 if(heartRooms.here())return heartRooms.objective(save);
 if(room==='dojo'&&dungeon.road?.spin&&dungeon.fort?.ocarina)return dojoRooms.objective(save);
 if(sky.here())return sky.objective(save);
 if(temple.here())return temple.objective(save);
 if(room==='h15_0'||room==='h12_0')return townRoute.objective(save);
 if(dropletsQuest.objective(save))return;
 if(townRoute.here())return townRoute.objective(save);
 if(flames.here())return flames.objective(save);
 const r=dungeon.road;
 let n=r.progress;
 const mark=(label,x,y)=>goal={label,x:x/16,z:y/16,r:0,auto:false};
 const target=(label,id)=>{const e=roadExit(id);mark(label,e.x,e.y)};
 const bomb=(label,x,y)=>mark(r.bombs?label:'Out of bombs • Cut grass or return to Belari',x,y);
 const x=hero.position.x*16,y=hero.position.z*16;
 switch(room){
  case 'woods':
   n=Math.max(n,46);
   if(tiny){
    if(!r.bag)target('Visit Belari in the mushroom house','belari');
    else mark('Grow at the stump • R',296,856)
   }else if(!r.bag)mark('Shrink at the stump • R',296,856);
   else if(roadBoulders.has(54*W+4)&&roadBoulders.has(54*W+3)&&roadBoulders.has(54*W+5))bomb('Blast the cracked stones • B',72,852);
   else mark('Take the southwest bridge',4,968);
   break;
  case 'belari':
   if(r.bag)mark('Leave the house and grow at the stump',120,H*16-4);
   else {const b=crenelROM.entities.belari.find(o=>o.kind==='npc');mark('Speak to Belari',b.x,b.y)}
   break;
  case 'south':mark('Head north through the Eastern Hills',328,4);break;
  case 'center':mark('Climb the western ladder and go north',248,4);break;
  case 'east':mark('Follow the road west',4,440);break;
  case 'field':
   if(x>600&&[5,6,7].every((z,i)=>groundCodes[z*W+(i?37:36)]===29))mark('Cut a way through the bushes • Space',600,104);
   else mark('Enter Hyrule Town from the south',504,4);
   break;
  case 'heartTree':if(r.treeHeart)mark('Return to South Hyrule Field',120,H*16-4);else mark('Collect the Piece of Heart',120,68);break;
  case 'returnTown':case 'dojo':{
   n=Math.max(n,48);
   const t=crenelTownGoal();
   if(t)mark(t.label,t.x,t.y);
   else if(room==='dojo')mark('Return to Hyrule Town',120,H*16-4);
   else mark('Leave by the west gate',4,240);
   break
  }
  case 'trilby':
   n=Math.max(n,51);
   if(!r.boughtBottle)mark('Find the merchant below the east ladder',280,644);
   else mark('Cross the bridge to Mt. Crenel',4,408);
   break;
  case 'tunnel':
   if(r.boughtBottle)mark('Climb back to Trilby Highlands',296,24);
   else if(!r.wall)bomb('Bomb the cracked wall between the torches',374,88);
   else mark('Enter the passage to the east',W*16-4,88);
   break;
  case 'bottle':
   if(r.boughtBottle)mark('Leave through the west passage',4,88);
   else if(r.scrub&&dungeon.rupees<20)mark('Cut grass for Rupees • The bottle costs 20',152,104);
   else if(!r.scrub)mark('Face the Business Scrub and hold G',64,84);
   else mark('Buy the empty bottle for 20 Rupees',104,72);
   break;
  case 'crenel':
   n=Math.max(n,52);
   if(!r.boughtBottle)mark('Find the bottle merchant in Trilby Highlands',W*16-4,408);
   else if(!r.grown)bootsQuest.waterSlot('water')?mark('Use water on the blue bean • H',904,392):mark('Fill the bottle by the water • E',920,424);
   else if(y>=345&&x>820)mark('Climb the new vine',904,318);
   else n=ascent.goal(mark,n);
   break;
  default:if(ascent.here())n=ascent.goal(mark,n);else if(typeof bombCaves!=='undefined')bombCaves.goal(mark)
 }
 if(r.bag)n=Math.max(n,47);
 if(r.spin)n=Math.max(n,49);
 if(r.gate)n=Math.max(n,50);
 if(r.grown)n=Math.max(n,53);
 if(fortRoute.here())n=fortRoute.objective(mark,n);
 else{
  if(dungeon.fire)n=sanctuary.objective(mark,n);
  if(dungeon.wild?.reunion&&!sanctuary.here())n=wildRoute.objective(mark,n)
 }
 stage=r.progress=n;hud();if(save)saveGame()
}
function* roadChoice(yes='Yes',no='No'){return (yield* roadOptions([yes,no]))===0}
function* roadOptions(labels){
 let result=0;
 choiceOpen=true;
 const choice={speaker:$('speaker').textContent,html:'',id:'choice',prompt:'',select(v){
  // TextDispEnquiry wraps at either end, including three-way answers.
  if(typeof v==='number'){
   if(!Number.isInteger(v)||v<0||v>=labels.length)return;
   result=v
  }else result=(result+(v?-1:1)+labels.length)%labels.length;
  choice.html=(choice.prompt?choice.prompt+'<br>':'')+labels.map((s,i)=>
   '<button type="button" data-answer="'+i+'" aria-pressed="'+(result===i)+'">'+s+'</button>').join('');
  $('speech').innerHTML=choice.html
 }};
 choice.select(0);
 try{yield choice}finally{choiceOpen=false}
 return result
}
function roadActor(name,key,e,height,talk){
 const o=actor(name,key,e.x,e.y,height);o.userData.rom=e.addr;
 o.rotation.y=0;journeyLocks.push(o);
 if(talk)npc(o,()=>talk(o));
 return o
}
function* belariTalk(p){
 const r=dungeon.road;
 if(!r.bag){
  const script='PlayerAtBombMinish',speed=ops(script,'SetEntitySpeed')[0][0]/256;
  yield motion(hero,[hero.position.x*16,hero.position.z*16+ops(script,'WalkSouth')[0][0]*speed],speed);
  yield motion(hero,moves(script)[0],speed);hero.rotation.y=pi;p.rotation.y=0;
  yield wait(ops(script,'Wait')[0][0]);
  yield* textPages('Belari',31,lines('BombMinish')[0]);yield wait(30);
  r.bag=true;r.bombs=10;yield* item(7,'BombBag')
 }else{
  // sub_080602BC checks the Spin Attack first, then the bag's capacity.
  const id=r.spin?(gameRandom()<.5?9:8):r.bombs<(bombCapacity(r))?3:2;
  yield* textPages('Belari',31,id);
  if(id===3){yield wait(8);sound(2);r.bombs=bombCapacity(r);yield wait(8)}
 }
 p.rotation.y=0;journeyGoal()
}
// The nine earth tiles underneath the monument carry a narrow, curling
// inlay. Bend the middle bevel of LA's stone tile along that silhouette.
// The source room PNG remains a comparison only.
let crestInlay;
const crestSlopes=new Map();
function showWindCrest(e){
 if(!crestInlay){
  const tile=asset('ObjDungeonCollapseTileLv01',new T.Group()).children[0];
  const {position,uv}=tile.geometry.attributes;
  const profile=[6,5,14,15,37,36,35];
  const curve=new T.CatmullRomCurve3([
   [-.08,-1.16],[.27,-.98],[.41,-.73],[.29,-.44],[-.11,-.19],
   [-.42,.09],[-.54,.41],[-.42,.79],[-.06,1.08],[.34,1.04],
   [.56,.73],[.52,.46],[.28,.27],[.03,.29],[-.1,.48],[-.03,.68],[.18,.7],[.25,.58]
  ].map(([x,z])=>new V(x,0,z)));
  const a=[],tex=[],idx=[],count=96;
  for(let n=0;n<=count;n++){
   const t=n/count,p=curve.getPointAt(t),d=curve.getTangentAt(t);
   const width=.122*Math.min(1,.08+7*t,.24+10*(1-t));
   for(const [j,k] of profile.entries()){
    const side=position.getZ(k)*width;
    a.push(p.x-d.z*side,.006+position.getY(k)*.107,p.z+d.x*side);
    tex.push(.18+t*.64,uv.getY(k));
    if(n&&j){
     const c=a.length/3-1,b=c-profile.length;
     idx.push(b-1,b,c,c,c-1,b-1)
    }
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const material=tile.material.clone();
  material.color.setHex(0xffde96);material.emissive.setHex(0xe19739);
  crestInlay=new T.Mesh(geo,material)
 }
 const x=e.x/16,z=e.y/16,mark=crestInlay.clone();
 mark.name='Wind Crest';mark.userData.rom=e.addr;mark.userData.warp=e.type2;
 mark.position.set(x,groundHeight(x,z),z);
 if(room==='h10_0')mark.scale.set(.92,1,.92); // Clear the south ledge at Veil Falls.
 // Bend only the two sloping inlays. Keep the shared flat mesh intact.
 if(room==='flameGate'||room==='field'){
  if(!crestSlopes.has(room)){
   const g=crestInlay.geometry.clone(),p=g.attributes.position;
   // The north and south half-tiles here carry raised Minish gravel.
   if(room==='flameGate')g.scale(.79,1,.79);
   for(let i=0;i<p.count;i++){
    const h=groundHeight(x+p.getX(i),z+p.getZ(i));
    p.setY(i,p.getY(i)+h-mark.position.y)
   }
   g.computeVertexNormals();crestSlopes.set(room,g)
  }
  mark.geometry=crestSlopes.get(room)
 }
 active.add(mark)
}
function* windcrest(e,o){
 const r=dungeon.road;
 yield* textPages('Wind Crest',63,50);
 burst('stone',...o.position.toArray());sound('crack');retireActor(o);
 showWindCrest(e);sound(7);
 const first=!Object.keys(r.crests).length;
 r.crests[room]=true;
 yield wait(60);yield* textPages(E,11,first?92:93);journeyGoal()
}
function spawnWindCrest(e){
 if(dungeon.road.crests[room])return showWindCrest(e);
 const x=e.x/16,z=e.y/16;
 const o=asset('ObjDungeonOwlStatue',active,x,z,1.52,groundHeight(x,z));
 o.userData.name='Read the Wind Crest';people.push(npc(o,()=>windcrest(e,o)));journeyLocks.push(o)
}
function roadTiles(changes){
 for(const e of changes||[]){
  const i=e.y*W+e.x;
  if(e.layer===1){groundCodes[i]=e.collision;landTypes[i]=e.type}
 }
}
function clearSplitStones(records){
 for(const e of records||[]){
  if(e.type!==10||!dungeon.road.broken[e.addr])continue;
  const i=e.tileY*W+e.tileX;
  groundCodes[i]=0;landTypes[i]=e.replacement
 }
}
// EasternHillsNorth's work crew, temporary tiles and replacement enemy
// list all share the same roomInit condition.
function eastRepairs(){return dungeon.jar&&!dungeon.flame?.cane&&!dungeon.fire}
function applyRoadTiles(id){
 if(fortRoute.here(id))return fortRoute.tiles(id);
 if(id==='fortress')fortRoute.tiles(id);
 if(wildRoute.here(id)){
  wildRoute.tiles(id);
  clearSplitStones(wildROM.tileEntities[id]??windROM.tileEntities[id]);
  if(typeof bombCaves!=='undefined')bombCaves.tiles(id);
  return
 }
 if(sanctuary.here(id))return sanctuary.tiles(id);
 if(flames.here(id))return flames.tiles(id);
 if(!onCrenelRoad(id))return;
 const r=dungeon.road;
 if(id!=='east'||eastRepairs())roadTiles(crenelROM.tileChanges[id]);
 if(id==='returnTown'){
  roadTiles(wildTown.streetTiles());
  roadTiles([townRoomsData.well])
 }
 if(id==='field'&&!r.fused)roadTiles(crenelROM.fusionTree.closed);
 if(id==='field'&&r.fieldStump)roadTiles(heartRoomsROM.tiles);
 if(id==='tunnel'&&r.wall)roadTiles(crenelROM.bombWall);
 if(id==='tunnel')wildRoute.passageTiles();
 if(id==='crenel')roadTiles(r.grown?crenelROM.bean.grown:[crenelROM.bean.dry]);
 clearSplitStones(crenelROM.tileEntities[id]);
 ascent.tiles(id);
 if(typeof bombCaves!=='undefined')bombCaves.tiles(id)
}
function roadBlocked(x,z){
 if(fortRoute.here())return fortRoute.blocked(x,z);
 if(wildRoute.here()||room==='trilby')return wildRoute.blocked(x,z);
 if(ascent.blocked(x,z))return true;
 if((room==='dojo'||room==='returnTown')&&crenelTownBlocked(x,z))return true;
 return false
}
function roadPassable(i){
 if(ranchCane.open(i))return true;
 if(heartRooms.passable(i))return true;
 if(fortRoute.here())return fortRoute.passable(i);
 if(wildRoute.here())return wildRoute.passable(i);
 if(ascent.passable(i))return true;
 // The interior threshold triggers a south transfer at the map edge.
 const c=groundCodes[i];
 if((room==='belari'||room==='dojo'||room==='heartTree'||heartRooms.here())&&c===39)return true;
 if(room==='center'&&landTypes[i]===135)return true;
 return false
}
function recoverTreeEntrance(){
 // Old saves could stand inside either root after the first fusion.
 // Only repair the blocked halves of the two tiles that held the thorns.
 if(room!=='field'||!dungeon.road.fused)return;
 const {x,z}=hero.position;
 if(!crenelROM.fusionTree.closed.some(e=>e.x===(x|0)&&e.y===(z|0))||valid(x,z))return;
 const {tx,ty}=crenelROM.exits.heartTree[0];
 placeAt(hero,tx,ty);focus.copy(hero.position)
}
function roadBorder(shape,x,y){
 const [,side,part]=shape.split('_');
 if(part==='NORTH'&&y>H*8||part==='SOUTH'&&y<=H*8||part==='WEST'&&x>W*8||part==='EAST'&&x<=W*8)return false;
 return side==='WEST'?x<=6:side==='EAST'?x>=W*16-6:side==='SOUTH'?y>=H*16-6:y<=6
}
// SpecialWarpManager checks integer pixels, excluding the north and
// west boundaries. Several arrivals sit exactly on an excluded edge.
function specialWarpContact(e,x,y){
 const u=Math.floor(x)-e.x,v=Math.floor(y)-e.y;
 return u>-e.rx&&u<=e.rx&&v>-e.ry&&v<=e.ry
}
function roadContact(e,x,y){
 if(e.shape==='SPECIAL')return specialWarpContact(e,x,y);
 return ascent.contact(e,x,y)||(e.rx?abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry:roadBorder(e.shape,x,y))
}
function roadTransfer(x,y){
 const heart=heartRooms.transfer(x,y);if(heart)return heart;
 // South Hyrule Field, exit 0x134A6C. Probe north from the walkable
 // doorstep because the doorway itself has solid collision.
 if(room==='field'&&visitingHome()&&!tiny&&abs(Math.floor(x)-656)<=14&&
    y>=400&&y<406&&Math.cos(hero.rotation.y)<0)return {to:'hall',tx:120,ty:120,direction:0};
 if(sky.here()||skyROM.exits[room]){
  const gate=sky.contact(x,y);
  if(gate||sky.here())return gate
 }
 if(townRoute.active()||room==='woods'){
  const entry=townRoute.contact(x,y);
  if(entry||townRoute.here()||room==='returnTown'&&tiny)return entry
 }
 if(fortRoute.here())return fortRoute.transfer(x,y);
 if(room==='fortress'){const passage=fortRoute.transfer(x,y);if(passage)return passage}
 const wild=wildRoute.transfer(x,y);if(wild)return wild;
 const extra=sanctuary.transfer(x,y);if(extra)return extra;
 if(typeof bombCaves!=='undefined'){
  const cave=bombCaves.transfer(x,y);if(cave)return cave
 }
 const r=dungeon.road;
 for(const e of crenelROM.exits[room]||[]){
  if(!ascent.permit(e))continue;
  if(typeof bombCaves!=='undefined'&&bombCaves.closed(room,e))continue;
  if(e.to==='heartTree'&&!r.fused||e.to==='trilby'&&room==='returnTown'&&!r.gate)continue;
  if(room==='woods'&&tiny!==['village','belari'].includes(e.to))continue;
  if(room==='woods'&&e.to==='east'&&y>480)continue;
  if(room==='field'&&e.to==='returnTown'&&x<440)continue;
  if(room==='returnTown'&&e.to==='trilby'&&y>276)continue;
  if(room==='trilby'&&e.to==='crenel'&&(y<380||y>440))continue;
  // The climb begins on contact with ACT_TILE_63 outside the exit
  // rectangle. The solid cells behind the ladder remain impassable.
  const ladder=(room==='trilby'&&e.to==='tunnel'||room==='tunnel'&&e.to==='trilby')&&
    abs(x-e.x)<e.rx&&abs(y-e.y)<=12;
  const front=room==='returnTown'&&e.to==='dojo'&&abs(x-e.x)<e.rx&&y>=e.y&&y<=e.y+11;
  if(front||ladder||roadContact(e,x,y)){
   return {...e,tx:e.tx===4095?x:e.tx,ty:e.ty===4095?y:e.ty}
  }
 }
 const links=dungeon.fire?sanctuaryROM.seams[room]:null;
 for(const e of (crenelROM.seams[room]||[]).concat(links||[])){
  const m=cartridge.rooms[e.to];
  if(!roadBorder('BORDER_'+e.side,x,y))continue;
  if((room==='bottle'||room==='tunnel')&&!r.wall)continue;
  const direction={NORTH:0,EAST:2,SOUTH:4,WEST:6}[e.side];
  const tx=x+e.dx,ty=y+e.dy;
  // Step into the next room by half a metatile, beyond the return line.
  if((direction%4===0&&(tx<0||tx>=m.w))||(direction%4===2&&(ty<0||ty>=m.h)))continue;
  return {to:e.to,direction,tx:direction===2?10:direction===6?m.w-10:tx,ty:direction===4?10:direction===0?m.h-10:ty}
 }
}
function* roadPass(e){
 if(heartRooms.here()||heartRooms.here(e.to)){
  if(e.shape==='DIG'&&goronRoomsROM.exits[room])goronRooms.cross(e);
  if(e.to==='woods')dungeon.road.west=true;
  tiny=e.tiny??tiny;
  yield* fadeTo(e.to,e.tx,e.ty,()=>{
   hero.rotation.y=pi-(e.direction||0)*pi/4;
   populateJourney()
  });
  journeyGoal();return
 }
 if(e.to==='hall'){
  yield* fadeTo('hall',e.tx,e.ty,()=>{hero.rotation.y=pi});
  goal=resumeHome();hud();saveGame();return
 }
 if(sky.here()||sky.here(e.to))return yield* sky.pass(e);
 if(temple.here())return yield* temple.pass(e);
 if(townRoute.here()||townRoute.here(e.to))return yield* townRoute.pass(e);
 if(fortRoute.here(e.to))fortRoute.arrive(e);
 const from=room;
 if(dungeon.road.whiteSword&&['flameGate','pm3'].includes(e.to))dungeon.road.forgeClosed=true;
 delete dungeon.road.pushes;
 if(terrain.area==='MtCrenel')dungeon.road.mountainPin=[from,hero.position.x*16,hero.position.z*16];
 if(e.to==='woods')dungeon.road.west=true;
 if(wildRoute.here(e.to)&&!wildRoute.outside(e.to)&&(wildRoute.outside(from)||from==='woods'||from==='returnTown'))
  dungeon.wild.pin=[from,hero.position.x*16,hero.position.z*16];
 tiny=e.tiny??(ascent.scaled(from,e.to)||e.to==='woods'&&from==='belari');
 yield* fadeTo(e.to,e.tx,e.ty,()=>{
  hero.rotation.y=pi-e.direction*pi/4;populateJourney()
 });
 yield* ascent.enter();
 if(e.to==='bottle'){
  // Clear the two-tile opening before the merchant takes aim.
  yield motion(hero,[38,88],1.3);face(hero,merchant.actor);roadStart=[38,88]
 }
 journeyGoal()
}
// Some projectiles apply a separate ModHealth after the guarded contact.
function roadHurt(amount=1,duration=1.5,extra=0){
 if(flippers.diving)return;
 if(room==='h68_0')return townDream.hurt();
 if(sequence||hurt>0||rolling)return;
 roadItems.cancel();hurt=duration;takeHeartDamage((typeof townRent==='undefined'?amount:townRent.guard(amount))+extra);sound('linkHurt');cue(hero,'dmg_b');
 if(hp<=0){
  enemyLife.revive();
  const [x,y,plane]=roadStart;
  begin((function*(){
   yield wait(35);hp=maxHearts();hurt=1;
   if(plane&&palace.here())sky.state().arriving=plane;
   yield* fadeTo(room,x,y,populateJourney);journeyGoal()
  })())
 }
 hud()
}

function roadStrike(x,z,radius,radial=false,beam){
 // A slash and its sword beam count as one attack.
 if(room==='returnTown'&&townCucco.strike(x,z,radius,radial)&&beam)beam.hitCucco=true;
 if(heartRooms.strike(x,z,radius,radial))return;
 if(temple.here())return temple.strike(x,z,radius,radial?'spin':'sword');
 if(sky.here())return sky.strike(x,z,radius,radial?'spin':'sword');
 if(townRoute.here())dropletsTraps.strike(x,z,radius,radial);
 if(windCombat.lakeCave())windCombat.strike(x,z,radius,radial);
 if(room==='h68_0')return townDream.strike(x,z,radius,radial?'spin':'sword');
 if(!onCrenelRoad())return;
 if(fortRoute.here())return fortRoute.strike(x,z,radius,radial?'spin':'sword');
 if(flames.here())return flames.strike(x,z,radius,radial);
 if(windRoute.here()){
  windSide.strike(x,z,radius,radial);
  windCombat.strike(x,z,radius,radial)
 }
 else if(wildRoute.here())bootsQuest.strike(x,z,radius,radial);
 ascent.strike(x,z,radius,radial);
 if(typeof bombCaves!=='undefined')bombCaves.strike(x,z,radius,radial);
 if(radial&&(room==='dojo'||room==='returnTown'))crenelTownSpin();
 if(typeof roadEnemies!=='undefined')roadEnemies.strike(x,z,radius,radial)
}
function roadBlast(x,z,radius){
 if(room==='returnTown')townCucco.strike(x,z,radius,true,groundHeight(x,z));
 if(temple.here())return temple.strike(x,z,radius,'bomb');
 if(sky.here())return sky.strike(x,z,radius,'bomb');
 if(townRoute.here())dropletsTraps.strike(x,z,radius,true);
 if(windCombat.lakeCave())windCombat.strike(x,z,radius,true);
 if(room==='h68_0')return townDream.strike(x,z,radius,'bomb');
 if(!onCrenelRoad())return;
 if(fortRoute.here())return fortRoute.strike(x,z,radius,'bomb');
 if(flames.here())return flames.blast(x,z,radius);
 if(windRoute.here()){
  windSide.strike(x,z,radius,true);
  windCombat.strike(x,z,radius,true)
 }
 else if(wildRoute.here())bootsQuest.strike(x,z,radius,true);
 ascent.blast(x,z,radius);
 if(typeof bombCaves!=='undefined')bombCaves.blast(x,z,radius);
 const r=dungeon.road;
 for(const [i,{e,o}] of roadBoulders){
  if(hypot(e.x/16-x,e.y/16-z)>radius)continue;
  burst('stone',...o.position.toArray());o.removeFromParent();roadBoulders.delete(i);
  groundCodes[i]=0;landTypes[i]=e.replacement;r.broken[e.addr]=true
 }
 if(roadWall&&hypot(x-roadWall.position.x,z-roadWall.position.z)<radius){
  burst('stone',...roadWall.position.toArray(),1.24);roadWall.removeFromParent();roadWall=null;
  r.wall=true;roadTiles(crenelROM.bombWall);sound(3)
 }
 if(typeof bombCaves!=='undefined')bombCaves.remember();
 if(typeof roadEnemies!=='undefined')roadEnemies.strike(x,z,radius,true);
 if(hypot(hero.position.x-x,hero.position.z-z)<radius)roadHurt();
 if(!sequence)journeyGoal()
}
function* buyBottle(o){
 const r=dungeon.road,name='Business Scrub';
 if(r.boughtBottle){yield* textPages(name,41,17);return}
 // gUnk_080CC954[5]. This offer chains through the generic price prompt.
 yield* textPages(name,41,16,20);
 if(!(yield* roadChoice('Sure','No, thanks')))yield* textPages(name,41,5);
 else if(dungeon.rupees<20)yield* textPages(name,41,3);
 else{
  dungeon.rupees-=20;hud();r.boughtBottle=true;
  yield* item(32,'ItemBottle');cue(o,'bow');yield* textPages(name,41,2)
 }
 journeyGoal()
}
function merchantFire(dt){
 const m=merchant,o=m.actor,p=m.rock.position,h=hero.position;
 if(m.offer?dungeon.road.scrubs?.[room]:dungeon.road.scrub)return;
 if(m.back){
  const dx=o.position.x-p.x,dz=o.position.z-p.z,d=hypot(dx,dz),step=dt*seedSpeed;
  m.grace-=dt;
  if(d<=step+.34&&m.grace<=1e-8){
   shotCue.sparks(p,1.05);breakShot(m.rock);sound('scrubHurt');cue(o,'damage');
   if(m.offer)(dungeon.road.scrubs??={})[room]=true;else dungeon.road.scrub=true;
   npc(o,()=>(m.offer||buyBottle)(o));journeyGoal()
  }else{
   const fraction=Math.min(1,step/Math.max(.001,d));
   p.x+=dx*fraction;p.z+=dz*fraction;m.rock.rotation.x-=dt*18;
  }
  return
 }
 if(!m.rock.visible){
  // BusinessScrub_Action2. Acquire within 80 px on each axis, keep
  // tracking out to 88, and duck when Link closes inside 40 px.
  const range=Math.max(abs(h.x-o.position.x),abs(h.z-o.position.z))*16;
  if(m.rest>0){m.rest-=dt;return}
  if(range<40||range>(m.tracking?88:80)||abs(h.y-o.position.y)>.8){
   if(range<40&&!m.duck)note('Step back, face the Scrub and hold G.');
   if(!m.duck&&m.aim)release(o);
   m.duck=true;m.tracking=m.aim=false;shotCue.aim(o,0);
   o.scale.y=(m.height??=o.scale.y)*.45;
   return
  }
  if(m.duck){m.duck=false;o.scale.y=m.height}
  if(!m.tracking){
   m.tracking=true;m.delay=1;m.track=0
  }
  m.delay-=dt;
  if(!m.aim){
   m.track-=dt;
   if(m.track<=0){face(o,hero);m.track+=16/60}
   if(m.delay<=1e-8){m.aim=true;m.delay=windUp(o,hero)/60}
   return
  }
  shotCue.aim(o,Math.min(1,o.animation.frame/o.animation.clip.frames));
  if(m.delay<=1e-8){m.tracking=m.aim=false;m.shot=spit(o,m.rock)}
  return
 }
 const f=m.shot;
 while(dt>0){
  const part=Math.min(dt,1/60);
  dt-=part;f.age+=part;
  p.x+=part*seedSpeed*f.x;p.z+=part*seedSpeed*f.z;m.rock.rotation.x+=part*18;
  if(!valid(p.x,p.z)||p.y<groundHeight(p.x,p.z)||f.age>=48/60){
   breakShot(m.rock);m.rest=80/60;return
  }
  if(abs(p.y-h.y)>1.12)continue;
  if(distance(p)<1.17&&guardIncoming(-f.x,-f.z)){
   shotCue.projectile(m.rock,'return');shotCue.sparks(p,.81);m.back=true;m.grace=3/60;return
  }
  if(distance(p)<.62){breakShot(m.rock);roadHurt(2/8,30/60);m.rest=80/60;return}
 }
}

// A tap or Interact can explain a pour, but only the X action supplies a bottle.
function bottleTarget(o,accepts){
 const data=o.userData;
 data.accepts=accepts;data.pour=data.talk;
 data.equip='Equip '+({water:'water',mineral:'mineral water',either:'water',food:'dog food'})[accepts];
 // eslint-disable-next-line require-yield -- Talk handlers return iterators, including instant hints.
 data.talk=function*(){note(data.equip+' and press H.')};
 return o
}
function* beanAction(slot){
 const r=dungeon.road,b=crenelROM.bean;
 bootsQuest.takeWater(slot);face(hero,sprout);cue(hero,'item_get_st','item_get_lp');
 const bottle=asset('WaterBottle',hero,0,.65,.66,1);bottle.userData.award=true;
 yield {duration:.68,step(t){bottle.rotation.z=2.3*t}};
 bottle.removeFromParent();release(hero);sound(6);roadTiles([b.wet]);
 yield {...wait(b.waterFrames),step:t=>{sprout.scale.setScalar(1+.12*sin(10*pi*t))}};
 r.grown=true;
 for(const [index,change] of b.grown.entries()){
  roadTiles([change]);
  const segment=vineSegment(index);
  yield {...wait(b.stepFrames),step(t){segment.scale.setScalar(t)}}
 }
 retireActor(sprout);sprout=null;sound(3);yield wait(b.secretFrames);journeyGoal()
}
function* fillBottle(kind='water'){
 const mineral=kind==='mineral';
 if(!bootsQuest.fillWater(kind)){
  // The player can refill the only bottle before reaching the spring.
  // Let them keep that water unless they explicitly choose to replace it.
  const plain=mineral&&!bootsQuest.waterSlot('mineral')&&bootsQuest.waterSlot('water');
  if(!plain){note('An empty bottle would help here.');return}
  $('speaker').textContent='Bottle '+(bootsQuest.bottles.indexOf(plain)+1);
  if(yield* roadChoice('Keep water','Replace with mineral water'))return;
  bootsQuest.takeWater(plain);
  if(!bootsQuest.fillWater(kind))return
 }
 yield* item(mineral?39:38,mineral?'MineralWaterBottle':'WaterBottle');journeyGoal()
}
function roadPoint(name,x,y,talk){
 const o=placeAt(group(active),x,y);o.userData.name=name;
 people.push(npc(o,talk));return o
}
function spawnSplitStones(records){
 for(const e of records||[]){
  if(e.type!==10||dungeon.road.broken[e.addr])continue;
  const i=e.tileY*W+e.tileX,o=roomRocks.get(i);
  // Only convert the cracked stones. Other type-10 records include shrubs.
  if(!o&&landTypes[i]!==375)continue;
  const x=o?.position.x??e.tileX+.5,z=o?.position.z??e.tileY+.5;
  o?.removeFromParent();roomRocks.delete(i);
  const rock=roadModel('ObjSplitCaveRock',x,z,1.08,1.05,1.05,o?.position.y??groundHeight(x,z),.1*(i%5),0xffbd83);
  rock.userData.name='Cracked stone';
  roadBoulders.set(i,{e,o:rock})
 }
}
function populateRoad(){
 populateRoadActors();heartRooms.populate();townFusion.populate();
 if(room==='field'&&townFusion.done(15))skyCloud.fieldWarp()
}
function populateRoadActors(){
 const r=dungeon.road,entities=crenelROM.entities[room];
 journeyLocks=[];boxes=[];ride=null;pads=[];savedBoxes=null;elderAtPassage=false;
 roadStart=[hero.position.x*16,hero.position.z*16];
 if(heartRooms.here()){
  if(heartRooms.large()){hero.scale.setScalar(1);feet.scale.set(1.84,1.4168,1)}
  return
 }
 if(townRoute.here())return townRoute.populate();
 if(fortRoute.here())return fortRoute.populate();
 if(room==='fortress')fortRoute.hall();
 if(flames.here())return flames.populate();
 if(wildRoute.here()){
  spawnSplitStones(wildROM.tileEntities[room]??windROM.tileEntities[room]);
  wildRoute.populate();
  if(room==='lake'){townRoute.populate();dropletsLedges.populate()}
  return
 }
 if(sanctuary.here())return sanctuary.populate();
 spawnSplitStones(crenelROM.tileEntities[room]);
 if(room==='returnTown'||room==='dojo')populateCrenelTown();
 if(room==='returnTown')townRoute.populate();
 if(room==='returnTown'&&fortROM.townCrest)spawnWindCrest(fortROM.townCrest);
 if(room==='field')populateCrenelTree();
 if(room==='field'||room==='east')ranchCane.populate();
 for(const e of entities){
  if(e.script==='Windcrest')spawnWindCrest(e);
  if(room==='east'&&eastRepairs()&&e.kind==='npc'&&[41,42].includes(e.subtype)){
   const master=e.subtype===41,id=master?2:[13,24,35,38][e.type];
   const name=master?'Mutoh':'Carpenter';
   roadActor(name,master?'MasterSmith':['FestivalTown4','FestivalBrocco','FestivalTown6','FestivalTraveler9'][e.type],e,1.62,function*(p){
    face(p,hero);yield* textPages(name,27,id);if(!master)yield wait(15);p.rotation.y=0
   })
  }
 }
 if(room==='belari'){
  const p=roadActor('Belari','ForestMinish',entities.find(o=>o.kind==='npc'),1.34,belariTalk);
  p.userData.researcher=true
 }
 if(room==='heartTree'&&!r.treeHeart){
  const e=entities.find(o=>o.subtype===0&&o.type===99);
  roadStop=asset('ItemHeartPiece',active,e.x/16,e.y/16,.86,.27)
 }
 if(room==='tunnel'&&!r.wall)roadWall=crackedTunnel();
 if(room==='tunnel')wildRoute.passage();
 if(room==='trilby')wildRoute.landmarks(entities);
 if(room==='bottle'){
  const e=entities.find(o=>o.kind==='enemy');
  const o=roadActor('Business Scrub','BusinessScrub',e,1.37,r.scrub?buyBottle:null);
  face(o,hero);merchant={actor:o,rock:makeRock(),delay:.83}
 }
 if(room==='crenel'){
  const b=crenelROM.bean;
  if(r.grown)for(let i=0;i<b.grown.length;i++)vineSegment(i);
  else{
   sprout=group(active,b.x/16,.04,b.y/16);
   shrineModel('ObjCaveRock',sprout,0,0,.98,.3,.76,-.07,1,0xc17b4e);
   for(const side of [-1,1]){
    const leaf=shrineModel('ObjBlueQuartz',sprout,0,0,.34,.64,.31,.16,0,0x74dfff,0x1352a9);
    leaf.rotation.z=side*.57
   }
   sprout.userData.name='Water the bean';people.push(bottleTarget(npc(sprout,beanAction),'water'))
  }
  for(const x of [920,936])if(crenelROM.waterTypes.includes(landTypes[27*W+Math.floor(x/16)]))
   roadPoint('Fill bottle',x,432,fillBottle);
 }
 // Type 5 packs a 64-wide tile coordinate and the original message ID.
 for(const e of crenelROM.tileEntities[room]||[]){
  if(e.type!==5)continue;
  const x=e.paramC%64,z=e.paramC>>6;
  if(landTypes[z*W+x]!==374&&!(room==='crenel'&&landTypes[z*W+x]===85))continue;
  readSign(e)
 }
 ascent.populate();
 if(typeof bombCaves!=='undefined')bombCaves.populate();
 if(typeof roadEnemies!=='undefined')roadEnemies.spawn(room==='east'&&!eastRepairs()?crenelROM.firstEastEnemies:undefined)
}
function updateRoad(dt){
 if((room==='field'||room==='east')&&ranchCane.update(dt))return;
 if(heartRooms.update(dt)||sequence)return;
 if(!rolling&&!heldStone&&!rockBusy()&&!roadItems.holding&&!roadItems.spinning&&!gust.active){
  const entry=heartRooms.transfer(hero.position.x*16,hero.position.z*16);
  if(entry)return begin(roadPass(entry))
 }
 if(heartRooms.here())return;
 if(room==='field'&&heartRooms.impact())return;
 if(stage>=186&&!dungeon.dark?.ended&&!darkCastle.here())return darkEnding.update?.(dt);
 // Restore an older clear save made on the island before the vision
 // existed. Re-entering the Temple does not replay a completed scene.
 if(room==='lake'&&stage===127&&dungeon.temple?.water&&!dungeon.sky?.vision&&!tiny&&!flippers.swimming){
  begin((function*(){yield* sky.apparition();journeyGoal()})());return
 }
 if(townCucco.playing)return;
 townLilies.tick(dt);townButterfly.tick(dt);
 if(townRoute.active()&&(townRoute.update(dt)||townRoute.here()))return;
 if(fortRoute.here())return fortRoute.update(dt);
 if(room==='ruins4'&&fortRoute.returnHint())return;
 if(flames.here())return flames.update(dt);
 if(wildRoute.here()){
  if(wildRoute.update(dt))return;
  if(sequence||roadItems.holding||roadItems.spinning||gust.active)return;
  const e=roadTransfer(hero.position.x*16,hero.position.z*16);
  if(e)begin(roadPass(e));
  return
 }
 if(sanctuary.here()){
  sanctuary.update(dt);
  if(sequence||roadItems.holding||roadItems.spinning||gust.active)return;
  const e=roadTransfer(hero.position.x*16,hero.position.z*16);
  if(e)begin(roadPass(e));
  return
 }
 if(typeof bombCaves!=='undefined')bombCaves.update(dt);
 if(room==='trilby'&&wildRoute.nearStone())return;
 if(room==='tunnel')wildRoute.passageUpdate(dt);
 const p=hero.position,x=p.x*16,y=p.z*16,r=dungeon.road;
 if(room==='returnTown'||room==='dojo'){
  if(updateCrenelTown(dt)||sequence)return
 }
 if(merchant)merchantFire(dt);
 if(roadStop){
  roadStop.rotation.y+=dt*2;
  if(distance(roadStop.position)<.68)return begin((function*(){
   roadStop.visible=false;roadStop=null;r.treeHeart=true;
   yield* reward(99);journeyGoal()
  })())
 }
 if(room==='woods'&&tiny)hero.visible=!(x>336&&x<400&&abs(y-824)<5);
 if(room==='field'&&goal.x===600/16&&(x<=600||groundCodes[6*W+37]!==29||groundCodes[7*W+37]!==29||groundCodes[5*W+36]!==29))journeyGoal(false);
 ascent.update(dt,x,y);if(gust.active)return;
 if(roadItems.holding||roadItems.spinning||sequence)return;
 const e=roadTransfer(x,y);
 if(e)return begin(roadPass(e))
}
