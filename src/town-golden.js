'use strict';
const townGolden=(()=>{
 // All nine rewards use the DEF 144 enemy family. Their
 // permanent death flags belong to the fusion, independent of Link's life.
 function populate(){
  const rows=[];
  for(const fusion of [13,59,60,61,73,74,84,85,86]){
   const event=townFusionData.events[fusion];
   if(event.to!==room||!townFusion.done(fusion)||townFusion.claimed(fusion))continue;
   if(!roadEnemies.enemies.some(e=>e.record.fusion===fusion))
    rows.push({...event.actor,kind:'enemy',type2:event.flag,fusion})
  }
  if(rows.length)roadEnemies.spawn(rows,true)
 }
 function gold(shader){
  // Keep the supplied eyes, highlights, shadows and scale textures. Apply
  // a gold palette to the coloured regions only, on this actor's clone.
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float highChannel=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
   float lowChannel=min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
   float mask=smoothstep(.02,.16,highChannel-lowChannel);
   vec3 golden=vec3(1.7,.93,.055)*sqrt(highChannel);
   diffuseColor.rgb=mix(diffuseColor.rgb,golden,mask);
  `)
 }
 function attach(e){
  const a=e.actor;
  e.goldSurfaces=[];
  a.traverse(m=>{
   if(!m.isMesh)return;
   m.material=m.material.clone();m.material.onBeforeCompile=gold;
   m.material.roughness=.38;m.material.metalness=.19;
   if(m.material.emissive&&!/eye/i.test(m.name))e.goldSurfaces.push(m.material)
  });
  e.shots=e.id===60?Array.from({length:3},()=>({id:0,position:e.position,shot:makeRock()})):[];
  e.cooldown=0;e.timer=e.id===61?(32+Math.floor(gameRandom()*32))/60:0;e.state='seek'
 }
 function dispose(e){
  e.actor.traverse(m=>{if(m.isMesh)m.material.dispose()});
  for(const {shot} of e.shots)shot.removeFromParent()
 }
 function defeat(e){
  for(const {shot} of e.shots)breakShot(shot);
  townFusion.claim(e.record.fusion);
  // TektiteGolden_OnDeath uses the original subtype and variant. The
  // live id has already changed to 38 to use the Tektite movement.
  const gold=e.record.subtype===61&&e.record.type!==0;
  itemDrops.spawn(gold?89:88,e.position.x,e.position.z,1);
  saveGame()
 }
 const axes=[[0,-1],[1,0],[0,1],[-1,0]];
 function turn(e,dir){
  e.dir=dir;
  [e.dx,e.dz]=axes[dir];
  e.actor.rotation.y=Math.atan2(e.dx,e.dz)
 }
 function facePlayer(e){
  const dx=hero.position.x-e.position.x,dz=hero.position.z-e.position.z;
  turn(e,abs(dx)>abs(dz)?dx>0?1:3:dz>0?2:0)
 }
 function seek(e,delay=0){
  e.state='seek';e.timer=0;e.cooldown=delay;
  if(e.id===62)cue(e.actor,'walk');else release(e.actor)
 }
 function fire(e){
  facePlayer(e);cue(e.actor,'attack_st');e.state='fire';
  e.timer=e.actor.animation.clip.frames/60
 }
 function volley(e){
  const o=e.shots[e.remaining-1];
  o.flight=spit(e.actor,o.shot);
  // gUnk_080CF490 offsets in north, east, south, west order.
  const [dx,dz]=[[0,-3],[4,0],[0,2],[-4,0]][e.dir];
  o.shot.position.copy(e.position);o.shot.position.x+=dx/16;
  o.shot.position.y+=3/16;o.shot.position.z+=dz/16;
  e.remaining--;e.state='recoil';e.timer=e.actor.animation.clip.frames/60
 }
 function rush(e,dt,stepToward,damage){
  // USA RopeGolden: ten frames forward alternate with ten frames at
  // right angles. A wall in the initial heading ends the rush for 90f.
  if(!stepToward(e,e.dx*dt*60*2.5/16,e.dz*dt*60*2.5/16)){
   if(e.dir===e.heading)return seek(e,90/60);
   turn(e,e.heading)
  }
  const p=e.position;
  if(distance(p)<.77&&onHeroLevel(groundHeight(p.x,p.z,1))){
   if(guardIncoming(-e.dx,-e.dz))return seek(e,90/60);
   if(!roadItems.spinning)damage(p)
  }
  if(e.timer>0)return;
  e.timer+=10/60;
  if(e.dir===e.heading){
   let side=gameRandom()<.5?1:-1;
   if(e.last===side&&e.before===side)side=-side;
   e.before=e.last;e.last=side;turn(e,(e.heading+side+4)%4)
  }else turn(e,e.heading)
 }
 // Golden Tektites use a much faster jump than their red and blue
 // cousins. Keep the shadow on the floor when the body passes over Link.
 function tektite(e,dt,stepToward,damage){
  const p=e.position,a=e.actor,floor=groundHeight(p.x,p.z,1);
  if(e.state==='hurt'){
   e.air=Math.max(0,e.air-dt*7);
   if(e.timer<=0){e.state='idle';e.timer=20/60;release(a)}
  }else if(e.state==='leap'){
   const ticks=dt*60;
   e.age+=dt;
   // tektiteGolden.c, launch velocity 3.5, gravity 48/256. First
   // correction after 6 ticks, then after 8 on repeat jumps.
   const f=e.age*60;
   e.air=Math.max(0,f*(3.5-(f-1)*24/256)/16);
   if(e.timer<=1e-8){
    face(a,hero);e.timer=(16+Math.floor(gameRandom()*16))/60
   }
   const d=ticks*576/4096;
   if(!stepToward(e,d*sin(a.rotation.y),d*cos(a.rotation.y)))a.rotation.y+=pi;
   if(!e.contact&&e.air<.84&&distance(p)<.77&&onHeroLevel(floor)){
    e.contact=true;
    if(!guardIncoming(-sin(a.rotation.y),-cos(a.rotation.y))&&!roadItems.spinning)damage(p)
   }
   if(f>=38-1e-8){
    e.air=0;e.state='land';e.timer=20/60;
    cue(a,'jump_ed',null,e.timer);sound('roadLand')
   }
  }else if(e.timer<=1e-8){
   if(e.state==='idle'){
    e.state='brace';e.timer=12/60;cue(a,'jump_st',null,e.timer)
   }else{
    e.timer=(e.state==='land'?8:6)/60;
    face(a,hero);e.state='leap';e.age=0;e.contact=false;
    cue(a,'jump',null,38/60);sound('roadHop')
   }
  }
 }
 function update(e,dt,quiet,stepToward,clearLine,projectile,damage){
  for(const o of e.shots)if(o.shot.visible)projectile(o,dt);
  if(sequence||quiet||!e.actor.visible)return;
  const p=e.position,d=distance(p),a=e.actor,floor=groundHeight(p.x,p.z,1);
  // A Tektite can land lower down the Crenel slope. Let the landing
  // finish and the next hop take it back up. Damage still checks height.
  if((d>12||e.state!=='land'&&!onHeroLevel(floor))&&e.state!=='leap'&&e.state!=='hurt')return;
  e.timer-=dt;e.cooldown-=dt;
  if(e.id===38)tektite(e,dt,stepToward,damage);
  else if(e.state==='seek'){
   const x=hero.position.x-p.x,z=hero.position.z-p.z;
   if(e.cooldown<=0&&(Math.min(abs(x),abs(z))<=4/16||e.id===62&&d<=36/16)){
    facePlayer(e);
    if(clearLine(p,e.dx,e.dz,d)){
     if(e.id===60){e.remaining=3;fire(e)}
     else{
      e.heading=e.dir;e.before=e.last=null;e.state='coil';
      e.timer=8/60;cue(a,'attack_st',null,e.timer)
     }
     return
    }
   }
   if(e.timer<=0){
    facePlayer(e);e.timer=8/60;
    if(e.id===60&&!clearLine(p,e.dx,e.dz,12/16))turn(e,Math.floor(gameRandom()*4))
   }
   const step=dt*60/16*(e.id===60?96/256:1);
   if(!stepToward(e,e.dx*step,e.dz*step))e.timer=0
  }else if(e.state==='rush')rush(e,dt,stepToward,damage);
  else if(e.timer<=0){
   if(e.state==='fire')volley(e);
   else if(e.state==='recoil'&&e.remaining>0)fire(e);
   else if(e.state==='coil'){e.state='rush';e.timer=10/60;cue(a,'attack','walk')}
   else seek(e,1)
  }
  const light=e.state==='hurt'?0xd84412:e.state==='fire'||e.state==='coil'||e.state==='brace'?0x995200:
   e.state==='rush'||e.state==='leap'?0x572a02:0;
  if(light!==e.goldLight){
   e.goldLight=light;
   for(const mat of e.goldSurfaces)mat.emissive.setHex(light)
  }
  const y=groundHeight(p.x,p.z,1);
  p.y=y+.04+(e.air||0);rockShadow(e.shade,p,y)
 }
 return {populate,attach,dispose,defeat,update}
})();
