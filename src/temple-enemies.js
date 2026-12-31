'use strict';
// Imported actors and manager flags remain in USA pixels. Positions for
// movement, hit tests and the rendered LA rigs below use 16-pixel units.
const templeEnemies=(()=>{
 const data=templeEnemyData;
 const actors=[],traps=[],shots=[],secrets=[],triggers=[],skins=[];
 let wave,started=false,blue,interaction=false,ticks=0,fire;
 const carriers=[];
 const num=()=>Number(room.slice(4)),flag=i=>temple.flag(i),set=(i,v=true)=>temple.set(i,v);
 const state=()=>temple.state(),ground=(x,z)=>temple.ground(x,z);
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const canHit=(p,r)=>!hurt&&!rolling&&!flippers.diving&&distance(p)<r&&onHeroLevel(ground(p.x,p.z));
 const facing=(p,r=gust.range)=>{
  const h=hero.position,d=gap(h,p),a=hero.rotation.y;
  return gust.active&&d<=r&&onHeroLevel(ground(p.x,p.z))&&clearGustLine(p)&&
   (d<.62||(p.x-h.x)*sin(a)+(p.z-h.z)*cos(a)>.76*d)
 };
 function action(e,mode,seconds=0){e.mode=mode;e.timer=seconds;e.age=0}
 function paint(a,color=0){for(const m of a.children)if(m.isMesh)m.material.emissive.setHex(color)}
 function model(key,x,z,h,style){
  const o=shrineFight.model(key,active,x,z,h,style);
  skins.push(o);return o
 }
 // Keep warning colours local to each trap. All other instances share
 // their original LA surface, including harmless breakable pots.
 function trapSkin(o){
  for(const m of o.children)if(m.isMesh)m.material=m.material.clone();
  skins.push(o);return o
 }
 function warning(o,color,amount){
  for(const m of o.children)if(m.isMesh){
   m.material.emissive.setHex(color);m.material.emissiveIntensity=amount
  }
 }
 function bearing(p){
  const h=hero.position;
  return Math.round(Math.atan2(h.x-p.x,h.z-p.z)*16/pi)*pi/16
 }
 function reset(){
  for(const a of skins)for(const m of a.children)if(m.isMesh)m.material.dispose();
  // resetMotion disposes native skeletons under the active group.
  wave=blue=fire=null;started=interaction=false;ticks=0;carriers.length=0;
  actors.length=traps.length=shots.length=secrets.length=triggers.length=skins.length=0
 }
 const cleared=(n=num())=>n===16?flag(72):!data.waves[n]||flag(data.waves[n].flag);
 const locked=()=>num()===16?!flag(72)&&temple.local(0):!!wave&&started&&!!wave.input&&!cleared();
 const hint=()=>blue&&!flag(72)?data.hint.msg:locked()&&wave?0xb0f:0;
 // CheckFlags uses the high two bits for the bank and four more bits
 // for the number of consecutive flags. 0xA000 is all nine lanterns.
 function all(f){
  for(let n=(f>>10&15)+1,i=0;i<n;i++)if(!flag((f&0xc3ff)+i))return false;
  return true
 }
 function initSecret(r){
  const input=r.pointer>>>16,output=r.pointer&65535;
  if(!r.type&&output&&all(output))return;
  if(!r.type&&all(input)){if(output)set(output);return}
  secrets.push({input,output,delay:(r.type2>>8&255)||30,once:!r.type,timer:0})
 }
 function secretStep(e){
  if(e.done){
   if(!e.once&&!all(e.input)){set(e.output,false);e.done=false}
   return
  }
  if(!e.timer){
   if(!all(e.input))return;
   e.timer=e.delay
  }
  if(--e.timer===0){
   if(e.output||!e.once)set(e.output);
   sound(6);e.done=true;
   journeyGoal()
  }
 }
 function watch(){
  const p=hero.position;
  for(const r of triggers){
   const f=r.pointer>>>16;
   if(num()===16&&flag(72)||wave&&cleared()||flag(f))continue;
   const u=Math.floor(p.x*16)-r.x,v=Math.floor(p.z*16)-r.y;
   if(u>=0&&u<(r.type2&65535)&&v>=0&&v<(r.type2>>>16)){
    set(f);
    if(num()===16||wave)lockArena()
   }
  }
  if(wave&&!started&&!cleared()&&(!wave.input||flag(wave.input)))startWave()
 }
 function lockArena(){
  const n=num(),p=hero.position,m=(state().battles??={});
  const inside=(x,y)=>(n===51?x>=48:y>=32)&&valid(x/16,y/16);
  // A stale autosave can be on the far side of a closed shutter. Back
  // up to the centre of its USA trigger, on the combat side of the door.
  const gate=triggers[0];
  const anchor=m[n]??=[Math.round(p.x*16),Math.round(p.z*16)];
  if(!inside(...anchor)){
   anchor[0]=gate.x+(gate.type2&65535)/2;
   anchor[1]=gate.y+(gate.type2>>>16)/2
  }
  roadStart=anchor.slice();
  if(!inside(p.x*16,p.z*16))placeAt(hero,...anchor);
  if(n===16)temple.mark(0);else if(wave)set(wave.input)
 }
 function startWave(){
  started=true;
  if(wave.input){
   lockArena();soundtrack.cue(soundtrack.fight)
  }
  load(wave.records,true)
 }
 function complete(){
  if(!wave||!started||cleared())return;
  if(wave.records.some(r=>r.kind==='enemy'&&!enemyLife.defeated(r)))return;
  set(wave.flag);if(state().battles)delete state().battles[num()];
  if(wave.input)soundtrack.cue(soundtrack.track(room));
  journeyGoal()
 }
 function load(rows,append=false){
  roadEnemies.spawn(rows.filter(r=>r.kind==='enemy'&&[16,17,50].includes(r.subtype)),append);
  for(const e of roadEnemies.enemies)if(e.id===17&&e.record.type===1&&!e.carrier)carrier(e);
  windCombat.caveEnemies(rows);
  for(const r of rows){
   if(r.kind==='manager'&&r.subtype===40)interaction=true;
   if(r.kind==='enemy'){
    if(r.subtype===24&&!enemyLife.defeated(r))worm(r);
    if(r.subtype===58&&!enemyLife.defeated(r))pot(r);
    if(r.subtype===47)blade(r);
    if(r.subtype===73)torch(r)
   }
   if(r.kind==='projectile'){
    if(r.subtype===21)web(r);
    if(r.subtype===29)winder(r);
    if(r.subtype===30)roller(r)
   }
  }
 }
 function populate(){
  Object.assign(effects,{
   chuHop:'SE_ENE_DEGUZOL/055_0002_SE_ENE_DEGUZOL_JUMP',
   chuLand:'SE_ENE_DEGUZOL/055_0003_SE_ENE_DEGUZOL_LAND',
   chuFall:'SE_ENE_DEGUZOL/055_0010_SE_ENE_DEGUZOL_FALL',
   chuDeath:'SE_ENE_DEGUZOL/055_0000_SE_ENE_DEGUZOL_DEAD1',
   chuPop:'SE_ENE_DEGUZOL/055_0006_SE_ENE_DEGUZOL_POP',
   chuSplash:'SE_ENE_ANAMONEA/036_0004_SE_ENE_ANAMONEA_SPLASH',
   wormHit:'SE_ENE_DEGTAIL/049_0000_SE_ENE_DEGTAIL_DAMAGE',
   wormDeath:'SE_ENE_DEGTAIL/049_0001_SE_ENE_DEGTAIL_DEAD',
   wormOpen:'SE_ENE_DEGTAIL/049_0004_SE_ENE_DEGTAIL_HIP',
   wormWake:'SE_ENE_DEGTAIL/049_0007_SE_ENE_DEGTAIL_APPEAR'
  });
  const n=num(),rows=templeROM.entities[room];
  if(!rows||n===14)return;
  wave=data.waves[n];
  load(rows);
  for(const r of rows)if(r.kind==='manager'){
   if(r.subtype===46)initSecret(r);
   if(r.subtype===30)triggers.push(r)
  }
  if((state().battles?.[n]||n===16&&temple.local(0))&&!cleared())lockArena();
  if(n===16){
   if(flag(72)){temple.mark(0,false);return}
   if(flag(70)&&state().blueSeen){lockArena();startBlue(false)}
  }
  watch()
 }
 // EnemyInteractionManager separates Scissors Beetles even while
 // they aim their detachable mandibles.
 function separate(){
  const rows=windCombat.targets;
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
   const a=rows[i],b=rows[j];
   if(!a.hp||!b.hp||a.id!==64||b.id!==64)continue;
   const p=a.position,q=b.position,d=gap(p,q);
   if(d>=.87||abs(ground(p.x,p.z)-ground(q.x,q.z))>.55)continue;
   const k=(.87-d)*.5,dx=d?(q.x-p.x)*k/d:k,dz=d?(q.z-p.z)*k/d:0;
   for(const [u,s] of [[p,-1],[q,1]]){
    const x=u.x+s*dx,z=u.z+s*dz;
    if(valid(x,z)&&abs(ground(x,z)-ground(u.x,u.z))<=.55){u.x=x;u.z=z}
   }
  }
 }
 function add(r,actor,hp){
  const p=actor.position;
  actor.userData.rom=r.addr;p.y=ground(p.x,p.z)+.037;
  const e={id:r.subtype,actor,record:r,position:p,shade:shadow(active,p.x,p.z,.47),
   hp,hit:0,age:0,timer:0,mode:'idle'};
  actors.push(e);return e
 }
 // Pesto type 1 starts three tiles above the floor, carrying its own
 // DirtBallProjectile. Type 0 keeps the low swoop in roadEnemies.
 function carrier(e){
  const p=e.position;
  e.carrier=true;e.air=3;e.state='carry';
  p.y=ground(p.x,p.z)+.04+e.air;
  const ball=shrineModel('ObjOctorokRock',active,p.x,p.z,.55,.55,.55,p.y-.52,0,0xd78b50);
  const shade=shadow(active,p.x,p.z,.27);shade.visible=false;
  carriers.push({e,ball,shade,delay:10})
 }
 function carryStep(c){
  const {e,ball,shade}=c,p=e.position,q=ball.position;
  if(c.falling&&e.hp&&e.state==='rest'&&e.air>1.1)e.air=Math.max(1.1,e.air-1/16);
  if(c.done)return;
  if(!c.falling){
   if(e.hp&&e.state==='carry'){
    const d=distance(p);
    if(d<=4&&onHeroLevel(ground(p.x,p.z))){
     const a=e.actor.rotation.y=Math.atan2(hero.position.x-p.x,hero.position.z-p.z);
     if(c.delay>0)c.delay--;
     else if(d>14/16){
      const x=p.x+sin(a)*1.25/16,z=p.z+cos(a)*1.25/16;
      if(abs(ground(x,z)-ground(p.x,p.z))<.55&&groundCodes[(z|0)*W+(x|0)]!==15){
       p.x=x;p.z=z
      }
     }else{
      cue(e.actor,'shot');c.falling=true;c.lift=.5/16;sound('spit')
     }
    }else c.delay=10;
    q.set(p.x,p.y-.52+.13*sin(c.delay*pi/10),p.z-1/16);
    if(!c.falling){
     // Spin the carried dirt in the Pesto's grip before it drops.
     ball.rotation.z=.24*sin(time*6+e.record.x);
     shade.visible=c.delay<=6;
     if(shade.visible){
      shade.position.set(q.x,ground(q.x,q.z)+.032,q.z);
      shade.scale.setScalar(.85+.16*cos(c.delay*pi/6))
     }
     return
    }
   }else{c.falling=true;c.lift=0}
   shade.visible=true;
   if(e.hp&&e.state==='carry'){e.state='rest';e.timer=62/60}
  }
  const y=ground(q.x,q.z);
  q.y+=c.lift;c.lift-=40/4096;ball.rotation.x+=.18;
  shade.position.set(q.x,y+.032,q.z);
  shade.scale.setScalar(1.48-.2*(q.y-y));
  const hit=q.y<y+1.12&&canHit(q,.76);
  if(hit||q.y<=y){
   c.done=true;ball.visible=shade.visible=false;
   const wet=!hit&&temple.depth(q.x,q.z);
   burst(wet?'chip':'stone',q.x,q.y+.12,q.z,wet?.28:.51);sound(wet?'chuSplash':'crack');
   if(hit)roadHurt(.5)
  }
 }
 function pot(r){
  const a=asset('ObjDungeonPot',active,r.x/16,(r.y+3)/16,.83);
  const e=add(r,trapSkin(a),1);e.y=e.position.y
 }
 function shatter(e){
  if(!e.hp)return;
  const p=e.position;e.actor.visible=e.shade.visible=false;e.hp=0;
  enemyLife.kill(e.record);burst('jar',p.x,p.y,p.z,.83);sound('crack');
  itemDrops.enemy(e.record,p)
 }
 function flyingPot(e,dt){
  const p=e.position,a=e.actor;
  if(facing(p)){
   e.age-=dt;e.timer+=dt;
   e.pull=(e.pull||0)+dt;
   a.rotation.z=.16*sin(e.pull*47);
   warning(a,0xff950a,e.pull*.6);
   if(e.pull>=48/60-1e-8)shatter(e);
   return
  }else if(e.pull){
   // FlyingPot_SubAction1. Airborne pottery breaks if suction stops.
   if(p.y>e.y){shatter(e);return}
   e.pull=0;a.rotation.z=0;paint(a)
  }
  switch(e.mode){
   case 'idle':
    if(distance(p)<4&&onHeroLevel(ground(p.x,p.z)))action(e,'shake',.5);
    break;
   case 'shake':
    a.rotation.z=[0,-.12,0,.12][Math.round(e.age*60)&3];
    warning(a,0xff580c,.13+.14*sin(e.age*31));
    if(e.timer<1e-8){a.rotation.z=0;action(e,'rise',6/60)}
    break;
   case 'rise':
    p.y=e.y+Math.min(6,e.age*60)/16;
    if(e.timer<1e-8){a.rotation.y=e.dir=bearing(p);action(e,'aim',10/60)}
    break;
   case 'aim':
    a.rotation.x=-.31*sin(e.age*6*pi);
    warning(a,0xff6008,.24+e.age*2);
    if(e.timer<1e-8){action(e,'fly');sound('spit')}
    break;
   case 'fly':{
    p.x+=dt*7.5*sin(e.dir);p.z+=dt*7.5*cos(e.dir);
    a.rotation.x=.22+.09*sin(e.age*22);a.rotation.y=e.dir+e.age*9;
    warning(a,0xff4a04,.31);
    if(canHit(p,.74)){
     if(!guardIncoming(p.x-hero.position.x,p.z-hero.position.z))roadHurt();
     shatter(e)
    }else if(!valid(p.x,p.z)||e.age>3)shatter(e)
   }
  }
 }
 function blocked(x,z){
  return actors.some(e=>e.hp&&e.id===58&&['idle','shake'].includes(e.mode)&&
   Math.floor(x)===e.record.x>>4&&Math.floor(z)===e.record.y>>4)||
   traps.some(t=>t.kind==='web'&&!t.gone&&abs(t.p.x-x)<(t.horizontal?.88:.33)&&abs(t.p.z-z)<(t.horizontal?.33:.88))
 }


 function trap(r,kind,o){
  const t={record:r,kind,o,p:o.position,age:0};
  o.userData.rom=r.addr;traps.push(t);return t
 }
 function web(r){
  const f=r.pointer>>>16;
  if(f&&flag(f)||state().webs?.[r.addr])return;
  const x=r.x/16,z=r.y/16;
  // The records are centred on the stone tiles. Anchor the silk to
  // the exposed face so it cannot shrink back inside the masonry.
  const anchor=group(active,x,ground(x,z)+.02,z);anchor.rotation.y=-r.type*pi/2;
  const t=trap(r,'web',anchor);t.horizontal=!(r.type&1);t.pull=0;
  t.net=shrineProp('web',0,.67,{parent:anchor,w:1.63,h:1.44,rise:.07});
  t.silk=t.net.children[0];t.silk.rotation.x=.18
 }
 function clearWeb(t){
  t.gone=true;t.o.visible=false;
  const f=t.record.pointer>>>16;
  if(f)set(f);else (state().webs??={})[t.record.addr]=true;
  burst('chip',t.p.x,t.p.y+.41,t.p.z,.63);journeyGoal()
 }
 function thaw(x,z,radius=1){
  for(const t of traps)if(t.kind==='web'&&!t.gone&&!t.burn&&hypot(t.p.x-x,t.p.z-z)<radius+.43){
   t.burn=90;
   for(const dx of [-.38,.38])shrineFire(t.net,dx,dx<0?.65:.95,.26,1)
  }
 }
 function blade(r){
  const x=r.x/16,z=r.y/16,o=asset('ObjBladeTrap',active,x,z,.64,ground(x,z)+.04);
  const t=trap(r,'blade',trapSkin(o));t.path=data.rails[r.type].actions;t.index=t.frames=0
 }
 function roller(r){
  // SpikedRollers_Init shifts the pivot by half of the trap's span.
  const horizontal=r.type>6,half=horizontal?(r.type-5)/2:(1+r.type)/2;
  const x=r.x/16+(horizontal?half:0),z=r.y/16+(horizontal?0:half);
  const o=asset('ObjRollingSpike',active,x,z,-half*2,ground(x,z)+.44);
  const t=trap(r,'roller',trapSkin(o));
  t.radius=bladeTraps.axle(o,horizontal);
  t.horizontal=horizontal;t.half=half;t.travel=0;t.delta=(r.pointer<<16>>16)/16;
  t.speed=(r.pointer>>>16)/4096*Math.sign(t.delta);t.origin=t.p.clone()
 }
 // LA Degu Flame. A moving flame is driven by its own simulation tick
 // and leaves no room-lifetime flicker callbacks after impact.
 const flames=[];
 function ember(root,size,hot){
  const o=shrineModel('GleerokFlame',root,0,0,size,size*1.28,size,-size*.42);
  const m=o.children[0],slot=hot?1:0;
  if(!flames[slot]){
   const mat=flames[slot]=m.material.clone();
   mat.color.setHex(hot?0xffba24:0xf45313);
   mat.customProgramCacheKey=()=>hot?'templeSpark':'templeTail';
   mat.onBeforeCompile=g=>{
    g.vertexShader='varying float heat;\n'+g.vertexShader.replace('#include <begin_vertex>',[
     '#include <begin_vertex>',
     'heat=position.y/'+cache.GleerokFlame.size.y.toFixed(7)+';',
     'float tip=smoothstep(.57,1.,heat);',
     'transformed.xz*=1.-.62*tip;',
     'transformed.y*=1.+.32*tip;',
     'transformed.x+=.12*tip;'
    ].join('\n'));
    g.fragmentShader='varying float heat;\n'+g.fragmentShader.replace('#include <opaque_fragment>',[
     'float core=pow(max(0.,normal.z),1.6)*(1.-smoothstep(.42,.95,heat));',
     'outgoingLight*=.45;',
     'outgoingLight+=mix(vec3(.85,.032,.001),'+(hot?'vec3(1.7,1.08,.24)':'vec3(1.4,.53,.024)')+',core);',
     '#include <opaque_fragment>'
    ].join('\n'))
   }
  }
  m.material=flames[slot];m.castShadow=false;return o
 }
 function winder(r){
  const x=r.x/16,z=r.y/16,o=group(active,x,ground(x,z)+.33,z);
  ember(o,.57,true);
  const t=trap(r,'winder',o);t.dir=Math.floor(gameRandom()*4);
  t.cursor=0;t.history=Array.from({length:33},()=>t.p.clone());
  t.segments=Array.from({length:4},(_,i)=>{
   const a=group(active,x,t.p.y,z);ember(a,.49-i*.043,false);return a
  })
 }
 // CollisionFire and LinkFire_Update_Type1. A second touch can hurt
 // again after 30 ticks, but cannot renew the same fire.
 function ignite(p){
  roadHurt(1,30/60);
  if(sequence||flippers.swimming||fire?.left)return;
  if(!fire){
   const o=group(active);
   shrineFire(o,0,0,0,1.12);shrineFire(o,-.18,.08,.07,.63);
   fire={o}
  }
  const h=hero.position;
  fire.o.visible=true;fire.start=inputSerial;fire.left=240;fire.knock=12;
  fire.angle=Math.atan2(h.x-p.x,h.z-p.z);
  fire.o.position.set(h.x,h.y+.72,h.z);
  hero.rotation.y=fire.angle;dest=null;cancelGust();sanctuary.dispel()
 }
 function burningStep(){
  if(!fire?.left)return;
  const h=hero.position,a=hero.rotation.y;
  if(!--fire.left||inputSerial-fire.start>30||flippers.swimming||hp<=0){
   fire.left=0;fire.o.visible=false;return
  }
  if(fire.knock>0)fire.knock--;
  fire.o.position.set(h.x-.375*sin(a),h.y+.72,h.z-.375*cos(a));
  fire.o.rotation.y=a
 }
 function burnMotion(dx,dz){
  if(!fire?.left||rolling||flippers.swimming)return null;
  const knock=fire.knock>0;
  if(knock||!(dx||dz)){
   const a=knock?fire.angle:hero.rotation.y;
   dx=sin(a);dz=cos(a)
  }
  return [dx,dz,(knock?1.5:3)*60/16]
 }
 function torch(r){
  // The torch trap's 12-bit tile position has a 64-cell row stride.
  const x=(r.y&63)+.5,z=(r.y>>6&63)+.5;
  const o=group(active,x,ground(x,z)+.77,z);
  shrineFire(o,0,0,0,.82);
  const t=trap(r,'torch',o);t.timer=fireDelay(t);t.speed=((r.pointer&0xf000)>>>5)/4096;
  t.dir=r.y>>12
 }
 const fireDelay=t=>t.record.type*4||[60,60,90,90,90,120,120,150][Math.floor(gameRandom()*8)];
 function fireTorch(t){
  const p=t.p,o=group(active,p.x,p.y+.47,p.z);
  const a=t.dir>=8?bearing(p):pi-t.dir*pi/4;
  const speed=t.speed||(1+Math.floor(gameRandom()*4))/32;
  o.rotation.y=a;o.scale.setScalar(.32);
  shots.push({o,p:o.position,flame:ember(o,.61,true),dx:speed*sin(a),dz:speed*cos(a),warmup:30,life:208})
 }
 function stepTraps(){
  let clink=false;
  burningStep();
  for(const c of carriers)carryStep(c);
  for(const t of traps){
   if(t.gone)continue;
   const {o,p}=t,h=hero.position;t.age++;
   if(t.kind==='web'){
    if(t.burn){
     t.net.scale.setScalar(Math.max(.04,t.burn/90));
     if(!--t.burn)clearWeb(t)
    }else if(facing(p)&&(Math.round((pi-hero.rotation.y)*2/pi)&3)===t.record.type){
     // SpiderWeb only yields to the Jar from its recorded approach.
     // Draw the centre towards Link without moving the collision line.
     const u=++t.pull/39;
     t.net.scale.set(1-.85*u,1-.93*u,1+1.6*u);
     t.silk.position.z=.23*u;t.silk.rotation.z=.14*sin(t.pull*.69);
     if(t.pull>=39)clearWeb(t)
    }else if(t.pull){
     t.pull=0;t.net.scale.setScalar(1);t.silk.position.z=t.silk.rotation.z=0
    }
   }else if(t.kind==='blade'){
    if(!t.frames){
     const [d,n,v]=t.path[t.index];t.index=(t.index+1)%t.path.length;
     t.frames=n;t.dx=d&128?0:[0,1,0,-1][d>>3]*v/4096;t.dz=d&128?0:[-1,0,1,0][d>>3]*v/4096
    }
    t.frames--;p.x+=t.dx;p.z+=t.dz;o.rotation.y+=.14;
    warning(o,0xff8425,.5*Math.max(0,1-t.frames/10));
    if(!t.frames&&(t.dx||t.dz)&&distance(p)<7)clink=true;
    p.y=ground(p.x,p.z)+.04;if(canHit(p,.71))roadHurt()
   }else if(t.kind==='roller'){
    t.travel+=t.speed;
    if(t.travel*Math.sign(t.delta)>abs(t.delta)||t.travel*Math.sign(t.delta)<0){
     t.travel=t.travel*Math.sign(t.delta)>0?t.delta:0;t.speed*=-1
    }
    const axis=t.horizontal?'z':'x';
    p[axis]=t.origin[axis]+t.travel;p.y=ground(p.x,p.z)+.44;
    o.rotation.x=t.travel/t.radius;
    warning(o,0xff7822,.48*Math.max(0,1-Math.min(abs(t.travel),abs(t.delta-t.travel))/.9));
    if(bladeTraps.touchesRoller(p,t.half,t.horizontal)&&
       onHeroLevel(ground(h.x,h.z))&&!flippers.diving)roadHurt()
   }else if(t.kind==='winder'){
    const dx=[0,1,0,-1][t.dir],dz=[-1,0,1,0][t.dir];
    const x=p.x+dx*.44,z=p.z+dz*.44;
    const rail=groundCodes[((p.z|0)+dz)*W+(p.x|0)+dx];
    if(!valid(x,z)||rail>=0x20&&rail<=0x3f)
     t.dir=(t.dir+(gameRandom()<.5?1:3))%4;
    else{
     p.x+=dx*320/4096;p.z+=dz*320/4096;p.y=ground(p.x,p.z)+.33
    }
    t.cursor=(t.cursor+1)%33;
    t.history[t.cursor].set(Math.floor(p.x*16)/16,p.y,Math.floor(p.z*16)/16);
    o.rotation.y=t.dir*pi/2;o.scale.y=1+.14*sin(t.age*.51);
    if(canHit(p,.6))ignite(p);
    t.segments.forEach((s,i)=>{
     s.position.copy(t.history[(t.cursor+33-8*(i+1))%33]);
     s.scale.y=1+.21*sin(t.age*.51-i*1.6);s.rotation.y=t.age*.085-i;
     if(canHit(s.position,.57))ignite(s.position)
    })
   }else if(t.kind==='torch'&&distance(p)>2&&!--t.timer){
    fireTorch(t);t.timer=fireDelay(t)
   }
  }
  if(clink)sound('block');
  for(let i=shots.length-1;i>=0;i--){
   const f=shots[i],p=f.p;
   // TorchTrapProjectile_Action1 locks aim before the 30-tick charge.
   if(f.warmup){
    f.warmup--;
    const u=1-f.warmup/30;
    f.o.scale.setScalar(.32+.8*u);f.flame.rotation.x=.45*u;
    if(!f.warmup)sound('spit');
    continue
   }
   f.o.scale.setScalar(1+.09*sin(f.life*.5));f.flame.rotation.x=-1.24;
   f.flame.position.z=.25;
   p.x+=f.dx;p.z+=f.dz;p.y=Math.max(ground(p.x,p.z)+.77,p.y-.065);
   const contact=canHit(p,.55);
   if(contact&&!guardIncoming(-f.dx,-f.dz,true))roadHurt();
   if(contact||!--f.life||p.x<0||p.z<0||p.x>=W||p.z>=H||
      (temple.type(p.x,p.z)!==118&&groundCodes[(p.z|0)*W+(p.x|0)]===15)){
    f.o.removeFromParent();shots.splice(i,1)
   }
  }
 }


 // Each Madderpillar owns its own seven-piece trail. A strike on one
 // head can never open the other caterpillar's tail in the twin room.
 const exits=[[1,0,3],[0,2,1],[2,1,3],[0,3,2]],stagger=[0,36,48,58,65,69,71];
 function worm(r){
  const x=r.x/16,z=r.y/16,e=add(r,model('Head',x,z,1.03,'madder'),32);
  e.parts=[e.actor];e.trail=[e.position.clone()];e.walked=0;
  e.dir=r.x<W*8?1:3;e.previous=-1;
  for(let i=1;i<=6;i++){
   const a=model(i===6?'Tail':'Segment',x,z,i===6?.79:.69,'madder');
   a.position.y=e.position.y;e.parts.push(a)
  }
  e.plates=e.parts.map(a=>a.children.find(m=>m.name.startsWith('body_'))?.material);
  e.plates[0].color.setHex(0x15233c);
  e.tail=e.parts[6];cue(e.tail,'closed');action(e,'move');sound('wormWake')
 }
 function turn(e){
  // USA 0xCCDC8. Try straight and perpendicular exits in the sampled
  // order, avoiding two consecutive identical turns where possible.
  const p=e.position,sign=gameRandom()<.5?-1:1,start=Math.floor(gameRandom()*16)%3;
  for(let i=0;i<4;i++){
   if(i===3&&e.next)break;
   const d=i===3?(e.dir+2)%4:exits[e.dir][(start+i*sign+3)%3];
   const x=p.x+[0,1,0,-1][d],z=p.z+[-1,0,1,0][d];
   if(x<1||z<1||x>=W-1||z>=H-1||!valid(x,z)||abs(ground(x,z)-ground(p.x,p.z))>.55)continue;
   e.next={d,x,z};
   if(e.dir-e.previous!==d-e.dir)break
  }
  e.previous=e.dir;
  if(e.next)e.dir=e.next.d
 }
 function crawl(e,meters){
  const p=e.position;
  while(meters>1e-6){
   if(!e.next)turn(e);
   if(!e.next)return;
   const dx=e.next.x-p.x,dz=e.next.z-p.z,d=hypot(dx,dz),step=Math.min(meters,d,.125);
   const ratio=d?step/d:1;
   p.x+=dx*ratio;p.z+=dz*ratio;
   e.actor.rotation.y=Math.atan2(dx,dz);
   if(d<=step+.00001)e.next=null;
   if(gap(e.trail[0],p)>=.08)e.trail.unshift(p.clone());
   if(e.trail.length>74)e.trail.pop();
   meters-=step;e.walked+=step
  }
  let j=0,dist=0;
  for(let i=1;i<=6;i++){
   const a=e.parts[i],q=a.position;
   while(j<e.trail.length-1&&dist+gap(e.trail[j],e.trail[j+1])<i*.72){
    dist+=gap(e.trail[j],e.trail[j+1]);j++
   }
   const u=e.trail[j],v=e.trail[j+1]||u;
   q.lerpVectors(u,v,Math.min(1,(i*.72-dist)/Math.max(.00001,gap(u,v))));
   if(u!==v)a.rotation.y=Math.atan2(u.x-v.x,u.z-v.z)+(i===6?pi:0)
  }
 }
 function updateWorm(e,dt){
  if(e.mode==='dying'){
   while(e.pop>=0&&e.age>=(6-e.pop)*.25){
    const a=e.parts[e.pop--],p=a.position;
    cue(a,'dead',null,.4);a.animation.hideAtEnd=true;
    burst('enemy',p.x,p.y+.13,p.z,.83,a);sound('wormHit')
   }
   if(e.age>=105/60-1e-8){enemyLife.kill(e.record);action(e,'gone')}
   return
  }
  if(e.mode==='stagger'&&e.timer<=1e-8){
   action(e,'open',2);sound('wormOpen');cue(e.tail,'open','wait',16/60);cue(e.actor,'piyo')
  }else if(e.mode==='open'&&e.timer<=1e-8){
   action(e,'closing',8/60);cue(e.tail,'close','closed',8/60)
  }else if(e.mode==='closing'&&e.timer<=1e-8){
   action(e,'rage',6);release(e.actor);sound('wormWake')
  }else if(e.mode==='rage'&&e.timer<=1e-8)action(e,'move');
  const moving=e.mode==='move'||e.mode==='rage';
  if(moving)crawl(e,dt*(e.mode==='move'?160:264)*60/4096);
  const red=[0xca0e1e,0xe52310,0xff3d12,0xe52310][Math.floor(e.timer*15)&3];
  e.parts.forEach((a,i)=>{
   const p=a.position,open=e.mode==='open'&&i===6;
   const lift=open?.34+.07*sin(e.age*17):i===6&&e.mode==='closing'?.34*e.timer*60/8:0;
   p.y=ground(p.x,p.z)+.037+lift+.04*abs(sin(e.walked*5-i*1.2));
   const pulse=e.age*60-stagger[i],ripple=e.mode==='stagger'&&pulse>=-1e-8;
   const hot=ripple||e.mode==='open'||e.mode==='closing'||e.mode==='rage';
   if(e.plates[i]){
    const shell=e.mode==='rage'?red:0xe1220d;
    e.plates[i].color.setHex(!i?0x15233c:hot?shell:0x15dff7)
   }
   if(i>0&&i<6){
    const press=ripple?sin(pi*Math.min(1,pulse/16)):moving?.18*sin(e.walked*5-i*1.2):0;
    a.userData.rest??=a.scale.x;
    const k=a.userData.rest;
    a.scale.set(k*(1-.12*press),k*(1+.23*press),k)
   }
   paint(a,hot&&i&&i<6?0x4c0600:0);
   for(const part of a.children)if(part.isMesh){
    if(open&&part.name.startsWith('core')){
     part.material.emissive.setHex(e.hit?0xffffaa:0xff4108);
     part.material.emissiveIntensity=e.hit?1.32:1+.45*sin(e.age*13)
    }else part.material.emissiveIntensity=1
   }
   if(i>0&&i<6)a.rotation.z=.14*sin(e.walked*5-i*1.2)*(moving?1:.24);
   if(moving&&canHit(p,i?.57:.68))roadHurt()
  })
 }
 function hitWorm(e,test,strength){
  if(e.mode==='open'&&test(e.tail.position,.27)){
   if(!e.hit){
    const p=e.tail.position;e.hit=.22;e.hp=Math.max(0,e.hp-strength);
    sound('wormHit');burst('chip',p.x,p.y+.48,p.z,.65);cue(e.tail,'damage',null,.21);
    if(!e.hp){
     action(e,'dying');e.pop=6;e.shade.visible=false;sound('wormDeath')
    }
   }
   return true
  }
  if(e.mode==='move'&&test(e.position,.2)){
   action(e,'stagger',71/60);sound('block');cue(e.actor,'damage','piyo');
   const p=e.position;burst('chip',p.x,p.y+.5,p.z,.71);return true
  }
  if(e.parts.some(a=>test(a.position,0))){sound('block');return true}
  return false
 }


 // USA chuchuBoss.c 0xCC24F / 0xCC278, chuchuBossStartParticle.c 0x121EA0.
 const blueSteps=[2,2,4,4,4,6,6,8],blueStuns=[150,180,210,250],blueGaps=[420,300];
 const drawBlue=table=>table[Math.floor(gameRandom()*table.length)];
 // The base and shoulder are one continuous piece of the LA Zol. Keep
 // the current on the animated skin, even with a nearly empty foot.
 function blueSkin(e){
  e.current={value:0};
  for(const part of e.actor.children)if(part.isMesh){
   const mat=part.material,body=part.name.startsWith('body');
   if(body){mat.color.setHex(0x197fea);mat.roughness=.14}
   else if(part.name.startsWith('eye'))mat.color.setHex(0xffdf26);
   else continue;
   const shader=mat.onBeforeCompile,key=mat.customProgramCacheKey();
   mat.customProgramCacheKey=()=>key+'-temple-blue';
   mat.onBeforeCompile=(g,renderer)=>{
    shader(g,renderer);
    g.uniforms.blueCharge=e.current;
    g.fragmentShader='uniform float blueCharge;\n'+g.fragmentShader.replace('#include <normal_fragment_maps>',[
     '#include <normal_fragment_maps>',
     body?`
     // Keep the eyes, smile and crown clear of the crackling band.
     float level=rest.y+.043*abs(fract(rest.x*5.+rest.z*4.)-.5)*2.;
     float glaze=smoothstep(.35,.91,rest.y);
     diffuseColor.rgb*=mix(vec3(.32,.68,.78),vec3(.7,1.67,1.48),glaze);
     if(rest.z>.12&&abs(rest.x)<.19){
      float mouth=1.-smoothstep(.007,.016,abs(rest.y-.675-.59*rest.x*rest.x));
      totalEmissiveRadiance+=mouth*vec3(.48,.004,.119);
     }
     if(blueCharge<0. && rest.y<.34){
      float pull=(1.-smoothstep(.18,.34,rest.y))*(-blueCharge);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.29,.035),pull);
      totalEmissiveRadiance+=vec3(.83,.145,.012)*pull;
     }
     if(blueCharge>0. && rest.y<.64){
      float bolt=abs(fract(level*2.9+blueCharge*.035)-.5);
      float tip=1.-smoothstep(.012,.053,bolt);
      float halo=1.-smoothstep(.035,.145,bolt);
      totalEmissiveRadiance+=(tip*vec3(1.1,1.15,.85)+halo*vec3(.03,.46,.74))*(1.-smoothstep(.47,.59,rest.y));
     }`:`
     float iris=length(vec2(rest.y-.84,abs(rest.x)-.119));
     diffuseColor.rgb=mix(vec3(1.,.72,.035),vec3(.74,.001,.21),smoothstep(.062,.07,iris));`
    ].join('\n'))
   }
  }
 }
 // Only simulation data belongs in a save. Continue old adventures that
 // have blueSeen but no combat snapshot at the start of the first round.
 const blueFields=['phase','hp','charge','drained','wait','mode','age','timer','yaw','turn','lean','start',
  'hit','speed','steps','repeat','slide','contact','course'];
 function rememberBlue(e){
  if(!e.hp)return;
  const saved=state().blueFight??={};
  for(const key of blueFields)saved[key]=e[key];
  saved.x=e.position.x;saved.z=e.position.z
 }
 const blueWindup=42/60;
 function blueMove(e){
  // sub_08026580. The last phase pulses more rapidly. A chained leap
  // skips both the walking pulses and the stationary 60-tick pause.
  const fast=e.phase===2;
  e.steps=e.repeat?0:(drawBlue(blueSteps)+1)*(fast?2:1);
  e.slide=fast?20:64;
  e.course=Math.atan2(hero.position.x-e.position.x,hero.position.z-e.position.z);
  action(e,'move',e.repeat?0:(e.steps*e.slide+60)/60);
  cue(e.actor,'wait')
 }
 // TempleOfDropletsManager_Type1 loads the type-4 Chuchu only after the
 // lever and light ray. Death releases room flag 0 and enables the chest.
 function startBlue(intro){
  const r=data.blue,x=r.x/16,z=r.y/16,a=model('Jelly',x,z,4.38);
  const e=blue=add(r,a,data.hp[0]);e.phase=0;e.charge=600;e.drained=0;e.wait=0;
  blueSkin(e);e.repeat=e.contact=0;
  e.head={position:e.position.clone()};e.scale=a.scale.x;e.yaw=0;e.turn=1;
  e.sparks=Array.from({length:3},()=>asset('EnemySpark',active,x,z,.49));
  for(const s of e.sparks){
   s.visible=false;skins.push(s);s.userData.rest=s.scale.x;
   for(const m of s.children)if(m.isMesh)m.material=m.material.clone()
  }
  a.rotation.order='YXZ';
  const saved=state().blueFight;
  if(!intro&&saved&&saved.hp>0&&data.hp[saved.phase]&&valid(saved.x,saved.z)){
   for(const key of blueFields)e[key]=saved[key];
   e.position.x=saved.x;e.position.z=saved.z;
   const clip={jump:'leap',land:'land',crouch:'crouch',rise:'land'}[e.mode];
   cue(a,clip||'wait',null,clip?e.age+e.timer:0)
  }else blueMove(e);
  pose(e,e.lean||0,e.mode==='jump'?24.5*(e.age*60/56)*(1-e.age*60/56):0);
  if(intro){
   e.actor.visible=e.shade.visible=false;begin(blueIntro(e))
  }else{electric(e);soundtrack.cue(soundtrack.fight)}
 }
 function pose(e,lean=0,air=0){
  const a=e.actor,p=e.position,h=e.head.position,s=sin(lean),stretch=1-.075*e.drained;
  a.userData.foot[0]=e.drained;e.lean=lean;
  // Roll the face towards the elevated camera as the body tips over.
  a.rotation.set(0,e.yaw,lean,'YXZ');a.rotateY(lean*(47/90));a.rotateX(-.32*(1-abs(s)));
  const squeeze=e.mode==='crouch'?.16*Math.min(1,e.age/blueWindup):
   e.mode==='land'?.18*Math.max(0,1-e.age/.34):0;
  const wide=e.scale*(1+squeeze*.72);
  a.scale.set(wide,e.scale*stretch*(1-squeeze),wide);
  p.y=ground(p.x,p.z)+.037+air+abs(s)*.97;
  h.set(p.x-3.5*s*cos(e.yaw),p.y+3.5*cos(lean)*stretch,p.z+3.5*s*sin(e.yaw))
 }
 function* blueIntro(e){
  const a=e.actor,p=e.position,prev=aim;
  aim={position:p.clone()};hero.rotation.y=pi;dest=null;cancelGust();
  // Blue bypasses the opening cut back to Minish Woods. The type-4
  // sequence starts at subAction 3 with a 30-frame delay.
  yield wait(31);
  let frame=0;
  const drops=data.rain.map(delay=>{
   const f=frame;frame+=delay+1;
   return {f,x:p.x+(gameRandom()-.5)*7.9,z:p.z+(gameRandom()-.5)*3.9}
  });
  const end=frame+121;
  yield {duration:end/60,step(t){
   for(const d of drops){
    const age=t*end-d.f;if(age<0||d.done)continue;
    if(!d.o){
     d.o=model('Slug',d.x,d.z,.34);
     for(const m of d.o.children)if(m.isMesh){
      if(m.name.startsWith('eye'))m.visible=false;
      else m.material.color.setHex(0x2ba6ff)
     }
    }
    const o=d.o;
    o.position.y=ground(d.x,d.z)+.03+Math.max(0,12-age*age/256);
    if(age<56)o.scale.set(.24,.45,.24);
    else{
     if(!d.landed){sound('chuSplash');d.landed=true}
     const k=Math.min(1,(age-56)/38),r=.56*(1-k);
     o.scale.set(r,.17*(1-k),r);
     if(k===1){d.done=true;o.removeFromParent();o.animation.skeleton.dispose()}
    }
   }
  }};
  e.actor.visible=e.shade.visible=true;sound('chuFall');cue(a,'leap',null,39/60);
  yield {duration:39/60,step(t){pose(e,0,12*(1-t*t))}};
  sound('chuLand');flash=.12;cue(a,'land','wait',.55);
  yield wait(33);cue(a,'wait');soundtrack.cue(soundtrack.fight);
  yield wait(60);aim=prev;state().blueSeen=true;
  // Restore starts with this exact charge and movement course.
  electric(e);rememberBlue(e);journeyGoal()
 }
 function* blueDeath(e){
  const p=e.position,h=e.head.position,prev=aim;
  for(const a of e.sparks)a.visible=false;
  aim=e.head;cancelGust();sound('chuDeath');cue(e.actor,'damage',null,2.1);
  let step=-1;
  yield {duration:250/60,step(t){
   const f=Math.floor(t*250);
   if(f<120&&Math.floor(f/8)!==step){
    step=Math.floor(f/8);const k=.5+.5*sin(step*1.7);
    paint(e.actor,step%2?0xa82d66:0xb6edff);
    burst('enemy',p.x+(h.x-p.x)*k,p.y+.25*sin(step*4),p.z+.49*cos(step*2),.55+k*.57);
    if(step%3===0)sound('crack')
   }else if(f>=120&&e.actor.visible){
    flash=.51;e.actor.visible=e.shade.visible=false;
    burst('enemy',p.x,p.y+.13,p.z,2.13,e.actor);
    burst('enemy',h.x,h.y,h.z,1.72);sound('chuDeath')
   }
  }};
  aim=prev;set(72);temple.mark(0,false);delete state().blueFight;
  if(state().battles)delete state().battles[16];
  // Raise the Lantern chest and clear its footprint before the save.
  templeObjects.sync();
  soundtrack.cue(soundtrack.track(room));journeyGoal()
 }
 function rise(e){action(e,'rise',.75);cue(e.actor,'land','wait',.75);sound('chuPop')}
 function electric(e){
  // ChuchuBossStartParticle type 3. It remains charged for 600 frames.
  const charged=e.charge>0;
  // Keep the arc continuous through crouch, jump and landing. The last
  // half second brightens before the body returns to its cool blue.
  const phase=charged?(600-e.charge)/60:0;
  const pulling=gust.active&&e.charge<0&&e.wait===3&&e.mode!=='jump';
  e.current.value=charged?1+Math.floor(phase*12)%28:pulling?-.65-.35*sin(e.contact*.38):0;
  for(let i=0;i<e.sparks.length;i++){
   const a=e.sparks[i];a.visible=charged||pulling||e.mode==='down';if(!a.visible)continue;
   if(pulling){
    // Reuse the round LA Spark meshes for the droplets on their way
    // into the jar. Reach and aim use the same test as the foot.
    const t=(e.contact/23+i/3)%1,h=hero.position,u=hero.rotation.y,p=e.position;
    a.position.set(p.x+t*(h.x+.82*sin(u)-p.x),p.y+.39+.24*sin(t*pi+i),
     p.z+t*(h.z+.82*cos(u)-p.z));
    a.scale.setScalar(a.userData.rest*(.7-.41*t));paint(a,0x0662ce);
    continue
   }
   if(!charged){
    // ChuchuBossStartParticle type 10 spins above the exposed head.
    const h=e.head.position,t=e.age*4+i*pi*2/3;
    a.position.set(h.x+.79*sin(t),h.y+2.01+.08*cos(t*2),h.z-.78+.57*cos(t));
    a.scale.setScalar(a.userData.rest*(e.timer<.68?.49:.73));a.rotation.z=t;
    paint(a,0xffac0c);continue
   }
   const t=phase*6+i*pi*2/3;
   const radius=1.22+.16*sin(3*t);
   a.position.set(e.position.x+sin(t)*radius,e.position.y+.47+.72*i,e.position.z+cos(t)*radius);
   a.rotation.z=t*2;
   a.scale.setScalar(a.userData.rest*(1+.19*sin(3*phase+i*2)+.32*Math.max(0,1-e.charge/30)));
   paint(a,sin(3*t)>.36?0xecffff:0xffbc12)
  }
  for(const m of e.actor.children)if(m.isMesh){
   const body=m.name.startsWith('body');
   m.material.emissive.setHex(e.hit?0xff7963:charged?
    body?0x0338a9:m.name.startsWith('eye')?0xfa3d72:0:e.mode==='down'&&body?0x1440ba:0);
   m.material.emissiveIntensity=e.hit?1:body?.39+.13*sin((phase||e.age)*17):.2
  }
  const squint=e.hit?.86:e.mode==='crouch'?.58*sin(pi*e.age/blueWindup):
   e.mode==='land'?Math.max(0,1-e.age*5):e.mode==='down'?.58:0;
  for(const lids of e.actor.userData.lids||[])lids[0]=Math.max(0,squint)
 }
 // Charged collision row 0x7E uses sub_08017DD4 on Link and the sword.
 // Contact with the discharged foot is two quarters (0x7C), not four.
 function blueContact(e){
  if(e.charge>0){
   burst('chip',hero.position.x,hero.position.y+.6,hero.position.z,.48);
   sound('block');roadHurt(1,1.5)
  }else roadHurt(.5,1)
 }
 function updateBlue(e,dt){
  const p=e.position,a=e.actor,h=hero.position,m=e.mode;
  const inMotion=['move','crouch','jump','land'].includes(m);
  // The LA walk clip includes a second jump. Use its breathing loop as
  // the base for sliding, then the native jump on the actual leap.
  if(m==='move'&&a.animation.name!=='wait')cue(a,'wait');
  if(inMotion){
   if(e.charge>0){
    e.charge=Math.max(0,e.charge-dt*60);
    if(!e.charge)e.charge=-drawBlue(blueGaps)
   }else if((e.charge+=dt*60)>=0)e.charge=600
  }else e.charge=0;
  if(m==='move'||m==='crouch'||m==='land'){
   const pull=facing(p)&&e.charge<0;
   if(pull){
    // sub_08027AA4 counts a contact every three ticks. Three contacts
    // remove one of sixteen steps in the width of the foot.
    e.contact=Math.min(144,e.contact+dt*60);
    e.drained=Math.floor(e.contact/9)/16;e.wait=3;
    if(e.drained>=1){
     action(e,'wobble',1);release(a);e.turn=p.x<=data.blue.x/16?-1:1;e.yaw=0;
     e.repeat=0;
     e.charge=0;electric(e);sound('chuFall');return
    }
   }else if((e.wait-=dt)<=0){
    e.contact=Math.max(0,e.contact-dt*60*36);e.drained=Math.floor(e.contact/9)/16
   }
  }
  if(m==='move'||m==='crouch'){
   const facingLink=Math.atan2(h.x-p.x,h.z-p.z);
   e.yaw=facingLink;
   if(m==='move'){
    const tick=Math.floor(e.age*60+.0001);
    if(tick%128<dt*60)e.course=facingLink;
    if(e.timer>1&&tick%e.slide<e.slide/2)moveBlue(p,e.course,dt*60*(e.phase===2?1:.75)/16);
    if(e.timer<=0){
     // sub_08026634. Three chances in four to chain four jumps in
     // the last round. Each takeoff acquires its own direction.
     if(e.repeat)e.repeat--;
     else if(e.phase===2&&gameRandom()>=.25)e.repeat=4;
     action(e,'crouch',blueWindup);cue(a,'crouch',null,blueWindup)
    }
   }else if(e.timer<=0){
    action(e,'jump',56/60);e.speed=1.5*60/16;
    sound('chuHop');cue(a,'leap',null,56/60)
   }
   pose(e,sin(e.age*7)*(.055+e.drained*.104));
   if(canHit(p,(e.charge>0?1.46:1.16)-.48*e.drained))blueContact(e)
  }else if(m==='jump'){
   const t=Math.min(1,e.age*60/56);moveBlue(p,e.yaw,e.speed*dt);
   pose(e,0,24.5*t*(1-t));
   if(e.timer<=0){
    sound('chuLand');flash=.105;action(e,'land',.55);cue(a,'land',null,.55);
    if(canHit(p,1.48))blueContact(e)
   }
  }else if(m==='land'){
   pose(e);if(e.timer<=0)blueMove(e)
  }else if(m==='wobble'){
   // sub_08027064: reel towards the initial X at 0x60, then track
   // Link on the other axis before committing to the sideways fall.
   const dx=data.blue.x/16-p.x,dz=h.z-p.z,step=dt*60*.375/16;
   if(abs(dx)>step){
    if(moveBlue(p,dx<0?-pi/2:pi/2,step))e.timer=1
   }
   else{
    p.x=data.blue.x/16;
    if(abs(dz)>step)moveBlue(p,dz>0?0:pi,step);
    e.turn=h.x<p.x?1:-1
   }
   pose(e,sin(11*e.age)*(.17+.49*(1-e.timer)));
   if(e.timer<=0){action(e,'fall',.46);e.start=e.lean}
  }else if(m==='fall'){
   const t=Math.min(1,e.age/.46);
   pose(e,e.start+(e.turn*pi/2-e.start)*t*t);
   if(e.timer<=0){
    // Keep the idle pulse while prone. The LA damage clip lifts the
    // whole head and should play only on actual sword contact.
    action(e,'down',drawBlue(blueStuns)/60);sound('chuLand');cue(a,'wait');
    if(canHit(e.head.position,1.17))blueContact(e)
   }
  }else if(m==='down'){
   pose(e,e.turn*pi/2+sin(e.age*11)*(e.timer<.68?.071:.017));
   if(e.timer<=0)rise(e)
  }else if(m==='rise'){
   const t=Math.min(1,e.age/.75);e.drained=1-t;
   pose(e,e.turn*(1-t*t*(3-2*t))*pi/2);
   if(e.timer<=0){e.charge=600;e.drained=e.contact=e.wait=0;e.repeat=1;blueMove(e)}
  }
  electric(e)
 }
 function moveBlue(p,theta,d){
  const x=p.x+sin(theta)*d,z=p.z+cos(theta)*d;
  if(x>=3.9&&x<=W-3.9&&z>=3.3&&z<=H-3.3&&valid(x,z)){p.x=x;p.z=z;return true}
  return false
 }
 function hitBlue(e,test,strength,blade){
  const h=e.head.position;
  if(e.mode==='down'&&test(h,.68)){
   if(e.hit)return true;
   e.hit=.24;e.hp=Math.max(0,e.hp-strength);
   paint(e.actor,0xff7963);sound('crack');burst('chip',h.x,h.y,h.z,1.22);cue(e.actor,'damage',null,.25);
   if(!e.hp){
    if(++e.phase>2){action(e,'dead');begin(blueDeath(e))}
    else{e.hp=data.hp[e.phase];rise(e)}
   }
   rememberBlue(e);return true
  }
  if(e.position.y-hero.position.y<1.6&&test(e.position,.53)){
   if(blade&&e.charge>0&&!hurt&&!rolling)blueContact(e);
   else sound('block');
   return true
  }
  return false
 }


 function hit(x,z,radius,mode){
  const radial=mode!=='sword',arrow=mode==='arrow';
  const power=townRent.attack(radial&&!arrow?8:4);
  const test=(p,extra=0)=>hypot(x-p.x,z-p.z)<=radius+extra&&abs(ground(x,z)-ground(p.x,p.z))<.56&&
   (radial||inSwordReach(p.x,p.z,radius+extra));
  let found=false;
  for(const e of actors){
   if(!e.hp)continue;
   if(e.id===58&&test(e.position)){shatter(e);found=true}
   if(e.id===24&&hitWorm(e,test,power))found=true;
   if(e.id===19&&hitBlue(e,test,power,mode==='sword'||mode==='spin'))found=true;
   if(sequence)break
  }
  return found
 }
 function strike(x,z,radius,kind='sword'){
  if(sequence)return;
  windCombat.strike(x,z,radius,kind!=='sword');
  roadEnemies.strike(x,z,radius,kind!=='sword');
  hit(x,z,radius,kind)
 }
 function dash(contact){
  windCombat.dash(contact);
  for(const e of actors){
   if(!e.hp||e.hit)continue;
   if(e.id===58)contact(e.actor,e.shade,()=>{shatter(e);return true});
   if(e.id===24){
    const target=e.mode==='open'?e.tail:e.actor;
    contact(target,e.shade,()=>{
     hitWorm(e,p=>p===target.position,townRent.attack(4));return false
    })
   }
  }
 }
 function arrow(x,z){return hit(x,z,.56,'arrow')}
 function boomerang(p,seen){
  // Contact 0x14 opens a moving Madderpillar's head, but does no
  // damage to its tail. A flying pot shatters only after lifting off.
  const test=q=>abs(ground(q.x,q.z)+.77-p.y)<.55&&gap(p,q)<.58;
  for(const e of actors){
   if(!e.hp||seen.has(e))continue;
   if(e.id===58&&e.position.y>e.y&&test(e.position))shatter(e);
   else if(e.id===24&&e.parts.some(a=>test(a.position))){
    if(e.mode==='move'&&test(e.position))hitWorm(e,test,0);
    else sound('block')
   }else continue;
   seen.add(e);return true
  }
  return false
 }
 function update(dt){
  if(sequence)return true;
  if(num()===16&&!flag(72)&&flag(70)&&!blue){lockArena();startBlue(!state().blueSeen);if(sequence)return true}
  watch();if(windCombat.update(dt)||sequence)return true;
  if(interaction)separate();
  for(const e of actors){
   if(!e.hp&&e.mode!=='dying')continue;
   e.hit=Math.max(0,e.hit-dt);e.age+=dt;e.timer-=dt;
   if(e.id===58)flyingPot(e,dt);
   if(e.id===24)updateWorm(e,dt);
   if(e.id===19){updateBlue(e,dt);rememberBlue(e)}
   const p=e.position;rockShadow(e.shade,p,ground(p.x,p.z));
   if(e.id===19&&e.mode==='jump'){
    // Keep the landing footprint readable at the apex of a high leap.
    const width=2.96-.13*Math.max(0,p.y-ground(p.x,p.z));
    e.shade.scale.set(width,.84*width,1)
   }
   if(sequence)return true
  }
  complete();ticks+=dt*60;
  while(ticks>=1-1e-8){ticks--;for(const e of secrets)secretStep(e);stepTraps();if(sequence)return true}
  return false
 }
 return {reset,populate,update,strike,dash,arrow,boomerang,burnMotion,blocked,cleared,thaw,hint,actors,traps,shots,carriers,
  get targets(){return [...actors,...windCombat.targets,...roadEnemies.enemies]},
  get locked(){return !!locked()},get blue(){return blue}}
})();
