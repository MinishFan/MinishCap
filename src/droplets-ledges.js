'use strict';
// The USA tables pair type 431 with ACT_TILE_45 (west) and type 429
// with ACT_TILE_43 (north). The west ledge below the Veil Falls climb
// shares the Lake Hylia jump, but ends in the lower pool.
const dropletsLedges=(()=>{
 const sides=[{west:true,lip:8,start:25,end:30,type:431},{west:false,lip:25,start:8,end:11,type:429}];
 const falls=[{west:true,lip:12,start:33,end:37,type:431}];
 let pending,frames;
 function populate(){
  frames=0;pending=null;
  if(room==='h10_0'){
   // Just the northernmost tile has an unobstructed approach. The
   // second becomes usable if Link clears the loose rock beside it.
   marker(11.5,33.5,true,1.26);return
  }
  // This crest's mark is already on the USA ground. It has no statue
  // actor, and reaching it on foot must not grant an Ocarina destination.
  const e=fortROM.travel.find(e=>e.to==='lake');
  showWindCrest({x:e.tx,y:e.ty,addr:e.addr,type2:e.index});
  const {x,z}=hero.position,i=(z|0)*W+(x|0);
  // Cuttable grass grows back on load. Leave space under the saved
  // feet if Link was standing on the cut tile before his jump.
  if(x>=8&&x<11&&z>=25&&z<30&&landTypes[i]===63&&groundCodes[i]===29){
   groundCodes[i]=0;removeCuttable(i)
  }
  for(const {west,lip} of sides)marker(west?lip-.5:9.5,west?27.5:lip-.5,west,1.52)
 }
 function marker(x,z,west,height){
   for(const v of [-.185,.185])for(const s of [-1,1]){
    const u=x+(west?v:s*.17),w=z+(west?-s*.17:v),turn=s*pi/4-(west?0:pi/2);
    shrineModel('ShrineBoard',active,u,w,.54,.028,.14,height,turn,0x68401c);
    shrineModel('ShrineBoard',active,u,w,.48,.026,.083,height+.026,turn,0xffedb0,0xbe8747)
   }
 }
 function* drop(x,z,west){
  const p=hero.position,start=p.clone(),end=new V(x,groundHeight(x,z)+.04,z);
  hero.rotation.y=west?-pi/2:pi;
  wildRoute.speed(0,false);cue(hero,'h_jump','land',.45);sound(6);
  yield {duration:.45,step(t){
   p.lerpVectors(start,end,t);p.y+=(room==='h10_0'?6.4:3.96)*t*(1-t)
  }};
  p.copy(end);
  if(room==='h10_0')flippers.sync();else cue(hero,'land');
  roadStart=[x*16,z*16];journeyGoal()
 }
 function match(side,dt){
  const {west,lip,start,end,type}=side,p=hero.position;
  const along=west?p.z:p.x,across=west?p.x:p.z;
  // Taps sample the four-pixel route cell adjacent to the wall.
  const approach=dest?.25:wildRoute.dashing?.2:Math.max(.14,dt*5.2+.001);
  if(across<lip||across>=lip+approach||along<start+.25||along>end-.25)return;
  if(dest){
   const tapped=west?dest.x:dest.z,cross=west?dest.z:dest.x;
   if(tapped>lip+.1||abs(cross-along)>.72)return
  }else if(west?!(keys.a||keys.arrowleft):!(keys.w||keys.arrowup))return;
  // sub_08079550 probes both sides of the player's leading edge.
  for(const v of [along-.24,along+.24]){
   const i=west?(v|0)*W+lip-1:(lip-1)*W+(v|0);
   if(landTypes[i]!==type||groundCodes[i]!==15)return
  }
  const x=west?lip-1.5:along,z=west?along:lip-1.5;
  if(valid(p.x,p.z)&&valid(x,z)&&(room==='h10_0'?sky.depth(x,z)===2:groundHeight(x,z)<p.y))return {x,z,west}
 }
 function update(dt){
  const toPool=room==='h10_0'&&!tiny&&dungeon.town?.flippers;
  if((room==='lake'||toPool)&&!sequence&&!rolling&&!gust.active&&!heldStone&&!rockBusy()&&!slash&&!hurt&&
     !roadItems.spinning&&!roadItems.holding&&!flippers.swimming){
   for(const side of toPool?falls:sides){
    const landing=match(side,dt);
    if(!landing)continue;
    if(side!==pending){pending=side;frames=0}
    frames+=60*dt;
    // Holding against the wall requires six ticks. Dashes start on
    // contact. A direct tap on the drop carries the same intent.
    if(!dest&&!wildRoute.dashing&&frames<6)return false;
    frames=0;pending=null;begin(drop(landing.x,landing.z,landing.west));return true
   }
  }
  frames=0;pending=null;return false
 }
 return {populate,update,tryDrop:()=>update(0)}
})();
