'use strict';
// Reuse the road combat controller for shared species. These placements
// keep their USA addresses, including the two separate Cloud Piranha pairs.
const skyActors=(()=>{
 const jars=[],chests=[],foes=[];
 const types={
  10:['Rock Chuchu','EnemyZolRed',.95,2,'wait','jump'],
  23:['Rupee Like','EnemyLikeLike',1.25,3,'wait','junp'],
  27:['Bomb Peahat','EnemyPeahat',.89,2,'fly','fly_st'],
  28:['Spark','EnemySpark',.67,1,'wait','wait'],
  52:['Wisp','EnemySpark',.73,1,'wait','wait'],
  63:['Cloud Piranha','EnemyPiranha',1,2,'wait_move','jump_attack'],
  69:['Takkuri','EnemyCrowly',.91,2,'fly_lp','glid'],
  71:['Lakitu','EnemyOctorok',1,2,'wait','attack_st'],
  78:['Ghini','EnemyGhini',1.19,2,'wait_move','pop']
 };
 function reset(){
  jars.length=chests.length=foes.length=0
 }
 function spawn(e,done){
  const id=e.subtype;
  if(!types[id]||!done&&enemyLife.defeated(e))return;
  const [name,key,size,hp,idle,attack]=types[id];
  const x=e.x/16,z=e.y/16,y=sky.ground(x,z),actor=asset(key,active,x,z,size,y);
  const a={e,id,hp,actor,done,shade:shadow(active,x,z,.64),idle,attack,
   age:0,phase:'idle',timer:.64+foes.length%4*.19,x,z,y,dx:0,dz:0};
  actor.userData.name=name;actor.userData.rom=e.addr;
  // Keep the native face, shadows and animation. Apply the signals only
  // to the body, before attaching the rock, cloud and other equipment.
  a.paint=[];
  actor.traverse(m=>{
   if(!m.isMesh||!m.material.emissive||/eye|face/i.test(m.name))return;
   if(id===52)shrineTint(m,e.type?0x87bdff:0xfd6757,e.type?0x154bb9:0xcd281d);
   if(id===28)shrineTint(m,0xffcb45,0x904100);
   if(id===63)shrineTint(m,0x8dd4ff,0x06183b);
   if(id===78)shrineTint(m,0xd4e6ff,0x121b39);
   a.paint.push([m,m.material])
  });
  if(id===28||id===52){
   a.turn=id===28?120:0;a.heading=(e.type2||0)>>3&3
  }
  if(id===63)actor.visible=false;
  if(id===69){a.windTime=40/60;a.swoopTime=80/60}
  if(id===78)a.windTime=.5;
  if(id===71){
   a.timer=1;a.bolts=[];a.charge=lateFoeMotion.element(71);
   a.cloud=skyArt.cloud(0,0,0,1.05);actor.add(a.cloud);a.cloud.position.y=-.31
  }
  if(id===10)a.rock=asset('ObjRock',actor,0,0,-.8,.59);
  if(id===23){
   a.bait=asset(e.type===2?'ItemRupeeRed':'ItemRupeeBlue',active,x,z,.62,y+.19);
   actor.visible=false
  }
  if(id===27){
   a.shot=asset('ItemBomb',active,x,z,.66);
   a.shot.visible=false
  }
  a.shade.position.y=y+.036;
  if(id===52&&skyVeil.wispTicks()>0)wispReturn(a,true);
  cue(actor,idle);lateFoeMotion.init(a,actor);foes.push(a);return a
 }
 // sub_080336DC. Show the Wisp for the last twelve ticks before it
 // can touch Link. Restoring a room must not replay the return burst.
 function wispReturn(a,restoring=false){
  const ticks=skyVeil.wispTicks(),p=a.actor.position;
  a.phase=ticks>0?'gone':'idle';
  a.actor.visible=a.shade.visible=ticks<=12;
  if(ticks<=36){
   p.set(a.x,a.y+.17,a.z);a.shade.position.set(a.x,a.y+.035,a.z)
  }
  if(ticks<=24&&!restoring&&!a.returnFx)burst('chip',p.x,p.y,p.z,.46);
  a.returnFx=ticks>0&&ticks<=24;
  if(!ticks)a.turn=0
 }
 function signal(a){
  const c=a.stun>0?0x185599:a.phase==='hurt'?0xa71e06:a.phase==='wind'?
   (a.timer<.14?0x742f07:0x401607):a.id===52&&sin(20*a.age)>0?
    (a.e.type?0x5bafff:0xfe5723):a.id===28&&sin(35*a.age)>0?0xffab0b:
     a.id===63&&a.phase==='strike'&&a.ticks<12?0x318bd0:0;
  if(c===a.light)return;
  a.light=c;
  for(const [m,base] of a.paint){
   m.material=base;
   if(c)shrineTint(m,base.color.getHex(),c)
  }
 }
 function chest(e){
  const x=(e.paramC&63)+.5,z=(e.paramC>>6)+.5;
  const flags=sky.state().chests??={},o=shrineProp('chest',x,z,{open:!!flags[e.addr]});
  o.userData.rom=e.addr;o.setOpen(+!!flags[e.addr]);chests.push(o);
  if(flags[e.addr])return;
  const point=roadPoint('Open chest',x*16,z*16,function*(){
   if(flags[e.addr])return;
   point.visible=false;face(hero,o);sound(3);
   yield {duration:.42,step(t){o.setOpen(t)}};
   flags[e.addr]=true;
   const id=e.paramB&255;
   if(id===63)yield* reward(id,e.paramB>>>8);
   else{
    creditRupees((id===87?50:100));
    yield* item(id,id===88?'ItemRupeeSilver':'ItemRupeePurple')
   }
   journeyGoal()
  })
 }
 function populate(){
  if(skyCrypt.here())return;
  const records=skyROM.entities[room].filter(e=>!e.conditional);
  if(skyVeil.here())for(const e of skyROM.tileEntities[room])if(e.type===2)chest(e);
  roadEnemies.spawn(records.filter(e=>e.kind==='enemy'&&!types[e.subtype]));
  for(const e of records){
   if(e.kind==='enemy'&&types[e.subtype])spawn(e);
   if(e.kind==='object'&&e.subtype===5){
    const o=fixture('pot',e.x/16,e.y/16,e);o.templeJar=true;placeJar(o);jars.push(o)
   }
  }
 }
 function blocked(x,z){
  const at=o=>o.visible&&abs(x-o.position.x)<.5&&abs(z-o.position.z)<.5&&abs(o.position.y-sky.ground(x,z))<.55;
  return jars.some(o=>o.solid&&at(o))||chests.some(at)
 }
 function hit(a,power,kind){
  if(!a.hp||a.phase==='gone'||a.phase==='hurt'&&kind!=='gust'||!a.actor.visible||a.shellDelay>0)return false;
  if(a.id===28)return false;
  if(a.id===52&&!['arrow','boomerang','gust'].includes(kind))return false;
  const p=a.actor.position;
  if(a.rock?.visible){
   // RockChuchu_OnCollision. The shell deflects untrained sword
   // strikes. The newly exposed Chuchu has eight frames of protection.
   if(kind!=='bomb'&&!(['sword','spin','dash'].includes(kind)&&dojoRooms.learned(1))){
    sound('block');burst('chip',p.x,p.y+.54,p.z,.28);return true
   }
   a.rock.visible=false;a.shellDelay=8;burst('stone',p.x,p.y+.54,p.z,.8);sound('crack');return true
  }
  if(a.charge)a.charge.visible=false;
  a.stun=0;a.hp=Math.max(0,a.hp-power);
  if(a.hp){
   a.phase='hurt';a.timer=.32;
   const clips=a.actor.animation.clips;
   cue(a.actor,clips.damage?'damage':clips.piyo?'piyo':a.idle,null,.32);
   burst('chip',p.x,p.y+.45,p.z,.53);sound('crack');return true
  }
  if(a.done)a.done();else enemyLife.kill(a.e);
  if(a.bolts)for(const b of a.bolts)b.o.visible=false;
  a.shade.visible=false;if(a.shot)a.shot.visible=false;
  burst('enemy',p.x,p.y+.25,p.z,.93,a.actor);sound('octoDead');
  cue(a.actor,'dead',null,.41);a.actor.animation.once=a.actor.animation.hideAtEnd=true;
  itemDrops.enemy(a.e,p);return true
 }
 function strike(x,z,radius,kind){
  const blade=kind==='sword',radial=!blade;
  roadEnemies.strike(x,z,radius,radial);
  const touches=o=>{
   const p=o.position;
   return hypot(p.x-x,p.z-z)<=radius&&(!blade||inSwordReach(p.x,p.z,radius))&&onHeroLevel(sky.ground(p.x,p.z))
  };
  for(const o of jars)if(o.solid&&o.visible&&touches(o))breakJar(o,o.position.x,o.position.y,o.position.z,true);
  for(const a of foes)if(a.hp&&touches(a.actor))hit(a,radial||a.id===63&&dungeon.sanctuary?.triple?2:1,kind)
 }
 function arrow(x,z){
  for(const a of foes){
   const p=a.actor.position;
   if(a.hp&&abs(p.y-hero.position.y)<(a.id===63?1.5:1.36)&&hypot(x-p.x,z-p.z)<.57&&hit(a,2,'arrow'))return true
  }
  return false
 }
 function dash(contact){
  for(const a of foes)if(a.hp&&a.actor.visible)contact(a.actor,a.shade,()=>hit(a,1,'dash'))
 }
 function boomerang(p,seen){
  for(const a of foes){
   const q=a.actor.position;
   if(!a.hp||a.phase==='gone'||a.phase==='hurt'||a.shellDelay>0||!a.actor.visible||seen.has(a)||
      abs(sky.ground(q.x,q.z)+.77-p.y)>.55||abs(q.y-p.y)>1||hypot(q.x-p.x,q.z-p.z)>.57)continue;
   if(a.id===28){
    a.hp=0;a.fairy=14;a.actor.visible=a.shade.visible=false;
    enemyLife.kill(a.e);burst('enemy',q.x,q.y+.12,q.z,.61);sound('octoDead')
   }else if(a.id===52||a.rock?.visible)hit(a,a.hp,'boomerang');
   else{
    // Pause the exposed foe, leaving previously fired projectiles active.
    a.stun=180/60;sound('crack');burst('chip',q.x,q.y+.5,q.z,.44);
    if(a.charge)a.charge.visible=false;
    if(a.actor.animation.clips.piyo)cue(a.actor,'piyo');
    else a.actor.animation.rate=0
   }
   seen.add(a);return true
  }
  return false
 }
 // CloudPiranha_Action3 closes in under the cloud. The shadow marks
 // hit type 0x72. Only the leap (0x5a) exposes the fish.
 function sameCloud(p,h,d){
  if(d>8)return false;
  // sub_080387F0 rejects the 15/42 edges. Check the approach before
  // starting a chase so a fish cannot cross into a separate island.
  const steps=Math.ceil(d*4);
  for(let i=1;i<=steps;i++){
   const c=sky.code(p.x+(h.x-p.x)*i/steps,p.z+(h.z-p.z)*i/steps);
   if(c===15||c===42)return false
  }
  return true
 }
 function piranha(a,dt,d){
  const p=a.actor.position,h=hero.position;
  if(a.phase==='hurt'&&a.timer<=0){a.phase='strike';cue(a.actor,a.attack)}
  if(a.phase==='strike'){
   // sub_08038754 uses speed 0xc0 in the USA, Z velocity 2 and
   // BounceUpdate gravity 24/256 pixels per tick.
   const f=a.ticks+=dt*60;
   p.x+=a.dx*dt*60*.75/16;p.z+=a.dz*dt*60*.75/16;
   const up=f*(2-(f-1)*12/256)/16;
   p.y=sky.ground(p.x,p.z)+.04+Math.max(0,up);
   if(distance(p)<.78&&!a.bite&&!sky.busy()){
    a.bite=true;if(!guardIncoming(-a.dx,-a.dz))roadHurt()
   }
   if(up<=0){
    a.actor.visible=false;a.phase='idle';a.timer=128/60;cue(a.actor,a.idle);
    burst('chip',p.x,p.y,p.z,.5)
   }
  }else if(a.timer<=0&&!sky.busy()){
   const near=sameCloud(p,h,d),x=near?h.x:a.x,z=near?h.z:a.z,dist=hypot(x-p.x,z-p.z);
   if(dist>.001){a.dx=(x-p.x)/dist;a.dz=(z-p.z)/dist}
   if(near&&d<=20/16){
    a.actor.visible=true;a.phase='strike';a.ticks=0;a.bite=false;
    a.actor.rotation.y=Math.atan2(a.dx,a.dz);
    cue(a.actor,a.attack);burst('chip',p.x,p.y+.13,p.z,.46)
   }else{
    const step=Math.min(dist,dt*60*(d<=6?1:.5)/16);
    p.x+=step*a.dx;p.z+=step*a.dz
   }
   p.y=sky.ground(p.x,p.z)+.04
  }
  a.shade.position.set(p.x,sky.ground(p.x,p.z)+.035,p.z)
 }
 function dismount(a){
  const p=a.actor.position;
  a.cloud.visible=a.charge.visible=false;a.phase='grounded';a.timer=0;
  signal(a);
  lateFoeMotion.sky(a);
  burst('chip',p.x,p.y,p.z,.8);sound('crack');cue(a.actor,a.idle)
 }
 // Lakitu aims once at the start of each throw. The optional second
 // bolt has its own heading and lifetime, even after the rider falls.
 function lakitu(a,dt,d){
  const p=a.actor.position,h=hero.position;
  p.y=sky.ground(p.x,p.z)+.6+.12*sin(4*a.age);
  if(a.phase==='idle'){
   if(d<=40/16||abs(h.x-p.x)>7||abs(h.z-p.z)>5||sky.busy()){a.timer=1;return}
   face(a.actor,hero);
   if(a.timer>1e-8)return;
   a.follow=false
  }else if(a.phase==='strike'||a.phase==='hurt'){
   if(a.timer>1e-8)return;
   if(!a.follow||a.phase==='hurt'){
    a.phase='idle';a.timer=3;cue(a.actor,a.idle);return
   }
  }else if(a.phase==='wind'){
   const k=Math.min(1,1-a.timer/.39);
   a.charge.visible=true;a.charge.position.set(p.x+.5*a.dx,p.y+.5,p.z+.5*a.dz);
   a.charge.scale.setScalar(.23+.75*k);a.charge.rotation.y=16*a.age;
   if(a.timer>1e-8)return;
   let b=a.bolts.find(v=>!v.o.visible);
   if(!b){b={o:lateFoeMotion.element(71)};a.bolts.push(b)}
   // gUnk_080D0154. North, east, south, west in room pixels.
   const [x,z]=[[0,-18],[18,0],[0,8],[-18,0]][Math.round((pi-a.actor.rotation.y)*2/pi)&3];
   b.o.position.set(p.x+x/16,p.y,p.z+z/16);
   b.dx=a.dx;b.dz=a.dz;b.life=180;b.o.visible=true;
   a.charge.visible=false;sound('spit');
   a.follow=!a.follow&&gameRandom()<.5;
   a.phase='strike';a.timer=a.swoopTime=(a.follow?15:30)/60;cue(a.actor,'attack_ed',null,a.timer);return
  }else return;
  const angle=Math.round(Math.atan2(h.x-p.x,h.z-p.z)*16/pi)*pi/16;
  a.actor.rotation.y=angle;a.dx=sin(angle);a.dz=cos(angle);
  a.phase='wind';a.timer=.39;cue(a.actor,a.attack,null,.39)
 }
 function lightning(b,dt){
  if(!b.o.visible)return;
  // Projectile 0x12, speed 0x80. Keep the bolt at its release level.
  const p=b.o.position,ticks=dt*60;
  p.x+=b.dx*ticks/32;p.z+=b.dz*ticks/32;
  b.o.rotation.y+=dt*13;b.life-=ticks;
  if(b.life<=1e-8||p.x<0||p.z<0||p.x>=W||p.z>=H||sky.ground(p.x,p.z)>p.y||
    !sky.open(p.x,p.z)&&![15,42].includes(sky.code(p.x,p.z))){
   b.o.visible=false;burst('chip',p.x,p.y,p.z,.3);return
  }
  if(!sky.busy()&&distance(p)<.58&&abs(p.y-hero.position.y-.55)<.68){
   b.o.visible=false;
   if(!guardIncoming(-b.dx,-b.dz,true))roadHurt()
  }
 }
 function projectile(a,dt){
  const o=a.shot;if(!o?.visible)return;
  const p=o.position,t=a.elapsed+=dt;
  p.lerpVectors(a.start,a.end,Math.min(1,t/.87));p.y+=1.36*sin(pi*Math.min(1,t/.87));
  o.rotation.x=t*8;
  o.scale.setScalar(a.bombSize*(1+.13*Math.max(0,sin(t*37))));
  if(t>=.87){
   o.visible=false;burst('stone',p.x,p.y+.2,p.z,1);
   if(!sky.busy()&&distance(p)<1.05&&abs(p.y-hero.position.y)<.64)roadHurt()
  }
 }
 // Wisp_OnGrabbed skips resistance. Takkuri, Ghini and Lakitu shake
 // for 0x3c points first. Lakitu loses its cloud at that point.
 function drawIn(a,dt,onDetached){
  const o=a.actor,p=o.position,h=hero.position,angle=hero.rotation.y,
   dx=p.x-h.x,dz=p.z-h.z,u=sin(angle),v=cos(angle),forward=dx*u+dz*v;
  function reachable(){
   if(!gustShot.available()||!o.visible||tiny||forward<-.05||forward>gust.range||
     abs(dx*v-dz*u)>.68+.19*forward||abs(sky.ground(p.x,p.z)-h.y)>.65)return false;
   const steps=Math.ceil(4*hypot(dx,dz));
   for(let j=1;j<steps;j++){
    const x=h.x+dx*j/steps,z=h.z+dz*j/steps;
    if(!sky.open(x,z)&&!sky.depth(x,z))return false
   }
   return true
  }
  if(!reachable()){
   if(a.pull){o.rotation.z=0;delete a.pull}
   return false
  }
  const s=a.pull??={resistance:a.id===52?0:60,speed:0},ticks=dt*60,
   power=gust.charge>=4?3:gust.charge>=2?2:1;
  if(s.resistance>0){
   s.resistance-=power*ticks;
   o.rotation.z=.09*cos(Math.floor(s.resistance)*pi/2);
   if(s.resistance>0)return true;
   o.rotation.z=0;
   if(onDetached){delete a.pull;onDetached();return true}
  }
  // physics.c sub_0806F3E4, mouth offsets from gUnk_08126EE4.
  const [ox,oz]=[[0,-32],[22,-6],[0,12],[-22,-6]][Math.round((pi-angle)*2/pi)&3];
  // When the foe is already inside the mouth reach, centre it on
  // the ray instead of pushing it back through the wall behind it.
  const reach=Math.min(1,Math.max(0,forward)*16/(ox*u+oz*v));
  const x=reach*ox/16-dx,z=reach*oz/16-dz;
  s.speed=Math.min(5,s.speed+.25*power*ticks);
  const f=Math.min(1,s.speed*ticks/(16*hypot(x,z)||1));
  p.x+=x*f;p.z+=z*f;p.y+=(h.y+.49-p.y)*f;
  a.shade.position.set(p.x,sky.ground(p.x,p.z)+.035,p.z);
  if(abs(x*(1-f))<.25&&abs(z*(1-f))<.25){
   delete a.pull;hit(a,a.hp,'gust')
  }
  return true
 }
 // Spark turns at walls. The Wisp picks a direction and a timer
 // together from the same random byte (gUnk_080CEBA4).
 const cardinals=[[0,-1],[1,0],[0,1],[-1,0]],wispTimes=[30,45,60,75,1,90,105,120];
 function patrol(a,dt){
  const spark=a.id===28,p=a.actor.position;
  if(a.turn<=0){
   if(spark){a.heading=(a.heading+(a.e.type?3:1))&3;a.turn=120}
   else{
    const r=Math.floor(gameRandom()*256);
    a.turn=wispTimes[(r>>4)&7];a.heading=(r>>2)&3
   }
  }
  const [dx,dz]=cardinals[a.heading],step=dt*60/(spark?16:32);
  // The Spark starts exactly on the west wall at (208,88). Give
  // the mesh room to clear the edge while following the legal lane.
  let x=p.x+dx*step,z=p.z+dz*step;
  if(spark){
   const side=!sky.open(x-.36*dz,z-.36*dx)?1:!sky.open(x+.36*dz,z+.36*dx)?-1:0;
   x+=side*step*dz;z+=side*step*dx
  }
  if(sky.open(x,z)&&(!spark||sky.open(x+.36*dx,z+.36*dz))&&!sky.crosses(p.x,p.z,x,z)){
   p.x=x;p.z=z;a.turn-=dt*60
  }else if(spark){
   a.heading=(a.heading+(a.e.type?1:3))&3;a.turn=120
  }else a.heading=(a.heading+2)&3;
  const floor=sky.ground(p.x,p.z);
  p.y=floor+.17+.08*sin(6*a.age);a.shade.position.set(p.x,floor+.035,p.z);
  lateFoeMotion.sky(a);
  if(spark&&distance(p)<.69&&!sky.busy()&&onHeroLevel(floor)&&!guardIncoming(-dx,-dz))roadHurt()
 }
 function update(dt){
  for(const a of foes){
   if(a.fairy>0&&(a.fairy-=dt*60)<=1e-8){
    a.fairy=0;itemDrops.spawn(0x60,a.actor.position.x,a.actor.position.z-.25,1)
   }
   if(!a.hp||sequence)continue;
   if(a.shellDelay>0)a.shellDelay=Math.max(0,a.shellDelay-dt*60);
   if(a.bolts)for(const b of a.bolts)lightning(b,dt);
   projectile(a,dt);
   const p=a.actor.position,h=hero.position,d=distance(p),id=a.id;
   signal(a);
   if(a.stun>0){
    a.stun-=dt;
    if(a.stun<=1e-8){
     a.stun=0;cue(a.actor,a.phase==='strike'||a.phase==='wind'?a.attack:a.idle)
    }
    continue
   }
   if(id===71){
    if(!a.cloud.visible){
     p.y=Math.max(sky.ground(p.x,p.z)+.04,p.y-2.7*dt);
     if(a.phase==='hurt'&&(a.timer-=dt)<=0){a.phase='grounded';cue(a.actor,a.idle)}
     continue
    }
    if(drawIn(a,dt,()=>dismount(a))){a.charge.visible=false;continue}
    a.age+=dt;a.timer-=dt;
    lakitu(a,dt,d);lateFoeMotion.sky(a);continue
   }
   const airborne=[27,69,78].includes(id);
   a.age+=dt;a.timer-=dt;
   if(id===63){piranha(a,dt,d);lateFoeMotion.sky(a);continue}
   if(id===52&&a.phase==='gone'){wispReturn(a);continue}
   if((id===52||id===69||id===78)&&drawIn(a,dt))continue;
   if(id===52&&d<.71&&!hurt&&!rolling&&abs(sky.ground(p.x,p.z)-h.y)<.55){
    skyVeil.curse();burst('chip',p.x,p.y+.31,p.z,.75);sound('linkHurt');
    wispReturn(a);
    continue
   }
   if(id===28||id===52){patrol(a,dt);continue}
   if(a.bait?.visible){
    a.bait.rotation.y+=dt*2;
    if(d>2.25)continue;
    a.actor.visible=true;a.bait.visible=false;a.timer=0
   }
   if(a.phase==='retreat'){
    const dx=a.x-p.x,dz=a.z-p.z,step=dt*60*1.5/16,len=hypot(dx,dz);
    if(len<=step){p.x=a.x;p.z=a.z;a.phase='idle';a.timer=1.18}
    else{p.x+=dx*step/len;p.z+=dz*step/len}
   }else if(a.phase==='idle'&&a.timer<=0&&d>.01&&!sky.busy()&&
     (id===69?abs(h.x-p.x)<=8.5&&h.z-p.z>.5&&h.z-p.z<=5:d<5.4)){
    face(a.actor,hero);a.dx=(h.x-p.x)/d;a.dz=(h.z-p.z)/d;
    a.phase='wind';a.timer=a.windTime??.39;cue(a.actor,a.attack)
   }else if(a.phase==='wind'&&a.timer<=0){
    a.phase='strike';a.timer=a.swoopTime??.73;
    if(a.shot){
     a.shot.visible=true;a.start=p.clone();a.start.y+=.41;
     a.end=h.clone();a.bombSize??=a.shot.scale.x;a.elapsed=0;projectile(a,0)
    }
   }else if(a.phase==='strike'){
    // Takkuri corrects course every eight ticks during the dive.
    if(id===69&&d>.8&&Math.floor(a.timer*60/8)!==Math.floor((a.timer+dt)*60/8)){
     const turn=Math.atan2(a.dz*(h.x-p.x)-a.dx*(h.z-p.z),a.dx*(h.x-p.x)+a.dz*(h.z-p.z));
     a.actor.rotation.y+=Math.max(-pi/16,Math.min(pi/16,turn));
     a.dx=sin(a.actor.rotation.y);a.dz=cos(a.actor.rotation.y)
    }
    const step=dt*(id===69?0x1c0*60/4096:id===78?60/16:5.7);
    const dx=a.dx*step,dz=a.dz*step;
    const u=p.x+dx,v=p.z+dz;
    if(!a.shot&&u>.3&&u<W-.3&&v>.3&&v<H-.3&&(airborne||sky.open(u,v)&&!sky.crosses(p.x,p.z,u,v))){
     p.x=u;p.z=v
    }
    if(!a.shot&&!sky.busy()&&distance(p)<.79&&abs(sky.ground(p.x,p.z)-h.y)<.55){
     if(!guardIncoming(-a.dx,-a.dz)){
      // Only ordinary Takkuri make loose Rupees. The key-stealing
      // birds are separate scripted objects in skyValley.
      if(id===69&&!hurt&&!rolling&&!flippers.diving){
       itemDrops.stealRupees();a.phase='retreat';
       a.actor.rotation.y=Math.atan2(a.x-p.x,a.z-p.z);cue(a.actor,a.idle)
      }
      if(id===23&&!hurt&&!rolling){
       const amount=[1,5,20][a.e.type]??1;
       dungeon.rupees=Math.max(0,(dungeon.rupees||0)-amount);hud();sound('block')
      }else if(id!==23)roadHurt()
     }
     a.timer=0
    }
   }
   if(a.timer<=0&&['strike','hurt'].includes(a.phase)){
    a.phase='idle';a.timer=1.18;cue(a.actor,a.idle)
   }
   if(a.phase==='idle'&&airborne&&d>5){
    const step=Math.min(1,dt*1.6);p.x+=(a.x-p.x)*step;p.z+=(a.z-p.z)*step
   }
   const y=sky.ground(p.x,p.z);
   const lift=a.phase==='wind'?.4*sin(a.timer*pi/(a.windTime??.39)):0;
   const leap=id===10&&a.phase==='strike'?.74*sin(a.timer*pi/.73):0;
   p.y=y+.04+(airborne?.55+.15*sin(a.age*4):0)+lift+leap;
   a.shade.position.set(p.x,y+.035,p.z);
   lateFoeMotion.sky(a)
  }
 }
 return {populate,reset,spawn,blocked,strike,dash,arrow,boomerang,update,foes,chests,jars}
})();
