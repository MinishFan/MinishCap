'use strict';
// The farmers and the five NPC4E walls share one ordered list of events.
// Each individual partner can complete at most one entry in that list.
const goronRooms=(()=>{
 const R=goronRoomsROM,main='h47_1',stairs='h47_0',spring='h50_18';
 const labels={
  h19_0:['Digging Cave','EASTERN HILLS',6],h19_3:['Digging Cave','TRILBY HIGHLANDS',6],
  h25_0:['Digging Cave','LAKE HYLIA',6],h25_1:['Digging Cave','LAKE HYLIA',6],
  h47_0:['Goron Cave','LON LON RANCH',6],
  h47_1:['Goron Cave','LON LON RANCH',6],
  h50_18:['Fairy Fountain','TRILBY HIGHLANDS',7]
 };
 const stages=[41,37,42,38,43,47],parties=[0xd89e4,0xd8a04,0xd8a34,0xd8a74,0xd8ac4,0xd8b24];
 const index=(x,z)=>Math.floor(z)*W+Math.floor(x);
 const digging=id=>id==='h19_0'||id==='h19_3'||id==='h25_0'||id==='h25_1';
 const soil=t=>t===615||t>=663&&t<=677;
 const done=id=>townFusion.done(id);
 const behind=e=>(e.src>>6)*W+(e.src&63);
 const doorway=e=>e.mode?R.exits[e.to].find(r=>r.shape==='DIG'&&r.dst===e.src):e;
 const uncovered=e=>dungeon.road.goronDoors?.[doorway(e).addr];
 // The eastern Trilby and central Lake approaches are raised by
 // separate fusions. A saved seal alone cannot expose a flooded door.
 const flooded=e=>e.to==='h25_0'&&!done(52)||
  e.to==='h19_3'&&e.x===townFusionData.events[34].x&&!done(34);
 const party=()=>parties[stages.findLastIndex(done)];
 const summit='h26_0';
 const ladder=R.entities[spring].find(e=>e.kind==='object'&&e.subtype===65);
 let dirt,loose,giant,doors=[];
 // Record only a real crossing. Route searches can probe the other
 // mouth of the lake tunnel without ever visiting the surface.
 function cross(e){
  (dungeon.road.goronDoors??={})[doorway(e).addr]=true
 }
 // The outdoor scenery copied around each tunnel is outside the play
 // area. The first paving row lies under the USA exit strip.
 function backdrop(i){
  const t=landTypes[i];
  return t===9||t===135||t===0||t===11&&(i/W|0)>(doors[0].y>>4)
 }
 function tunnel(i){
  if(i<0||i>=landTypes.length)return false;
  const t=landTypes[i];
  return t===11||t===115||t===116||t===618||soil(t)||groundCodes[i]!==15&&!backdrop(i)
 }
 const rim=i=>tunnel(i-W)||tunnel(i+W)||tunnel(i-1)||tunnel(i+1);
 function excavate(i){
  if(landTypes[i]===615){
   for(let j=0;j<6;j++){
    const k=i+j%3-1+(j>=3?W:0);
    landTypes[k]=[620,621,622,623,624,626][j];groundCodes[k]=j%3===1?39:15
   }
  }else if(soil(landTypes[i])){
   landTypes[i]=756;groundCodes[i]=0;
   if(landTypes[i-W]===754){landTypes[i-W]=756;groundCodes[i-W]=0}
  }
  if(dirt?.byCell.has(i)){
   dirt.pile.setMatrixAt(dirt.byCell.get(i),new T.Matrix4().makeScale(0,0,0));
   dirt.pile.instanceMatrix.needsUpdate=true;dirt.byCell.delete(i)
  }
 }
 function prepare(id){
  dirt=loose=giant=null;
  if(id===summit)return;
  doors=R.exits[id].filter(e=>e.shape==='DIG');
  if(id==='ranch'&&done(41)){
   // Remove just the two temporary SPECIAL_TILEs from sub_StateChange.
   const original=new Uint16Array(raw64(terrain.bottom.types)),masks=new Uint8Array(raw64(terrain.bottom.collision));
   for(const i of [54*W+8,55*W+8]){landTypes[i]=original[i];groundCodes[i]=masks[i]}
  }
  if(id===main)for(const n of [37,38,47])if(done(n))roadTiles(R.changes[n]);
  if(digging(id))for(const i of dungeon.road.goronDug?.[id]||[])excavate(i);
  for(const e of doors){
   if(uncovered(e)&&!flooded(e)&&landTypes[behind(e)-W]===615)excavate(behind(e)-W)
  }
  for(const e of R.tileEntities[id]||[]){
   if(e.type===2&&(e.paramC>>6)<H&&(e.paramC&63)<W&&dungeon.road.caveChests?.[e.addr])
    landTypes[(e.paramC>>6)*W+(e.paramC&63)]=116
  }
 }
 function open(x,z){
  if(tiny||room===summit)return;
  const i=index(x,z),t=landTypes[i];
  if(room===spring&&abs(x*16-ladder.x)<7&&z*16>=ladder.y-4&&z*16<32)return true;
  if(room==='ranch'&&done(41)&&i===53*W+8&&z*16>=850)return true;
  if(room===stairs&&t===144||room===main&&t===143)return true;
  if(room==='trilby'&&i===9*W+8&&z*16>=148)return true;
  if(t===624&&doors.some(e=>behind(e)===i))return true
 }
 function blocked(x,z){
  if(room===summit)return;
  const i=index(x,z);
  // Keep a roll on the transfer until the action releases control.
  if(!R.rooms[room])return landTypes[i]===621&&doors.some(e=>behind(e)-W===i);
  if(digging(room)&&backdrop(i))return !doors.some(e=>digPassage.matches(x*16,z*16,e.x,e.y,true));
  if(groundCodes[i]===33||landTypes[i]===784)return true;
  if(room===main&&abs(x-7.5)<.63&&abs(z-2.5)<.56)return true
 }
 function transfer(x,y){
  if(tiny||room===summit)return;
  if(room===spring){
   // The north-border exit is at the head of the recessed ladder.
   if(abs(x-ladder.x)<8&&y<=ladder.y+2)return R.exits[spring][0];
   return
  }
  for(const e of R.exits[room]){
   if(e.shape==='DIG'){
    if(!digPassage.matches(x,y,e.x,e.y,e.mode)||!e.mode&&(landTypes[behind(e)]!==624||flooded(e)))continue;
    return {...e,tx:e.tx+Math.floor(x)-e.x,ty:e.ty+Math.floor(y)-e.y,direction:e.mode?4:0}
   }
   if((room==='ranch'||e.to===stairs)&&!done(41))continue;
   if(roadContact(e,x,y))return e
  }
 }
 function dig(){
  if(!dungeon.fort?.mitts||tiny||room===summit)return;
  const a=Math.round(hero.rotation.y*2/pi)*pi/2,dx=Math.round(sin(a)),dz=Math.round(cos(a));
  const {x,z}=hero.position;
  let i=index(x,z)+dx+dz*W;
  for(const e of doors){
   if(abs(x*16-e.x)>=16||flooded(e))continue;
   const dy=z*16-e.y;
   // The unbroken end can also be opened from the tunnel side. Digging
   // north on arrival must never send Link straight back outdoors.
   if(e.mode?dz>0&&(i===behind(e)-W||dy>=-25&&dy<0):dz<0&&dy>=0&&dy<34)
    return {goron:true,door:e}
  }
  if(!digging(room))return;
  if(dz>0&&landTypes[i]===754)i+=W;
  if(soil(landTypes[i])&&landTypes[i]!==615)return {goron:true,i,dx,dz}
 }
 function* dug(hit){
  const {door,i,dx,dz}=hit;
  yield* fortRoute.shovel(true,()=>{
   sound('dig');
   if(door){
    burst('rock',door.x/16,.55,door.y/16,.89)
   }else{
    const path=((dungeon.road.goronDug??={})[room]??=[]);
    for(const n of [0,-1,1]){
     const j=i+n*(dz+dx*W);
     if(!soil(landTypes[j])||landTypes[j]===615)continue;
     excavate(j);path.push(j);burst('rock',j%W+.5,.43,(j/W|0)+.5,.65)
    }
   }
  });
  if(door)yield* roadPass({...door,direction:door.mode?4:0});
  else saveGame()
 }
 function wall(rows){
  const e=rows.find(e=>e.kind==='npc'&&e.subtype===78&&e.type>=6&&e.type<=10);
  if(!e)return;
  const o=placeAt(group(active),e.x,e.y);
  Object.assign(o.userData,{name:'Mysterious Wall',rom:e.addr,script:'MysteriousWall',fuser:96+e.type});
  if(townFusion.offer(o))people.push(o);
  else o.removeFromParent()
 }
 function wallContact(p){
  // NPC4E_ChangeInteractableHitbox(5) uses a projected point, not talk range.
  const dir=Math.round((pi-hero.rotation.y)*2/pi)&3;
  const {hit:[dx,dz,w,h,mask],offsets}=townPeopleData.wall;
  if(mask&(1<<dir))return false;
  const i=(tiny?8:0)+dir*2,u=Math.floor(hero.position.x*16),v=Math.floor(hero.position.z*16);
  const x=u+offsets[i]-p.position.x*16-dx,z=v+offsets[i+1]-p.position.z*16-dz;
  return x>=-w&&x<w&&z>=-h&&z<h&&groundCodes[(v>>4)*W+(u>>4)]!==15
 }
 function resident(e,key,name,angle,n,lines,event){
  const p=townPerson(e,key,name,e.script==='Farmer'?1.5:1.72,angle);
  p.userData.fuser=n;journeyLocks.push(p);
  if(!tiny)npc(p,function*(){
   const line=lines[done(event)?0:1]||lines[1];
   face(p,hero);yield* townSpeech(p,line>>8,line&255);p.rotation.y=angle
  });
  return p
 }
 function workers(){
  const result=[];
  for(const e of R.entities[main]){
   if(e.list!==party())continue;
   const n=e.type===0?107:e.type===5?108:undefined;
   result.push(resident(e,'GoronWorker'+(e.type+1),'Goron',done(47)?0:pi,n,R.gorons[e.type],47))
  }
  return result
 }
 function chests(){
  for(const e of R.tileEntities[room]){
   if(e.type!==2&&e.type!==3)continue;
   const big=e.type===3,x=big?e.paramC/16:(e.paramC&63)+.5,z=big?e.paramD/16:(e.paramC>>6)+.5;
   if(x>=W||z>=H)continue;
   const o=shrineProp('chest',x,z),key=e.addr;
   if(big)o.scale.multiplyScalar(1.38);
   o.userData.rom=key;journeyLocks.push(o);
   const taken=!!dungeon.road.caveChests?.[key];
   o.setOpen(+taken);if(taken)continue;
   o.userData.name='Open chest';
   people.push(npc(o,function*(){
    if(dungeon.road.caveChests?.[key])return;
    face(hero,o);sound('chestOpen');yield {duration:.42,step(t){o.setOpen(t)}};
    delete o.userData.talk;(dungeon.road.caveChests??={})[key]=true;
    const id=e.paramB&255,amount=e.paramB>>8;
    if(!big)landTypes[index(x,z)]=116;
    if(id===92)yield* townFusion.chestPiece(amount);
    if(id===63)yield* reward(63,amount);
    if(id===87){creditRupees(50);yield* item(87,'ItemRupeePurple')}
    if(id===89){creditRupees(200);yield* item(89,'ItemRupeeGold')}
    if(id===31){dungeon.road.goronBottle=true;yield* item(32,'ItemBottle')}
    journeyGoal()
   }))
  }
 }
 function earth(){
  const byCell=new Map();
  for(let i=0;i<landTypes.length;i++)if(soil(landTypes[i]))byCell.set(i,byCell.size);
  if(!byCell.size)return;
  const root=shrineModel('ObjFilledWall',new T.Group(),0,0,.999,.65,.999,-.06,0,0xe89d58);
  const mesh=root.children[0],pile=new T.InstancedMesh(mesh.geometry,mesh.material,byCell.size);
  pile.receiveShadow=pile.castShadow=true;
  for(const [i,n] of byCell){
   root.position.set(i%W+.5,-.076+.037*sin(i),(i/W|0)+.5);
   digPassage.fitEarth(root,i);
   root.updateMatrixWorld(true);pile.setMatrixAt(n,mesh.matrixWorld)
  }
  active.add(pile);dirt={pile,byCell}
 }
 function recover(){
  const p=hero.position,i=index(p.x,p.z),x=p.x*16,y=p.z*16;
  if(!digging(room)){
   const gate=doors.find(e=>digPassage.trapped(e.x,e.y));
   if(gate)roadStart=[gate.x,gate.y+21];
   // Old saves may have entered before raising the island. Without
   // Flippers the nearest dry tile in Lake Hylia is itself isolated.
   const [u,v]=gate?roadStart:[x,y];
   if(flippers.unsafe(u/16,v/16)&&doors.some(e=>flooded(e)&&abs(u-e.x)<=24&&abs(v-e.y-21)<=8))
    roadStart=room==='lake'?[168,440]:[264,328];
   else if(!gate)return;
   placeAt(hero,...roadStart);focus.copy(p);
   return
  }
  // Some saves have a closed seal at the landing, or ended on the
  // street behind the exit. Prefer a previously opened passage there.
  let gate=doors.find(e=>digPassage.matches(x,y,e.x,e.y,true)||
   (i===behind(e)||i===behind(e)-W)&&landTypes[behind(e)]===618);
  // The untriggered middle of the paving is a valid resting position.
  const resting=!gate&&landTypes[i]===11&&!backdrop(i);
  if(resting)gate=doors.find(e=>abs(Math.floor(x)-e.x)<=12);
  if(!gate&&backdrop(i)){
   const open=doors.filter(e=>landTypes[behind(e)]===624);
   const distance=e=>hypot(e.x-x,e.y-y);
   gate=(open.length?open:doors).reduce((a,b)=>distance(a)<distance(b)?a:b)
  }
  if(gate){
   const e=doorway(gate);
   if(landTypes[behind(gate)]===618){cross(gate);excavate(behind(gate)-W)}
   if(!resting){roadStart=[e.tx,e.ty];placeAt(hero,...roadStart);focus.copy(p)}
  }
  if(resting||doors.some(e=>index(p.x,p.z)===behind(e)))hero.rotation.y=pi
 }
 function populate(){
  if(room!==summit&&!tiny&&doors.length)recover();
  if(room===summit&&done(14))biggoron();
  if(room==='east')for(const e of R.farmers){
   resident(e,e.type?'FestivalTown4':'FestivalTown2',e.type?'Meenie':'Eenie',e.type?pi/2:-pi/2,63+e.type,e.lines,41)
  }
  if(!R.rooms[room])return;
  if(room===spring)return bombCaves.populate(R.entities[spring]);
  chests();
  if(room===main){
   // GORON_DOUKUTU_APPEAR is a visit flag. The fusion previews do
   // not count as Link entering the main chamber for Carlov.
   (dungeon.town??={}).goronCaveVisited=true;
   workers()
  }
  if(digging(room)){
   for(const e of doors)if(landTypes[behind(e)]===624)digPassage.marker(e.x,e.y);
   const rows=R.entities[room];earth();wall(rows);roadEnemies.spawn(rows);
   if(room==='h19_0'||room==='h25_1'){
    dungeon.town??={};windCombat.caveEnemies(rows)
   }
   const e=rows.find(e=>e.kind==='object'&&e.subtype===0&&e.type===86);
   if(e&&!dungeon.road.goronRupee){
    loose=asset('ItemRupeeRed',active,e.x/16,e.y/16,.75,.19);
    itemDrops.trackPickup(loose,0,collectRupee,()=>room==='h19_0'&&!tiny&&!!loose)
   }
  }
 }
 function collectRupee(){
  loose.removeFromParent();loose=null;
  dungeon.road.goronRupee=true;creditRupees(20);sound(3);hud();saveGame()
 }
 function update(dt){
  if(room===spring)return bombCaves.update(dt);
  if((room==='h19_0'||room==='h25_1')&&windCombat.update(dt))return true;
  if(!loose||room!=='h19_0'||sequence||tiny||itemDrops.carried(loose))return;
  const {x,z}=loose.position;
  if(hypot(hero.position.x-x,hero.position.z-z)>.68)return;
  collectRupee()
 }
 function objective(save){
  const p=hero.position;
  let x=120,y=room===stairs?156:648,label='Return to the entrance';
  if(room===spring){
   x=ladder.x;y=ladder.y;label='Climb back to the digging cave'
  }else if(digging(room)){
   const wall=people.find(o=>o.userData.script==='MysteriousWall');
   const chest=room==='h25_0'&&people.find(o=>o.userData.name==='Open chest'&&o.userData.talk);
   // The eastern excavation and the wall are separated by solid rock.
   const east=room==='h19_3'&&p.x>=14&&p.z>=9;
   if(chest){
    x=chest.position.x*16;y=chest.position.z*16;label='Dig to the 50-Rupee chest'
   }else if(wall&&!east){
    x=wall.position.x*16;y=wall.position.z*16+18;label='Face the Mysterious Wall'
   }else if(doors.some(e=>abs(p.x*16-e.x)<=12&&abs(p.z*16-e.y)<=40)){
    goal={label:'Dig with the Mole Mitts • N · Exit south',complete:true,auto:false};
    hud();if(save)saveGame();return
   }else{
    const byDistance=e=>hypot(e.x-p.x*16,e.y-p.z*16);
    const e=R.exits[room].filter(e=>e.to!==spring).reduce((a,b)=>byDistance(a)<byDistance(b)?a:b);
    x=e.x;y=e.y
   }
  }else if(done(47)&&!dungeon.road.goronBottle){
   y=room===stairs?56:40;label='Open the large chest'
  }
  goal={label,x:x/16,z:y/16,r:0,auto:false};hud();if(save)saveGame()
 }
 function floor(id,tools){
  if(id===spring){bombCaves.floor(tools);return true}
  const {top,quad}=tools,shade=townArt.caveLight();
  const pit=i=>groundCodes[i]===33;
  top('rock',0,0,W,H,-.66,0x21182c);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i];
   if(t===784||!digging(id)&&passageArt.outerCorner(quad,i,0x684933))continue;
   // The two dirt cells beyond the entrance room's northeast wall
   // are outside the tunnel. Keep its silhouette continuous there.
   if(id===stairs&&t===11&&z<2&&x>10)continue;
   if(pit(i)){
    crenelScenery.drop(quad,x,z,pit,()=>0,-.66,'earth',0xcf976d);
    continue
   }
   if(digging(id)){
    if(t===11){top('paving',x,z,x+1,z+1,0,backdrop(i)?0x684933:0xedc694,2,null,shade(x,z));continue}
    // Keep only a dark ledge under the enclosing rocks. Empty parts
    // of the map (especially Lake Center) aren't extra rooms.
    if(!tunnel(i)){
     if(rim(i))top('rock',x,z,x+1,z+1,0,0x684933,3,null,shade(x,z));
     continue
    }
   }
   if(t===54)top('wood',x,z,x+1,z+1,0,0xe2a961,4,null,shade(x,z));
   else{
    const light=shade(x,z);
    top('dirt',x,z,x+1,z+1,0,digging(id)?0xeeb687:0xc39178,4,null,light);
    if(t===786){
     // Keep the row of stepping stones, with worn corners in the dirt.
     const ring=crenelScenery.contour(x,z,()=>false,(a,b)=>[x+a,.004,z+b],.26);
     const center=[x+.5,.004,z+.5],tone=new T.Color(1.78,1.51,1.28);
     const shadeAt=townArt.caveShadeAt(x,z,light);
     let prev=ring.at(-1).vertex([.025]);
     for(const p of ring){
      const end=p.vertex([.025]),pts=[center,end,prev,center];
      quad('altarStone',...pts,pts.flatMap(([u,,v])=>[u/4,v/4]),tone,pts.map(shadeAt));
      prev=end
     }
    }else if(groundCodes[i]!==15)passageArt.wallDust(quad,x,z,0x996547)
   }
  }
  return true
 }
 function ranchSeal(){
  // The crack is centred one tile north of the worker. Use LA's split
  // cave stone for both the intact seal and the fusion's breaking panel.
  const e=townFusionData.events[41];
  return roadModel('ObjSplitCaveRock',e.x/16,e.y/16,2.52,1.64,.96,-.07,0,0xffcb96)
 }
 function art(id){
  if(id===summit)return;
  const put=roadModel;
  if(id===spring){
   bombCaves.art();
   // The actor is centered inside the wall tile. Show the rungs on
   // its front face while retaining the ladder's logical center.
   put('TownLadder',ladder.x/16,ladder.y/16+.84,.96,1.66,.47,.02);
   return
  }
  for(const e of R.exits[id]){
   const x=e.x/16,z=e.y/16;
   if(e.shape==='DIG'){
    if(e.mode)continue;
    // The ranch tunnel starts open. The others use the same six tiles
    // after digging from either side. Seat the arch on the approach,
    // compensating for the height packScenery adds on the Eastern Hills slope.
    const tile=landTypes[behind(e)];
    if(tile!==618&&tile!==624)continue;
    entrances.digging(x,z,1.14,tile===618)
   }else if(e.shape==='AREA_12x12'){
    // Trilby's digging cave trigger is on the south lip. outdoorSteps
    // already draws the recessed staircase on the tile immediately north.
    if(id==='trilby'&&e.to==='h19_3'){
     const well=index(x,z)-W;
     if(landTypes[well]===413&&new Uint16Array(raw64(terrain.bottom.tiles))[well]===121)continue
    }
    if(id==='ranch'){
     if(done(41))wildArt.opening(x,z,.98);
     else ranchSeal()
    }else if(id===main||id==='trilby'||e.to===spring)put('PanelDownstairs',x,z,1.32,.24,1.16,groundHeight(x,z)-.06);
    else put('TownLadder',x,z,.93,1.66,.47,.02)
   }
  }
  if(!R.rooms[id])return;
  for(let i=0;i<landTypes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i];
   const breakable=t>=281&&t<=304;
   const c=groundCodes[i];
   if(c>0&&c<15&&!(t===754&&soil(landTypes[i+W]))){
    passageArt.curb(i,0xbf8e6e);
    continue
   }
   if(c>=16&&c<=19&&!digging(id)){
    passageArt.corner(i,0xbf8e6e);
    continue
   }
   if(digging(id)){
    if(tunnel(i)||!rim(i))continue
   }else{
    if(groundCodes[i]!==15||t===115||t===116||t===143||t===144)continue;
    if(!breakable&&![i-W,i+W,i+1,i-1].some(j=>groundCodes[j]!==15))continue
   }
   // The flat cracked-wall decal leaves the top of a three-row barrier
   // blank. Use the same split rock as the ranch seal on each exposed cell.
   const rise=1.07+.13*sin(i);
   if(breakable){
    put('ObjSplitCaveRock',x,z,1.06,rise+.18*cos(.57*i),1.06,-.11,.14*sin(i),0xffc580);
    continue
   }
   const h=cavernRidgeHeight(i,rise);
   cavernWallRock('ObjCaveRock',x,z,1.22,h,1.2,-.11,i*.91,0xbf8e6e);
   if(t===916&&groundCodes[i+W]===0&&i%5===1)townArt.caveCrest(x,z,h-.19,'amber')
  }
 }
 function biggoron(){
  const list=skyROM.entities[summit];
  const body=list.find(e=>e.script==='BigGoron1'),talk=list.find(e=>e.script==='BigGoron3');
  const o=asset('BigGoron',active,body.x/16,body.y/16-2.5,9.7,-3.02);
  o.userData.rom=body.addr;o.name=body.script;
  o.userData.hands=list.filter(e=>e.script==='BigGoron2').map(e=>({x:e.x,y:e.y,rom:e.addr}));
  const point=placeAt(group(active),body.x,talk.y);
  Object.assign(point.userData,{name:'Biggoron',script:talk.script,rom:talk.addr,reach:2.08});
  o.userData.speechProxy=point;
  if(!tiny)people.push(npc(point,()=>exchange(point)));
  giant={o,point,x:body.x,frames:0};
  return o
 }
 function clock(dt){
  // BiggoronTimerHandler counts only frames outside Veil Falls Top.
  const r=dungeon.road;
  if(room!==summit){
   if(r?.goronTimer>0)r.goronTimer=Math.max(0,r.goronTimer-60*dt);
   return
  }
  if(!giant||sequence)return;
  giant.frames+=60*dt;
  const {o,point,x}=giant;
  while(giant.frames>=4){
   giant.frames-=4;
   const target=Math.min(x+32,Math.max(x-32,hero.position.x*16))/16;
   const delta=target-o.position.x;
   o.position.x+=Math.sign(delta)*Math.min(abs(delta),1/16);
   point.position.x=o.position.x
  }
 }
 function* exchange(point){
  const say=n=>townSpeech(point,29,n),r=dungeon.road;
  aim={position:point.position.clone()};aim.position.z-=2;
  if(!dungeon.dark?.ended)yield* say(1);
  else if(r.goronTimer!==undefined){
   if(r.goronTimer>0)yield* say(10);
   else{
    yield* say(11);yield wait(60);sound('goronEat');cueOnce(giant.o,'happy');yield wait(60);
    burst('chip',point.position.x,2.4,point.position.z,.89);yield wait(60);
    delete r.goronTimer;r.mirrorShield=shield=true;
    yield* item(14,'ItemMirrorShield');yield* say(12);yield wait(10)
   }
  }else if(r.mirrorShield)yield* say(3);
  else if(!shield)yield* say(2);
  else{
   const again=r.goronFed;
   yield* say(again?5:4);
   let yes=yield* roadChoice('OK!',again?"No! That's sick!":'No! Gross!');
   if(yes){yield* say(6);yes=yield* roadChoice("No, it's fine!",'Uh, just a little...')}
   if(!yes)yield* say(7);
   else{
    yield wait(30);yield* say(8);
    const gift=asset('ItemShield',active,hero.position.x,hero.position.z,.9,hero.position.y+.9);
    const start=gift.position.clone(),finish=point.position.clone();finish.y+=1.3;
    yield {...wait(120),step(t){
     gift.position.lerpVectors(start,finish,t);gift.position.y+=1.18*sin(pi*t);gift.rotation.y=t*4*pi
    }};
    gift.removeFromParent();sound('goronEat');cueOnce(giant.o,'satisfied');yield wait(180);yield wait(120);
    r.goronFed=true;r.goronTimer=36000;shield=false;yield* say(9);yield wait(10)
   }
  }
  aim=null;yield wait(45);saveGame()
 }
 function* reveal(id,e){
  const from=room,here=hero.position.clone(),angle=hero.rotation.y,deck=townBridge.current();
  const s=dungeon.town,{layer,room:lastRoom}=s;
  const exterior=id===41,target=id===14?summit:exterior?'ranch':main;
  const x=e.scrollX+120,y=e.scrollY+80;
  const crew=[],panels=[];
  townRent.preview(true);
  try{
   yield* fadeTo(target,x,y,()=>{
    hero.visible=false;
    aim={position:new V(x/16,0,y/16),offsetZ:0,zoom:Math.max(1,camera.right/7.5)};
    if(id===14){
     crew.push(biggoron())
    }else if(exterior){
     const a=townFusionData.ranch;
     crew.push(actor('Goron','GoronWorker1',a.x,a.y,1.72));
     panels.push(ranchSeal())
    }else{
     crew.push(...workers());
     for(const tile of R.changes[id]||[]){
      if(tile.collision===0&&tile.type>=339&&tile.type<=343)
       panels.push(roadModel('ObjDungeonCrackedWall',tile.x+.5,tile.y+.5,1.08,1.44,.95))
     }
    }
    if(id!==14)for(const o of crew)o.rotation.y=pi
   });
   if(id===14){
    const o=crew[0],x=o.position.x,y=o.position.y;
    yield {...wait(64),step(t){o.position.x=x+.5*sin(4*pi*t)}};
    yield wait(30);yield* townSpeech(giant.point,29,0);sound('rockSlide');
    yield {...wait(58),step(t){o.position.y=y+.37*sin(t*pi)}};
    o.position.y=y;yield wait(180)
   }else for(let k=0;k<3;k++){
    for(const o of crew)cueOnce(o,'work');
    sound('rockSlide');yield {...wait(15),step(t){
     for(const o of crew)o.rotation.x=-.19*sin(t*pi);
     for(const o of panels)o.rotation.z=.05*sin(t*pi*4)
    }}
   }
   if(panels.length){
    sound('rockCrash');
    for(const o of panels)burst('rock',o.position.x,.5,o.position.z,1);
    yield {...wait(22),step(t){for(const o of panels)o.position.y=-1.85*t*t}}
   }
   yield wait(25)
  }finally{townRent.preview(false)}
  s.layer=layer;s.room=lastRoom;
  yield* fadeTo(from,here.x*16,here.z*16,()=>{townBridge.sync(deck);populateJourney();hero.rotation.y=angle})
 }
 heartRooms.register({rooms:R.rooms,entities:R.entities,tileEntities:R.tileEntities,labels,
  hosts:['east','trilby','lake','ranch',summit],prepare,open,blocked,transfer,dig,
  dug:hit=>hit.goron?dug(hit):null,populate,update,objective,floor,art});
 return {wall,wallContact,reveal,clock,cross}
})();
