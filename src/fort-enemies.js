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
 let wave,movingHand,boomerang,shock,throwPose=false;
 // Minish combat rooms and boss arenas retain their own rules.
 function canThrow(){
  if(!dungeon.town?.boomerang||!toolsAvailable())return false;
  if(temple.here())return !inLily()&&room!=='h96_14';
  if(palace.here())return !tiny&&!gyorg.here();
  // The town and Castor caves use Minish-scale combat.
  if(tiny)return terrain?.area===98&&townRoute.macro()||room==='castorMinish2'||room==='h17_2';
  if(fortRoute.here())return !mazaal.here();
  return true
 }
 function reset(){
  for(const a of actors)a.ink?.forEach(m=>m.dispose());
  for(const s of skulls)s.o.geometry.dispose();
  skulls.length=0;
  torches.length=0;
  wave=boomerang=shock=null;throwPose=false;actors.length=shots.length=0
 }
 const living=id=>[...roadEnemies.enemies,...windCombat.targets.filter(e=>e.id!==43),...actors].filter(e=>e.id===id&&e.hp).length;
 const cleared=()=>!!wave&&wave.every(e=>enemyLife.defeated(e));
 // Keep the extracted diffuse details. Separate the two hand colours,
 // blue Stalfos and the skull's eye sockets on actor-local materials.
 function dress(a){
  if(a.id===13||a.id===39)return;
  a.ink=[];
  const palette=a.id===66?(a.e.subtype===66&&a.e.type?'1.,.25,.12':'.47,.78,1.18'):
   a.id===26?'.55,.32,1.':a.id===35?'1.45,.17,.085':'';
  for(const mesh of a.o.children)if(mesh.isMesh){
   const m=mesh.material=mesh.material.clone();a.ink.push(m);
   if(palette||a.id===67||a.id===28){
    const color=palette?`diffuseColor.rgb=vec3(${palette})*luma;`:
     a.id===67?`
      float sockets=1.-smoothstep(.012,.042,luma);
      diffuseColor.rgb=mix(vec3(.11,.1,.14),vec3(1.,.91,.73),smoothstep(.045,.23,luma));
      diffuseColor.rgb*=1.-sockets*.89;
      totalEmissiveRadiance*=sockets;`:`
      float face=smoothstep(.32,.68,diffuseColor.b/max(.001,diffuseColor.r));
      diffuseColor.rgb=mix(vec3(1.,.37,.009),vec3(.039,.012,.018),face);
      totalEmissiveRadiance*=1.-face;`;
    m.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float luma=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
      ${color}
     `)
    };
    m.customProgramCacheKey=()=> 'fort-'+(palette||a.id)
   }
  }
 }
 function pulse(a,color,strength){
  for(const m of a.ink)m.emissive.setHex(color).multiplyScalar(strength)
 }
 function flash(parent,n){
  const rays=(impactModels??=buildImpactModels()).flashes,o=group(parent);
  for(let i=0;i<n;i++){
   const ray=rays[i%2].clone(),yaw=i*2*pi/n;
   ray.rotation.z=yaw;ray.position.set(-sin(yaw)*.69,cos(yaw)*.69,0);
   ray.scale.set(.11,i%2?.28:.47,.11);o.add(ray)
  }
  o.rotation.x=-pi/4;return o
 }
 function create(e){
  const id=e.subtype;
  if(e.kind==='enemy'&&id===73){
   const x=(e.y&63)+.5,z=(e.y>>6&63)+.5;
   const o=group(active,x,groundHeight(x,z)+.79,z);
   const flame=shrineFire(o,0,0,0,.81);
   flame.visible=!dungeon.fort.flags[66];
   torches.push({o,flame,p:o.position,time:e.type*4/60,period:e.type*4/60});return
  }
  if(e.kind!=='enemy'||!models[id]||enemyLife.defeated(e))return;
  const [name,key,size,hp]=models[id];
  const x=e.x/16,z=e.y/16,h=groundHeight(x,z);
  const o=asset(key,active,x,z,size,h+.03),shade=shadow(active,x,z,.41);
  o.userData.rom=e.addr;o.userData.name=name;
  const a={o,shade,id,hp,e,p:o.position,home:o.position.clone(),mode:'idle',age:0,time:.41+.09*actors.length,hit:0};
  a.air=0;actors.push(a);dress(a);
  if(id===67&&!e.type){
   registerRock((z|0)*W+(x|0),o);o.userData.skull=a;o.userData.name='Lift skull'
  }
  if(id===26){a.o.visible=a.shade.visible=false;a.time=e.type2&255}
  if(id===28){
   const dir=(e.type2&31)*pi/16;
   a.dx=Math.round(sin(dir));a.dz=-Math.round(cos(dir));a.time=2;
   a.arcs=flash(active,10)
  }
  if(id===39){
   cue(o,'popup',null,40/60);a.time=56/60;
   a.charge=windOrb();a.charge.visible=false
  }
  if(id===13){
   a.trail=[];a.heading=Math.floor(gameRandom()*32);a.time=0;a.turns=0;
   a.tail=[.63,.48,.36].map((d,i)=>{
    const seg=asset('EnemyTail',active,x,z,d,h+.06);
    seg.traverse(m=>{if(m.isMesh)shrineTint(m,[0xf7b865,0xe27551,0xef4449][i])});
    return seg
   })
  }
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
  a.hp=Math.max(0,a.hp-n);a.hit=.29;a.stun=0;
  const {p,o}=a;
  if(a.hp){
   if(a.id===66)cue(o,'damage_f',null,.29);
   if(a.id===13)cue(o,'damage01',null,.29);
   if(a.id===35||a.id===26)cue(o,'damage',null,.29);
   burst('chip',p.x,p.y+.46,p.z,.31);sound('crack');return
  }
  enemyLife.kill(a.e);a.shade.visible=false;
  if(a.arcs)a.arcs.visible=false;
  if(a.charge)a.charge.visible=false;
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
  if(!canThrow()||darkEnemies.cursed()||boomerang||sequence||slash||rolling||windCap.active||gust.active||
     heldStone||rockBusy()||roadItems.holding||roadItems.charging||roadItems.spinning||
     windCombat.aiming||flames.casting||!$('shade').hidden)return;
  const p=hero.position,angle=toolHeading(),magic=dungeon.town.magicBoomerang;
  hero.rotation.y=angle;
  const o=asset('ItemBoomerang',active,p.x,p.z,.72,p.y+.73);
  o.rotation.x=-pi/2;
  boomerang={o,dx:sin(angle),dz:cos(angle),steering:magic&&!!keys.u,plane:palace.here()?palace.layer():0,
   heading:Math.round((pi-angle)*16/pi)*4,time:magic?60:30,speed:magic?2.5:2,seen:new Set(),loot:[]};
  throwPose=true;cueToolThrow(.27);sound('throwStone')
 }
 // PlayerItemBoomerang_Action2 stores a 32-way bearing with a quarter
 // step per tick. Releasing the item ends steering for this entire throw.
 function releaseBoomerang(){if(boomerang)boomerang.steering=false}
 function steer(b,ticks){
  if(!keys.u){releaseBoomerang();return}
  const [x,z]=walkDirection();
  if(!x&&!z)return;
  const desired=Math.round(Math.atan2(x,-z)*16/pi)&31;
  const difference=(desired-(Math.floor(b.heading/4)&31))&31;
  if(!difference)return;
  b.heading=(b.heading+128+(difference<=16?ticks:-ticks))%128;
  const angle=Math.floor(b.heading/4)*pi/16;
  b.dx=sin(angle);b.dz=-cos(angle)
 }
 function fortressHit(p,seen){
  for(const a of actors){
   if(!a.hp||a.hit||a.carry||!a.o.visible||seen.has(a)||abs(a.p.y+.56-p.y)>.8)continue;
   const q=boomerangContact(p,a.p)?a.p:a.tail?.find(s=>s.visible&&boomerangContact(p,s.position))?.position;
   if(!q)continue;
   if(a.id===28)damage(a,1,true);
   else if(a.id===67){
    if(!a.air)continue;
    crack(a)
   }else{
    a.stun=3;
    burst('chip',q.x,q.y+.46,q.z,.31);sound('crack')
   }
   seen.add(a);return true
  }
  return false
 }
 function hitTarget(p,seen,plane){
  if(plane)return palacePuzzles.boomerang(p,seen)||palaceEnemies.boomerang(p,seen);
  if(darkCastle.here())return vaatiBoss.boomerang(p)||darkEnemies.boomerang(p,seen);
  if(stage===25&&boomerangRescue(p,seen)||room==='returnTown'&&townCucco.missile(p,seen))return true;
  // The Fortress, Temple and several overworld rooms mix local actors
  // with the shared road and wind combat rosters.
  if(windCombat.boomerang(p,seen)||roadEnemies.boomerang(p,seen))return true;
  if(fortRoute.here())return fortressHit(p,seen);
  if(temple.here())return templeEnemies.boomerang(p,seen);
  if(isShrineRoom())return shrineFight.boomerang(p,seen);
  if(flames.here())return flameEnemies.boomerang(p,seen);
  if(sky.here()&&skyActors.boomerang(p,seen))return true;
  return bombCaves.boomerang(p)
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
    if(d<.4){
     b.o.removeFromParent();boomerang=null;
     itemDrops.deliver(b.loot);return
    }
    b.speed=Math.min(2.5,b.speed+ticks/32);
    const step=ticks*b.speed/16/d;
    p.x+=(q.x-p.x)*step;p.z+=(q.z-p.z)*step;p.y+=(q.y+.73-p.y)*step
   }
   cutBoomerangPath(p,b.loot);
   itemDrops.gather(p,b.loot);
   if(hitTarget(p,b.seen,b.plane))b.time=0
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
    a.o.visible=false;a.id=66;a.hp=2;a.ink.forEach(m=>m.dispose());
    a.o=asset('EnemyStalfosGreen',active,a.p.x,a.p.z,1.43,a.p.y);a.p=a.o.position;
    a.o.userData.rom=a.e.addr;dress(a);earlyEnemyMotion.bind(a.o,a);next(a,'idle',.6,'jump_ed');return
   }
   next(a,'shake',.5)
  }else if(a.mode==='shake'){
   a.o.rotation.z=.21*sin(94*a.age);pulse(a,0xff3914,.66+.44*cos(a.age*48));
   if(a.time<=0){a.o.rotation.z=0;next(a,'rise',6/60)}
  }else if(a.mode==='rise'){
   // FlyingSkull locks Link's position at the top of its six-pixel
   // rise, then holds that direction through ten more frames.
   a.air=Math.min(6/16,a.age*60/16);
   if(a.time<=0){aimAt(a);next(a,'aim',10/60);pulse(a,0xff4412,.83)}
  }else if(a.mode==='aim'){
   if(a.time<=0)next(a,'fly',1.33)
  }else if(a.mode==='fly'){
   a.o.rotation.x+=dt*6;
   if(!move(a,dt*6.65)||contact(a.p,.75)||a.time<=0)crack(a)
  }
 }
 function windOrb(){
  const o=group(active);
  shrineModel('ObjBlueQuartz',o,0,0,.37,.45,.37,-.21,0,0xfbfff4,0x71ffc8);
  for(let i=0;i<3;i++){
   const vane=group(o);vane.rotation.y=i*2*pi/3;
   shrineModel('ObjBlueQuartz',vane,.29,0,.13,.14,.53,-.08,.22,0xc3fff3,0x39caa5)
  }
  return o
 }
 function fire(a,magic){
  const p=a.p;
  if(!a.charge)aimAt(a);
  const o=a.flame?shrineEmber(active,p.x,p.y,p.z,1.13):magic?windOrb():asset('ObjStalfosBoneWeapon',active,p.x,p.z,.43);
  o.position.set(p.x,a.flame?p.y:p.y+.67,p.z);
  const speed=a.flame?[128,256,384,512][Math.floor(gameRandom()*4)]*60/4096:5;
  shots.push({o,dx:a.dx,dz:a.dz,age:0,speed,magic})
 }
 function missiles(dt){
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i],p=s.o.position;
   p.x+=dt*s.dx*s.speed;p.z+=dt*s.dz*s.speed;s.age+=dt;
   if(s.magic)s.o.rotation.y+=dt*13;
   else s.o.rotation.z+=dt*9;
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
  if(!gustShot.available()||a.air>.5||d>gust.range||dx*sin(angle)+dz*cos(angle)<d*.88||
     !onHeroLevel(groundHeight(a.p.x,a.p.z)))return false;
  // When two skulls line up, the nearer one catches the stream first.
  for(const b of actors){
   if(b===a||b.id!==66||!b.hp||b.headless||b.air>.5||!onHeroLevel(groundHeight(b.p.x,b.p.z)))continue;
   const u=b.p.x-p.x,v=b.p.z-p.z,along=dx*u+dz*v;
   if(along>0&&along<d*d&&abs(dx*v-dz*u)<.56*d)return false
  }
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
   else{aimAt(a);next(a,'leap',51/60,'jump_lp')}
  }else if(a.mode==='leap'){
   // Stalfos actions 5–7. Commit to one heading until the apex, hang
   // for 15 ticks, then drop vertically at four pixels per tick.
   const ticks=60*a.age,t=Math.min(27,ticks);
   a.air=Math.max(0,(2.5*t-24/512*t*(t-1)-4*Math.max(0,ticks-42))/16);
   if(ticks<27+60*dt)move(a,1.5*Math.min(dt*60,27-ticks+60*dt)/16);
   if(a.time<=0){
    a.air=0;contact(a.p,1.06);burst('chip',a.p.x,a.p.y,a.p.z,.46);
    sound('roadLand');next(a,'idle',2,'jump_ed')
   }
  }
 }
 function wizard(a){
  if(a.mode==='cast'){
   a.charge.position.set(a.p.x+a.dx*.59,a.p.y+.75,a.p.z+a.dz*.59);
   a.charge.rotation.y=a.age*15;
   a.charge.scale.setScalar(.25+1.23*a.age)
  }
  if(a.time>0)return;
  if(a.mode==='idle'){
   // The wind spell keeps the cardinal direction shown at windup.
   // WizzrobeWind_Action2 releases it on count 8 of 40.
   aimAt(a);a.o.rotation.y=Math.round(a.o.rotation.y*2/pi)*pi/2;
   a.dx=sin(a.o.rotation.y);a.dz=cos(a.o.rotation.y);
   a.charge.visible=true;a.charge.scale.setScalar(0);next(a,'cast',32/60,'shot')
  }
  else if(a.mode==='cast'){a.charge.visible=false;fire(a,true);next(a,'spent',64/60,'wait')}
  else if(a.mode==='spent')next(a,'hide',40/60,'vanish_st');
  else if(a.mode==='hide'){a.o.visible=a.shade.visible=false;next(a,'gone',(32+Math.floor(gameRandom()*64))/60)}
  else{
   a.o.visible=a.shade.visible=true;next(a,'idle',56/60,'popup')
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
    aimAt(a);if(d>.35)move(a,dt*0x60*60/4096);
    if(d>3.3)return
   }
   if(a.time<=0){
    a.o.visible=a.shade.visible=true;
    if(high){a.p.copy(hero.position);a.air=128/16}
    aimAt(a);next(a,'warning',high?90/60:.83,'fly_attack_sign')
   }
  }else if(a.mode==='warning'){
   pulse(a,high?0x512eb2:0xec3219,.14+.14*sin(23*a.age));
   if(a.time>0)return;
   pulse(a,0,0);
   if(!high)aimAt(a);
   next(a,'grab',high?43/60:2+Math.floor(gameRandom()*4),'fly_attack')
  }else if(a.mode==='grab'){
   if(high)a.air=Math.max(0,(128-3*a.age*60)/16);
   else{
    // WallMaster2 adjusts the chase every fourth tick.
    if(Math.floor(a.age*15)>Math.floor((a.age-dt)*15))aimAt(a);
    move(a,dt*0xc0*60/4096)
   }
   if(distance(a.p)<.71&&!hurt&&!rolling&&!tiny&&a.air<.5&&onHeroLevel(groundHeight(a.p.x,a.p.z))&&!guardIncoming(a.p.x-hero.position.x,a.p.z-hero.position.z)){
    begin(grabbed(a));return
   }
   if(a.time<=0){a.air=0;next(a,'miss',high?.5:2.5,'wait')}
  }else if(a.mode==='miss'&&a.time<=0){
   if(high)next(a,'lift',80/60,'fly_return');
   else next(a,'idle',1)
  }else if(a.mode==='lift'){
   a.air=2*a.age*60/16;
   if(a.time<=0){a.o.visible=a.shade.visible=false;next(a,'idle',a.e.type2&255)}
  }
 }
 function worm(a,dt){
  // Moldorm turns in 1/32 circles, changing curvature every eighth
  // turn. Each segment replays its predecessor's last eight ticks.
  const tr=a.trail;
  for(let left=dt*60;left>1e-8;left--){
   const ticks=Math.min(1,left);
   if(!a.turnTime||a.turnTime<=1e-8){
    if(!(a.turns++%8))a.turn=gameRandom()<.5?1:-1;
    a.heading=(a.heading+a.turn)&31;a.turnTime=(a.turnTime||0)+4
   }
   a.turnTime-=ticks;
   for(let i=0;i<4;i++){
    const yaw=a.heading*pi/16;
    a.dx=sin(yaw);a.dz=cos(yaw);
    if(move(a,ticks/16))break;
    a.heading=(a.heading+a.turn*8)&31
   }
   a.o.rotation.y=a.heading*pi/16;
   a.pathClock=(a.pathClock||0)+ticks;
   if(a.pathClock<1)continue;
   a.pathClock--;
   const point=tr.length===25?tr.pop():{};
   point.x=a.p.x;point.z=a.p.z;point.yaw=a.o.rotation.y;
   point.y=groundHeight(point.x,point.z)+.04;tr.unshift(point)
  }
  a.tail.forEach((v,i)=>{
   const q=tr[(i+1)*8];v.visible=!!q;
   if(q){v.position.set(q.x,q.y,q.z);v.rotation.y=q.yaw;contact(v.position,.54)}
  });
  contact(a.p,.75)
 }
 function spark(a,dt){
  const wall=!move(a,dt*60/16);
  if(wall||a.time<=0){
   // Spark tracks the left or right edge according to its USA subtype.
   const dx=a.dx,turn=!!a.e.type===wall?1:-1;
   a.dx=-a.dz*turn;a.dz=dx*turn;a.time=2
  }
  a.o.rotation.y=Math.atan2(a.dx,a.dz);
  a.air=.22+.08*sin(time*6);
  const charge=.5+.5*cos(a.age*46);
  pulse(a,0xff9507,.17+.36*charge);
  a.arcs.rotation.z=a.age*4;a.arcs.scale.setScalar(.54+.24*charge);
  a.arcs.position.set(a.p.x,groundHeight(a.p.x,a.p.z)+a.air+.36,a.p.z);
  const before=hp;
  if(contact(a.p,.75)&&hp<before){
   shock??=flash(active,14);shock.life=.4;shock.visible=false
  }
 }
 function boomerangFrame(dt){
  if(hero.animation.name!=='throw'||!hero.animation.cue)throwPose=false;
  if(boomerang)fly(dt);
 }
 function update(dt){
  checkWave();
  if(shock){
   shock.visible=(shock.life-=dt)>0;
   if(shock.visible){
    shock.position.copy(hero.position);shock.position.y+=.74;
    shock.rotation.z=shock.life*23;shock.scale.setScalar(1.11+.28*sin(67*shock.life))
   }
  }
  flames.outdoorPacci.update(dt);looseSkulls(dt);
  for(const a of actors)if(a.fairy>0&&(a.fairy-=dt*60)<=0)itemDrops.spawn(96,a.p.x,a.p.z);
  if(room==='fort25'&&wave)for(const e of wave)if(enemyLife.defeated(e))dungeon.fort.flags[e.x===48?53:56]=true;
  for(const a of actors){
   if(!a.hp||a.carry)continue;
   if(a.id===67&&a.e.type===1&&gustShot.drawTrap(a,dt,actors,crack))continue;
   if(a.stun>0){
    a.stun-=dt;if(a.stun<1e-8)a.stun=0;
    continue
   }
   a.hit=Math.max(0,a.hit-dt);if(a.hit)continue;
   const d=distance(a.p);
   a.time-=dt;a.age+=dt;
   if(a.id===67)skull(a,d,dt);
   else if(!tiny){
    if(a.id===66)skeleton(a,d,dt);
    if(a.id===35||a.id===26)hand(a,d,dt);
    if(a.id===13)worm(a,dt);
    if(a.id===28)spark(a,dt);
    if(a.id===39)wizard(a)
   }
   if(sequence)return true;
   const y=groundHeight(a.p.x,a.p.z);a.p.y=y+.04+a.air;rockShadow(a.shade,a.p,y);
   if(a.id===26&&(a.mode==='warning'||a.mode==='grab')){
    const width=a.mode==='warning'?.82+.73*a.age/1.5+.08*sin(a.age*17):1.55;
    a.shade.scale.set(width,.81*width,1)
   }
  }
  for(const t of torches){
   // TorchTrap only counts down while the target is outside 32 px.
   t.flame.visible=!dungeon.fort.flags[66];
   if(!t.flame.visible||!dungeon.fort.engaged.fort35||distance(t.p)<=2)continue;
   if((t.time-=dt)<=0){fire(t,true);t.time+=t.period}
   t.flame.scale.x=t.flame.scale.z=.81+.69*Math.max(0,1-t.time/.4)
  }
  missiles(dt);return !!sequence
 }
 return {reset,populate,update,cleared,living,blocked,strike,dash,crack,arrow,actors,canThrow,throwBoomerang,releaseBoomerang,boomerangFrame,cane,
  get steering(){return !!(boomerang?.steering&&boomerang.time>0&&keys.u)},
  get throwing(){return throwPose||!!boomerang}}
})();
