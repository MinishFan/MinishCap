'use strict';
// The script controls facing and movement. Pose only the supplied joints.
const storyCastMotion=(()=>{
 const smooth=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp;
 const turn=new T.Quaternion(),euler=new T.Euler();
 const members=new Set(['Zelda','MasterSmith','CastleMaid','CastleKing','CastleMinister',
  'CastleGuard','BusinessScrub','ForestMinish','Festari','Gentari','Vaati','Melari','Miner','MinishEzlo']);
 // Choose by the USA message, never its translated text or page length.
 // Receiving a new page of the same line must not restart a handover.
 const gestures={
  Zelda:{'16:43':'ev_hand_over','16:44':'ev_yes'},
  CastleKing:{'16:82':'talk_onehand','16:86':'talk_onehand','16:88':'talk_onehand'},
  CastleMaid:{'16:95':'happy01'},
  MasterSmith:{'16:11':'talk06','16:89':'talk06'},
  BusinessScrub:{'16:106':'frightened01'},
  FestivalKid0:{'37:15':'happy01'},
  FestivalKid4:{'37:14':'no01'},
  FestivalPina:{'16:33':'happy01','37:31':'happy01'},
  ForestMinish:{'17:38':'appeal','17:39':'show','17:40':'appeal'},
  Festari:{'31:25':'raugh'}
 };
 function gesture(a,speaker){
  if(a.speaking){
   if(a.key==='CastleGuard')return 'salute_talk';
   if(a.key==='FestivalStoryteller')return 'think01_R';
   return gestures[a.key]?.[dialog?.id]
  }
  if(room==='council'){
   if(a.key==='CastleKing'&&speaker?.animation?.key==='MasterSmith')return 'think';
   if(a.key==='CastleMinister'&&speaker?.animation?.key==='CastleKing')return 'think01'
  }
 }
 function rig(a){
  const index=a.bones.findIndex(b=>b.name==='head');
  const head=a.bones[index],top=a.bones.findIndex(b=>b.name==='waist');
  if(!head||top<=index)throw Error('Missing story rig '+a.key);
  // BFRES head joints point along a different axis from the scene. The
  // bind-space correction lets the same glance follow different skeletons.
  const toLocal=new T.Quaternion().setFromRotationMatrix(
   new T.Matrix4().extractRotation(a.skeleton.boneInverses[index])).normalize();
  return {head,toLocal,toModel:toLocal.clone().invert(),yaw:0,nod:0,tilt:0,
   upper:a.bones.slice(0,top),first:a.bones.findIndex(b=>b.name==='spine_a'||b.name==='spine'),
   clip:null,age:0,weight:0}
 }
 function perform(a,state,name,dt){
  const next=storyGestureData[a.key]?.[name];
  if(state.clip&&state.clip!==next){
   state.weight=Math.max(0,state.weight-dt*7);
   if(!state.weight)state.clip=null
  }
  if(!state.clip&&next){
   decodeMotion(next);
   state.clip=next;state.age=0
  }
  const clip=state.clip;
  if(!clip)return;
  if(clip===next)state.weight=Math.min(1,state.weight+dt*6);
  state.age+=dt*60;
  const age=state.age,frame=clip.loop?age%clip.frames:Math.min(clip.frames,age);
  const end=clip.loop?1:smooth(clip.frames-frame,0,9);
  if(end>0)sampleJoints(state.upper,clip,frame,state.weight*end,state.first)
 }
 function target(o,speaker){
  if(speaker&&speaker!==o)return speaker;
  if(o===zelda&&vaati?.visible&&vaati.parent===active&&room==='court')return vaati;
  if(o.animation.key==='Vaati'&&zelda?.visible&&zelda.parent===active&&room==='court')return zelda;
  return hero
 }
 return function(o,dt,speaker){
  const a=o.animation,key=a.key;
  if(!members.has(key)&&!key.startsWith('Festival'))return;
  if(typeof townCastMotion!=='undefined'&&townCastMotion.applies(o))return;
  // The cutscene's flinch, salute, spell, gift, frozen pose and airborne
  // clips take precedence. During crossfades the previous pose is already
  // blended into the new track. Never accumulate an offset on top of it.
  const striking=a.name==='forge'&&o.userData.smith;
  if((a.cue&&!striking)||a.frozen){
   if(a.storyPose){a.storyPose.clip=null;a.storyPose.weight=0}
   return
  }
  if(a.fade>0||dt<=0)return;
  const s=a.storyPose??=rig(a);
  const idle=a.name==='wait'||a.name==='talk';
  if(idle)perform(a,s,gesture(a,speaker),dt);
  else{s.clip=null;s.weight=0}
  let yaw=0,nod=0,tilt=0;
  if(striking){
   // Follow the mallet with the eyes, then recoil on the two exact
   // contact frames. Neither the arm nor the tool inherits this nod.
   const hit=striking.master?42:35,lead=(a.frame-hit+52)%52;
   nod=.16-.21*Math.sin((lead-2)*pi/26)+.12*Math.exp(-lead*.29);
   tilt=(striking.master?1:-1)*.067*cos(lead*pi/26)
  }else if(idle){
   const listener=target(o,speaker),p=listener?.position;
   if(p&&listener.visible&&listener!==o){
    const dx=p.x-o.position.x,dz=p.z-o.position.z,d=hypot(dx,dz);
    const bearing=Math.atan2(dx,dz)-o.rotation.y;
    const angle=Math.atan2(sin(bearing),cos(bearing));
    const range=speaker?7:3.85;
    const weight=(1-smooth(abs(angle),1.23,2.13))*(1-smooth(d,range*.62,range));
    if(d>.15&&abs(p.y-o.position.y)<1.25){
     const attention=key==='CastleGuard'?.33:key==='Vaati'?.23:.57;
     yaw=clamp(angle,-attention,attention)*weight;
     const taller=key==='CastleKing'||key==='Melari',small=key.startsWith('FestivalKid')||key==='ForestMinish';
     nod=clamp((o.position.y-p.y+(taller?.38:small?-.3:0))/d,-.21,.2)*weight
    }
   }
   if(a.speaking){
    const rate=key==='Gentari'||key==='MinishEzlo'?.061:key==='Vaati'?.086:.126;
    const emphasis=Math.max(0,cos(a.clock*rate))*sin(a.clock*rate*1.78);
    nod+=emphasis*(key==='Vaati'?-.17:.117);
    tilt=.072*sin(a.clock*.064)
   }
   if(s.clip&&s.age<s.clip.frames){yaw*=.6;nod*=.32;tilt*=.4}
  }
  const follow=1-Math.exp(-dt*(striking?21:10));
  s.yaw+=(yaw-s.yaw)*follow;s.nod+=(nod-s.nod)*follow;s.tilt+=(tilt-s.tilt)*follow;
  turn.setFromEuler(euler.set(s.nod,s.yaw,s.tilt,'YXZ'));
  s.head.quaternion.multiply(turn.premultiply(s.toLocal).multiply(s.toModel)).normalize()
 }
})();
