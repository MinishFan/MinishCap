'use strict';
// Support the harp by its curved frame with the left hand. The other
// hand follows a string, pulls it aside and lifts clear before moving on.
const oracleHarp=(()=>{
 const grip=new T.Quaternion(-.5,-.5,-.5,.5);
 const pick=new T.Quaternion(0,Math.SQRT1_2,-Math.SQRT1_2,0);
 const rotation=new T.Euler(),hand=new T.Quaternion(),offset=new V(),wrist=new V();
 const left=new V(1,-.8,-.4),right=new V(-1,-.8,-.3);
 const strings=[1,3,4,5,4,3,2,4,5,3,2,1];
 return (o,b,state,t)=>{
  const harp=state.prop,{x,pluck}=harp.userData,beat=t*2.7;
  const i=Math.floor(beat)%strings.length,phase=beat%1;
  const playing=strings[i],next=strings[(i+1)%strings.length];
  const sway=sin(beat*pi/3),lift=sin(beat*pi/2);
  b.head.rotateX(.13+.065*sway);
  b.head.rotateZ(-.064+.036*lift);
  b.head.rotateY(.055*sin(beat*pi/3-.5));
  if(i===7)for(const {eyes,skin,variants} of o.animation.faces)if(eyes)skin.material=variants[1];
  // Tip the top edge back to expose the strings from the 47° camera.
  harp.position.set(.095+.008*sway,.544+.009*lift,.247);
  harp.rotation.set(-.08,-.27+.035*sway,-.07+.025*lift);
  b.clavicle_L.rotateY(-.73);
  b.clavicle_R.rotateY(-.78);
  b.clavicle_R.position.y-=.056;
  hand.setFromEuler(rotation.set(0,.56,.12)).multiply(grip);
  wrist.set(.13,-.115,0).applyQuaternion(harp.quaternion).add(harp.position);
  wrist.sub(offset.set(.109,-.065,.017).applyQuaternion(hand));
  oracleArm(b,'L',wrist,left,hand);
  b.fingers_L_a.rotateZ(-.28);
  b.fingers_L_b.rotateZ(-.32);

  const move=Math.max(0,(phase-.25)/.75),u=move*move*(3-2*move);
  const up=sin(move*pi),pull=Math.min(1,phase/.25);
  const flex=phase<.25?.008*pull:.008*cos(move*31)*Math.exp(-5*move);
  for(let k=0;k<x.length;k++)pluck(k,k===playing?flex:0);
  hand.setFromEuler(rotation.set(.365,-.23-.19*up,.33-.13*up)).multiply(pick);
  wrist.set(x[playing]+(x[next]-x[playing])*u+flex,-.008+.027*up,.042*up)
   .applyQuaternion(harp.quaternion).add(harp.position);
  wrist.sub(offset.set(-.17,.063,0).applyQuaternion(hand));
  oracleArm(b,'R',wrist,right,hand);
  b.fingers_R_a.rotateZ(-.37*up);
  b.fingers_R_b.rotateZ(-.3*up);
  b.thumb_R_a.rotateY(.16*up)
 }
})();
