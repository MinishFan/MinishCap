'use strict';
// The Minish water passages in areas 17.1 and 17.4 have independent
// pairs of large pads and different docks. Deepwood has its own leaf.
const castorPads=(()=>{
 let pads=[],aboard,coast=0;
 const lake=()=>room==='h17_4';
 const voyage=()=>lake()?(dungeon.town.lakeRide??={}):dungeon.wind;
 const surface=()=>lake()?-.087:.018;
 const water=(x,z)=>{
  const t=landTypes[(z|0)*W+(x|0)];
  return t===57||t===58
 };
 function reset(){pads=[];aboard=null;coast=0}
 function populate(){
  if(room!=='castorPath'&&!lake())return;
  const state=voyage(),p=hero.position,source=lake()?townRoomsData:windROM;
  pads=source.entities[room].filter(a=>a.kind==='object'&&a.subtype===20).map(e=>{
   const x=e.x/16,z=e.y/16,actor=shrineModel('LotusLeaf',active,x,z,2.52,.23,2.26,surface(),z<H/2?pi:0);
   actor.userData.rom=e.addr;
   const pad={e,actor,x,z,vx:0,vz:0};
   pad.sign=roadPoint('Board lily pad',e.x,e.y+(z<H/2?-19:19),()=>board(pad));
   return pad
  });
  // An archive can be taken between gusts. A death or re-entry on
  // a shore always restores the two original moorings instead.
  // Early Castor saves recorded only the direction of travel. A shallow
  // shore save without a pad must keep Link on foot.
  const legacy=!lake()&&typeof state.fromNorth==='boolean'&&landTypes[(p.z|0)*W+(p.x|0)]===57;
  if(water(p.x,p.z)&&(state.pad||legacy)){
   aboard=pads.find(a=>a.e.addr===state.pad)||pads[0];
   aboard.x=p.x;aboard.z=p.z;aboard.actor.position.set(p.x,surface(),p.z);
   roadStart=[120,state.fromNorth?24:792];
   for(const a of pads)a.sign.visible=false
  }else delete state.pad
 }
 function* hop(q){
  const from=hero.position.clone();
  dest=null;stopRoll();cancelGust();cue(hero,'jump');sound(6);
  yield {duration:.39,step(t){
   hero.position.lerpVectors(from,q,t);hero.position.y+=sin(t*pi)*.93
  }};
  cue(hero,'land')
 }
 function* board(a){
  if(aboard||coast>0||!pads.includes(a))return;
  yield* hop(new V(a.x,surface()+.21,a.z));
  const state=voyage();
  aboard=a;state.pad=a.e.addr;state.fromNorth=a.z<H/2;
  roadStart=[120,state.fromNorth?24:792];
  for(const pad of pads)pad.sign.visible=false;
  hero.rotation.y=a.z>H/2?0:pi;
  journeyGoal()
 }
 function* disembark(north){
  const z=north?2.16:lake()?45.74:H-2.16;
  const x=lake()&&!north?Math.max(6.5,Math.min(8.5,aboard.x)):Math.max(2.6,Math.min(W-2.6,aboard.x));
  yield* hop(new V(x,.04,z));
  const pad=aboard,state=voyage();aboard=null;delete state.pad;delete state.fromNorth;
  coast=.55;pad.vx=pad.vz=0;
  roadStart=[x*16,z*16];
  // The receiving shore already has its original pad. Keep the
  // incoming leaf on the water and re-board it for the return trip.
  pad.sign.visible=true;pad.sign.position.set(x,0,z);
  hero.rotation.y=north?pi:0;journeyGoal()
 }
 function blow(power){
  if(!aboard)return;
  const a=hero.rotation.y;
  aboard.vx=-6*power*sin(a);aboard.vz=-6*power*cos(a)
 }
 function update(dt){
  const p=hero.position;
  coast=Math.max(0,coast-dt);
  for(const a of pads){
   a.actor.position.y=surface()+sin(time*2.7+a.e.addr)*.026;
   a.actor.rotation.z=.025*sin(time*2+a.z);
   if(a!==aboard&&aboard)a.actor.visible=hypot(a.x-aboard.x,a.z-aboard.z)>1.9
  }
  if(!aboard){
   if(!coast&&!gust.active&&!flippers.swimming)for(const a of pads){
    if(!a.sign.visible||abs(p.x-a.x)>1.28)continue;
    const south=lake()?45:H-3,north=lake()?4:3;
    if((p.z<north&&p.z>=north-.4&&(keys.s||keys.arrowdown||dest?.z>=north)||
       p.z>=south&&p.z<=south+.4&&(keys.w||keys.arrowup||dest?.z<=south))&&abs(p.z-a.z)<2.06){
     begin(board(a));return true
    }
   }
   return false
  }
  const a=aboard;
  const free=(x,z)=>(!lake()||z<=44.5)&&water(x,z)&&water(x-.47,z)&&water(x+.47,z)&&water(x,z-.47)&&water(x,z+.47);
  const x=a.x+a.vx*dt,z=a.z+a.vz*dt;
  if(free(x,a.z))a.x=x;else a.vx=0;
  if(free(a.x,z))a.z=z;else a.vz=0;
  a.vx*=Math.exp(-dt*.86);a.vz*=Math.exp(-dt*.86);
  a.actor.position.set(a.x,a.actor.position.y,a.z);
  p.set(a.x,a.actor.position.y+.21,a.z);
  const exitSouth=lake()?a.z>=43.65&&a.x>=6&&a.x<=9:a.z>=H-3.83;
  if(a.z<=3.83&&a.vz<0||exitSouth&&a.vz>0)begin(disembark(a.z<4));
  return true
 }
 function supports(x,z){
  return !!aboard&&hypot((x-aboard.x)/1.26,(z-aboard.z)/1.13)<=1
 }
 return {reset,populate,update,blow,supports,get aboard(){return !!aboard}}
})();
