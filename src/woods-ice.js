'use strict';
// Area 53, Minish Woods North. The two halves scroll together at the
// matching type 961 openings. The only outside exit is in the east half.
const woodsIce=(()=>{
 const R=woodsIceROM,east='h53_5',west='h53_6',chest=R.tileEntities[east][0];
 const large=id=>id===east||id===west;
 const lip={lake:124,woods:123};
 const border={
  lake:wildROM.exits.lake.find(e=>e.shape==='BORDER_SOUTH_EAST'),
  woods:wildROM.exits.woods.find(e=>e.shape==='BORDER_NORTH_EAST')
 };
 const cell=(x,z)=>(x|0)+(z|0)*W;
 const pit=(x,z)=>large(room)&&x>=0&&x<W&&z>=0&&z<H&&groundCodes[cell(x,z)]===33;
 function woodsGoal(){
  if(room!=='woods'||!tiny||hero.position.x*16<744||hero.position.z*16>=240)return;
  const e=R.exits.woods[0];
  if(dungeon.town?.flippers&&!dungeon.road.caveChests?.[chest.addr])
   return ['Swim east to the north ice cave',e.x,e.y];
  return ['Return to Lake Hylia through the north opening',776,18]
 }
 let previous,glide,anchor;
 function transfer(x,y){
  if(!tiny)return;
  const i=(x>>4)+(y>>4)*W;
  if(!large(room)){
   const e=R.exits.woods[0];
   if(room==='woods'&&abs(Math.floor(x)-e.x)<=e.rx&&abs(Math.floor(y)-e.y)<=e.ry)
    return {...e,tiny:true};
   // The south opening is in the last row of the lake. On the other
   // side the north opening is one row in, behind the trees.
   if(landTypes[i]!==lip[room]||!dungeon.wild?.reunion)return;
   const b=border[room];
   if(room==='lake'?y<954:y>=23)return;
   return {...b,tx:Math.floor(x)+b.dx,tiny:true}
  }
  if(room===east&&groundCodes[i]===39&&roadBorder('BORDER_SOUTH',x,y))return {...R.exits[east][0],tiny:true};
  if(groundCodes[i]!==35)return;
  const left=room===east;
  if(!roadBorder(left?'BORDER_WEST':'BORDER_EAST',x,y))return;
  const to=left?west:east;
  return {to,direction:left?6:2,tx:left?R.rooms[to].w-10:10,ty:Math.floor(y),tiny:true}
 }
 function prepare(id){
  if(id===east)bombCaves.chestTile(chest)
 }
 function populate(){
  if(!large(room))return;
  if(room===east)journeyLocks.push(bombCaves.spawnChest(chest).obj);
  roadEnemies.spawn(R.entities[room]);
  const p=hero.position;
  previous=p.clone();glide=new V();anchor=[p.x*16,p.z*16]
 }
 function objective(save){
  const p=hero.position,got=dungeon.road.caveChests?.[chest.addr];
  const platform=p.z>=7&&(p.x<5||p.x<8&&p.z<12);
  const [x,y,label]=room===west?
   (got?[238,72,'Cross the ice to the northeast exit']:[238,248,'Cross the ice to the southeast exit']):
   platform?(got?[2,248,'Return through the lower tunnel']:[88,136,'Open the Kinstone chest']):
   got?[120,316,'Return to Minish Woods']:[2,72,'Cross the ice to the upper tunnel'];
  goal={label,x:x/16,z:y/16,r:0,auto:false};
  hud();if(save)saveGame()
 }
 function* fall(){
  const p=hero.position.clone(),scale=hero.scale.x;
  stopRoll();dest=null;glide.set(0,0,0);cue(hero,'fall_batabata');sound('portalFall');
  yield {duration:.39,step(t){
   hero.position.y=p.y-2*t*t;hero.scale.setScalar(scale*(1-.86*t))
  }};
  hero.scale.setScalar(scale);release(hero);placeAt(hero,...anchor);previous.copy(hero.position);
  cue(hero,'land');payFallDamage();
  if(!hp){
   enemyLife.revive();hp=maxHearts();
   yield* fadeTo(room,...roadStart,populateJourney)
  }
  journeyGoal()
 }
 function update(dt){
  if(!large(room)||sequence)return;
  const p=hero.position,i=cell(p.x,p.z);
  if(groundCodes[i]===33){begin(fall());return true}
  // Match the temple's ice glide on directional input. A tapped route
  // stops at the selected point and never plans through a hole.
  if(landTypes[i]!==61||rolling||dest||hurt)glide.set(0,0,0);
  else if((keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright)&&dt>0)
   glide.subVectors(p,previous).setY(0).multiplyScalar(1/dt).clampLength(0,5.2);
  else if(glide.lengthSq()>.01){
   glide.multiplyScalar(Math.exp(-dt*5));
   const x=p.x+glide.x*dt,z=p.z+glide.z*dt;
   if(pit(x,z)){begin(fall());return true}
   if(playerStep(x,z))placeAt(hero,x*16,z*16);
   else glide.set(0,0,0)
  }
  previous.copy(p);
  if(!rolling&&groundCodes[i]===0&&abs(p.x%1-.5)<.31&&abs(p.z%1-.5)<.31)
   anchor=[p.x*16,p.z*16]
 }
 function floor(id,{top,skirt}){
  const frost=new T.Color(2.23,3.54,5.47);
  top('rock',0,0,W,H,-1.65,0x23182d);
  for(let i=0;i<groundCodes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i];
   if(groundCodes[i]===33){
    if(groundCodes[i-W]!==33)skirt('rock',x,z,x+1,z,-1.65,0,0x638497);
    if(x&&groundCodes[i-1]!==33)skirt('rock',x,z,x,z+1,-1.65,0,0x597481);
    if(x<W-1&&groundCodes[i+1]!==33)skirt('rock',x+1,z+1,x+1,z,-1.65,0,0x597481);
    continue
   }
   if(t===61)top('dropletsIce',x,z,x+1,z+1,0,frost,1,[...templeArt.iceUV(x,z),...templeArt.iceUV(x+1,z+1)]);
   else if(t===786||t===115||t===116)top('altarStone',x,z,x+1,z+1,0,0xeee1c6);
   else top('earth',x,z,x+1,z+1,0,groundCodes[i]===35||groundCodes[i]===39?0x8e9584:0xffe6bf,3)
  }
  return true
 }
 function art(id){
  if(!large(id))return;
  for(let i=0;i<groundCodes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i];
   if(groundCodes[i]>0&&groundCodes[i]<15){
    // The ledge around the chest blocks only some tile quarters.
    for(let n=0;n<4;n++)if(groundCodes[i]&(8>>n))
     roadModel('ObjCaveRock',x+((n&1) ? .25 : -.25),z+((n&2) ? .25 : -.25),.49,.33+.04*sin(i+n),.49,-.035,i+n,0xb7d781)
   }else if(groundCodes[i]===15&&t!==115&&t!==116){
    const edge=[i-W,i+W,i-1,i+1].some(j=>j>=0&&j<groundCodes.length&&groundCodes[j]!==15);
    const h=(edge?1.06:1.28)+.15*cos(i*.83);
    roadModel('ObjCaveRock',x,z,1.25,h,1.21,-.11,i*.91,edge?0xa9d9f9:0x7796cf);
    if(edge&&i%4===0)roadModel('ShrineIvy',x,z,1.08,.44,1.12,h-.31,i,0x76cecc)
   }else if(groundCodes[i]===33&&landTypes[i-W]===61){
    for(let n=-1;n<=1;n++){
     const ice=roadModel('ObjBlueQuartz',x+.31*n,z-.44,.32,.6+.22*sin(i+n),.29,-.01,0,0x98cffa);
     ice.rotation.z=pi
    }
   }
  }
 }
 heartRooms.register({...R,hosts:['lake','woods'],large,prepare,transfer,populate,objective,update,floor,art,
  blocked:pit,passable:i=>large(room)&&groundCodes[i]===35,
  labels:{h53_5:['North Ice Cave','MINISH WOODS',6],h53_6:['West Ice Passage','MINISH WOODS',6]}});
 return {pit,woodsGoal}
})();
