'use strict';
// Librari's Passage uses the ordinary one-way block tiles. In the USA
// game ACT_TILE_112 checks the player's direction (beanstalkSubtask.c,
// sub_0801A9F0), then BlockPushed moves 16 pixels in 32 frames. The
// destination becomes the fixed block type 0x365 (blockPushed.c).
const townIce=(()=>{
 const origin='h98_17';
 const offsets={866:[0,1],867:[-1,0],868:[1,0]};
 const isBlock=t=>t>=866&&t<=869;
 const state=()=>dungeon.town??={};
 let blocks=[];
 function move(i,j){
  landTypes[i]=11;groundCodes[i]=0;
  landTypes[j]=869;groundCodes[j]=15
 }
 function prepare(id){
  blocks=[];
  townUnderground.prepare(id);
  if(id!==origin)return;
  // Replay only legal single-cell moves based on the fresh room grid.
  for(const i of state().passageBlocks||[]){
   const face=offsets[landTypes[i]];
   if(!face)continue;
   const j=i+face[0]+W*face[1];
   if(groundCodes[j]===0)move(i,j)
  }
 }
 function permitted(b){
  const {i,j,dx,dz,o}=b;
  if(!offsets[landTypes[i]]||groundCodes[j]!==0)return false;
  const x=o.position.x-hero.position.x,z=o.position.z-hero.position.z;
  const along=x*dx+z*dz;
  return along>.39&&along<1.38&&abs(dx*z-dz*x)<.49
 }
 function* slide(b){
  if(room!==origin||!permitted(b))return;
  const {i,j,dx,dz,o}=b,a=hero.position.clone(),q=o.position.clone();
  cue(hero,'push');face(hero,o);sound('push');
  yield {duration:32/60,step(t){
   o.position.set(q.x+t*dx,q.y,q.z+t*dz);
   hero.position.lerpVectors(a,q,t);hero.position.y=a.y
  }};
  release(hero);move(i,j);
  delete o.userData.talk;
  o.rotation.y=0;o.clear();o.add(shrineBlock(869,true));
  (state().passageBlocks??=[]).push(i);
  saveGame();journeyGoal()
 }
 function populate(treasures){
  if(room==='h65_0')return townUnderground.populate(treasures);
  if(room!==origin)return;
  for(let i=0;i<landTypes.length;i++){
   const t=landTypes[i];if(!isBlock(t))continue;
   const o=group(active,i%W+.5,0,Math.floor(i/W)+.5);
   o.name='Passage block';o.add(shrineBlock(t,true));
   if(!offsets[t])continue;
   const [dx,dz]=offsets[t],b={o,dx,dz,i,j:i+dx+dz*W};
   o.userData.name='Push block';o.userData.reach=1.38;
   Object.defineProperty(o.userData,'talk',{configurable:true,get(){
    return permitted(b)?()=>slide(b):undefined
   }});
   blocks.push(b);people.push(o)
  }
 }
 function tap(p){
  if(room==='h65_0')return townUnderground.push(p);
  if(room!==origin||sequence||rolling)return false;
  const b=blocks.find(b=>permitted(b)&&hypot(p.x-b.o.position.x,p.z-b.o.position.z)<.67);
  if(!b)return false;
  begin(slide(b));return true
 }
 function update(){
  if(room==='h65_0')return townUnderground.push();
  if(room!==origin||sequence||rolling||slash||gust.active||hurt||heldStone||rockBusy())return false;
  const x=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));
  const z=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup));
  for(const b of blocks){
   if(b.dx!==x||b.dz!==z||!permitted(b))continue;
   if(distance(b.o.position)>1.03)continue;
   begin(slide(b));return true
  }
  return false
 }
 return {prepare,populate,update,tap,isBlock}
})();

