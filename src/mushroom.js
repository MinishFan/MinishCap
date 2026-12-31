'use strict';
// A pull is driven by held suction, independent of the interaction button.
// The room's object never moves. The cap, flexible stalk and jar share the
// same world-space contact point, even when the banks have different heights.
const mushroomJar=(()=>{
 const pullSpeed=60*.25/16,returnSpeed=60*4/16;
 let recoil=null,bracing=false;
 function clear(){
  if(recoil)recoil.o.stretch(0,0);
  recoil=null
 }
 function pose(p,k){
  p.o.stretch(p.dx*k,p.dz*k,p.dy*k)
 }
 function detach(){
  bracing=false;
  const p=gust.pull;if(!p)return;
  clear();recoil=p;gust.pull=null
 }
 function tick(dt){
  if(!recoil)return;
  const p=recoil;
  p.progress=Math.max(0,p.progress-dt*returnSpeed/p.length);
  pose(p,p.progress);
  if(!p.progress)clear()
 }
 function destination(o,ux,uz){
  const q=o.position,p=hero.position;
  if(isShrineRoom()){
   if(inLily()||room==='d17'&&q.x>17&&p.z>=5||room==='d23'&&p.z<7)return;
   const to=springRoute(o,room==='d5'&&(keys.shift||distance(q)>2.6));
   if(to&&(to[0]-p.x)*ux+(to[1]-p.z)*uz>0)return to;
   return
  }
  // Keep the landing lane alongside the opposite launcher's base.
  switch(room){
   case 'cc11':
    if(uz===-1&&p.z>=14)return [4.5,9.5];
    if(uz===1&&p.z<11)return [5.5,15.5];
    break;
   case 'cc0':
    // The rock and pot lanes in this cave have separate launchers.
    if(uz===(q.z===23.5?-1:1))return [q.x,uz<0?17.5:23.5];
    break;
   case 'h104_7':return skyCrypt.destination(o,ux,uz);
   case 'h96_13':if(ux===1&&p.x<=6)return [11.5,q.z];break;
   case 'h98_20':if(ux===-1&&p.x>=9)return [4.5,q.z];break;
   case 'summit':if(ux===(q.x<30?1:-1))return [ux>0?36.5:25.5,q.z];break;
   case 'ridge':if(ux===-1)return [49.5,q.z];break;
   case 'south':
    // Both launchers serve the same crossing. Land alongside the far
    // mushroom in the outbound lane, whichever cap reached the jar.
    if(ux===1&&p.x<13)return [19.5,10.5];
    if(ux===-1&&p.x>=18)return [11.5,9.5];
    break
  }
 }
 function acquire(){
  if(tiny&&room!=='h98_20'||inLily())return;
  const a=hero.rotation.y,p=hero.position;
  const ux=Math.round(sin(a)),uz=Math.round(cos(a));
  if(abs(ux)+abs(uz)!==1)return;
  let best;
  for(const o of fixtures){
   if(o.kind!=='mushroom'||!o.visible)continue;
   const q=o.position,dx=q.x-p.x,dz=q.z-p.z,front=dx*ux+dz*uz,side=abs(dx*uz-dz*ux);
   if(front<-.085||front>gust.range||abs(q.y-p.y)>1.05)continue;
   const target=destination(o,ux,uz);
   if(!target)continue;
   // The Southern Path and ladder cave each have a two-tile opening
   // with staggered caps. At the lip, reach across from either lane.
   const across=room==='south'&&q.x===target[0]&&p.z>=9&&p.z<11||
    room==='cc11'&&q.z===target[1]&&p.x>=4&&p.x<6&&p.z>=9&&p.z<16;
   if(!across&&(side>.53||best&&front>=best.front))continue;
   if(room!=='h96_13'&&!clearGustLine(q))continue;
   best={o,ux,uz,front,target};
   if(across)return best
  }
  return best
 }
 function pull(dt){
  if(gust.captive)return false;
  bracing=false;
  const hit=acquire();
  let s=gust.pull;
  if(s&&(!hit||hit.o!==s.o||hit.ux!==s.ux||hit.uz!==s.uz)){detach();return false}
  if(!hit)return false;
  const {o,ux,uz,front}=hit;
  const p=hero.position,q=o.position;
  // At point-blank range Link braces on the same bank before pulling.
  // Never step into the pit or across a blocked cell to make space.
  if(!s&&front<2.22-1e-5){
   const step=Math.min(2.22-front,dt*5.7),x=p.x-step*ux,z=p.z-step*uz;
   if(valid(x,z)&&abs(groundHeight(x,z)-q.y)<.6){
    bracing=true;p.set(x,groundHeight(x,z)+.04,z);return true
   }
   if(front<1.88)return false
  }
  hero.rotation.y=Math.atan2(ux,uz);
  if(!s){
   // The LA jar is rotated onto the forward axis, with its lip at local +Y.
   const lip=gust.tool.localToWorld(new V(0,cache.GustJar.size.y,0));
   const dx=lip.x+.4*ux-q.x,dz=lip.z+.4*uz-q.z,dy=lip.y-.81-q.y;
   const length=hypot(dx,dz);
   if(length<.02)return false;
   const progress=recoil?.o===o?recoil.progress:0;
   clear();
   s=gust.pull={...hit,dx,dy,dz,length,progress,contact:0};
   sound('lift')
  }
  if(s.progress<1){
   // Longer reaches take at most as long as a full 64-pixel pull.
   s.progress=Math.min(1,s.progress+dt*pullSpeed/Math.min(s.length,4));
   pose(s,s.progress)
  }else if((s.contact+=dt)>=4/60-1e-6)launch();
  return true
 }
 function launch(){
  const p=gust.pull;
  gust.pull=null;cancelGust();begin(catapult(p))
 }
 function* catapult(s){
  // Damage flicker normally updates during input. A flight temporarily
  // takes control, so never freeze on an invisible flicker frame.
  hero.visible=true;
  const [x,z]=s.target,start=hero.position.clone(),q=s.o.position;
  const end=new V(x,groundHeight(x,z)+.04,z);
  const reach=hypot(q.x-start.x,q.z-start.z),span=hypot(x-start.x,z-start.z);
  const tow=Math.min(reach,span*.7),draw=tow/returnSpeed,flight=(span-tow)/7.5;
  sound(6);cue(hero,'jump',null,draw+flight);
  // Snap back to the fixed base first, then arc across the gap. Ground
  // under the pit cannot affect the airborne part of the trajectory.
  yield {duration:draw,step(t){
   pose(s,Math.max(0,1-t*tow/s.length));
   hero.position.lerpVectors(start,end,t*tow/span);
   hero.position.y+=.46*t*t
  }};
  s.o.stretch(0,0);
  const from=hero.position.clone();
  yield {duration:flight,step(t){
   hero.position.lerpVectors(from,end,t);
   hero.position.y+=4*t*(1-t)*Math.min(2.28,.73+.14*(span-tow))
  }};
  cue(hero,'land');
  if(isShrineRoom())dungeonGoal();else journeyGoal()
 }
 return {pull,detach,tick,clear,launch,get braced(){return bracing||!!gust.pull}}
})();
