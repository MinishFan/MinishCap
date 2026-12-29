'use strict';
// Combat shutters observe only their own entity list. Skulls and roaming
// enemies keep the normal per-life defeat policy across room transitions.
const fortEnemies=(()=>{
 const actors=[],shots=[],torches=[],skulls=[];
 const splitMeshes=new WeakMap();
 const fights={fort0:27,fort16:39,fort19:42,fort23:48,fort35:66};
 const models={
  13:['Moldorm','EnemyTail',.78,3],26:['Wallmaster','PanelPanelFallMaster',1.18,3],
  28:['Spark','EnemySpark',.68,1],35:['Floormaster','PanelPanelFallMaster',.94,2],
  39:['Wizzrobe','EnemyWizzrobe',1.43,3],66:['Stalfos','EnemyStalfosGreen',1.4,2],
  67:['Flying Skull','ObjSkullStone',.69,1]
 };
 let wave,movingHand,boomerang,throwPose=false;
 // Stockwell sells the regular Boomerang as soon as the wallet is bought.
 // Share its flight with the road back to the woods and up Mt. Crenel.
 function canThrow(){
  if(!dungeon.town?.boomerang||flippers.swimming)return false;
  if(temple.here())return !inLily()&&room!=='h96_14';
  if(room==='h22_0'||room==='h51_4'||room==='h8_2'||room==='h25_1')return !tiny;
  if(palace.here())return !tiny&&!gyorg.here();
  // The town and Castor caves use Minish-scale combat.
  if(tiny)return terrain?.area===98&&townRoute.macro()||room==='castorMinish2'||room==='h17_2';
  if(fortRoute.here())return !mazaal.here();
  return onCrenelRoad()&&!townCucco.playing&&(
   Object.hasOwn(crenelROM.rooms,room)||bombCaves.interior(room)||wildRoute.outside(room)||
   ['woods','south','center','east','field','returnTown'].includes(room)||
   room==='h35_0'&&!townPeople.carryingStock)
 }
 function reset(){
  for(const s of skulls)s.o.geometry.dispose();
  skulls.length=0;
  torches.length=0;
  wave=boomerang=null;throwPose=false;actors.length=shots.length=0
 }
 const living=id=>[...roadEnemies.enemies,...windCombat.targets.filter(e=>e.id!==43),...actors].filter(e=>e.id===id&&e.hp).length;
 const cleared=()=>!!wave&&wave.every(e=>enemyLife.defeated(e));
 function create(e){
  const id=e.subtype;
  if(e.kind==='enemy'&&id===73){
   const x=(e.y&63)+.5,z=(e.y>>6&63)+.5;
   const o=group(active,x,groundHeight(x,z)+.79,z);
   shrineFire(o,0,0,0,.81);torches.push({o,p:o.position,time:1.34+.5*torches.length});return
  }
  if(e.kind!=='enemy'||!models[id]||enemyLife.defeated(e))return;
  const [name,key,size,hp]=models[id];
  const x=e.x/16,z=e.y/16,h=groundHeight(x,z);
  const o=asset(key,active,x,z,size,h+.03),shade=shadow(active,x,z,.41);
  o.userData.rom=e.addr;o.userData.name=name;
  const a={o,shade,id,hp,e,p:o.position,home:o.position.clone(),mode:'idle',age:0,time:.41+.09*actors.length,hit:0};
  a.air=0;actors.push(a);
  if(id===67&&!e.type){
   registerRock((z|0)*W+(x|0),o);o.userData.skull=a;o.userData.name='Lift skull'
  }
  if(id===26){a.o.visible=a.shade.visible=false;a.time=2.3}
  if(id===28){
   const dir=(e.type2&31)*pi/16;
   a.dx=Math.round(sin(dir));a.dz=-Math.round(cos(dir));a.time=2
  }
  if(id===39)cue(o,'popup',null,.51);
  if(id===13){a.trail=[];a.tail=[.63,.48,.36].map(d=>asset('EnemyTail',active,x,z,d,h+.06))}
  earlyEnemyMotion.bind(o,a)
 }
 function spawn(rows,append=false){
  roadEnemies.spawn(rows,append);windCombat.fortressWave(rows);
  for(const e of rows)create(e)
 }
 function checkWave(){
  const s=dungeon.fort;
  if(wave||!fights[room]&&room!=='fort25'||s.flags[fights[room]])return;
  if(room==='fort0'&&!s.flags[26]||['fort16','fort23','fort35'].includes(room)&&!s.engaged[room])return;
  wave=Object.values(fortROM.conditional[room]).flat().filter(e=>e.kind==='enemy');
  if(room==='fort25')wave=wave.filter(e=>!s.flags[e.x===48?53:56]);
  spawn(wave,true)
 }
 function populate(){
  flames.outdoorPacci.install({open:()=>false});
  spawn(fortROM.entities[room]);checkWave()
 }
 function blocked(x,z){
  return actors.some(a=>a.id===67&&a.hp&&!a.carry&&a.mode==='idle'&&
   !(movingHand&&movingHand.e.x===a.e.x&&movingHand.e.y===a.e.y)&&abs(x-a.p.x)<.45&&abs(z-a.p.z)<.45)
 }
 function crack(a,p=a.p){
  if(!a.hp)return;
  a.hp=0;a.o.visible=a.shade.visible=false;roomRocks.delete(a.o.userData.rockCell);
  if(a.e.type)enemyLife.kill(a.e);
  burst('stone',p.x,p.y+.13,p.z,.68);sound('crack');
  if(a.e.type2)itemDrops.spawn(a.e.type2&255,p.x,p.z);
  else itemDrops.spawn(itemDrops.roll(19),p.x,p.z)
 }
 function damage(a,n,thrown=false){
  if(!a.hp||a.hit||a.carry||a.id===28&&!thrown)return;
  if(a.id===67)return crack(a);
  if(a.headless)n=a.hp;
  a.hp=Math.max(0,a.hp-n);a.hit=.29;
  const {p,o}=a;
  if(a.hp){
   if(a.id===66)cue(o,'damage_f',null,.29);
   if(a.id===13)cue(o,'damage01',null,.29);
   if(a.id===35||a.id===26)cue(o,'damage',null,.29);
   burst('chip',p.x,p.y+.46,p.z,.31);sound('crack');return
  }
  enemyLife.kill(a.e);a.shade.visible=false;
  for(const seg of a.tail||[])seg.visible=false;
  if(a.id===39)cue(o,'vanish_st',null,.38);
  else cue(o,a.id===66?'dead_f':a.id===13?'dead01':'dead',null,.43);
  o.animation.once=true;o.animation.hideAtEnd=true;
  burst('enemy',p.x,p.y+.26,p.z,.82,o);sound('octoDead');
  // Spark_OnCollision accepts only 0x14, then releases a Fairy after
  // the 14-frame burst. Never sample the ordinary enemy drop table.
  if(a.id===28)a.fairy=14;
  else itemDrops.enemy(a.e,p)
 }
 function throwBoomerang(){
  if(!canThrow()||boomerang||sequence||slash||rolling||windCap.active||gust.active||
     heldStone||rockBusy()||roadItems.holding||roadItems.charging||roadItems.spinning||
     windCombat.aiming||flames.casting||!$('shade').hidden)return;
  const p=hero.position,angle=hero.rotation.y,magic=dungeon.town.magicBoomerang;
  const o=asset('ItemBoomerang',active,p.x,p.z,.72,p.y+.73);
  o.rotation.x=-pi/2;
  boomerang={o,dx:sin(angle),dz:cos(angle),steering:magic&&!!keys.u,plane:palace.here()?palace.layer():0,
   heading:Math.round((pi-angle)*16/pi)*4,time:magic?60:30,speed:magic?2.5:2,seen:new Set()};
  throwPose=true;cue(hero,'throw',null,.27);sound('throwStone')
 }
 // PlayerItemBoomerang_Action2 stores a 32-way bearing with a quarter
 // step per tick. Releasing the item ends steering for this entire throw.
 function releaseBoomerang(){if(boomerang)boomerang.steering=false}
 function steer(b,ticks){
  if(!keys.u){releaseBoomerang();return}
  const x=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),
        z=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0);
  if(!x&&!z)return;
  const desired=Math.round(Math.atan2(x,-z)*16/pi)&31;
  const difference=(desired-(Math.floor(b.heading/4)&31))&31;
  if(!difference)return;
  b.heading=(b.heading+128+(difference<=16?ticks:-ticks))%128;
  const angle=Math.floor(b.heading/4)*pi/16;
  b.dx=sin(angle);b.dz=-cos(angle)
 }
 function fly(dt){
  const b=boomerang,p=b.o.position,q=hero.position;
  b.o.rotation.z-=dt*24;
  // PlayerItemBoomerang uses Q8.8 speed in pixels / tick. The last
  // twelve outgoing ticks slow the throw. Return to Link's current hand.
  for(let left=dt*60;left>0;left--){
   const ticks=Math.min(1,left);
   if(b.time>0){
    if(b.steering)steer(b,ticks);
    b.time-=ticks;
    if(b.time<12)b.speed-=ticks/16;
    const x=p.x+ticks*b.dx*b.speed/16,z=p.z+ticks*b.dz*b.speed/16;
    // Keep the launch plane over Palace walkways. The low fixed
    // blocks in front of the crystal in room 21 let the throw pass.
    const wall=b.plane?palace.code(x,z,b.plane)===15&&!palacePuzzles.crystalLane(x,z)
                      :groundCodes[(z|0)*W+(x|0)]===15;
    if(x<=0||z<=0||x>=W||z>=H||wall||
       groundHeight(x,z)>p.y-.18||fortRoute.here()&&fortRoute.blocked(x,z)){b.time=0;continue}
    p.x=x;p.z=z
   }else{
    const d=hypot(q.x-p.x,q.z-p.z);
    if(d<.4){b.o.removeFromParent();boomerang=null;return}
    b.speed=Math.min(2.5,b.speed+ticks/32);
    const step=ticks*b.speed/16/d;
    p.x+=(q.x-p.x)*step;p.z+=(q.z-p.z)*step;p.y+=(q.y+.73-p.y)*step
   }
   if(b.plane){
    if(palacePuzzles.boomerang(p,b.seen)||palaceEnemies.boomerang(p,b.seen))b.time=0;
    continue
   }
   if(room==='h8_2'||room==='h51_4'){
    if(skyActors.boomerang(p,b.seen))b.time=0;
    continue
   }
   if(!fortRoute.here()){
    if(windCombat.boomerang(p,b.seen)||roadEnemies.boomerang(p,b.seen)||
       (temple.here()?templeEnemies.boomerang(p,b.seen):bombCaves.boomerang(p)))b.time=0;
    continue
   }
   for(const a of actors){
    if(!a.hp||!a.o.visible||b.seen.has(a)||abs(a.p.y+.56-p.y)>.8||
       abs(groundHeight(a.p.x,a.p.z)+.77-p.y)>.55||hypot(a.p.x-p.x,a.p.z-p.z)>.53)continue;
    if(a.id===28)damage(a,1,true);
    else if([26,35,39,66].includes(a.id))a.stun=3;
    else continue;
    b.seen.add(a);b.time=0
   }
  }
 }
 function strike(x,z,radius,kind){
  if(tiny||sequence)return;
  for(const a of actors){
   if(!a.hp||a.carry||!a.o.visible||a.p.y-groundHeight(x,z)>1.3||abs(groundHeight(x,z)-groundHeight(a.p.x,a.p.z))>.55)continue;
   if(hypot(a.p.x-x,a.p.z-z)>radius||kind==='sword'&&!inSwordReach(a.p.x,a.p.z,radius))continue;
   damage(a,kind==='sword'?1:2)
  }
 }
 function dash(contact){
  for(const a of actors){
   if(!a.hp||a.hit||a.carry||a.id===67&&!a.e.type)continue;
   contact(a.o,a.shade,()=>{
    const hp=a.hp;damage(a,1);return a.hp<hp
   })
  }
 }
 function arrow(x,y,z){
  for(const a of actors){
   if(!a.hp||a.carry||!a.o.visible||abs(a.p.y+.67-y)>1.03||hypot(a.p.x-x,a.p.z-z)>.49||
      abs(groundHeight(a.p.x,a.p.z)+.87-y)>.55)continue;
   damage(a,2);return true
  }
  return false
 }
 function contact(p,r,missile=false){
  if(tiny||hurt||rolling||distance(p)>r)return false;
  if(!onHeroLevel(missile?p.y-.71:groundHeight(p.x,p.z)))return false;
  if(!guardIncoming(p.x-hero.position.x,p.z-hero.position.z,missile))roadHurt();
  return true
 }
 function aimAt(a){
  const angle=Math.atan2(hero.position.x-a.p.x,hero.position.z-a.p.z);
  a.o.rotation.y=angle;a.dx=sin(angle);a.dz=cos(angle)
 }
 function move(a,dist){
  const x=a.p.x+dist*a.dx,z=a.p.z+dist*a.dz;
  // In fort19 a hand and a skull share one USA spawn. Let the hand
  // leave its starting tile without changing the solid skull for Link.
  if(a.id===35&&abs(a.p.x-a.home.x)<.45&&abs(a.p.z-a.home.z)<.45)movingHand=a;
  const clear=valid(x,z);movingHand=null;
  if(!clear||abs(groundHeight(x,z)-groundHeight(a.p.x,a.p.z))>.56)return false;
  a.p.x=x;a.p.z=z;return true
 }
 function next(a,mode,time,clip){
  a.mode=mode;a.age=0;a.time=time;
  if(clip)cue(a.o,clip,null,time)
 }
 function skull(a,d,dt){
  if(a.mode==='idle'){
   if(!a.e.type||tiny||d>3)return;
   if(a.e.type>1){
    a.o.visible=false;a.id=66;a.hp=2;
    a.o=asset('EnemyStalfosGreen',active,a.p.x,a.p.z,1.43,a.p.y);a.p=a.o.position;
    a.o.userData.rom=a.e.addr;earlyEnemyMotion.bind(a.o,a);next(a,'idle',.6,'jump_ed');return
   }
   next(a,'shake',.5)
  }else if(a.mode==='shake'){
   a.o.rotation.z=.21*sin(94*a.age);
   if(a.time<=0){a.o.rotation.z=0;aimAt(a);next(a,'rise',16/60)}
  }else if(a.mode==='rise'){
   a.air=Math.min(.57,a.age*5.7);
   if(a.time<=0)next(a,'fly',1.33)
  }else if(a.mode==='fly'){
   a.o.rotation.x+=dt*6;
   if(!move(a,dt*6.65)||contact(a.p,.75)||a.time<=0)crack(a)
  }
 }
 function fire(a,magic){
  const p=a.p;
  aimAt(a);
  const o=asset(magic?'ObjBlueQuartz':'ObjStalfosBoneWeapon',active,p.x,p.z,magic?.51:.43,p.y+.67);
  if(magic)o.traverse(k=>{if(k.isMesh)shrineTint(k,0xc0eaff,0x307ded)});
  shots.push({o,dx:a.dx,dz:a.dz,age:0,magic})
 }
 function missiles(dt){
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i],p=s.o.position;
   p.x+=dt*s.dx*5;p.z+=dt*s.dz*5;s.o.rotation.z+=dt*9;s.age+=dt;
   if(s.age<2.2&&!contact(p,.62,true)&&p.x>0&&p.x<W&&p.z>0&&p.z<H&&groundCodes[(p.z|0)*W+(p.x|0)]!==15)continue;
   burst('chip',p.x,p.y,p.z,.22);s.o.removeFromParent();shots.splice(i,1)
  }
 }
 // The LA chin mesh contains both the weighted skull and the feet.
 // Split by joint, keeping the rest of the living rig and every other
 // Stalfos on the shared, unmodified model.
 function disarm(a,suck){
  if(a.headless)return;
  const m=a.o.getObjectByName('chin_low__MI_body'),src=m.geometry;
  if(!splitMeshes.has(src)){
   const head=[],feet=[],skin=src.attributes.skinIndex;
   for(let i=0;i<src.index.count;i+=3){
    const first=src.index.getX(i),name=m.skeleton.bones[skin.getX(first)].name;
    (name==='head'||name==='chin'?head:feet).push(first,src.index.getX(i+1),src.index.getX(i+2))
   }
   const body=src.clone();body.setIndex(feet);splitMeshes.set(src,{body,head})
  }
  const {body,head}=splitMeshes.get(src),geo=src.clone(),points=geo.attributes.position;
  geo.setIndex(head);
  const bounds=new T.Box3(),pt=new V();
  // SkinnedMesh.updateMatrixWorld refreshes bindMatrixInverse even
  // when a tick runs before the first render (or between two renders).
  a.o.updateMatrixWorld(true);
  for(const i of new Set(head)){
   m.getVertexPosition(i,pt);pt.applyMatrix4(m.matrixWorld);active.worldToLocal(pt);
   bounds.expandByPoint(pt);points.setXYZ(i,pt.x,pt.y,pt.z)
  }
  const from=bounds.getCenter(new V());geo.translate(-from.x,-from.y,-from.z);
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const o=new T.Mesh(geo,m.material);o.name='Stalfos skull';o.position.copy(from);o.castShadow=true;active.add(o);
  skulls.push({o,from,suck,age:0});
  m.geometry=body;a.headless=true;a.air=0;a.stun=0;
  // Stalfos_OnCollision (0x9d) and Stalfos_SubAction2 both enter
  // action 9 for 10 + 90 ticks. Row 0x47 then dies to one slash.
  next(a,'lost',100/60,'damage_f');sound('crack')
 }
 function looseSkulls(dt){
  for(let i=skulls.length-1;i>=0;i--){
   const s=skulls[i],p=s.o.position,t=Math.min(1,s.age+=dt/.43);
   const target=s.suck?hero.position:s.from;
   p.lerpVectors(s.from,target,t);
   p.y+=s.suck?.62*t:1.55*sin(t*pi)-.92*t;
   s.o.rotation.x=t*2*pi;
   if(s.suck)s.o.scale.setScalar(1-.94*t);
   if(t<1)continue;
   if(!s.suck)burst('stone',p.x,p.y,p.z,.47);
   s.o.removeFromParent();s.o.geometry.dispose();skulls.splice(i,1)
  }
 }
 function cane(x,z,floor){
  for(const a of actors){
   if(a.id!==66||!a.hp||a.headless||a.air>.5||hypot(a.p.x-x,a.p.z-z)>.56||
      abs(groundHeight(a.p.x,a.p.z)-floor)>.55)continue;
   disarm(a,false);return true
  }
  return false
 }
 function pulling(a,d){
  const p=hero.position,dx=a.p.x-p.x,dz=a.p.z-p.z,angle=hero.rotation.y;
  if(!gust.active||a.air>.5||d>4.5||dx*sin(angle)+dz*cos(angle)<d*.88||
     !onHeroLevel(groundHeight(a.p.x,a.p.z)))return false;
  for(let n=.25;n<d;n+=.25){
   const x=p.x+dx*n/d,z=p.z+dz*n/d;
   if(groundCodes[(z|0)*W+(x|0)]===15||fortRoute.blocked(x,z))return false
  }
  return true
 }
 function skeleton(a,d,dt){
  if(a.headless){
   if(a.time<=0){
    aimAt(a);a.dx*=-1;a.dz*=-1;next(a,'flee',1,'run')
   }
   if(a.mode==='flee'&&!move(a,dt*.875*60/16))a.time=0;
   return
  }
  if(pulling(a,d)){
   a.suction=(a.suction||0)+dt*60;
   if(a.suction>=90)disarm(a,true);
   return
  }
  a.suction=0;
  // sub_08039758 separates blue jumping Stalfos (within 36 pixels)
  // from red bone throwers (72 pixels). A skull awakens as a jumper.
  const ranged=a.e.subtype===66&&a.e.type!==0;
  if(a.mode==='idle'){
   aimAt(a);
   if(d<=(ranged?72:36)/16&&a.time<=0)next(a,'wind',.32,'jump_st');
   else if(d>2&&d<6)move(a,dt*.81)
  }else if(a.mode==='wind'&&a.time<=0){
   if(ranged){fire(a,false);next(a,'idle',1.85,'jump_ed')}
   else{aimAt(a);next(a,'leap',.55,'jump_lp')}
  }else if(a.mode==='leap'){
   a.air=Math.max(0,1.04*sin(pi*a.age/.55));move(a,dt*4.18);
   if(a.time<=0){contact(a.p,1.06);next(a,'idle',1.28,'jump_ed')}
  }
 }
 function wizard(a,d){
  if(a.time>0)return;
  if(a.mode==='idle'){aimAt(a);next(a,'cast',.59,'shot')}
  else if(a.mode==='cast'){fire(a,true);next(a,'spent',1.1,'wait')}
  else if(a.mode==='spent')next(a,'hide',.31,'vanish_st');
  else if(a.mode==='hide'){a.o.visible=a.shade.visible=false;next(a,'gone',.77)}
  else{
   a.o.visible=a.shade.visible=true;next(a,'idle',.81,'popup')
  }
 }
 function* grabbed(a){
  stopRoll();cue(hero,'dmg_air');sound('linkHurt');
  cue(a.o,'fly_return',null,.74);
  const y=hero.position.y;
  yield {duration:.74,step(t){hero.position.y=y+4*t*t;a.p.y=hero.position.y+.66}};
  release(hero);yield* fortRoute.go('fort33',120,152,1,false)
 }
 function hand(a,d,dt){
  const high=a.id===26;
  if(a.mode==='idle'){
   if(!high){
    aimAt(a);move(a,dt*.94);
    if(d>3.3)return
   }
   if(a.time<=0){
    a.o.visible=a.shade.visible=true;
    if(high){a.p.copy(hero.position);a.air=3.72}
    aimAt(a);next(a,'warning',.83,'fly_attack_sign')
   }
  }else if(a.mode==='warning'&&a.time<=0){
   if(!high)aimAt(a);next(a,'grab',.52,'fly_attack')
  }else if(a.mode==='grab'){
   if(high)a.air=3.72*Math.max(0,1-a.age/.52);
   else move(a,dt*4.3);
   if(d<.71&&!hurt&&!rolling&&!tiny&&a.air<.5&&onHeroLevel(groundHeight(a.p.x,a.p.z))&&!guardIncoming(a.p.x-hero.position.x,a.p.z-hero.position.z)){
    begin(grabbed(a));return
   }
   if(a.time<=0){a.air=0;next(a,'miss',1.16,'wait')}
  }else if(a.mode==='miss'&&a.time<=0){
   if(high)a.o.visible=a.shade.visible=false;
   next(a,'idle',high?1.8:1.04)
  }
 }
 function patrol(a,d,dt){
  const worm=a.id===13;
  if(!a.dx&&!a.dz||worm&&a.time<=0){
   if(worm&&d<4)aimAt(a);
   else{a.dx=1;a.dz=0}
   a.time=1.28
  }
  const wall=!move(a,dt*(worm?2.54:60/16));
  if(wall||!worm&&a.time<=0){
   // Spark tracks the left or right edge according to its USA subtype.
   const dx=a.dx,turn=worm||!!a.e.type===wall?1:-1;
   a.dx=-a.dz*turn;a.dz=dx*turn;a.time=2
  }
  a.o.rotation.y=Math.atan2(a.dx,a.dz);
  if(worm){
   const tr=a.trail;
   if(!tr.length||tr[0].distanceTo(a.p)>.087)tr.unshift(a.p.clone());
   if(tr.length>24)tr.pop();
   a.tail.forEach((v,i)=>{v.position.copy(tr[Math.min(tr.length-1,(i+1)*6)]);v.rotation.y=a.o.rotation.y})
  }else a.air=.22+.08*sin(time*6);
  contact(a.p,.75)
 }
 function boomerangFrame(dt){
  if(hero.animation.name!=='throw'||!hero.animation.cue)throwPose=false;
  if(boomerang)fly(dt);
 }
 function update(dt){
  checkWave();
  flames.outdoorPacci.update(dt);looseSkulls(dt);
  for(const a of actors)if(a.fairy>0&&(a.fairy-=dt*60)<=0)itemDrops.spawn(96,a.p.x,a.p.z);
  boomerangFrame(dt);
  if(room==='fort25'&&wave)for(const e of wave)if(enemyLife.defeated(e))dungeon.fort.flags[e.x===48?53:56]=true;
  for(const a of actors){
   if(!a.hp||a.carry)continue;
   if(a.stun>0){a.stun-=dt;continue}
   a.hit=Math.max(0,a.hit-dt);if(a.hit)continue;
   const d=distance(a.p);
   a.time-=dt;a.age+=dt;
   if(a.id===67)skull(a,d,dt);
   else if(!tiny){
    if(a.id===66)skeleton(a,d,dt);
    if(a.id===35||a.id===26)hand(a,d,dt);
    if(a.id===13||a.id===28)patrol(a,d,dt);
    if(a.id===39)wizard(a,d)
   }
   if(sequence)return true;
   const y=groundHeight(a.p.x,a.p.z);a.p.y=y+.04+a.air;rockShadow(a.shade,a.p,y)
  }
  for(const t of torches){
   if(dungeon.fort.flags[66]||!dungeon.fort.engaged.fort35)break;
   if((t.time-=dt)<=0&&distance(t.p)>2){fire(t,true);t.time=3}
  }
  missiles(dt);return !!sequence
 }
 return {reset,populate,update,cleared,living,blocked,strike,dash,crack,arrow,actors,canThrow,throwBoomerang,releaseBoomerang,boomerangFrame,cane,
  get steering(){return !!(boomerang?.steering&&boomerang.time>0&&keys.u)},
  get throwing(){return throwPose||!!boomerang}}
})();
