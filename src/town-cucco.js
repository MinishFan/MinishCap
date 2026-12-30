'use strict';
// Hyrule Town, script_Anju and cuccoMinigame.c. Round state is plain save
// data. Poses, shadows, prompts and the five temporary tile writes are local.
const townCucco=(()=>{
 const db=cuccoData,penX=0x360,penY=0x350;
 let run,anju,flock=[],changed=[],chase,previousFlag;
 const town=()=>dungeon.town??={};
 const angry=()=>dungeon.town?.cuccoHits>=3;
 const level=()=>Math.min(9,Math.max(0,town().cuccoLevel|0));
 const returned=()=>run.birds.filter(b=>b.home).length;
 const inPen=(x,y)=>x>=penX&&y>=penY;
 function* offer(p){
  if(angry()){note('Get inside a house to escape the Cuccos!');return}
  const round=db.rounds[level()];
  if(run){yield* townSpeech(p,48,6,round.seconds,round.goal);return}
  yield* townSpeech(p,48,1);
  const choices=source.groups[48][1].split(/\{Choice:[^}]+\}/).slice(1).map(s=>s.trim());
  if(yield* roadChoice(...choices)){
   yield* townSpeech(p,48,2,round.seconds,round.goal);
   const birds=round.birds.filter(([type])=>type).map(([type,x,y])=>({type,x,y,time:0,dx:0,dy:0}));
   const s=town();
   s.cuccoRound={frames:round.seconds*60,seed:Math.floor(gameRandom()*0x100000000),birds};
   restore();showGoal();saveGame()
  }else yield* townSpeech(p,48,3);
  p.rotation.y=-pi/2
 }
 // Keep a saved random stream for the idle, peck and walk choices, so
 // opening the file again never teleports a bird or rerolls its behavior.
 function random(){
  run.seed=(Math.imul(run.seed,1664525)+1013904223)>>>0;
  return run.seed
 }
 function restore(){
  if(room!=='returnTown'||run||!dungeon.town?.cuccoRound)return;
  const data=town().cuccoRound,round=db.rounds[level()];
  anju=townVisit.actors.get('Anju');
  if(!anju||!Array.isArray(data.birds)||data.birds.length!==round.birds.filter(b=>b[0]).length||
     !Number.isInteger(data.frames)||data.frames<1||data.frames>round.seconds*60||
     data.birds.some((b,i)=>!b||b.type!==round.birds[i][0]||!(b.x>=0&&b.x<16*W&&b.y>=0&&b.y<16*H))){
   delete town().cuccoRound;return
  }
  run=data;
  previousFlag=townVisit.flags[1];townVisit.flags[1]=true;
  changed=db.pen.map(([u,v,type,mask])=>{
   const i=u+v*W,old=[i,landTypes[i],groundCodes[i]];
   landTypes[i]=type;groundCodes[i]=mask;return old
  });
  flock=run.birds.map((b,i)=>{
   const p=actor(b.type===2?'Golden Cucco':'Cucco','NpcCucco',b.x,b.y,.86);
   p.kind='cucco';p.userData.slot=i;p.userData.type=b.type;
   wildTown.trackAnimal(p,'Cucco');
   // Only tint feathers on the golden variant. Eyes, base textures and
   // the regular street Cucco keep the original LA materials.
   if(b.type===2)p.traverse(m=>{
    if(!m.isMesh||!m.name.endsWith('MI_body'))return;
    m.material=m.material.clone();m.material.color.setHex(0xffbf32);m.material.emissive.setHex(0x371900)
   });
   const bird={p,b,shade:shadow(active,b.x/16,b.y/16,.39)};
   p.throwRoller=(_r,drop)=>launch(bird,drop);
   npc(p,()=>pickUp(bird));
   if(b.carried&&!heldStone){
    liftObject(p,bird.shade);heldStone.phase='hold';
    cue(hero,'idle_carry');cue(p,'lifted')
   }else if(b.flight)cue(p,'thrown');
   else if(b.flee)cue(p,'run');
   else if(b.home)p.userData.talk=null;
   place(bird);
   return bird
  });
  wildTown.yieldForBirds();
  soundtrack.cue(soundtrack.cucco)
 }
 function clearBirds(){
  if(heldStone?.o.kind==='cucco'){heldStone=null;release(hero)}
  for(const {p,shade,b} of flock){
   p.removeFromParent();shade.removeFromParent();p.animation.skeleton.dispose();
   if(b.type===2)p.traverse(m=>{if(m.isMesh&&m.name.endsWith('MI_body'))m.material.dispose()});
   const i=people.indexOf(p);if(i!==-1)people.splice(i,1)
   const j=journeyLocks.indexOf(p);if(j!==-1)journeyLocks.splice(j,1)
  }
  flock=[];chase=null
 }
 function reset(id){
  // Scene changes discard the flying models, not the outdoor pursuit.
  // A Kinstone preview of a house is not an actual visit.
  if(id&&dungeon.town?.cuccoHits&&!townRent.previewing&&
     /^(HouseInteriors[1-4]|MinishHouseInteriors|MinishRafters|TreeInteriors|TownMinishHoles|Dojos)$/.test(rooms[id][0]))calm();
  else clearFlight();
  if(!run)return;
  clearBirds();
  for(const [i,t,c] of changed){landTypes[i]=t;groundCodes[i]=c}
  if(previousFlag===undefined)delete townVisit.flags[1];else townVisit.flags[1]=previousFlag;
  run=anju=null;changed=[]
 }
 // Retaliation is separate from the catchable flock. Only the strike
 // count belongs in a save. Flying birds never enter the NPC or pen lists.
 const attackers=[];
 let delay=0,heading=0,cry=0;
 function clearFlight(){
  for(const {p,shade} of attackers){
   p.removeFromParent();shade.removeFromParent();p.animation.skeleton.dispose()
  }
  attackers.length=0;delay=cry=0
 }
 function calm(){
  if(dungeon.town)delete dungeon.town.cuccoHits;
  clearFlight()
 }
 function strike(x,z,radius,radial=false,floor=hero.position.y-.04,seen){
  if(room!=='returnTown'||sequence||angry())return false;
  function connects(p,height){
   if(!p.visible||p.userData.airborne||seen?.has(p)||abs(height-floor)>.55)return false;
   const dx=p.position.x-x,dz=p.position.z-z;
   return hypot(dx,dz)<=radius&&(radial||dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)>-.57)
  }
  // The rooster stands at the edge of the roof, outside the beam mask.
  // Use its recorded deck height even when the street lies directly below.
  const resident=townVisit.birds.find(({p,height})=>connects(p,height-.04));
  const loose=!resident&&flock.find(({p,b})=>!b.home&&!b.carried&&!b.flight&&
    connects(p,groundHeight(p.position.x,p.position.z,1)));
  if(!resident&&!loose)return false;
  const {p}=resident||loose;
  seen?.add(p);
  if(resident){
   resident.wait=resident.frame=0;resident.hops=1;
   p.rotation.y=Math.atan2(p.position.x-x,p.position.z-z)
  }else flee(loose);
  const s=town();
  s.cuccoHits=(s.cuccoHits||0)+1;
  sound(angry()?'cuccoGold':'cuccoCry');
  if(angry()){
   // Anju's normal timer locks the town exits. Restore them immediately
   // without advancing the round, paying a prize or moving the player.
   if(run){
    delete s.cuccoRound;reset();soundtrack.cue(soundtrack.track(room));journeyGoal(false)
   }
   heading=gameRandom()*2*pi;
   note('Cucco swarm! Take shelter in a house!')
  }
  saveGame();
  return true
 }
 function missile(p,seen){
  return strike(p.x,p.z,.57,true,p.y-.77,seen)
 }
 function sendBird(){
  const p=asset('NpcCucco',active,0,0,.86);
  cue(p,'fly_attack',null,0,0);
  const bird={p,shade:shadow(active,0,0,.39)};
  attackers.push(bird);return bird
 }
 function dive(bird){
  // Start just past a different edge of the projected view each time.
  // Compensate for the bird's altitude in the tilted camera.
  heading+=3*pi/4;
  const dx=sin(heading),dz=cos(heading),high=3.6+gameRandom();
  const span=1/Math.max(abs(dx)/(camera.right/camera.zoom+1),abs(dz)/(viewHalfDepth()+1));
  const q=bird.p.position;
  q.set(focus.x+dx*span,focus.y+high,focus.z+dz*span+high*viewAxis.z/viewAxis.y);
  bird.p.visible=true;bird.p.animation.frame=gameRandom()*bird.p.animation.clip.frames;
  bird.start=q.y;bird.age=0;bird.hit=bird.called=false;
  bird.duration=Math.max(.85,distance(q)/(9+gameRandom()*2))
 }
 function retaliate(dt){
  // Link blinks during damage immunity. The flock keeps moving throughout.
  if(!angry()||!roadStart||!fortTravel.outdoors(room)||(!hero.visible&&!hurt)||hp<=0)return;
  delay-=dt;cry-=dt;
  if(delay<=0){
   const free=attackers.find(b=>!b.p.visible);
   if(free||attackers.length<10)dive(free||sendBird());
   delay=.27+gameRandom()*.11
  }
  const h=hero.position;
  for(const b of attackers){
   const {p,shade}=b;
   if(!p.visible)continue;
   const q=p.position,left=b.duration-b.age;
   // Commit to a straight pass before impact so a sidestep can dodge it.
   if(left>.32){
    b.vx=(h.x-q.x)/left;b.vz=(h.z-q.z)/left;
    b.low=groundHeight(h.x,h.z,townBridge.current())+(tiny?.08:.36)
   }
   b.age+=dt;
   const t=b.age/b.duration,out=b.age-b.duration;
   if(out>1.3){p.visible=shade.visible=false;continue}
   q.x+=b.vx*dt;q.z+=b.vz*dt;
   const lift=sin(Math.min(1,abs(t-1))*pi/2);
   q.y=b.low+(b.start-b.low)*lift*lift;
   p.rotation.set(.32*sin(pi*t),Math.atan2(b.vx,b.vz),.15*sin(2*pi*t),'YXZ');
   shade.visible=q.x>=0&&q.z>=0&&q.x<W&&q.z<H;
   if(shade.visible)shade.position.set(q.x,groundHeight(q.x,q.z)+.032,q.z);
   if(out>=-.32&&!b.called){
    b.called=true;
    if(cry<=0){sound('cuccoCry');cry=1.12}
   }
   if(!b.hit&&distance(q)<(tiny?.47:.77)&&abs(q.y-h.y)<(tiny?.4:.85)){
    b.hit=true;roadHurt(.25,.8);
    if(sequence)return
   }
  }
 }
 function place({p,shade,b}){
  p.userData.airborne=!!(b.carried||b.flight);
  if(b.carried)return;
  const x=b.x/16,z=b.y/16,y=groundHeight(x,z,1);
  p.position.set(x,y+.04+(b.flight?b.flight.height/16:b.hop||0),z);
  if(b.dx||b.dy)p.rotation.y=Math.atan2(b.dx,b.dy);
  shade.position.set(x,y+.035,z);shade.scale.set(.78,.60,1)
 }
 function reachable({b,p}){
  if(b.home||b.flight||b.carried||tiny||distance(p.position)>1.48||!onHeroLevel(groundHeight(b.x/16,b.y/16,1)))return false;
  const h=hero.position;
  // Reach up to the bird itself. Retain the short reach around a
  // bystander on open paving, without reaching through a wall.
  for(const t of [.25,.5,.75]){
   const x=h.x+(p.position.x-h.x)*t,z=h.z+(p.position.z-h.z)*t;
   if(valid(x,z,1,false,false,p))continue;
   if(distance(p.position)>.84||groundCodes[(x|0)+(z|0)*W]||!blockedByActor(x,z))return false
  }
  return true
 }
 function near(){
  if(!run||heldStone)return null;
  let best=Infinity,found;
  for(const bird of flock)if(reachable(bird)){
   const d=distance(bird.p.position);
   if(d<best){best=d;found=bird.p}
  }
  return found||(withinReach(anju)?anju:null)
 }
 // eslint-disable-next-line require-yield -- begin() runs the pickup as a single synchronous step.
 function* pickUp(bird){
  if(!run||!reachable(bird)||heldStone||rockBusy()||slash>0||gust.active||hurt>0||rolling)return;
  const {p,shade,b}=bird;
  b.carried=true;p.userData.airborne=true;b.flee=0;b.hold=db.carry[b.type-1];b.hop=0;chase=null;
  liftObject(p,shade);cue(p,'lifted');sound('cuccoCry');
  showGoal();saveGame()
 }
 function flee({b,p}){
  b.flee=db.fleeFrames[b.type-1];b.time=0;
  cue(p,'run')
 }
 function launch(bird,drop){
  const {b,p}=bird,angle=hero.rotation.y;
  b.x=hero.position.x*16;b.y=hero.position.z*16;
  b.dx=sin(angle);b.dy=cos(angle);b.carried=false;run.dirty=true;
  if(drop){
   b.flight=null;flee(bird);place(bird)
  }else{
   // playerItemHeldObject.c, carry flags 0x30. Horizontal speed is 2
   // pixels per tick, initial vertical speed 1.25, gravity 32/256.
   const hand=Math.max(8,(p.position.y-hero.position.y)*16);
   p.userData.airborne=true;
   b.flight={height:hand,vy:1.25,lastX:b.x,lastY:b.y};
   cue(p,'thrown');sound('cuccoThrow')
  }
 }
 function caught({b,p}){
  b.home=true;b.x=Math.max(penX+4,b.x);b.y=Math.max(penY+4,b.y);
  b.time=0;b.flee=0;b.hop=0;p.userData.talk=null;
  if(heldStone?.o===p){heldStone=null;b.carried=false;release(hero)}
  if(!b.flight)cueOnce(p,'landing');
  sound(b.type===2?'cuccoGold':'cuccoCry');
  run.dirty=true
 }
 // A throw can cross previously returned birds. Let it land on the
 // nearest open patch of pen floor instead of stacking their bodies.
 function settleInPen(b,p){
  if(valid(b.x/16,b.y/16,1,false,false,p))return;
  let best=Infinity,spot;
  for(let y=penY+4;y<H*16;y+=4)for(let x=penX+4;x<W*16;x+=4){
   const d=(b.x-x)**2+(b.y-y)**2;
   if(d<best&&valid(x/16,y/16,1,false,false,p)){best=d;spot=[x,y]}
  }
  if(spot)[b.x,b.y]=spot
 }
 function fly(bird){
  const {b,p}=bird,f=b.flight;
  const x=b.x+b.dx*2,y=b.y+b.dy*2;
  const cell=Math.floor(x/16)+Math.floor(y/16)*W;
  const crosses=landTypes[cell]===0x407e||landTypes[cell]===0x407f;
  // The throw clears the pen's west rail or north lip. Do not fly
  // through the unrelated walls of the neighboring buildings.
  const west=x>=penX-16&&x<penX&&y>=penY-1&&y<928;
  const open=valid(x/16,y/16,1,false,false,p);
  if(open||crosses||west){
   b.x=x;b.y=y;
   if(open){f.lastX=x;f.lastY=y}
  }
  f.height+=f.vy;f.vy-=32/256;
  if(f.height<=0){
   p.userData.airborne=false;
   if(!b.home){b.x=f.lastX;b.y=f.lastY;b.flee=db.fleeFrames[b.type-1]}
   else settleInPen(b,p);
   b.flight=null;cueOnce(p,'landing');sound('cuccoLand');b.time=18;b.dx=b.dy=0
  }
 }
 function wander(bird){
  const {p,b}=bird;
  let speed=db.speed[b.type-1];
  if(b.flee>0){
   if(!p.animation.cue)cue(p,'run');
   const angle=Math.atan2(b.x-hero.position.x*16,b.y-hero.position.z*16);
   b.dx=sin(angle);b.dy=cos(angle);
   speed=db.fleeSpeed[b.type-1];
   if(!--b.flee)release(p)
  }else if(--b.time<=0){
   const n=random();
   if((n&3)!==1){b.time=db.idle[n>>>16&3];b.dx=b.dy=0;b.hop=0;return}
   const angle=(random()>>>16&7)*pi/4;
   b.dx=sin(angle);b.dy=cos(angle);b.time=((n>>>8&3)+2)*11
  }
  if(!b.dx&&!b.dy)return;
  const x=b.x+b.dx*speed/256,y=b.y+b.dy*speed/256;
  if((!b.home||x>=penX+4&&y>=penY+4)&&wildTown.canMoveAnimal(p,x/16,y/16)&&
     Math.abs(groundHeight(x/16,y/16,1)-groundHeight(b.x/16,b.y/16,1))<.32){
   b.x=x;b.y=y;
   b.hop=Math.max(0,sin(pi*(b.time%11)/11))*.08
  }else{b.time=0;b.dx=b.dy=b.hop=0}
 }
 function step(bird){
  const {b}=bird;
  if(b.carried){
   b.x=hero.position.x*16;b.y=hero.position.z*16;
   if(b.hold>0&&heldStone?.phase==='hold'&&!--b.hold){
    launchRock(true);release(hero);sound('cuccoGold');run.dirty=true
   }
  }else if(b.flight)fly(bird);
  else wander(bird);
  if(!b.home&&inPen(b.x,b.y))caught(bird);
  if(b.home){b.x=Math.max(penX+4,b.x);b.y=Math.max(penY+4,b.y)}
 }
 function tap(e){
  if(!run)return false;
  chase=null;
  if(heldStone?.o.kind==='cucco'){
   const target=pickFloor(e);
   if(inPen(target.x*16,target.z*16)){
    const h=hero.position;
    if(hypot(Math.max(0,penX-h.x*16),Math.max(0,penY-h.z*16))<48){
     hero.rotation.y=Math.atan2(target.x-h.x,target.z-h.z);throwRock()
    }else dest=new V(db.landing[0]/16,0,db.landing[1]/16)
   }else dest=target;
   return true
  }
  if(!rockBusy()&&!roadItems.holding){
   let hit=null,best=Math.min(36,innerWidth/(camera.right*3.1));
   for(const bird of flock){
    if(bird.b.home||bird.b.flight)continue;
    const v=bird.p.position,[x,y]=project(v.x,v.y+.43,v.z);
    const d=hypot(e.clientX-x,e.clientY-y);
    if(d<best){best=d;hit=bird}
   }
   if(hit){
    if(reachable(hit))begin(pickUp(hit));
    else{chase=hit;dest=hit.p.position.clone()}
    return true
   }
   const v=anju.position,[x,y]=project(v.x,v.y+.7,v.z);
   if(hypot(e.clientX-x,e.clientY-y)<28&&withinReach(anju)){begin(offer(anju));return true}
  }
  dest=pickFloor(e);return true
 }
 function showGoal(){
  let best=Infinity,point;
  if(!heldStone)for(const {b,p} of flock){
   if(b.home)continue;
   const d=distance(p.position);if(d<best){best=d;point=p.position}
  }
  const time=Math.ceil(run.frames/60),count=returned();
  const label='Cuccos '+count+' / '+db.rounds[level()].goal+'  ·  '+time+' s';
  goal={label,auto:false,x:point?.x??56,z:point?.z??55.5,complete:!point&&!heldStone};
  refreshTask()
 }
 function tick(dt){
  if(!run||room!=='returnTown')return;
  run.subframe=(run.subframe||0)+dt*60;
  while(run.frames&&run.subframe>=1-1e-8){
   run.subframe-=1;run.frames--;
   for(const bird of flock)step(bird);
   if(run.frames%300===0)run.dirty=true
  }
  for(const bird of flock)place(bird);
  showGoal();
  if(!run.frames){sound(7);stopRoll();begin(results());return}
  if(run.dirty){run.dirty=false;saveGame()}
  if(chase){
   if(!dest||chase.b.home||heldStone)chase=null;
   else if(reachable(chase))begin(pickUp(chase));
   else if(dest.distanceTo(chase.p.position)>.55)dest=chase.p.position.clone()
  }
 }
 function* results(){
  yield* townSpeech(anju,48,4);
  soundtrack.cue(null);
  yield {duration:.27,step(t){$('curtain').style.opacity=t}};
  clearBirds();
  townBridge.sync(1);placeAt(hero,...db.landing);hero.rotation.y=pi/2;focus.copy(hero.position);
  yield {duration:.27,step(t){$('curtain').style.opacity=1-t}};
  soundtrack.cue(soundtrack.track(room));
  const n=level(),s=town(),r=db.rounds[n];
  if(returned()<r.goal)yield* townSpeech(anju,48,5);
  else{
   yield* townSpeech(anju,48,12);
   if(r.prize===63&&!dungeon.allFigurines){
    dungeon.shells=Math.min(999,dungeon.shells+r.amount);
    yield* item(63,'ItemSecretSeashell',r.amount)
   }else if(r.prize===92&&!dungeon.road.allFusions&&townFusion.give(r.amount)){
    yield* townFusion.award(r.amount)
   }else if(r.prize===99&&!s.cuccoHeart){
    s.cuccoHeart=true;yield* reward(99)
   }
   const rupees=run.birds.reduce((sum,b)=>sum+(b.home?db.values[b.type]:0),0);
   creditRupees(rupees);hud();
   yield* townSpeech(anju,48,7,rupees);
   s.cuccoLevel=Math.min(9,n+1)
  }
  delete s.cuccoRound;reset();journeyGoal()
 }
 return {offer,reset,restore,tick,tap,near,strike,missile,retaliate,calm,get playing(){return !!run}}
})();
