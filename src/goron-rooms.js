'use strict';
// The farmers and the five NPC4E walls share one ordered list of events.
// Each individual partner can complete at most one entry in that list.
const goronRooms=(()=>{
 const R=goronRoomsROM,main='h47_1',stairs='h47_0',spring='h50_18';
 const labels={
  h19_0:['Digging Cave','EASTERN HILLS',6],h19_3:['Digging Cave','TRILBY HIGHLANDS',6],
  h25_1:['Digging Cave','LAKE HYLIA',6],h47_0:['Goron Cave','LON LON RANCH',6],
  h47_1:['Goron Cave','LON LON RANCH',6],
  h50_18:['Fairy Fountain','TRILBY HIGHLANDS',7]
 };
 const stages=[41,37,42,38,43,47],parties=[0xd89e4,0xd8a04,0xd8a34,0xd8a74,0xd8ac4,0xd8b24];
 const index=(x,z)=>Math.floor(z)*W+Math.floor(x);
 const digging=id=>id==='h19_0'||id==='h19_3'||id==='h25_1';
 const soil=t=>t===615||t>=663&&t<=677;
 const done=id=>townFusion.done(id);
 const behind=e=>(e.src>>6)*W+(e.src&63);
 const doorway=e=>e.mode?R.exits[e.to].find(r=>r.shape==='DIG'&&r.dst===e.src):e;
 const uncovered=e=>dungeon.road.goronDoors?.[doorway(e).addr];
 const party=()=>parties[stages.findLastIndex(done)];
 const summit='h26_0';
 const ladder=R.entities[spring].find(e=>e.kind==='object'&&e.subtype===65);
 let dirt,loose,giant;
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
  if(id==='ranch'&&done(41)){
   // Remove just the two temporary SPECIAL_TILEs from sub_StateChange.
   const original=new Uint16Array(raw64(terrain.bottom.types)),masks=new Uint8Array(raw64(terrain.bottom.collision));
   for(const i of [54*W+8,55*W+8]){landTypes[i]=original[i];groundCodes[i]=masks[i]}
  }
  if(id===main)for(const n of [37,38,47])if(done(n))roadTiles(R.changes[n]);
  if(digging(id))for(const i of dungeon.road.goronDug?.[id]||[])excavate(i);
  for(const e of R.exits[id]){
   if(e.shape==='DIG'&&uncovered(e)&&landTypes[behind(e)-W]===615)excavate(behind(e)-W)
  }
  for(const e of R.tileEntities[id]||[]){
   if(e.type===2&&dungeon.road.caveChests?.[e.addr])landTypes[(e.paramC>>6)*W+(e.paramC&63)]=116
  }
 }
 function open(x,z){
  if(tiny||room===summit)return;
  const i=index(x,z),t=landTypes[i];
  if(room===spring&&abs(x*16-ladder.x)<7&&z*16>=ladder.y-4&&z*16<32)return true;
  if(room==='ranch'&&done(41)&&i===53*W+8&&z*16>=850)return true;
  if(room===stairs&&t===144||room===main&&t===143)return true;
  if(room==='trilby'&&i===9*W+8&&z*16>=148)return true;
  if(t===624&&R.exits[room].some(e=>e.shape==='DIG'&&behind(e)===i))return true
 }
 function blocked(x,z){
  if(!R.rooms[room])return;
  const i=index(x,z);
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
    const dx=Math.floor(x)-e.x,dy=Math.floor(y)-e.y;
    if(e.mode){
     if(abs(dx)>24||abs(dy)>8||dy<0&&abs(dx)<=12)continue
    }else if(dx< -8||dx>=8||dy< -3||dy>=3||landTypes[behind(e)]!==624)continue;
    return {...e,tx:e.tx+dx,ty:e.ty+dy,direction:e.mode?4:0}
   }
   if((room==='ranch'||e.to===stairs)&&!done(41))continue;
   if(roadContact(e,x,y))return e
  }
 }
 function dig(){
  if(!dungeon.fort?.mitts||tiny||room===summit)return;
  const a=Math.round(hero.rotation.y*2/pi)*pi/2,dx=Math.round(sin(a)),dz=Math.round(cos(a));
  const {x,z}=hero.position;
  for(const e of R.exits[room]){
   if(e.shape!=='DIG'||dz>=0||abs(x*16-e.x)>=16)continue;
   const dy=z*16-e.y;
   if(e.mode?dy>=-25&&dy<0:dy>=0&&dy<34)return {goron:true,door:e}
  }
  if(!digging(room))return;
  const i=index(x+dx*.92,z+dz*.92);
  if(soil(landTypes[i])&&landTypes[i]!==615)return {goron:true,i,dx,dz}
 }
 function* dug(hit){
  const {door,i,dx,dz}=hit,speed=townButterfly.digRate();
  const glove=asset('ItemMoleMitts',hero,0,0,.49);
  cue(hero,'shovel',null,.41/speed);yield wait(10/speed);sound('crack');
  if(door){
   (dungeon.road.goronDoors??={})[doorway(door).addr]=true;
   burst('rock',door.x/16,.55,door.y/16,.89)
  }else{
   const path=((dungeon.road.goronDug??={})[room]??=[]);
   for(const n of [0,-1,1]){
    const j=i+n*(dz+dx*W);
    if(!soil(landTypes[j])||landTypes[j]===615)continue;
    excavate(j);path.push(j);burst('rock',j%W+.5,.43,(j/W|0)+.5,.65)
   }
  }
  yield wait(14/speed);glove.removeFromParent();release(hero);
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
 // Keep the resident Goron's LA skeleton and facial animation. Take
 // off the hiking pack and fit a shell from the native cave rocks.
 let skin;
 function goron(p){
  for(const o of p.children){
   if(!o.isSkinnedMesh)continue;
   if(/backpack|strap|nose/.test(o.name))o.visible=false;
   if(/beard|body_low/.test(o.name)){
    if(!skin){
     skin=o.material.clone();skin.map=null;skin.normalMap=null;skin.color.setHex(0xf4a545);
     skin.roughness=.91
    }
    o.material=skin
   }
  }
  shrineModel('ObjCaveRock',p,0,-.45,1.22,1.13,.91,.16,0,0x966049);
  shrineModel('ObjCaveRock',p,0,-.18,.85,.39,.69,1.17,0,0xeccfa0);
  return p
 }
 function workers(){
  const result=[];
  for(const e of R.entities[main]){
   if(e.list!==party())continue;
   const n=e.type===0?107:e.type===5?108:undefined;
   result.push(goron(resident(e,'NpcTarin','Goron',done(47)?0:pi,n,R.gorons[e.type],47)))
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
    face(hero,o);sound(3);yield {duration:.42,step(t){o.setOpen(t)}};
    delete o.userData.talk;(dungeon.road.caveChests??={})[key]=true;
    const id=e.paramB&255,amount=e.paramB>>8;
    if(!big)landTypes[index(x,z)]=116;
    if(id===92){if(townFusion.give(amount))yield* townFusion.award(amount)}
    if(id===63)yield* reward(63,amount);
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
   root.updateMatrixWorld(true);pile.setMatrixAt(n,mesh.matrixWorld)
  }
  active.add(pile);dirt={pile,byCell}
 }
 function populate(){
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
   const rows=R.entities[room];earth();wall(rows);roadEnemies.spawn(rows);
   if(room==='h19_0'||room==='h25_1'){
    dungeon.town??={};windCombat.caveEnemies(rows)
   }
   const e=rows.find(e=>e.kind==='object'&&e.subtype===0&&e.type===86);
   if(e&&!dungeon.road.goronRupee)loose=asset('ItemRupeeRed',active,e.x/16,e.y/16,.75,.19)
  }
 }
 function update(dt){
  if(room===spring)return bombCaves.update(dt);
  if((room==='h19_0'||room==='h25_1')&&windCombat.update(dt))return true;
  if(!loose||room!=='h19_0'||sequence||tiny)return;
  const {x,z}=loose.position;
  if(hypot(hero.position.x-x,hero.position.z-z)>.68)return;
  loose.removeFromParent();loose=null;
  dungeon.road.goronRupee=true;creditRupees(20);sound(3);hud();saveGame()
 }
 function objective(save){
  const p=hero.position;
  let x=120,y=room===stairs?156:648,label='Return to the entrance';
  if(room===spring){
   x=ladder.x;y=ladder.y;label='Climb back to the digging cave'
  }else if(digging(room)){
   const wall=people.find(o=>o.userData.script==='MysteriousWall');
   // The eastern excavation and the wall are separated by solid rock.
   const east=room==='h19_3'&&p.x>=14&&p.z>=9;
   if(wall&&!east){
    x=wall.position.x*16;y=wall.position.z*16+18;label='Face the Mysterious Wall'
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
  const {top}=tools,shade=townArt.caveLight();
  top('rock',0,0,W,H,-.66,0x21182c);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i];
   if(t===784||groundCodes[i]===33)continue;
   if(t===54)top('wood',x,z,x+1,z+1,0,0xe2a961,4,null,shade(x,z));
   else top(t===786?'altarStone':'dirt',x,z,x+1,z+1,0,
    t===786?new T.Color(1.78,1.51,1.28):digging(id)?0xeeb687:0xc39178,4,null,shade(x,z))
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
    if(!e.mode&&landTypes[behind(e)]===618)put('ObjFilledWall',x,z,2.4,1.31,1,groundHeight(x,z+1)-.05,0,0xe89d58);
   }else if(e.shape==='AREA_12x12'){
    // Trilby's digging cave trigger is on the south lip. outdoorSteps
    // already draws the recessed staircase on the tile immediately north.
    if(id==='trilby'&&e.to==='h19_3'){
     const well=index(x,z)-W;
     if(landTypes[well]===413&&new Uint16Array(raw64(terrain.bottom.tiles))[well]===121)continue
    }
    if(id==='ranch'){
     if(done(41))wildArt.opening(x,townFusionData.events[41].y/16,.98);
     else ranchSeal()
    }else if(id===main||id==='trilby'||e.to===spring)put('PanelDownstairs',x,z,1.32,.24,1.16,groundHeight(x,z)-.06);
    else put('TownLadder',x,z,.93,1.66,.47,.02)
   }
  }
  if(!R.rooms[id])return;
  for(let i=0;i<landTypes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i];
   if(groundCodes[i]!==15||t===115||t===116||t===143||t===144||t===618||soil(t))continue;
   const breakable=t>=281&&t<=304;
   if(!breakable&&![i-W,i+W,i+1,i-1].some(j=>groundCodes[j]!==15||soil(landTypes[j])))continue;
   // The flat cracked-wall decal leaves the top of a three-row barrier
   // blank. Use the same split rock as the ranch seal on each exposed cell.
   const h=1.07+.13*sin(i)+(breakable?.18*cos(.57*i):0);
   put(breakable?'ObjSplitCaveRock':'ObjCaveRock',x,z,breakable?1.06:1.29,h,breakable?1.06:1.25,-.11,
    breakable?.14*sin(i):i*.91,breakable?0xffc580:0xc3916b);
   if(t===916&&groundCodes[i+W]===0&&i%5===1)townArt.caveCrest(x,z,h-.19,'amber')
  }
 }
 function biggoron(){
  const list=skyROM.entities[summit];
  const body=list.find(e=>e.script==='BigGoron1'),talk=list.find(e=>e.script==='BigGoron3');
  const o=goron(asset('NpcTarin',active,body.x/16,body.y/16-2.5,7.85,-3.02));
  o.userData.rom=body.addr;o.name=body.script;
  for(const hand of list.filter(e=>e.script==='BigGoron2')){
   const x=hand.x/16,z=hand.y/16;
   const palm=roadModel('ObjCaveRock',x,z,2.52,1.35,1.24,2.32,0,0xffbb7a);
   palm.userData.rom=hand.addr
  }
  const point=placeAt(group(active),body.x,talk.y);
  Object.assign(point.userData,{name:'Biggoron',script:talk.script,rom:talk.addr,reach:2.08});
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
    yield* say(11);yield wait(60);sound('block');yield wait(60);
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
    gift.removeFromParent();sound('block');yield wait(180);yield wait(120);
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
     crew.push(goron(actor('Goron','NpcTarin',a.x,a.y,1.72)));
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
    yield wait(30);yield* townSpeech(giant.point,29,0);sound('block');
    yield {...wait(58),step(t){o.position.y=y+.37*sin(t*pi)}};
    o.position.y=y;yield wait(180)
   }else for(let k=0;k<3;k++){
    sound('block');yield {...wait(15),step(t){
     for(const o of crew)o.rotation.x=-.19*sin(t*pi);
     for(const o of panels)o.rotation.z=.05*sin(t*pi*4)
    }}
   }
   if(panels.length){
    sound('crack');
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
 return {wall,wallContact,reveal,clock,style:goron}
})();
