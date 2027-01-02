'use strict';
// Farore's book and palms travel together with Marin's breathing motion.
// Her left hand carries the cover while her right fingers lift a leaf.
const oracleReader=(()=>{
 const grip=new T.Quaternion(),angles=new T.Euler(),wrist=new V(),pole=new V();
 function ease(t){
  t=Math.min(1,Math.max(0,t));
  return t*t*(3-2*t)
 }
 function hand(b,book,side,sign,slide,lift,reach){
  wrist.copy(book.position);
  // Ease the fingertips back as the sheet curls toward her hand.
  wrist.x+=sign*(.24+.059*slide-(.131-.023*reach)*reach);
  wrist.y+=-.078+.116*lift+.041*reach+.023*sin(pi*reach);
  wrist.z+=-.184-.049*slide+.038*lift+.046*reach;
  pole.set(sign,-.7,-.3);
  grip.setFromEuler(angles.set(-2.22,-2.085-.31*reach,0,'YXZ'));
  // Marin's right arm has its joints pointing along negative X.
  if(sign<0)grip.set(grip.w,-grip.z,grip.y,-grip.x);
  oracleArm(b,side,wrist,pole,grip);
  b['fingers_'+side+'_a'].rotation.set(0,0,-.11);
  b['fingers_'+side+'_b'].rotation.set(0,0,-.24-.15*lift);
  b['thumb_'+side+'_a'].rotation.y-=.2*(1-lift)
 }
 return (o,b,state,t)=>{
  const book=state.prop,phase=t%6;
  // Four lines, then a short pause and the sweep across the spine.
  const line=phase%1.12,read=1-ease((phase-4.1)/.32);
  const scan=(ease(line/.88)-ease((line-.89)/.23)-.5)*read-.5*ease((phase-5.62)/.38);
  const leaf=ease((phase-4.65)/.88);
  // Slide out from beneath the cover before curling over its corner.
  const slide=ease((phase-4.16)/.27)-ease((phase-5.71)/.29);
  const lift=ease((phase-4.4)/.3)-ease((phase-5.5)/.28);
  const reach=ease((phase-4.75)/.425)-ease((phase-5.19)/.4);
  const breath=.01*sin(pi*t);
  b.spine_a.rotation.set(-pi/2,0,pi/2,'ZYX');
  b.spine_b.rotation.set(0,0,-.13-breath);
  b.clavicle_L.rotation.set(-pi/2,.88,pi+.98,'ZYX');
  b.clavicle_R.rotation.set(-pi/2,.88,.98,'ZYX');
  b.head.rotation.set(.29*scan+.095*lift-.15*reach,.037*sin(t*2.7),-.06-.092*read*phase/4.2+.07*lift);
  book.position.copy(b.n_hara.position);
  book.position.y+=.078+breath*.4;
  book.position.z+=.356;
  book.rotation.set(-.16-breath,0,0);
  book.userData.turn(leaf);
  hand(b,book,'L',1,0,0,0);
  hand(b,book,'R',-1,slide,lift,reach)
 }
})();
