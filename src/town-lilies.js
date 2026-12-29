'use strict';
// gLilypadRails at USA 080FED98. The three properties 80..82 select
// direction, duration and 8.8 speed triples. FE loops back by the given
// number of triples. The two large Gust Jar pads are separate objects.
const townLilies=(()=>{
 const rails=[
  [75,[[255,90,0],[0,80,256],[255,30,0],[8,80,256],[255,90,0],[24,80,256],[255,30,0],[16,80,256]],[[88,168],[184,72]]],
  [87,[[255,90,0],[16,64,256],[255,90,0],[0,64,256]],[[40,216],[40,312]]],
  [62,[[255,90,0],[8,144,256],[255,90,0],[24,144,256]],[[184,776],[360,776]]]
 ];
 const directions={255:[0,0],0:[0,-1],8:[1,0],16:[0,1],24:[-1,0]};
 let leaves=[],clock=0,aboard;
 function populate(){
  leaves=[];clock=0;aboard=null;
  if(room!=='wilds')return;
  const ride=dungeon.wind.lilyRide;
  if(tiny&&Number.isFinite(ride?.clock))clock=ride.clock;
  for(const [id,rail,banks] of rails){
   if(!townFusion.done(id))continue;
   const e=townFusionData.events[id].actor;
   const steps=rail.map(([dir,frames,speed])=>{
    const [u,v]=directions[dir];
    return {dx:u*speed/256,dy:v*speed/256,frames}
   });
   const cycle=steps.reduce((n,s)=>n+s.frames,0);
   const model=shrineModel('LotusLeaf',active,e.x/16,e.y/16,1.1,.10,1.1,.024,0,0xffffff,0x354c0b);
   model.userData.rom=e.addr;
   const leaf={record:{...e,steps},model,cycle,banks};
   leaves.push(leaf);
   for(const [side,[x,y]] of banks.entries()){
    const post=roadPoint('Ride lily pad',x,y,()=>rideToBank(leaf,side));
    post.userData.ride=true;post.userData.reach=.94
   }
  }
  position(clock);
  aboard=support();
  if(aboard)hero.position.y=.13
 }
 function position(frame){
  for(const {record,model,cycle} of leaves){
   const {x,z}=lilyPoint(record,Math.floor(frame)%cycle);
   model.position.set(x,.024+.012*sin(frame/18),z)
  }
 }
 function support(){
  if(!tiny||rolling||room!=='wilds')return;
  const p=hero.position;
  if(landTypes[Math.floor(p.z)*W+Math.floor(p.x)]!==62)return;
  return leaves.find(({model:{position:q}})=>abs(p.x-q.x)<=.5&&abs(p.z-q.z)<=.5)
 }
 function tick(dt){
  if(room!=='wilds'||!leaves.length)return;
  if(leaves[0].model.parent!==active){leaves=[];aboard=null;return}
  // SyncPlayerToPlatform carries the player by the whole-pixel delta.
  aboard=support();
  const p=hero.position,q=aboard?.model.position,x=q?.x,z=q?.z;
  clock+=dt*60;position(clock);
  if(aboard){
   p.x+=q.x-x;p.z+=q.z-z;p.y=q.y+.11;
   if(dest)delete dest.path;
   const ride=dungeon.wind.lilyRide??={};
   ride.clock=clock
  }else delete dungeon.wind.lilyRide
 }
 // Like the Minish Woods prompts, wait for the real leaf to dock, then
 // follow it around every corner. Walking on and off also works directly.
 function* rideToBank(leaf,side){
  if(!tiny||!leaves.includes(leaf)||aboard)return;
  const {banks,cycle,model}=leaf;
  const half=cycle/2;
  yield motion(hero,banks[side],.75);
  const phase=(clock+side*half)%cycle;
  const waitFrames=phase>68?cycle-phase:0;
  if(waitFrames){
   note('Wait for a lily pad to reach the bank');
   const start=clock;
   yield {duration:waitFrames/60,step(t){clock=start+waitFrames*t;position(clock)}}
  }
  const stand=model.position.clone();stand.y=.13;
  const from=hero.position.clone(),start=clock;
  yield {duration:22/60,step(t){
   clock=start+22*t;position(clock);
   hero.position.lerpVectors(from,stand,t)
  }};
  const end=start+half-(waitFrames?0:phase);
  yield {duration:(end-clock)/60,step(t){
   clock=start+22+(end-start-22)*t;position(clock);
   hero.position.copy(model.position);hero.position.y+=.11
  }};
  yield motion(hero,banks[1-side],.75);
  delete dungeon.wind.lilyRide;journeyGoal()
 }
 return {populate,tick,get riding(){return !!aboard}}
})();
