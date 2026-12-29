'use strict';
// USA Cave of Flames enemy lists. The boss, Rollobite puzzle actors and
// fixed-route blade traps have separate owners in the dungeon controller.
const flameEnemies=(()=>{
 const party=createRoadEnemies({indoor:true,damage:p=>flames.hurt(1,p)});
 const special=[];
 const roster={
  23:['Rupee Like','EnemyLikeLike',1,16],
  29:['Chaser','EnemySpark',.86,Infinity],
  30:['Spiked Beetle','EnemyTogezo',.91,4],
  31:['Sensor Blade Trap','ObjBladeTrap',.64,Infinity],
  34:['Bob-omb','EnemyBomberGreen',.94,1]
 };
 // Match the dungeon palettes in linear light without changing any LA
 // UVs, textures, eye swaps or the blade model used on lava platforms.
 const colors={
  29:'vec3(c.r*1.78, c.g*.14, c.r*.05)',
  30:'mix(vec3(c.r*.91,c.g*3.1,c.r*13.8),mix(c,vec3(c.r*1.63,c.g*2.35,c.r*1.92),smoothstep(.043,.065,c.b)),smoothstep(.064,.13,c.r))',
  31:'mix(c,vec3(.08*c.r,.95*c.r,1.67*c.r),smoothstep(.13,.21,c.r-c.g))',
  34:'mix(c,vec3(c.g*2.6,c.r*.23,c.b*.26),smoothstep(.036,.073,c.g-c.r))'
 };
 const palettes=new Map();
 function recolor(actor,id){
  if(!colors[id])return;
  for(const m of actor.children){
   if(!m.isMesh||id===30&&m.name.endsWith('eye')||id===34&&m.name.endsWith('face'))continue;
   const base=m.material;
   if(!palettes.has(base)){
    const mat=base.clone();
    mat.customProgramCacheKey=()=>'flame_palette_'+id;
    mat.onBeforeCompile=shader=>{
     const map='#include <map_fragment>';
     shader.fragmentShader=shader.fragmentShader.replace(map,map+'\n{vec3 c=diffuseColor.rgb; diffuseColor.rgb='+colors[id]+';}')
    };
    palettes.set(base,mat)
   }
   m.material=palettes.get(base)
  }
 }
 let pending=false,wave=false;
 function reset(){
  party.reset();
  for(const e of special){
   e.actor.animation.skeleton.dispose();e.actor.removeFromParent();e.shade.removeFromParent();
   e.lure?.removeFromParent();e.flash?.dispose()
  }
  special.length=0;pending=wave=false
 }
 function change(e,state,timer=0,motion=null,next=null){
  e.state=state;e.timer=timer;e.age=0;
  if(motion)cue(e.actor,motion,next,timer<=.6?timer:0)
 }
 function spawn(records){
  party.spawn(records);
  // The five Keese on the far side of the west cart route have their
  // own home rectangles. Their airspace includes the track itself.
  if(room==='f6')for(const e of party.enemies)if(e.id===8){
   const {pointer,type2}=e.record,left=(pointer&65535)/16,top=(pointer>>>16)/16;
   e.bounds=[left,top,left+((type2>>>16)&255)/2,top+(type2>>>24)/2];
   if(tiny)e.actor.visible=e.shade.visible=true
  }
  for(const record of records){
   const id=record.subtype;
   if(record.kind!=='enemy'||!roster[id]||enemyLife.defeated(record))continue;
   const [name,key,size,hp]=roster[id],x=record.x/16,z=record.y/16,y=groundHeight(x,z);
   const actor=asset(key,active,x,z,size,y+.04),shade=shadow(active,x,z,.49);
   recolor(actor,id);
   actor.userData.name=name;actor.userData.rom=record.addr;shade.position.y=y+.026;
   const p=actor.position,e={id,record,hp,actor,shade,position:p,origin:p.clone(),state:'idle',age:0,timer:.45};
   if(id===23){
    // Match the surrounding f5 pickups, including their height and shadow.
    e.lure=asset('ItemRupeeGreen',active,x,z,.42,y+.16);
    actor.visible=shade.visible=false;change(e,'lure')
   }else if(id===34){
    actor.animation.bomber=e;
    const body=actor.children.find(m=>m.name.startsWith('body_low__MI_body'));
    e.flash=body.material=body.material.clone();
    e.spark=roadItems.spark(actor.getObjectByName('fuse_b'));e.spark.visible=false;
    actor.rotation.y=pi/4+special.length*pi/2;
    change(e,'walk',1,'walk_f')
   }
   earlyEnemyMotion.bind(actor,e);
   special.push(e)
  }
 }
 function populate(){
  reset();
  wave=['f1','f7','f21'].includes(room)&&!dungeon.flame.cleared[room];
  // Only jumping down into the western arena springs the Cane ambush.
  pending=wave&&room==='f1'&&!flames.inCaneArena();
  if(!pending)spawn(wave?flameROM.waves[room]:flameROM.entities[room])
 }
 function clear(){
  if(!wave||pending||party.enemies.some(e=>e.hp)||special.some(e=>e.hp))return;
  wave=false;flames.clearRoom()
 }
 function kill(e){
  enemyLife.kill(e.record);
  e.hp=0;e.shade.visible=false;if(e.lure)e.lure.visible=false;
  e.actor.visible=true;change(e,'dead',.43,'dead');e.actor.animation.hideAtEnd=true;
  const p=e.position;
  burst('enemy',p.x,p.y+.13,p.z,.8,e.actor);
  itemDrops.enemy(e.record,p,e.stole);
  sound('octoDead')
 }
 function flip(e){
  if(e.state==='flip'||e.state==='stun')return;
  change(e,'flip',.38,'rebound_st','rebound');sound('block');
  const p=e.position;burst('chip',p.x,p.y+.19,p.z,.43)
 }
 function cane(x,z){
  for(const e of special){
   const p=e.position;
   if(e.id===30&&e.hp&&hypot(p.x-x,p.z-z)<.88&&abs(p.y-hero.position.y)<.85)flip(e)
  }
 }
 function light(e,blast){
  if(blast)return explode(e);
  if(!e.fuse){
   e.fuse=200/60;e.spark.visible=true;change(e,'run',0,'countdown_run');roadItems.fuseSound()
  }else if(e.state==='run')change(e,'stun',.22,'damege','stun');
 }
 function strike(x,z,radius,radial=false,blast=radial&&!roadItems.spinning){
  party.strike(x,z,radius,radial);
  for(const e of special){
   const p=e.position;
   if(!e.hp||!isFinite(e.hp)||e.state==='hurt'||e.state==='item'||hypot(p.x-x,p.z-z)>radius||
      abs(groundHeight(x,z)-groundHeight(p.x,p.z))>.79||!radial&&!inSwordReach(p.x,p.z,radius))continue;
   strikeSpecial(e,blast,windCombat.bladeDamage()*(radial?2:1))
  }
  clear()
 }
 function strikeSpecial(e,blast,damage=4){
  const p=e.position;
  if(e.inv>1e-8)return;
  if(e.id===34){light(e,blast);return}
  // hitType 99 absorbs the first blast. The exposed hitType 100 is
  // vulnerable after the eight invulnerable ticks of the flip.
  if(e.id===30&&e.state!=='stun'&&!(e.state==='flip'&&e.age>=8/60)){
   if(blast)flip(e);
   else{sound('block');burst('chip',p.x,p.y+.35,p.z,.32)}
   return
  }
  if(e.id===23){
   if(e.state==='lure')return reveal(e);
   if(e.state==='rise')return;
  }
  // USA collision matrix 0xB7B74, rows 100 and 141. Bombs (0x16)
  // inflict eight on an exposed beetle and ten on an exposed Rupee Like.
  e.hp-=blast?(e.id===30?8:10):damage;
  if(e.hp>0){
   e.inv=(blast?24:12)/60;
   if(e.id===23)change(e,'hurt',e.inv,'damage');
   burst('chip',p.x,p.y+.35,p.z,.32);sound('crack');return
  }
  kill(e)
 }
 function dash(contact){
  if(special.some(e=>e.state==='eat'))return;
  party.dash(contact);
  for(const e of special){
   if(!e.hp||!isFinite(e.hp)||e.state==='hurt'||e.state==='item')continue;
   contact(e.actor,e.shade,()=>{
    const hp=e.hp;strikeSpecial(e,false);return e.hp<hp
   })
  }
  clear()
 }
 function sameFloor(p){return abs(groundHeight(p.x,p.z)-hero.position.y)<.79}
 function walk(e,speed,dt){
  const p=e.position,a=e.actor.rotation.y;
  const x=p.x+speed*dt*sin(a),z=p.z+speed*dt*cos(a);
  if(!valid(x,z)||abs(groundHeight(x,z)-groundHeight(p.x,p.z))>.58)return false;
  p.x=x;p.z=z;return true
 }
 // sub_0804A168 / sub_0804A318 scan two parallel lanes four pixels
 // either side of the centre. A wall in either lane breaks sight.
 function clearLane(p,h,alongX){
  const layer=flames.layer(p.x,p.z);
  if(layer!==flames.layer(h.x,h.z))return false;
  const map=flames.layers[layer].collision;
  const start=alongX?p.x:p.z,end=alongX?h.x:h.z,dir=end>start?1:-1;
  for(const offset of [-.25,.25]){
   const cross=(alongX?p.z:p.x)+offset;
   const mask=alongX?(cross%1<.5?12:3):(cross%1<.5?10:5);
   for(let i=Math.floor(start+dir*10/16);dir*(Math.floor(end)-i)>0;i+=dir){
    const c=map[alongX?(cross|0)*W+i:i*W+(cross|0)];
    if(c>15||c&mask)return false
   }
  }
  return true
 }
 function aim(e,width){
  const p=e.position,h=hero.position,dx=h.x-p.x,dz=h.z-p.z;
  if(!sameFloor(p)||Math.min(abs(dx),abs(dz))>width/2||!clearLane(p,h,abs(dx)>abs(dz)))return false;
  e.actor.rotation.y=abs(dx)>abs(dz)?Math.sign(dx)*pi/2:dz<0?pi:0;
  return true
 }
 function near(e,r=.76){return distance(e.position)<r&&sameFloor(e.position)}
 function beetle(e,dt){
  const a=e.actor,p=e.position,h=hero.position;
  if(e.state==='flip'){
   if(e.timer<=0)change(e,'stun',150/60,'stun');
   return
  }
  if(e.state==='stun'){
   if(e.timer<=0)change(e,'idle',.51,'stun_ed');
   return
  }
  if(e.state==='charge'){
   if(e.timer<=0||!walk(e,0x1c0*60/4096,dt))change(e,'idle',1,'run_ed')
  }else if(e.state==='wind'){
   if(e.timer<=0)change(e,'charge',120/60,'run_st','run')
  }else if(e.timer<=0){
   if(aim(e,12/16))change(e,'wind',30/60,'discover');
   else{
    face(a,hero);a.rotation.y=Math.round(a.rotation.y/(pi/2))*pi/2;
    if(walk(e,0x60*60/4096,dt)){if(a.animation.name!=='walk')cue(a,'walk')}
    else change(e,'idle',.5,'wait')
   }
  }
  if(near(e)){
   if(guardIncoming(p.x-h.x,p.z-h.z))flip(e);
   else flames.hurt(1,p)
  }
 }
 function pickupBomb(){
  const e=special.find(o=>o.id===34&&o.hp&&o.state==='stun'&&near(o,1.23));
  if(!e)return null;
  // Hand the existing rig and fuse to Link's normal carry/throw physics.
  // Only this encounter owns the actor, its flash material and death cue.
  e.state='item';
  return {enemy:e,root:e.actor,shade:e.shade,phase:'rest',
   get fuse(){return e.fuse},set fuse(value){e.fuse=value},
   pulse:dt=>pulse(e,dt),explode:()=>explode(e)}
 }
 function pulse(e,dt){
  e.flash.emissive.setHex(0xf53f06).multiplyScalar(.57+.5*sin(e.fuse*(e.fuse<1?41:20)));
  e.spark.rotation.z+=dt*13
 }
 function explode(e){
  const p=e.position;
  enemyLife.kill(e.record);
  itemDrops.enemy(e.record,p);
  e.spark.visible=false;e.hp=0;e.shade.visible=false;
  change(e,'dead',.31,'dead');e.actor.animation.hideAtEnd=true;
  const r=roadItems.detonate(p.x,p.y,p.z);
  if(near(e,r))flames.hurt(2,p)
 }
 function bomb(e,dt){
  const a=e.actor,p=e.position;
  if(e.fuse){
   e.fuse-=dt;
   if(e.fuse<=0)return explode(e);
   pulse(e,dt);
   if(e.state==='stun')return
  }
  if(!walk(e,e.fuse?7.5:1.875,dt)||!e.fuse&&e.timer<=0){a.rotation.y+=pi/2;e.timer=1}
  if(near(e,.64)&&!guardIncoming(p.x-hero.position.x,p.z-hero.position.z))flames.hurt(1,p)
 }
 // Chasers and both blade traps use gHitbox_13 (4 x 4 half-extents).
 // IsColliding compares whole pixels after applying Link's Y offset.
 function bladeContact(p){
  const h=hero.position,r=tiny?6:10;
  return abs(Math.floor(h.x*16)-Math.floor(p.x*16))<=r&&
   abs(Math.floor(h.z*16)-(tiny?1:3)-Math.floor(p.z*16))<=r
 }
 function trap(e,dt){
  const sensor=e.id===31,p=e.position,a=e.actor;
  if(e.state==='idle'){
   if(e.timer<=0&&aim(e,(sensor?14:12)/16)){
    const param=e.record.pointer;
    e.range=(abs(sin(a.rotation.y))>.5?param&65535:param>>>16)/16;
    e.speed=sensor?(0x100+0x80*e.record.type)*60/4096:0x40*60/4096;
    change(e,'attack',0,sensor?'attack_st':'wait',sensor?'attack':null)
   }
  }else if(e.state==='attack'){
   if(!sensor)e.speed=Math.min(0x220*60/4096,e.speed+4*3600/4096*dt);
   if(!walk(e,e.speed,dt)||sensor&&hypot(p.x-e.origin.x,p.z-e.origin.z)>=e.range){
    if(sensor){a.rotation.y+=pi;change(e,'return',0,'attack_ed');sound('block')}
    else change(e,'idle',30/60)
   }
  }else if(e.state==='return'){
   const step=0xc0*60/4096;
   if(hypot(p.x-e.origin.x,p.z-e.origin.z)<step*dt||!walk(e,step,dt)){
    p.copy(e.origin);change(e,'idle',.3,'wait')
   }
  }
  if(bladeContact(p)&&sameFloor(p)){
   flames.hurt(1,p);
   if(!sensor)e.speed=0x40*60/4096
  }
 }
 function reveal(e){
  e.actor.visible=e.shade.visible=true;e.lure.visible=false;change(e,'rise',.32,'junp')
 }
 function rupee(e,dt){
  const a=e.actor,p=e.position;
  if(e.state==='lure'){
   e.lure.rotation.y+=dt*2.7;
   if(sameFloor(p)&&abs(p.x-hero.position.x)<=8/16&&abs(p.z-hero.position.z)<=9/16)reveal(e)
  }else if(e.state==='eat'){
   hero.position.set(p.x,groundHeight(p.x,p.z),p.z+.0625);
   // RupeeLike action 4 permits escape after 60 frames. A fresh input
   // counts once, regardless of how long the button remains down.
   if(e.age>=1&&(!dungeon.rupees||inputSerial-e.start>0x2d)){
    change(e,'spit',1,'spit');return
   }
   if(e.timer<=1e-8){
    e.stole||=dungeon.rupees>0;
    e.timer=65/60;dungeon.rupees=Math.max(0,dungeon.rupees-[1,5,20][e.record.type]);hud()
   }
  }else if(e.state==='chase'){
   face(a,hero);walk(e,0x60*60/4096,dt);
   if(near(e,.68)&&!rolling&&!hurt){e.start=inputSerial;change(e,'eat',65/60,'eat_st','eat_loop')}
  }else if(e.timer<=1e-8)change(e,'chase',0,'wait_move')
 }
 // The Minish route crosses two open chambers. Keese fly across their
 // recorded home rectangles. Beetles patrol but cannot target Minish
 // Link for a charge. Neither can reach inside the covered passages.
 function minishPassage(dt){
  const h=hero.position,open=flames.type(h.x,h.z)===19;
  for(const e of party.enemies){
   if(!e.hp||e.id!==8)continue;
   const {actor:a,position:p,bounds:[left,top,right,bottom]}=e;
   a.visible=e.shade.visible=true;e.age+=dt;
   if(e.age<=dt)a.rotation.y=e.turn;
   const step=dt*0x100*60/4096;
   let dx=sin(a.rotation.y),dz=cos(a.rotation.y);
   if(p.x+step*dx<left||p.x+step*dx>right)dx=-dx;
   if(p.z+step*dz<top||p.z+step*dz>bottom)dz=-dz;
   a.rotation.y=Math.atan2(dx,dz);p.x+=step*dx;p.z+=step*dz;
   const y=groundHeight(p.x,p.z);
   e.air=.49+.18*sin(e.age*7+e.turn);p.y=y+.04+e.air;rockShadow(e.shade,p,y);
   if(open&&near(e,.46)&&e.air<.5)flames.hurt(1,p)
  }
  for(const e of special){
   if(!e.hp||e.id!==30)continue;
   const {actor:a,position:p}=e;
   if((e.timer-=dt)<=0){a.rotation.y+=pi/2;e.timer=1.2;cue(a,'walk')}
   const x=p.x+sin(a.rotation.y)*dt*0x60*60/4096,z=p.z+cos(a.rotation.y)*dt*0x60*60/4096;
   if(flames.type(x,z)!==19||!walk(e,0x60*60/4096,dt))e.timer=0;
   rockShadow(e.shade,p,groundHeight(p.x,p.z));
   if(open&&near(e,.54))flames.hurt(1,p)
  }
 }
 function update(dt){
  if(sequence)return;
  if(tiny){if(room==='f6')minishPassage(dt);return}
  if(pending&&flames.inCaneArena()){pending=false;spawn(flameROM.waves[room])}
  // An older chapter can have the entire wave defeated but lack the
  // reward flag. Apply it only when the encounter itself is active.
  if(wave&&!pending&&!party.enemies.length&&!special.length)clear();
  party.update(dt);
  for(const e of special){
   if(!e.hp||sequence||e.state==='item')continue;
   e.timer-=dt;e.age+=dt;
   if(e.inv>0)e.inv-=dt;
   if(e.id===34)bomb(e,dt);
   else if(e.id===30)beetle(e,dt);
   else if(e.id===23)rupee(e,dt);
   else trap(e,dt);
   const p=e.position,y=groundHeight(p.x,p.z);
   p.y=y+.04+(e.state==='flip'?.52*sin(e.age/.38*pi):0);
   rockShadow(e.shade,p,y)
  }
 }
 return {populate,reset,update,strike,dash,cane,pickupBomb,bladeContact,get enemies(){return [...party.enemies,...special]}}
})();
