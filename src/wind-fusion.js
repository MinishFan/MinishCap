'use strict';
// CastorWildsStatue, ChestSpawner and CutsceneOrchestratorDarknutFight.
// Only completed script steps go into the archive. Every room entry rebuilds
// the camera targets and draws from the cartridge's original collision data.
const windFusion=(()=>{
 const state=()=>dungeon.wind??={};
 const intro='CutsceneOrchestratorDarknutFight',approach='PlayerAtDarknutFight';
 const statues=['CastorWildsStatueLeft','CastorWildsStatueMiddle','CastorWildsStatueRight'];
 const statuesById=()=>wildROM.entities.wilds.filter(e=>e.kind==='npc'&&e.subtype===43);
 const ordinary=new Set(['ruinsCave','ruins5','fortress']);
 const gold=new Set(['castorNorth','castorSouth','darknut']);
 const chestRecords=id=>windROM.tileEntities[id].filter(e=>e.type===2);
 const index=e=>(e.paramC>>6)*W+(e.paramC&63);
 const done=n=>!!state().fused?.[n];
 const count=()=>[6,7,8].filter(done).length;
 const isOpen=()=>state().opened||count()===3;
 const delays=s=>ops(s,'Wait').map(([frames])=>frames);
 const speed=s=>ops(s,'SetEntitySpeed')[0][0]/256;
 const textures=new Map();
 let barrier,seal,treasure,heart,markers=[];

 function reset(){
  barrier=seal=treasure=heart=null;markers=[]
 }
 function tiles(id){
  if(id==='wilds'){
   // sub_08067418. Each statue occupies the four cells under its base.
   const {statues,rock}=windROM.changes.wilds;
   roadTiles(statues);
   if(!isOpen()){
    seal=rock.map(e=>{const i=e.y*W+e.x;return [i,landTypes[i],groundCodes[i]]});
    roadTiles(rock)
   }
  }
  if(!gold.has(id)&&!ordinary.has(id))return;
  for(const e of chestRecords(id)){
   const i=index(e);
   if(id==='darknut'&&state().darknut&&!dungeon.road.caveChests?.[e.addr])continue;
   landTypes[i]=dungeon.road.caveChests?.[e.addr]?116:115;
   groundCodes[i]=15
  }
 }

 // The exact OBJ for the relevant offer, piece or completed pair. The two
 // halves coincide at the same origin when the icon snaps together.
 function sprite(n,key,parent,size,overlay=false){
  const ref=n+key+overlay;
  if(!textures.has(ref)){
   const map=albedoMap(windFusionData[n][key]);map.flipY=true;map.magFilter=T.NearestFilter;
   textures.set(ref,new T.SpriteMaterial({map,depthTest:!overlay,depthWrite:false}))
  }
  const o=new T.Sprite(textures.get(ref));o.scale.setScalar(size);
  if(overlay)o.renderOrder=42;
  parent.add(o);return o
 }
 function* award(n){
  sound(2);hero.rotation.y=0;cue(hero,'item_get_st','item_get_lp');
  const icon=sprite(n,'gift',hero,1.66,true);icon.visible=false;
  yield {duration:hero.animation.clip.frames/60,step(t){
   const u=Math.max(0,(t-.48)/.52);
   icon.visible=u>0;icon.scale.setScalar(u*1.66);
   icon.position.set(0,1.55+u*.88+.21*sin(pi*u),.24)
  }};
  yield* textPages('Link',5,92);
  icon.removeFromParent();cue(hero,'item_get_ed',null,.32);yield {duration:.32}
 }
 function spawnChest(e){
  const {obj,open}=bombCaves.spawnChest(e);
  obj.userData.box=true;
  if(open)return obj;
  const piece=e.paramB>>8,n=piece-100,original=obj.userData.talk;
  function* take(){
   obj.rotation.y=0;
   if(!gold.has(room))return yield* original();
   if(dungeon.road.caveChests?.[e.addr]||room==='darknut'&&state().darknut!=='done')return;
   const w=state();
   face(hero,obj);sound(3);
   yield {duration:.42,step(t){obj.setOpen(t)}};
   delete obj.userData.talk;landTypes[index(e)]=116;
   yield* award(n);
   (dungeon.road.caveChests??={})[e.addr]=true;
   (w.pieces??={})[piece]=true;journeyGoal()
  }
  Object.defineProperty(obj.userData,'talk',{configurable:true,get:()=>tiny?undefined:take});
  return obj
 }
 function fakeChest(){
  const e=windROM.entities.darknut.find(e=>e.kind==='object'&&e.subtype===12&&e.list===0xda230);
  treasure=shrineProp('chest',e.x/16,e.y/16);treasure.userData.rom=e.addr
 }
 function* ambush(){
  // The cutscene briefly sets local flag 0x39, exposing the same chest
  // that will later reappear when the room enemy manager clears the fight.
  const a=delays(intro),b=delays(approach);
  yield wait(a[0]);yield motion(hero,moves(approach)[0],speed(approach));
  const p=treasure.position;
  burst('chip',p.x,p.y+.28,p.z,1.3);treasure.removeFromParent();treasure=null;
  const i=index(chestRecords('darknut')[0]);
  groundCodes[i]=atob(terrain.bottom.collision).charCodeAt(i);
  landTypes[i]=new Uint16Array(raw64(terrain.bottom.types))[i];
  hero.rotation.y=pi;yield wait(b[0]);yield wait(b[1]);
  windCombat.startDarknut();yield wait(a[1]);
  yield* textPages(E,39,lines(intro)[0]);journeyGoal()
 }
 function reveal(entered=false){
  // Never create a blocking chest around the player if the finishing blow
  // landed on its exact tile. Let Link step off before the lid appears.
  const e=chestRecords(room)[0],i=index(e),x=i%W+.5,z=(i/W|0)+.5;
  if(abs(hero.position.x-x)<.51&&abs(hero.position.z-z)<.51)return;
  landTypes[i]=dungeon.road.caveChests?.[e.addr]?116:115;
  groundCodes[i]=15;treasure=spawnChest(e);
  if(!entered){burst('chip',x,treasure.position.y+.26,z,1.25);sound(3)}
 }
 function drawBarrier(e,hits){
  const x=e.x/16,z=e.y/16,root=group(active,x,groundHeight(x,z),z);
  root.userData.rom=e.addr;root.name='Castor Wilds barrier';
  // The rock occupies three cells across the north edge of the exit and
  // a fourth cell to the southeast. Keep its silhouette inside that L.
  const peak=asset(hits?'ObjSplitCaveRock':'ObjCaveRock',root,0,0,-1.85+hits*.23,-.02);
  peak.rotation.y=.31+hits*.44;
  for(const [u,v,a] of [[-1.09,0,1.07],[1.04,0,1.07],[1.01,.92,.97]]){
   const rock=asset('ObjSplitCaveRock',root,u,v,-a,-.06-hits*.075);
   rock.rotation.y=u+v
  }
  return root
 }
 function stamp(o,fused){
  for(const part of o.children)if(part.name.startsWith('lock_'))part.visible=part.name.startsWith(fused?'lock_on':'lock_off')
 }
 function statue(e){
  const n=6+statues.indexOf(e.script),x=e.x/16,z=e.y/16;
  const o=asset('WindLock',active,x,z,-1.92,groundHeight(x,z));
  o.userData.rom=e.addr;stamp(o,done(n));shadow(o,0,0,.82);
  if(done(n))return;
  const marker=sprite(n,'offer',active,1.55);
  marker.position.set(x,o.position.y+2.64,z);markers.push({marker,n});
  const ready=!!state().pieces?.[windFusionData[n].piece];
  const point=roadPoint(ready?'Fuse Kinstones':'Missing Kinstone piece',e.x,e.y+24);
  const talk=()=>fuse(o,marker,n,point);
  Object.defineProperty(point.userData,'talk',{configurable:true,get:()=>tiny?undefined:talk})
 }
 function* fuse(o,marker,n,point){
  const w=state(),piece=windFusionData[n].piece;
  if(done(n)||tiny)return;
  face(hero,o);
  if(!w.pieces?.[piece]){
   sound('block');
   yield {duration:.54,step(t){marker.scale.setScalar(1.55+.45*sin(pi*t))}};
   return
  }
  // ScriptCommand_WaitForFusion supplies (0,0,0) for dialogue. The statue
  // goes directly to the fusion menu, unlike the Hurdy-Gurdy Man.
  marker.visible=false;
  const pair=group(active,o.position.x,o.position.y+2.65,o.position.z);
  const a=sprite(n,'gift',pair,2.52,true),b=sprite(n,'offer',pair,2.52,true);
  a.position.x=-1.24;b.position.x=1.24;
  $('speaker').textContent='Kinstone Fusion';
  if(!(yield* roadChoice('Fuse','Cancel'))){
   pair.removeFromParent();marker.visible=true;return
  }
  yield {duration:.52,step(t){a.position.x=-1.24*(1-t*t);b.position.x=-a.position.x}};
  a.visible=b.visible=false;
  const filled=sprite(n,'filled',pair,2.52,true);sound(7);
  yield {duration:.8,step(t){filled.scale.setScalar(2.52+.58*sin(pi*t));filled.position.y=.38*sin(pi*t)}};
  pair.removeFromParent();point.visible=false;stamp(o,true);
  // sub_080676E0 lifts the statue over 32 frames, holds for 36 and then
  // drops it with GravityUpdate(Q_8_8(24)). Keep collision at its base.
  const h=o.position.y;
  yield {...wait(32),step(t){o.position.y=h+Math.floor(16*t)/16}};
  yield wait(36);
  // GravityUpdate subtracts the old 16.16 velocity before adding 24/256
  // pixels per frame. A 16-pixel fall reaches the ground on tick 19.
  yield {...wait(19),step(t){
   const f=Math.floor(t*19);
   o.position.y=h+Math.max(0,16-f*(f-1)*12/256)/16
  }};
  for(const dx of [-.5,.5])burst('chip',o.position.x+dx,h,o.position.z+1.75,1.14);
  sound('crack');
  const script='CutsceneOrchestrator',target=moves(script)[0],delay=delays(script);
  const pointCam=aim={position:hero.position.clone(),offsetZ:0};
  const cameraMove=motion(pointCam,target,speed(script));
  yield {...cameraMove,step(t){
   cameraMove.step(t);
   const frame=t*cameraMove.duration*60;
   if(frame<40)pointCam.position.x+=.25*(1-frame/40)*sin(frame*2)
  }};
  const hits=count()+1,p=barrier.position;
  effects.bombBoom='SE_MAPOBJ/008_0037_SE_MAP_BOMB_EXPLO';sound('bombBoom');
  // sub_080675D4 puts smoke at all nine one-tile offsets and launches
  // four bursts of rock from the corners, lower after each impact.
  const y=p.y+(3-hits)*.25;
  for(const dx of [-.75,.75])for(const dz of [-.75,.75])burst('chip',p.x+dx,y,p.z+dz,.75);
  const root=group(active,p.x,y,p.z),parts=[];
  for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
   const puff=new T.Sprite(impactModels.puffs[0]);root.add(puff);
   puff.position.set(dx,0,dz);puff.scale.setScalar(0);
   parts.push({step:t=>{puff.position.y=t*.66;puff.scale.setScalar(1.22*sin(pi*Math.sqrt(t/.61)))}})
  }
  effectBursts.push({kind:'rock dust',root,parts,duration:.61,age:0});
  barrier.removeFromParent();
  if(hits===3){
   for(const [i,t,c] of seal){landTypes[i]=t;groundCodes[i]=c}
   barrier=null
  }else barrier=drawBarrier(statuesById().find(e=>e.type===1),hits);
  yield wait(delays('CastorWildsStatueRock')[0]);
  (w.fused??={})[n]=true;
  if(hits===3){w.opened=true;sound(3)}
  yield wait(delay[0]);aim=null;yield wait(delay[1]);journeyGoal()
 }
 function groundHeart(){
  if(state().heartPieces?.[room])return;
  const e=windROM.entities[room].find(e=>e.kind==='object'&&e.subtype===0&&e.type===99);
  const x=e.x/16,z=e.y/16,h=groundHeight(x,z);
  const obj=asset('ItemHeartPiece',active,x,z,.83,h+.24),shade=shadow(active,x,z,.55);
  shade.position.y=h+.025;obj.userData.rom=e.addr;obj.userData.name='Piece of Heart';
  heart={obj,shade,h,t:0}
 }
 function* takeHeart(){
  heart.obj.removeFromParent();heart.shade.removeFromParent();heart=null;
  yield* reward(99);
  (state().heartPieces??={})[room]=true;journeyGoal()
 }
 function populate(){
  if(room==='wilds'){
   for(const e of statuesById()){
    if(!e.type)statue(e);
    else if(!isOpen())barrier=drawBarrier(e,count())
   }
  }else if(room==='darknut'){
   if(state().darknut==='done')reveal(true);
   else if(!state().darknut)fakeChest()
  }else if(gold.has(room)||ordinary.has(room)){
   for(const e of chestRecords(room))spawnChest(e)
  }else if(room==='castorHeart'||room==='castorMinish2'||room==='ruinsMinish')groundHeart();
  else if(room==='ruinsCrack'){
   // ForestMinish type2 0x15, sub_080601D4 before LV3_CLEAR.
   const e=windROM.entities[room].find(e=>e.kind==='npc'&&e.subtype===3);
   roadActor('Forest Minish','ForestMinish',e,1.28,()=>textPages('Forest Minish',...e.dialog))
  }
 }
 function update(dt){
  if(sequence)return;
  if(heart){
   const {obj,h}=heart;heart.t+=dt;
   obj.rotation.y=1.6*heart.t;obj.position.y=h+.24+.08*sin(4*heart.t);
   if(distance(obj.position)<.71&&abs(hero.position.y-h)<.59)return begin(takeHeart())
  }
  if(room==='darknut'){
   if(!state().darknut&&treasure)return begin(ambush());
   if(state().darknut==='done'&&!treasure)reveal()
  }
  if(room==='wilds')for(const {marker,n} of markers)if(marker.visible){
   marker.position.y=groundHeight(marker.position.x,marker.position.z)+2.64+.09*sin(time*3+n)
  }
 }
 return {reset,tiles,populate,update}
})();
