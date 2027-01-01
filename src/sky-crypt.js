'use strict';
// Area 104. Keep local dungeon flags distinct from the temporary 0x8000
// room flags. The three unused zero-origin layouts have no scroll links.
const skyCrypt=(()=>{
 const R=skyROM,here=(id=room)=>R.rooms[id]?.area===104;
 const state=()=>sky.state().crypt??={};
 const flag=f=>!!state().flags?.[f],set=f=>(state().flags??={})[f]=true;
 const near=(a,x,z,r=.5)=>abs(a.x-x)<r&&abs(a.z-z)<r;
 const gates=[],jars=[],plates=[],lamps=[],drops=[],movers=[],actors=[],shots=[],blocks=[],panels=[],paints=[];
 let n,rows,local,anchor,ticks=0,king,orb,script;
 const splitRoom=()=>n===4||n===3;
 const sealed=()=>n===1&&!!local.fight&&!flag(25);
 const full=()=>sky.state().gustaf||sky.state().source||flag(50);
 const onRaft=(x,z)=>movers.some(a=>a.raft&&near(a.o.position,x,z,26/16));
 const pit=(x,z)=>sky.code(x,z)===33&&!onRaft(x,z);
 function reset(){
  for(const mat of paints)mat.dispose();
  paints.length=0;
  if(script)for(const m of script.materials)m.opacity=.77;
  script=null;
  for(const a of [gates,jars,plates,lamps,drops,movers,actors,shots,blocks,panels])a.length=0;
  ticks=0;king=orb=anchor=local=rows=null;n=-1
 }
 function prepare(id){
  reset();n=R.rooms[id].no;rows=R.entities[id];
  const s=state();s.keys??=0;
  if(s.run?.id!==id)s.run={id,lit:{},moves:{},rails:{}};
  local=s.run;
  // sub_StateChange_RoyalCrypt_Entrance removes the preview chest.
  if(n===8){landTypes[4*W+8]=786;groundCodes[4*W+8]=0}
  if(n===1&&[0,1,2,3].every(i=>local.lit[i]))local.fight=true;
  if(n===4)for(const e of R.tileEntities[id])if(e.type===10){
   blocks.push({e,x:e.x/16,z:e.y/16,flag:e.flag,key:true})
  }
  for(let i=0;i<landTypes.length;i++){
   const type=landTypes[i];
   if(type<864||type>868)continue;
   const [x,z]=local.moves[i]||[i%W+.5,Math.floor(i/W)+.5];
   blocks.push({i,x,z,type,moved:!!local.moves[i]})
  }
 }
 // The raised tomb is on plane 2. TILE_TYPE_963 is the narrow stair.
 function layer(x,z){return n===0&&x>=12&&x<23&&z<7?2:1}
 function stair(x,z){return n===0&&[963,1118,1119,1281,1282].includes(sky.type(x,z,1))}
 function ground(x,z){if(stair(x,z))return (9-z)*shrineStep*.5}
 function crosses(x,z,u,v){
  if(layer(x,z)===layer(u,v))return false;
  return !stair(x,z)&&!stair(u,v)
 }
 function open(x,z){
  const t=sky.type(x,z);
  if(!t||t===784||t===937||t===938||t===939)return false;
  if(gates.some(g=>!g.open&&abs(g.x-x)<g.width/2&&abs(g.z-z)<.5))return false;
  if(blocks.some(a=>!flag(a.flag)&&near(a,x,z)))return false;
  if(jars.some(a=>a.solid&&a.visible&&near(a.position,x,z)))return false;
  if(lamps.some(a=>near(a,x,z)))return false;
  if(t===154||t===155||t===870||t>=864&&t<=868||t>=979&&t<=981||sky.code(x,z)===33)return true
 }
 function exit(e){
  if(sealed()||n===1&&e.to==='h104_0'&&!flag(25)||n===7&&e.to==='h104_4'&&!flag(179))return false;
  if(n===4&&e.to==='h104_2'&&(!flag(39)||!flag(40)))return false
 }
 const nav=(x,z)=>!pit(x,z)&&!sky.contact(16*x,16*z);
 // On a return visit the three open edges of the tomb platform are
 // accessible. Check the upper ledge, then the lower landing with jars.
 function drop(target){
  if(n!==0||!full()||sky.layer()!==2||sequence||heldStone||rockBusy()||rolling||gust.active)return false;
  const {x,z}=hero.position;
  for(const [t,u,v,key] of [[937,0,1,keys.s||keys.arrowdown],[938,-1,0,keys.a||keys.arrowleft],[939,1,0,keys.d||keys.arrowright]]){
   if(sky.type(x+u,z+v,2)!==t)continue;
   const back=u?(u>0?1-x%1:x%1):1-z%1;
   if(target){
    if((target.x-x)*u+(target.z-z)*v<back||abs((target.z-z)*u-(target.x-x)*v)>1.1)continue
   }else if(!key||back>.24)continue;
   const tx=x+(back+2.5)*u,tz=z+(back+2.5)*v;
   if(layer(tx,tz)!==1||!sky.open(tx,tz))continue;
   begin(jump(tx,tz));return true
  }
  return false
 }
 function* jump(x,z){
  const p=hero.position,a=p.clone(),b=new V(x,sky.ground(x,z)+.04,z);
  hero.rotation.y=Math.atan2(x-a.x,z-a.z);cue(hero,'h_jump','idle_bare');sound(6);
  yield {duration:.49,step(t){p.lerpVectors(a,b,t);p.y+=6.4*t*(1-t)}};
  sky.layerTo(1);placeAt(hero,x*16,z*16);release(hero);journeyGoal()
 }
 function destination(o,ux,uz){
  const x=o.position.x;
  if(ux||!uz)return;
  if(uz>0&&x===5.5)return [x,15.5];
  if(uz<0)return [x,8.5]
 }
 function* fall(){
  const p=hero.position.clone(),s=hero.scale.x;
  stopRoll();sanctuary.dispel();cancelGust();cue(hero,'fall_batabata');sound('portalFall');
  yield {duration:.39,step(t){hero.position.y=p.y-2*t*t;hero.scale.setScalar(s*(1-.86*t))}};
  hero.scale.setScalar(s);hero.visible=true;release(hero);
  placeAt(hero,...anchor);cue(hero,'land');payFallDamage();
  if(!hp){enemyLife.revive();hp=maxHearts();yield* sky.go(room,...roadStart)}
  else journeyGoal()
 }
 function point(a,name,fn,reach=1.5){
  const o=roadPoint(name,a.x*16,a.z*16,fn);o.userData.reach=reach;
  a.point=o;return o
 }
 function gate(e){
  const x=e.x/16,z=e.y/16,lock=e.type===8,boss=e.subtype===57,width=boss?3:1.55;
  const o=shrineProp(lock?'lockedDoor':boss?'bossDoor':'door',x,z,{w:width});
  const g={e,x,z,o,width,flag:e.pointer>>>16,lock};
  gates.push(g);
  if(lock)point(g,'Unlock door',()=>unlock(g),1.6)
 }
 function sync(){
  for(const g of gates){
   const open=flag(g.flag)||(g.e.type===18&&!local.fight&&n===1);
   if(open!==g.open){g.open=open;g.o.setOpen(+open)}
   if(g.point)g.point.visible=!open
  }
  for(const a of blocks)if(a.key){
   a.o.visible=!flag(a.flag);
   a.point.visible=a.o.visible
  }
 }
 function* unlock(a){
  const s=state();
  if(flag(a.flag))return;
  if(!s.keys){sound('block');note('A Small Key is needed.');return}
  face(hero,a.o);sound('lift');s.keys--;set(a.flag);
  const sy=a.o.scale.y;
  yield {duration:.38,step(t){if(a.key)a.o.scale.y=sy*(1-.99*t);else a.o.setOpen(t)}};
  sync();journeyGoal()
 }
 function* push(a){
  const dx=Number(a.type===868)-Number(a.type===867);
  const dz=Number(a.type===866)-Number(a.type===865),p=hero.position;
  if(a.moved||(a.x-p.x)*dx+(a.z-p.z)*dz<.32||!sky.open(a.x+dx,a.z+dz)){
   sound('block');return
  }
  face(hero,a.o);cue(hero,'push',null,32/60);sound('lift');
  const start=p.clone();
  yield {duration:32/60,step(t){
   a.o.position.x=a.x+dx*t;a.o.position.z=a.z+dz*t;
   p.x=start.x+(a.x-start.x)*t;p.z=start.z+(a.z-start.z)*t
  }};
  a.point.visible=false;a.x+=dx;a.z+=dz;a.moved=true;
  local.moves[a.i]=[a.x,a.z];release(hero);journeyGoal()
 }
 function fixturesAtTiles(){
  for(const a of blocks){
   if(a.key){
    a.o=shrineModel('ObjLockBlock',active,a.x,a.z,.98,1.02,.98,.015);
    point(a,'Unlock block',()=>unlock(a),1.28)
   }else{
    a.o=shrineProp('block',a.x,a.z,{oneWay:true,tileType:a.type,w:.97,d:.97,h:.78});
    registerPush(point(a,'Push',()=>push(a),1.28)).visible=!a.moved
   }
  }
  for(let i=0;i<landTypes.length;i++){
   const t=landTypes[i],x=i%W+.5,z=Math.floor(i/W)+.5;
   if(t===869)shrineModel('ObjSquareBlock',active,x,z,.98,.63,.98,.01,0,0xcebba8);
   if(t===118)shrineProp('torch',x,z,{open:true});
   if(t===789){
    shrineModel('ShrinePlate',active,x,z,.93,.046,.93,.008,0,0x79fff7,0x168497);
    const gem=shrineModel('ObjBlueQuartz',active,x,z,.32,.073,.32,.056,.76,0xffffa7,0x99cc33);
    panels.push({i,gem})
   }
  }
 }
 function falling(e,item,flag,owner){
  const x=e.x/16,z=e.y/16;
  const o=asset(item===83?'ItemSmallKey':'ItemBomb',active,x,z,.56,.11);
  o.userData.rom=e.addr;o.visible=false;
  drops.push({e,item,flag,owner,o,age:0})
 }
 function* receive(a){
  if(flag(a.flag))return;
  a.o.visible=false;set(a.flag);
  if(a.item===83)state().keys++;
  else{
   const r=dungeon.road;r.bombs=Math.min(bombCapacity(r),(r.bombs||0)+5)
  }
  yield* item(a.item,a.item===83?'ItemSmallKey':'ItemBomb');journeyGoal()
 }
 function collect(dt){
  for(const a of drops){
   if(flag(a.flag)||itemDrops.carried(a.o))continue;
   const p=a.o.position;
   if(a.owner){
    if(a.owner.hp>0){
     p.set(a.owner.p.x+.25,a.owner.p.y+1.66,a.owner.p.z+.0625);
     a.o.visible=true;continue
    }
    a.owner=null
   }else if(a.e.kind==='manager'&&!flag(a.e.pointer>>>16))continue;
   // Register the released bomb pack at the carrier's final position.
   // The Small Key and anything still held by an enemy stay out of reach.
   const floor=sky.ground(p.x,p.z);
   if(a.item===93&&a.age<=.36&&a.age+dt>.36)
    itemDrops.trackPickup(a.o,floor,()=>receive(a),()=>!flag(a.flag));
   a.o.visible=true;a.age+=dt;a.o.rotation.y+=dt*2;
   p.y=floor+.13+Math.max(0,1.6-10*a.age*a.age)+.05*sin(time*4);
   if(a.age>.36&&distance(p)<.88){begin(receive(a));return true}
  }
 }
 function weigh(){
  for(const b of plates){
   const p=hero.position;
   const down=flag(b.output)||near(p,b.x,b.z,.37)||
    sanctuary.clones.some(c=>!c.contact&&near(b,p.x+c.dx,p.z+c.dz,.37));
   if(b.down!==down){b.down=down;b.o.setOpen(+down)}
  }
  for(const m of rows)if(m.kind==='manager'&&m.subtype===17&&!flag(m.pointer&65535)){
   const output=m.pointer&65535;
   if(plates.filter(b=>b.output===output&&b.down).length!==3)continue;
   set(output);sanctuary.dispel();sound(3);sync();journeyGoal()
  }
 }
 // UpdateRailMovement uses six-byte [direction, frames, Q8 pixels/frame]
 // records. 0xff waits in place, 0xfe branches back by a record count.
 function combatMaterials(o,id){
  const lights=[];
  for(const mesh of o.children)if(mesh.isMesh){
   const m=mesh.material=mesh.material.clone();paints.push(m);
   if(id===31){
    if(mesh.name.startsWith('blade')){m.color.setHex(0xffde86);m.roughness=.38;lights.push(m)}
    else m.color.setHex(0xad4f43)
   }else if(id===59){
    m.color.setRGB(1.46,1.08,.91);
    if(/^(head|arm)/.test(mesh.name))lights.push(m)
   }else if(id===66){
    m.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.rgb=vec3(.47,.78,1.18)*max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));`)
    };
    m.customProgramCacheKey=()=> 'crypt-stalfos'
   }else if(id===44){
    if(mesh.name.startsWith('eye'))lights.push(m);
    else m.color.setRGB(1.19,.76,.53)
   }else lights.push(m)
   if(id===58||id===59||id===9){
    // Let the warning catch the bright pottery, wrappings and iron
    // studs without filling dark recesses with a solid orange flash.
    m.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      totalEmissiveRadiance*=smoothstep(.012,.33,diffuseColor.r);`)
    };
    m.customProgramCacheKey=()=> 'crypt-warning'
   }
  }
  return lights
 }
 function glow(a,intensity){
  for(const m of a.lights)m.emissive.setHex(0xff6914).multiplyScalar(intensity)
 }
 function rail(e){
  const x=e.x/16,z=e.y/16,raft=e.kind==='object';
  const path=R.paths[raft?0xe6d80:0xe6d9e],o=group(active,x,0,z);
  o.userData.rom=e.addr;
  if(raft){
   shrineModel('ObjHeavyRock',o,0,0,2.96,.29,2.96,-.29,0,0x99bbcc);
   shrineModel('ObjFloorTipTurtle',o,0,0,2.9,.09,2.9,-.055,0,0xc0e1eb)
  }
  const s=local.rails[e.addr]??={x,z,i:0,left:0};
  const a={e,o,raft,path,s};
  if(!raft){
   a.blade=shrineModel('ObjBladeTrap',o,0,0,1.14,.73,1.14,.04);
   a.lights=combatMaterials(a.blade,31);a.age=0;a.mode='attack';
   earlyEnemyMotion.bind(a.blade,a);cue(a.blade,'attack')
  }
  o.position.set(s.x,0,s.z);movers.push(a)
 }
 function stepRails(){
  const p=hero.position;
  for(const a of movers){
   const {s,path,o,raft}=a;
   if(!s.left){
    if(path[s.i]===254)s.i-=6*path[s.i+2];
    const dir=path[s.i],speed=(path[s.i+4]+256*path[s.i+5])/4096;
    s.dx=dir===8?speed:dir===24?-speed:0;
    s.dz=dir===16?speed:dir===0?-speed:0;
    s.left=path[s.i+2]+256*path[s.i+3];s.i+=6
   }
   if(raft&&near(s,p.x,p.z,26/16)&&sky.code(p.x,p.z)===33){
    if(sky.open(p.x+s.dx,p.z+s.dz)){p.x+=s.dx;p.z+=s.dz}
   }
   s.left--;s.x+=s.dx;s.z+=s.dz;o.position.set(s.x,0,s.z);
   if(!raft){
    const moving=s.dx||s.dz;
    if(moving)a.age+=1/60;
    glow(a,moving?.22:Math.max(0,1-s.left/16)*.76);
    if(moving&&!s.left)sound('block');
    if(distance(o.position)<.73)roadHurt()
   }
  }
 }
 function tap(p){
  if(sequence)return false;
  if(drop(p))return true;
  for(const a of [...gates,...blocks])if(a.point?.visible&&near(a,p.x,p.z,.7)&&withinReach(a.point)){
   begin(a.point.userData.talk());return true
  }
  return false
 }
 // Keep EnemyItem and FightManager records attached to the original
 // address even when a burning Gibdo becomes a Stalfos.
 const roster={
  9:['Door Mimic','ObjClosedDoor',1.64,1],23:['Rupee Like','EnemyLikeLike',1.12,4],
  31:['Blade trap','ObjBladeTrap',.7,Infinity],44:['Rope','EnemyRope',.76,1],
  58:['Flying Pot','ObjDungeonPot',.83,1],59:['Gibdo','EnemyGibdos',1.59,4],
  66:['Stalfos','EnemyStalfosGreen',1.42,2]
 };
 function spawn(e){
  if(enemyLife.defeated(e)||!roster[e.subtype])return;
  const [name,key,height,hp]=roster[e.subtype],x=e.x/16,z=e.y/16;
  const o=e.subtype===9?shrineModel(key,active,x,z,1.56,1.77,.35,.01):asset(key,active,x,z,height,.03);
  const shade=shadow(active,x,z,.49);shade.visible=e.subtype!==9;o.userData.rom=e.addr;o.userData.name=name;
  const a={e,id:e.subtype,hp,o,p:o.position,shade,hit:0,mode:'idle',age:0,timer:.5};
  a.lights=combatMaterials(o,a.id);earlyEnemyMotion.bind(o,a);
  if(a.id===9){
   // The LA door is open on its wall side. Fit two faces in the same
   // thickness so the iron straps are visible when it lands flat.
   const front=o.children[0];
   front.scale.z=.5;front.position.z=cache[key].size.z/4;
   const back=front.clone();back.rotation.y=pi;back.position.z=-front.position.z;o.add(back)
  }
  if(a.id===23){
   a.bait=asset(['ItemRupeeGreen','ItemRupeeBlue','ItemRupeeRed'][e.type],active,x,z,.57,.17);
   a.o.visible=false
  }
  if(a.id===31||a.id===58)a.timer=0;
  actors.push(a);
  if(e.conditional)burst('enemy',x,.41,z,1)
 }
 function change(a,mode,duration,clip){
  a.age=0;a.mode=mode;a.timer=duration;
  if(clip)cue(a.o,clip,null,duration)
 }
 function damage(a,power,kind){
  if(!a.hp||a.carry||a.hit>0||a.mode==='burn'||a.id===31||a.id===9&&kind!=='bomb')return false;
  const {p,o}=a;
  if(a.bait){a.bait.visible=false;o.visible=true}
  glow(a,0);
  a.hit=.3;
  if((a.hp=Math.max(0,a.hp-power))){
   if(a.id===66)p.y=.03;
   const clip=({59:'stun',66:'damage_f',23:'damage'})[a.id];
   change(a,'pause',.3,clip);burst('chip',p.x,p.y+.51,p.z,.42);sound('crack')
  }else{
   enemyLife.kill(a.e);a.shade.visible=false;
   if(o.animation){cue(o,a.id===59||a.id===66?'dead_f':'dead',null,.43);o.animation.once=o.animation.hideAtEnd=true}
   else o.visible=false;
   burst(o.animation?'enemy':'jar',p.x,p.y+.25,p.z,.84,o);sound('octoDead');
   if(n===7||a.id===23)itemDrops.enemy(a.e,p,a.stole)
  }
  return true
 }
 function strike(x,z,radius,kind='sword'){
  if(kind!=='bomb'&&actors.some(a=>a.hp&&a.mode==='eat'))return false;
  const radial=kind!=='sword';
  const hit=p=>hypot(x-p.x,z-p.z)<=radius&&(radial||inSwordReach(p.x,p.z,radius));
  for(const a of jars)if(a.solid&&a.visible&&hit(a.position))breakJar(a,a.position.x,a.position.y,a.position.z,true);
  let success=false;
  for(const a of actors)if(hit(a.p)&&damage(a,kind==='bomb'?4:kind==='spin'?2:1,kind))success=true;
  return success
 }
 function dash(contact){
  for(const a of actors)if(a.hp&&!a.carry&&!a.hit&&a.id!==9&&a.id!==31&&a.mode!=='burn')
   contact(a.o,a.shade,()=>damage(a,1,'dash'))
 }
 function advance(a,delta){
  const p=a.p,x=p.x+delta*sin(a.o.rotation.y),z=p.z+delta*cos(a.o.rotation.y);
  if(!sky.open(x,z)||pit(x,z)||sky.contact(x*16,z*16))return false;
  p.x=x;p.z=z;return true
 }
 function lane(a,width){
  const dx=hero.position.x-a.p.x,dz=hero.position.z-a.p.z;
  if(Math.min(abs(dx),abs(dz))>width/16)return false;
  a.o.rotation.y=abs(dx)>abs(dz)?Math.sign(dx)*pi/2:dz<0?pi:0;
  return true
 }
 function sensor(a,dt){
  const p=a.p;
  if(a.mode==='idle'){
   if(!lane(a,14))return;
   const side=abs(sin(a.o.rotation.y))>.5;
   if(!sky.open(p.x+.75*sin(a.o.rotation.y),p.z+.75*cos(a.o.rotation.y)))return;
   a.travel=(side?a.e.pointer&65535:a.e.pointer>>>16)/16;
   glow(a,.68);change(a,'attack',0,'attack')
  }
  const outbound=a.mode==='attack',speed=outbound?0x100+0x80*a.e.type:0xc0;
  const step=Math.min(a.travel,dt*speed*60/4096);
  if(!advance(a,step))a.travel=0;else a.travel-=step;
  if(distance(p)<.73)roadHurt();
  if(a.travel>1e-8)return;
  if(outbound){
   a.travel=hypot(a.e.x/16-p.x,a.e.y/16-p.z);
   a.o.rotation.y+=pi;change(a,'return',0,'attack_ed');sound('block');glow(a,.13)
  }else{change(a,'idle',0,'wait');glow(a,0)}
 }
 function eat(a){
  const p=a.p;
  roadItems.cancel();stopRoll();cancelGust();dest=null;
  hero.position.set(p.x,.04,p.z+.0625);
  if(a.age>=1&&(!dungeon.rupees||inputSerial-a.start>45)){
   hurt=1;change(a,'pause',1,'spit');sound('spit');return
  }
  if(a.timer<=1e-8){
   a.stole=true;a.timer+=65/60;
   dungeon.rupees=Math.max(0,dungeon.rupees-[1,5,20][a.e.type]);hud()
  }
 }
 function skullJump(a,dt){
  // The transformed Gibdo keeps its EnemyItem owner. Only the
  // Stalfos moves, first horizontally and then straight down.
  const ticks=60*a.age,t=Math.min(27,ticks);
  if(ticks<27+60*dt)advance(a,1.5*Math.min(dt*60,27-ticks+60*dt)/16);
  a.p.y=.03+Math.max(0,(2.5*t-24/512*t*(t-1)-4*Math.max(0,ticks-42))/16);
  if(a.timer>1e-8)return;
  a.p.y=.03;
  if(distance(a.p)<1.06&&!guardIncoming(a.p.x-hero.position.x,a.p.z-hero.position.z))roadHurt();
  sound('roadLand');burst('chip',a.p.x,.05,a.p.z,.42);change(a,'pause',1.5,'jump_ed')
 }
 function mimic(a){
  const p=hero.position,u=abs(p.x-a.p.x),v=p.z-a.p.z;
  if(a.mode==='idle'&&a.timer<=0&&u<=1&&v>=0&&v<=1.5){
   change(a,'drop',18/60)
  }else if(a.mode==='drop'){
   a.o.rotation.z=sin(a.age*64)*.055;glow(a,.13+.14*sin(a.age*39));
   if(a.timer<=0){a.o.rotation.z=0;change(a,'smash',.16)}
  }else if(a.mode==='smash'){
   a.o.rotation.x=Math.min(1,a.age/.16)**2*pi/2;
   a.p.y=.01+.17*sin(a.o.rotation.x);
   if(a.timer<=0){
    if(u<1&&v>0&&v<1.85)roadHurt();
    glow(a,0);sound('block');
    // South-facing impact offsets in gUnk_080CB76C.
    for(const side of [-1,1])for(const [x,z] of [[4,26],[12,16],[12,8]]){
     const puff=new T.Sprite((impactModels??=buildImpactModels()).puffs[0]);
     active.add(puff);puff.position.set(a.p.x+side*x/16,.15,a.p.z+z/16);
     effectBursts.push({kind:'dust',root:puff,age:0,duration:.4,parts:[{step:t=>{
      puff.position.x=a.p.x+side*(x/16+t);puff.position.y=.12+.7*t;
      puff.scale.setScalar((.26+z*.005)*sin(pi*Math.sqrt(t/.4)))
     }}]})
    }
    change(a,'down',120/60)
   }
  }else if(a.mode==='down'&&a.timer<=0)change(a,'raise',.31);
  else if(a.mode==='raise'){
   a.o.rotation.x=Math.max(0,a.timer/.31)*pi/2;
   a.p.y=.01+.17*sin(a.o.rotation.x);
   if(a.timer<=0)change(a,'idle',1.5)
  }
 }
 function shatter(a){damage(a,1,'crash')}
 function attack(a,dt){
  const p=a.p,d=distance(p),id=a.id;
  a.age+=dt;a.timer-=dt;a.hit=Math.max(0,a.hit-dt);
  if(id===9)return mimic(a);
  if(id===31)return sensor(a,dt);
  if(a.mode==='eat')return eat(a);
  if(a.mode==='leap')return skullJump(a,dt);
  if(a.mode==='grab'){
   // Gibdo action 6. The US grip animation (0xcf3a4) has 32 quiet
   // frames and an eight-frame hurt pose. The fifth pulse lets go.
   roadItems.cancel();stopRoll();cancelGust();dest=null;
   hero.position.copy(p);hero.position.y=.04;
   glow(a,.1+.48*Math.max(0,1-a.timer/.19));
   if(inputSerial-a.start>=24||a.timer<=1e-8&&a.pulses>=4){
    hurt=.5;glow(a,0);change(a,'pause',1,'stun');return
   }
   if(a.timer<=1e-8){
    a.pulses++;a.timer+=40/60;hurt=0;roadHurt();hurt=.2
   }
   return
  }
  if(a.mode==='burn'){
   if(a.timer>0)return;
   a.o.visible=false;a.id=66;a.hp=2;
   a.o=asset('EnemyStalfosGreen',active,p.x,p.z,1.42,.03);a.o.userData.rom=a.e.addr;
   a.o.userData.name='Stalfos';a.p=a.o.position;a.lights=combatMaterials(a.o,a.id);
   earlyEnemyMotion.bind(a.o,a);change(a,'idle',.5);return
  }
  if(a.mode==='pause'){
   if(a.timer<=0){if(a.o.animation)release(a.o);change(a,'idle',.31)}
   return
  }
  if(a.mode==='idle'){
   if(a.bait?.visible)a.bait.rotation.y+=2.7*dt;
   if(d>(id===44?6:id===23?1.94:4)||a.timer>0||actors.some(b=>b.mode==='grab'||b.mode==='eat'))return;
   if(id===44){
    if(lane(a,12))change(a,'aim',30/60,'attack_st');
    return
   }
   if(id===58){change(a,'shake',30/60);return}
   if(a.bait){a.bait.visible=false;a.o.visible=true}
   face(a.o,hero);
   if(id===66&&d>36/16){advance(a,dt*.81);return}
   if(id===59)lane(a,64);
   change(a,id===66?'wind':'aim',id===59?24/60:.32,({66:'jump_st',23:'junp'})[id]);
   return
  }
  if(a.mode==='shake'){
   a.o.rotation.z=.16*sin(a.age*94);
   if(a.timer<=1e-8){a.o.rotation.z=0;change(a,'rise',6/60)}
   return
  }
  if(a.mode==='rise'){
   p.y=.03+Math.min(6,a.age*60)/16;
   if(a.timer<=1e-8){face(a.o,hero);change(a,'aim',10/60)}
   return
  }
  if(a.mode==='aim'||a.mode==='wind'){
   glow(a,.08+.26*(.5+.5*sin(a.age*32)));
   if(a.timer<=1e-8){
    glow(a,0);
    if(id===66){face(a.o,hero);change(a,'leap',51/60,'jump_lp');return}
    change(a,'rush',id===59?1.32:id===44||id===58?2:.83,({44:'attack',23:'wait_move'})[id]);
    if(id===59)cue(a.o,'walk',null,.42)
   }
   return
  }
  if(id===23&&Math.floor(a.age*7.5)>Math.floor((a.age-dt)*7.5))face(a.o,hero);
  if(id===59&&Math.floor(a.age*2.5)>Math.floor((a.age-dt)*2.5))lane(a,64);
  const speed=id===59?(d<=1.5?0x100:0xc0)*60/4096:id===44?0x1a0*60/4096:id===58?7.5:2.2;
  const collided=!advance(a,dt*speed);
  const touched=distance(p)<.77&&!hurt&&!rolling;
  if(touched&&!guardIncoming(p.x-hero.position.x,p.z-hero.position.z)){
   if(id===59&&!actors.some(b=>b.mode==='grab')){
    a.start=inputSerial;a.pulses=0;change(a,'grab',32/60,'wait');
    stopRoll();cancelGust();roadItems.cancel();face(hero,a.o);sound('block');return
   }
   if(id===23){
    if(!actors.some(b=>b.mode==='eat')){
     a.start=inputSerial;change(a,'eat',65/60);cue(a.o,'eat_st','eat_loop',.3)
    }
    return
   }
   roadHurt()
  }
  if(touched||a.timer<=0||collided){
   if(id===58){damage(a,1,'crash');return}
   p.y=.03;change(a,'pause',.61,({44:'attack_ed',66:'jump_ed',23:'spit'})[id])
  }
 }
 function flame(x,z,r){
  for(const a of actors)if(a.id===59&&a.hp&&a.mode!=='burn'&&hypot(a.p.x-x,a.p.z-z)<r+.27){
   change(a,'burn',1,'change');sound('crack');shrineEmber(a.o,0,.37,0,.92)
  }
  for(const a of lamps)if(!a.on&&hypot(x-a.x,z-a.z)<r+.34){
   a.on=local.lit[a.index]=true;a.o.setOpen(1);sound('lift');
   if(lamps.every(t=>t.on)&&!flag(25))startFight();
   journeyGoal()
  }
 }
 function startFight(){
  local.fight=true;
  for(const e of rows)if(e.prop===8&&e.kind==='enemy')spawn(e);
  sync();
  // The door covers the centre of the southern threshold. The four
  // torches and their corners are outside this retry point.
  roadStart=[136,156];
  if(sky.Y()>=192||sky.Y()<64||!sky.open(hero.position.x,hero.position.z))placeAt(hero,...roadStart);
  soundtrack.cue(soundtrack.fight)
 }
 function traps(dt){
  for(const a of lamps){
   if(!sealed()||distance(a.o.position)<2)continue;
   if((a.timer-=60*dt)>0)continue;
   a.timer=a.trap.type*4;
   const s=group(active,a.x,.52,a.z);
   shrineEmber(s,0,0,0,.68);
   const angle=Math.atan2(hero.position.x-a.x,hero.position.z-a.z);
   const speed=((a.trap.pointer&0xf000)>>>5)*60/4096;
   shots.push({o:s,p:s.position,dx:speed*sin(angle),dz:speed*cos(angle)});sound('spit')
  }
  for(let i=shots.length-1;i>=0;i--){
   const b=shots[i],p=b.p;p.x+=b.dx*dt;p.z+=b.dz*dt;
   const hit=distance(p)<.57&&!rolling;
   if(hit&&!guardIncoming(p.x-hero.position.x,p.z-hero.position.z))roadHurt();
   if(hit||p.x<2||p.x>=15||p.z<4||p.z>=12){
    b.o.removeFromParent();shots.splice(i,1)
   }
  }
 }
 function completeFight(){
  if(!sealed()||actors.some(a=>a.hp))return;
  set(25);sync();sound(3);soundtrack.cue(soundtrack.track(room));
  for(const b of shots)b.o.removeFromParent();
  shots.length=0;journeyGoal()
 }
 let stoneMaterial;
 function kinstone(parent){
  if(!stoneMaterial){
   const map=albedoMap(R.fusions[script.piece-100].gift);map.flipY=true;map.magFilter=T.NearestFilter;
   stoneMaterial=new T.SpriteMaterial({map,depthTest:false,depthWrite:false})
  }
  const o=new T.Sprite(stoneMaterial);o.renderOrder=42;o.scale.setScalar(1.37);
  parent.add(o);return o
 }
 // The top six bits of each script header count halfwords, including
 // the header itself. Follow StartPlayerScript to the Link track.
 function track(pointer){
  const bytes=R.paths[pointer-0x8000000],ops=[];
  const word=i=>bytes[i]|bytes[i+1]<<8;
  for(let i=0;i<bytes.length;){
   const h=word(i);if(h===65535)break;
   const len=h>>>10;
   if(!len||i+len*2>bytes.length)throw Error('Invalid Royal Crypt command');
   (ops[h&1023]??=[]).push(Array.from({length:len-1},(_,j)=>word(i+2+j*2)));
   i+=len*2
  }
  return (key,index=0)=>ops[key][index]
 }
 function tomb(){
  const g=rows.find(e=>e.script==='KingGustav');
  const f=rows.find(e=>e.script==='CutsceneMiscObjectKingsGravestone');
  const x=f.x/16,z=f.y/16;
  shrineModel('ObjGrave',active,x,z,2.4,1.18,1.32,shrineStep,0,0x939ab8);
  if(full())return;
  king=skyArt.gustaf(g.x/16,g.y/16,shrineStep+.12);king.userData.rom=g.addr;king.visible=false;
  const npc=track(g.pointer),[lo,hi]=npc(0x47),player=track(lo|hi<<16),stone=track(f.pointer);
  const [u,v,size]=npc(0x16),materials=new Set();
  king.traverse(m=>{if(m.isMesh)materials.add(m.material)});
  for(const slot of king.animation.faces)for(const m of slot.variants)materials.add(m);
  script={npc,player,stone,piece:npc(0x83)[0],region:[u,v,size&255,size>>>8],
   materials,alpha:16,velocity:0,frames:0};
  orb=kinstone(active);orb.visible=false;orb.userData.rom=f.addr;
  orb.position.set(x,shrineStep+1.79,z)
 }
 // script_KingGustav, script_PlayerAtKingGustav and the two sync points
 // in script_CutsceneMiscObjectKingsGravestone. The stone travels at 0x80.
 function* audience(){
  const {npc,player,stone}=script;
  cancelGust();stopRoll();
  yield motion(hero,player(0x73),player(0x67)[0]/256);
  hero.rotation.y=pi-player(0x61)[0]*pi/4;sky.layerTo(2);
  yield wait(npc(0x31)[0]);king.visible=true;sound(3);cue(king,'talk');
  const velocity=i=>{const [lo,hi]=npc(0x68,i);return (lo|hi<<16)/65536};
  script.velocity=velocity(0);yield* sky.say('King Gustaf',npc(0x5b)[0]);release(king);
  orb.visible=true;
  yield {...wait(stone(0x31)[0]),step(t){orb.position.y=shrineStep+1.79+.51*sin(t*pi)}};
  cue(king,'talk');yield* sky.say('King Gustaf',npc(0x5b,1)[0]);release(king);
  script.velocity=velocity(1);
  yield motion(orb,stone(0x73),stone(0x67)[0]/256,1.12);
  king.visible=orb.visible=false;
  yield* item(92,null,undefined,kinstone(hero));
  yield* sky.say(E,npc(0x5f)[0]);yield wait(npc(0x31,1)[0]);set(npc(0x2a)[0]);sky.state().gustaf=true;
  dungeon.town.globalProgress=Math.max(7,dungeon.town.globalProgress||0);
  sound(3);const e=R.gustafExit;
  yield {...wait(32),step(t){flash=t}};
  yield* sky.go(e.to,e.tx,e.ty,e.layer,e.direction);
  sky.milestone(140);journeyGoal()
 }
 function inRegion(x,y,rx,ry){
  // CheckPlayerInRegion at 0x0800293e uses whole pixels and strict
  // lower limits on both axes.
  const dx=Math.floor(sky.X())-x,dy=Math.floor(sky.Y())-y;
  return dx> -rx&&dx<=rx&&dy> -ry&&dy<=ry
 }
 function* hint(e){set(e.flag);yield wait(30);yield* sky.say(E,e.msg);yield wait(30);journeyGoal()}
 function* advice(){
  if(sealed())return yield* sky.say(E,0x0b0f);
  const s=sky.state(),i=s.hint??0;s.hint=(i+1)%3;
  yield* textPages(E,12,(s.source?99:full()?96:flag(192)?93:90)+i)
 }
 function populate(){
  fixturesAtTiles();
  for(const e of rows){
   const x=e.x/16,z=e.y/16;
   if(e.kind==='enemy'&&!e.conditional){
    if(e.subtype===47)rail(e);else spawn(e)
   }
   if(e.kind==='object'){
    if(e.subtype===3){
     const index=e.pointer>>>16&255;
     const m=rows.find(r=>r.kind==='manager'&&r.subtype===17&&index>=(r.pointer>>>16&255)&&index<(r.pointer>>>16&255)+3);
     plates.push({x,z,e,o:shrineProp('switch',x,z),output:m.pointer&65535})
    }
    if(e.subtype===5){
     const o=fixture('pot',x,z,e);o.templeJar=true;placeJar(o);jars.push(o)
    }
    if(e.subtype===8||e.subtype===57)gate(e);
    if(e.subtype===22)rail(e);
    if(e.subtype===50)fixture('mushroom',x,z,e)
   }
   if(e.kind==='manager'){
    if(e.subtype===23)falling(e,e.type,e.pointer&65535);
    if(e.subtype===35){
     const index=e.pointer>>>16&255,on=!!local.lit[index];
     const trap=rows.find(r=>r.kind==='enemy'&&r.subtype===73&&(r.y&63)===(x|0)&&(r.y>>6&63)===(z|0));
     lamps.push({e,index,x,z,on,o:shrineProp('torch',x,z,{open:on}),trap,timer:trap.type*4})
    }
   }
  }
  for(const e of rows)if(e.kind==='object'&&e.subtype===192&&!flag(e.pointer>>>16)){
   const owner=actors.find(a=>a.id===(e.type2&255)&&a.e.x===e.x&&a.e.y===e.y);
   falling(e,e.type2>>8,e.pointer>>>16,owner)
  }
  // Show enemy-held items and released keys even during the arrival
  // fade. New drops have age zero, so this cannot award a pickup.
  sync();collect(0);
  if(n===0)tomb();
  const p=hero.position;
  if(sealed())startFight();
  else{
   const fallback=({0:[280,232],1:[136,168],2:[168,280],4:[296,344],7:[136,264],8:[136,120]})[n];
   if(fallback&&(!sky.open(p.x,p.z)||pit(p.x,p.z)))placeAt(hero,...(local.anchor||fallback));
   roadStart=n===4&&sky.code(p.x,p.z)===33?(local.anchor||fallback):[sky.X(),sky.Y()]
  }
  anchor=local.anchor||roadStart.slice();
  if(n===8)sky.milestone(137);
  if(n===4)sky.milestone(138);
  if(n===1)sky.milestone(139)
 }
 function update(dt){
  const p=hero.position;
  if(n===8){
   const e=rows.find(r=>r.kind==='ezlo_hint');
   if(!flag(e.flag)&&inRegion(e.x,e.y,e.rx,e.ry)){begin(hint(e));return true}
  }
  if(script&&!full()&&inRegion(...script.region)){begin(audience());return true}
  if(n===0&&drop(dest))return true;
  if(n===7||n===4){
   ticks+=60*dt;
   while(ticks>=1-1e-8){ticks--;stepRails();if(sequence)return true}
   if(pit(p.x,p.z)){begin(fall());return true}
   if(!rolling&&!sky.contact(sky.X(),sky.Y())&&!onRaft(p.x,p.z)&&sky.code(p.x,p.z)!==33)
    anchor=local.anchor=[sky.X(),sky.Y()]
  }
  if(plates.length)weigh();
  for(const a of actors)if(a.hp){
   if(a.id===58&&gustShot.drawTrap(a,dt,actors,shatter))continue;
   attack(a,dt);rockShadow(a.shade,a.p,sky.ground(a.p.x,a.p.z));
   if(sequence)return true
  }
  if(n===1){traps(dt);if(sequence)return true;completeFight()}
  if(collect(dt))return true
 }
 function animate(dt){
  if(king?.visible){
   // kingGustaf.c clamps the alpha-blend coefficient to [4,16].
   script.frames+=60*dt;
   while(script.frames>=1){
    script.frames--;
    script.alpha=Math.min(16,Math.max(4,Math.floor(script.alpha+script.velocity)))
   }
   for(const m of script.materials)m.opacity=.77*(16-script.alpha)/12
  }
  for(const b of panels)b.gem.position.y=sanctuary.state().lit.includes(b.i)?.18+.04*sin(time*6):.056
 }
 function objective(){
  if(full())return 'Find the source of the flow';
  switch(n){
   case 8:return flag(197)?'Take the north passage':'Find the Gibdo carrying a key';
   case 7:return flag(179)?'Take the middle door':sky.Y()>200?'Pull the western mushroom north':'Unlock the middle door';
   case 4:return flag(39)&&flag(40)?'Head north through the key blocks':flag(182)&&flag(183)?'Unlock both key blocks':'Use three Links on each side';
   case 1:return flag(25)?'Meet King Gustaf':sealed()?'Defeat the Gibdos':'Light the four corner torches';
   default:return 'Meet King Gustaf'
  }
 }
 return {here,state,flag,prepare,populate,reset,open,layer,ground,crosses,exit,nav,
  splitRoom,destination,update,animate,tap,strike,dash,arrow:(x,z)=>strike(x,z,.51,'arrow'),
  flame,advice,objective,actors,movers,gates,drops,plates,lamps,blocks,shots,sealed}
})();
