'use strict';
const townButterfly=(()=>{
 const bowRate=()=>townFusion.claimed(32)?5:1,digRate=()=>townFusion.claimed(16)?2:1;
 let current;
 const present=()=>!!current&&current.actor.parent===active;
 function populate(){
  current=null;
  for(const id of [16,25,32]){
   const event=townFusionData.events[id];
   if(room!==event.to||!townFusion.done(id)||townFusion.claimed(id))continue;
   const r=event.actor,x=r.x/16,z=r.y/16,y=groundHeight(x,z,1);
   const actor=asset('ObjButterfly',active,x,z,-.75,y+.68);
   actor.userData.rom=r.addr;actor.userData.name='Joy Butterfly';
   const shade=shadow(active,x,z,.27);shade.position.y=y+.026;
   current={id,r,actor,shade,x,z,turn:0,age:0};
   return
  }
 }
 function* collect(b){
  cancelGust();townFusion.claim(b.id);
  b.shade.removeFromParent();b.actor.removeFromParent();
  hero.add(b.actor);b.actor.position.set(0,1.8,.24);b.actor.rotation.y=0;
  try{
   for(const page of item(b.r.type,'ObjButterfly',undefined,b.actor)){
    const step=page.step;
    if(step)page.step=(t,dt)=>{step(t,dt);advanceActor(b.actor,dt||1/60,null)};
    yield page
   }
  }finally{b.actor.removeFromParent();b.actor.animation.skeleton.dispose()}
  journeyGoal()
 }
 function tick(dt){
  const b=current;
  if(!present()||sequence)return;
  const p=b.actor.position,h=hero.position,dx=p.x-h.x,dz=p.z-h.z,d=hypot(dx,dz);
  const [,,,,,,w,height]=butterflyData.hitbox;
  // Both hitboxes have a -3 pixel Y offset. Link extends 6px either way.
  const contact=abs(dx*16)<=w+6&&abs(dz*16)<=height+6;
  const reach=slash>0&&inSwordReach(p.x,p.z,2.06)||roadItems.spinning&&d<=2.06;
  if(!tiny&&(contact||reach)){
   current=null;begin(collect(b));return
  }
  if(!tiny&&gust.active&&d<4.5&&dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)>.83*d){
   p.x-=dx*Math.min(1,dt*7);p.z-=dz*Math.min(1,dt*7)
  }else{
   // ObjectA8_Action3 samples one direction and speed every 32 frames.
   // Outside the 144x96 pixel box it directs the next flight back home.
   if((b.turn-=dt)<=0){
    const r=Math.floor(Math.random()*512);
    b.turn+=32/60;b.speed=butterflyData.speeds[r>>8]/256*60/16;
    b.angle=abs(p.x-b.x)<=72/16&&abs(p.z-b.z)<=48/16?
     (r&31)*pi/16:Math.atan2(b.x-p.x,b.z-p.z);
    b.actor.rotation.y=sin(b.angle)>0?.55:-.55
   }
   const x=p.x+dt*b.speed*sin(b.angle),z=p.z+dt*b.speed*cos(b.angle);
   if(x<.3||z<.3||x>W-.3||z>H-.3)b.angle=Math.atan2(b.x-p.x,b.z-p.z);
   else{p.x=x;p.z=z}
  }
  const floor=groundHeight(p.x,p.z,1);
  b.age+=dt;p.y=floor+.66+.08*sin(b.age*6);
  rockShadow(b.shade,p,floor)
 }
 return {populate,tick,bowRate,digRate,present}
})();
