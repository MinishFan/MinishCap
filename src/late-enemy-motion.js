'use strict';
// The encounter owns facing, height and damage. Read its seconds directly
// so the hand still reaches forward on the frame that releases a weapon.
const lateFoeMotion=(()=>{
 const clamp=t=>Math.max(0,Math.min(1,t));
 const arc=t=>sin(pi*clamp(t));
 function track(o,name,t){
  const a=o.animation;
  if(a.name!==name||!a.cue)cue(o,name,null,0,.043);
  // Hold the last sample until the combat controller changes clips. Going
  // past the end would release the pose to passiveMotion one frame early.
  a.rate=0;a.frame=Math.min(a.clip.frames-.0001,a.clip.frames*clamp(t))
 }
 function loop(o,name,rate=1){
  if(o.animation.name!==name||!o.animation.cue)cue(o,name);
  o.animation.rate=rate
 }
 // After a room change Chrome can leave the 768px body map transparent
 // on its first upload. The two armour parts share a texture. Refresh it
 // once after the shadow pass, without replacing the skin or its palette.
 function armourReady(){
  const map=this.material.map;
  if(map?.image&&map.version===1)map.needsUpdate=true
 }
 function init(a,o){
  const q=o.animation;
  if(q?.clip.loop&&a.e.addr)q.frame=((a.e.addr>>>4)*17)%q.clip.frames;
  if(a.id===5)for(const m of o.children)if(/^(ankleguard|chest)_/.test(m.name))m.onBeforeRender=armourReady;
  // Pitch and bank around the actor's current heading. The controller
  // reads rotation.y for blocking, lunges, missile aim and the chain.
  o.rotation.order='YXZ';
  a.shadowWidth=a.shade.scale.x;
  a.shadowDepth=a.shade.scale.y;
  if(a.id===28)a.halo=earlyEnemyMotion.sparkHalo(o);
  if(!a.body)return;
  // Only the original surfaces of the actor participate. Accessories,
  // held items and native countdown faces retain their own materials.
  a.surfaces=o.children.filter(m=>m.isMesh&&m.material.emissive&&!/^(eye|face)_/.test(m.name))
   .map(part=>({part,base:part.material}));
  if(a.id===21)a.grip=new T.Quaternion();
  if([39,40,41,71].includes(a.id))a.castFx=element(a.id);
  if(a.id>=39&&a.id<=41){
   a.palms=['finger_L_a','finger_R_a'].map(name=>{
    const glow=group(o.getObjectByName(name));
    shrineModel('ObjIronBall',glow,0,0,.235,.235,.235,-.1,0,0xffe45f,0xffc430);
    shrineModel('ObjIronBall',glow,0,.057,.168,.168,.168,-.042,0,0xfffee1,0xfff5b5);
    glow.visible=false;return glow
   })
  }
  if(a.id===1){
   a.arc=group(o);a.arc.visible=false;
   for(let i=0;i<3;i++){
    const theta=i*2*pi/3;
    const spark=shrineModel('ObjBlueQuartz',a.arc,.59*sin(theta),.59*cos(theta),.151,.41,.13,.61,theta,0xffffa4,0xffcb25);
    spark.rotation.z=.51
   }
  }
 }
 // The same elemental shape gathers in the caster's hands and travels
 // with the damaging shot. All pieces are native props or existing FX.
 function element(id){
  const g=group(active);g.visible=false;
  if(id===39){
   g.add(skyArt.funnel(0,0,-.31,.48));
   shrineModel('ObjBlueQuartz',g,0,0,.26,.4,.26,-.17,0,0xbffff6,0x24b58a)
  }else if(id===40){
   for(let i=-1;i<=1;i++){
    const flame=shrineModel('ObjBlueQuartz',g,i*.13,i?.02:.13,.26,i?.49:.73,.3,-.24,0,
     i?0xff5423:0xffe682,i?0xf3380a:0xffa51e);
    flame.rotation.z=-i*.29
   }
  }else if(id===41){
   for(let i=0;i<3;i++){
    const ice=shrineModel('ObjBlueQuartz',g,0,0,.18,.76,.17,-.38,0,0xd4fcff,0x188df5);
    const pivot=group(g);pivot.add(ice);pivot.rotation.z=i*pi/3
   }
  }else{
   for(let i=-1;i<=1;i++){
    const bolt=shrineModel('ObjBlueQuartz',g,0,0,.18,.42,.18,i*.23-.18,0,0xfffd9c,0xffb400);
    bolt.rotation.z=i?.52:-.52
   }
  }
  return g
 }
 function signal(a){
  const {id,mode,age,timer}=a;
  if(a.palms)for(const glow of a.palms){
   glow.visible=mode==='focus'||mode==='cast'&&!a.fired;
   glow.scale.setScalar((mode==='focus'?.12+.67*age*60/16:1.04)+.09*sin(age*36))
  }
  if(a.castFx){
   const fx=a.castFx;
   fx.visible=(mode==='cast'&&!a.fired||id===71&&mode==='wind')&&a.o.visible&&!a.pull;
   if(fx.visible){
    const t=clamp(id===71?age/.43:(age*60-18)/14);
    const reach=id===71?.55:1.04;
    fx.position.set(a.p.x+reach*a.dx,a.p.y+(id===71?.39:.84),a.p.z+reach*a.dz);
    fx.scale.setScalar(.18+.81*t);fx.rotation.y=a.o.rotation.y+age*7
   }
  }
  if(a.arc){a.arc.visible=!!a.charged;a.arc.rotation.y=a.life*9}
  const ready=['wind','watch','shake','aim','shadow','drop'].includes(mode);
  const attacking=['dash','rush','dive','charge','slam','float','throw'].includes(mode);
  const pulse=Math.floor(a.life*9)&1;
  let light=0;
  if(a.stun>0)light=0x3271ac;
  else if(a.hit>0)light=0xb43b1d;
  else if(mode==='fuse')light=sin(21*age+9*age*age)>0?0xc92b0b:0x611203;
  else if(a.charged)light=pulse?0x3371d7:0x1944a2;
  else if(id===28)light=pulse?0xffab0b:0x904100;
  else if(ready)light=timer<.15?0x762607:0x461301;
  else if(attacking||a.sliding)light=0x541a06;
  else if(id===52&&pulse)light=a.e.type?0x438de3:0xfd5024;
  if(a.light===light)return;
  a.light=light;
  for(const {part,base} of a.surfaces){
   part.material=base;
   if(light)shrineTint(part,base.color.getHex(),light)
  }
 }
 function shade(a,r){
  a.shade.scale.set(a.shadowWidth*r,a.shadowDepth*r,1)
 }
 function hover(a,o,t){
  // The rig's origin is at floor level. An upright spin keeps the
  // sphere centred on its ground contact as it turns beside a wall.
  o.rotation.y=t*(a.id===28?5.8:-4.6);
  if(a.halo)a.halo.scale.setScalar(1+.09*sin(t*49));
  shade(a,.83+.12*sin(7*t))
 }
 function sky(a){
  const o=a.actor,id=a.id,wind=a.phase==='wind',strike=a.phase==='strike';
  const windup=wind?clamp(1-a.timer/(a.windTime??.39)):0,dive=strike?arc(1-a.timer/(a.swoopTime??.73)):0;
  if(id===63){
   if(strike){
    // The remaining bounce time follows the 24/256 gravity law.
    const t=a.ticks/(1+2*256/12);
    track(o,'jump_attack',t);
    o.rotation.x=.71*(clamp(t)*2-1);shade(a,1-.42*arc(t))
   }else{o.rotation.x=0;shade(a,1)}
   return
  }
  if(wind)track(o,id===10?'jump_st':a.attack,windup);
  if(strike){
   if(id===71)track(o,'attack_ed',1-a.timer/(a.swoopTime??.73));
   if(id===27)loop(o,'fly',1.45);
   if(id===69)loop(o,'glid',1.32);
   if(id===78)loop(o,'wait_move',1.25);
   if(id===10)track(o,'jump',1-a.timer/.73);
   if(id===23){
    if(a.timer>.4)track(o,'eat_st',(.73-a.timer)/.33);
    else loop(o,'eat_loop')
   }
  }
  if(id===69||id===27||id===78){
   const bank=sin(4.5*a.age+a.x);
   o.rotation.x=.35*dive-.25*windup;
   o.rotation.z=(.1+.19*dive)*bank;
   shade(a,.83+.14*dive-.13*arc(windup)-.055*bank)
  }else if(id===28||id===52){
   hover(a,o,a.age)
  }else if(id===71){
   o.rotation.x=-.19*windup+.21*dive;
   shade(a,a.cloud.visible?.91-.12*arc(windup):1)
  }else shade(a,1-.24*arc(windup))
 }
 // Boomerang contact freezes the native animation as well as the AI.
 // A hit or defeat can replace the pose even during the pause.
 function paused(a){
  if(a.body)signal(a);
  const m=a.o.animation;
  if(!m)return;
  if(!a.pausedClip){a.pausedClip=m.clip;a.pausedRate=m.rate}
  m.rate=0
 }
 function combat(a,d){
  const {id,mode,age,timer,o}=a;
  if(a.body)signal(a);
  if(a.pausedClip){
   if(o.animation.clip===a.pausedClip&&!o.animation.rate)o.animation.rate=a.pausedRate;
   a.pausedClip=null
  }
  const wind=mode==='wind',rush=mode==='rush',rest=mode==='recover',idle=mode==='idle';
  switch(id){
   case 5:
    if(idle)loop(o,d>1.5?'walk':'wait',d>1.5?.92:1);
    // Frames 42 through 49 move the LA blade across the target. Fit
    // them into the existing .21–.52 second contact window.
    if(mode==='swing'){
     const t=age<.21?.52*age/.21:age<.52?.52+.26*(age-.21)/.31:.78+.22*(age-.52)/.33;
     track(o,a.left?'sword_attack_l':'sword_attack_r',t)
    }
    break;
   case 21:case 70:
    if(id===21&&a.body){
     if(wind)track(o,'find',age*60/32);
     else if(rush)loop(o,'walk',2.24);
     else if(rest||idle)loop(o,'stance_wait');
     o.rotation.x=rush?.22:wind?-.14*arc(age*60/32):0;
     // Counter the walking wrist's roll while keeping the spear rooted
     // in its socket. Aim the point from the outside hand into the lane.
     if(wind||rush){
      const weapon=a.weapon;
      weapon.parent.getWorldQuaternion(a.grip).invert();
      weapon.rotation.set(wind?-.23*clamp(timer*60/32):0,o.rotation.y+pi+.39,0,'YXZ');
      weapon.quaternion.premultiply(a.grip);
      weapon.position.set(0,-.18,-.21).applyQuaternion(weapon.quaternion)
     }else{
      a.weapon.quaternion.identity();a.weapon.position.set(0,0,.19)
     }
     break
    }
    // The spear leaves attach_R at about frame eight of 31. Previously
    // the whole throw had ended before the projectile even existed.
    if(wind)track(o,'spear_throw',.26*age/.43);
    if(rest&&age<.4)track(o,'spear_throw',.26+.74*age/.4);
    else if(rest||idle)loop(o,'stance_wait');
    break;
   case 66:
    if(a.e.type===1){
     if(wind){
      if(age<.32)track(o,'attack_pre_st',age/.32);
      else track(o,'attack',.27*(age-.32)/.11)
     }else if(rest&&age<.49)track(o,'attack',.27+.73*age/.49);
     else if(rest&&o.animation.name==='attack')loop(o,'wait')
    }else{
     if(idle)loop(o,d>1.4&&d<6?'run':'wait',d>1.4?.73:1);
     shade(a,1-.33*clamp(a.air))
    }
    break;
   case 30:
    if(a.body&&a.flipped)o.rotation.x=.27*clamp(1-a.flipped)*sin(31*a.flipped);
    if(wind){
     if(age<.43)track(o,'discover',age/.43);
     else track(o,'run_st',(age-.43)/.07)
    }else if(rush)loop(o,'run',1.37);
    else if(rest&&age<.36)track(o,'run_ed',age/.36);
    else if(rest)loop(o,'wait');
    shade(a,wind?1-.27*arc(age/.43):1);
    break;
   case 23:case 20:
    if(rush){
     if(age<.32)track(o,'eat_st',age/.32);
     else loop(o,'eat_loop')
    }
    if(rest&&age<.49)track(o,'spit',age/.49);
    else if(rest)loop(o,a.idle);
    break;
   case 35:case 26:{
    const drop=mode==='drop',t=clamp(age/(id===26?43/60:.56));
    if(rush||drop){
     if(t<.58)track(o,'fly_attack_st',t/.58);
     else loop(o,'fly_attack',1)
    }
    // Only the shadow is visible above the player's head before the
    // Wallmaster falls. Cover its actual landing point as it gets near.
    if(id===26)shade(a,mode==='shadow'?.47+.53*clamp(age/1.5):
     drop?1+.37*t:mode==='lift'?1-.56*clamp(age*60/81):1);
    else shade(a,wind?1-.21*arc(age/.72):1);
    break
   }
   case 39:case 40:case 41:{
    const casting=mode==='cast';
    // The hands are together ahead of the robe between frames 24–37.
    if(casting)track(o,'shot',age*60/64);
    else if(rest&&age<.29)track(o,'shot',.625+.375*age/.29);
    else if(rest)loop(o,'wait');
    for(const cloth of a.accents)cloth.part.material=casting||mode==='focus'?cloth.lit:cloth.base;
    shade(a,mode==='appear'?clamp(age*1.5):mode==='hide'?clamp(timer*1.5):
     casting?1+.22*arc(age*60/40):1);
    break
   }
   case 76:case 77:
    if(id===76&&idle)loop(o,d>3&&d<7?'walk':'wait',.82);
    if(mode==='throw'&&(id===77||!a.pulling)){
     if(age<.2)track(o,'throw_st',age/.2);
     else loop(o,'throw_lp')
    }
    break;
   case 1:
    if(a.body&&wind)track(o,'jump_st',age/.43);
    shade(a,1-.32*clamp(a.air));
    break;
   case 13:
    if(a.body)loop(o,'wait_move01',1.31);
    break;
   case 48:
    if(a.body){
     if(mode==='watch')track(o,'listen',age*2);
     if(mode==='dash')track(o,'attack',age*60/70);
     o.rotation.x=mode==='watch'?.14*arc(age*2):mode==='dash'?.18:0
    }
    break;
   case 3:case 8:case 49:case 78:{
    const dive=rush?arc(age/(id===49?1.31:.56)):0;
    o.rotation.x=.34*dive-(wind?.21*arc(age/.43):0);
    o.rotation.z=(.08+.21*dive)*sin(a.life*5+a.x);
    if(rush&&id===8)loop(o,'attack_lp',1.44);
    shade(a,.81-.12*sin(a.life*5)+.2*dive);
    break
   }
   case 71:
    if(rest&&age<.62)track(o,'attack_ed',age/.62);
    else if(rest)loop(o,'wait');
    if(mode==='cloudless')o.rotation.z=age*6;
    break;
   case 59:
    if(rush)loop(o,'walk',1.49);
    else if(rest)loop(o,'wait');
    break;
   case 34:
    if(mode==='fuse')loop(o,'countdown_run',1+.72*clamp(1-timer));
    break;
   case 51:
    o.rotation.z=idle?.19*sin(a.life*4):0;
    break;
   case 28:case 52:
    hover(a,o,a.life);
    break;
   case 58:case 67:
    shade(a,1-.41*clamp(a.air));
    if(id===58&&mode==='dive')o.rotation.x=age*8;
    break;
   case 80:
    o.rotation.x=mode==='float'?.26*arc(age/1.01):0;
    o.rotation.z=.12*sin(a.life*4+a.x);shade(a,.8-.1*sin(6*age));
    break
  }
 }
 return {init,paused,combat,sky,element}
})();
