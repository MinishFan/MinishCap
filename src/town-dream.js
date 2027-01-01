'use strict';
// Simon's Simulation is a closed town room. It shares terrain, attacks and
// pickups with the road, but never shares enemy deaths with an outdoor room.
const townDream=(()=>{
 const R=townDreamData,id=R.enter.room,m=R.room;
 townRoomsData.rooms[id]=cartridge.rooms[id]=m;
 townRoomsData.entities[id]=[R.conductor];
 for(const key of ['seams','exits','tileEntities'])townRoomsData[key][id]=[];
 source.bounds.SimonsSimulation=[[...m.origin,m.w,m.h]];
 rooms[id]=['SimonsSimulation',m.no,m.title,'HYRULE TOWN',4];

 function build({top,put}){
  const tiles=new Uint16Array(raw64(m.bottom.tiles));
  // The GBA floor has two contrasting paving patterns and worn cobbles.
  // Read their locations directly from the room, using the LA stone atlas.
  const relief=new T.Color(.53,1.16,3.8),plain=new T.Color(.45,.69,2.7),worn=new T.Color(.31,.52,1.94);
  const sample=(pattern,s)=>{
   const [u,v]=shrinePatterns[pattern];
   return [u-s,v-s,u+s,v+s].map(q=>q/768)
  };
  const inset=sample(4,61),slab=sample(0,39),cracks=sample(2,54);
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
   const tile=tiles[x+z*W];
   const carved=tile===1901,split=tile>=1837&&tile<=1871&&tile%16>=13;
   top('shrinePaving',x,z,x+1,z+1,0,carved?relief:split?worn:plain,1,carved?inset:split?cracks:slab)
  }
  const masonry=shrineMasonry(true);
  for(const z of [1,14]){
   const h=z===1?1.86:.76;
   masonry.wall(9.5,z,15,2,0,h,0,z===1?1:-1,false,3);
   for(const x of [1,18])masonry.pillar(x,z,2,2,0,h+.25)
  }
  for(const x of [1,18])masonry.wall(x,7.5,11,2,0,1.24,pi/2,x===1?1:-1,false,7);
  for(let i=0;i<tiles.length;i++){
   if(![1957,1973,1975,1976].includes(tiles[i]))continue;
   const x=i%W+.5,z=Math.floor(i/W)+.5,y=z===1.5?1.86:z===13.5?.76:1.24;
   put('FlameLantern',x,z,.72,1.12,.62,y);
   shrineFire(active,x,y+.77,z,.65)
  }
 }

 function roll(r){
  // sub_StateChange_SimonsSimulation_Main uses the same word for both rolls.
  const level=townRoute.progress();
  const pool=dungeon.dark?.gameClear?3:level>=8?2:level>=6?1:0;
  const index=R.pools[pool][r&31],round=index&15;
  const prize=dungeon.town.dreamHeart?R.prizes[index>>4][(r>>8)&31]:14;
  return {round,wave:0,prize,defeated:[],chest:false}
 }
 function* offer(p,speak){
  face(p,hero);
  yield* speak(p,61,1);
  yield* speak(p,61,(yield* roadChoice('No, thanks','Yes, please'))?3:2);
  if(!(yield* roadChoice("I'll do it!",'No, thanks!')))return yield* speak(p,61,4);
  if(dungeon.rupees<10){yield wait(60);return yield* speak(p,61,5)}
  dungeon.rupees-=10;hud();yield wait(30);
  yield* speak(p,61,6);
  dungeon.town.dream=roll(Math.floor(gameRandom()*65536));
  yield wait(60);
  const {x,y,direction}=R.enter;
  yield* fadeTo(id,x,y,()=>{
   hero.rotation.y=pi-direction*pi/4;
   populateJourney()
  });
  yield wait(60);journeyGoal()
 }
 // Use the ordinary road and dungeon combat engines, with the arena's own
 // masks and death handler. Defeats belong to this particular dream only.
 let combat;
 const extra={
  13:['Moldorm','EnemyTail',.83,'wait','damage01'],
  16:['Sluggula','ShrineSlug',.65,'wait','jump'],
  20:['Like Like','EnemyLikeLike',1.38,'wait_move','junp'],
  64:['Scissors Beetle','ShrineBeetle',.83,'walk','walk'],
  78:['Ghini','EnemyGhini',1.19,'wait_move','pop']
 };
 function arena(){
  const host={ground:groundHeight,hurt:damage,open:townRoute.open,pit:()=>false,crosses:()=>false,
   code:(x,z)=>groundCodes[(x|0)+W*(z|0)]};
  return createDungeonCombat(R,()=>host,{defs:R.definitions,temporary:true,roster:extra})
 }
 function spawnWave(run){
  combat??=arena();
  combat.reset();
  const wave=R.schedules[run.round][run.wave??=0].wave;
  const rows=R.waves[wave].filter(o=>o.kind==='enemy'&&!run.defeated.includes(o.addr));
  roadEnemies.spawn(rows);
  const spawned=new Set(roadEnemies.enemies.map(e=>e.record.addr));
  for(const row of rows)if(!spawned.has(row.addr))combat.spawn(row);
 }
 function populate(){
  combat?.reset();
  const {x,y}=R.enter;
  roadStart=[x,y];
  if(!townRoute.open(hero.position.x,hero.position.z))placeAt(hero,x,y);
  const run=dungeon.town.dream??=roll(Math.floor(gameRandom()*65536));
  if(run.chest){soundtrack.cue(null);placeChest(run);return}
  spawnWave(run)
 }
 function objective(save){
  const x=R.conductor.x/16,z=R.conductor.y/16;
  goal={label:dungeon.town.dream.chest?'Open the treasure chest':'Defeat the monsters',x,z,r:0,auto:false};
  hud();if(save)saveGame()
 }
 function syncDefeats(){
  const run=dungeon.town.dream;
  let changed=false;
  for(const e of roadEnemies.enemies)if(!e.hp&&!run.defeated.includes(e.record.addr)){
   run.defeated.push(e.record.addr);changed=true
  }
  for(const a of combat.actors)if(!a.hp&&!run.defeated.includes(a.e.addr)){
   run.defeated.push(a.e.addr);changed=true
  }
  if(changed)saveGame()
 }
 function strike(x,z,radius,kind){
  roadEnemies.strike(x,z,radius,kind!=='sword');
  combat?.strike(x,z,radius,kind);
  if(!sequence&&combat)syncDefeats()
 }
 function update(dt){
  const run=dungeon.town.dream;
  if(sequence||run.chest||combat.update(dt))return true;
  syncDefeats();
  if(roadEnemies.enemies.some(e=>e.hp)||combat.actors.some(a=>a.hp))return true;
  // Following the schedule's 0x8000, 0x8001, ... flags, only 0x8064
  // unlocks the chest. Never restore dead actors on a mid-wave reload.
  if(R.schedules[run.round][run.wave].end===0x8064)begin(victory());
  else{
   for(const s of combat.shots)s.o.removeFromParent();
   run.wave++;spawnWave(run);journeyGoal()
  }
  return true
 }
 function damage(){
  if(sequence||hurt>0||rolling)return;
  roadItems.cancel();hurt=1.5;takeHeartDamage(townRent.guard(1));sound('linkHurt');cue(hero,'dmg_b');
  if(hp<=0){
   enemyLife.revive();
   begin((function*(){
    yield wait(35);hp=maxHearts();hurt=1;
    dungeon.town.dream.defeated=[];dungeon.town.dream.wave=0;
    yield* fadeTo(id,R.enter.x,R.enter.y,populateJourney);
    journeyGoal()
   })())
  }
  hud()
 }

 // beetle.c — a Beetle clings to Link instead of taking away a heart.
 // Additional button presses shorten its 180-frame hold.
 function mobility(){
  let n=0;
  for(const e of roadEnemies.enemies)if(e.state==='latched')n++;
  return Math.max(.22,1-80/352*n)
 }
 function beetle(e,dt,canMove=townRoute.open){
  const a=e.actor,p=e.position,h=hero.position;
  e.timer-=dt;e.age+=dt;
  if(e.state==='latched'){
   // Beetle action 5 checks newly pressed controls. Releasing a key or
   // holding the same direction cannot generate more escape attempts.
   if(palaceMotion.airborne())e.timer+=dt;
   else if(e.press!==inputSerial)e.timer-=(7+3*(e.record.type||0))/60;
   e.press=inputSerial;
   const wiggle=[-1,-2,-1,0,1,2,1,0];
   p.copy(h);p.y+=1/16;p.x+=wiggle[(Math.floor(e.age*60)>>1)&7]/16;
   // Keep the jaws toward Link and the legs struggling while attached.
   a.rotation.y=hero.rotation.y+pi;a.rotation.z=.23*sin(e.age*24);
   if(e.timer>0)return;
   e.state='jump';e.timer=.43;e.shade.visible=true;
   a.rotation.z=0;a.rotation.y=hero.rotation.y+pi
  }
  if(e.state==='idle'&&e.timer<=0){
   e.state='chase';e.age=0;e.timer=(30+Math.floor(gameRandom()*64))/60;cue(a,'walk')
  }
  if(e.state==='chase'||e.state==='jump'){
   const jump=e.state==='jump';
   if(!jump&&(e.age<=dt||Math.floor(e.age*60/8)!==Math.floor((e.age-dt)*60/8)))face(a,hero);
   const step=dt*(jump?4.7:5.625),dx=step*sin(a.rotation.y),dz=step*cos(a.rotation.y);
   if(canMove(p.x+dx,p.z))p.x+=dx;
   if(canMove(p.x,p.z+dz))p.z+=dz;
   e.air=jump?Math.max(0,.64*sin(pi*e.timer/.43)):0;
   if(e.timer<=0){
    e.state='idle';e.timer=jump?1:(30+Math.floor(gameRandom()*32))/60;e.air=0;release(a)
   }else if(!jump&&hypot(h.x-p.x,h.z-p.z)<.56&&!rolling&&!roadItems.spinning&&!hurt&&!guardIncoming(-dx,-dz)){
    e.state='latched';e.timer=3;e.age=0;e.press=inputSerial;e.shade.visible=false;return
   }
  }
  p.y=groundHeight(p.x,p.z)+.04+e.air;rockShadow(e.shade,p,p.y-e.air)
 }

 function* victory(){
  soundtrack.cue(null);roadItems.cancel();
  yield wait(60);yield* pan(R.conductor.x,R.conductor.y,1);
  const run=dungeon.town.dream;
  run.chest=true;
  const chest=placeChest(run);
  sound(3);burst('enemy',chest.position.x,.04,chest.position.z);
  yield wait(60);aim=null;journeyGoal()
 }
 function placeChest(run){
  const prize=R.chests[run.prize],{x,y}=prize;
  const o=shrineProp('chest',x/16,y/16);
  // The chest occupies Link's entry point. Leave room to open it if he
  // finished the fight there, or if an earlier save landed on its lid.
  if(abs(hero.position.x-x/16)<.6&&abs(hero.position.z-y/16)<.6)placeAt(hero,x,y+16);
  journeyLocks.push(o);o.userData.name='Open chest';
  people.push(npc(o,function*(){
   if(!o.userData.talk)return;
   delete o.userData.talk;face(hero,o);sound(3);
   yield {duration:.42,step(t){o.setOpen(t)}};
   if(prize.item===92){
    yield* townFusion.chestPiece(prize.amount)
   }else if(prize.item>=87&&prize.item<=89){
    creditRupees([50,100,200][prize.item-87]);
    yield* item(prize.item,['ItemRupeePurple','ItemRupeeSilver','ItemRupeeGold'][prize.item-87])
   }else{
    if(prize.item===99)dungeon.town.dreamHeart=true;
    yield* reward(prize.item,prize.amount)
   }
   yield wait(30);yield wait(60);
   yield* wake()
  }));
  return o
 }
 function* wake(){
  const {room:house,x,y}=R.leave;
  delete dungeon.town.dream;
  yield* fadeTo(house,x,y,()=>{
   populateJourney();
   // The native sleeping spawn is on the bed, inside the upper mask.
   // Keep its overlap until the scripted hop east onto the walkable rug.
   placeAt(hero,x,y,.28);hero.rotation.y=pi/2;cue(hero,'ev_sleep_lp')
  });
  yield wait(60);cue(hero,'ev_wakeup_st','ev_wakeup_lp');
  yield wait(30);
  const simon=townVisit.actors.get('Simon');
  simon.rotation.y=-pi/2;yield wait(12);
  // player.c sub_0807501C: vZ=2, gravity=1/8, speed=200/256 px.
  // GravityUpdate returns true for 32 horizontal steps, then lands.
  hero.rotation.y=pi/2;cue(hero,'h_jump','land',33/60);sound(6);
  yield {duration:33/60,step(t){
   const n=t*33;
   placeAt(hero,x+Math.min(n,32)*200/256,y,.04+.24*(1-t)+n*(33-n)/256)
  }};
  hero.rotation.y=0;roadStart=[x+25,y];yield wait(15);
  release(hero);face(simon,hero);simon.rotation.y+=pi;
  yield* townSpeech(simon,61,7);
  simon.rotation.y=0;journeyGoal()
 }
 return {offer,populate,objective,update,strike,hurt:damage,beetle,mobility,build,get fighters(){return combat?.actors||[]}}
})();
