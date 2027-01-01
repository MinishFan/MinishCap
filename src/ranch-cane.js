'use strict';
// The free type-113 pits below a double row of 428 cliff face tiles
// are launch sites. Leave stone sockets to the boulder puzzles.
const ranchCane=(()=>{
 const sites={ranch:[[264,168],[88,120]],field:[[952,392]],east:[[424,216]],castleNorth:[[88,536]]};
 const pits=new Map();
 const cell=(x,z)=>(z|0)*W+(x|0);
 const open=i=>!!sites[room]&&!tiny&&pits.has(i)&&landTypes[i]===113;
 function reset(){pits.clear()}
 // Early trips show the same uncharged hole in the static scenery.
 // The road visit adds the ledge markings and enables Pacci separately.
 function rim(x,z,y=0){
  asset('RanchFieldHole',active,x,z,-1.23,y+.016);
  for(let n=0;n<8;n++){
   const a=pi*n*.25;
   shrineModel('ObjCaveRock',active,x+.43*cos(a),z+.404*sin(a),.31,.10+.04*sin(n*4),.23,y-.018,a,0xba9363)
  }
 }
 function art({x,z,lip}){
  rim(x,z,groundHeight(x,z));
  // Match the twin cream chevrons used over one-way Cave of Flames drops.
  for(const u of [-.195,.195])for(const s of [-1,1]){
   const a=x-s*.17,b=lip-.47-.9*u,h=groundHeight(a,b);
   shrineModel('ShrineBoard',active,a,b,.55,.024,.145,h+.014,pi/2+s*pi/4,0x704128);
   shrineModel('ShrineBoard',active,a,b,.49,.025,.085,h+.039,pi/2+s*pi/4,0xffedb0,0xbe8747)
  }
 }
 function populate(){
  if(!sites[room])return;
  for(const [px,py] of sites[room]){
   const x=px/16,z=py/16,i=cell(x,z);
   if(landTypes[i]!==113||landTypes[i-W]!==428||landTypes[i-2*W]!==428||groundCodes[i-3*W])continue;
   const pit={x,z,lip:z-2.5,landing:z-3.5};
   pits.set(i,pit);art(pit)
  }
  flames.outdoorPacci.install({open,target})
 }
 function target(x,z,[dx,dz],high){
  const i=cell(x,z),site=pits.get(i);
  // playerUtils.c sub_0807A2F8 checks the outdoor bottom layer.
  if(high&&dz===-1&&site&&!groundCodes[i-3*W]&&valid(x,site.landing))return [x,site.landing];
  const dirs=high?[[dx,dz]]:[[dx,dz],[-dx,-dz],[-dz,dx],[dz,-dx]];
  for(const [u,v] of dirs){
   const a=x+u,b=z+v;
   if(!open(cell(a,b))&&valid(a,b)&&abs(groundHeight(x,z)-groundHeight(a,b))<.55)return [a,b]
  }
  return [x,z]
 }
 function tryDrop(){
  if(!sites[room]||sequence||tiny||windCap.active||rolling||heldStone||rockBusy()||roadItems.spinning||roadItems.holding||gust.active)return false;
  const p=hero.position;
  for(const {x,z,lip} of pits.values()){
   if(abs(p.x-x)>.5||p.z>lip||lip-p.z>.65)continue;
   if(dest){
    if(abs(dest.x-x)>.6||dest.z<lip-.66)continue
   }else if(!(keys.s||keys.arrowdown)||cos(hero.rotation.y)<.45)continue;
   // Land on the first dry tile beyond the pit, never back in its trigger.
   if(!valid(x,z+1))continue;
   begin(flames.outdoorPacci.drop(x,z+1));return true
  }
  return false
 }
 function update(dt){
  if(!sites[room])return false;
  return flames.outdoorPacci.update(dt)||tryDrop()
 }
 return {populate,reset,update,tryDrop,open,rim}
})();
