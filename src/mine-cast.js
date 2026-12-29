'use strict';
// The USA sprite uses the same long-handled mallet (sprite 0x1c) for both
// smiths. Reuse LA's turned timber for the haft and its iron link for the
// binding. Both striking faces use the capped end of the LA profile.
function mineMallet(parent,reach){
 const tool=group(parent);
 for(const side of [-1,1]){
  const haft=shrineModel('WoodFenceSingle',tool,0,0,.066,side===1?reach+.076:.134,.066,0,0,0xffdb94,0x492804);
  if(side<0)haft.rotation.x=Math.PI;
  const steel=shrineModel('WoodFenceSingle',tool,0,0,.289,.244,.289,reach,0,0xa9bbc9,0x6a6775);
  steel.rotation.x=side*Math.PI/2
 }
 const collar=shrineModel('ObjChainIronBall',tool,0,-.042,.317,.085,.317,reach);
 collar.rotation.x=Math.PI/2;
 return tool
}
function mineActor(key,e,talk){
 const master=key==='Melari';
 const p=roadActor(master?'Melari':'Mountain Minish',key,e,master?1.86:1.28,talk);
 const grip=group(townSocket(p,'hand_R'),-.366,.466,0);
 grip.rotation.set(0,-Math.PI/2,Math.PI/2,'ZYX');
 const mallet=mineMallet(grip,master?.7159:.8367);
 p.userData.smith={master,mallet};
 mineForge(p,false);
 return p
}
function mineForge(p,activeHammering){
 const smith=p.userData.smith,{master,mallet}=smith;
 mallet.visible=activeHammering||master;
 if(activeHammering){
  if(p.animation.cue&&p.animation.name==='forge')return;
  cue(p,'forge');
  // Melari's first five cells replay the last 19 frames of his 52-frame
  // loop. The initial downward stroke has no sound or star flag.
  smith.intro=master;
  smith.previous=p.animation.frame=master?33:0
 }else if(p.animation.name==='forge')release(p)
}
function mineSparks(x,y,z){
 const flashes=(impactModels??=buildImpactModels()).flashes;
 const root=group(active,x,y,z),parts=[],duration=.235;
 root.name='Forge sparks';
 for(let i=0;i<7;i++){
  // Spread the hot flecks in an uneven fan from the hammer contact.
  // The assistants strike side by side, so keep both fans low.
  const a=i*2*pi/7+x+z,dir=new V(sin(a),.9+.45*cos(3*a),cos(a)).normalize();
  const speed=3.1+.61*cos(2*a);
  const obj=flashes[i%2].clone();
  obj.quaternion.setFromUnitVectors(new V(0,1,0),dir);
  root.add(obj);
  const step=t=>{
   const u=t/duration,s=Math.sqrt(1-u);
   obj.position.copy(dir).multiplyScalar(.08+speed*t);
   obj.position.y-=6.4*t*t;
   obj.scale.set(.086*s,(i%2?.38:.62)*s,.086*s)
  };
  step(0);parts.push({obj,step})
 }
 effectBursts.push({kind:'forge',root,parts,age:0,duration})
}
function updateMineForge(crew){
 let sounded=false;
 for(const p of crew){
  const a=p.animation;
  if(!a.cue||a.name!=='forge'||!p.visible)continue;
  const smith=p.userData.smith,{master,previous}=smith,hit=master?42:35;
  smith.previous=a.frame;
  if(a.frame<previous)smith.intro=false;
  if(smith.intro||previous>=hit||a.frame<hit)continue;
  const x=p.position.x+(master?1.5:-1.25),y=p.position.y+.53,z=p.position.z;
  mineSparks(x,y,z);
  // The assistants strike in unison. Play one metallic impact to avoid
  // doubling the volume, with a quieter ring away from the workbench.
  if(muted||sounded)continue;
  sounded=true;
  const sample=master?'SE_PLAYER/005_0008_SE_PL_SHIELD_METAL':'SE_ENE_SOLDIER/107_0000_SE_ENE_SOLDIER_SW_GUARD';
  const ring=new Audio('audio/effects/'+sample+'.wav');
  const d=hypot(focus.x-x,focus.z-z);
  ring.volume=.28*effectsVolume*Math.min(1,6/Math.max(1,d));
  ring.play().catch(()=>{})
 }
}
