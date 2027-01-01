'use strict';
// A single body can plug the jar. Its own encounter still owns the
// actor, defeat flag, rewards and any gate that depends on its health.
const gustShot=(()=>{
 let held;
 const busy=e=>e.state==='caught'||e.state==='thrown';
 const loaded=()=>!!held||jarVacuum.attached||darkEnemies.holdingBomb()||
  flames.here()&&flames.props.some(o=>o.suction?.attached);
 const available=()=>gust.active&&!gust.pull&&!gust.captive&&!jarVacuum.active&&
  !darkEnemies.holdingBomb()&&(!flames.here()||!flames.props.some(o=>o.suction));
 const lip=()=>gust.tool.localToWorld(new V(0,cache.GustJar.size.y,0));
 function pose(){
  if(!held)return;
  const {actor,scale,e}=held,p=actor.position,a=hero.rotation.y,t=gust.charge;
  const pot=e.id===58||e.id===67;
  // Face the nozzle head first. Keep the rear and feet clear of the rim
  // while the native wing/leg animation continues on the same skeleton.
  const length=pot?.22:.47+.024*sin(t*24);
  p.copy(lip());p.x+=length*sin(a);p.z+=length*cos(a);
  p.y+=pot?-.27:-.09+.04*sin(t*19);
  actor.rotation.set(pot?0:1.24+.09*sin(t*23),a+pi,.16*sin(t*31),'YXZ');
  actor.scale.copy(scale).multiplyScalar(pot?.82:.8+.035*sin(t*19))
 }
 // Called once resistance has elapsed. A turn during the pull can still
 // release the target, but after contact the nozzle carries it anywhere.
 function draw(e,dt,hooks){
  if(!available())return false;
  const actor=e.actor||e.o,p=actor.position,end=lip();
  const d=p.distanceTo(end),step=dt*9;
  if(d>.32+step){
   p.lerp(end,step/d);return false
  }
  const shade=e.shade;
  held={actor,e,shade,hooks,scale:actor.scale.clone(),rotation:actor.rotation.clone(),start:p.clone()};
  gust.captive=e;e.state='caught';shade.visible=false;
  pose();sound('lift');return true
 }
 // Flying Pots and attacking skulls resist for 48 ticks. The Palace
 // Peahats land first and need 60 ticks. Liftable skulls and disguised
 // Stalfos keep their own interactions.
 function drawTrap(a,dt,rows,breakTrap){
  if(busy(a))return true;
  const o=a.o||a.actor,p=o.position,rotor=a.id===3;
  if(!a.gustImpact&&(rotor||a.mode==='rise'))a.gustImpact=breakTrap;
  if(!gust.active&&!a.tug)return false;
  const h=hero.position,r=hero.rotation.y,d=distance(p);
  if(!available()||tiny||d>gust.range||!inFront(p)){
   if(!a.tug)return false;
   o.rotation.z=0;
   if(rotor)restore(a.tug);
   a.tug=null;
   if(!rotor&&(a.mode==='pull'||a.gustImpact)){breakTrap(a);return true}
   return false
  }
  if(!a.tug){
   // Only the nearest eligible object can leave the floor. Adjacent
   // pots keep their own AI and can still attack Link.
   for(const b of rows){
    if(b===a||!b.hp||b.carry||!(b.id===58||b.id===67&&b.e.type===1||b.id===3))continue;
    const q=b.p||b.position;
    if(b.tug||distance(q)<d&&inFront(q))return false
   }
   a.tug={start:p.clone(),mode:a.mode,ticks:rotor?60:48};
   if(rotor)cue(o,'fly_ed','wait')
  }
  const s=a.tug;
  s.ticks-=dt*60*(gust.charge>=4?3:gust.charge>=2?2:1);
  if(s.ticks>1e-8){
   o.rotation.z=.14*sin(s.ticks*pi/2);
   if(rotor)p.y=Math.max(groundHeight(p.x,p.z)+.04,p.y-dt*2.7);
   return true
  }
  o.rotation.z=0;a.mode='pull';a.shade.visible=false;
  if(draw(a,dt,{cancel:()=>restore(s),impact})){a.carry=true;a.tug=null}
  return true;
  function inFront(q){
   return (q.x-h.x)*sin(r)+(q.z-h.z)*cos(r)>=.88*distance(q)&&
    onHeroLevel(groundHeight(q.x,q.z))&&clearGustLine(q)
  }
  function restore(before){
   a.carry=false;delete a.state;p.copy(before.start);a.mode=before.mode;
   if(rotor){a.mode='recover';a.timer=.5;cue(o,'fly')}
   // After Link walks onto a vacated square, resume the trap's rise
   // without restoring a solid object around him.
   else if((a.mode==='idle'||a.mode==='shake')&&abs(h.x-p.x)<.5&&abs(h.z-p.z)<.5){
    a.mode='rise';a.age=0;
    if('time' in a)a.time=6/60;else a.timer=6/60
   }
   a.shade.visible=true;
   rockShadow(a.shade,p,groundHeight(p.x,p.z))
  }
  function impact(){
   a.carry=false;delete a.state;breakTrap(a)
  }
 }
 function detach(){
  const s=held;
  held=gust.captive=null;
  s.actor.scale.copy(s.scale);s.actor.rotation.copy(s.rotation);
  s.shade.visible=true;
  return s
 }
 function cancel(){
  if(!held)return;
  const {e,actor,start,hooks}=detach();
  actor.position.copy(start);hooks.cancel(e)
 }
 // Check the whole muzzle and then each segment of the shot, including
 // when the camera is over water. Air doesn't need walkable ground.
 function open(x,z,y){
  if(x<.1||z<.1||x>=W-.1||z>=H-.1)return false;
  const i=(z|0)*W+(x|0);
  if(isShrineRoom()){
   if(waterAt(x,z))return true;
   return dungeonValid(x,z,null,true)&&groundHeight(x,z)<y+.2
  }
  if(flames.here()){
   const t=flames.type(x,z);
   return t===793||t===927||t>=851&&t<=863||flames.valid(x,z)&&flames.height(x,z)<y+.2
  }
  if(groundCodes[i]===33||flippers.surface(x,z))return true;
  // Use the room's live doors, solids and bridge layer on dry ground.
  return valid(x,z)&&groundHeight(x,z)<y+.2
 }
 function touches(s,e){
  const o=e.actor||e.o;
  if(!e.hp||!o?.visible||o.parent!==active||busy(e)||e.carry||e.state==='buried')return false;
  const p=o.position;
  return abs(p.y+.35-s.y)<1.02&&hypot(p.x-s.x,p.z-s.z)<s.radius+.36
 }
 function contact(s){
  if(isShrineRoom())return shrineFight.gustHit(s);
  if(flames.here())return flameEnemies.gustHit(s);
  if(roadEnemies.gustHit(s))return true;
  if(!s.body)return false;
  const traps=temple.here()?templeEnemies.actors:fortRoute.here()?fortEnemies.actors:
   skyCrypt.here()?skyCrypt.actors:palace.here()?palaceEnemies.actors:darkCastle.here()?darkEnemies.actors:[];
  for(const e of traps)if(e.gustImpact&&touches(s,e)){
   e.gustImpact(e);return true
  }
  return false
 }
 function fire(power){
  const a=hero.rotation.y,p=hero.position,q=lip(),body=held&&detach();
  const ticks=gust.charge*60+1e-8,level=ticks>=240?2:ticks>=120?1:0;
  // playerItemGustBig: four pixels per tick. The three air sizes last
  // 16, 32 or 64 ticks. A body can travel for up to 86 ticks.
  const s={x:p.x,y:q.y,z:p.z,dx:sin(a),dz:cos(a),a,power,body,radius:body?.48:[6,8,12][level]/16};
  const life=(body?86:16<<level)/60;
  const root=group(active,p.x,q.y,p.z);
  const animate=body?null:airBurst(root,s.radius);
  root.rotation.y=a;
  if(body){
   body.e.state='thrown';
   body.actor.rotation.set(0,a,0,'YXZ')
  }
  let elapsed=0;
  function advance(step){
   let hit=false;
   while(step>1e-8){
    const d=Math.min(.14,step),x=s.x+s.dx*d,z=s.z+s.dz*d;
    if(!open(x,z,s.y)){hit=true;break}
    s.x=x;s.z=z;step-=d;
    if(contact(s)){hit=true;break}
   }
   root.position.set(s.x,s.y,s.z);
   if(body){
    const {actor,shade}=body;
    // Bank about the middle of the body. Rotating a full turn at the
    // feet would drive the head underground on every revolution.
    actor.rotation.z=.63*sin(elapsed*18);
    actor.position.set(s.x,s.y-.36*cos(actor.rotation.z),s.z);
    rockShadow(shade,actor.position,groundHeight(s.x,s.z))
   }else animate(elapsed,life);
   if(!hit&&elapsed<life-1e-8)return;
   if(body)body.hooks.impact(body.e);
   else if(hit){
    // Let the puff break up even when the wall is right at the lip.
    const end=fx.duration=fx.age+.12;
    fx.parts[0].step=t=>root.scale.setScalar((end-t)/.12);
    return
   }
   fx.duration=0;root.visible=false
  }
  const fx={kind:body?'gustThrow':'gust',root,age:0,duration:Infinity,parts:[{step(t,dt){
   if(sequence)return;
   const step=Math.min(life-elapsed,dt);
   elapsed+=step;advance(step*15)
  }}]};
  effectBursts.push(fx);
  advance(hypot(q.x-p.x,q.z-p.z))
 }
 return {available,loaded,busy,lip,draw,drawTrap,pose,cancel,fire,touches}
})();