// Hyrule Town Underground. Each MoveableObjectManager record describes
// one rock's starting square and the hole that remembers its pushed flag.
// The chest on a pillar uses a different packed coordinate layout.
const townUnderground=(()=>{
 const pieces=[];
 const index=(x,y)=>(x>>4)+(y>>4)*W;
 const saved=()=>dungeon.town.underground??={};
 const delivered=()=>pieces.some(b=>b.kind==='pillar'&&b.seated);
 let treasures;
 function prepare(id){
  pieces.length=0;treasures=null;
  if(id!=='h65_0')return;
  const chest=townRoomsData.tileEntities[id].find(r=>r.paramA===10);
  for(const e of townRoomsData.entities[id]){
   let kind,end;
   if(e.kind==='manager'&&e.subtype===32&&((e.type2>>8)&255)===46){
    kind='rock';end=index(e.type2>>>16&4095,e.pointer&4095)
   }else if(e.kind==='object'&&e.subtype===109&&e.type===1){
    kind='pillar';end=index(e.type2&4095,e.type2>>>16&4095)
   }else if(e.kind==='object'&&e.subtype===39)kind='statue';
   else continue;
   const start=index(e.x,e.y);
   let i=saved()[e.addr]??start;
   // Older saves could take the chest before the pillar was lowered.
   if(kind==='pillar'&&dungeon.road.caveChests?.[chest.addr])i=end;
   const b={e,kind,start,end,i,seated:i===end};
   pieces.push(b);
   if(b.seated)seat(b)
  }
  for(const b of pieces)if(!b.seated)groundCodes[b.i]=15
 }
 function seat(b){
  b.seated=true;
  const rock=b.kind==='rock';
  groundCodes[b.i]=rock?0:15;landTypes[b.i]=rock?11:115
 }
 function populate(addTreasures){
  treasures=addTreasures;
  for(const b of pieces){
   if(b.seated&&b.kind==='pillar')continue;
   const x=b.i%W+.5,z=(b.i/W|0)+.5;
   const o=b.o=group(active,x,0,z);
   o.userData.rom=b.e.addr;
   if(b.kind==='rock'){
    shrineModel('ObjHeavyRock',o,0,0,.98,.85,.98,-.02);
    if(b.seated)o.position.y=-.79
   }else if(b.kind==='statue'){
    shrineModel('ObjDungeonOwlStatue',o,0,0,.96,1.5,.91)
   }else{
    shrineModel('StonePillar',o,0,0,.96,.78,.96);
    shrineModel('ObjTreasureBox',o,0,0,.94,.77,.89,.76)
   }
   if(b.seated)continue;
   o.userData.reach=1.38;
   Object.defineProperty(o.userData,'talk',{get(){
    const m=motion(b);
    if(!m)return undefined;
    o.userData.name=(m.pull?'Pull ':'Push ')+b.kind;
    return ()=>slide(b,m)
   }});
   people.push(o)
  }
 }
 function motion(b){
  if(b.seated||tiny||flippers.swimming)return;
  const p=b.o.position,x=p.x-hero.position.x,z=p.z-hero.position.z;
  const dx=abs(x)>.49?Math.sign(x):0,dz=abs(z)>.49?Math.sign(z):0;
  if(abs(dx)+abs(dz)!==1||hypot(x,z)>1.38)return;
  let pull=false;
  if(b.kind==='statue'){
   // Clear the central lane by pulling the statue down to the east
   // corridor, then pushing it sideways into the side passage.
   const center=pieces.find(a=>a.kind==='rock'&&a.end<a.start&&a.start-a.end<W).end;
   if(b.i<center){
    if(!dz)return;
    pull=dz<0
   }else if(b.i!==center||!dx)return
  }else{
   const xDir=Math.sign(b.end%W-b.i%W),zDir=Math.sign((b.end/W|0)-(b.i/W|0));
   if(dx!==xDir||dz!==zDir)return
  }
  const step=(dx+dz*W)*(pull?-1:1),j=b.i+step;
  if(groundCodes[j]&&j!==b.end||pull&&groundCodes[j+step])return;
  return {dx,dz,j,pull}
 }
 function* slide(b,{dx,dz,j,pull}){
  const a=hero.position.clone(),q=b.o.position.clone(),dir=pull?-1:1;
  dest=null;face(hero,b.o);cue(hero,'push',null,32/60);sound('push');
  yield {...wait(32),step(t){
   b.o.position.set(q.x+dir*t*dx,0,q.z+dir*t*dz);
   hero.position.set(a.x+(q.x-(pull?dx*2:0)-a.x)*t,a.y,a.z+(q.z-(pull?dz*2:0)-a.z)*t)
  }};
  release(hero);groundCodes[b.i]=0;
  b.i=saved()[b.e.addr]=j;groundCodes[j]=15;
  if(j===b.end){
   seat(b);sound(3);
   yield {...wait(12),step(t){b.o.position.y=-.79*t}};
   if(b.kind==='pillar'){b.o.removeFromParent();treasures()}
  }
  journeyGoal()
 }
 function push(point){
  if(sequence||rolling||slash||gust.active||hurt||heldStone||rockBusy())return false;
  const dx=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0);
  const dz=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0);
  for(const b of pieces){
   const m=motion(b);if(!m)continue;
   const p=b.o.position;
   if(point?hypot(point.x-p.x,point.z-p.z)>.68:dx!==m.dx||dz!==m.dz||distance(p)>1.05||m.pull)continue;
   begin(slide(b,m));return true
  }
  return false
 }
 return {prepare,populate,push,delivered}
})();
