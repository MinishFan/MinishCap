'use strict';
// TingleSiblings_Fusion runs while the two Kinstone halves are displayed.
// The pair owns the performance. Choosing quickly can cut the dance short.
const tingleFusion=(()=>{
 const smooth=T.MathUtils.smoothstep,swap=new T.Quaternion(),dances=new WeakMap();
 const halfX=new T.Quaternion(1,0,0,0),halfZ=new T.Quaternion(0,0,1,0);
 const colors=[0xff3465,0xffd831,0x52dfff,0x76ec54,0xff87f5,0xfff6de];
 const paper=new T.InstancedMesh(plane,new T.MeshBasicMaterial({side:T.DoubleSide}),24);
 const trail=new T.Mesh(new T.RingGeometry(.36,.4,32,1,0,1.67*pi),
  new T.MeshBasicMaterial({side:T.DoubleSide,color:0xff3845,transparent:true,depthWrite:false}));
 const flake=new T.Object3D();
 paper.frustumCulled=false;
 for(let i=0;i<24;i++)paper.setColorAt(i,new T.Color(colors[i%colors.length]));
 function start(o,pair){
  const scene=pair.parent,upper=o.animation.bones.slice(0,27);
  dances.set(o,{pair,upper,owner:sequence,age:0});
  const detach=()=>{
   if(paper.parent===pair)paper.removeFromParent();
   if(trail.parent===pair)trail.removeFromParent();
   scene.removeEventListener('removed',detach)
  };
  pair.addEventListener('removed',detach);
  scene.addEventListener('removed',detach)
 }
 function confetti(s,t){
  // The three event flags in USA animation 10 are left, right and finale.
  const big=t>=213,side=big?0:t>=94?1:-1;
  const tick=big?213:side>0?94:31;
  const u=(t-tick)/(big?67:52);
  if(u<0||u>=1){
   if(paper.parent===s.pair)paper.removeFromParent();
   return
  }
  if(paper.parent!==s.pair){
   s.pair.add(paper);
   const origin=s.upper[big?1:side>0?8:19];
   s.pair.worldToLocal(origin.getWorldPosition(paper.position))
  }
  paper.count=big?24:12;
  const scale=1-smooth(u,.68,1);
  for(let i=0;i<paper.count;i++){
   const angle=i*2.4,radius=1.28+.5*sin(i*8);
   const x=big?cos(angle)*radius:side*(.83+.76*cos(angle));
   const h=(big?1.32:.78)+.22*cos(i*4);
   flake.position.set(x*u,4*h*u*(1-u)-.72*u,sin(angle)*u*.65);
   flake.rotation.set(angle+u*12,angle*.6+u*7,angle-u*9);
   flake.scale.set(.074*scale,.125*scale,1);
   flake.updateMatrix();
   paper.setMatrixAt(i,flake.matrix)
  }
  paper.instanceMatrix.needsUpdate=true
 }
 function gesture(s,clip,frame,weight=1){
  // ForestMinish uses the same LA Quadruplet skeleton and upper tracks.
  decodeMotion(clip);
  sampleJoints(s.upper,clip,frame,weight,2)
 }
 function mirror(b){
  // In bind space the hips' lateral axis is X, both spines' and the
  // head's is Z. The two arm chains have opposite offsets and matching axes.
  b[2].quaternion.premultiply(halfX).multiply(halfZ);
  b[3].quaternion.premultiply(halfZ).multiply(halfZ);
  b[26].quaternion.premultiply(halfZ).multiply(halfZ);
  for(let i=4;i<=14;i++){
   swap.copy(b[i].quaternion);
   b[i].quaternion.copy(b[i+11].quaternion);
   b[i+11].quaternion.copy(swap)
  }
  b[4].quaternion.premultiply(halfZ);
  b[15].quaternion.premultiply(halfZ)
 }
 function celebrate(s,t){
  const b=s.upper,{appeal,show}=storyGestureData.ForestMinish;
  if(t<136){
   const right=t>=66,k=right?t-63:t;
   const lean=smooth(k,7,30)-smooth(k,52,66);
   gesture(s,show,Math.min(56,k*1.86)*(1-smooth(k,52,66)),smooth(t,0,9));
   if(right)mirror(b);
   b[2].rotateY((right?1:-1)*.14*lean);
   b[right?5:16].rotateY(-.27*lean)
  }
  if(t>129&&t<249){
   const spin=smooth(t,157,181),jump=smooth(t,205,233);
   const bow=smooth(t,174,183)-smooth(t,197,209)+smooth(t,227,233)-smooth(t,233,245);
   const reach=smooth(t,197,213)-smooth(t,226,233);
   gesture(s,appeal,60+reach*10,smooth(t,129,136)-smooth(t,241,249));
   b[2].rotateZ(-.64*bow);
   b[26].rotateZ(.41*bow);
   b[5].rotateY(-.37*reach);
   b[16].rotateY(-.37*reach);
   // Rotate about the waist, leaving the actor, its facing and shadow fixed.
   b[1].rotateY(-2*pi*spin);
   b[1].rotateX(-2*pi*smooth(t,210,231));
   b[1].position.y+=.8*4*jump*(1-jump)
  }
  if(t>=157&&t<181){
   if(trail.parent!==s.pair)s.pair.add(trail);
   s.pair.worldToLocal(b[1].getWorldPosition(trail.position));
   trail.rotation.set(-pi/2,.12,-(t-157)*pi/12);
   trail.material.opacity=.86*(smooth(t,157,161)-smooth(t,177,181))
  }else if(trail.parent===s.pair)trail.removeFromParent();
  confetti(s,t)
 }
 function pose(o,a,dt){
  const s=dances.get(o);
  if(!s)return false;
  if(!s.pair.parent||s.owner!==sequence){
   s.pair.removeFromParent();
   dances.delete(o);
   sampleJoints(a.bones,a.clip,a.frame,1,0);
   return false
  }
  // Both boots are planted on this native wait frame. Start from it on
  // every tick so a crossfade cannot accumulate turns or lift the feet.
  sampleJoints(a.bones,a.clips.wait,104,1,0);
  if(o.userData.type===0)celebrate(s,s.age%313);
  else{
   // Animation 6 has eight seven-tick frames, rocking side to side.
   const b=s.upper,sway=cos(s.age*2*pi/56);
   gesture(s,storyGestureData.ForestMinish.appeal,60+2*sway);
   b[2].rotateZ(-.46);
   b[2].rotateY(.42*sway);
   b[5].rotateY(.25+.28*sway);
   b[16].rotateY(.25-.28*sway);
   b[26].rotateZ(.26)
  }
  s.age+=60*dt;
  return true
 }
 return {start,pose}
})();
