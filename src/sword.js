'use strict';
// Item 53 belongs to the assembly. The transient flag covers the handoff
// itself, before the next chapter checkpoint is written.
function hasPicoriHilt(){
 return stage>=18&&!dungeon.road.melari||!!active?.userData.picoriHilt
}

function picoriSeal(chest){
 // Keep the existing chest mesh and place its lid on the native FSKL hinge.
 const lid=chest.children.find(p=>p.name.startsWith('huta__'));
 const hinge=group(chest,...sealData.pivot);hinge.name='Picori hinge';
 hinge.add(lid);lid.position.copy(hinge.position).negate();
 const seal=group(active,...chest.position.toArray());
 seal.name='Picori seal';seal.userData.broken=false;
 // The escorts carry the chest one metatile above its resting position.
 seal.position.y=chest.position.y=groundHeight(chest.position.x,chest.position.z)+1;
 const scale=2.4;
 const hilt=asset('PicoriHilt',seal,0,-.32,sealData.hiltHeight*scale,2.46);
 const tip=asset('PicoriTip',seal,0,0,sealData.tipHeight*scale);
 // Tilt the pommel slightly north so the guard reads from the high camera.
 hilt.rotation.set(-.23,0,pi);
 tip.quaternion.copy(hilt.quaternion);
 tip.position.fromArray(sealData.tipOffset).multiplyScalar(scale).applyQuaternion(hilt.quaternion).add(hilt.position);
 return seal
}

function* lowerSeal(chest,seal){
 const top=chest.position.y,floor=groundHeight(chest.position.x,chest.position.z);
 yield {duration:.32,step(t){
  chest.position.y=seal.position.y=top+(floor-top)*t*t
 }}
}

function* breakPicoriSeal(chest,seal){
 const hilt=seal.getObjectByName('PicoriHilt'),tip=seal.getObjectByName('PicoriTip');
 const hinge=chest.getObjectByName('Picori hinge');
 const half=sealData.hiltHeight*hilt.scale.y/2;
 const center=new V(0,half,0).applyQuaternion(hilt.quaternion).add(hilt.position);
 const floor=groundHeight(seal.position.x+1.84,seal.position.z-.53)-seal.position.y+
  sealData.hiltDepth*hilt.scale.y/2;
 const rays=group(seal,0,1.34,-.06);
 const models=impactModels??=buildImpactModels();
 for(let i=0;i<8;i++){
  const ray=models.flashes[i%2].clone(),a=i*pi/4;
  const direction=new V(sin(a),.25*cos(3*a),cos(a)).normalize();
  ray.quaternion.setFromUnitVectors(new V(0,1,0),direction);
  ray.position.copy(direction).multiplyScalar(.52);
  rays.add(ray)
 }
 seal.userData.broken=true;
 effects.picoriBreak='SE_MAPOBJ/008_0003_SE_MAP_CRYSTAL_BREAK';sound('picoriBreak');
 flash=.32;
 // The GBA child object flies east, spins and bounces for the 60-frame
 // break cue. Rotate about the centre of the broken piece, not the pommel.
 yield {duration:1,step(t){
  const u=Math.min(1,t/.72),bounce=Math.max(0,(t-.72)/.28);
  const y=center.y*(1-u)+floor*u+5.25*u*(1-u)+.98*bounce*(1-bounce);
  hilt.rotation.set(-.23-(pi/2-.23)*u,0,pi+4.4*pi*u+.24*bounce);
  hilt.position.set(0,-half,0).applyQuaternion(hilt.quaternion);
  hilt.position.x+=1.84*t;
  hilt.position.y+=y;
  hilt.position.z+=center.z-.36*t;
  rays.visible=t<.3;
  if(rays.visible){
   const s=sin(pi*t/.3);
   rays.children.forEach((r,i)=>r.scale.set(.1*s,(i%2?.54:.9)*s,.1*s))
  }
 }};
 rays.removeFromParent();

 // Play the original LA chest recoil and lid opening. The lower piece
 // settles inside the box while the severed hilt stays on the platform.
 const start=tip.position.clone(),base=chest.position.y,frames=sealData.frames;
 yield {duration:(frames.length-1)/60,step(t){
  const frame=(frames.length-1)*t,i=Math.min(Math.floor(frame),frames.length-2);
  const value=k=>T.MathUtils.lerp(frames[i][k],frames[i+1][k],frame-i);
  chest.rotation.set(value(0),0,value(1),'ZYX');
  chest.position.y=base+value(2)*chest.scale.y;
  hinge.rotation.x=value(3);
  const f=T.MathUtils.smoothstep(t,.12,.87);
  tip.rotation.set(-.23-.13*f,0,pi+.80*f);
  tip.position.set(0,-sealData.tipHeight*tip.scale.y/2,0).applyQuaternion(tip.quaternion);
  tip.position.y+=.57;
  tip.position.lerp(start,1-f)
 }}
}
