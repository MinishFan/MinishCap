'use strict';
// Separate parties keep the road, dungeon waves and first-visit story
// actors independent, while sharing rigs, attacks and armour behaviour.
function createRoadEnemies({damage=()=>roadHurt(),indoor=false}={}){
 const enemies=[],covers=new Set(),eyegores=[];
 // Roaming actors occupy the base grid even while Link crosses above.
 const floorAt=(x,z)=>groundHeight(x,z,1);
 const woodsIce=()=>room==='h53_5'||room==='h53_6';
 const hiddenBySize=()=>tiny&&!windRoute.large(room)&&!townRoute.macro()&&!woodsIce();
 let quiet=0,nextAttack=0,hidden=false;
 // enemy.h ID, donor, model height, hits, attack range and maximum travel.
 const roster={
  0:['Octorok','EnemyOctorok',1.04,1,6.6,0],
  1:['Chuchu','ShrineSlug',.86,1,3.8,2.4],
  2:['Leever','EnemyLeever',.86,1,4.7,5.25],
  3:['Peahat','EnemyPeahat',.89,2,0x30/16,5.25],
  8:['Keese','EnemyKeese',.69,1,5.4,5.6],
  11:['Spiny Chuchu','SpinyChuchu',.94,1,4,3.25],
  13:['Moldorm','EnemyTail',.78,3,4,7],
  15:['Moldworm','EnemyTail',.95,4,7,9],
  17:['Pesto','ShrinePesto',.89,1,4.4,4.45],
  21:['Spear Moblin','EnemyMoblinSpear',1.69,2,0x40/16,9],
  28:['Spark','EnemySpark',.68,1,0,9],
  32:['Helmasaur','EnemyHiploop',.79,1,5.6,6],
  33:['Falling Boulder','ObjFallingRock',1.07,0,0,0],
  38:['Tektite','EnemyTektight',.81,2,4.3,2.95],
  43:['Eyegore','ObjEyegoreFigure',-1.96,3,0,0],
  44:['Rope','EnemyRope',.76,1,6,7],
  45:['Small Pesto','ShrinePesto',.57,1,3.65,2.3],
  46:['Acro-Bandit','EnemyHeiho',.9,5,5,10],
  48:['Keaton','NpcFox',.97,2,7.64,8.25],
  49:['Crow','EnemyCrowly',.77,1,9.87,10.25],
  50:['Mulldozer','ShrineBeetle',.64,2,4.7,5.07],
  53:['Spiny Beetle','EnemyHidy',1.21,1,3.5,2.45],
  60:['Golden Octorok','EnemyOctorok',1.04,64,7.5,Infinity],
  61:['Golden Tektite','EnemyTektight',.81,64,7.5,2.95],
  62:['Golden Rope','EnemyRope',.76,64,7.5,Infinity],
  70:['Bow Moblin','EnemyMoblinSpear',1.69,2,0x40/16,0]
 };
 // Eyegore_Init snaps to (x & ~15, (y & ~15) + 12). Its four obstacle
 // tiles start at COORD_TO_TILE_OFFSET(8,20), centred on a tile corner.
 function blocked(x,z){
  if(covers.size&&!tiny&&covers.has((z|0)*W+(x|0)))return true;
  for(const {position:p,hp,solid} of eyegores)
   if(hp&&solid!==false&&x>=p.x-1&&x<p.x+1&&z>=p.z-1&&z<p.z+1)return true;
  return false
 }
 function reset(){
  for(const e of enemies){
   if(e.record.fusion)townGolden.dispose(e);
   if(e.band){
    for(const {actor,shade} of e.band){
     actor.animation.skeleton.dispose();actor.removeFromParent();shade.removeFromParent()
    }
    continue
   }
   e.actor.animation?.skeleton.dispose();
   for(const segment of e.tail||[]){
    segment.animation.skeleton.dispose();segment.removeFromParent()
   }
   e.blueShell?.dispose();e.redShell?.dispose();e.sparkShell?.dispose();
   e.actor.removeFromParent();e.shade.removeFromParent();e.shot?.removeFromParent();
   if(e.stone)takeBeetleStone(e);
   if(e.id===17||e.id===45||e.id===50||e.electric)for(const m of e.actor.children)if(m.isMesh)m.material.dispose();
   for(const spark of e.sparks||[]){
    spark.animation?.skeleton.dispose();spark.removeFromParent();
    for(const s of spark.children)if(s.isMesh)s.material.dispose()
   }
  }
  covers.clear();eyegores.length=enemies.length=0
 }
 function spawn(records=crenelROM.entities[room]||[],append=false){
  if(!append)reset();quiet=indoor?.67:1.5;nextAttack=0;hidden=hiddenBySize();
  Object.assign(effects,{
   roadHop:'SE_ENE_TEKTIGHT/113_0003_SE_ENE_TEKTIGHT_JUMP',
   roadLand:'SE_ENE_TEKTIGHT/113_0004_SE_ENE_TEKTIGHT_LANDING',
   roadZol:'SE_ENE_ZOL/121_0005_SE_ENE_ZOL_RED_JUMP',
   roadSpear:'SE_ENE_MOBLIN/086_0006_SE_ENE_MOBLIN_SP_VO_THROW',
   roadMoblin:'SE_ENE_MOBLIN/086_0003_SE_ENE_MOBLIN_SP_VO_DEAD',
   roadBeetle:'SE_ENE_HIDY/065_0001_SE_ENE_HIDY_DEAD',
   roadRotor:'SE_ENE_PEAHAT/094_0004_SE_ENE_PEAHAT_FLY_ST',
   helmOff:'SE_ENE_HIPLOOP/067_0004_SE_ENE_HIPLOOP_MASK',
   helmDead:'SE_ENE_HIPLOOP/067_0001_SE_ENE_HIPLOOP_DEAD',
   spinyStab:'SE_ENE_URCHIN/117_0001_SE_ENE_SEAURCHIN_STAB',
   beetleRush:'SE_ENE_HIDY/065_0003_SE_ENE_HIDY_MOVE_ST'
  });
  const dream=room==='h68_0';
  for(const record of records){
   const slug=record.subtype===16&&(townRoute.macro()||room==='h53_9'||woodsIce());
   const beetle=(dream||room==='h15_0'||room==='h19_0')&&record.subtype===7;
   const id=slug?1:beetle?50:record.subtype;
   const diggingWorm=id===13&&(room==='h19_3'||room==='h25_1');
   if((id===13||id===28)&&room!=='h20_0'&&!diggingWorm||id===15&&room!=='h17_3')continue;
   if(id>=60&&id<=62&&!record.fusion)continue;
   // bombCaves owns the outdoor/cavern Keese.
   if(record.kind!=='enemy'||!roster[id]||(!dream&&!record.fusion&&((id===8&&!indoor&&!fortRoute.here()&&!sky.here()&&room!=='h65_0')||enemyLife.defeated(record))))continue;
   if(!dream&&id===2&&!sky.here()&&(typeof windROM==='undefined'||!windROM.entities[room]))continue;
   if(!dream&&[43,44,46,48,49,70].includes(id)&&!(stage>=19&&stage<=22&&[46,48,49].includes(id))&&
      !(room==='trilby'&&id===48&&record.list===0xf80ec)&&
      !(room==='east'&&record.list===0xf7610&&id===46)&&
      (typeof wildROM==='undefined'||!wildROM.entities[room])&&(typeof windROM==='undefined'||!windROM.entities[room])&&!fortRoute.here()&&!sky.here())continue;
   let [name,key,size,hp,range,leash]=roster[id];
   // gEnemyDefinition_1[0] has four health units. The first sword deals
   // two per strike. The green Zol rig supplies pop, jump and piyo.
   const green=id===1&&!slug&&!record.type&&firstRoadFight();
   const electric=room==='h22_0'&&id===1&&record.type===2;
   if(electric){name='Blue Chuchu';hp=4;range=0x38/16}
   if(green){name='Green Chuchu';hp=2;range=0x38/16}
   if(beetle){hp=1;name='Beetle'}
   const ascentBeetle=id===53&&['south','center','cliffs','summit','ridge','flameGate'].includes(room);
   const rotor=id===3&&['center','summit','flameGate'].includes(room);
   const blue=id===38&&room==='summit'&&record.type===1;
   if(ascentBeetle){hp=2;range=0x30/16}
   if(rotor)name='Red Peahat';
   if(blue){name='Blue Tektite';hp=3;leash=9}
   // gEnemyDefinition_2[1] has eight quarter-units of health.
   const veilLeever=id===2&&record.type===1&&(room==='h51_7'||room==='h10_0');
   if(veilLeever){name='Blue Leever';hp=8}
   if(id===50&&(room==='pm1'||room==='pm3'))hp=3;
   if(id===1&&record.type===1)key='EnemyZolRed';
   if(slug){name='Sluggula';key='EnemyZolRed';hp=3}
   // gEnemyDefinition_32. The bracelet chamber holds the blue variant.
   const caveDozer=id===50&&(room==='h98_2'||room==='h98_3'||room==='castorMinish2'||temple.here());
   const cavePesto=id===17&&temple.here();
   if(caveDozer)hp=record.type?8:6;
   if(cavePesto)hp=4;
   if(diggingWorm)hp=10; // USA gEnemyDefinition_D, type 0 head
   const x=id===43?record.x>>4:record.x/16,z=id===43?record.y>>4:record.y/16;
   const actor=id===17||id===45||id===50||electric?
    shrineFight.model(key.slice(6),active,x,z,size,electric||beetle?undefined:'shrine'):asset(key,active,x,z,size);
   actor.userData.name=name;actor.userData.rom=record.addr;
   if(id===0&&record.type)actor.rotation.y=pi;
   const air=id===3?5/16:id===8?.81:id===45?.87:id===17?1.1:id===49?.42:0,p=actor.position;
   p.y=floorAt(x,z)+.04+air;
   const shade=shadow(active,x,z,id===43?1:id===21||id===70?.7:.46);
   shade.position.y=floorAt(x,z)+.033;
   const e={id,record,actor,shade,hp,range,leash,air,position:p,origin:p.clone(),state:'idle',
    timer:record.type*.24+.3,age:0,turn:enemies.length*1.23};
   if(rotor){
    e.rotor=true;cue(actor,'fly');
    // Warm the donor's dark body without dyeing its pale rotor blades.
    const body=actor.getObjectByName('body_low__MI_body');
    e.redShell=body.material=body.material.clone();
    e.redShell.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec3 c=diffuseColor.rgb;
      float darkBody=1.0-smoothstep(.04,.18,max(c.r,max(c.g,c.b)));
      diffuseColor.rgb=mix(c,vec3(.39,.012,.008)+c*vec3(2.,.56,.52),darkBody);`)
    }
   }
   if(blue){
    e.blue=true;
    const shell=actor.children.find(m=>m.name.startsWith('body_low'));
    e.blueShell=shell.material=shell.material.clone();
    e.blueShell.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec3 c=diffuseColor.rgb;
      diffuseColor.rgb=mix(c,c.bgr*vec3(.76,1.42,1.12)+vec3(0.,.11,0.)*c.r,smoothstep(.04,.18,c.r-max(c.g,c.b)));`)
    }
   }
   if(id===0){
    e.shot=makeRock();
    if(record.type===1){
     // Keep the LA head pattern, highlights and separate eye material.
     actor.userData.name='Blue Octorok';
     const shell=actor.children.find(m=>m.name.startsWith('head_low'));
     e.blueShell=shell.material=shell.material.clone();
     e.blueShell.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
       float warmShell=smoothstep(.02,.16,diffuseColor.r-max(diffuseColor.g,diffuseColor.b));
       vec3 blueShell=diffuseColor.bgr*vec3(.65,1.3,1.27)+vec3(.0,.19,.04)*diffuseColor.r;
       diffuseColor.rgb=mix(diffuseColor.rgb,blueShell,warmShell);`)
     }
    }
   }
   if(beetle)e.timer=1;
   if(id===8)cue(actor,'fly_wait');
   if(id===13||id===15){
    cue(actor,'wait_move01');e.trail=[];
    e.tail=Array.from({length:id===15?7:3},(_,n)=>asset('EnemyTail',active,x,z,size*(.82-.086*n),p.y));
    if(id===15){
     const left=(record.pointer&65535)/16,top=(record.pointer>>>16)/16;
     e.bounds=[left,top,left+((record.type2>>>16)&255)/2,top+(record.type2>>>24)/2]
    }
   }
   if(id===28){
    const heading=record.type2*pi/16;
    e.dx=sin(heading);e.dz=-cos(heading);e.timer=2
   }
   if(id===48){
    // KeatonDagger follows its parent. Fit the short blade to the fox's
    // muzzle rather than making it a separate free-flying projectile.
    e.dagger=asset('ItemSwordLv1',actor.getObjectByName('nose'),0,0,.76);
    e.dagger.visible=false
   }
   if(id===43){actor.rotation.y=0;eyegores.push(e)}
   if(id===33){
    // Keep falling-rock randomness separate from gameplay drop rolls.
    e.seed=record.addr;
    e.timer=((record.type===1?256:record.type===2?512:0)+(rockRoll(e)&0x70))/60
   }
   if(id===11){
    if(indoor)e.delay=(record.type2>>>8)/60;
    // Keep the urchin shell centred on the Zol as its squash track plays.
    e.spines=asset('ChuchuThorns',actor.getObjectByName('center'),0,-.17,1);
    e.spines.visible=false;e.spines.scale.setScalar(.7)
   }
   if(id===32){
    e.mask=asset('ObjHiploopMask',actor.getObjectByName('nose'));
    e.mask.scale.setScalar(1);e.mask.position.fromArray(hiploopMaskOrigin)
   }
   if(id===21){
    // MoblinSpear_Action1 follows its parent throughout the rush.
    const hand=actor.getObjectByName('attach_R');
    e.weapon=asset('ObjMoblinSpearWeapon',hand,0,.19,.41);
    e.weapon.position.y=-.005
   }
   if(id===70){
    e.weapon=asset('ItemBow',actor.getObjectByName('attach_R'),0,.06,.71);
    e.weapon.rotation.y=pi/2;
    e.nocked=asset('ItemArrow',e.weapon,0,.14,1.05,.44);
    e.nocked.rotation.x=pi/2;e.nocked.visible=false;
    e.shot=asset('ItemArrow',active,0,0,.68);
    e.shot.visible=false
   }
   if(id===53){
    e.grass=actor.children.find(m=>m.name.startsWith('Grass_'));
    e.ascentBeetle=ascentBeetle;
    if(record.type===1&&(room==='ruins5'||ascentBeetle)){
     // SpinyBeetle_Init creates OBJECT_ON_BEETLE using the enemy type.
     // These two use a liftable stone, not the donor's grass mesh.
     e.stone=asset('ObjRock',active,x,z,-1.02,p.y);
     e.stone.userData.beetle=()=>takeBeetleStone(e,true);
     e.stone.visible=!hidden;e.grass.visible=false;hideBeetle(e)
    }else if(ascentBeetle)hideBeetle(e)
   }
   actor.visible=shade.visible=(!hidden||id===43)&&id!==33&&!e.delay;
   if(slug){
    e.slug=e.caveHP=true;e.seed=record.addr;
    if(record.type===0){
     e.air=128/16;actor.visible=shade.visible=false;
     enter(e,'ceiling',0)
    }else slugWalk(e)
   }
   if(caveDozer||cavePesto||diggingWorm||veilLeever)e.caveHP=true;
   if(veilLeever)actor.traverse(m=>{if(m.isMesh)shrineTint(m,0x699eff,0x12305c)});
   if(electric){
    e.electric=e.caveHP=true;actor.visible=shade.visible=false;enter(e,'buried',0);
    for(const s of actor.children)if(s.isMesh&&!s.name.startsWith('eye'))s.material.color.setHex(0x348bff);
    e.sparks=Array.from({length:3},()=>{
     const o=asset('EnemySpark',active,x,z,.32);
     for(const s of o.children)if(s.isMesh){
      s.material=s.material.clone();s.material.emissive.setHex(0x71cdff)
     }
     return o
    });
    discharge(e)
   }
   if(id===2){actor.visible=shade.visible=false;enter(e,'buried',.5)}
   if(green){e.green=true;actor.visible=shade.visible=false;enter(e,'buried',0)}
   if(id===50&&room==='bowCave'){
    actor.rotation.y=(record.addr-record.list)/16*2*pi/5;
    cue(actor,'walk');enter(e,'scatter',.69)
   }
   if(id===46)initBand(e,size);
   if(record.fusion){
    townGolden.attach(e);
    // Keep the cartridge identity on the record. Use the Tektite's
    // native jump, landing and damage clips with its golden health.
    if(id===61){e.id=38;e.state='idle'}
   }
   earlyEnemyMotion.bind(actor,e);
   if(!record.fusion)earlyEnemyMotion.dress(e);
   enemies.push(e)
  }
 }
 // After a rush the beetle settles on its new tile for 120 frames.
 // Never close the floor under Link or overwrite another loose stone.
 function hideBeetle(e){
  const p=e.position,x=(p.x|0)+.5,z=(p.z|0)+.5,i=(z|0)*W+(x|0);
  if(roomRocks.has(i)||e.state==='rest'&&(!valid(x,z,1)||distance({x,z})<1)||
     e.ascentBeetle&&(hero.position.x|0)===(x|0)&&(hero.position.z|0)===(z|0))return false;
  p.set(x,floorAt(x,z)+.04,z);e.origin.copy(p);e.covered=true;
  if(e.ascentBeetle)covers.add(i);
  if(e.stone){e.stone.position.copy(p);registerRock(i,e.stone)}
  for(const m of e.actor.children)if(m.isMesh)m.visible=m===e.grass&&!e.stone;
  return true
 }
 function exposeBeetle(e){
  if(e.ascentBeetle&&e.covered)covers.delete((e.position.z|0)*W+(e.position.x|0));
  e.covered=false;
  if(e.stone){
   const i=e.stone.userData.rockCell;
   if(roomRocks.get(i)===e.stone)roomRocks.delete(i)
  }
  for(const m of e.actor.children)if(m.isMesh&&m!==e.grass)m.visible=true
 }
 function takeBeetleStone(e,lift=false){
  exposeBeetle(e);
  delete e.stone.userData.beetle;
  if(!lift)e.stone.removeFromParent();
  e.stone=null;
  if(lift&&e.ascentBeetle){enter(e,'stun',48/60);cue(e.actor,'kyoro')}
 }
 function cutBeetleGrass(e){
  exposeBeetle(e);e.grass.visible=false;
  const p=e.position;burst('leaf',p.x,p.y+.51,p.z,.89);
  enter(e,'stun',48/60);cue(e.actor,'kyoro')
 }
 function enter(e,phase,duration){
  e.state=phase;e.timer=duration;e.age=0
 }
 function stopShot(e){
  if(!e.shot?.visible)return;
  if(e.id===0)breakShot(e.shot);
  else{e.shot.visible=false;e.weapon.visible=e.hp>0}
 }
 function strike(x,z,radius,radial=false,only=null){
  if(hiddenBySize()||sequence)return;
  for(const e of enemies){
   if(only&&only!==e)continue;
   if(e.band){hitBand(e,x,z,radius,radial);continue}
   const p=e.position,a=e.actor;
   if(!e.hp||!a.visible||gustShot.busy(e)||e.state==='hurt'||e.state==='falling'||e.air>1.3||
      hypot(p.x-x,p.z-z)>radius||!only&&abs(groundHeight(x,z)-floorAt(p.x,p.z))>.55)continue;
   if(!radial&&!inSwordReach(p.x,p.z,radius))continue;
   const blade=!radial||roadItems.spinning;
   if(e.caveHP){
    strikeOne(e,x,z,only?4:blade?windCombat.bladeDamage()*(radial?2:1):8,blade);continue
   }
   const wildBlade=blade&&windRoute.here()&&(e.id===44||e.id===53||e.id===50&&room==='bowCave');
   // The starter blade takes two of four health units on Peahats and
   // exposed Spiny Beetles, and two of six on the blue Tektite.
   const mountain=e.ascentBeetle||e.rotor||e.blue||e.id===50&&(room==='pm1'||room==='pm3');
   if(mountain&&!only){
    strikeOne(e,x,z,blade?windCombat.bladeDamage()*(radial?1:.5):5,blade);continue
   }
   // gEnemyDefinition_15 gives both Spear Moblins eight quarter units.
   const hit=wildBlade||blade&&e.id===21?windCombat.bladeDamage()/4:1;
   strikeOne(e,x,z,radial?2*hit:hit,blade)
  }
 }
 function dash(contact){
  if(hiddenBySize())return;
  const h=hero.position;
  for(const e of enemies){
   if(!e.hp||gustShot.busy(e)||e.state==='hurt'||e.id===43)continue;
   if(e.band){
    for(const m of e.band)if(!m.dead&&m.air<=.76)contact(m.actor,m.shade,()=>{
     hitBand(e,h.x,h.z,1,false,m);return m.dead
    });
    continue
   }
   contact(e.actor,e.shade,()=>{
    const hp=e.hp;strikeOne(e,h.x,h.z,1,true);return e.hp<hp
   })
  }
 }
 function strikeOne(e,x,z,power,blade){
  if(e.state==='latched')return;
  const p=e.position,a=e.actor;
  if(e.id===28){sound('block');burst('chip',p.x,p.y+.25,p.z,.32);return}
  if(e.dagger)e.dagger.visible=false;
  if(e.nocked)e.nocked.visible=false;
  if(e.electric){
   if(e.charged&&blade){shock(e);return}
   // Chuchu_OnCollision kills type 2 for either arrow or bomb contact.
   if(!blade)power=e.hp;
   discharge(e)
  }
  // Peahat hitType 0x70 ignores sword contact until its rotor is disabled.
  if(blade&&e.rotor&&!e.grounded){sound('block');burst('chip',p.x,p.y+.5,p.z,.32);return}
  // The stone body only wakes to an arrow in the eye. Link does not
  // carry the Bow on his first visit to the swamp.
  if(e.id===43){
   sound('block');burst('chip',p.x,p.y+.74,p.z,.4);return
  }
  if(blade&&e.mask&&(x-p.x)*sin(a.rotation.y)+(z-p.z)*cos(a.rotation.y)>=0){
   sound('block');cue(a,'guard');burst('chip',p.x,p.y+.5,p.z,.32);return
  }
  if(blade&&e.spines?.visible){
   sound('block');e.spines.visible=false;enter(e,'rest',1);cue(a,'jump_ed');return
  }
  if(e.stone){
   if(e.ascentBeetle&&!blade||blade&&!dojoRooms.learned(1)){
    sound('block');burst('chip',p.x,p.y+.51,p.z,.32);return
   }
   takeBeetleStone(e);burst('stone',p.x,p.y+.36,p.z,.8)
  }else if(e.grass?.visible){
   if(e.ascentBeetle){
    const hidden=e.covered;cutBeetleGrass(e);
    if(hidden&&blade)return
   }else{e.grass.visible=false;burst('leaf',p.x,p.y+.51,p.z,.89)}
  }
  stopShot(e);
  if(typeof townRent!=='undefined')power=townRent.attack(power);
  if(e.record.fusion)power*=4; // Road hits count full hearts. Golden health uses the USA quarter units.
  e.hp=Math.max(0,e.hp-power);
  if(e.hp){
   enter(e,'hurt',.31);sound('crack');burst('chip',p.x,p.y+.4,p.z,.36);
   cue(a,e.tail?'damage01':e.id===21||e.id===70?'damage_f':e.slug?'jump':e.id===44||e.id===62||e.id===1||e.id===11?'piyo':'damage',null,.29,.035);
   return
  }
  e.shade.visible=false;e.state='dead';
  if(room!=='h68_0'&&!e.record.fusion)enemyLife.kill(e.record);
  for(const segment of e.tail||[])segment.visible=false;
  cue(a,e.tail?'dead01':e.id===21||e.id===70?'dead_f':e.id===48?'damage':'dead',null,.43,.03);
  a.animation.once=true;a.animation.hideAtEnd=true;
  burst('enemy',p.x,p.y+.1,p.z,.74,a);
  sound(e.id===21||e.id===70?'roadMoblin':e.id===32?'helmDead':e.id===53||e.id===50?'roadBeetle':'octoDead');
  if(e.record.fusion)townGolden.defeat(e);
  else itemDrops.enemy(e.record,p)
 }
 function arrow(e){
  strike(e.position.x,e.position.z,.64,true,e)
 }
 // Cancel the attack without spending health or setting sword invulnerability.
 // A Moblin recovers in 120 ticks, the other ordinary enemies in 180.
 function stun(e){
  if(e.electric)discharge(e);
  if(e.grass?.visible)cutBeetleGrass(e);
  if(e.spines)e.spines.visible=false;
  if(e.dagger)e.dagger.visible=false;
  if(e.nocked)e.nocked.visible=false;
  if(e.state==='latched'){e.shade.visible=true;e.actor.rotation.z=0}
  stopShot(e);
  if(e.shots)for(const o of e.shots)stopShot(o);
  e.contact=false;e.air=0;
  const moblin=e.id===21||e.id===70;
  enter(e,'stun',moblin?2:3);
  const clip=e.slug?'jump_ed':e.actor.animation.clips.piyo?'piyo':e.tail?'damage01':
   e.id===53?'kyoro':moblin?'damage_f':'damage';
  cue(e.actor,clip,null,.29)
 }
 // USA gCollisionMtx, hurt type 0x14. Test the actual body on its own
 // floor, including exposed band members and the segments behind a worm.
 function boomerang(p,seen){
  if(hiddenBySize())return false;
  const touches=q=>abs(q.y+.4-p.y)<=.9&&boomerangContact(p,q,floorAt(q.x,q.z));
  for(const e of enemies){
   if(!e.hp||seen.has(e)||gustShot.busy(e)||e.state==='hurt'||e.id===43)continue;
   if(e.band){
    const member=e.band.find(m=>!m.dead&&m.actor.visible&&touches(m.actor.position));
    if(!member)continue;
    // Pause their shared rise/tower clock so recovery keeps the stack intact.
    e.stun=3;
    for(const m of e.band)if(!m.dead&&m.actor.visible)cue(m.actor,'stun');
    const q=member.actor.position;
    burst('chip',q.x,q.y+.46,q.z,.31);sound('crack');seen.add(e);return true
   }
   if(!e.actor.visible)continue;
   const q=touches(e.position)?e.position:e.tail?.find(s=>s.visible&&touches(s.position))?.position;
   if(!q)continue;
   if(e.id===28){
    // Spark action 2 converts to item 0x60 after 14 ticks. Reserve the
    // defeat immediately so repeated contacts cannot pay it twice.
    e.hp=0;e.state='dead';e.actor.visible=e.shade.visible=false;
    enemyLife.kill(e.record);e.fairy=14;
    burst('enemy',q.x,q.y+.12,q.z,.61);sound('octoDead')
   }else if(e.id===3){
    if(e.grounded)continue;
    groundPeahat(e,true)
   }
   // Preserve the damaging hits on flying enemies, including the two
   // health units taken from a Temple Pesto (hit type 119).
   else if(e.id===17&&e.caveHP||e.id===8||e.id===49){
    strikeOne(e,p.x,p.z,2,false);
    if(e.hp)stun(e)
   }
   else if(e.stone||e.mask){sound('block');burst('chip',q.x,q.y+.5,q.z,.32)}
   else{stun(e);burst('chip',q.x,q.y+.46,q.z,.31);sound('crack')}
   seen.add(e);return true
  }
  return false
 }
 function leever(e,dt,d){
  const p=e.position,a=e.actor;
  if(e.state==='hurt'||e.state==='stun'){
   if(e.timer>1e-8)return;
   const stunned=e.state==='stun';
   e.contact=false;enter(e,'emerge',0);
   if(stunned)return
  }
  if(e.state==='buried'){
   if(d>e.range||e.timer>0||quiet)return;
   a.visible=e.shade.visible=true;face(a,hero);cue(a,'pop');enter(e,'emerge',35/60);return
  }
  if(e.state==='emerge'&&e.timer<=0){
   face(a,hero);e.dx=sin(a.rotation.y);e.dz=cos(a.rotation.y);
   cue(a,'wait_move');enter(e,'dash',(e.record.type?110:180)/60)
  }
  if(e.state==='dash'){
   const blue=e.record.type===1;
   if(crossedTick(e,dt,blue?8:16))steer(e,pi/16);
   const step=dt*60*(blue?0x140:0x100)/4096;
   if(!stepToward(e,e.dx*step,e.dz*step)||e.timer<=0){cue(a,'depop');enter(e,'dig',.5)}
   if(!e.contact&&distance(p)<.77&&abs(p.y-hero.position.y)<.64){
    e.contact=true;
    if(!guardIncoming(-e.dx,-e.dz))damage(p)
   }
  }else if(e.state==='dig'&&e.timer<=0){
   a.visible=e.shade.visible=e.contact=false;p.copy(e.origin);enter(e,'buried',4)
  }
 }
 function discharge(e){
  e.charged=false;
  for(const s of e.sparks)s.visible=false
 }
 function shock(e){
  if(!hurt&&!rolling&&!sequence){
   burst('chip',hero.position.x,hero.position.y+.6,hero.position.z,.43);
   sound('block');damage(e.position)
  }
 }
 // chuchu.c type 2, sub_0801FB14 and sub_0801F884. The lightning
 // guard is hit type 165. A Boomerang changes it back to 92.
 function electricChu(e,dt,d){
  const p=e.position,a=e.actor;
  if(e.state==='buried'){
   if(d>0x48/16||!onHeroLevel(floorAt(p.x,p.z)))return;
   a.visible=e.shade.visible=true;cue(a,'pop',null,.3);enter(e,'emerge',.3);return
  }
  if(e.state==='stun'||e.state==='hurt'||e.state==='emerge'){
   if(e.timer>1e-8)return;
   e.air=0;e.contact=false;release(a);enter(e,'charge',30/60);return
  }
  if(e.state==='charge'){
   if(e.timer>1e-8)return;
   e.charged=true;enter(e,'approach',0);sound('block')
  }
  if(e.state==='leap')leap(e,dt);
  else if(e.state!=='rest'||e.timer<=0){
   face(a,hero);
   const dx=sin(a.rotation.y),dz=cos(a.rotation.y);
   if(!quiet&&!hurt&&d<=e.range&&clearLine(p,dx,dz,d)){
    e.dx=dx;e.dz=dz;e.total=16/60;e.length=e.total*0x180/256*60/16;
    enter(e,'leap',e.total);cue(a,'jump',null,e.total);sound('roadZol')
   }else if(d>.55)stepToward(e,dx*dt*60/128,dz*dt*60/128)
  }
  for(let i=0;i<e.sparks.length;i++){
   const s=e.sparks[i],angle=time*9+i*pi*2/3;
   s.visible=e.charged;s.position.set(p.x+.54*sin(angle),floorAt(p.x,p.z)+e.air+.23+i*.18,p.z+.54*cos(angle));
   for(const m of s.children)if(m.isMesh)m.material.emissive.setHex(sin(time*30+i)>0?0xcffaff:0x328eed)
  }
  if(distance(p)<.77&&onHeroLevel(floorAt(p.x,p.z)))shock(e)
 }
 // chuchu.c, type 0. Surface within 0x48 pixels, approach for 12–15
 // frames and jump inside 0x38. Only the leap hurts Link (hit type 90).
 function greenChuchu(e,dt,d){
  const p=e.position,a=e.actor;
  if(e.state==='leap'){leap(e,dt);return}
  if(e.state==='hurt'){
   e.air=Math.max(0,e.air-4*dt);
   if(e.timer<=0){e.contact=false;enter(e,'rest',1)}
   return
  }
  if(e.state==='buried'){
   if(d>0x48/16||!onHeroLevel(floorAt(p.x,p.z)))return;
   a.visible=e.shade.visible=true;
   cue(a,'pop',null,.3);enter(e,'emerge',.3);return
  }
  if(e.state!=='approach'){
   if(e.timer>0)return;
   enter(e,'approach',(12+(gameRandom()*4|0))/60)
  }
  if(d>0x48/16){
   a.visible=e.shade.visible=false;enter(e,'buried',0);return
  }
  face(a,hero);
  const step=dt*0x20/256*60/16,dx=sin(a.rotation.y),dz=cos(a.rotation.y);
  if(d>.55)stepToward(e,dx*step,dz*step);
  if(e.timer>0||quiet||d>e.range||nextAttack>0||hurt||!onHeroLevel(floorAt(p.x,p.z))||
     !clearLine(p,dx,dz,d))return;
  e.dx=dx;e.dz=dz;e.total=16/60;e.length=e.total*0x180/256*60/16;
  nextAttack=.69;enter(e,'leap',e.total);cue(a,'jump',null,e.total);sound('roadZol')
 }
 // acroBandits.c Type0 owns a burrow. Its five Type1 actors have
 // separate hit tests, fall directions and defeat keys within this life.
 const bandDirections=[
  [8,28,17,2,21],[12,0,21,6,25],[16,4,25,10,29],[20,8,29,14,1]
 ];
 function initBand(e,size){
  e.band=[];e.position=e.origin.clone();
  for(let i=0;i<5;i++){
   const record={...e.record,type:1,type2:i,addr:e.record.addr+'/'+i};
   if(enemyLife.defeated(record))continue;
   const actor=e.band.length?asset('EnemyHeiho',active,e.origin.x,e.origin.z,size):e.actor;
   const shade=e.band.length?shadow(active,e.origin.x,e.origin.z,.46):e.shade;
   actor.visible=shade.visible=false;
   actor.userData.name='Acro-Bandit';actor.userData.rom=e.record.addr;
   e.band.push({actor,shade,record,air:0})
  }
  e.hp=e.band.length;enter(e,'buried',.2)
 }
 function hitBand(e,x,z,radius,radial,only=null){
  if(!e.hp||e.state==='buried')return;
  for(const m of e.band){
   const {actor:a,shade,record}=m,p=a.position;
   if(only&&only!==m||m.dead||!a.visible||m.air>(radial?1.38:.76)||hypot(p.x-x,p.z-z)>radius||
      abs(groundHeight(x,z)-floorAt(p.x,p.z))>.55||!only&&!radial&&!inSwordReach(p.x,p.z,radius))continue;
   m.dead=true;shade.visible=false;e.hp--;enemyLife.kill(record);
   cue(a,'dead_f',null,.43,.03);a.animation.hideAtEnd=a.animation.once=true;
   burst('enemy',p.x,p.y+.13,p.z,.6,a);sound('octoDead');itemDrops.enemy(record,p);
   if(!e.hp){enemyLife.kill(e.record);enter(e,'dead',0);return}
   if(e.state!=='scatter')scatter(e);
   if(!radial)return
  }
 }
 function scatter(e){
  e.stun=0;
  const dirs=bandDirections[gameRandom()*4|0];
  for(const m of e.band){
   if(m.dead)continue;
   const a=m.actor,angle=dirs[m.record.type2]*pi/16;
   m.dx=sin(angle);m.dz=-cos(angle);a.rotation.y=Math.atan2(m.dx,m.dz);
   m.air=Math.max(0,m.air);m.initial=m.air;m.contact=false;
   cue(a,'fall','stun',.4)
  }
  enter(e,'scatter',2.4)
 }
 function bandContact(m){
  const p=m.actor.position;
  if(m.contact||m.air>.74||distance(p)>.73||!onHeroLevel(floorAt(p.x,p.z)))return;
  m.contact=true;
  if(!guardIncoming(p.x-hero.position.x,p.z-hero.position.z)&&!roadItems.spinning)damage(p)
 }
 function bandUpdate(e,dt){
  const p=e.position,h=hero.position,live=e.band.filter(m=>!m.dead);
  if(e.state==='buried'){
   if(quiet||e.timer>0||distance(e.origin)>8)return;
   // Type0Action1 chooses a free tile within two tiles of the room record.
   const r=gameRandom()*65536|0,x=e.origin.x+r%5-2,z=e.origin.z+(r>>4)%5-2;
   if(!valid(x,z,1)||groundCodes[(z|0)*W+(x|0)])return;
   p.set(x,floorAt(x,z),z);
   for(const m of live){m.air=0;m.actor.position.copy(p);m.contact=false;release(m.actor)}
   enter(e,'watch',1.45)
  }
  if(e.state==='watch'){
   const m=live[0],a=m.actor;
   face(a,hero);a.visible=m.shade.visible=true;m.air=-.8*Math.max(0,1-e.age*4);
   a.position.y=p.y+m.air;rockShadow(m.shade,p,p.y);
   const [dx,dz]=[[-2,0],[0,2],[2,0],[0,0]][Math.floor(e.age*6)%4];
   if(e.age>.27&&hypot(h.x+dx-p.x,h.z+dz-p.z)<5){
    enter(e,'rise',43/60+1);burst('chip',p.x,p.y+.02,p.z,.58);
    for(const member of live)cue(member.actor,'run')
   }else if(e.timer<=0){
    a.visible=m.shade.visible=false;enter(e,'buried',[60,60,90,120,120,120,120,150][gameRandom()*8|0]/60)
   }
   return
  }
  if(e.state==='rise'&&e.timer<=0){
   enter(e,'tower',20/60);e.steer=0;
   for(const m of live)release(m.actor)
  }
  if(e.state==='tower'&&e.timer<=0){
   // Type1Action4 steers every eighth tick. 0x80 Q8.8 speed in enemy.c.
   e.steer-=dt;
   if(e.steer<=0){
    const angle=Math.atan2(h.x-p.x,h.z-p.z);
    e.dx=sin(angle);e.dz=cos(angle);e.steer=8/60
   }
   stepToward(e,e.dx*1.875*dt,e.dz*1.875*dt);
   p.y=floorAt(p.x,p.z);
   if(distance(p)>.97)live[0].contact=false;
   if(distance(e.origin)>12)scatter(e)
  }
  if(e.state==='scatter'&&e.timer<=0){
   for(const m of live)m.actor.visible=m.shade.visible=false;
   enter(e,'buried',180/60);return
  }
  for(const [i,m] of live.entries()){
   const a=m.actor,q=a.position;
   if(e.state==='scatter'){
    const f=e.age*60,fall=Math.sqrt(2*m.initial*16/.125);
    if(f<fall)m.air=m.initial-.125*f*f/32;
    else{
     const t=f-fall;
     m.air=Math.max(0,(1.125*t-.125*t*t/2)/16);
     if(t<=18){
      const step=dt*.9375*60/16,x=q.x+step*m.dx,z=q.z+step*m.dz;
      if(valid(x,z,1))q.set(x,0,z)
     }
    }
    if(e.timer<.25)m.air-=.94*(1-e.timer/.25);
    a.visible=m.shade.visible=true
   }else{
    const f=e.age*60,t=Math.min(43,f),base=i*14;
    // Type1Init launches at 4 px/tick with 3/32 acceleration, then
    // Type1Action2 uses a different gravity for each of the five heights.
    const dy=4*t-.09375*t*(t-1)/2-(live.length-1-i)*14;
    const g=[22,19,16,13,11][i]/256,drop=Math.max(0,f-43);
    m.air=(e.state==='tower'?base:f<=43?dy:Math.max(base,dy-g*drop*drop/2))/16;
    a.visible=m.air>=0;m.shade.visible=a.visible&&i===0;
    const lean=e.state==='tower'?.042*i*sin(e.age*9-i*.31):0;
    q.set(p.x+lean,0,p.z);face(a,hero)
   }
   const floor=floorAt(q.x,q.z);
   q.y=floor+.04+m.air;
   if(m.shade.visible)rockShadow(m.shade,q,floor);
   if(e.state==='tower'&&!i||e.state==='scatter'&&e.timer>.25)bandContact(m)
  }
 }
 function traversable(x,z,flying){
  if(valid(x,z,1))return true;
  // The GBA places Keese directly above the f2 tracks and f19 pit.
  if(!flying||x<.3||z<.3||x>W-.3||z>H-.3)return false;
  if(fortRoute.here())return groundCodes[(z|0)*W+(x|0)]===33;
  if(!flames.here())return false;
  const t=flames.type(x,z);
  return t===927||t===793||t>=851&&t<=863
 }
 function clearLine(p,dx,dz,d,flying=false,offset=.25){
  for(let n=offset;n<d;n+=.25){
   const x=p.x+n*dx,z=p.z+n*dz;
   if(!traversable(x,z,flying)||abs(floorAt(x,z)-floorAt(p.x,p.z))>.77)return false
  }
  return true
 }
 // Match frame counters on the 60 Hz simulation, including partial steps.
 function crossedTick(e,dt,period){
  return Math.floor((e.age*60+1e-6)/period)>Math.floor(((e.age-dt)*60+1e-6)/period)
 }
 function steer(e,limit){
  const p=e.position,h=hero.position,a=e.actor.rotation;
  const delta=Math.atan2(h.x-p.x,h.z-p.z)-a.y;
  a.y+=Math.max(-limit,Math.min(limit,Math.atan2(sin(delta),cos(delta))));
  e.dx=sin(a.y);e.dz=cos(a.y)
 }
 // sub_080331B4 biases the longer runs. Keep random draws on the replay stream.
 function dozerRun(){
  const n=gameRandom()*8|0;
  return n>=4?60:n&1?75:n&2?45:30
 }
 function wind(e,d){
  const a=e.actor;
  if(!onHeroLevel(floorAt(e.position.x,e.position.z)))return;
  // Crow waits for Link below the perch. Both targeting windows are
  // rectangles in the USA enemy scripts, measured in sixteenth tiles.
  const dx=abs(hero.position.x-e.position.x),dz=hero.position.z-e.position.z;
  if(e.id===49&&(dx>0x88/16||dz<=8/16||dz>0x50/16))return;
  if(e.id===48&&(dx>0x68/16||abs(dz)>0x40/16))return;
  if(e.id===44){
   const x=hero.position.x-e.position.x,z=hero.position.z-e.position.z;
   if(Math.min(abs(x),abs(z))>12/16)return;
   e.dx=abs(x)>abs(z)?Math.sign(x):0;e.dz=e.dx?0:Math.sign(z)||1;
   a.rotation.y=Math.atan2(e.dx,e.dz)
  }else{
   face(a,hero);e.dx=sin(a.rotation.y);e.dz=cos(a.rotation.y)
  }
  if(e.id!==49&&!clearLine(e.position,e.dx,e.dz,d,e.id===8,e.covered?.75:.25))return;
  // Only one new attack can start in a short interval, even when several
  // overlapping records are in sight at a doorway or on the narrow trail.
  nextAttack=.69;
  switch(e.id){
   case 0:enter(e,'wind',windUp(a,hero)/60);break;
   case 21:cue(a,'find','stance_wait',32/60);enter(e,'wind',32/60);break;
   case 70:e.volley=0;cue(a,'find','stance_wait',32/60);enter(e,'wind',32/60);break;
   case 44:cue(a,'attack_st',null,.5);enter(e,'wind',.5);break;
   case 48:cue(a,'listen',null,42/60);enter(e,'wind',42/60);break;
   case 49:cue(a,'fly_st','fly_lp',16/60);enter(e,'wind',40/60);break;
   case 38:cue(a,'jump_st',null,.4);enter(e,'wind',.4);break;
   case 8:cue(a,'attack_st','attack_lp',.31);enter(e,'wind',.31);break;
   case 11:
    // SpinyChuchu sub_080228CC / 8F0 check 0x28 and 0x40 pixels.
    if(d<=2.5){enter(e,'spines',.92);cue(a,'jump_st',null,.21);break}
    cue(a,'jump_st',null,.34);enter(e,'wind',.34);break;
   // Only type 1 uses the red Zol rig. The other Chuchus, including
   // the one in Veil Falls' dig cave, use the green rig's pop and jump.
   case 1:cue(a,e.record.type===1?'jump_st':'pop',null,.34);enter(e,'wind',.34);break;
   case 3:cue(a,'fly_st','fly',1);enter(e,'wind',1);sound('roadRotor');break;
   case 45:cue(a,'shot',null,.39);enter(e,'wind',.39);break;
   case 17:cue(a,'shot',null,.44);enter(e,'wind',.44);break;
   case 32:cue(a,'guard',null,1);enter(e,'wind',1);break;
   case 50:
    enter(e,'wind',(e.record.type?dozerRun()+16:48)/60);
    cue(a,'move_st',null,e.timer);sound('beetleRush');break;
   case 53:
    if(e.covered)exposeBeetle(e);
    cue(a,'move_st',null,.37);enter(e,'wind',.37);break
  }
  e.length=e.id===70?d:Math.min(d+.24,e.leash)
 }
 function launch(e){
  const a=e.actor;
  if(e.id===0){
   e.flight=spit(a,e.shot);enter(e,'rest',1.84);return
  }
  if(e.id===21){
   // SpearMoblin actions 3 and 4. Fix a direction, lower the spear for
   // 32 frames, then charge for up to 96 frames at 0x180 Q8.8 speed.
   face(a,hero);e.dx=sin(a.rotation.y);e.dz=cos(a.rotation.y);
   cue(a,'stance_wait');enter(e,'brace',32/60);return
  }
  if(e.id===70){
   cue(a,'spear_throw','stance_wait');enter(e,'throw',24/60);return
  }
  if(e.id===44||e.id===48){
   // Rope keeps its heading until blocked. Five seconds also covers a
   // full patrol diameter in half-speed mud at the 0x1a0 rush speed.
   e.total=e.id===44?5:70/60;enter(e,'leap',e.total);
   e.length=e.total*(e.id===44?6.09375:7.03125);
   cue(a,'attack',e.id===44?'walk':null,1);return
  }
  // Crow rises, hovers, then fixes an attack run past the target. It
  // returns to its own perch instead of hovering at the end of the dive.
  if(e.id===49){
   steer(e,pi);e.length=distance(e.position)+1.4;
   e.total=e.length*4096/(0x1c0*60);
   cue(a,'glid');enter(e,'leap',e.total);return
  }
  if(e.id===3){
   steer(e,pi);a.rotation.y+=gameRandom()<.5?pi/4:-pi/4;
   e.dx=sin(a.rotation.y);e.dz=cos(a.rotation.y);
   e.total=2;cue(a,'fly');enter(e,'leap',e.total);return
  }
  const duration=e.id===38?(e.blue?39:54)/60:e.id===53?.47:e.id===45?.58:e.id===17?.74:e.id===50?dozerRun()/60:e.id===32?.5:.7;
  enter(e,'leap',duration);e.total=duration;
  if(e.id===8)cue(a,'attack_lp');
  else if(e.id===38||e.id===1||e.id===11){
   if(e.blue){e.length=duration*320*60/4096;e.turnAgain=true;e.hops=(e.hops||0)+1}
   cue(a,'jump',null,duration);sound(e.id===38?'roadHop':'roadZol')
  }else if(e.id===53||e.id===50||e.id===32){
   // Helmasaur at 0x300, Mulldozer at 0x1e0 pixels/frame in Q8.8.
   if(e.id!==53)e.length=duration*(e.id===32?11.25:7.03125);
   cue(a,'walk')
  }
  else cue(a,'wait')
 }
 // The LA walk clip swings the wrist. Keep its grip point but rotate
 // the shaft through the palm to follow the locked rush direction.
 const pointForward=new T.Quaternion(0,1,0,0);
 function spearPose(e){
  const o=e.weapon;
  if(e.state==='brace'||e.state==='leap'){
   o.parent.getWorldQuaternion(o.quaternion).invert().multiply(e.actor.quaternion).multiply(pointForward);
   o.position.set(0,-.2,-.33).applyQuaternion(o.quaternion)
  }else{
   o.quaternion.identity();o.position.set(0,-.005,.19)
  }
 }
 function releaseArrow(e){
  const o=e.shot;
  e.weapon.getWorldPosition(o.position);
  // The wrist is offset from the sight line. Aim from the actual bow
  // toward the locked target so a frontal shot doesn't skim past Link.
  const p=e.position,x=p.x+e.dx*e.length-o.position.x,z=p.z+e.dz*e.length-o.position.z;
  // The hand is slightly above the player's hurt volume at full draw.
  // Pitch down to body height at the marked point and never track a dodge.
  const yaw=Math.atan2(x,z),slope=(p.y+.6-o.position.y)/Math.max(.35,hypot(x,z));
  o.rotation.set(0,yaw,0);o.rotateX(pi/2-Math.atan(slope));
  o.visible=true;e.flight={x:sin(yaw),z:cos(yaw),slope,age:0};
  sound('roadSpear');enter(e,++e.volley<3&&gameRandom()<.75?'reload':'rest',32/60)
 }
 function projectile(e,dt){
  const f=e.flight,p=e.shot.position;
  while(dt>0){
   const step=Math.min(1/90,dt);dt-=step;f.age+=step;
   p.x+=f.x*rockSpeed*step;p.z+=f.z*rockSpeed*step;
   if(e.id===0)e.shot.rotation.x+=step*19;
   else p.y+=f.slope*rockSpeed*step;
   if(f.age>=(e.id===70?106/60:rockFlight)||!valid(p.x,p.z,1)||p.y<floorAt(p.x,p.z))return stopShot(e);
   if(abs(p.y-hero.position.y)>1.05||!onHeroLevel(floorAt(e.position.x,e.position.z)))continue;
   const d=distance(p);
   if(d<1.17&&(guardIncoming(-f.x,-f.z,true)||slash||roadItems.spinning))return stopShot(e);
   if(d<.58){stopShot(e);damage(p);return}
  }
 }
 function stepToward(e,dx,dz,leash=e.leash){
  const p=e.position,x=p.x+dx,z=p.z+dz;
  if(e.id===49){
   if(x<.3||z<.3||x>W-.3||z>H-.3||hypot(x-e.origin.x,z-e.origin.z)>e.leash)return false;
   p.x=x;p.z=z;return true
  }
  if(hypot(x-e.origin.x,z-e.origin.z)>leash||!traversable(x,z,e.id===8)||
     abs(floorAt(x,z)-floorAt(p.x,p.z))>.58)return false;
  p.x=x;p.z=z;return true
 }
 function leap(e,dt){
  const p=e.position,t=Math.min(1,e.age/e.total);
  if(e.turnAgain&&e.age>=16/60){
   face(e.actor,hero);e.dx=sin(e.actor.rotation.y);e.dz=cos(e.actor.rotation.y);e.turnAgain=false
  }
  const elapsed=Math.min(dt,e.total-e.age+dt);
  let d=e.length*elapsed/e.total;
  if(e.id===3){
   // Peahat tracks every fourth tick, accelerating on even ticks in
   // the first half, then losing the same speed on the way out.
   if(crossedTick(e,dt,4))steer(e,pi/16);
   const boost=Math.floor(30*Math.max(0,Math.min(e.age,e.timer)));
   d=(0xc0+4*boost)*elapsed*60/4096
  }
  if(e.id===49&&distance(p)>1.1&&t<.62&&crossedTick(e,dt,8))steer(e,pi/16);
  if(e.id===44&&landTypes[(p.z|0)*W+(p.x|0)]===62)d*=.5;
  const moved=stepToward(e,d*e.dx,d*e.dz);
  const arc=4*t*(1-t);
  const rush=e.id===21||e.id===32||e.id===50||e.id===44||e.id===48;
  e.air=e.id===53||rush?0:e.id===8?.81-.56*arc:e.id===45?.87-.75*arc:e.id===17||e.id===49?1.1-.94*arc:arc*(e.id===38?1.13:.67);
  if(e.id===38){
   // Tektite_Init uses 2.5 or 3 px/tick with Q8.8 gravity 24 or 40.
   const ticks=e.age*60;
   e.air=Math.max(0,ticks*((e.blue?3:2.5)-ticks*(e.blue?40:24)/512)/16)
  }
  if(e.id===3)e.air=(6+sin(e.age*6))/16;
  let recoil=rush&&!moved;
  const reach=e.id===21?1:e.id===48?9/16:0;
  const tip=reach&&moved&&hypot(hero.position.x-p.x-reach*e.dx,hero.position.z-p.z-reach*e.dz)<.57;
  if(!e.contact&&(distance(p)<.77||tip)&&e.air<.84&&onHeroLevel(floorAt(p.x,p.z))){
   e.contact=true;
   if(guardIncoming(-e.dx,-e.dz))recoil=rush||e.id===17;
   else if(!roadItems.spinning){
    const hpBefore=hp;
    damage(p);
    if(e.id===48&&tip&&hp<hpBefore&&hp>0&&room!=='h68_0')itemDrops.stealRupees()
   }
  }
  if(e.id===49&&(e.contact||!moved||t>=1)){
   e.contact=false;enter(e,'retreat',0);cue(e.actor,'fly_lp');return
  }
  if(e.id===21&&(recoil||e.contact||t>=1)){
   e.contact=false;enter(e,'rest',64/60);cue(e.actor,'stance_wait');return
  }
  if(recoil){
   e.contact=false;
   if(e.id===44){
    enter(e,'rest',.5);cue(e.actor,'attack_ed');return
   }
   enter(e,'stun',.87);cue(e.actor,e.id===48?'damage':'piyo');
   burst('chip',p.x,p.y+.16,p.z,.32);return
  }
  if(t<1)return;
  e.contact=false;
  if(e.id===38){cue(e.actor,'jump_ed');sound('roadLand')}
  else if(e.id===8)cue(e.actor,'fly_wait');
  else if(e.id===44)cue(e.actor,'attack_ed');
  else if(e.id===11||e.id===1&&e.record.type===1)cue(e.actor,'jump_ed');
  else if(e.id===3)cue(e.actor,'fly');
  else release(e.actor);
  // Tektite type 1 launches two more times after the first jump.
  if(e.blue){
   if(e.hops<3){enter(e,'rebound',.2);return}
   e.hops=0;enter(e,'rest',192/60);return
  }
  enter(e,'rest',e.green||e.electric?1:e.stone||e.id===3||e.id===11?2:e.id===48?.75:1.3)
 }
 function retreat(e,dt){
  const p=e.position,x=e.origin.x-p.x,z=e.origin.z-p.z,gap=hypot(x,z);
  const step=Math.min(gap,dt*0x180*60/4096);
  if(gap<=step){
   p.copy(e.origin);e.air=.42;enter(e,'rest',.8);release(e.actor);return
  }
  e.air=.42+Math.min(.5,e.age*2,gap*.65);
  e.actor.rotation.y=Math.atan2(x,z);
  stepToward(e,step*x/gap,step*z/gap)
 }
 function patrol(e,dt){
  // Rope's normal movement uses cardinal directions at 0x80 Q8.8.
  if(!e.roam||e.roam<=0){
   e.roam=(60+16*(gameRandom()*4|0))/60;
   e.actor.rotation.y=(gameRandom()*4|0)*pi/2;
   cue(e.actor,'walk')
  }
  const p=e.position,d=dt*1.875*(landTypes[(p.z|0)*W+(p.x|0)]===62?.5:1);
  if(!stepToward(e,d*sin(e.actor.rotation.y),d*cos(e.actor.rotation.y)))e.roam=0;
  else e.roam-=dt
 }
 function raiseSpines(e){
  const p=e.position,s=e.spines;
  if(e.timer<=0){s.visible=false;enter(e,'rest',.5);cue(e.actor,'jump_ed');return}
  if(e.age<.18)return;
  if(!s.visible){sound('spinyStab');s.visible=true}
  const k=.74+.63*Math.min(1,(e.age-.18)*7,e.timer*7);
  s.scale.setScalar(k);s.position.set(0,-.55*k,-.13*k);
  if(k>1.2&&!e.contact&&distance(p)<1.17&&abs(p.y-hero.position.y)<.79){
   e.contact=true;
   if(!guardIncoming(p.x-hero.position.x,p.z-hero.position.z))damage(p)
  }
 }
 function inJarCone(e){
  const p=e.position,h=hero.position,a=hero.rotation.y;
  const x=p.x-h.x,z=p.z-h.z,d=hypot(x,z),front=x*sin(a)+z*cos(a);
  return gustShot.available()&&front>0&&front<=gust.range&&abs(x*cos(a)-z*sin(a))<.68+front*.19&&
   onHeroLevel(floorAt(p.x,p.z))&&(e.covered?clearLine(p,-x/d,-z/d,d,false,.75):clearLine(h,x/d,z/d,d))
 }
 // Keep the attack and drop records alive until impact. Small Pestos,
 // Keese, Ropes and Crows instead pass all the way through the nozzle.
 function drawBody(e,dt){
  if(!e.jarStart)e.jarStart=e.position.clone();
  face(e.actor,hero);
  if(gustShot.draw(e,dt,jarHooks))stopShot(e);
  else rockShadow(e.shade,e.position,floorAt(e.position.x,e.position.z))
 }
 const jarHooks={
  cancel(e){
   e.position.copy(e.jarStart);e.jarStart=null;e.pull=0;
   enter(e,'rest',.5);release(e.actor)
  },
  impact(e){
   e.jarStart=null;strikeOne(e,e.position.x,e.position.z,e.hp,false)
  }
 };
 function gustHit(s){
  for(const e of enemies){
   if(!gustShot.touches(s,e)||e.state==='latched'||e.state==='hurt')continue;
   if(e.band||e.record.fusion||e.id===28||e.id===43||e.mask||e.covered||e.stone){
    sound('block');return true
   }
   if(s.body)strikeOne(e,s.x,s.z,e.caveHP?8:2,false);
   // Keep the opening for a sword strike when the mask comes off.
   else if(e.state!=='stun')e.gustPush={dx:s.dx,dz:s.dz,ticks:12};
   return true
  }
  return false
 }
 function pushByAir(e,dt){
  const s=e.gustPush;
  for(let ticks=dt*60;ticks>1e-8&&s.ticks>1e-8;){
   const step=Math.min(1,ticks,s.ticks),d=step*1.5/16;
   if(!stepToward(e,s.dx*d,s.dz*d,Infinity)){s.ticks=0;break}
   ticks-=step;s.ticks-=step;e.origin.copy(e.position)
  }
  if(s.ticks<=1e-8)e.gustPush=null
 }
 // The Keese can be drawn in immediately. Other grabbable road enemies
 // resist for 60 consecutive ticks. Interrupting suction releases them
 // at their last legal point without resuming a half-finished attack.
 function pullEnemy(e,dt){
  if(e.state==='hurt'||!inJarCone(e)){
   if(e.jarStart){e.origin.copy(e.position);e.jarStart=null}
   if(e.state!=='tug')return false;
   enter(e,'rest',.35);release(e.actor);
   if(e.id===8)cue(e.actor,'fly_wait');
   if(e.id===49){enter(e,'retreat',0);cue(e.actor,'fly_lp')}
   return false
  }
  if(e.state!=='tug'){
   e.contact=false;enter(e,'tug',e.id===8?0:1);
   if(e.actor.animation.clips.piyo)cue(e.actor,'piyo')
  }
  if(e.timer>1e-6)return true;
  if(e.id===0||e.id===17||e.id===32){drawBody(e,dt);return true}
  const p=e.position,h=hero.position,d=distance(p);
  if(d<.86)strikeOne(e,p.x,p.z,e.hp,false);
  else{
   const step=Math.min(d-.64,dt*8)/d;
   if(stepToward(e,(h.x-p.x)*step,(h.z-p.z)*step,Infinity)&&e.id!==49)e.origin.copy(p)
  }
  return true
 }
 // The native top mesh is only the cap. The four blades share the body
 // mesh and use the propeller bones. Keep the uncut rig on other Peahats.
 const barePeahats=new WeakMap();
 function cutPropeller(e){
  e.top=e.actor.getObjectByName('top_low__MI_body');
  e.body=e.actor.getObjectByName('body_low__MI_body');
  e.top.visible=false;
  const src=e.intact=e.body.geometry;
  if(!barePeahats.has(src)){
   const skin=src.attributes.skinIndex,faces=[];
   for(let i=0;i<src.index.count;i+=3){
    const first=src.index.getX(i);
    if(!e.body.skeleton.bones[skin.getX(first)].name.startsWith('propeller'))
     faces.push(first,src.index.getX(i+1),src.index.getX(i+2))
   }
   const body=src.clone();body.setIndex(faces);barePeahats.set(src,body)
  }
  e.body.geometry=barePeahats.get(src)
 }
 // Peahat_OnGrabbed disables flight on contact. Its 60-frame tolerance
 // governs the subsequent pull, not the initial fall. A cut propeller
 // uses the separate 150-frame recovery instead of the 240-frame repair.
 function groundPeahat(e,cut=false){
  e.grounded=(cut?150:240)/60;e.contact=false;
  enter(e,'stun',e.grounded);cue(e.actor,'fly_ed','wait');
  if(cut)cutPropeller(e)
 }
 function pullPeahat(e,dt){
  const pulling=inJarCone(e);
  if(pulling&&!e.grounded)groundPeahat(e);
  if(!e.grounded)return false;
  e.air=Math.max(0,e.air-dt*2.7);
  if(!pulling&&e.jarStart){e.origin.copy(e.position);e.jarStart=null}
  e.pull=pulling?(e.pull||0)+dt:0;
  if(e.pull>=1-1e-8)drawBody(e,dt);
  if(!pulling&&(e.grounded-=dt)<=0){
   if(e.top){e.top.visible=true;e.body.geometry=e.intact}
   e.grounded=0;enter(e,'idle',1);cue(e.actor,'fly_st','fly');return false
  }
  if(e.state==='hurt'&&e.timer<=0)enter(e,'stun',e.grounded);
  return true
 }
 function pullCover(e,dt){
  if(!inJarCone(e)){
   e.pull=0;return false
  }
  // ObjectOnSpinyBeetle_Action3 keeps the cover in place for 0x30
  // uninterrupted frames. Losing aim before then cancels the pull.
  e.pull=(e.pull||0)+dt;
  if(e.pull<48/60-1e-8){
   if(e.stone)e.stone.position.x=e.position.x+.06*sin(e.pull*69);
   return true
  }
  e.pull=0;
  if(!e.stone){cutBeetleGrass(e);return true}
  const rock=e.stone,from=rock.position.clone(),scale=rock.scale.clone();
  takeBeetleStone(e,true);
  const end=hero.position.clone(),a=hero.rotation.y;
  end.x+=.55*sin(a);end.y+=.77;end.z+=.55*cos(a);
  effectBursts.push({kind:'stone',root:rock,age:0,duration:.32,parts:[{step:(t,delta)=>{
   const k=Math.min(1,t/.32);
   rock.position.lerpVectors(from,end,k);rock.position.y+=.53*sin(k*pi);
   rock.rotateZ(10*delta);rock.scale.copy(scale).multiplyScalar(1-k*k)
  }}]});
  return true
 }
 function stripMask(e,dt){
  // Helmasaur_OnGrabbed sets a 60-frame tolerance. Only a clear cone
  // from the jar can turn the nose toward Link and pull the mask free.
  const h=hero.position,a=hero.rotation.y;
  if(!inJarCone(e)){
   if(e.state==='tug'){
    e.mask.position.fromArray(hiploopMaskOrigin);enter(e,'rest',.35);release(e.actor)
   }
   return false
  }
  if(e.state!=='tug'){
   e.contact=false;enter(e,'tug',1-dt);cue(e.actor,'guard',null,1)
  }
  face(e.actor,hero);
  e.mask.position.x=hiploopMaskOrigin[0]+e.age*(.07+.056*sin(e.age*61));
  if(e.timer>1e-6)return true;
  const mask=e.mask;
  active.attach(mask);e.mask=null;
  const from=mask.position.clone(),scale=mask.scale.clone(),end=h.clone();
  end.x+=.55*sin(a);end.y+=.77;end.z+=.55*cos(a);
  effectBursts.push({kind:'mask',root:mask,age:0,duration:.43,parts:[{step:(t,delta)=>{
   const k=Math.min(1,t/.43);
   mask.position.lerpVectors(from,end,k);mask.position.y+=.54*sin(k*pi);
   mask.rotateZ(10.8*delta);mask.scale.copy(scale).multiplyScalar(1-k*k)
  }}]});
  sound('helmOff');cue(e.actor,'remove_mask','piyo');
  enter(e,'stun',90/60);return true
 }
 function flee(e,dt){
  if(e.state!=='flee'){enter(e,'flee',0);cue(e.actor,'walk_off')}
  if(e.timer<=0){
   const p=e.position,h=hero.position;
   e.actor.rotation.y=Math.atan2(p.x-h.x,p.z-h.z)+sin(e.turn+=1.8);
   e.timer=.5
  }
  const d=dt*4.21875,a=e.actor.rotation.y;
  if(!stepToward(e,d*sin(a),d*cos(a)))e.actor.rotation.y+=pi/2
 }
 function rockRoll(e){
  e.seed=(Math.imul(e.seed,1664525)+1013904223)>>>0;
  return e.seed>>>16
 }
 // FallingBoulder sub_0802C4B0. The central two values in each USA
 // table are three times as likely as the edge values.
 function bounce(e){
  const pick=()=>[3,1,1,1,0,2,2,2][rockRoll(e)&7];
  const p=e.position,t=landTypes[(p.z|0)*W+(p.x|0)];
  const speed=[128,256,384,512][pick()]*(t>=0x1ab&&t<=0x1af?2:1)/4096;
  const angle=[10,14,18,22][pick()]*pi/16;
  e.dx=sin(angle)*speed;e.dz=-cos(angle)*speed;
  e.gravity=[0x1800,0x2000,0x2800,0x3000][pick()]/65536;e.vy=2
 }
 function fallingRock(e,dt){
  const p=e.position;
  if(!e.actor.visible){
   if(e.timer>1e-8||hero.position.z*16<=0x38)return;
   e.actor.visible=e.shade.visible=true;e.age=0;p.copy(e.origin);
   e.air=1;e.contact=0;bounce(e)
  }
  const frames=dt*60;
  e.air+=(e.vy*frames-e.gravity*frames*(frames-1)/2)/16;e.vy-=e.gravity*frames;
  if(e.air<=0){
   e.air=0;e.contact=12;bounce(e)
  }else{
   e.contact=Math.max(0,e.contact-frames);
   if(p.x+e.dx*frames<.25||p.x+e.dx*frames>W-.25)e.dx=-e.dx;
   p.x+=e.dx*frames;p.z+=e.dz*frames
  }
  e.actor.rotation.x+=dt*7;
  // The rock can hit for twelve frames after landing, not during
  // the initial fall. Both collision layers share the cliff face.
  if(e.contact&&e.air<=10/16&&abs(p.x-hero.position.x)<=.75&&abs(p.z-hero.position.z)<=.75)damage(p);
  if(p.z>=H-.31){
   burst('stone',p.x,floorAt(p.x,p.z),p.z,.77);
   e.actor.visible=e.shade.visible=false;
   e.timer=e.record.type===3?Infinity:(128+(rockRoll(e)&127))/60;
   p.copy(e.origin);e.air=0
  }
 }
 // Sluggula type 1 crawls at Q8.8 speed 0x20. A type 0 actor waits
 // above the room until Link approaches, then takes the same ground
 // path. Keep the original record for the per-life defeat and drop.
 function slugWalk(e){
  e.actor.rotation.y=(rockRoll(e)&3)*pi/2;
  enter(e,'crawl',(180+(rockRoll(e)&0x30))/60);cue(e.actor,'wait')
 }
 function slugFrame(e,dt,d){
  const a=e.actor,p=e.position,h=hero.position;
  if(e.state==='ceiling'){
   if((e.record.type2&255)!==1&&d>2)return;
   e.shade.visible=true;
   enter(e,'warning',((e.record.type2>>8&255)||((e.record.type2&255)===1?1:8))/60);
   return
  }
  if(e.state==='warning'){
   if(e.timer>1e-8)return;
   a.visible=true;enter(e,'falling',0);cue(a,'jump');sound('roadZol')
  }
  if(e.state==='falling'){
   // GravityUpdate(Q_8_8(24)) from 128 pixels overhead.
   const t=e.age*60;
   e.air=Math.max(0,(128-t*(t+1)*12/256)/16);
   if(e.air)return;
   cue(a,'jump_ed','wait',.18);sound('roadLand');enter(e,'land',.18)
  }else if(e.state!=='crawl'){
   if(e.timer>1e-8)return;
   const stunned=e.state==='stun';
   slugWalk(e);
   if(stunned)return
  }else{
   const dir=a.rotation.y,step=dt*0x20*60/4096;
   if(!stepToward(e,step*sin(dir),step*cos(dir),Infinity)||e.timer<=0){
    const side=cos(dir)*(h.x-p.x)-sin(dir)*(h.z-p.z);
    a.rotation.y+=pi/2*((rockRoll(e)&3)&&abs(side)>.1?Math.sign(side):(rockRoll(e)&1?1:-1));
    e.timer=(180+(rockRoll(e)&0x30))/60
   }
  }
  if(!quiet&&d<.69&&onHeroLevel(floorAt(p.x,p.z))&&!guardIncoming(p.x-h.x,p.z-h.z))damage(p)
 }
 // Crenel has a wall-following Spark and a short Moldorm. The two
 // Ranch Moldworms use the separate patrol rectangles in their records.
 function crawl(e,dt,d){
  const spark=e.id===28,p=e.position,a=e.actor;
  if(e.state==='hurt'||e.state==='stun'){
   if(e.timer>1e-8)return;
   const stunned=e.state==='stun';
   enter(e,'idle',.12);cue(a,spark?'wait':'wait_move01');
   if(stunned)return
  }
  if(e.dx===undefined||!spark&&e.timer<=0){
   if(!spark&&d<e.range&&!quiet)face(a,hero);
   else a.rotation.y+=pi/2;
   e.dx=sin(a.rotation.y);e.dz=cos(a.rotation.y);e.timer=spark?1:.87
  }
  const step=dt*(spark?60/16:e.id===15?3.08:2.54),x=p.x+e.dx*step,z=p.z+e.dz*step,b=e.bounds;
  const wall=b&&(x<b[0]||z<b[1]||x>b[2]||z>b[3])||!stepToward(e,e.dx*step,e.dz*step);
  if(wall||spark&&e.timer<=1e-6){
   // The two Spark variants mirror one another. A collision turns in
   // the opposite direction to the timed 120-frame corner.
   const dx=e.dx,turn=!spark||!!e.record.type===wall?1:-1;
   e.dx=-e.dz*turn;e.dz=dx*turn;
   if(spark)e.timer=2
  }
  a.rotation.y=Math.atan2(e.dx,e.dz);
  if(spark)e.air=.2+.08*sin(time*6);
  else{
   const trail=e.trail;
   if(!trail.length||trail[0].distanceTo(p)>.08)trail.unshift(p.clone());
   if(trail.length>e.tail.length*6+1)trail.pop();
   for(const [i,s]of e.tail.entries()){
    const previous=i?e.tail[i-1].position:p;
    s.position.copy(trail[Math.min(trail.length-1,6*(i+1))]);
    s.position.y=floorAt(s.position.x,s.position.z)+.04;
    s.rotation.y=Math.atan2(previous.x-s.position.x,previous.z-s.position.z)
   }
  }
  if(!quiet&&d<.72&&!rolling&&!hurt&&onHeroLevel(floorAt(p.x,p.z))&&!guardIncoming(-e.dx,-e.dz))damage(p)
 }
 function update(dt){
  if(sequence||!enemies.length)return;
  if(hidden!==hiddenBySize()){
   hidden=hiddenBySize();quiet=1.5;
   for(const e of enemies){
    if(e.id===43)continue;
    if(e.band){
     e.stun=0;
     for(const m of e.band)m.actor.visible=m.shade.visible=false;
     if(e.hp)enter(e,'buried',.2);
     continue
    }
    e.actor.visible=e.shade.visible=!hidden&&e.hp>0&&!e.delay&&e.state!=='buried';
    for(const segment of e.tail||[])segment.visible=e.actor.visible;
    if(e.stone)e.stone.visible=e.actor.visible;
    if(hidden)stopShot(e)
   }
  }
  if(hidden||!hero.visible&&!hurt)return;
  quiet=Math.max(0,quiet-dt);nextAttack-=dt;
  for(const e of enemies){
   if(sequence)break;
   if(e.fairy>0&&(e.fairy-=dt*60)<=1e-6){
    e.fairy=0;itemDrops.spawn(0x60,e.position.x,e.position.z-.25,1)
   }
   if(e.state==='dead'||e.id===43||gustShot.busy(e))continue;
   if(e.gustPush)pushByAir(e,dt);
   // The golden and latch-on controllers have no stun action of their own.
   if(e.record.fusion&&e.state!=='stun'){townGolden.update(e,dt,quiet,stepToward,clearLine,projectile,damage);continue}
   if(e.record.subtype===7&&e.state!=='stun'){townDream.beetle(e,dt,room==='h19_0'?traversable:undefined);continue}
   const p=e.position,a=e.actor,d=distance(p);
   if(e.delay>0){
    e.delay-=dt;
    if(e.delay>1e-6)continue;
    e.delay=0;a.visible=e.shade.visible=true;cue(a,'jump_ed')
   }
   if(e.band&&e.stun>0){
    if((e.stun-=dt)<=1e-8){
     e.stun=0;
     for(const m of e.band)if(!m.dead&&m.actor.visible)release(m.actor)
    }
    continue
   }
   e.timer-=dt;e.age+=dt;
   if(e.band){bandUpdate(e,dt);continue}
   if(e.caneAmbush)e.caneAmbush(e,dt,d,stepToward);
   else if(e.slug)slugFrame(e,dt,d);
   else if(e.electric)electricChu(e,dt,d);
   else if(e.green)greenChuchu(e,dt,d);
   else if(e.tail||e.id===28)crawl(e,dt,d);
   else if(e.id===2)leever(e,dt,d);
   else if(e.state==='scatter'){
    const step=dt*3.2;
    if(e.timer<=0||!stepToward(e,step*sin(a.rotation.y),step*cos(a.rotation.y))){
     release(a);enter(e,'idle',.23)
    }
   }else if(e.id===33){
    fallingRock(e,dt)
   }else{
    if(e.shot?.visible)projectile(e,dt);
    if(sequence)break;
    if(e.id===32&&e.mask&&stripMask(e,dt))continue;
    if((e.id===3&&pullPeahat(e,dt))||
       ([0,8,17,44,45,49].includes(e.id)||e.id===32&&!e.mask&&e.state!=='stun')&&pullEnemy(e,dt)){
     if(!e.hp||e.jarStart)continue
    }else if(e.ascentBeetle&&(e.stone||e.grass?.visible)&&pullCover(e,dt))continue;
    else if(e.state==='stun'){
     if(e.id===32&&e.mask){
      // The armoured charge bounces back on impact. Step along the
      // floor to avoid kicking the mask through a slope or wall.
      const t=Math.min(1,e.age*60/24);
      if(t<1)stepToward(e,-e.dx*dt*3.28125,-e.dz*dt*3.28125);
      e.air=2.25*t*(1-t)
     }
     if(e.timer<=1e-8){release(a);enter(e,e.record.subtype===7?'idle':'rest',.3)}
    }else if(e.state==='rebound'){
     if(e.timer<=0){
      face(a,hero);e.dx=sin(a.rotation.y);e.dz=cos(a.rotation.y);launch(e)
     }
    }else if(e.id===32&&!e.mask)flee(e,dt);
    else if(e.state==='spines')raiseSpines(e);
    else if(e.state==='leap')leap(e,dt);
    else if(e.state==='retreat')retreat(e,dt);
    else if(e.state==='wind'){
     if(e.id===49)e.air=.42+.5*Math.min(1,e.age*60/16);
     if(e.timer<=1e-6)launch(e)
    }
    else if(e.state==='brace'&&e.timer<=0){
     e.total=96/60;e.length=96*0x180/(256*16);
     cue(a,'walk');sound('roadSpear');enter(e,'leap',e.total)
    }
    else if(e.state==='throw'&&e.timer<=1e-6)releaseArrow(e);
    else if(e.state==='reload'&&e.timer<=1e-6&&!e.shot.visible){
     if(d<=e.range&&onHeroLevel(floorAt(p.x,p.z)))launch(e);
     else enter(e,'rest',.5)
    }
    else if(e.state==='hurt'){
     e.air=Math.max(0,e.air-4*dt);
     if(e.timer<=0){e.contact=false;enter(e,'rest',.76)}
    }else if(e.state==='rest'&&e.timer<=0){
     const hiddenStone=(e.stone||e.ascentBeetle&&e.grass.visible)&&hideBeetle(e);
     e.contact=false;enter(e,'idle',hiddenStone?2:e.id===44?0:.28)
    }
    else if(e.state==='idle'){
     if(e.id===3)e.air=[5,6,7,6][(e.age*60>>4)&3]/16;
     if(e.id===8)e.air=.81+.11*sin(time*7+e.turn);
     if(e.id===45)e.air=.87+.1*sin(time*4+e.turn);
     if(e.id===17)e.air=1.1+.12*sin(time*4+e.turn);
     const gap=hypot(e.origin.x-p.x,e.origin.z-p.z);
     if(e.id===44){
      if(!quiet&&d<=e.range&&e.timer<=0&&nextAttack<=0&&!hurt)wind(e,d);
      if(!quiet&&e.state==='idle'&&d<=10)patrol(e,dt);
      else e.roam=0
     }else if(d>e.range&&gap>.06){
      const step=Math.min(gap,dt*1.35)/gap;
      stepToward(e,(e.origin.x-p.x)*step,(e.origin.z-p.z)*step)
     }else if(d<=e.range&&e.timer<=0&&!quiet&&nextAttack<=0&&!hurt&&!e.shot?.visible)wind(e,d)
    }
   }
   p.y=floorAt(p.x,p.z)+.04+e.air;
   if(e.id===21)spearPose(e);
   if(e.dagger)e.dagger.visible=e.state==='wind'&&e.age>=12/60||e.state==='leap'&&!e.contact;
   if(e.nocked)e.nocked.visible=e.state==='throw';
   if(e.state==='leap'&&[21,32,48,50,53].includes(e.id)&&crossedTick(e,dt,8)||
      e.state==='wind'&&e.id===48&&e.age>=.2&&crossedTick(e,dt,4))earlyEnemyMotion.dust(e);
   if(e.stone){
    const lifted=e.covered?0:e.state==='wind'?Math.min(1,e.age/.28):1;
    e.stone.position.copy(p);e.stone.position.y+=.5*lifted
   }
   rockShadow(e.shade,p,p.y-e.air)
  }
 }
 return {spawn,reset,strike,dash,update,enemies,blocked,arrow,boomerang,gustHit}
}
const roadEnemies=createRoadEnemies({damage:()=>firstRoadFight()?firstRoadHurt():roadHurt()});
