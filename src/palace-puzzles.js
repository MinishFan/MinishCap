'use strict';
// Area 112. Manager parameters hold flags in the high/low half words.
// The 0x8000 bank resets on room changes. Never index it by local id.
const palacePuzzles=(()=>{
 const doors=[],buttons=[],orbs=[],posts=[],torches=[],bridges=[],wires=[],delays=[];
 const panels=[],blocks=[],walls=[],plugs=[],cracks=new Map(),spans=new Map();
 let id,n,run,top,upper,stone,lever,last,standing=0;
 const index=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const center=i=>[i%W+.5,Math.floor(i/W)+.5];
 const at=(a,x,z,r=.5)=>x>=a.x-r&&x<a.x+r&&z>=a.z-r&&z<a.z+r;
 const flag=f=>!!palace.flag(f);
 function set(f,value=true){if(flag(f)!==value)palace.set(f,value)}
 function all(f){
  // CheckFlags encodes the number of consecutive inputs minus one
  // in bits 10..13. Keep the two high bank bits on the base flag.
  for(let i=(f>>10)&15;i>=0;i--)if(!flag((f&0xc3ff)+i))return false;
  return true
 }
 const splitRoom=()=>panels.length>0;
 const layer=(x,z)=>palace.layer(x,z);
 const height=(x,z)=>palace.ground(x,z);
 const pos=e=>({x:e.x/16,z:e.y/16,f:e.pointer>>>16,output:e.pointer&65535,e});
 const groupAt=a=>group(active,a.x,height(a.x,a.z),a.z);
 function reset(){
  for(const list of [doors,buttons,orbs,posts,torches,bridges,wires,delays,panels,blocks,walls,plugs])list.length=0;
  cracks.clear();spans.clear();
  id=n=top=upper=run=stone=lever=last=null;standing=0
 }
 function prepare(key,codes,types){
  reset();id=key;n=Number(id.split('_')[1]);top=types;upper=codes;
  const s=palace.state();
  if(s.puzzles?.room!==id)s.puzzles={room:id,blocks:{},timers:{},cracks:{},bridge:{}};
  run=s.puzzles;
  for(const e of palaceROM.entities[id]){
   const b=pos(e);
   if(e.kind==='object'){
    switch(e.subtype){
     case 3:buttons.push(b);break;
     case 8:case 57:{
      b.boss=e.subtype===57;b.turn=e.type&3;b.kind=e.type>>2&3;
      b.lock=b.boss||b.kind===2;
      if(e.conditional)b.trigger=0x8000;
      doors.push(b);break
     }
     case 51:
      b.cleared=n===44?0x70:0x67;posts.push(b);break;
     case 84:lever=b;break;
     case 116:stone=b;break;
     case 157:orbs.push(b);break
    }
   }else if(e.kind==='manager'){
    switch(e.subtype){
     case 3:if(stone)stone.manager=e;break;
     case 5:loadBridge(b);break;
     case 17:wires.push(b);break;
     case 35:torches.push(b);break;
     case 46:
      // Encounter managers own their own victory delays.
      if(n===21||n===32)delays.push(b);break
    }
   }
  }
  for(const e of palaceROM.tileEntities[id]){
   if(e.type!==4&&e.type!==10)continue;
   const b={e,x:e.x/16,z:e.y/16,f:e.flag,i:e.tileY*W+e.tileX};
   if(dungeon.road.broken?.['palace:'+b.f])set(b.f);
   if(e.type===10){plugs.push(b);if(flag(b.f))clearStone(b)}
   else{
    b.left=e.tileX===1;walls.push(b);
    // Leave the native opening clear in the scenery. The independent
    // blocker disappears only on the correct bomb flag.
    wallTiles(b)
   }
  }
  for(const plane of [1,2]){
   const t=plane===1?landTypes:top,c=plane===1?groundCodes:upper;
   for(let i=0;i<t.length;i++){
    const kind=t[i],[x,z]=center(i);
    if(kind===8)cracks.set(i,{x,z,i,base:0});
    if(kind===789)panels.push({x,z,i});
    if(kind===54||kind===55)if(n===44||n===48)spans.set(i,kind);
    if(!(kind>=864&&kind<=869||kind===873||kind===876))continue;
    const w=kind>=873?3:1,k=plane+'_'+i,moved=run.blocks[k];
    if(moved!==false){
     const [u,v]=moved||[x+(w-1)/2,z+(w-1)/2];
     blocks.push({x:u,z:v,t:kind,i,key:k,w,plane,fixed:kind===869||w===1&&!!moved})
    }
    if(kind===869)continue;
    for(let dz=0;dz<w;dz++)for(let dx=0;dx<w;dx++){
     const j=i+dz*W+dx;t[j]=plane===1?11:19;c[j]=0
    }
   }
  }
  for(const b of bridges)bridgeCells(b);
  updateWires(0,true)
 }
 function wallTiles(b){
  // BombableWallManager_DestroyWall1/3. Update all six lower tiles
  // and the upper three around the arch, including both side posts.
  for(let j=0;j<3;j++){
   const i=b.i+(j-1)*W,k=i+(b.left?-1:1);
   landTypes[i]=(b.left?[228,229,231]:[241,242,244])[j];
   landTypes[k]=(b.left?[225,226,227]:[245,246,247])[j];
   groundCodes[i]=groundCodes[k]=j===1?35:15;
   top[k]=(b.left?232:248)+j;upper[k]=15
  }
 }
 function clearStone(b){landTypes[b.i]=b.e.replacement;groundCodes[b.i]=0}
 function destroy(b){
  set(b.f);
  ((dungeon.road??={}).broken??={})['palace:'+b.f]=true;
  if(b.e.type===10)clearStone(b);
  b.o.visible=false;
  burst('stone',b.x,height(b.x,b.z)+.49,b.z,1.22);sound(3)
 }
 function loadBridge(b){
  const e=b.e,a=e.type2,dir=a&3,len=(a>>2&15)+1;
  b.type=a&0x100?803:dir&1?55:54;
  b.once=!!(a&0x80);
  b.slots=[];
  const step=[-W,1,W,-1][dir];
  for(let k=1;k<=len;k++){
   const i=e.x+W*e.y+k*step;
   b.slots.push([i,landTypes[i]]);
   spans.set(i,b.type===803?55:b.type)
  }
  b.progress=run.bridge[e.addr]??={count:b.once&&flag(b.f)?len:0,ticks:28};
  bridges.push(b)
 }
 function bridgeCells(b){
  for(const [k,[i,prev]] of b.slots.entries()){
   const t=k<b.progress.count?b.type:prev;
   landTypes[i]=t;groundCodes[i]=t===54||t===55?0:33;
   const m=spans.get(i);
   if(m?.position)m.visible=!groundCodes[i]
  }
 }
 function bridgeTick(b,dt){
  const p=b.progress,active=flag(b.f);
  if(b.once&&!active)return;
  p.ticks-=dt*60;
  if(p.ticks>0)return;
  p.ticks+=8;
  const next=active?Math.min(b.slots.length,p.count+1):Math.max(0,p.count-1);
  if(next===p.count)return;
  p.count=next;bridgeCells(b);sound('carry')
 }
 function closed(b){
  if(b.trigger&&!flag(b.trigger))return false;
  if(b.kind===1&&!b.boss)return flag(b.f);
  return !flag(b.f)
 }
 function raised(b){return flag(b.f)&&!flag(b.cleared)}
 function sealed(b,x,z){
  const r=b.boss?1.5:.5;
  const u=b.turn&1?.5:r,v=b.turn&1?r:.5;
  return closed(b)&&x>=b.x-u&&x<b.x+u&&z>=b.z-v&&z<b.z+v
 }
 function open(x,z){
  for(const b of doors)if(sealed(b,x,z))return false;
  for(const b of walls)if(Math.floor(z)===b.e.tileY&&(b.left?x<2:x>=W-2))return flag(b.f);
  if(posts.some(b=>raised(b)&&at(b,x,z))||orbs.some(b=>at(b,x,z))||torches.some(b=>at(b,x,z)))return false;
  if(stone&&portalReady()&&at(stone,x,z))return false;
  if(blocks.some(b=>!b.gone&&at(b,x,z,b.w/2)&&b.plane===layer(x,z)))return false
 }
 function exit(e,x,y){
  // The down stair in Red Warp Hall has a contact area reaching
  // south of its shutter. No transfer while the shutter is locked.
  if(n===21&&e.to==='h112_13'&&!flag(0x4b))return false;
  if(n===11&&e.to==='h112_14'&&!flag(0x46)||n===14&&e.to==='h112_11'&&!flag(0x46)||
     n===13&&e.to==='h112_14'&&!flag(0x45))return false;
  if((n===3&&e.to==='h112_0'&&!flag(0x36))||(n===8&&e.to==='h112_10'&&!flag(0x42)))return false;
  if(doors.some(b=>sealed(b,x/16,y/16)))return false
 }
 function bind(b,name,fn,reach,check){
  const o=b.o;o.userData.name=name;o.userData.reach=reach;
  if(b.e)o.userData.rom=b.e.addr;
  Object.defineProperty(o.userData,'talk',{get(){return !tiny&&check()?()=>fn(b):undefined}});
  people.push(o)
 }
 function* unlock(b){
  const s=palace.state();
  if(!closed(b))return;
  if(b.boss?!s.bigKey:!s.keys){
   sound('block');note(b.boss?'A Big Key is needed.':'A Small Key is needed.');return
  }
  if(!b.boss)s.keys--;
  face(hero,b.o);set(b.f);sound('lift');
  yield {duration:b.boss?.78:.42,step(t){b.o.setOpen(t)}};
  b.lift=1;b.o.visible=false;palace.save()
 }
 function* pull(b){
  const p=hero.position,start=p.clone(),shift=(b.e.type2>>>16)/16;
  const end=b.z+1.5+shift;
  if(!palace.open(b.x,end)){sound('block');return}
  cue(hero,'push');face(hero,b.o);sound('lift');
  yield {...wait(shift*32),step(t){
   p.x=start.x+(b.x-start.x)*t;p.z=start.z+(end-start.z)*t;b.o.setOpen(t)
  }};
  set(b.f);updateWires(0);sound(3);release(hero);palace.save()
 }
 function portalReady(){return stone&&(stone.f===65535||flag(stone.f))}
 function portal(){
  // PT_DUNGEON shares the carved stone chamber and its three crystal
  // bounces. Preserve the USA manager's exit direction in type2.
  if(portalReady()&&distance(stone)<2&&onHeroLevel(stone.o.position.y))return {...stone.manager,type:1}
 }
 function populate(){
  for(const b of doors){
   b.o=shrineProp(b.boss?'bossDoor':b.lock?'lockedDoor':'door',b.x,b.z,
    {w:b.boss?3.04:1.26,turn:b.turn*pi/2});
   b.lift=closed(b)?0:1;b.o.setOpen(b.lift);b.o.visible=!b.lift;b.o.userData.rom=b.e.addr;
   if(b.lock)bind(b,b.boss?'Unlock with the Big Key':'Unlock door',unlock,b.boss?2.16:1.55,()=>closed(b))
  }
  for(const b of buttons){
   b.o=shrineProp('switch',b.x,b.z);flameProps.floorSwitch(b.o);b.o.userData.rom=b.e.addr
  }
  for(const b of orbs){
   b.o=groupAt(b);flameProps.pillarSwitch(b.o,false);b.o.userData.rom=b.e.addr
  }
  for(const b of posts){
   b.o=groupAt(b);shrineModel('StonePillar',b.o,0,0,.91,1.12,.91,-.085,0,0x93bdde,0x12244d);
   b.o.scale.y=raised(b)?1:.075
  }
  for(const b of torches)b.o=shrineProp('torch',b.x,b.z);
  for(const [i,t] of spans){
   const [x,z]=center(i);
   const o=shrineProp('bridge',x,z,{w:t===55?1.02:.96,d:t===55?.96:1.02,h:.18});
   o.visible=landTypes[i]===54||landTypes[i]===55;spans.set(i,o)
  }
  for(const b of panels){
   const y=height(b.x,b.z);
   shrineModel('ShrinePlate',active,b.x,b.z,.93,.046,.93,y+.008,0,0x7aff96,0x2d9a51);
   b.lamp=shrineModel('ObjBlueQuartz',active,b.x,b.z,.32,.073,.32,y+.056,.76,0xffffa7,0x99cc33)
  }
  for(const b of blocks){
   const big=b.w===3,r=b.w-.045;
   b.o=shrineProp('block',b.x,b.z,{w:r,d:r,h:big?1.25:.88,
    tileType:b.fixed?869:b.t===876?867:big?864:b.t,oneWay:!b.fixed});
   if(b.plane===2)b.o.position.y=shrineStep;
   if(!b.fixed)bind(b,big?'Push together':'Push',push,big?2.64:1.49,()=>!b.fixed&&!b.gone&&
    layer(hero.position.x,hero.position.z)===b.plane&&distance(b)<(big?2.64:1.49)&&preferredBlock()===b)
   if(!b.fixed)registerPush(b.o,{width:b.w})
  }
  for(const b of [...walls,...plugs]){
   if(flag(b.f))continue;
   const wall=b.e.type===4;
   b.o=shrineModel('ObjSplitCaveRock',active,b.x,b.z,wall?1.28:.97,wall?1.85:1.04,wall?1.18:.97,height(b.x,b.z));
   b.o.userData.rom=b.e.addr
  }
  for(const b of cracks.values()){
   b.base=height(b.x,b.z)-.23;
   b.o=shrineModel('ObjDungeonCollapseTileLv01',active,b.x,b.z,1.003,.24,1.003,b.base,
    b.i%4*pi/2,0xe5cc98);
   b.o.visible=!cracked(b.x,b.z)
  }
  if(lever){
   const b=lever;
   b.o=shrineProp('lever',b.x,b.z,{rise:.17});b.o.setOpen(flag(b.f)?1:0);
   bind(b,'Pull lever',pull,2.1,()=>!flag(b.f)&&!flag(0x54))
  }
  if(stone){
   stone.o=portalArt.stone(stone.x,stone.z);
   stone.o.position.y=height(stone.x,stone.z);stone.o.scale.y=portalArt.height(id);
   stone.o.rotation.y=pi-(stone.manager.type2&3)*pi/2;
   stone.o.visible=portalReady()
  }
  animate(0)
 }
 // sub_0801A570 checks the three leading cells and counts only
 // clones facing the same side of the same block.
 function preferredBlock(){
  const p=hero.position,u=sin(hero.rotation.y),v=cos(hero.rotation.y),l=layer(p.x,p.z);
  let best,score=-Infinity;
  for(const b of blocks){
   if(b.fixed||b.gone||b.plane!==l)continue;
   const d=distance(b);
   if(d>=(b.w===3?2.64:1.49))continue;
   // The narrow stair of stones in room 34 often puts two neighbouring
   // blocks at equal distance. Choose the visible face Link looks at.
   if(b.w===3&&aligned(b))return b;
   const dot=((b.x-p.x)*u+(b.z-p.z)*v)/Math.max(d,.001);
   // After moving the upper arrow block in 16, the chest is exactly
   // as close as the second block behind Link. Respect his facing.
   if(dot<0&&palaceItems.chests.some(({a})=>a.visible&&withinReach(a)&&
      (a.position.x-p.x)*u+(a.position.z-p.z)*v>0))continue;
   const rank=dot-d*.36;
   if(rank>score){best=b;score=rank}
  }
  return best
 }
 function aligned(b){
  const u=b.x-hero.position.x,v=b.z-hero.position.z,side=abs(u)>abs(v);
  const links=[{dx:0,dz:0},...sanctuary.clones.filter(c=>!c.contact)];
  return [-1,0,1].every(k=>links.some(c=>side?c.dx===0&&abs(v-c.dz-k)<=.5:c.dz===0&&abs(u-c.dx-k)<=.5))
 }
 function* push(b){
  if(tiny||b.fixed||b.gone)return;
  const {x,z,w,t,plane}=b,p=hero.position,u=x-p.x,v=z-p.z;
  const dx=abs(u)>abs(v)?Math.sign(u):0,dz=dx?0:Math.sign(v);
  if(!dx&&!dz||t===865&&dz!==-1||t===866&&dz!==1||(t===867||t===876)&&dx!==-1||t===868&&dx!==1){
   sound('block');return
  }
  const along=dx?v:u,r=(w-1)/2;
  if(w===3&&!aligned(b)){
   sound('block');note('Line up three Links along one face.');return
  }
  let fall=false;
  for(let k=-r;k<=r;k++){
   const a=x+dx*(r+1)+dz*k,f=z+dz*(r+1)+dx*k;
   const code=palace.code(a,f,plane);
   if(a<0||a>=W||f<0||f>=H||!(code===0||w===1&&code>=32&&code<64)||
      !palace.open(a,f)||blocks.some(c=>c!==b&&!c.gone&&c.plane===plane&&at(c,a,f,c.w/2))){
    sound('block');return
   }
   if(code===33||cracked(a,f))fall=true
  }
  const from=p.clone(),endX=dx?x-r*dx:x-Math.round(along),endZ=dz?z-r*dz:z-Math.round(along);
  hero.rotation.y=Math.atan2(dx,dz);cue(hero,'push',null,32/60);sound('lift');
  yield {...wait(32),step(t){
   b.o.position.x=x+dx*t;b.o.position.z=z+dz*t;
   p.x=from.x+(endX-from.x)*t;p.z=from.z+(endZ-from.z)*t
  }};
  b.x+=dx;b.z+=dz;
  if(w===1)b.fixed=true;
  if(fall){
   const y=b.o.position.y;yield {...wait(14),step(t){b.o.position.y=y-2*t*t}};
   b.o.visible=false;b.gone=true
  }
  run.blocks[b.key]=fall?false:[b.x,b.z];
  release(hero);palace.save()
 }
 function updateWires(dt,init=false){
  for(const b of wires)if(!flag(b.output)&&all(b.f)){
   set(b.output);if(!init)sound(3)
  }
  for(const b of delays){
   if(flag(b.output)||!all(b.f))continue;
   const q=run.timers,t=q[b.e.addr]??(init?0:(b.e.type2>>8&255)||30);
   if((q[b.e.addr]=t-dt*60)<=0){set(b.output);if(!init)sound(3)}
  }
 }
 function activeOrb(b){return flag(b.f)||b.e.type===1&&flag(b.output)}
 function hitOrb(b){
  if(b.e.type===1){
   if(activeOrb(b))return;
   set(b.f);run.timers[b.e.addr]=16
  }else set(b.f,!flag(b.f));
  sound('carry');updateWires(0)
 }
 function strike(x,z,radius,kind){
  const bomb=kind==='bomb',pts=[{dx:0,dz:0}];
  if(!bomb)pts.push(...sanctuary.clones.filter(c=>!c.contact));
  for(const b of orbs)if(pts.some(c=>{
   const dx=b.x-x-c.dx,dz=b.z-z-c.dz;
   return hypot(dx,dz)<=radius+.15&&(bomb||abs(height(b.x,b.z)-hero.position.y)<.79)&&
    (kind!=='sword'||dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)>-.57)
  }))hitOrb(b);
  if(!bomb)return;
  let changed=false;
  for(const b of [...walls,...plugs])if(!flag(b.f)&&hypot(x-b.x,z-b.z)<=radius+.56){
   destroy(b);changed=true
  }
  if(changed){bombCaves.remember();palace.save()}
 }
 function arrow(x,z){
  const b=orbs.find(b=>at(b,x,z,.56));
  if(!b)return open(x,z)===false;
  hitOrb(b);return true
 }
 // Only the two low blocks and the gap in the south lip of the
 // crystal alcove permit throws over them. Keep walking collisions.
 function crystalLane(x,z){
  return n===21&&z>=6&&z<7&&x>=26&&x<29&&[869,968].includes(landTypes[index(x,z)])
 }
 function boomerang(p,seen){
  const b=orbs.find(o=>!seen.has(o)&&at(o,p.x,p.z,.56)&&abs(p.y-height(o.x,o.z)-.77)<.55);
  if(!b)return false;
  seen.add(b);hitOrb(b);return true
 }
 function flame(x,z,radius){
  for(const b of torches)if(!flag(b.f)&&hypot(b.x-x,b.z-z)<radius+.33){
   set(b.f);sound('carry');updateWires(0)
  }
 }
 function cracked(x,z){return !!run&&run.cracks[index(x,z)]===0&&layer(x,z)===1}
 function floorTick(dt){
  if(!cracks.size)return;
  // SurfaceAction_7 waits for fifteen ticks on one cracked tile.
  // CrackingGround then owns its own countdown even if Link leaves.
  const p=hero.position,i=index(p.x,p.z),b=cracks.get(i);
  const walking=!tiny&&!palaceMotion.airborne?.()&&layer(p.x,p.z)===1;
  if(last!==i||!walking){last=i;standing=0}
  if(b&&walking&&run.cracks[i]===undefined){
   standing+=dt*60;
   if(standing>=15){run.cracks[i]=21+dt*60;sound('crack')}
  }
  for(const k in run.cracks){
   const m=cracks.get(+k);if(!m||run.cracks[k]===0)continue;
   const v=run.cracks[k]=Math.max(0,run.cracks[k]-dt*60);
   if(!v){m.o.visible=false;sound('crack');burst('stone',m.x,m.base,m.z,.55)}
   else m.o.position.y=m.base+.044*sin(v*1.7)
  }
 }
 function weigh(dt){
  const p=hero.position;
  for(const b of buttons){
   if(!b.e.type&&flag(b.f))continue;
   if(!tiny&&!palaceMotion.airborne?.()&&(at(b,p.x,p.z)||sanctuary.clones.some(c=>!c.contact&&at(b,p.x+c.dx,p.z+c.dz)))||
      palace.potAt(b.x,b.z)||blocks.some(c=>!c.gone&&at(c,b.x,b.z,c.w/2))){
    if(!flag(b.f)){set(b.f);sound('carry')}
    run.timers[b.e.addr]=24
   }else if(flag(b.f)){
    const left=run.timers[b.e.addr]=(run.timers[b.e.addr]||0)-dt*60;
    if(left<=0)set(b.f,false)
   }
  }
 }
 function update(dt){
  floorTick(dt);weigh(dt);updateWires(dt);
  for(const b of orbs)if(b.e.type===1&&!flag(b.output)&&flag(b.f)){
   const remaining=run.timers[b.e.addr]=(run.timers[b.e.addr]||0)-dt*60;
   if(remaining<=0){set(b.f,false);sound('carry')}
  }
  for(const b of bridges)bridgeTick(b,dt)
 }
 function animate(dt){
  for(const b of doors){
   if(!b.o)continue;
   const target=closed(b)?0:1;
   if(b.lift===target)continue;
   b.lift+=Math.sign(target-b.lift)*Math.min(abs(target-b.lift),dt*60/7);
   b.o.visible=b.lift<1;b.o.setOpen(b.lift)
  }
  for(const b of buttons)b.o?.setOpen(+flag(b.f));
  for(const b of orbs)b.o?.setOpen(+activeOrb(b));
  for(const b of posts)if(b.o)b.o.scale.y+=((raised(b)?1:.075)-b.o.scale.y)*Math.min(1,dt*13);
  for(const b of torches)b.o?.setOpen(+flag(b.f));
  for(const b of panels)if(b.lamp)b.lamp.visible=sanctuary.state().lit?.includes(b.i)||sin(time*4)>.02;
  if(stone?.o)stone.o.visible=portalReady()
 }
 // The north door of 13 leads to the isolated south pocket of 11.
 // One bomb can clear both adjacent cracked blocks beyond the two walls.
 function bombSupply(){
  if(n!==11&&n!==13&&n!==14)return;
  const pocket=n===11&&sky.Y()>=112&&sky.X()>=128;
  const needed=Number(!flag(69))+Number(!flag(70))+Number(!flag(67)||!flag(68));
  const short=!flag(53)&&dungeon.road.bombs<needed&&!roadItems.count&&!roadItems.holding;
  if(pocket){
   if(short){
    const drop=itemDrops.loose.find(d=>d.id===93&&d.actor.position.z>=7);
    if(drop)return ['Collect the bombs',drop.actor.position.x*16,drop.actor.position.z*16];
    const skull=palaceEnemies.actors.find(a=>a.hp&&a.id===67&&a.e.type2===93);
    if(skull)return ['Break the east skull for bombs',skull.p.x*16,skull.p.z*16]
   }
   return ['Return south to the Gibdo hall',168,156]
  }
  if(!short)return;
  if(n===13)return ['Go north for bombs',168,4];
  if(n===14&&flag(69))return ['Take the lower opening back for bombs',4,216];
  if(n===11&&flag(70)&&sky.X()>120)return ['Go east to restock bombs',236,88]
 }
 function objective(){
  const supply=bombSupply();if(supply)return supply[0];
  if(n===48)return sky.Y()<124?'Push the broad stone with three Links':'Strike the crystal switches to change the bridges';
  if(n===44&&dungeon.road.remoteBombs&&roadItems.count&&sky.X()<192&&!flag(0x800a))return 'Detonate the Remote Bomb to extend the bridge north';
  if(n===9&&flag(0x8000))return 'Leave south and return to reset the crystal';
  if(n===18&&!flag(128))return 'Follow the lower bridge north for the Piece of Heart';
  if(n===41&&!flag(109))return 'Approach the north wall to face the Wizzrobes';
  if(n===6&&!flag(0x3b))return 'Hold all four buttons with a pot and three Links';
  if(n===26&&!flag(0x52))return 'Split and strike the three crystals together';
  if(n===27&&!flag(0x54))return 'Pull the lever';
  if(n===32&&!flag(0x58))return 'Hit the crystal switch';
  if(n===34&&!flag(0x8004)&&!flag(0x67)||n===35&&!flag(0x69))return 'Hit all four switches at once';
  if(n===39&&!flag(0x6b))return 'Hit the two crystals together';
  if(n===21&&sky.X()>570&&!flag(0x86))return 'Light both torches';
  if(n===21&&sky.Y()>=98&&sky.Y()<192&&sky.X()>408&&sky.X()<464&&!flag(76))return 'Throw a bomb or Boomerang north over the blocks';
  if(n===21&&flag(76)&&!flag(79)&&sky.X()<496)return 'Reach the treasure through the west shutters';
 }
 return {reset,prepare,populate,splitRoom,open,exit,portal,update,animate,strike,arrow,boomerang,crystalLane,flame,cracked,bombSupply,objective}
})();
