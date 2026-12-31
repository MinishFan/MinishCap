'use strict';
const earlyEnemyMotion=(()=>{
 // No script clock or live clip is retimed. Read additional native poses
 // into the same actor's weighted bones after normal locomotion sampling.
 // Keep socket-driven arrows and the reflected Scrub nut on their old poses.
 function bind(o,e,index=0){
  const a=o.animation;
  if(!a)return;
  if(e.band&&!index){
   e.band.forEach((v,i)=>bind(v.actor,e,i+1));
   return
  }
  if(!index)e.tail?.forEach((v,i)=>bind(v,e,i+1));
  const extra=earlyMotionClips[a.key==='SpinyChuchu'?'EnemyZolRed':a.key];
  if(extra)a.clips={...a.clips,...extra};
  o.attackPose={e,index,joints:Object.fromEntries(a.bones.map(b=>[b.name,b]))}
 }
 const clamp=t=>Math.max(0,Math.min(1,t));
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 function sample(a,name,frame,blend=1){
  const clip=a.clips[name];
  decodeMotion(clip);
  sampleJoints(a.bones,clip,Math.max(0,Math.min(clip.frames,frame)),blend,0)
 }
 function cycle(a,name,t,blend=1){
  sample(a,name,t%a.clips[name].frames,blend)
 }
 function armor(a,s,t,b){
  // The right swing crosses the centre at FSKA 45 and the left at 48.4.
  // In both cases the USA contact test runs from .21 to .49 seconds.
  // Spread the sweep across that interval and use the rest for recovery.
  if(s==='swing'){
   const hit=a.name==='sword_attack_l'?48.4:45;
   const f=t<.21?(hit-4)*t/.21:t<.49?hit+4*(t-.35)/.14:
    hit+4+(76-hit)*(t-.49)/.36;
   sample(a,a.name,f,ease(t/.075));
   // The left sweep dips through the floor at this rig's game scale.
   // Lift the wrist for the low arc while keeping the feet planted.
   if(a.name==='sword_attack_l'&&f>45&&f<52)
    b.hand_L.rotateX(.25*ease((f-45)/2)*ease((52-f)/3))
  }else if(s==='guard'&&t<.14){
   sample(a,'guard_st',3*clamp(t/.085),ease((.14-t)/.055))
  }else if(s==='recover'&&t<.32){
   sample(a,'guard_ed',20*t/.32,ease(t/.07)*ease((.32-t)/.08))
  }
 }
 function skeleton(e,a,t){
  if(e.headless)return;
  const ranged=e.e.subtype===66&&e.e.type!==0;
  if(e.mode==='wind'){
   if(ranged){
    // Both Stalfos rigs have the same bind pose for all 22 shared
    // joints. The thrower's right hand moves through the front at 11.
    if(t<.2)sample(a,'attack_pre_st',29*t/.2,ease(t/.07));
    else sample(a,'attack',11*(t-.2)/.12)
   }else if(t<.19)sample(a,'jump_pre_st',29*t/.19,ease(t/.05)*ease((.19-t)/.08))
  }else if(e.mode==='idle'&&ranged&&t<.38&&e.time>1){
   sample(a,'attack',11+28*t/.38,ease((.38-t)/.095))
  }else if(e.e.subtype===67&&t<.58&&e.mode==='idle'){
   sample(a,'wake',33*t/.58,ease((.58-t)/.07))
  }
 }
 // Small offsets relative to the sampled pose, applied to bones only.
 // During fades the engine still blends with the last frame. Do not
 // accumulate an offset into that blend.
 function pose(o,a,dt){
  if(!dt||a.hideAtEnd||a.name.startsWith('dead'))return;
  const {e,index,joints:b}=o.attackPose,k=a.key,n=a.name;
  const s=e.state||e.mode||e.phase,t=e.age||e.t||0;
  if(e.hit>0||s==='hurt'||s==='dead'||s==='item')return;
  if(e.stun>0||s==='stun'){
   const timer=e.stun||e.grounded||e.timer;
   if(a.clips.piyo)cycle(a,'piyo',a.clock,ease((e.stun?3-e.stun:t-.16)/.14)*ease(timer/.09));
   else if(k==='EnemyWizzrobe')cycle(a,'stun',a.clock);
   else if(k==='PanelPanelFallMaster')cycle(a,'damage',a.clock);
   return
  }
  switch(k){
   case 'EnemyMasterStalfon':armor(a,s,t,b);return;
   case 'EnemyStalfosGreen':skeleton(e,a,t);return;
   case 'EnemyWizzrobe':
    // Release on the outstretched palms, then lower the sleeves. The
    // old clip returned to idle before the projectile even existed.
    if(s==='cast')sample(a,'shot',27*t/.59,ease(t/.07));
    if(s==='spent'&&t<.46)sample(a,'shot',27+33*t/.46,ease((.46-t)/.08));
    return;
   case 'EnemyMoblinSpear':
    if(e.id===21&&s==='leap')cycle(a,'stance_walk_f',t*88,ease(t/.09));
    else if(e.id===21&&s==='brace'){
     sample(a,'stance_wait',Math.min(31,t*60),ease(t/.08));
     b.spine_a.rotateX(.21*ease(t*2));b.head.rotateX(-.15*ease(t*2))
    }else if(e.id===70&&e.nocked){
     const bow=e.weapon;
     if(s==='throw')sample(a,'spear_throw',14+13*ease(t/.4),ease(t/.07));
     // Keep the frame of the bow upright while the wrist draws back.
     bow.parent.getWorldQuaternion(bow.quaternion).invert().multiply(o.quaternion);
     bow.rotateZ(pi/2);
     bow.position.set(.03,-.31,.2).applyQuaternion(bow.quaternion);
     e.nocked.position.z=-.31-.23*ease(t/.36)
    }
    else if(e.id===21&&s==='idle'&&n==='wait'){
     const f=a.clock%310;
     if(f<110)sample(a,'kyorokyoro',f,ease(f/12)*ease((110-f)/12))
    }
    return;
   case 'EnemyTail':
    if(index)cycle(a,index===e.tail.length?'wait_move03':'wait_move02',30+(t*60-index*4)%30);
    if(!a.fade)b.n_hara.scale.multiplyScalar(1+.074*sin(t*16-.84*index));
    return;
   case 'EnemyZolRed':
    if(s==='crawl'){cycle(a,'walk',t*41,ease(t/.1));return}
    if(s==='falling'){cycle(a,'fall',t*60);return}
    break;
   case 'EnemyHidy':
    if(s==='rest'&&t<.3&&!e.covered){sample(a,'move_ed',t*60,ease(t/.05));return}
    break;
   case 'EnemyLikeLike':
    if(s==='eat'&&n==='eat_loop')cycle(a,'jitabata',t*52,.25+.2*sin(t*8));
    break;
   case 'PanelPanelFallMaster':
    if(s==='warning'&&e.time<.27)
     sample(a,'fly_attack_st',30*(1-e.time/.27),ease((.27-e.time)/.085));
    break
  }
  if(a.fade>0)return;
  const root=b.n_hara||b.skl_root;
  const wind=s==='wind'||s==='aim',rush=s==='leap'||s==='dive';
  const effort=wind?ease(t/Math.max(.0001,t+Math.max(0,e.timer??(.31-t)))):0;
  const arc=rush?sin(pi*clamp(t/(e.total||.63))):0;
  if(s==='tug'){
   root.rotateZ(.18*sin(77*t));root.rotateX(-.31*ease(t*7));
   root.scale.multiplyScalar(1-.38*ease((t-1)*3))
  }
  switch(k){
   case 'EnemyOctorok': {
    // Inflate the mantle through the inhalation and let it recoil at
    // release. Neither the lip nor the projectile origin is rescaled.
    const breath=n==='attack_st'?ease(a.frame/19):
     n==='attack_ed'?-.48*sin(pi*clamp(a.frame/12)):0;
    b.head.scale.multiplyScalar(1+.22*breath);break
   }
   case 'EnemyRope':
    b.neck_c.rotateX(-.22*effort);
    b.head.scale.multiplyScalar(1+.13*effort);
    if(rush||s==='rush')b.tail_c.rotateZ(.18*sin(a.clock*.43));
    break;
   case 'EnemyKeese':case 'EnemyCrowly':case 'ShrinePesto':
    root.rotation.x+=.48*arc-.33*effort;
    root.rotation.z+=.17*arc*sin(2*pi*t/(e.total||.63));
    if(k==='EnemyCrowly'){
     b.head.rotateX(.32*effort-.24*arc);
     b.wing_L_a.rotateZ(.27*arc);b.wing_R_a.rotateZ(-.27*arc)
    }else if(k==='ShrinePesto'){
     b.wing_L.rotateZ(.37*effort);b.wing_R.rotateZ(-.37*effort);
     b.mouth.rotateX(.32*effort)
    }
    if(s==='retreat')root.rotation.x-=.21*sin(pi*clamp(t/.96));
    break;
   case 'EnemyTektight':
    b.eye0.scale.multiplyScalar(1+.2*effort);
    b.body0.scale.y*=1-.25*effort;
    b.FLleg0.rotateX(-.34*effort+.43*arc);b.FRleg0.rotateX(-.34*effort+.43*arc);
    if(arc)root.rotateX(.18*arc*cos(pi*t/(e.total||.63)));
    break;
   case 'SpinyChuchu':case 'ShrineSlug':case 'EnemyZolRed': {
    const crouch=s==='spines'?sin(pi*clamp(t/.22)):effort;
    const stretch=.16*arc-.22*crouch;
    b.upper_a.scale.y*=1+stretch;
    b.center.scale.x*=1-.56*stretch;b.center.scale.z*=1-.56*stretch;
    break
   }
   case 'EnemyPeahat':
    b.propeller.rotation.y+=effort*4*pi;
    root.rotation.x+=.39*arc-.23*effort;
    root.rotation.z+=arc*sin(7*t)*.28;break;
   case 'EnemyHeiho':
    if(s==='tower'){
     b.head.rotateY(.16*sin(8*t-.7*index));
     b.cap_a.rotateZ(.29*sin(t*9-index));b.waist.rotateZ(.075*sin(8*t-.7*index))
    }
    if(s==='rise'||s==='tower')cycle(a,'run',t*60+index*4,.76);
    break;
   case 'NpcFox':
    b.ear_L_a.rotateX(-.29*effort);b.ear_R_a.rotateX(-.29*effort);
    b.tail_a.rotateY(.29*sin(t*13)*effort);
    b.head.rotateX(.18*effort);b.tail_b.rotateX(-.24*arc);
    if(e.dagger?.visible){
     const blade=e.dagger;
     blade.parent.getWorldQuaternion(blade.quaternion).invert().multiply(o.quaternion);
     blade.rotateX(pi/2);blade.rotateZ(.66*effort-.3);blade.rotateY(pi/2);
     blade.position.set(0,-.17,0).applyQuaternion(blade.quaternion)
    }
    break;
   case 'EnemyHiploop':
    b.head.rotateX(.32*effort+.22*arc);
    if(e.mask&&rush)root.rotateZ(.095*sin(t*45));break;
   case 'ShrineBeetle':case 'EnemyHidy':
    if(!e.covered){
     root.rotation.x+=.24*effort+.16*arc;
     root.rotation.z+=.13*effort*sin(49*t)+.08*arc*sin(67*t)
    }
    break;
   case 'EnemyLeever':
    if(s==='dash'){
     root.rotation.y+=t*5.7;
     b.spine_a.scale.y*=1+.14*sin(t*18);
     for(let i=1;i<=4;i++)b['hone'+i+'_a'].rotateX(.21*sin(t*15+i*pi/2))
    }
    break;
   case 'EnemyTogezo':
    b.shell.rotateX(.18*effort);break;
   case 'EnemyBomberGreen':
    if(s==='run')root.rotation.x+=.19;
    break;
   case 'EnemySpark':
    root.scale.multiplyScalar(1+.14*sin(a.clock*.49));
    if(e.halo){
     e.halo.rotation.y=1.7*t;
     e.halo.scale.setScalar(1+.09*sin(t*49))
    }
    break;
   case 'ObjBladeTrap':
    if(s==='attack')b.j_blade.rotation.y+=14*t;
    break;
   case 'EnemyArmosDark':
    if(s==='wake')b.head.scale.multiplyScalar(1+.085*sin(pi*clamp(t/.71)));
    if(s==='run')cycle(a,'walk',t*103);break;
   case 'EnemyLikeLike':
    if(s==='chase')b.top_a.scale.multiplyScalar(1+.09*sin(t*13));break
  }
 }
 function sparkHalo(o){
  const halo=group(o,0,.57,0);
  for(let i=0;i<8;i++){
   const angle=i*pi/4;
   const ray=shrineModel('ObjBlueQuartz',halo,.8*sin(angle),.8*cos(angle),.093,.29,.095,0,angle,0xffed54,0xffd514);
   ray.rotation.z=1.04
  }
  return halo
 }
 // Road-specific fittings never touch the shared gallery or dungeon rigs.
 function dress(e){
  if(e.id===28){
   const mesh=e.actor.children.find(m=>m.isMesh);
   // Keep the native face mask, reversing its pale marks over the bright
   // amber body seen at the wall. The other Spark instances share the rig.
   e.sparkShell=mesh.material=mesh.material.clone();
   mesh.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     float mask=smoothstep(.12,.73,diffuseColor.b);
     diffuseColor.rgb=mix(vec3(1.,.34,.005),vec3(.034,.009,.004),mask);
     totalEmissiveRadiance+=vec3(.43,.066,0.)*(1.-mask);`)
   };
   e.halo=sparkHalo(e.actor)
  }
  if(e.dagger)e.dagger.traverse(m=>{
   if(m.isMesh)shrineTint(m,0xffe6af,m.name.startsWith('blade')?0x887671:0x49290b)
  });
  if(e.id===45){
   for(const m of e.actor.children)if(m.isMesh&&m.name.startsWith('o_body'))m.material.color.setHex(0xf19f0e)
  }
  if(e.id===50&&e.record.subtype!==7){
   for(const m of e.actor.children)if(m.isMesh){
    if(m.name.startsWith('carapace'))m.material.color.setHex(e.record.type?0x2684f7:0xffc324);
    if(m.name.startsWith('antenna'))m.material.color.setHex(0xffda73)
   }
  }
 }
 function dust(e){
  const p=e.position,y=p.y,puff=new T.Sprite((impactModels??=buildImpactModels()).puffs[0]);
  active.add(puff);
  const side=(Math.floor(60*e.age/4)%3-1)*.19;
  puff.position.set(p.x-.26*e.dx+side*e.dz,p.y+.09,p.z-.26*e.dz-side*e.dx);
  puff.scale.setScalar(.05);
  effectBursts.push({kind:'dust',root:puff,age:0,duration:.29,parts:[{step:t=>{
   puff.position.y=y+.08+t;
   puff.scale.setScalar(.38*sin(pi*Math.sqrt(t/.29)))
  }}]})
 }
 return {bind,pose,dress,dust,sparkHalo}
})();
