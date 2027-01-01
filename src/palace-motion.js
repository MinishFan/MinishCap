'use strict';
// See palace-motion.py for the USA collision masks and animation clocks.
// Cloud steps, support and fan extents use local cartridge pixels throughout.
const palaceMotion=(()=>{
 const motionTables={"ceiling":[19,161,164,167,170,232,233,234,834,835,836,837,838,897,898,899,900,901,902,905,909,911,920,922,936,937,938,939,940,942,949,967,968,969,974,975,976,977,1141,1145,1213,1249,1250,1251,1252,1255,1259,1284,1285,1286,1287,1288,1289,1290,1291,1292,1293,1294],"passable":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,32,33,34,37,40,42,44,45,46,47,48,49,51,52,53,54,55,56,57,58,59,60,61,62,63,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95],"jump":[17,16,18,19,15,15,0,15,15,15,15,15,15,15,21,20,0,0,0,15,15,0,15,15,0,0,0,15,17,0,0,0,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15],"fans":[{"sequence":[[0,9,0],[1,9,0],[2,7,0],[3,7,0],[0,5,0],[1,5,0],[2,3,34],[3,3,2],[0,1,5],[1,1,5],[2,1,5],[3,1,5],[0,1,5],[1,1,5],[2,1,5],[3,1,5],[0,1,5],[1,1,5],[2,1,5],[3,1,5],[0,1,37],[1,1,5],[2,1,5],[3,1,5],[0,1,5],[1,1,5],[2,1,5],[3,1,5]],"repeat":20},{"sequence":[[4,9,0],[5,9,0],[6,7,0],[7,7,0],[4,5,0],[5,5,0],[6,3,34],[7,3,2],[4,1,5],[5,1,5],[6,1,5],[7,1,5],[4,1,5],[5,1,5],[6,1,5],[7,1,5],[4,1,5],[5,1,5],[6,1,5],[7,1,5],[4,1,37],[5,1,5],[6,1,5],[7,1,5],[4,1,5],[5,1,5],[6,1,5],[7,1,5]],"repeat":20},{"sequence":[[0,9,0],[1,9,0],[2,7,0],[3,7,0],[0,5,0],[1,5,0],[2,3,34],[3,3,2],[0,1,5],[1,1,5],[2,1,5],[3,1,5],[0,1,5],[1,1,5],[2,1,5],[3,1,5],[0,1,5],[1,1,5],[2,1,5],[3,1,5],[0,1,37],[1,1,5],[2,1,5],[3,1,5],[0,1,5],[1,1,5],[2,1,5],[3,1,5]],"repeat":20},{"sequence":[[4,9,0],[5,9,0],[6,7,0],[7,7,0],[4,5,0],[5,5,0],[6,3,34],[7,3,2],[4,1,5],[5,1,5],[6,1,5],[7,1,5],[4,1,5],[5,1,5],[6,1,5],[7,1,5],[4,1,5],[5,1,5],[6,1,5],[7,1,5],[4,1,37],[5,1,5],[6,1,5],[7,1,5],[4,1,5],[5,1,5],[6,1,5],[7,1,5]],"repeat":20},{"sequence":[[0,3,19],[1,3,19],[2,5,17],[3,5,17],[0,7,0],[1,7,0],[2,9,0],[3,9,0]],"repeat":0},{"sequence":[[4,3,19],[5,3,19],[6,5,17],[7,5,17],[4,7,0],[5,7,0],[6,9,0],[7,9,0]],"repeat":0},{"sequence":[[0,3,19],[1,3,19],[2,5,17],[3,5,17],[0,7,0],[1,7,0],[2,9,0],[3,9,0]],"repeat":0},{"sequence":[[4,3,19],[5,3,19],[6,5,17],[7,5,17],[4,7,0],[5,7,0],[6,9,0],[7,9,0]],"repeat":0}],"hatch":{"sequence":[[0,1,0],[1,2,0],[2,2,0],[3,2,0],[2,2,0],[1,2,0],[0,1,0],[0,1,1],[1,2,0],[2,2,0],[3,2,0],[2,2,0],[1,2,0],[0,1,1]],"repeat":0}};
 let R=palaceROM,host;
 // This cape is a single submesh of the supplied EOW minister. Reuse its
 // texture and keep the actor and skeleton used in the castle unchanged.
 library.PalaceCape??=[library.CastleMinister[0].filter(([name])=>name.startsWith('cape_low')),library.CastleMinister[1]];
 const S=()=>host.state().motion??={};
 const p=()=>hero.position;
 const X=()=>16*p().x,Y=()=>16*p().z;
 const inside=(x,z)=>x>=0&&z>=0&&x<W&&z<H;
 const idx=(x,z)=>(z|0)*W+(x|0);
 const boss=()=>room==='h113_0';
 const l=()=>sky.state().layer===2?2:1;
 const nearby=(x,y,r=15)=>abs(X()-x)<=r&&abs(Y()-y)<=r;
 const objects=n=>R.entities[room].filter(e=>e.kind==='object'&&e.subtype===n);
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const airspace=new Set(motionTables.passable),ceiling=new Set(motionTables.ceiling);
 const platforms=[],fans=[],stairs=[],hatches=[],winds=[],drops=[];
 let codes,tiles,air,cloth,acc=0,standing;
 const airborne=()=>!!air;
 const fieldJump=()=>!!air?.origin;
 const jumpOrigin=()=>air?.origin;
 const height=()=>air?air.h/16:0;
 const gliding=()=>!!air?.wind;
 function land(){if(gliding())air.land=true}
 function reset(){
  if(gliding())windCap.reset();
  for(const a of [platforms,fans,stairs,hatches,winds,drops])a.length=0;
  cloth?.removeFromParent();cloth=air=codes=tiles=standing=null;acc=0
 }
 function prepare(id,upperCodes,upperTypes){
  R=darkCastle.here(id)?darkROM:palaceROM;host=R===darkROM?darkCastle:palace;
  codes=upperCodes;tiles=upperTypes
 }

 // UpdateRailMovement treats direction 255 as a rest and 254 as a
 // relative jump back in the list. Keep the fractional Q8.8 step until
 // the next tick, moving Link by the change of whole pixel coordinates.
 function loadStep(a){
  const rail=R.rails[a.e.addr],s=a.s;
  if(rail[s.i][0]===254)s.i-=rail[s.i][1];
  const [dir,ticks,rate]=rail[s.i++];
  s.left=ticks;s.dx=(dir===8?rate:dir===24?-rate:0)/256;
  s.dy=(dir===16?rate:dir===0?-rate:0)/256
 }
 function addPlatform(e){
  const s=S().rails[e.addr]??={x:e.x,y:e.y,i:0,left:0};
  const [rx,ry]=[[18,10],[10,18],[18,18],[26,26]][e.type];
  const o=palaceArt.platform(s.x/16,s.y/16,0,e.type);o.userData.rom=e.addr;
  platforms.push({e,o,s,rx,ry})
 }
 function rider(x,z,level=l()){
  if(level!==1)return;
  return platforms.find(({s,rx,ry})=>abs(Math.floor(x*16)-Math.floor(s.x))<=rx&&abs(Math.floor(z*16)-Math.floor(s.y))<=ry)
 }
 function movePlatforms(){
  const ride=air?null:rider(p().x,p().z);
  for(const a of platforms){
   const {s,o}=a;
   if(!s.left)loadStep(a);
   const x=Math.floor(s.x),y=Math.floor(s.y);
   s.x+=s.dx;s.y+=s.dy;s.left--;
   o.position.x=s.x/16;o.position.z=s.y/16;
   // FloatingPlatformManager allows one carrier in an overlapping group.
   if(ride===a)push(Math.floor(s.x)-x,Math.floor(s.y)-y)
  }
 }

 // Fan_Init traces the bottom layer at 16-pixel intervals with collision
 // mode 9, even in a room with a bridge directly above the fan.
 function addFan(e){
  const [u,v]=[[0,1],[-1,0],[0,-1],[1,0]][e.type];
  let span=0;
  while(span<1024){
   const x=(e.x+u*(span+16))/16,z=(e.y+v*(span+16))/16;
   if(!inside(x,z)||!airspace.has(groundCodes[idx(x,z)]))break;
   span+=16
  }
  const o=palaceArt.fan(e.x/16,e.y/16,0,e.type);o.userData.rom=e.addr;
  const s=S().fans[e.addr]??={phase:0,ticks:e.fan.timer*4,frame:0,delay:0,emit:0,rate:0};
  const streaks=[];
  for(let i=0;i<5;i++){
   const w=shrineModel('SkyFeather',active,e.x/16,e.y/16,.25,.06,.33,.31,0,0xb7eaff,0x2d687e);
   w.visible=false;streaks.push(w)
  }
  fans.push({e,u,v,o,s,span,streaks})
 }
 function fanTick(a){
  const {s,e,u,v,span}=a,f=e.fan;
  const powered=!f.flags||host.flag(f.flags);
  if(!s.phase){
   s.rate=0;
   if(!powered||f.type2===1&&--s.ticks>0)return;
   s.phase=1;s.ticks=f.unk7f*4;s.frame=s.delay=0
  }
  const anim=motionTables.fans[e.type+(s.phase===2?4:0)];
  if(s.delay===0){
   if(s.frame>=anim.sequence.length){
    if(!anim.repeat){
     s.phase=s.rate=0;s.ticks=f.timer*4;return
    }
    s.frame-=anim.repeat
   }
   const [sprite,frames,mask]=anim.sequence[s.frame++];
   s.delay=frames;
   s.rate=mask&7?(f.unk7e<<(mask&7))/256:0;
   s.angle=sprite*pi/2
  }
  s.delay--;
  const ahead=(X()-e.x)*u+(Y()-e.y)*v,cross=(X()-e.x)*v-(Y()-e.y)*u;
  if(s.rate&&ahead>=8&&ahead<=8+span&&abs(cross)<=16)push(s.rate*u,s.rate*v);
  if(s.phase===1&&(f.unk86?(f.flags===f.unk86?!powered:powered):f.type2===1&&--s.ticks<=0)){
   s.phase=2;s.frame=s.delay=0
  }
 }
 function push(dx,dy){
  const pos=p();
  for(let d=Math.max(1,Math.ceil(Math.max(abs(dx),abs(dy)))),j=0;j<d;j++){
   const x=pos.x+dx/d/16,z=pos.z+dy/d/16;
   if(dx&&(air?canFly(x,pos.z):playerStep(x,pos.z)))pos.x=x;
   if(dy&&(air?canFly(pos.x,z):playerStep(pos.x,z)))pos.z=z
   if(fieldJump()&&townBridge.present())townBridge.sync()
  }
 }

 function hatchAt(x,y){
  return hatches.find(a=>abs(x-a.x)<16.001&&abs(y-a.y)<16.001&&x<a.x+16&&y<a.y+16)
 }
 function turn(a){
  a.time=0;sound('block')
 }
 function addCloud(e){
  const gate=R.entities[room].find(m=>m.kind==='manager'&&m.subtype===44&&m.x===e.x);
  const a={e,gate,steps:[]};
  const max=e.type===128?0:e.type;
  for(let i=0;i<=max;i++){
   const y=e.y-36*i;
   if(y<0)break;
   const o=skyArt.cloud(e.x/16,y/16,-.52,1.66);o.userData.rom=e.addr;
   a.steps.push({x:e.x,y,o,i,a})
  }
  stairs.push(a)
 }
 function onStep(x,z){
  return standing&&abs(standing.x-x*16)<=15&&abs(standing.y-z*16)<=15
 }
 function pad(x,z){
  return stairs.find(({e})=>e.type===128&&abs(e.x-x*16)<=15&&abs(e.y-z*16)<=15)
 }
 function supported(x,z){
  if(boss())return airborne()||gyorg.landed(x,z);
  if(air&&hypot(x-p().x,z-p().z)<.1||rider(x,z)||onStep(x,z)||pad(x,z))return true;
  return false
 }
 // The castle currents run between the second-layer battlements. The
 // narrow north and south wall rims stop walking. Let a cape flight cross
 // them and recover to the last firm tile if the cap deflates on the rim.
 function castleRim(i){
  return R===darkROM&&winds.length>0&&codes[i]===24&&(tiles[i]===936||tiles[i]===937)
 }
 function pit(x,z){
  if(!inside(x,z)||supported(x,z))return false;
  const i=idx(x,z);
  if(host.layer(x,z)===2&&tiles[i])return codes[i]===33||castleRim(i);
  return groundCodes[i]===33||landTypes[i]>=803&&landTypes[i]<=832
 }
 function layer(x,z){
  if(boss())return;
  if(air&&hypot(x-p().x,z-p().z)<.2)return air.level;
  if(onStep(x,z))return 2;
  if(rider(x,z)||pad(x,z))return 1
 }
 function ground(x,z){
  if(boss())return;
  if(onStep(x,z)||rider(x,z)||pad(x,z))return 0
 }
 function open(x,z){
  if(boss()||!inside(x,z))return;
  if(onStep(x,z)||pad(x,z))return true
 }
 function nav(x,z){
  if(!boss()&&pit(x,z))return false
 }
 function crosses(x,z,u,v){
  if(boss())return;
  if(onStep(x,z)||onStep(u,v))return false;
  if(l()===1&&(rider(x,z)||rider(u,v)))return false
 }
 // The castle has lips in all four directions. The two lower wall cells
 // stay solid. Only a clear upper approach and lower landing allow a jump.
 function findDrops(){
  const lips={937:[0,1,916]};
  if(R===darkROM)Object.assign(lips,{936:[0,-1,949],938:[-1,0,956],939:[1,0,953]});
  for(let i=0;i<tiles.length;i++){
   const lip=lips[tiles[i]];
   if(!lip||codes[i]!==24)continue;
   const [dx,dz,wall]=lip,step=dx+dz*W,x=i%W,z=Math.floor(i/W);
   if(!inside(x-dx,z-dz)||!inside(x+dx*2,z+dz*2)||
      landTypes[i]!==wall||landTypes[i+step]!==wall||!tiles[i-step]||codes[i-step]!==0||
      landTypes[i+2*step]!==11||tiles[i+2*step])continue;
   const edge=(dx?x:z)+(dx+dz<0?1:0),lane=dx?z:x;
   const last=drops.find(d=>d.dx===dx&&d.dz===dz&&d.edge===edge&&d.hi===lane);
   if(last)last.hi++;
   else drops.push({edge,lo:lane,hi:lane+1,dx,dz})
  }
  for(const d of drops){
   // The Map chest projects over the middle of the north lip. Mark the
   // open lane to its left, keeping the full width usable for jumps.
   const middle=room==='h136_55'&&d.dz===-1?d.lo+1.5:(d.lo+d.hi)/2;
   d.x=d.dx?d.edge-.5*d.dx:middle;d.z=d.dz?d.edge-.5*d.dz:middle;
   // flameArt.put subtracts groundBase for the Cave's scenery pass.
   // The Palace installs these after batching, in absolute coordinates.
   flameArt.dropArrow({...d,size:.9},host.ground(d.x,d.z)+groundBase(d.x,d.z)+.05)
  }
  // The return from the split panels in 26 faces west (ACT_TILE_45).
  // Two columns of 956 separate the upper lip from the Pacci holes.
  if(room==='h112_26'){
   const cells=[];
   for(let i=0;i<tiles.length;i++)if(tiles[i]===938&&codes[i]===24&&
      landTypes[i]===956&&landTypes[i-1]===956)cells.push(i);
   if(cells.length){
    const edge=cells[0]%W+1,lo=Math.floor(cells[0]/W),hi=lo+cells.length;
    const d={west:true,edge,lo,hi,x:edge+.5,z:(lo+hi)/2,dx:-1,dz:0,size:.9};
    drops.push(d);
    flameArt.dropArrow(d,host.ground(d.x,d.z)+groundBase(d.x,d.z)+.05)
   }
  }
 }
 function tryDrop(){
  if(!drops.length||sequence||tiny||rolling||heldStone||rockBusy()||roadItems.spinning||
     roadItems.holding||gust.active||l()!==2||standing||air?.wind)return false;
  const {x,z}=p(),target=air?.target||dest;
  for(const d of drops){
   const {dx,dz,edge,lo,hi}=d,dir=dx+dz,across=dx?'z':'x',along=dx?'x':'z';
   const back=(edge-(dx?x:z))*dir;
   let lane=dx?z:x;
   if(lane<lo||lane>=hi||back<0||back>.74)continue;
   if(target){
    const marked=hypot(target.x-d.x,target.z-d.z)<.43&&hypot(target.x-x,target.z-z)<.31;
    if(!marked&&(target[across]<lo||target[across]>=hi||(target[along]-edge)*dir<-.2))continue;
    if(!d.west&&abs(target[across]-d[across])<.22&&abs(lane-d[across])<.32)lane=d[across]
   }else{
    const held=dx<0?keys.a||keys.arrowleft:dx>0?keys.d||keys.arrowright:dz<0?keys.w||keys.arrowup:keys.s||keys.arrowdown;
    if(!held||back>(air ? .6 : .31))continue
   }
   const end=edge+dir*2.5,v=dx?lane:end;
   let u=dx?end:lane;
   if(d.west&&landTypes[idx(u,v)]===113)u--;
   if(!host.open(u,v)||host.layer(u,v)!==1||host.pit(u,v))continue;
   if(air)clearAir();
   begin(drop(u,v,target,dx,dz));return true
  }
  return false
 }
 function* drop(x,z,target,dx,dz){
  dest=null;
  const a=p().clone(),b=new V(x,host.ground(x,z)+.04,z);
  hero.rotation.y=Math.atan2(dx,dz);cue(hero,'h_jump','idle_bare');sound(6);
  yield {duration:.49,step(t){p().lerpVectors(a,b,t);p().y+=6.4*t*(1-t)}};
  sky.layerTo(1);placeAt(hero,x*16,z*16);release(hero);host.save();
  if(target&&(target.x-x)*dx+(target.z-z)*dz>.2)dest={x:target.x,z:target.z}
 }
 function* ascend(m){
  const id='h'+(m.type2&255)+'_'+(m.type2>>8&255);
  const x=m.pointer&65535,y=m.pointer>>>16,level=m.type2>>16&255,dir=m.type2>>>24;
  clearAir();standing=null;delete S().step;
  yield* sky.go(id,x,y,level,dir);
  // PL_SPAWN_PARACHUTE_UP uses sub_0807B178. It has no horizontal
  // component. The matching type 0x80 pad supports the entire landing.
  const y0=p().y;
  cue(hero,'jump',null,65/60);
  yield {...wait(65),step(t){const f=65*t;p().y=y0+f*(4-(f-1)/16)/16}};
  release(hero);host.save()
 }
 function climb(){
  if(!air.cape||air.h<=36)return;
  for(const a of stairs){
   const k=standing?.a===a?standing.i:0;
   if(a.e.type===128||k>=a.e.type||!nearby(a.e.x,a.e.y-k*36))continue;
   const next=a.steps[k+1];
   if(!next&&a.gate&&Y()-air.h<0){begin(ascend(a.gate));return true}
   if(next){
    standing=next;
    S().step=[a.e.addr,k+1];
    air.level=2;sky.layerTo(2);
    p().z-=36/16;air.h-=36;
    burst('chip',p().x,.28,p().z,.61);
    if(a.gate&&Y()-air.h<0){begin(ascend(a.gate));return true}
    return false
   }
  }
 }

 function populate(){
  if(boss())return;
  if(R===darkROM&&vaatiBoss.here(room))return;
  findDrops();
  if(S().room!==room)host.state().motion={room,rails:{},fans:{}};
  for(const e of objects(22))if(R.rails[e.addr])addPlatform(e);
  for(const e of objects(159))addFan(e);
  if(R===palaceROM)for(const e of objects(41))addCloud(e);
  for(const e of objects(94)){
   const o=skyArt.funnel(e.x/16,e.y/16,1.5,1);
   o.userData.rom=e.addr;winds.push({e,o})
  }
  for(const [i,t] of tiles.entries())if(t===835){
   const x=(i%W+1)*16,y=(Math.floor(i/W)+1)*16;
   hatches.push({x,y,o:palaceArt.hatch(x/16,y/16,shrineStep),time:-1})
  }
  if(S().step){
   const [addr,k]=S().step;
   standing=stairs.find(a=>a.e.addr===addr)?.steps[k];
   if(!onStep(p().x,p().z)){standing=null;delete S().step}
  }
 }
 function jump(){
  if(!canUseCape()||darkEnemies.cursed()||rolling||sequence||movingTool||heldStone||rockBusy()||slash||windCombat.aiming||
   roadItems.holding||roadItems.charging||roadItems.spinning||gust.active||!$('shade').hidden)return false;
  if(air){if(gliding())land();return true}
  // Only the Palace and Castle have dedicated airborne collision tables.
  // Elsewhere use the room's ordinary mask and save the takeoff floor.
  const field=!palace.here()&&!darkCastle.here();
  if(field){
   if(sky.busy()||windCap.active||flames.inPit||inLily()||ride||wildRoute.dashing||wildRoute.sinking)return false
  }else if(!boss()&&pit(p().x,p().z))return false;
  const [dx,dz]=walkDirection(),d=hypot(dx,dz)||1;
  const level=field?1:host.layer(),base=field?groundHeight(p().x,p().z):host.ground(p().x,p().z);
  air={h:0,v:2,vx:Math.round(256*dx/d),vz:Math.round(256*dz/d),
   steer:!dx&&!dz,level,base,target:dest?{x:dest.x,z:dest.z}:null};
  if(field){air.origin=p().clone();air.origin.layer=townBridge.current()}
  dest=null;
  const door=!field&&!boss()&&level===1&&hatchAt(X(),Y()-12);
  if(door){
   turn(door);air.trap=true;air.level=2;sky.layerTo(2);p().z-=12/16
  }
  cue(hero,'jump',null,33/60);sound('jarFly');return true
 }
 function showCape(){
  cloth=group(hero,0,.92,-.24);
  const hem=shrineModel('PalaceCape',cloth,0,0,1.3,1.21,.39,-1.21);
  hem.rotation.y=pi;
  shrineModel('SkyFeather',cloth,.18,-.07,.23,.27,.078,-.16,.22);
  if(!slash)cue(hero,'float',null,0,.1)
 }
 function clearAir(){
  if(gliding())windCap.reset();
  cloth?.removeFromParent();cloth=air=null;
  if(!slash)release(hero)
 }
 // Transfer control at the point of contact. The receiving current owns
 // height, animation and landing from here, without a Cape touchdown.
 function releaseCape(){
  if(air&&!gliding())clearAir()
 }
 function catchFieldWind(){
  if(skyCloud.here())return skyCloud.catchCape(air);
  if(skyVeil.here())return skyVeil.tryLift();
  if(flames.here())return flames.catchCape(air);
  if(room==='crenel'||room==='ridge')return ascentTravel.catchCape(air);
  if(room==='ranch'||room==='wilds')return wildRoute.catchCape(air)
 }
 function canFly(x,z){
  if(room==='h53_8'&&inside(x,z)&&groundCodes[idx(x,z)]===33)return true;
  if(fieldJump())return playerStep(x,z)||inside(x,z)&&skyCloud.capeStep(x,z,air);
  if(!inside(x,z)||x<.12||z<.12||x>W-.12||z>H-.12)return false;
  if(boss())return gyorg.canFly(x,z);
  if(standing&&onStep(x,z))return true;
  const i=idx(x,z);
  const c=air.level===2?codes[i]:groundCodes[i];
  if(air.level===2&&castleRim(i))return true;
  if(c>=16&&motionTables.jump[c-16]===15)return false;
  if(air.level===2&&tiles[i])return host.open(x,z);
  if(groundCodes[i]===33)return true;
  if(air.level===2)return host.floor(x,z,1);
  return host.open(x,z)
 }
 function tap(point){
  if(!air){
   if(point&&drops.length&&l()===2){
    const d=drops.find(d=>hypot(point.x-d.x,point.z-d.z)<.43);
    if(d){dest={x:d.x,z:d.z};tryDrop();return true}
   }
   return false
  }
  if(point)air.target={x:point.x,z:point.z};
  return true
 }
 function moveAir(){
  const [dx,dz]=walkDirection();
  if(dx||dz){
   air.target=null;
   // Keep the takeoff velocity until the player asks to turn.
   if(dx!==Math.sign(air.vx)||dz!==Math.sign(air.vz))air.steer=true
  }
  if(air.target){
   const {x,z}=air.target;
   const d=hypot(x-p().x,z-p().z),n=clamp(d*16,0,gliding()?1:1.5)/(d||1);
   air.vx=(x-p().x)*n*256;air.vz=(z-p().z)*n*256
  }else if(gliding()||air.steer){
   // A jump from rest has no inherited momentum. Respond to the first
   // direction immediately, including turns and braking over a landing.
   const speed=gliding()?256:384,d=hypot(dx,dz)||1;
   air.vx=speed*dx/d;air.vz=speed*dz/d
  }else if(dx||dz){
   // sub_08008942 adds velocity in Q8.8 and clamps each axis at 0x180.
   const accel=(v,k)=>clamp(v+k*(Math.sign(v)===-k?6:3),-384,384);
   air.vx=accel(air.vx,dx);air.vz=accel(air.vz,dz)
  }
  if((air.vx||air.vz)&&!slash)hero.rotation.y=Math.atan2(air.vx,air.vz);
  push(air.vx/256,air.vz/256)
 }
 function catchWind(){
  const a=winds.find(a=>nearby(a.e.x,a.e.y,12));
  // A low Cape jump may cross the funnel before the apex or on descent.
  // Retain the usual height check for a fall from a hatch or cloud step.
  if(a&&a!==air.wind&&(gliding()||air.h>=16||!air.trap&&!air.thrust)){
   cloth?.removeFromParent();cloth=null;
   p().x=a.e.x/16;p().z=a.e.y/16;
   air.wind=a;air.cape=false;air.level=R===darkROM?2:1;sky.layerTo(air.level);
   air.h=24;air.base=0;air.v=0;
   windCap.fill(480/60)
  }
  if(gliding()&&!a)air.wind=true
 }
 function thrust(){
  if(!air||air.trap||air.h<=0||air.v<0||air.v>=1.5||gliding()||!dojoRooms.learned(3))return false;
  air.thrust=true;air.boost=true;air.cape=false;air.v=-3;air.vx=air.vz=0;air.target=null;
  cloth?.removeFromParent();cloth=null;
  cue(hero,'slash',null,.25,.015);sound(4);return true
 }
 function* tunnelFall(origin){
  const pos=p(),y=pos.y,s=hero.scale.x;
  cue(hero,'fall_batabata');sound('portalFall');
  yield {duration:.39,step(t){pos.y=y-2*t*t;hero.scale.setScalar(s*(1-.86*t))}};
  hero.scale.setScalar(s);release(hero);pos.copy(origin);cue(hero,'land');payFallDamage();
  if(!hp){
   enemyLife.revive();hp=maxHearts();yield* fadeTo(room,...roadStart,populateJourney)
  }
  journeyGoal()
 }
 function touch(){
  const strike=air.thrust;
  if(fieldJump()){
   const origin=air.origin;
   clearAir();p().y=groundHeight(p().x,p().z)+.04;cue(hero,'land');
   if(room==='h53_8'&&groundCodes[idx(p().x,p().z)]===33){begin(tunnelFall(origin));return}
   flippers.sync();
   if(strike)swordSkills.landing();
   return
  }
  const h=!boss()&&air.level===2&&!air.trap&&hatchAt(X(),Y());
  if(h){
   turn(h);sky.layerTo(1);p().z+=12/16
  }
  clearAir();
  if(boss()&&!gyorg.landed(p().x,p().z)){gyorg.fall();return}
  sky.layerTo(host.layer());p().y=host.ground(p().x,p().z)+.04;
  if(strike&&!pit(p().x,p().z))swordSkills.landing();
  if(!slash&&!pit(p().x,p().z))cue(hero,'land')
 }
 function stepAir(){
  hero.visible=!hurt||Math.floor(hurt*12)%2===0;
  if(!air.thrust)moveAir();
  if(standing&&!onStep(p().x,p().z))leaveStep();
  if(!gliding()){
   const low=!fieldJump()&&air.level===1&&air.h>0&&ceiling.has(tiles[idx(p().x,p().z-.75)]);
   if(low)air.trap=true;
   // ItemRocsCape kicks a second time at the apex. A release removes
   // reduced gravity without granting another jump on the way down.
   if(!air.boost&&!air.trap&&air.v===0){
    if(keys.j){
     air.cape=air.boost=true;air.v=2;showCape();sound('jarFly')
    }else{
     // Keep the 16-tick rise to 17 pixels. Descend over the remaining
     // 14 ticks of a half-second tap without changing held cape range.
     const drop=17/(14*14);
     air.v=-drop;air.gravity=2*drop
    }
   }
   if(air.cape&&!keys.j)air.cape=false;
   air.h+=air.v;air.v-=low ? .25 : air.cape ? .0625 : air.gravity??.125;
   if(!boss()&&climb())return;
   p().y=.04+air.base+Math.max(0,air.h)/16;
   if(fieldJump()&&catchFieldWind())return;
   if(winds.length)catchWind();
   if(air.h<=1e-8){touch();return}
   // Keep the upright portion of the native float clip between sword
   // strokes. A held aerial pose must not hand back to ground locomotion.
   if(cloth&&!slash){
    const pose=hero.animation;
    if(pose.name!=='float'||!pose.cue)cue(hero,'float',null,0,.1);
    if(pose.frame>=7){pose.rate=0;pose.frame=7.7+.62*sin(pose.clock*.115)}
   }
  }
  if(gliding()){
   catchWind();
   windCap.advance(1/60);
   if(!windCap.active||air.land){touch();return}
   p().y=windCap.altitude(.04);air.h=(p().y-.04)*16
  }
 }
 function leaveStep(){
  const dy=standing.i*36;
  if(!air){
   air={h:0,v:0,vx:0,vz:0,level:1,base:0,trap:true};
   cue(hero,'fall_batabata');dest=null
  }
  // AmbientClouds_Action2 restores the original height and plane.
  // A held cape retains its second kick when leaving a cloud in room 15.
  air.h+=dy;air.level=1;
  p().z+=dy/16;standing=null;delete S().step;sky.layerTo(1)
 }
 function update(dt){
  acc+=dt*60;
  while(acc>=1-1e-8){
   acc-=1;
   if(platforms.length)movePlatforms();
   for(const a of fans)fanTick(a);
   if(tryDrop())return true;
   if(air)stepAir();
   else if(standing&&!onStep(p().x,p().z))leaveStep();
   if(sequence)return true
  }
 }
 function animate(dt){
  if(cloth){
   cloth.rotation.x=1.02+.1*sin(time*13);
   cloth.rotation.z=.12*sin(time*9)
  }
  for(const a of hatches)if(a.time>=0){
   a.time+=dt*60;
   let t=a.time;
   for(const [sprite,frames] of motionTables.hatch.sequence){
    if(t<frames){a.o.rotation.x=sprite*pi/6;break}
    t-=frames
   }
   if(a.time>=24){a.time=-1;a.o.rotation.x=0}
  }
  for(const {e,o,s,streaks,span,u,v} of fans){
   const rotor=o.userData.rotor;
   if(rotor&&s.phase)rotor.rotation.z=s.angle||0;
   for(const [i,w] of streaks.entries()){
    w.visible=!!s.rate;
    if(!w.visible)continue;
    const d=8+(time*60*s.rate+i*span/streaks.length)%Math.max(1,span);
    const cross=9*sin(i*7+time*11);
    w.position.set((e.x+u*d+v*cross)/16,.43+.2*sin(time*8+i),(e.y+v*d-u*cross)/16);
    w.rotation.set(time*8,Math.atan2(u,v),time*5+i)
   }
  }
 }
 return {reset,prepare,populate,update,animate,jump,thrust,airborne,fieldJump,jumpOrigin,releaseCape,height,gliding,land,busy:airborne,tap,
  open,pit,supported,layer,ground,crosses,nav,platforms,stairs,winds,fans,hatches,drops}
})();
