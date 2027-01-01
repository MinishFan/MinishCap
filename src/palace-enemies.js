'use strict';
// Palace of Winds and Dark Hyrule Castle share combat rules, but keep
// separate lists, room controllers and save data. Every fighter retains
// its originating record even if it transforms, e.g. a Skull to Stalfos.
function createDungeonCombat(R,route,options={}){
 const actors=[],traps=[],shots=[],defs=options.defs||palaceEnemyDefs;
 const roster={
  1:['Blue Chuchu','EnemyZolRed',.91,'wait','jump_st'],
  3:['Peahat','EnemyPeahat',.89,'fly','fly_st'],
  5:['Darknut','EnemyMasterStalfon',1.98,'walk','guard_lp'],
  8:['Keese','EnemyKeese',.74,'fly_wait','attack_st'],
  21:['Spear Moblin','EnemyMoblinSpear',1.7,'stance_wait','spear_throw'],
  23:['Rupee Like','EnemyLikeLike',1.28,'wait_move','junp'],
  28:['Spark','EnemySpark',.63,'wait','wait'],
  30:['Spiked Beetle','EnemyTogezo',.86,'walk','run_st'],
  34:['Bob-omb','EnemyBomberGreen',.91,'walk_f','countdown_run'],
  35:['Floormaster','PanelPanelFallMaster',1.04,'fly_wait','fly_attack_sign'],
  39:['Wind Wizzrobe','EnemyWizzrobe',1.48,'wait','shot'],
  40:['Fire Wizzrobe','EnemyWizzrobe',1.48,'wait','shot'],
  41:['Ice Wizzrobe','EnemyWizzrobe',1.48,'wait','shot'],
  49:['Crow','EnemyCrowly',.87,'fly_lp','glid'],
  51:['Bombarossa','ItemBomb',.74],
  59:['Gibdo','EnemyGibdos',1.57,'walk','fall'],
  66:['Stalfos','EnemyStalfosGreen',1.44,'wait','jump_st'],
  67:['Flying Skull','ObjSkullStone',.69],
  70:['Bow Moblin','EnemyMoblinSpear',1.66,'stance_wait','spear_throw'],
  71:['Lakitu','EnemyOctorok',.94,'wait','attack_st'],
  76:['Ball and Chain Soldier','EnemySoldierIronBall',1.81,'wait','throw_sign'],
  ...options.roster
 };
 // The last two coordinates are a known floor sample within each
 // enclosure. They are used only when a shutter strands a saved player.
 const arenas={
  h112_5:[48,336,208,448,184,392],
  h112_8:[48,48,192,272,120,232],
  h112_12:[32,64,208,208,120,152],
  h112_28:[0,32,240,128,120,104],
  h112_34:[32,256,192,368,104,312],
  h112_41:[48,48,192,128,120,88],
  h112_44:[32,160,224,272,120,232]
 };
 let wave,delay,recordList,managers,trigger;
 const state=()=>route().state().enemies??={};
 const level=(x,z)=>route().ground(x,z);
 const flag=n=>!!n&&palace.flag(n);
 const rows=(kind,id)=>recordList.filter(e=>e.kind===kind&&e.subtype===id);
 const inside=(x,z)=>x>.1&&z>.1&&x<W-.1&&z<H-.1;
 const above=()=>palaceMotion.airborne?.()||false;
 const flying=id=>[3,8,49,71].includes(id);
 const mage=id=>id>=39&&id<=41;
 const flyingHeight=a=>a.id===71?.78:.51;
 const yMatch=(p,h=.61)=>abs(hero.position.y-.04-level(p.x,p.z))<h;
 const alive=a=>a.hp>0&&!a.carry&&a.o.visible&&a.mode!=='cloudless';
 // Half extents at bytes 6 and 7 of the USA enemy definition's hitbox.
 // Centre the footprint on the ground anchor. Sprite lift is represented
 // by the model's height, independently of these two horizontal axes.
 const footprints={
  1:[4,4],8:[4,4],31:[4,4],47:[4,4],21:[7,8],70:[7,8],26:[7,4],35:[7,4],23:[2,3]
 },standard=[6,6];
 function overlaps(a,x,z,pad=5){
  const [w,h]=a.body;
  return abs(a.p.x-x)*16<=w+pad&&abs(a.p.z-z)*16<=h+pad
 }
 function touches(a,r,guard=true){
  if(!a.body)return contact(a.p,r,guard);
  if(overlaps(a,hero.position.x,hero.position.z))return contact(a.p,2,guard)
 }
 const fighting=()=>!!wave;
 function reset(){
  for(const a of actors)if(a.armour)for(const mat of a.armour)mat.dispose();
  wave=delay=trigger=null;recordList=managers=[];
  actors.length=shots.length=traps.length=0
 }
 function prepare(id){
  reset();recordList=R.entities[id]||[];
  managers=rows('manager',11);trigger=rows('manager',30)[0];
  // Reload after the last blow must not leave the second flag unset.
  for(const m of managers){
   const end=m.pointer>>>16,follow=after(end);
   if(follow&&flag(end)&&!flag(follow.pointer&65535))palace.set(follow.pointer&65535)
  }
 }
 function after(end){
  return recordList.find(e=>e.kind==='manager'&&(e.subtype===46||e.subtype===53)&&e.pointer>>>16===end)
 }
 function pending(){
  if(!managers.length||flag(managers.at(-1).pointer>>>16))return;
  return managers.find(m=>!flag(m.pointer>>>16)&&(!(m.pointer&65535)||flag(m.pointer&65535)))
 }
 function recover(x,y){
  const bounds=arenas[room];
  if(!bounds||!pending())return;
  const [l,t,r,b,u,v]=bounds;
  const safe=(i,j)=>clear(i/16,j/16)&&palace.type(i/16,j/16)!==8;
  // The soldiers spawn on room entry, not on a door closing. Keep the
  // open approaches too, including the ten-pixel border arrival.
  const approach=room==='h112_8'&&(x>=112&&x<128&&y<48||
   x<48&&y>=80&&y<96&&flag(0x3f)||
   x>=96&&x<144&&y>=272&&flag(0x42));
  if((approach||x>=l&&x<r&&y>=t&&y<b)&&safe(x,y))return;
  if(safe(u,v))return [u,v];
  for(let j=t+8;j<b;j+=16)for(let i=l+8;i<r;i+=16)
   if(safe(i,j))return [i,j]
 }
 function populate(){
  for(const e of recordList){
   if(e.kind==='enemy'&&!e.conditional&&!enemyLife.defeated(e))spawn(e);
   if(e.kind==='projectile')trap(e)
  }
  checkStart(false)
 }
 function checkStart(save=true){
  if(wave||delay||!managers.length||flag(managers.at(-1).pointer>>>16))return;
  if(trigger&&!flag(trigger.pointer>>>16)){
   const x=sky.X()-trigger.x,y=sky.Y()-trigger.y;
   if(x<0||y<0||x>=(trigger.type2&65535)||y>=trigger.type2>>>16)return;
   palace.set(trigger.pointer>>>16)
  }
  const m=pending();
  if(!m)return;
  const roster=recordList.filter(e=>e.kind==='enemy'&&e.prop===(m.type2&255));
  if(!roster.length)return;
  wave={m,roster,end:m.pointer>>>16};
  const old=state().health??={};
  for(const e of roster)if(old[e.addr]!==0)spawn(e,true,old[e.addr]);
  // Once closed, movement and the death checkpoint must agree about
  // which face of the shutter is still reachable.
  const repaired=recover(sky.X(),sky.Y());
  if(repaired)placeAt(hero,...repaired);
  const anchor=recover(...(roadStart||[0,0]));if(anchor)roadStart=anchor;
  if(save)palace.save()
 }
 function checkEnd(dt){
  if(delay){
   delay.frames-=dt*60;
   if(delay.frames>0)return;
   palace.set(delay.flag);delay=null;sound(3);palace.save();return
  }
  if(!wave||actors.some(a=>a.owner===wave&&a.hp))return;
  const {end,roster}=wave;wave=null;
  for(const e of roster)delete state().health[e.addr];
  palace.set(end);
  const follow=after(end);
  if(follow?.subtype===53)begin(cameraReveal(follow));
  else if(follow)delay={flag:follow.pointer&65535,frames:(follow.type2>>>8&255)||30};
  else if(end<0x8000)sound(3);
  if(end>=0x8000)checkStart(false);
  palace.save()
 }
 function* cameraReveal(m){
  const {x,y}=m;
  aim={position:new V(x/16,level(x/16,y/16),y/16)};
  yield wait((m.type2>>>8&255)||30);
  palace.set(m.pointer&65535);sound(3);
  yield wait((m.type2>>>16&255)||1);
  aim=null;palace.save()
 }
 function objective(){
  if(!wave)return;
  if(room==='h112_44')return 'Defeat the Wind Wizzrobes • Wave '+((wave.m.type2&255)-7)+' of 3';
  return ({h112_5:'Defeat the Moblins and Ice Wizzrobes',h112_8:'Dodge both chains and defeat the soldiers',
   h112_12:'Strike the Darknut from behind or after its swing',h112_28:'Defeat all three Fire Wizzrobes',
   h112_34:'Block a charge with the shield, then strike the flipped beetle',
   h112_41:'Defeat both Wizzrobes'})[room]
 }
 function tint(o,color,light=0){
  o.traverse(m=>{if(m.isMesh)shrineTint(m,color,light)})
 }
 function change(a,mode,seconds,clip){
  a.mode=mode;a.timer=seconds;a.age=0;
  if(clip)cue(a.o,clip,null,seconds)
 }
 function spawn(e,monitored=false,savedHP){
  const id=e.subtype,form=id===66&&e.type===1;
  const [name,key,size,idle,attack]=form?['Stalfos','EnemyStalfosOrange',1.45,'wait','attack_pre_st']:roster[id];
  const stats=defs[id+'_'+e.type]||defs[id+'_0'];
  const x=e.x/16,z=e.y/16,y=level(x,z);
  const o=asset(key,active,x,z,size,y+.04),shade=shadow(active,x,z,size*.49);
  shade.position.y=y+.031;o.userData.name=name;o.userData.rom=e.addr;
  const a={e,id,o,shade,idle,attack,stats,p:o.position,x,z,hp:savedHP??stats.hp,
   owner:monitored===true?wave:monitored||null,age:0,life:0,hit:0,air:0,dx:0,dz:1,mode:'idle',timer:.55+.16*(actors.length%5)};
  if(!options.temporary&&id!==5)a.body=footprints[id]||standard;
  actors.push(a);
  if(idle)cue(o,idle);
  if(id===34)o.animation.bomber=a;
  if(flying(id))a.air=flyingHeight(a);
  if(id===1)tint(o,0x68cdff,0x0b54a3);
  if(id===5)a.armour=darknutFight.equip(o,e.type);
  if(id===21||id===70){
   const hand=o.getObjectByName('attach_R');
   a.weapon=asset(id===21?'ObjMoblinSpearWeapon':'ItemBow',hand,0,id===21?.19:.06,id===21?.41:.52);
   if(id===70)a.weapon.rotation.y=pi/2
  }
  if(id===23){
   a.bait=asset('ItemRupeeRed',active,x,z,.59,y+.23);o.visible=false
  }
  if(id===28){
   const dir=(e.type2&31)*pi/16;
   a.dx=Math.round(sin(dir));a.dz=-Math.round(cos(dir));a.timer=2
  }
  if(mage(id)){
   const [c,l]=[[0x99ffce,0x065238],[0xff9063,0x62180a],[0x9fe5ff,0x003c73]][id-39];
   // The original face and gloves reappear between spells. Reuse the
   // robe's cached elemental materials as light gathers in both hands.
   a.accents=o.children.filter(m=>m.isMesh&&/^(eye|hand)_/.test(m.name))
    .map(part=>({part,base:part.material}));
   if(a.body&&id===39)tint(o,0xc1ff7f,0x2a7309);
   else tint(o,c,l);
   for(const v of a.accents){v.lit=v.part.material;v.part.material=v.base}
   change(a,'appear',40/60,'popup')
  }
  if(id===51){
   tint(o,0xde5555,0x66170a);
   a.rail=R.rails[e.addr];a.frame=0;a.index=0;
   a.air=(e.type2&1)?18/16:0
  }
  if(id===67&&!e.type){
   registerRock(Math.floor(z)*W+Math.floor(x),o);
   o.userData.skull=a;o.userData.name='Lift skull'
  }
  if(id===71){
   if(a.body)a.timer=1;
   a.cloud=skyArt.cloud(0,0,0,1.05);o.add(a.cloud);a.cloud.position.y=-.35;
   a.cloudScale=a.cloud.scale.clone()
  }
  if(id===76||id===77){
   a.ball=asset('ObjIronBall',active,x,z,.87,y+.42);
   a.links=Array.from({length:8},()=>asset('ObjChainIronBall',active,x,z,-.19,y+.61));
   a.angle=e.x<120?pi:0;a.length=.91;chain(a,0)
  }
  o.position.y+=a.air;
  options.onSpawn?.(a);
  lateFoeMotion.init(a,o);
  return a
 }
 const onSkull=(a,x,z)=>abs(a.p.x-x)<.45&&abs(a.p.z-z)<.45;
 function open(x,z){
  // The drop from 38 can put Link directly on the carryable skull
  // at (424,40) in 50. Keep both ROM positions. Permit walking off a
  // shared tile, then restore the solid edge as soon as Link is clear.
  const h=hero.position;
  if(actors.some(a=>a.id===67&&alive(a)&&a.mode==='idle'&&onSkull(a,x,z)&&
    (a.e.type||!onSkull(a,h.x,h.z))))return false
 }
 function turn(a){
  const p=hero.position,angle=Math.atan2(p.x-a.p.x,p.z-a.p.z);
  a.o.rotation.y=angle;a.dx=sin(angle);a.dz=cos(angle)
 }
 function move(a,dist,float=false){
  const p=a.p,x=p.x+a.dx*dist,z=p.z+a.dz*dist;
  if(!inside(x,z)||!float&&(!clear(x,z)||abs(level(x,z)-level(p.x,p.z))>.56))return false;
  p.x=x;p.z=z;return true
 }
 function contact(p,r,guard=true,high=false){
  if(sequence||rolling||hurt||distance(p)>r)return false;
  if(high){
   if(abs(hero.position.y+.55-p.y)>.78)return false
  }else if(above()||!yMatch(p))return false;
  if(guard&&guardIncoming(p.x-hero.position.x,p.z-hero.position.z,high))return 'blocked';
  route().hurt();return 'hurt'
 }
 function explode(a){
  const {p,o}=a;
  a.hp=0;o.visible=a.shade.visible=false;
  if(!options.temporary)enemyLife.kill(a.e);
  // Bombarossa_OnCollision spawns the same smoke as Link's bomb.
  // Ground blasts reach the crystal in 9 and the two plugs in 21.
  // Each neighbour lights its own fuse instead of recursing here.
  const groundMine=a.id===51&&!(a.e.type2&1)&&R===palaceROM;
  if(groundMine)roadItems.detonate(p.x,p.y,p.z);
  else{sound('crack');burst('stone',p.x,p.y+.23,p.z,1.1)}
  if(abs(p.y-hero.position.y)<1.17&&distance(p)<1.26)route().hurt();
  if(!groundMine)for(const b of actors)if(alive(b)&&b.id===51&&b.mode!=='fuse'&&b.p.distanceTo(p)<1.21)change(b,'fuse',.13)
 }
 function replace(a,type){
  a.hp=0;a.o.visible=a.shade.visible=false;
  const b=spawn({...a.e,subtype:66,type});
  b.p.copy(a.p);b.p.y=level(b.p.x,b.p.z)+.04;
  change(b,'recover',.49,type?'wake':'jump_ed');
  burst('chip',a.p.x,a.p.y+.38,a.p.z,.65)
 }
 function flip(a){
  a.flipped=a.body?150/60:3.1;change(a,'over',a.flipped,'stun');sound('block');
  a.o.rotation.z=pi;a.air=.8
 }
 function hit(a,power,kind){
  if(!alive(a)||a.hit>0)return false;
  const override=options.hit?.(a,power,kind);
  if(override!==undefined)return override;
  const {id,o,p}=a;
  if(id===1&&a.charged&&['sword','spin','dash'].includes(kind)){
   sound('block');burst('chip',p.x,p.y+.51,p.z,.47);
   if(yMatch(p))contact(p,1.35,false);
   return true
  }
  if(id===67){fortEnemies.crack(a);return true}
  if(id===51){
   if(kind==='bomb'&&R===palaceROM){
    if(a.e.type2&1)return false;
    if(a.mode!=='fuse')change(a,'fuse',.13)
   }else explode(a);
   return true
  }
  if(id===34){a.stun=0;change(a,'fuse',a.mode==='fuse'?.12:1.75,'countdown_run');return true}
  if(id===28){sound('block');return true}
  if(id===30&&!a.flipped){
   if(kind==='cane'||kind==='bomb')flip(a);
   else sound('block');
   return true
  }
  if(id===5){
   const x=hero.position.x-p.x,z=hero.position.z-p.z;
   if(kind==='arrow'||!darknutFight.exposed(a.mode,a.age,.52)&&x*sin(o.rotation.y)+z*cos(o.rotation.y)>=-.08){
    sound('block');burst('chip',p.x,p.y+.77,p.z,.39);return true
   }
  }
  if(id===59&&kind==='flame'){replace(a,0);return true}
  if(a.castFx)a.castFx.visible=false;
  a.hp=Math.max(0,a.hp-power);a.hit=.29;a.stun=0;
  if(a.owner)state().health[a.e.addr]=a.hp;
  if(a.hp){
   const clips=o.animation.clips;
   const clip=['damage','damage_f','stun','piyo'].find(n=>clips[n]);
   if(!a.flipped)change(a,'hurt',.31,clip||a.idle);
   burst('chip',p.x,p.y+.52,p.z,.55);sound('crack');return true
  }
  if(!a.owner&&!a.child&&!options.temporary)enemyLife.kill(a.e);
  a.shade.visible=false;
  if(a.ball){a.ball.visible=false;for(const l of a.links)l.visible=false}
  if(a.weapon)a.weapon.visible=false;
  if(a.flipped){o.rotation.z=0;p.y=level(p.x,p.z)+.04}
  options.onDeath?.(a);
  const dead=o.animation.clips;
  cue(o,dead.dead?'dead':dead.dead_f?'dead_f':dead.dead01?'dead01':'damage',null,.43);
  o.animation.once=o.animation.hideAtEnd=true;
  burst('enemy',p.x,p.y+.3,p.z,.9,o);sound('octoDead');
  // BallChainSoldier_OnDeath overrides the species drop table.
  if(id===76)itemDrops.spawn(0x57,p.x,p.z);
  else if(!a.child)itemDrops.enemy(a.e,p);
  return true
 }
 function strike(x,z,radius,kind){
  for(const a of actors){
   const p=a.p;
   if(!alive(a)||hypot(p.x-x,p.z-z)>radius||abs(level(x,z)-level(p.x,p.z))>.58)continue;
   if(kind==='sword'&&!inSwordReach(p.x,p.z,radius)||kind!=='bomb'&&abs(p.y-hero.position.y)>1.24)continue;
   hit(a,kind==='sword'?4:kind==='bomb'?12:8,kind)
  }
 }
 function arrow(x,z){
  for(const a of actors)if(alive(a)&&yMatch(a.p)&&
    (a.body?overlaps(a,x,z,3):hypot(a.p.x-x,a.p.z-z)<.56)&&hit(a,4,'arrow'))return true
 }
 function boomerang(p,seen){
  for(const a of actors){
   const {id,p:body}=a;
   if(!alive(a)||a.hit>0||a.mode==='launched'||seen.has(a)||abs(body.y-p.y)>1)continue;
   const direct=abs(level(body.x,body.z)+.77-p.y)<=.55&&
     (a.body?overlaps(a,p.x,p.z,2.5):hypot(body.x-p.x,body.z-p.z)<=.53);
   // Each Moldorm segment belongs to the same foe for the whole throw.
   const q=direct?body:a.tail?.find(({visible,position:t})=>visible&&boomerangContact(p,t,level(t.x,t.z)))?.position;
   if(!q)continue;
   if(id===28){
    // Spark_OnCollision accepts contact 0x14 and releases one Fairy
    // as the death effect ends, even when Link has full health.
    a.hp=0;a.fairy=14;a.fairyStart=time;a.o.visible=a.shade.visible=false;enemyLife.kill(a.e);
    burst('enemy',q.x,q.y+.24,q.z,.8);sound('octoDead')
   }else if([8,49,51,52].includes(id)||(id===58||id===67)&&a.air>0)hit(a,2,'boomerang');
   else if(id===71&&a.cloud.visible&&a.mode!=='wind')unseat(a);
   else if([1,3,13,21,23,26,34,35,39,40,41,48,59,66,70,80].includes(id)){
    // Moblins recover a second earlier. Keep armor, traps and hidden bait intact.
    a.stun=id===21||id===70?2:3;
    if(id===1)a.charged=false;
    burst('chip',q.x,q.y+.74,q.z,.47);sound('block')
   }else if([5,9,30,71,76,77].includes(id))sound('block');
   else continue;
   seen.add(a);return true
  }
  return false
 }
 function cane(x,z){
  for(const a of actors)if(alive(a)&&[30,67].includes(a.id)&&yMatch(a.p)&&hypot(a.p.x-x,a.p.z-z)<.6){
   if(a.id===30)flip(a);else fortEnemies.crack(a);
   return true
  }
 }
 function dash(touch){
  for(const a of actors)if(alive(a)&&a.id!==67)touch(a.o,a.shade,()=>{
   const before=a.hp;hit(a,4,'dash');return before>a.hp&&a.id!==5&&a.id!==76&&a.id!==77
  })
 }
 function flame(x,z,r){strike(x,z,r,'flame')}
 function fire(a){
  const {p,id}=a,angle=Math.atan2(a.dx,a.dz);
  const key=({21:'ObjMoblinSpearWeapon',66:'ObjStalfosBoneWeapon',70:'ItemArrow'})[id]||'ObjBlueQuartz';
  const y=level(p.x,p.z)+.68;
  const o=a.castFx?lateFoeMotion.element(id):asset(key,active,p.x,p.z,id===70?.65:id===21?.4:.52,y);
  if(a.castFx){
   o.visible=true;o.position.set(p.x+.55*a.dx,y,p.z+.55*a.dz);
   a.castFx.visible=false
  }
  o.rotation.y=angle;
  if(!a.castFx&&(mage(id)||id===71)){
   const [c,l]=({39:[0xbeffe0,0x24b58a],40:[0xff8544,0xe73909],41:[0xbbefff,0x177ff9],71:[0xffff96,0xf2bc1f]})[id];
   tint(o,c,l)
  }
  if(id===21)a.weapon.visible=false;
  const limit=!a.body?2.1:id===70?106/60:id===71?180/60:2.1;
  shots.push({o,id,dx:a.dx,dz:a.dz,x:p.x,z:p.z,y,speed:id===70?8:5.5,age:0,limit});
  sound('spit')
 }
 function missiles(dt){
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i],p=s.o.position;
   s.age+=dt;
   p.x+=dt*s.speed*s.dx;p.z+=dt*s.speed*s.dz;
   if(s.id===66){
    s.o.rotation.z+=dt*12;
    if(!options.temporary&&s.age>1){
     s.speed=0x120*60/4096;
     const t=s.age-1;
     p.y=s.y-12*t*t;
     if(p.y<=s.y-.63)s.limit=s.age
    }
   }
   if(mage(s.id)||s.id===71)s.o.rotation.y+=dt*9;
   const wall=!inside(p.x,p.z)||route().code(p.x,p.z)===15;
   const touch=!wall&&contact(p,.59,true,true);
   if(!touch&&!wall&&s.age<s.limit)continue;
   if(touch==='hurt'&&s.id===41&&!sequence)cue(hero,'dmg_b',null,.51);
   if(touch==='hurt'&&s.id===39&&!sequence){
    for(let d=0;d<6;d++){
     const h=hero.position,u=h.x+s.dx*.14,v=h.z+s.dz*.14;
     if(!route().open(u,v)||route().crosses(h.x,h.z,u,v))break;
     h.x=u;h.z=v
    }
   }
   burst('chip',p.x,p.y,p.z,.23);s.o.removeFromParent();shots.splice(i,1)
  }
 }
 function wizard(a,d){
  // The casting phase releases its projectile eight frames before
  // ending. Leave a visible recovery window before disappearing.
  switch(a.mode){
   case 'appear':
    turn(a);if(a.timer<=0)change(a,'focus',16/60,'wait');
    break;
   case 'focus':
    turn(a);if(a.timer<=0){
     const angle=Math.round(a.o.rotation.y/(pi/2))*pi/2;
     a.o.rotation.y=angle;a.dx=sin(angle);a.dz=cos(angle);
     a.fired=false;change(a,'cast',40/60,'shot')
    }
    break;
   case 'cast':
    if(!a.fired&&a.timer<=8/60){a.fired=true;if(d<=10)fire(a)}
    if(a.timer<=0)change(a,'recover',56/60,'wait');
    break;
   case 'recover':
    if(a.timer<=0)change(a,'hide',40/60,'vanish_st');
    break;
   case 'hide':
    if(a.timer<=0){
     a.o.visible=a.shade.visible=false;change(a,'gone',(32+Math.floor(gameRandom()*64))/60)
    }
    break;
   case 'gone':
    if(a.timer<=0){
     // Restrict the next apparition to the USA patrol rectangle in
     // paramB/paramC. Never teleport into the player or a sealed gate.
     for(let i=0;i<16;i++){
      const {pointer:b,type2:r}=a.e;
      const x=Math.floor((b&65535)/16+gameRandom()*(r>>>16&255)/2)+.5;
      const z=Math.floor((b>>>16)/16+gameRandom()*(r>>>24)/2)+.5;
      if(!clear(x,z)||distance({x,z})<1.38||actors.some(q=>q!==a&&q.hp&&hypot(q.p.x-x,q.p.z-z)<.96))continue;
      a.p.x=x;a.p.z=z;break
     }
     a.o.visible=a.shade.visible=true;change(a,'appear',40/60,'popup')
    }
    break
  }
 }
 function clear(x,z){
  return inside(x,z)&&route().open(x,z)&&!route().pit(x,z)&&route().code(x,z)!==23
 }
 function chain(a,dt){
  const {p,ball,links}=a;
  if(a.customChain)a.customChain(a,dt);
  else if(a.mode==='throw'){
   const t=Math.min(1,a.age/.95);
   a.length=.92+3.45*sin(pi*t);
   a.angle=a.o.rotation.y;
   if(t>=.56&&!a.pulling){cue(a.o,'throw_pull',null,.39);a.pulling=true}
  }else{
   a.angle+=dt*(a.mode==='wind'?9:3.85);a.length=.92
  }
  const dx=sin(a.angle),dz=cos(a.angle);
  let r=.3;
  for(;r<a.length;r+=.1)if(!clear(p.x+r*dx,p.z+r*dz))break;
  ball.position.set(p.x+dx*r,p.y+.49,p.z+dz*r);
  ball.rotation.x+=dt*5;
  const socket=a.o.getObjectByName('attach_R')||a.o.getObjectByName('hand_R');
  const begin=socket?socket.getWorldPosition(new V()):p.clone().add(new V(0,.69,0));
  // Use the animated grip, not the guard's facing, to orient each link.
  // Let the chain sag during the wind-up and pull taut at full extension.
  const end=ball.position,ux=end.x-begin.x,uz=end.z-begin.z;
  const length=hypot(ux,uz),slack=.04+.2*Math.max(0,1-length/3.5);
  links.forEach((l,i)=>{
   const u=(i+1)/(links.length+1);
   l.position.lerpVectors(begin,end,u);l.position.y-=slack*sin(u*pi);
   const pitch=Math.atan2(begin.y-end.y+pi*slack*cos(u*pi),length);
   l.rotation.set(pitch+(i&1)*pi/2,Math.atan2(ux,uz),0,'YXZ')
  });
  if(dt)contact(ball.position,.71,false)
 }
 function soldier(a,d,dt){
  if(a.mode==='idle'){
   turn(a);
   if(d>3&&d<7)move(a,dt*1.07);
   if(a.timer<=0&&d<=6)change(a,'wind',.68,'throw_sign')
  }else if(a.mode==='wind'&&a.timer<=0){
   if(!a.body)turn(a);
   a.pulling=false;change(a,'throw',.95,'throw_st')
  }else if(a.mode==='throw'&&a.timer<=0)change(a,'recover',.91,'throw_ed');
  else if(a.mode==='recover'&&a.timer<=0)change(a,'idle',.91,'wait');
  chain(a,dt)
 }
 function darknut(a,d,dt){
  if(a.mode==='idle'){
   turn(a);
   if(d>1.5)move(a,dt*1.68);
   if(d<2.1&&a.timer<=0)change(a,'guard',.46,'guard_lp')
  }else if(a.mode==='guard'&&a.timer<=0){
   a.left=!a.left;change(a,'swing',.85,a.left?'sword_attack_l':'sword_attack_r')
  }else if(a.mode==='swing'){
   if(a.age>.21&&a.age<.52){
    if(d>1.14)move(a,dt*4.25);
    if(a.dx*(hero.position.x-a.p.x)+a.dz*(hero.position.z-a.p.z)>0&&
     darknutFight.cuts(a.o,a.age,a.left,.52))contact(a.p,2.13)
   }
   if(a.timer<=0)change(a,'recover',.87,'wait')
  }else if(a.mode==='recover'&&a.timer<=0)change(a,'idle',.39,'walk')
 }
 function skull(a,d,dt){
  if(a.mode==='idle'){
   if(!a.e.type||d>3||!yMatch(a.p))return;
   if(a.e.type>1)return replace(a,a.e.type-2);
   change(a,'shake',30/60)
  }else if(a.mode==='shake'){
   a.o.rotation.z=.21*sin(94*a.age);
   if(a.timer<=0){a.o.rotation.z=0;change(a,'rise',6/60)}
  }else if(a.mode==='rise'){
   a.air=Math.min(6/16,a.age*60/16);
   if(a.timer<=0){turn(a);change(a,'aim',10/60)}
  }else if(a.mode==='aim'&&a.timer<=0)change(a,'dive',1.45);
  else if(a.mode==='dive'){
   a.o.rotation.x+=dt*5;
   if(!move(a,dt*a.stats.speed*60/4096)||touches(a,.71)||a.timer<=0)fortEnemies.crack(a)
  }
 }
 function* grabbed(a){
  stopRoll();dest=null;cue(hero,'dmg_air');sound('linkHurt');
  cue(a.o,'fly_return',null,.74);
  const h=hero.position,y=h.y;
  yield {duration:.74,step(t){h.y=y+4*t*t;a.p.set(h.x,h.y+.66,h.z)}};
  release(hero);
  const e=R.entrance;yield* sky.go(e.to,e.tx,e.ty,e.layer,e.direction)
 }
 function chase(a,d,dt){
  const {id,o,p}=a;
  if(a.bait?.visible){
   a.bait.rotation.y+=dt*2;
   if(d>2.42||!yMatch(p))return;
   a.bait.visible=false;o.visible=true;
   if(a.body)a.body=standard
  }
  if(a.flipped){
   a.flipped=Math.max(0,a.flipped-dt);
   if(!a.flipped){o.rotation.z=o.rotation.x=0;a.air=0;change(a,'idle',.82,a.idle)}
   return
  }
  if(id===1&&a.body&&d<=72/16&&a.age>=.5&&a.mode==='idle')a.charged=true;
  const ranged=[21,70,71].includes(id)||id===66&&a.e.type;
  if(a.mode==='idle'){
   if(d>=(id===49?10:ranged?8:6))return;
   turn(a);
   if(!ranged&&!flying(id)&&d>1.4)move(a,dt*Math.min(1.63,a.stats.speed*60/4096));
   if(a.timer<=0&&(d<3.6||ranged||flying(id)||id===30)){
    if(id===34){change(a,'fuse',2.35,'countdown_run');return}
    if(a.body&&id===70){
     const angle=Math.round(o.rotation.y/(pi/2))*pi/2;
     o.rotation.y=angle;a.dx=sin(angle);a.dz=cos(angle)
    }
    change(a,'wind',a.body&&id===21?32/60:id===35?.72:id===30?.5:.43,a.attack)
   }
  }else if(a.mode==='wind'&&a.timer<=0){
   if(id===21&&a.body){
    // SpearMoblin action 4 carries its spear at speed 0x180. The
    // weapon stays with its parent and stops when the charge stops.
    change(a,'rush',1.18,'walk')
   }else if(ranged){
    if(!a.body)turn(a);
    fire(a);change(a,'recover',1.36,a.idle)
   }else{
    const clip=({1:'jump',3:'fly',8:'attack_lp',23:'eat_st',30:'run',35:'fly_attack',49:'glid',66:'jump_lp'})[id];
    change(a,'rush',id===30?(a.body?120/60:.95):id===49?1.31:.56,clip)
   }
  }else if(a.mode==='rush'){
   const leaping=id===1||id===66;
   if(leaping)a.air=Math.max(0,.84*sin(pi*a.age/.56));
   const speed=id===21?0x180*60/4096:id===30?(a.body?0x1c0*60/4096:6.24):id===59?2.36:5.48;
   if(!move(a,speed*dt,flying(id)))a.timer=0;
   if(!leaping||a.age>=.39){
    if(id===35&&(a.body?overlaps(a,hero.position.x,hero.position.z):d<.73)&&!hurt&&!rolling&&!above()&&yMatch(p)&&!guardIncoming(p.x-hero.position.x,p.z-hero.position.z)){
     begin(grabbed(a));return
    }
    let touch=touches(a,id===59?.97:.82);
    if(!touch&&id===21){
     const x=p.x+a.dx*1.17,z=p.z+a.dz*1.17;
     if(clear(x,z))touch=contact({x,z},.59)
    }
    if(touch){
     if(id===30&&touch==='blocked')return flip(a);
     if(id===23&&touch==='hurt'){dungeon.rupees=Math.max(0,dungeon.rupees-10);hud()}
     a.timer=0
    }
   }
   if(a.timer<=0){
    if(leaping)a.air=0;
    change(a,'recover',id===1&&a.body?1:.78,leaping?'jump_ed':a.idle)
   }
  }else if(a.mode==='recover'&&a.timer<=0){
   if(a.weapon)a.weapon.visible=true;
   change(a,'idle',.47,a.idle)
  }
 }
 function bomb(a,dt){
  if(a.mode==='fuse'){
   if(a.timer<=0)return explode(a);
   if(a.id===34){turn(a);move(a,dt*3.13)}
   a.o.rotation.z=.14*sin(23*a.age);return
  }
  if(a.id!==51)return;
  a.air=((a.e.type2&1?18:0)+[0,1,2,3,4,3,2,1][Math.floor(a.life*60/16)%8])/16;
  if(a.rail){
   let frames=dt*60;
   while(frames>0){
    const [direction,ticks,speed]=a.rail[a.index];
    if(direction===254){a.index-=ticks;continue}
    const at=Math.min(ticks-a.frame,frames);a.frame+=at;frames-=at;
    const r=direction*pi/16;
    if(direction!==255){a.p.x+=sin(r)*at*speed/4096;a.p.z-=cos(r)*at*speed/4096}
    if(a.frame>=ticks){a.frame=0;a.index++}
   }
  }
  if(distance(a.p)<.71&&abs(a.p.y-hero.position.y)<.79&&!rolling)explode(a)
 }
 function spark(a,dt){
  // The Spark's six-pixel hitbox is centred one pixel below its
  // origin. Test its leading edge before its centre reaches the wall.
  const dist=dt*a.stats.speed*60/4096,lead=dist+6/16;
  const wall=!clear(a.p.x+lead*a.dx,a.p.z+1/16+lead*a.dz)||!move(a,dist);
  if(wall||a.timer<=1e-8){
   const dx=a.dx,turn=!!a.e.type===wall?1:-1;
   a.dx=-a.dz*turn;a.dz=dx*turn;a.timer=2
  }
  a.o.rotation.y=Math.atan2(a.dx,a.dz);
  a.air=.22+.08*sin(time*6);touches(a,.72,false)
 }
 function unseat(a){
  a.cloud.visible=false;a.shade.visible=false;
  if(a.castFx)a.castFx.visible=false;
  change(a,'cloudless',.42,'damage');burst('chip',a.p.x,a.p.y,a.p.z,.64);sound('block')
 }
 function lakitu(a,d,dt){
  if(a.mode==='cloudless'){
   a.air=.78-3*(a.age/.42)**2;
   if(a.timer<=0){
    a.hp=0;a.o.visible=false;enemyLife.kill(a.e);sound('octoDead')
   }
   return
  }
  const p=hero.position,dx=a.p.x-p.x,dz=a.p.z-p.z,yaw=hero.rotation.y;
  const front=dx*sin(yaw)+dz*cos(yaw),side=abs(dx*cos(yaw)-dz*sin(yaw));
  if(gustShot.available()&&yMatch(a.p)&&front>=0&&front<=gust.range&&side<.68+front*.19&&clearGustLine(a.p)){
   // Lakitu's jar tolerance is 0x3c. All three Palace clouds hover
   // over gaps, so a cloudless rider drops out of combat.
   a.pull=(a.pull||0)+dt*60;
   a.cloud.scale.copy(a.cloudScale).multiplyScalar(Math.max(.12,1-a.pull/70));
   if(a.pull>=60-1e-8)unseat(a);
   return
  }
  if(a.pull){a.pull=0;a.cloud.scale.copy(a.cloudScale)}
  // Lakitu aims once per bolt, including the optional second throw.
  // Walking directly under the cloud or out of its rectangle breaks
  // acquisition, but cannot steer a throw that has already started.
  if(a.mode==='idle'){
   if(abs(dx)>0x70/16||abs(dz)>0x50/16||d<=0x28/16){a.timer=1;return}
   turn(a);
   if(a.timer>1e-8)return;
   a.followUp=false
  }else if(a.mode==='recover'){
   if(a.timer>1e-8)return;
   if(!a.followUp){change(a,'idle',180/60,a.idle);return}
   turn(a)
  }else if(a.mode==='wind'){
   if(a.timer<=1e-8){
    fire(a);
    a.followUp=!a.followUp&&gameRandom()<.5;
    change(a,'recover',(a.followUp?15:30)/60,'attack_ed')
   }
   return
  }else return;
  const angle=Math.round(a.o.rotation.y*16/pi)*pi/16;
  a.o.rotation.y=angle;a.dx=sin(angle);a.dz=cos(angle);
  change(a,'wind',.43,a.attack)
 }
 function trap(e){
  const x=e.x/16,z=e.y/16,y=level(x,z);
  if(e.subtype===30){
   // SpikedRollers_Action1 reverses at the signed low halfword.
   const span=(e.pointer<<16>>16)/16,speed=(e.pointer>>>16)/4096;
   const parts=[];
   for(let i=0;i<=e.type;i++){
    const o=shrineModel('ObjRollingSpike',active,x,z+i+.5,.89,.82,1,y+.04,pi/2);
    o.userData.rom=e.addr;parts.push(o)
   }
   traps.push({e,span,speed,parts,x,z,t:0})
  }else if(e.subtype===29){
   const parts=Array.from({length:5},(_,i)=>{
    const o=group(active,x,y+.05,z);o.userData.rom=e.addr;
    shrineEmber(o,0,0,0,1.04-i*.1);return o
   });
   traps.push({e,x,z,parts,history:[],dir:Math.floor(gameRandom()*4),t:0})
  }
 }
 function trapsStep(dt){
  for(const a of traps){
   if(a.e.subtype===30){
    a.t+=dt*60;
    const w=abs(a.span),offset=w-abs(w-a.t*a.speed%(2*w));
    for(const o of a.parts){
     o.position.x=a.x+Math.sign(a.span)*offset;
     o.rotation.order='YXZ';o.rotation.x=-Math.sign(a.span)*offset/.41;contact(o.position,.78,false)
    }
   }else{
    // Five Winder segments, eight stored positions per segment. The
    // head runs at speed 0x140 and turns at a wall or railing.
    a.t+=60*dt;
    while(a.t>=1){
     a.t--;
     const theta=a.dir*pi/2,x=a.x+sin(theta)*1.25/16,z=a.z-cos(theta)*1.25/16;
     if(!clear(x,z))a.dir=(a.dir+(gameRandom()<.5?1:3))%4;
     else{a.x=x;a.z=z}
     a.history.unshift([a.x,a.z]);
     if(a.history.length>33)a.history.pop()
    }
    for(const [i,o] of a.parts.entries()){
     const row=a.history[i*8];
     if(row)o.position.set(row[0],level(...row)+.065,row[1]);
     o.rotation.z=.15*sin(time*12-i);o.rotation.x=.15*cos(time*12-i);
     contact(o.position,.59,false)
    }
   }
  }
 }
 function jarImpact(a){hit(a,a.hp,'bomb')}
 function update(dt){
  if(sequence)return;
  checkStart();
  for(const a of actors){
   if(a.fairy>0&&a.fairyStart!==time&&(a.fairy-=dt*60)<=0)itemDrops.spawn(96,a.p.x,a.p.z);
   if(!a.hp||a.carry)continue;
   if(a.stun>0){
    lateFoeMotion.paused(a);a.stun-=dt;
    if(a.stun<=1e-8)a.stun=0;
    continue
   }
   const {id,p}=a,d=distance(p);
   if(!options.temporary&&a.hit<=0&&(id===58||id===67&&a.e.type===1||id===3)&&
      gustShot.drawTrap(a,dt,actors,jarImpact))continue;
   a.life+=dt;a.age+=dt;a.timer-=dt;a.hit=Math.max(0,a.hit-dt);
   if(a.mode==='hurt'){
    if(a.timer<=0){
     if(a.weapon)a.weapon.visible=true;
     change(a,mage(id)?'focus':'idle',.49,a.idle)
    }
   }else if(a.behavior)a.behavior(a,d,dt);
   else if(id===67)skull(a,d,dt);
   else if(id===28)spark(a,dt);
   else if(id===71&&R===palaceROM)lakitu(a,d,dt);
   else if(id===51||a.mode==='fuse')bomb(a,dt);
   else if(mage(id))wizard(a,d);
   else if(id===76)soldier(a,d,dt);
   else if(id===5)darknut(a,d,dt);
   else chase(a,d,dt);
   if(sequence)return true;
   if(!a.hp)continue;
   if(flying(id)&&a.mode!=='cloudless')a.air=flyingHeight(a)+.11*sin(time*5);
   const y=level(p.x,p.z);p.y=y+.04+a.air;
   a.shade.position.set(p.x,y+.035,p.z);
   lateFoeMotion.combat(a,d)
   if(id===5)darknutFight.signal(a.o,a.mode,a.age)
  }
  missiles(dt);trapsStep(dt);
  if(!sequence)checkEnd(dt);
  return !!sequence
 }
 const music=()=>!!(wave?.m.pointer&65535);
 return {reset,prepare,populate,update,open,objective,recover,fighting,music,
  strike,arrow,boomerang,cane,dash,flame,actors,traps,shots,
  spawn,trap,turn,move,enemyContact:contact,touches,overlaps,clear,change,chain,tint,hit,grabbed}
}
const palaceEnemies=createDungeonCombat(palaceROM,()=>palace);
