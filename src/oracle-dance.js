'use strict';
// Eight counts on the spot. Keep the turn below the actor root so the
// inn, rental and conversation scripts retain their exact facing and mark.
function oracleDance(o,b,state,t){
 const a=o.animation,beat=t/.6%8,phase=pi*beat;
 const turn=Math.min(1,Math.max(0,(beat-4.9)/1.2));
 const spin=turn*turn*(3-2*turn),air=4*turn*(1-turn);
 // Retime Marin's alternating heel taps. Borrow her native jump only
 // from the waist down, keeping the height of the hop inside the room.
 sampleJoints(a.bones,a.clips.wait,beat%2*60,1,0);
 if(air>0){
  decodeMotion(a.clips.jump);
  state.waistIndex??=a.bones.indexOf(b.waist);
  sampleJoints(a.bones,a.clips.jump,7+turn*11,.46*air*air,state.waistIndex)
 }
 b.n_hara.position.y+=.008+.218*air;
 // The airborne arc lands back on the same mark and keeps Din’s
 // high ponytail clear of the second inn guest on the way down.
 b.n_hara.position.x-=.25*air*turn;
 b.n_hara.rotateY(2*pi*spin);
 const sway=cos(phase*.5),reach=sin(phase*.5),lean=(1-reach)**2*.25;
 b.spine_a.rotateX(.15*sin(phase*.5+.35)-.24*air);
 b.spine_a.rotateY(.10*sway-.18*lean);
 b.spine_b.rotateZ(.09*cos(2*phase));
 b.head.rotateX(.09*reach+.12+.28*air);
 b.head.rotateY(.11*sin(phase-.6)-.09*sway-.13*lean);
 b.head.rotateZ(.05*cos(2*phase-.6)-.09-.26*air);
 // Alternate extended and raised arms. Elbows lead the sweep,
 // bangles follow, and the fingers uncurl last.
 for(const side of ['L','R']){
  const dir=side==='L'?1:-1;
  const up=(.5+.5*dir*reach)*(1-air)+.52*air;
  const brush=dir*sin(phase*.5-.52);
  b['clavicle_'+side].rotateZ(.17*up);
  b['arm_'+side+'_a'].rotation.set(-2.87+.28*sway,-.34-.12*dir*sway,-.78+.97*up);
  b['arm_'+side+'_b'].rotation.z=-.42-.32*brush+.27*air;
  b['hand_'+side].rotation.set(2.42+.45*brush,.20*sin(phase-.35),.22*cos(phase-.67));
  b['fingers_'+side+'_a'].rotation.z=-.16+.13*sin(phase-1);
  b['fingers_'+side+'_b'].rotation.z=-.19+.13*sin(phase-1.3)
 }
}
