'use strict';
// Place a wrist on a prop in the actor's local space. The sampled Marin
// skeleton supplies segment lengths, shoulder motion and the starting twist.
// The elbow pole selects which way the arm bends, away from the torso.
const oracleArm=(()=>{
 const shoulder=new V(),reach=new V(),elbow=new V(),axis=new V(),aim=new V();
 const parent=new T.Quaternion(),turn=new T.Quaternion();
 function point(bone,child){
  axis.copy(child.position).normalize().applyQuaternion(bone.quaternion).applyQuaternion(parent);
  turn.setFromUnitVectors(axis,aim.normalize());
  bone.quaternion.premultiply(parent).premultiply(turn).premultiply(parent.invert());
  parent.invert().multiply(bone.quaternion)
 }
 return (joints,side,wrist,pole,orientation)=>{
  const upper=joints['arm_'+side+'_a'],lower=joints['arm_'+side+'_b'],hand=joints['hand_'+side];
  // Only unit-scale bones belong to this chain. Stop before the actor
  // transform so turning in the room and scaling a figurine need no special case.
  shoulder.copy(upper.position);parent.identity();
  for(let b=upper.parent;b?.isBone;b=b.parent){
   shoulder.applyQuaternion(b.quaternion).add(b.position);
   parent.premultiply(b.quaternion)
  }
  const a=lower.position.length(),b=hand.position.length();
  reach.subVectors(wrist,shoulder);
  const d=Math.min(a+b,Math.max(Math.abs(a-b),reach.length()));
  reach.normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  elbow.copy(pole).addScaledVector(reach,-reach.dot(pole))
   .setLength(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(reach,along);
  aim.copy(elbow);point(upper,lower);
  aim.copy(reach).multiplyScalar(d).sub(elbow);point(lower,hand);
  hand.quaternion.copy(parent.invert()).multiply(orientation)
 }
})();
