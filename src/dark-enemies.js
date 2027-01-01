'use strict';
// EnemyDefinition records, fight lists and auxiliary scenes belong to the
// USA rooms. Bone animation and the sword's attack arc use the shared rig.
const darkEnemies=(()=>{
 const R=darkROM,D=darkEnemyData;
 const C=()=>darkCastle,S=()=>C().state(),state=()=>S().enemies??={};
 const flag=k=>!!k&&C().flag(k),set=(k,on=true)=>C().set(k,on);
 const X=()=>sky.X(),Y=()=>sky.Y(),ground=(x,z)=>C().ground(x,z);
 const B=createDungeonCombat(R,C,{defs:D.defs,onSpawn,hit,onDeath,roster:{
  9:['Door Mimic','DarkDoorMimic',1.45,'wait','close'],
  13:['Moldorm','EnemyTail',.83,'wait','damage01'],
  26:['Wallmaster','PanelPanelFallMaster',1.25,'fly_wait','fly_attack_sign'],
  31:['Sensor Blade Trap','ObjBladeTrap',.64,'wait','attack_st'],
  47:['Blade Trap','ObjBladeTrap',.64,'wait','attack'],
  48:['Keaton','NpcFox',.99,'walk','attack'],
  52:['Wisp','EnemySpark',.66,'wait','wait'],
  58:['Flying Pot','ObjDungeonPot',.68],
  77:['Ball and Chain Soldier','EnemySoldierIronBall',1.87,'wait','throw_sign'],
  80:['Ghini','EnemyDeguGhini',1.32,'wait','pop']
 }});
 const {actors,traps,shots,turn,move,enemyContact:contact,touches,overlaps,clear,change}=B;
 const towers={14:0x4c,16:0x4d,19:0x53,21:0x56};
 // Safe points inside the sealed faces of the shutters, in room pixels.
 const anchors={6:[168,176],10:[136,104],11:[136,136],14:[136,136],
  16:[136,136],19:[136,72],20:[136,136],21:[136,72],26:[136,104],31:[136,136]};
 let n,list,manager,trigger,wave,secret,arrival,timerTick,drawn,previewing=false;
 const firebars=[];
 const fighting=()=>!!wave;
 const battleTrack=()=>!!dungeon.dark?.enemies?.timeout||!!dungeon.dark?.flags?.[0x7c]||
  !!wave&&(n===10||n===31||!!towers[n]&&flag(0x8000));
 function reset(){
  n=-1;list=[];manager=trigger=wave=secret=arrival=timerTick=drawn=null;
  B.reset();firebars.length=0
 }
 function prepare(id){
  reset();
  if(!sequence)previewing=false;
  if(S().escape||previewing||![136,137,141].includes(R.rooms[id].area)||id==='h137_0')return;
  n=R.rooms[id].area===136?R.rooms[id].no:-1;
  if(n===6&&flag(0x77))return;
  list=R.entities[id]||[];
  if(towers[n]&&!flag(0x86))return;
  manager=list.find(e=>e.kind==='manager'&&e.subtype===11);
  trigger=list.find(e=>e.kind==='manager'&&e.subtype===30);
  if(!manager)return;
  const end=manager.pointer>>>16;
  secret=list.find(e=>e.kind==='manager'&&e.subtype===46&&e.pointer>>>16===end&&(e.pointer&65535));
  // Restore an interrupted secret delay without replaying the encounter.
  if(flag(end)&&secret)set(secret.pointer&65535);
  if(towers[n]&&flag(towers[n]))set(end);
  if(n===6&&flag(0x7e)&&state().timer===undefined)state().timer=D.frames
 }
 const startFlag=()=>manager?.pointer&65535;
 const endFlag=()=>manager?.pointer>>>16;
 const activeFight=()=>manager&&!flag(endFlag())&&(!startFlag()||flag(startFlag()));
 function recover(x,y){
  if(n===5&&abs(x-168)<8&&y>=384)return [168,376];
  if(!activeFight())return;
  const gate=n===6?flag(0x8001):!trigger||flag(trigger.pointer>>>16);
  const safe=(i,j)=>clear(i/16,j/16)&&C().type(i/16,j/16)!==788;
  const within=n===6?x>=48&&x<288&&y>=48&&y<208:x>=48&&x<224&&y>=48&&y<160;
  // The automatic encounters also have open approaches. A clear tile
  // beyond a closed side door is not a valid recovery position.
  const approach=n===11&&y>=160&&abs(x-136)<=8||
   n===20&&(y>=160||y<48&&flag(0x55))&&abs(x-136)<=24||
   n===26&&y<48&&abs(x-200)<=8;
  if((!gate||within||approach)&&safe(x,y))return;
  const p=anchors[n];
  if(p&&safe(...p))return [...p];
  for(let j=56;j<=152;j+=16)for(let i=56;i<=216;i+=16)if(safe(i,j))return [i,j]
 }
 function armGate(){
  if(!manager||flag(endFlag())||!trigger||flag(trigger.pointer>>>16))return;
  const dx=X()-trigger.x,dy=Y()-trigger.y;
  if(dx>=0&&dy>=0&&dx<(trigger.type2&65535)&&dy<trigger.type2>>>16){
   set(trigger.pointer>>>16);
   if(wave)roadStart=recover(X(),Y())||[X(),Y()]
  }
 }
 function start(){
  if(wave||!activeFight())return;
  const rows=list.filter(e=>e.kind==='enemy'&&e.prop===(manager.type2&255));
  const hp=state().health??={};
  wave={rows,end:endFlag()};
  for(const e of rows)if(hp[e.addr]!==0)B.spawn(e,wave,hp[e.addr]);
  const safe=recover(X(),Y());
  if(safe)placeAt(hero,...safe);
  roadStart=safe||[X(),Y()]
 }
 function populate(){
  if(previewing||S().escape)return;
  for(const e of list){
   if(e.kind==='enemy'&&!e.conditional&&e.subtype!==74&&!enemyLife.defeated(e))B.spawn(e);
   if(e.kind==='object'&&e.subtype===152)firebar(e);
   if(e.kind==='projectile')B.trap(e)
  }
  if(towers[n]&&manager&&!flag(endFlag())&&!flag(0x8000)){
   const x=X(),y=Y();
   if(y<48&&abs(x-136)<10)arrival=[0,1];
   if(y>=160&&abs(x-136)<10)arrival=[0,-1];
   if(x<48&&abs(y-104)<10)arrival=[1,0];
   if(x>=224&&abs(y-104)<10)arrival=[-1,0]
  }
  armGate();start()
 }
 function* walkIn([dx,dy]){
  // script_PlayerAtDarkNut1..3 and sub_080752AC advance at 0x140
  // until leaving the doorway, then take six more steps. Fractions
  // matter on the east approach to the northwest room (215.75 < 216).
  stopRoll();
  const speed=0x140/256;
  let x=X(),y=Y();
  do{x+=dx*speed;y+=dy*speed}while([35,39].includes(C().code(x/16,y/16)));
  yield motion(hero,[x+dx*speed*6,y+dy*speed*6],speed);
  armGate();C().save()
 }
 function* reveal(pan){
  aim={position:new V(pan.x/16,ground(pan.x/16,pan.y/16),pan.y/16)};
  yield wait(pan.wait);set(pan.flag);sound(3);
  if(n===6&&pan.flag===0x8001)start();
  yield wait(pan.hold);aim=null;C().save()
 }
 function* victory(){
  hero.visible=feet.visible=true;
  const end=wave.end;
  for(const e of wave.rows)delete state().health[e.addr];
  wave=null;set(end);
  if(secret){
   yield wait(secret.type2>>>8&255);set(secret.pointer&65535);sound(3)
  }
  if(n===10)yield* preview();
  C().save()
 }
 // CutsceneMain_Exit, gUnk_080FCFB8. Auxiliary room visits never mark
 // the rooms as explored and the first Darknut's flags survive the tour.
 function* preview(){
  yield wait(60);
  const saved=structuredClone(S()),pos=[X(),Y()],facing=hero.rotation.y;
  const oldLayer=sky.state().layer;
  previewing=true;
  for(const shot of D.preview){
   const cx=shot.x+120,cy=shot.y+80;
   yield* fadeTo(shot.room,cx,cy,()=>{
    hero.visible=feet.visible=false;
    darkArt.populate?.();
    aim={position:new V(cx/16,0,cy/16)};
    const door=shot.door;
    const o=asset('ObjBossDoor',active,door.x/16,door.y/16,-2.98,ground(door.x/16,door.y/16));
    o.rotation.y=door.type===10?pi:0;o.userData.rom=door.addr
   });
   yield wait(60);
   for(const e of shot.guards){const a=B.spawn(e);a.o.rotation.y=shot.door.type===10?pi:0}
   yield wait(120)
  }
  previewing=false;
  dungeon.dark=saved;set(0x8001);
  sky.state().arriving=oldLayer;
  yield* fadeTo('h136_10',...pos,()=>{
   hero.rotation.y=facing;feet.visible=true;populateJourney()
  });
  yield wait(30)
 }
 // CheckPlayerInRegion at 0x293e uses whole pixels with an exclusive
 // west/north edge. The script starts the clock only after bell two.
 function inRegion(e,x,y){
  const dx=e.x-Math.floor(x)+e.rx,dy=e.y-Math.floor(y)+e.ry;
  return dx>=0&&dx<2*e.rx&&dy>=0&&dy<2*e.ry
 }
 function* announce(e){
  stopRoll();
  const {waits:w,messages:m}=e;
  if(e.flag===0x7c){
   yield {...wait(w[0]),exclamation:true};
   yield* sky.say(Vt,m[0]);yield wait(w[1]);
   yield* sky.say(Vt,m[1]);yield wait(w[2]);
   yield* sky.say(E,m[2]);yield wait(w[3]);
   C().milestone(179)
  }else{
   yield wait(w[0]);yield {...wait(w[1]),exclamation:true};
   sound('bell');yield wait(w[2]);yield* sky.say(E,m[0]);
   if(e.flag===0x7e){state().timer=D.frames;C().milestone(180)}
  }
  set(e.flag);
  soundtrack.cue(soundtrack.track(room));C().save()
 }
 function stopTimer(){
  state().timer=0;set(0x7c,false)
 }
 function resetRitual(){
  const s=state();
  s.timer=0;
  // ResetTimerFlags clears the ritual, escape and bell flags. Retain
  // earlier keys, opened doors, items and completed tower encounters.
  for(let k=0x77;k<=0x7f;k++)set(k,false);
  S().escape=false;
  const roster=R.entities.h136_6.filter(e=>e.kind==='enemy'&&e.prop===8);
  for(const e of roster)if(s.health)delete s.health[e.addr];
 }
 function prepareRematch(id){
  const d=S();
  // Backing out before the one-way hall returns to normal exploration.
  if(id==='h136_20'&&d.rematch&&stage<=179){
   stopTimer();delete d.rematch;
   d.ended=d.boss=true;stage=dungeon.road.progress=187;
   return
  }
  if(!d.ended||stage!==187||!['h141_0','h136_5','h136_6'].includes(id))return;
  resetRitual();
  set(0x75,false);set(0x76,false);
  delete state().timeout;
  d.rematch=true;d.ended=d.boss=false;
  // Milestones advance from the higher of these two counters. Keep the
  // cleared archive intact while the bridge and roof advance normally.
  stage=dungeon.road.progress=id==='h141_0'?178:179
 }
 function* timeout(){
  const s=state(),f=D.final;
  resetRitual();s.timeout=true;
  stopRoll();sanctuary.dispel();cancelGust();tiny=false;
  yield* fadeTo('h137_0',120,120,()=>{
   hero.visible=feet.visible=false;aim={position:new V(7.5,0,7.5)};
   darkArt.populate?.();
   const cast=vaatiBoss.failScene();
   cast.zelda.userData.rom=D.failure[0].addr;cast.vaati.userData.rom=D.failure[1].addr;
   aim={position:new V(7.5,0,7.5)}
  });
  const w=f.waits;
  yield wait(w[0]);sound('bell');yield wait(w[1]);sound('linkHurt');
  yield wait(w[2]);yield* sky.say(E,f.messages[0]);yield wait(w[3]);
  sound('portalSpell');soundtrack.cue(null);
  yield {duration:.54,step(t){$('curtain').style.opacity=t}};
  // Keep the normal acknowledgment path for Enter, gamepad A and touch.
  yield {speaker:'Dark Hyrule Castle',html:'<strong style="display:block;text-align:center;letter-spacing:.2em;color:#ffe3a2;font-size:1.55em">GAME OVER</strong>',id:'dark:retry'};
  s.timeout=false;feet.visible=true;
  enemyLife.revive();hp=maxHearts();hurt=0;
  const to=R.exits.h136_20.find(e=>e.to==='h141_0');
  yield* sky.go(to.to,to.tx,to.ty,to.layer,to.direction)
 }
 function objective(){
  if(state().timer)return flag(0x8003)?'Reach the roof before the third bell':'Defeat the three Darknuts before the third bell';
  if(wave)return ({11:'Defeat the Ghini',26:'Defeat the Ghini',20:'Defeat the two Ball and Chain Soldiers'})[n]||
   (wave.rows.length>1?'Defeat both Darknuts':'Evade the swing and strike the Darknut from behind');
  if(room==='h141_0'&&flag(0x7c))return 'Cross the bridge and hurry to the roof';
  if(room==='h136_5'&&flag(0x7d))return 'Evade the Keatons and press all four switches'
 }
 function advanceTimer(dt){
  timerTick=time;
  const s=state();
  if(s.timer>0)s.timer=Math.max(0,s.timer-dt*60)
 }
 function animate(dt){
  // UpdateTimerCallbacks also runs while a live camera manager or text
  // window has priority. The inventory, like all gameplay, pauses ticks.
  if(n===6&&sequence&&timerTick!==time&&state().timer>0)advanceTimer(dt)
 }
 function update(dt){
  if(S().escape||sequence||previewing)return;
  const s=state(),bell=D.bells[room];
  if(s.timer>0)advanceTimer(dt);
  if(n===6&&flag(0x7e)&&s.timer===0){begin(timeout());return true}
  if(arrival){const pt=arrival;arrival=null;begin(walkIn(pt));return true}
  if(bell&&!flag(bell.flag)&&inRegion(bell,X(),Y())){begin(announce(bell));return true}
  if(s.curse>0)s.curse=Math.max(0,s.curse-dt*60);
  armGate();
  if(manager){
   const pan=R.pans[room].find(e=>flag(e.trigger)&&!flag(e.flag));
   if(pan){begin(reveal(pan));return true}
   start()
  }
  if(n===17)vacuumBomb(dt);
  if(B.update(dt)||sequence)return true;
  for(const a of actors)if(a.stars){
   if(a.mode!=='recover')a.blast=false;
   a.stars.visible=!!a.hp&&a.mode==='recover'&&a.timer>0&&a.blast;
   if(a.stars.visible)a.stars.rotation.y+=dt*6
  }
  for(const a of firebars)fireStep(a,dt);
  if(!sequence&&wave&&!actors.some(a=>a.owner===wave&&a.hp))begin(victory());
  return !!sequence
 }
 function onSpawn(a){
  const {id,o,e}=a;
  if(id===5){
   // The shared Darknut rig applies the four USA ranks at spawn.
   a.timer=.31+.12*e.type
  }
  if(id===9){
   o.rotation.y=-(e.type&3)*pi/2;
   closeDoor(o);
   a.timer=0;a.behavior=mimic
  }
  if(id===13){
   a.trail=Array.from({length:18},()=>a.p.clone());a.trailFrame=0;
   a.tail=[.66,.53,.42].map(h=>asset('EnemyTail',active,a.x,a.z,h,a.p.y));
   a.behavior=moldorm
  }
  if(id===26){
   o.visible=a.shade.visible=false;a.timer=e.type2>>>8&255;a.behavior=wallmaster
  }
  if(id===31)a.behavior=sensor;
  if(id===47){a.rail=R.rails[e.addr];a.frame=a.index=0;a.behavior=blade}
  if(id===48){a.behavior=keaton;B.tint(o,0xdf9f84)}
  if(id===52){a.behavior=wisp;B.tint(o,e.type?0x9fe0fa:0xfd6757,e.type?0x2165db:0xcd281d)}
  if(id===58)a.behavior=flyingPot;
  if(id===77){
   B.tint(o,0xea7751);a.behavior=bridgeGuard;a.customChain=bridgeChain;
   a.length=40/16;a.angle=pi/2
  }
  if(id===80){
   a.behavior=ghini;
   if(!e.type){
    o.visible=a.shade.visible=false;change(a,'hidden',15/60)
   }
  }
 }
 function onDeath(a){
  for(const seg of a.tail||[])seg.visible=false;
  if(a.id===80&&!a.child){
   for(const g of actors)if(g.child===a&&g.hp){
    g.hp=0;g.o.visible=g.shade.visible=false;
    burst('enemy',g.p.x,g.p.y,g.p.z,.61)
   }
  }
 }
 function hit(a,power,kind){
  if(cursed()&&kind!=='bomb')return false;
  if([31,47].includes(a.id)||a.mode==='launched')return false;
  if(a.id===5&&kind==='bomb'){
   // SmokeParticle hurt type 0x16. The armor row (86) takes no
   // damage, the exposed row (81) takes four. Both trigger action 11.
   if(a.mode==='recover'){
    B.hit(a,4,'blast');
    if(!a.hp)return true
   }
   change(a,'recover',[90,90,45,8][a.e.type]/60,'damage');
   a.blast=true;
   if(!a.stars){
    const ring=a.stars=group(a.o,0,2.1,0);
    for(let i=0;i<3;i++){
     const t=i*pi*2/3;
     shrineModel('ObjBlueQuartz',ring,.43*sin(t),.43*cos(t),.17,.23,.17,0,t,0xffdd3e,0xffa900)
    }
   }
   sound('block');return true
  }
  if(a.id===52){
   if(kind==='arrow'||kind==='flame'||kind==='boomerang')a.hp=1;else return false
  }
  if(a.id===9||a.id===58){
   if(a.id===9&&kind!=='bomb'){sound('block');return true}
   a.hp=0;a.o.visible=a.shade.visible=false;
   burst(a.id===58?'stone':'chip',a.p.x,a.p.y+.27,a.p.z,.89);sound('crack');
   enemyLife.kill(a.e);
   if(a.id===58)itemDrops.spawn(itemDrops.roll(19),a.p.x,a.p.z);
   return true
  }
 }
 // Bobomb_OnGrabbed uses a 60-point pull and a 120-frame fuse once
 // seated. Releasing the jar launches along Link's facing. Equipment
 // cancellation and room changes never launch a second projectile.
 function inDraw(a){
  const p=a.p,h=hero.position,dx=p.x-h.x,dz=p.z-h.z,r=hero.rotation.y;
  const front=dx*sin(r)+dz*cos(r);
  if(front<=0||front>gust.range||abs(dx*cos(r)-dz*sin(r))>.68+front*.19||
    abs(ground(p.x,p.z)-h.y)>.58)return false;
  const len=hypot(dx,dz);
  for(let d=.25;d<len;d+=.25){
   const x=h.x+dx*d/len,z=h.z+dz*d/len;
   if(!C().pit(x,z)&&!C().open(x,z))return false
  }
  return true
 }
 function spitBomb(){
  if(!drawn?.held)return;
  const {a}=drawn;drawn=null;
  a.carry=false;a.shade.visible=true;
  a.o.rotation.y=hero.rotation.y;a.dx=sin(a.o.rotation.y);a.dz=cos(a.o.rotation.y);
  // Sample the length of the jar too. Its muzzle can reach over the
  // edge of a collision tile when Link stands against a wall.
  a.p.x=hero.position.x;a.p.z=hero.position.z;a.muzzle=.95;
  a.behavior=flyingBomb;a.air=.42;
  change(a,'launched',.75,'countdown_run')
 }
 function flyingBomb(a,d,dt){
  const p=a.p;
  // Sample along the path even when a frame is longer than one tick.
  let remaining=a.muzzle+dt*15;a.muzzle=0;
  for(;remaining>0;remaining-=.16){
   const step=Math.min(.16,remaining),x=p.x+a.dx*step,z=p.z+a.dz*step;
   if(a.timer<=0||!C().pit(x,z)&&(!C().open(x,z)||abs(ground(x,z)-ground(p.x,p.z))>.58)){
    a.hp=0;a.o.visible=a.shade.visible=false;enemyLife.kill(a.e);
    roadItems.detonate(p.x,ground(p.x,p.z),p.z);
    if(distance(p)<1.26)C().hurt();
    return
   }
   p.x=x;p.z=z
  }
 }
 function vacuumBomb(dt){
  if(!drawn&&gust.active&&!tiny&&!jarVacuum.active){
   const a=actors.filter(a=>a.id===34&&a.hp&&a.mode!=='launched'&&inDraw(a))
    .sort((a,b)=>distance(a.p)-distance(b.p))[0];
   if(a){
    drawn={a,pull:60,speed:0,start:a.p.clone(),fuse:a.mode==='fuse'?a.timer*60:120};
    a.stun=0;a.carry=true
   }
  }
  if(!drawn)return;
  const s=drawn,{a}=s,p=a.p;
  if(!gust.active||!s.held&&!inDraw(a)){
   a.o.rotation.z=0;a.shade.visible=true;a.air=0;a.carry=false;
   if(!s.held)p.copy(s.start);
   if(s.held)change(a,'fuse',s.fuse/60,'countdown_run');
   drawn=null;return
  }
  const ticks=dt*60,power=gust.charge>=4?3:gust.charge>=2?2:1;
  if((s.pull-=ticks*power)>0){
   a.o.rotation.z=.12*sin(s.pull*pi/2);return
  }
  a.shade.visible=false;a.o.rotation.z=0;
  const h=hero.position,r=hero.rotation.y;
  const x=h.x+.95*sin(r),z=h.z+.95*cos(r);
  s.speed=Math.min(5,s.speed+.25*power*ticks);
  const dist=hypot(x-p.x,z-p.z),k=s.held||dist<.25?1:Math.min(1,s.speed*ticks/(16*dist));
  p.x+=(x-p.x)*k;p.z+=(z-p.z)*k;p.y+=(h.y+.49-p.y)*k;
  if(!s.held&&k===1){
   s.held=true;cue(a.o,'countdown_run');roadItems.fuseSound();
   a.spark??=roadItems.spark(a.o.getObjectByName('fuse_b'));a.spark.visible=true
  }else if(s.held&&(s.fuse-=ticks)<=0){
   cancelGust();a.carry=false;drawn=null;
   change(a,'fuse',0,'countdown_run')
  }
 }
 function keaton(a,d,dt){
  if(a.mode==='idle'){
   if(d>6)return;
   turn(a);
   if(a.timer<=0)change(a,'watch',30/60,'listen')
  }else if(a.mode==='watch'&&a.timer<=0){
   change(a,'dash',70/60,'attack')
  }else if(a.mode==='dash'){
   if(a.timer<=0||!move(a,dt*0x1e0*60/4096)||touches(a,.84))change(a,'idle',45/60,'walk')
  }
 }
 function moldorm(a,d,dt){
  if(a.timer<=0){
   turn(a);a.timer=.32+gameRandom()*.54
  }
  // Sample on the cartridge clock so each tail follows the same bend
  // even when a render frame advances several simulation ticks.
  a.trailFrame+=dt*60;
  while(a.trailFrame>=1){
   a.trailFrame--;
   const point=a.trail.pop();a.trail.unshift(point.copy(a.p));
   if(!move(a,a.stats.speed/4096)){
    const tmp=a.dx;a.dx=a.dz;a.dz=-tmp;
    a.o.rotation.y=Math.atan2(a.dx,a.dz)
   }
   a.p.y=ground(a.p.x,a.p.z)+.04
  }
  for(const [i,t] of a.tail.entries()){
   t.position.copy(a.trail[(i+1)*6-1]);
   const lead=i?a.tail[i-1].position:a.p;
   t.rotation.y=Math.atan2(lead.x-t.position.x,lead.z-t.position.z);
   t.rotation.z=.14*sin(9*a.life-i*1.35);
   contact(t.position,.48)
  }
  touches(a,.79)
 }
 function wallmaster(a,d,dt){
  const {p,o}=a;
  if(a.mode==='idle'&&a.timer<=0){
   o.visible=a.shade.visible=true;
   p.copy(hero.position);a.air=8;
   change(a,'shadow',90/60,'fly_attack_sign')
  }else if(a.mode==='shadow'&&a.timer<=0)change(a,'drop',43/60,'fly_attack');
  else if(a.mode==='drop'){
   a.air=Math.max(0,a.air-dt*60*3/16);
   if(!a.air){
    if(overlaps(a,hero.position.x,hero.position.z)&&!hurt&&!rolling&&!C().airborne()&&
      abs(hero.position.y-ground(p.x,p.z))<.61)begin(B.grabbed(a));
    change(a,'hold',.69,'fly_wait')
   }
  }else if(a.mode==='hold'&&a.timer<=0)change(a,'lift',81/60,'fly_return');
  else if(a.mode==='lift'){
   a.air+=dt*60*2/16;
   if(a.timer<=0){a.air=0;o.visible=a.shade.visible=false;change(a,'idle',a.e.type2>>>8&255)}
  }
 }
 function flyingPot(a,d,dt){
  if(a.mode==='idle'){
   if(d<4&&abs(hero.position.y-ground(a.p.x,a.p.z))<.61)change(a,'shake',30/60)
  }else if(a.mode==='shake'){
   a.o.rotation.z=.16*sin(94*a.age);
   if(a.timer<=0){a.o.rotation.z=0;change(a,'rise',6/60)}
  }else if(a.mode==='rise'){
   a.air=Math.min(6/16,a.age*60/16);
   if(a.timer<=0){turn(a);change(a,'aim',10/60)}
  }else if(a.mode==='aim'&&a.timer<=0)change(a,'dive',2);
  else if(a.mode==='dive'){
   if(!move(a,dt*a.stats.speed*60/4096)||touches(a,.71)||a.timer<=0)hit(a,1,'bomb')
  }
 }
 function closeDoor(o){
  cue(o,'close',null,0,0);
  o.animation.frame=Math.max(0,o.animation.clip.frames-.1);o.animation.rate=0
 }
 function mimic(a){
  const i=a.e.type&3,dx=[-.5,-1,-.5,0][i],dz=[0,-.5,-1,-.5][i];
  // Rattle the hinges as the spring loads. The door retains its
  // cardinal facing and starts its actual slam exactly at frame 18.
  a.o.rotation.z=a.mode==='wind'?.048*sin(a.age*20*pi):0;
  if(a.mode==='idle'&&a.timer<=0&&abs(X()/16-a.x-dx)<1&&abs(Y()/16-a.z-dz)<1)change(a,'wind',18/60);
  else if(a.mode==='wind'&&a.timer<=0)change(a,'slam',.24,'open');
  else if(a.mode==='slam'){
   a.o.rotation.x=Math.min(pi/2,a.age*7);
   // The final USA slam frame lays an 8 × 12 half-box ahead of
   // the hinge. Standing behind a door must not deal a phantom hit.
   const x=(hero.position.x-a.x)*16,z=(hero.position.z-a.z)*16;
   const along=[z,-x,-z,x][i],across=i&1?z:x;
   if(a.age>.16&&abs(across)<=13&&abs(along-(i===0?11:12))<=17)contact(a.p,2,false);
   if(a.timer<=0){sound('block');burst('chip',a.x,a.p.y,a.z,.6);change(a,'flat',2,'wait')}
  }else if(a.mode==='flat'&&a.timer<=0)change(a,'raise',.31,'close');
  else if(a.mode==='raise'){
   a.o.rotation.x=Math.max(0,pi/2-a.age*5.2);
   if(a.timer<=0){change(a,'idle',1.5);closeDoor(a.o)}
  }
 }
 const cursed=()=>skyVeil.cursed()||!!dungeon.dark?.enemies?.curse&&C().here()&&!S().escape&&!vaatiBoss.here();
 function wisp(a,d,dt){
  if(a.mode==='gone'){
   if(a.timer<=0){a.o.visible=a.shade.visible=true;change(a,'idle',.3)}
   return
  }
  if(a.timer<=0){turn(a);a.timer=.84}
  if(!move(a,dt*a.stats.speed*60/4096))a.timer=0;
  a.air=.29+.13*sin(time*6);
  if(!overlaps(a,hero.position.x,hero.position.z)||hurt||rolling||C().airborne()||abs(hero.position.y-ground(a.p.x,a.p.z))>.6)return;
  state().curse=600;
  keys.g=false;
  burst('chip',a.p.x,a.p.y+.31,a.p.z,.75);sound('linkHurt');
  a.o.visible=a.shade.visible=false;
  if(a.e.type){a.hp=0;enemyLife.kill(a.e)}
  else change(a,'gone',0x27c/60)
 }
 function ghini(a,d,dt){
  if(a.mode==='hidden'){
   if(a.timer>0)return;
   // Enemy50_Action2 uses three consecutive decoys, then assigns
   // the fourth coordinate to the real ghost.
   const points=D.ghosts[room],first=Math.floor(gameRandom()*4);
   for(let i=0;i<4;i++){
    const [x,y]=points[(first+i)&3];
    const b=i===3?a:B.spawn({...a.e,type:1,x,y});
    if(b!==a)b.child=a;
    b.p.set(x/16,ground(x/16,y/16)+.04,y/16);b.air=.31;
    b.o.visible=b.shade.visible=true;
    change(b,'appear',.53,'pop')
   }
   return
  }
  a.air=.26+.12*sin(6*a.age);
  if(a.mode==='appear'||a.mode==='idle'){
   turn(a);
   if(a.timer<=0)change(a,'float',1.01,'wait')
  }else if(a.mode==='float'){
   // Ghini can float over the two rows of objects in the northeast room.
   if(!move(a,dt*3.75,true)||touches(a,.92)||a.timer<=0)change(a,'idle',.62,'wait')
  }
 }
 function bridgeGuard(a,d,dt){
  if(a.mode==='idle'){
   turn(a);
   if(a.timer<=0&&d<=6.5)change(a,'wind',25/60,'throw_sign')
  }else if(a.mode==='wind'&&a.timer<=0){
   a.angle=a.o.rotation.y;change(a,'throw',19/60,'throw_st')
  }else if(a.mode==='throw'&&a.timer<=0)change(a,'wait',30/60,'throw_lp');
  else if(a.mode==='wait'&&a.timer<=0)change(a,'pull',42/60,'throw_pull');
  else if(a.mode==='pull'&&a.timer<=0)change(a,'recover',60/60,'throw_ed');
  else if(a.mode==='recover'&&a.timer<=0)change(a,'idle',.71,'wait');
  B.chain(a,dt)
 }
 function bridgeChain(a,dt){
  const ticks=dt*60;
  if(a.mode==='throw')a.length=Math.min(95/16,a.length+ticks*5/16);
  else if(a.mode==='pull')a.length=Math.max(10/16,a.length-ticks*2/16);
  else if(a.mode!=='wait'&&a.mode!=='recover'){
   a.angle+=ticks*(a.mode==='wind'?12:10)*pi/128;
   a.length=a.mode==='wind'?Math.max(0,a.length-ticks*4/16):Math.min(40/16,a.length+ticks/16)
  }
 }
 function sensor(a,d,dt){
  const {p,o}=a,x=X()/16-p.x,z=Y()/16-p.z;
  if(a.mode==='idle'&&Math.min(abs(x),abs(z))<=14/16){
   const across=abs(x)>abs(z);a.dx=across?Math.sign(x):0;a.dz=across?0:Math.sign(z)||1;
   a.range=(across?a.e.pointer&65535:a.e.pointer>>>16)/16;
   if(a.range&&clear(p.x+a.dx*.75,p.z+a.dz*.75)){
    o.rotation.y=Math.atan2(a.dx,a.dz);cue(o,'attack_st','attack');change(a,'charge',0)
   }
  }
  if(a.mode==='charge'){
   const step=Math.min(a.range,dt*(0x100+0x80*a.e.type)*60/4096);
   if(!move(a,step)||(a.range-=step)<=0){a.mode='back';cue(o,'attack_ed','wait');sound('block')}
  }else if(a.mode==='back'){
   const step=dt*0xc0*60/4096;
   if(hypot(p.x-a.x,p.z-a.z)<=step){p.x=a.x;p.z=a.z;a.mode='idle';release(o)}
   else{p.x-=step*a.dx;p.z-=step*a.dz}
  }
  touches(a,.71,false)
 }
 function blade(a,d,dt){
  let t=dt*60;
  while(t>0){
   const [dir,count,speed]=a.rail[a.index];
   if(dir===254){a.index-=count;continue}
   const n=Math.min(count-a.frame,t);
   a.sliding=dir!==255;
   if(a.sliding){
    const r=dir*pi/16;
    a.p.x+=sin(r)*speed*n/4096;a.p.z-=cos(r)*speed*n/4096;
    a.o.rotation.y=pi-r
   }
   t-=n;a.frame+=n;
   if(a.frame>=count){a.index++;a.frame=0}
  }
  touches(a,.72,false)
 }
 function firebar(e){
  const x=e.x/16,z=e.y/16,count=Math.min(8,e.type2>>>8&255);
  const a={e,parts:[],x,z,phase:(e.type2>>>16&255)*256,rate:e.type2&255};
  for(let i=0;i<count;i++){
   const o=group(active,x,ground(x,z)+.07,z);
   o.userData.rom=e.addr;shrineEmber(o,0,0,0,.95);a.parts.push(o)
  }
  firebars.push(a);fireStep(a,0)
 }
 function fireStep(a,dt){
  a.phase=(a.phase+dt*60*a.rate)%1024;
  const angle=(a.phase>>2)*pi/128;
  a.parts.forEach((o,i)=>{
   const radius=(14+i*12)/16,p=o.position;
   p.x=a.x+sin(angle)*radius;p.z=a.z-cos(angle)*radius;
   p.y=ground(p.x,p.z)+.07;
   o.rotation.order='YXZ';o.rotation.y=pi/2-angle;
   o.rotation.x=-.26*radius/6;
   if(dt)contact(p,.54,false)
  })
 }
 function open(x,z){
  if(actors.some(a=>a.id===58&&a.hp&&a.mode==='idle'&&abs(x-a.x)<.45&&abs(z-a.z)<.45))return false;
  return B.open(x,z)
 }
 function cane(x,z){
  for(const a of actors)if(a.id===58&&a.hp&&hypot(a.p.x-x,a.p.z-z)<.59)return hit(a,1,'cane');
  return B.cane(x,z)
 }
 return {reset,prepare,prepareRematch,populate,update,animate,recover,fighting,music:battleTrack,stopTimer,objective,
  open,strike:B.strike,cane,arrow:B.arrow,boomerang:B.boomerang,dash:B.dash,flame:B.flame,cursed,spitBomb,holdingBomb:()=>!!drawn?.held,
  // The jar owns the live countdown while the normal enemy clock is paused.
  heldFuse:a=>drawn?.held&&drawn.a===a?drawn.fuse/60:undefined,
  actors,traps,shots,firebars,inRegion}
})();
