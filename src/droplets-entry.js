'use strict';
// Area 96, room 3. The lake portal uses TRANSITION_TYPE_DROP_IN. Its
// return is a TempleOfDropletsManager, independent of both dungeon warps.
const dropletsEntry=(()=>{
 const R=dropletsEntryData,id=R.enter.to,m=R.room;
 const manager=R.actors.find(e=>e.kind==='manager'&&e.subtype===21&&e.type===6);
 const hints=R.actors.filter(e=>e.kind==='ezlo_hint');
 const blocks=R.actors.filter(e=>e.kind==='object'&&e.subtype===132);
 const topCodes=new Uint8Array(raw64(m.top.collision));
 const state=()=>dungeon.town.dropletsEntry??={hints:{},blocks:{}};
 townRoomsData.rooms[id]=cartridge.rooms[id]=m;
 townRoomsData.entities[id]=R.actors;
 townRoomsData.tileEntities[id]=R.tiles;
 townRoomsData.exits[id]=R.exits;
 townRoomsData.seams[id]=[];
 (source.bounds.TempleOfDroplets??=[])[m.no]=[...m.origin,m.w,m.h];
 rooms[id]=['TempleOfDroplets',m.no,m.title,'LAKE HYLIA',4];
 const cell=(x,z)=>Math.floor(x)+Math.floor(z)*33;
 const deck=(x,z)=>x>=12&&x<21&&z>=10&&z<17;
 const stairs=(x,z)=>x>=16&&x<17&&z>=17&&z<19;
 const onPad=(p,r)=>Math.floor(p.x*16)>=manager.x-r&&Math.floor(p.x*16)<manager.x+r&&
  Math.floor(p.z*16)>=manager.y-r&&Math.floor(p.z*16)<manager.y+r;
 const layer=p=>deck(p.x,p.z)||stairs(p.x,p.z)&&p.z<18?2:1;
 let armed=false,ice=[],pad,origin,glide;
 function height(x,z){
  if(stairs(x,z))return shrineStep*(19-z)/2;
  return deck(x,z)?shrineStep:0
 }
 function open(x,z,blocked){
  if(x<0||x>=33||z<0||z>=26)return false;
  const i=cell(x,z),u=Math.floor(x*16),v=Math.floor(z*16);
  if(stairs(x,z)||groundCodes[i]===33)return true;
  if(deck(x,z))return !blocked(topCodes[i],u,v,false);
  // BossDoor_Init reserves the three cells across the south threshold.
  if(i%33>=15&&i%33<=17&&z>=23)return temple.flag(44);
  if(ice.some(o=>o.parent===active&&cell(o.position.x,o.position.z)===i))return false;
  return !blocked(groundCodes[i],u,v,false)&&!blocked(topCodes[i],u,v,false)
 }
 function build({top,put,quad}){
  const rim=new T.Color(.54,.75,1.84),chasm=new T.Color(.035,.042,.12);
  const pit=i=>groundCodes[i]===33&&!deck(i%W,i/W|0);
  const carve=(x,z,y,color)=>templeArt.marble(top,x,z,y,y>0?topCodes:groundCodes,color);
  // Keep the walkable pattern, broken ice and void in the lower grid.
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
   const i=cell(x,z),t=landTypes[i],code=groundCodes[i];
   if(deck(x,z)){carve(x,z,shrineStep);continue}
   if(t===61){
    // Sample the frosted top of the LA block, above the side-face slots.
    templeArt.ice(top,x,z,0,groundCodes);
    continue
   }
   if(code===33){
    carve(x,z,-1.85,chasm);
    crenelScenery.drop(quad,x,z,pit,()=>0,-1.85,'shrineMarble',0x84b9d8);
    if(landTypes[i-33]===61){
     for(let j=0;j<3;j++){
      const icicle=put('ObjBlueQuartz',x+.19+.32*j,z+.03,.325,.61+.24*sin(i+j),.27,-.015,0,0x98cffa,0x142467);
      icicle.rotation.z=pi
     }
    }
    continue
   }
   if(t===11)carve(x,z,0);
   else carve(x,z,-.08,rim)
  }
  const stone=shrineMasonry();
  stone.stairs(16.5,18,false);
  // Keep the entrance deck high enough to meet the two-cell stair slope.
  function wall(x,z,n,vertical,h,seed){
   const turn=vertical?pi/2:0;
   for(let j=0;j<n;j++){
    const u=x+(vertical?0:j),v=z+(vertical?j:0);
    put('StoneWall',u,v,1.05,h,2,-.08,turn,0x597fc9,0x041333);
    if((j+seed)%3===1)put('ObjBlueQuartz',u,v,.56,.68+.23*sin(j+seed),.58,h-.31,j,0xbeffff,0x1680bc)
   }
  }
  for(const x of [4,29])wall(x,3.5,20,true,1.8,x);
  for(const x of [3.5,18.5]){
   wall(x,2,12,false,2.07,x-.5);
   wall(x,24,12,false,.94,x-.5)
  }
  wall(10.5,9,13,false,1.99,2);
  for(const x of [11,22])wall(x,10.5,7,true,1.66,x);
  for(const x of [10.5,17.5])wall(x,18,6,false,shrineStep+.08,1);
  for(const x of [13,20])for(const z of [11,16]){
   put('StonePillar',x,z,1.74,.81,1.74,shrineStep,0,0xadb3ea);
   put('FlameLantern',x,z,1.04,1.7,1.04,shrineStep+.73,0,0xffd686,0x401c09);
   shrineFire(active,x,shrineStep+1.79,z,1.15).userData.bridge=true
  }
  for(let i=0;i<topCodes.length;i++){
   const code=topCodes[i],x=i%33,z=Math.floor(i/33);
   if(!deck(x,z)||![3,5,10,12].includes(code))continue;
   for(let j=0;j<2;j++){
    const u=x+(code===5?.75:code===10?.25:.25+.5*j),v=z+(code===3?.75:code===12?.25:.25+.5*j);
    put('StonePillar',u,v,.44,.28,.44,shrineStep-.01,0,0xbad0eb)
   }
  }
  const flower=R.actors.find(e=>e.kind==='object'&&e.subtype===49);
  put('FieldFlower1',flower.x/16,flower.y/16,.67,.24,.64,.007,0,0xb7daff);
  // The north passage continues into the split room.
  for(const x of [15.5,17.5])put('StonePillar',x,2.1,1,1.53,1.7,-.05,0,0x8e9be8);
  put('PanelUpstairs',16.5,1.25,1.08,.22,1.35,-.19,0,0xaac6ff)
 }
 function* enter(){
  const a=R.enter;
  dungeon.town.pin=['lake',R.lake.x,R.lake.y];
  tiny=false;
  yield* fadeTo(a.to,a.tx,a.ty,()=>{
   populateJourney();hero.rotation.y=0;hero.position.y+=4;
   cue(hero,'h_jump','land',.84)
  });
  yield {duration:32/60,step(t){hero.position.y=shrineStep+.04+4*(1-t*t)}};
  release(hero);dropletsQuest.milestone(115);journeyGoal()
 }
 function* leave(){
  const r=R.leave;
  placeAt(hero,manager.x,manager.y);hero.rotation.y=0;
  yield wait(30);cue(hero,'float');
  // Player warp 0 rises, hovers for 120 frames and accelerates skyward.
  const y=hero.position.y;
  yield {duration:65/60,step(t){
   const a=Math.min(33,t*65),b=Math.max(0,t*65-33);
   hero.position.y=y+(a-a*(a-1)/64-b/32-b*(b-1)/128)/16
  }};
  const start=hero.position.y;
  yield {duration:2,step(t){hero.position.y=start-.125*sin(pi*1.875*t)}};
  yield {duration:80/60,step(t){
   const n=t*80;hero.position.y=start+(.5*n+n*(n-1)/16)/16
  }};
  tiny=false;release(hero);
  yield* fadeTo(r.to,r.tx,r.ty,()=>{
   populateJourney();hero.visible=false
  });
  yield* dropletsQuest.arriveLake();yield* sky.apparition();journeyGoal()
 }
 function* hint(e){
  state().hints[e.flag]=true;
  yield wait(30);yield* textPages(E,e.msg>>8,e.msg&255);yield wait(30);journeyGoal()
 }
 function* push(o){
  const p=o.position,dx=p.x-hero.position.x,dz=p.z-hero.position.z;
  const u=abs(dx)>abs(dz)?Math.sign(dx):0,v=u?0:Math.sign(dz)||1;
  let length=0;
  while(landTypes[cell(p.x+u*(length+1),p.z+v*(length+1))]===61&&
   !ice.some(b=>b!==o&&abs(b.position.x-p.x-u*(length+1))<.5&&abs(b.position.z-p.z-v*(length+1))<.5))length++;
  if(!length){sound('block');return}
  face(hero,o);cue(hero,'push',null,.38);sound('lift');
  let frames=0;const path=[0];
  while(path.at(-1)<length*16){
   const speed=frames<22?32+16*frames:512;frames++;
   path.push(Math.min(length*16,path.at(-1)+speed/256))
  }
  const x=p.x,z=p.z;
  yield {duration:frames/60,step(t){
   const d=path[Math.round(t*frames)]/16;p.x=x+d*u;p.z=z+d*v
  }};
  state().blocks[o.userData.rom]=[p.x,p.z];release(hero);sound('block');journeyGoal()
 }
 function populate(){
  ice=[];const s=state(),p=hero.position;
  for(const e of blocks){
   const [x,z]=s.blocks[e.addr]||[e.x/16,e.y/16];
   const o=shrineModel('ObjIceBlock',active,x,z,.974,.96,.974,0,0,0xbddeff,0x0b1633);
   o.userData.rom=e.addr;o.userData.name='Push ice';o.userData.reach=1.35;
   people.push(npc(registerPush(o),()=>push(o)));ice.push(o)
  }
  // The shared Temple door controller owns the three-cell Big Key seal.
  const x=manager.x/16,z=manager.y/16;
  pad=warpPool(active,x,z,2.72,.085,2.72,shrineStep+.003,0xa6e5ff,0x1f87cc);
  shrineModel('ShrinePlate',active,x,z,1.95,.067,1.95,shrineStep+.086,0,0xccf5ff,0x4083ea);
  if(!valid(p.x,p.z))placeAt(hero,manager.x,manager.y);
  dungeon.town.layer=layer(p);roadStart=[p.x*16,p.z*16];
  armed=!onPad(p,6);origin=p.clone();glide=new V()
 }
 function objective(save){
  goal={label:'Temple of Droplets',complete:true,auto:false};
  hud();if(save)saveGame()
 }
 function update(dt){
  const p=hero.position;
  if(sequence)return true;
  const i=cell(p.x,p.z);
  const moving=keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowleft||keys.arrowdown||keys.arrowright;
  // Ice carries keyboard movement through short releases. Tap paths
  // retain their exact last cell, including the stair and portal targets.
  if(landTypes[i]!==61||rolling||dest)glide.set(0,0,0);
  else if(moving&&dt>0)glide.subVectors(p,origin).setY(0).multiplyScalar(1/dt).clampLength(0,5.2);
  else if(glide.lengthSq()>.01){
   glide.multiplyScalar(Math.exp(-dt*5));
   const x=p.x+glide.x*dt,z=p.z+glide.z*dt;
   if(landTypes[cell(x,z)]===61&&playerStep(x,z))placeAt(hero,x*16,z*16);
   else glide.set(0,0,0)
  }
  origin.copy(p);dungeon.town.layer=layer(p);
  pad.rotation.y+=dt*(onPad(p,24)?.64:.16);
  if(!onPad(p,6))armed=true;
  else if(armed&&!rolling&&!slash&&!roadItems.holding&&!roadItems.spinning&&hp>0){
   armed=false;begin(leave());return true
  }
  for(const e of hints){
   if(!state().hints[e.flag]&&abs(p.x*16-e.x)<e.rx&&abs(p.z*16-e.y)<e.ry){
    begin(hint(e));return true
   }
  }
  return true
 }
 return {enter,populate,objective,update,open,height,build}
})();
