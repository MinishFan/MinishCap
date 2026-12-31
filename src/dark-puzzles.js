'use strict';
// USA room properties for the castle interior and exterior. The room bank
// (0x8000) resets on transfer. Permanent doors, key blocks and gates use
// the castle's local flags and never share counters with earlier dungeons.
const darkPuzzles=(()=>{
 const doors=[],buttons=[],orbs=[],posts=[],torches=[],bridges=[],wires=[],delays=[];
 const panels=[],blocks=[],walls=[],plugs=[],jails=[],eyes=[],guns=[];
 const cracks=new Map(),paint=new Map();
 let id,n,run,blockedMask,top,upper,stone,throne,board,volley,last,standing=0;
 const index=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const center=i=>[i%W+.5,Math.floor(i/W)+.5];
 const at=(a,x,z,r=.5)=>x>=a.x-r&&x<a.x+r&&z>=a.z-r&&z<a.z+r;
 const flag=f=>!!darkCastle.flag(f);
 function set(f,value=true){if(flag(f)!==value)darkCastle.set(f,value)}
 function all(f){
  // CheckFlags counts adjacent flags using bits 10..13.
  for(let i=(f>>10)&15;i>=0;i--)if(!flag((f&0xc3ff)+i))return false;
  return true
 }
 const splitRoom=()=>panels.length>0;
 const layer=(x,z)=>darkCastle.layer(x,z);
 const height=(x,z)=>darkCastle.ground(x,z);
 const pos=e=>({x:e.x/16,z:e.y/16,f:e.pointer>>>16,output:e.pointer&65535,e});
 const groupAt=a=>group(active,a.x,height(a.x,a.z),a.z);
 const onFoot=()=>!tiny&&!darkCastle.airborne();
 function reset(){
  for(const list of [doors,buttons,orbs,posts,torches,bridges,wires,delays,panels,blocks,walls,plugs,jails,eyes,guns])list.length=0;
  cracks.clear();paint.clear();
  id=n=top=upper=run=stone=throne=board=volley=last=null;standing=0
 }
 function prepare(key,codes,types,blocked){
  blockedMask=blocked;
  reset();id=key;const m=darkROM.rooms[id];n=m.area===136?m.no:-1;top=types;upper=codes;
  const s=darkCastle.state();
  if(s.puzzles?.room!==id)s.puzzles={room:id,blocks:{},timers:{},cracks:{},bridge:{}};
  run=s.puzzles;
  if(s.escape)return;
  for(const e of darkROM.entities[id]){
   const b=pos(e);
   if(e.kind==='object'){
    switch(e.subtype){
     case 3:buttons.push(b);break;
     case 8:case 57:{
      // The ritual and the subsequent boss cutscenes replace both doors.
      if(n===6&&e.prop!==8&&e.list!==0xeb9f4)break;
      b.boss=e.subtype===57;b.turn=e.type&3;b.kind=e.type>>2&3;
      b.lock=b.boss?b.kind===0:b.kind===2;
      if(e.prop===8)b.trigger=n===6?0x8001:n===20?0:0x8000;
      doors.push(b);break
     }
     case 35:eyes.push(b);break;
     case 51:posts.push(b);break;
     case 95:
      throne=b;b.moved=flag(0x6f)?-1:flag(0x70)?1:0;
      b.x+=2*b.moved;break;
     case 116:stone=b;break;
     case 157:orbs.push(b);break;
     case 177:jails.push(b);break
    }
   }else if(e.kind==='manager'){
    switch(e.subtype){
     case 3:if(stone)stone.manager=e;break;
     case 5:loadBridge(b);break;
     case 17:wires.push(b);break;
     case 35:torches.push(b);break;
     case 43:
      if(b.f&&flag(b.f))break;
      volley=b;
      run.shots??={fire:60,stunned:[],balls:[]};
      for(const a of e.statues)if(a.x<m.w&&a.y<m.h&&a.type<=3){
       guns.push({x:a.x/16,z:a.y/16,i:guns.length,d:a.type,dx:[0,1,0,-1][a.type],dz:[-1,0,1,0][a.type]})
      }
      break;
     case 46:
      // Encounter delays and camera pans belong to their own managers.
      if([8,12,23,24,57].includes(n))delays.push(b);break;
     case 48:
      board=b;b.plane=e.type2&255;b.count=e.type2>>8&255;
      run.paint??={visited:[],failed:false,wait:0};break
    }
   }
  }
  for(const e of darkROM.tileEntities[id]){
   if(e.type!==4&&e.type!==10)continue;
   const b={e,x:e.x/16,z:e.y/16,f:e.flag,i:e.tileY*W+e.tileX};
   if(e.type===10){
    b.key=landTypes[b.i]===870;
    if(!b.key&&dungeon.road.broken?.['dark:'+b.f])set(b.f);
    plugs.push(b);if(flag(b.f))clearStone(b)
   }else{
    if(dungeon.road.broken?.['dark:'+b.f])set(b.f);
    b.left=e.tileX<3;walls.push(b);
    if(flag(b.f))wallTiles(b)
   }
  }
  for(const plane of [1,2]){
   const t=plane===1?landTypes:top,c=plane===1?groundCodes:upper;
   for(let i=0;i<t.length;i++){
    const kind=t[i],[x,z]=center(i);
    if(kind===8)cracks.set(i,{x,z,i,base:0});
    if(kind===789)panels.push({x,z,i,plane});
    if(kind===792&&board&&board.plane===plane)paint.set(i,{x,z,i});
    if(!(kind>=864&&kind<=869||kind===873))continue;
    // 873 is the NW corner. Count the top edge up to 879, as rooms
    // 9 and 18 have four-wide blocks while 51 has just two cells.
    let w=1;
    if(kind===873){while(t[i+w]===882)w++;w++}
    const k=plane+'_'+i,moved=run.blocks[k];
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
  if(board)for(const i of run.paint.visited)if(paint.has(i))(board.plane===2?top:landTypes)[i]=791;
  for(const b of bridges)bridgeCells(b);
  updateWires(0,true)
 }
 function wallTiles(b){
  // BombableWallManager_DestroyWall1/3 on the upper floor. The arch
  // surrounds a one-tile lane. Preserve the lower map underneath it.
  for(let j=0;j<3;j++){
   const i=b.i+(j-1)*W,k=i+(b.left?-1:1);
   top[i]=(b.left?[228,229,231]:[241,242,244])[j];
   top[k]=(b.left?[225,226,227]:[245,246,247])[j];
   upper[i]=upper[k]=j===1?35:15
  }
 }
 function clearStone(b){landTypes[b.i]=b.e.replacement;groundCodes[b.i]=0}
 function destroy(b){
  set(b.f);
  if(b.e.type===10)clearStone(b);else wallTiles(b);
  ((dungeon.road??={}).broken??={})['dark:'+b.f]=true;
  bombCaves.remember();
  b.o.visible=false;
  burst('stone',b.x,height(b.x,b.z)+.49,b.z,1.22);sound(3)
 }
 function loadBridge(b){
  const e=b.e,a=e.type2,dir=a&3,len=(a>>2&15)+1;
  b.slots=[];
  const step=[-W,1,W,-1][dir];
  for(let k=1;k<=len;k++){
   const i=e.x+W*e.y+k*step;
   b.slots.push({i,t:top[i],c:upper[i]})
  }
  b.progress=run.bridge[e.addr]??={count:0,ticks:28};
  bridges.push(b)
 }
 function bridgeCells(b){
  for(const [k,s] of b.slots.entries()){
   const active=k<b.progress.count;
   top[s.i]=active?55:s.t;upper[s.i]=active?0:s.c;
   if(s.o)s.o.visible=active
  }
 }
 function bridgeTick(b,dt){
  const p=b.progress;
  p.ticks-=dt*60;
  if(p.ticks>0)return;
  p.ticks+=8;
  const next=flag(b.f)?Math.min(b.slots.length,p.count+1):Math.max(0,p.count-1);
  if(next!==p.count){p.count=next;bridgeCells(b);sound('carry')}
 }
 function closed(b){
  if(b.trigger&&!flag(b.trigger))return false;
  if(id==='h141_0')return !!run.pastBridge;
  // The door leading back to the bridge closes once Link walks in.
  if(n===5&&b.turn===2)return true;
  if(n===5&&b.turn===0&&run.unlatched)return false;
  if(n===6&&b.turn===2)return !flag(0x8003);
  return !all(b.f)
 }
 function sealed(b,x,z){
  const r=b.boss?1.5:.5;
  const u=b.turn&1?.5:r,v=b.turn&1?r:.5;
  return closed(b)&&x>=b.x-u&&x<b.x+u&&z>=b.z-v&&z<b.z+v
 }
 function open(x,z){
  for(const b of doors)if(sealed(b,x,z))return false;
  for(const b of walls)if(Math.floor(z)===b.e.tileY&&(b.left?x<3:x>=W-3))return flag(b.f);
  if(posts.some(b=>!flag(b.f)&&at(b,x,z))||orbs.some(b=>at(b,x,z))||torches.some(b=>at(b,x,z)))return false;
  if(stone&&at(stone,x,z)||guns.some(b=>!b.gone&&at(b,x,z)))return false;
  if(blocks.some(b=>!b.gone&&at(b,x,z,b.w/2)&&b.plane===layer(x,z)))return false;
  if(throne){
   if(at(throne,x,z,1.5))return false;
   if(throne.moved&&index(x,z)===index(throne.e.x/16,throne.z))return true
  }
  // The two six-cell jail gates lift only the middle pair of bars.
  for(const b of jails)if(abs(z-b.z)<.5&&abs(x-b.x)<3){
   if(!flag(b.f))return false;
   const d=x-b.x;
   if(abs(d)>=1)return false;
   return !maskBar(d,z)
  }
 }
 function maskBar(dx,z){
  return blockedMask(dx<0?107:106,Math.floor((dx+1)*16),Math.floor(z*16),tiny)
 }
 function exit(e,x,y){
  if(throne&&!throne.moved&&e.to==='h136_45')return false;
  if(n===5&&e.to==='h141_0'||n===6&&e.to==='h137_0'&&!flag(0x8003))return false;
  for(const b of walls)if(!flag(b.f)&&e.to==='h136_'+(n+(b.left?-1:1)))return false;
  if(doors.some(b=>sealed(b,x/16,y/16)))return false
 }
 function bind(b,name,fn,reach,check){
  const o=b.o;o.userData.name=name;o.userData.reach=reach;
  if(b.e)o.userData.rom=b.e.addr;
  Object.defineProperty(o.userData,'talk',{get(){return !tiny&&check()?()=>fn(b):undefined}});
  people.push(o)
 }
 function* unlock(b){
  const s=darkCastle.state();
  if(!closed(b))return;
  if(b.boss?!s.bigKey:!s.keys){
   sound('block');note(b.boss?'A Big Key is needed.':'A Small Key is needed.');return
  }
  if(!b.boss)s.keys--;
  face(hero,b.o);set(b.f);sound('lift');
  yield {duration:b.boss?.78:.42,step(t){b.o.setOpen(t)}};
  b.lift=1;b.o.visible=false;darkCastle.save()
 }
 function* releaseKey(b){
  const s=darkCastle.state();
  if(flag(b.f))return;
  if(!s.keys){sound('block');note('A Small Key is needed.');return}
  face(hero,b.o);s.keys--;set(b.f);sound('lift');
  yield {...wait(24),step(t){b.o.scale.y=1-t}};
  clearStone(b);b.o.visible=false;sound(3);darkCastle.save()
 }
 function* shift(b,pull){
  if(!flag(b.f)||b.moved)return;
  const p=hero.position,u=p.x-b.x;
  if(abs(p.z-b.z)>.65||abs(u)<1.5){sound('block');return}
  const dx=Math.sign(u)*(pull?1:-1),x=b.x,from=p.x;
  if(pull&&!darkCastle.open(p.x+2*dx,p.z)){sound('block');return}
  cue(hero,'push');face(hero,b.o);sound('lift');
  yield {...wait(64),step(t){
   p.x=from+dx*2*t;b.o.position.x=x+dx*2*t
  }};
  b.x=x+2*dx;b.moved=dx;set(dx<0?0x6f:0x70);b.stairs.visible=true;
  sound(3);release(hero);darkCastle.save()
 }
 function portal(){
  if(stone&&distance(stone)<2&&onHeroLevel(stone.o.position.y))return {...stone.manager,type:1}
 }
 function populate(){
  if(!run||darkCastle.state().escape)return;
  // The mapped landing is in the shutter. A death can put Link back
  // on that same square after he crossed the threshold on a prior try.
  if(id==='h141_0')run.pastBridge=sky.Y()<doors[0].e.y-8;
  for(const b of doors){
   b.o=shrineProp(b.lock?b.boss?'bossDoor':'lockedDoor':'door',b.x,b.z,
    {w:b.boss?3.04:1.26,h:b.boss?2.36:1.64,turn:b.turn*pi/2});
   b.lift=closed(b)?0:1;b.o.setOpen(b.lift);b.o.visible=!b.lift;b.o.userData.rom=b.e.addr;
   if(b.lock)bind(b,b.boss?'Unlock with the Big Key':'Unlock door',unlock,b.boss?2.16:1.55,()=>closed(b))
  }
  for(const b of jails){
   b.o=groupAt(b);
   for(const dx of [-2,2])shrineModel('ObjKanaletCastleGate',b.o,dx,0,2.05,1.94,.39);
   b.gate=shrineModel('ObjKanaletCastleGate',b.o,0,0,2.04,1.94,.39);
   b.gate.position.y=flag(b.f)?-2:0
  }
  if(throne){
   const b=throne;b.o=groupAt(b);
   b.seat=shrineModel('RoyalSeat',b.o,0,0,2.53,2.5,2.39,.04);
   b.seatX=b.seat.position.x;
   b.shake=flag(b.f)||b.moved?0:32;
   b.stairs=shrineProp('stairs',b.e.x/16,b.z,{turn:pi});b.stairs.visible=!!b.moved;
   // Read the modifier before begin() clears the input table.
   bind(b,'Move throne',()=>shift(b,!!keys.shift),2.61,()=>!b.moved&&!b.shake&&flag(b.f)&&
    abs(hero.position.z-b.z)<=.65&&abs(hero.position.x-b.x)>=1.5);
   b.o.userData.prompt='Push throne';
   registerPush(b.o,{width:3});
   Object.defineProperty(b.o.userData,'alternate',{get(){
    const p=hero.position;
    return darkCastle.open(p.x+2*Math.sign(p.x-b.x),p.z)?'Pull':''
   }})
  }
  for(const b of buttons){
   b.o=shrineProp('switch',b.x,b.z);flameProps.floorSwitch(b.o);b.o.userData.rom=b.e.addr
  }
  for(const b of orbs){
   b.o=groupAt(b);flameProps.pillarSwitch(b.o,false);b.o.userData.rom=b.e.addr
  }
  for(const b of eyes){
   b.o=groupAt(b);
   shrineModel('ObjDungeonOwlStatue',b.o,0,0,.92,1.08,.76,.35);
   b.lamp=shrineModel('ObjBlueQuartz',b.o,0,.39,.39,.42,.3,.86,0,0xffab36,0xfa470e)
  }
  for(const b of posts){
   b.o=groupAt(b);shrineModel('StonePillar',b.o,0,0,.91,1.12,.91,-.085,0,0x93bdde,0x12244d);
   b.o.scale.y=flag(b.f)?.075:1
  }
  for(const b of torches)b.o=shrineProp('torch',b.x,b.z);
  for(const b of bridges){
   for(const s of b.slots){
    const [x,z]=center(s.i);
    s.o=shrineProp('bridge',x,z,{w:1.02,d:.96,h:.18});
    s.o.position.y=shrineStep
   }
   bridgeCells(b)
  }
  for(const b of panels){
   const y=height(b.x,b.z);
   shrineModel('ShrinePlate',active,b.x,b.z,.93,.046,.93,y+.008,0,0x7aff96,0x2d9a51);
   b.lamp=shrineModel('ObjBlueQuartz',active,b.x,b.z,.32,.073,.32,y+.056,.76,0xffffa7,0x99cc33)
  }
  for(const b of paint.values()){
   const y=height(b.x,b.z);
   shrineModel('ShrinePlate',active,b.x,b.z,.98,.054,.98,y+.008,0,0x65b7ff,0x165bd4);
   b.red=shrineModel('ShrinePlate',active,b.x,b.z,.98,.054,.98,y+.022,0,0xe95246,0xb02a23)
  }
  for(const b of blocks){
   const big=b.w>1,r=b.w-.045;
   b.o=shrineProp('block',b.x,b.z,{w:r,d:r,h:big?1.25:.88,
    tileType:b.fixed?869:big?864:b.t,oneWay:!b.fixed&&!big});
   b.o.position.y=b.plane===2?shrineStep:0;
   if(!b.fixed)bind(b,big?'Push together':'Push',push,reach(b),()=>!b.fixed&&!b.gone&&
    layer(hero.position.x,hero.position.z)===b.plane&&preferredBlock()===b)
   if(!b.fixed)registerPush(b.o,{width:b.w})
  }
  for(const b of [...walls,...plugs]){
   if(flag(b.f))continue;
   if(b.key){
    b.o=shrineProp('lockBlock',b.x,b.z);
    bind(b,'Unlock block',releaseKey,1.45,()=>!flag(b.f));continue
   }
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
  if(stone){
   stone.o=portalArt.stone(stone.x,stone.z);
   stone.o.position.y=height(stone.x,stone.z);stone.o.scale.y=portalArt.height(id);
   stone.o.rotation.y=pi-(stone.manager.type2&3)*pi/2
  }
  for(const b of guns){
   b.o=shrineProp('statue',b.x,b.z,{turn:(2-b.d)*pi/2});
   b.muzzle=shrineModel('ObjIronBall',b.o,0,.37,.45,.45,.45,.53,0,0x483a39);
   b.ball=shrineModel('ObjIronBall',active,b.x,b.z,.45,.45,.45,0,0,0xc4bccc,0x572306);
   b.ball.visible=false
  }
  animate(0)
 }
 function reach(b){return b.w===1?1.49:hypot(b.w/2+.92,(b.w-1)/2)+.08}
 function preferredBlock(){
  const p=hero.position,u=sin(hero.rotation.y),v=cos(hero.rotation.y),l=layer(p.x,p.z);
  let best,score=-Infinity;
  for(const b of blocks){
   if(b.fixed||b.gone||b.plane!==l)continue;
   const d=distance(b);
   if(d>=reach(b))continue;
   // The narrow row of stones in room 7 often puts two neighbouring
   // blocks at equal distance. Choose the visible face Link looks at.
   if(b.w>1&&aligned(b))return b;
   const dot=((b.x-p.x)*u+(b.z-p.z)*v)/Math.max(d,.001);
   const rank=dot-d*.36;
   if(rank>score){best=b;score=rank}
  }
  return best
 }
 function aligned(b){
  const u=b.x-hero.position.x,v=b.z-hero.position.z,side=abs(u)>abs(v);
  const links=[{dx:0,dz:0},...sanctuary.clones.filter(c=>!c.contact)];
  for(let i=0;i<b.w;i++){
   const k=i-(b.w-1)/2;
   if(!links.some(c=>side?c.dx===0&&abs(v-c.dz-k)<.5:c.dz===0&&abs(u-c.dx-k)<.5))return false
  }
  return true
 }
 function* push(b){
  if(tiny||b.fixed||b.gone)return;
  const {x,z,w,t,plane}=b,p=hero.position,u=x-p.x,v=z-p.z;
  const dx=abs(u)>abs(v)?Math.sign(u):0,dz=dx?0:Math.sign(v);
  if(!dx&&!dz||t===865&&dz!==-1||t===866&&dz!==1||(t===867||t===876)&&dx!==-1||t===868&&dx!==1){
   sound('block');return
  }
  const r=(w-1)/2;
  if(w>1&&!aligned(b)){
   sound('block');note('Line up '+w+' Links along one face.');return
  }
  let fall=false;
  for(let k=-r;k<=r;k++){
   const a=x+dx*(r+1)+dz*k,f=z+dz*(r+1)+dx*k;
   const code=darkCastle.code(a,f,plane);
   if(a<0||a>=W||f<0||f>=H||!(code===0||w===1&&code>=32&&code<64)||
      !darkCastle.open(a,f)||blocks.some(c=>c!==b&&!c.gone&&c.plane===plane&&at(c,a,f,c.w/2))){
    sound('block');return
   }
   if(code===33||cracked(a,f))fall=true
  }
  const from=p.clone(),endX=dx?x-r*dx:p.x,endZ=dz?z-r*dz:p.z;
  hero.rotation.y=Math.atan2(dx,dz);cue(hero,'push',null,32/60);sound('lift');
  yield {...wait(32),step(t){
   b.o.position.x=x+dx*t;b.o.position.z=z+dz*t;
   p.x=from.x+(endX-from.x)*t;p.z=from.z+(endZ-from.z)*t
  }};
  b.x+=dx;b.z+=dz;sanctuary.sync(0);
  if(w===1)b.fixed=true;
  if(fall){
   const y=b.o.position.y;yield {...wait(14),step(t){b.o.position.y=y-2*t*t}};
   b.o.visible=false;b.gone=true
  }
  run.blocks[b.key]=fall?false:[b.x,b.z];
  release(hero);darkCastle.save()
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
  // The crystals occupy a single cell each. Use the blade's contact
  // distance here, since the wider foliage sweep can reach across a row.
  // The southeast cross has its four crystals exactly 32 pixels from
  // the centre. A charged spin reaches the inner edges without copies.
  const range=orbs.length===4&&!(n===24&&kind==='spin')?Math.min(radius,1.56):radius+.15;
  for(const b of orbs)if(pts.some(c=>{
   const dx=b.x-x-c.dx,dz=b.z-z-c.dz;
   return hypot(dx,dz)<=range&&(bomb||abs(height(b.x,b.z)-hero.position.y)<.79)&&
    (kind!=='sword'||dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)>-.57)
  }))hitOrb(b);
  if(!bomb){
   if(volley)for(const b of guns){
    const ball=run.shots.balls[b.i];
    if(!ball||ball.back)continue;
    // Keep an incoming ball in its firing lane. Only blades and
    // shields in that lane can send it back to the corresponding mouth.
    if(kind==='spin'||kind==='sword')reflect(b,ball,pts,x,z,radius,kind==='spin')
   }
   return
  }
  let changed=false;
  for(const b of [...walls,...plugs])if(!b.key&&!flag(b.f)&&hypot(x-b.x,z-b.z)<=radius+.56){
   destroy(b);changed=true
  }
  if(changed)darkCastle.save()
 }
 function arrow(x,z,dx=sin(hero.rotation.y),dz=cos(hero.rotation.y)){
  const eye=eyes.find(b=>at(b,x,z,.59));
  if(eye){
   if(!flag(eye.f)&&!flag(eye.output)&&dz<-.7){
    set(eye.f);run.timers[eye.e.addr]=(eye.e.type2>>8&255)*2;
    sound('carry');updateWires(0)
   }
   return true
  }
  const b=orbs.find(b=>at(b,x,z,.59));
  if(!b)return open(x,z)===false;
  hitOrb(b);return true
 }
 function flame(x,z,radius){
  for(const b of torches)if(!flag(b.output)&&!flag(b.f)&&hypot(b.x-x,b.z-z)<radius+.33){
   set(b.f);run.timers[b.e.addr]=(b.e.type2>>16&255)*60;
   sound('carry');updateWires(0)
  }
 }
 function cracked(x,z){return !!run&&run.cracks[index(x,z)]===0&&layer(x,z)===1}
 function floorTick(dt){
  if(!cracks.size)return;
  // SurfaceAction_7 waits for fifteen ticks on one cracked tile.
  // CrackingGround then owns its own countdown even if Link leaves.
  const p=hero.position,i=index(p.x,p.z),b=cracks.get(i);
  const walking=onFoot()&&layer(p.x,p.z)===1;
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
   if(onFoot()&&(at(b,p.x,p.z)||sanctuary.clones.some(c=>!c.contact&&at(b,p.x+c.dx,p.z+c.dz)))||
      darkCastle.potAt(b.x,b.z)||blocks.some(c=>!c.gone&&at(c,b.x,b.z,c.w/2))){
    if(!flag(b.f)){set(b.f);sound('carry')}
    run.timers[b.e.addr]=24
   }else if(flag(b.f)){
    const left=run.timers[b.e.addr]=(run.timers[b.e.addr]||0)-dt*60;
    if(left<=0)set(b.f,false)
   }
  }
 }
 function boardTick(dt){
  const q=run.paint,b=board,types=b.plane===2?top:landTypes;
  if(q.wait>0){
   q.wait=Math.max(0,q.wait-dt*60);
   if(q.wait<=32)set(b.output);
   if(!q.wait)sound(3);
   return
  }
  if(flag(b.output))return;
  if(flag(b.f)){
   for(const i of q.visited)types[i]=792;
   q.visited=[];q.failed=false;set(b.f,false)
  }
  const p=hero.position,i=index(p.x,p.z);
  if(i===q.previous||!onFoot())return;
  q.previous=i;
  if(!paint.has(i)||q.failed||layer()!==b.plane)return;
  if(types[i]===791){q.failed=true;sound('block');return}
  types[i]=791;q.visited.push(i);sound('carry');
  if(q.visited.length===b.count)q.wait=64
 }
 function reflect(b,a,links,x,z,range,spin){
  if(a.back||!spin&&b.dx*sin(hero.rotation.y)+b.dz*cos(hero.rotation.y)>-.55)return;
  for(const c of links){
   const u=x+c.dx-a.x,v=z+c.dz-a.z;
   if(abs(u*b.dz-v*b.dx)>.51||u*b.dx+v*b.dz<-.3||hypot(u,v)>range)continue;
   a.back=true;sound('carry');break
  }
 }
 function gunTick(dt){
  const q=run.shots,step=dt*60;
  if(q.done){
   q.done-=step;
   if(q.done<=0){set(volley.f);volley=null}
   return
  }
  q.fire-=step;
  const fire=q.fire<=0;
  if(fire)q.fire+=180;
  const points=[{dx:0,dz:0},...sanctuary.clones.filter(c=>!c.contact)];
  const p=hero.position;
  for(const b of guns){
   const i=b.i;
   if(q.stunned[i]>0)q.stunned[i]=Math.max(0,q.stunned[i]-step);
   // ProjectileDefinition_1B uses 0x200 Q8.8 outbound, 0x280 on return.
   if(fire&&!q.stunned[i]){
    q.balls[i]={x:b.x+.75*b.dx,z:b.z+.75*b.dz+(b.dx?.125:0),back:false};
    if(!i)sound('lift')
   }
   const a=q.balls[i];
   if(!a)continue;
   const speed=step*(a.back?-2.5:2)/16;
   a.x+=b.dx*speed;a.z+=b.dz*speed;
   const d=(a.x-b.x)*b.dx+(a.z-b.z)*b.dz;
   if(a.back&&d<=.51){
    q.balls[i]=null;q.stunned[i]=45;
    burst('stone',b.x,b.o.position.y+.55,b.z,.88);sound('crack');continue
   }
   if(a.x<0||a.x>=W||a.z<0||a.z>=H||darkCastle.code(a.x,a.z)===15&&n>=0){
    q.balls[i]=null;continue
   }
   if(a.back||darkCastle.airborne()&&n>=0)continue;
   if(darkCastle.shielding())reflect(b,a,points,p.x,p.z,1,false);
   if(!a.back&&(slash>0||roadItems.spinning))reflect(b,a,points,p.x,p.z,1.42,roadItems.spinning);
   if(!a.back&&points.some(c=>hypot(a.x-p.x-c.dx,a.z-p.z-c.dz)<.53)){
    q.balls[i]=null;
    if(hypot(a.x-p.x,a.z-p.z)<.53)darkCastle.hurt();
    else sanctuary.dispel()
   }
  }
  // All four 30-frame stun windows must overlap. A lone hit is
  // followed by a 15-frame recovery flash before firing resumes.
  if(volley.f&&guns.length===4&&guns.every(b=>q.stunned[b.i]>15)){
   q.done=8;sound(3);q.balls=[];
   for(const b of guns)b.gone=true
  }
 }
 function update(dt){
  if(!run||darkCastle.state().escape)return;
  // ObjectBlockingStairs_Action1, sub_080932A8. Only the seat shakes,
  // keeping its interaction, collision and hidden stair fixed in place.
  if(throne?.shake&&flag(throne.f)){
   throne.shake=Math.max(0,throne.shake-dt*60);
   throne.seat.position.x=throne.seatX+[0,1,0,-1][Math.ceil(throne.shake)&3]/16
  }
  if(id==='h141_0'&&!run.pastBridge&&sky.Y()<doors[0].e.y-8){
   run.pastBridge=true;sound('block')
  }
  floorTick(dt);weigh(dt);
  // BossDoor_Action6 advances once. Releasing the four buttons as
  // the formation walks away cannot bring the shutter down again.
  if(n===5&&!run.unlatched&&all(0x8c00)){run.unlatched=true;sound(3)}
  if(board)boardTick(dt);
  if(volley)gunTick(dt);
  updateWires(dt);
  for(const b of [...orbs,...torches,...eyes])if(!flag(b.output)&&flag(b.f)){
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
   b.lift+=Math.sign(target-b.lift)*Math.min(abs(target-b.lift),dt*60/(b.boss?12:7));
   b.o.visible=b.lift<1;b.o.setOpen(b.lift)
  }
  for(const b of jails)if(b.gate&&flag(b.f))b.gate.position.y=Math.max(-2,b.gate.position.y-dt*5);
  for(const b of buttons)b.o?.setOpen(+flag(b.f));
  for(const b of orbs)b.o?.setOpen(+activeOrb(b));
  for(const b of eyes)if(b.lamp)b.lamp.visible=!flag(b.f)&&!flag(b.output);
  for(const b of posts)if(b.o)b.o.scale.y+=((flag(b.f)?.075:1)-b.o.scale.y)*Math.min(1,dt*13);
  for(const b of torches)b.o?.setOpen(+(flag(b.f)||flag(b.output)));
  for(const b of panels)if(b.lamp)b.lamp.visible=sanctuary.state().lit?.includes(b.i)||sin(time*4)>.02;
  for(const b of paint.values())if(b.red)b.red.visible=run.paint.visited.includes(b.i);
  for(const b of guns)if(b.o){
   const q=run.shots,a=q.balls[b.i],timer=q.stunned[b.i];
   b.o.visible=!b.gone&&(!timer||timer<=15&&(timer|0)%2===0);
   b.ball.visible=!!a;
   if(a)b.ball.position.set(a.x,b.o.position.y+.37,a.z)
  }
 }
 function objective(){
  if(!run||darkCastle.state().escape)return;
  if(board&&!flag(n===22?0x57:0x60)){
   if(run.paint.failed)return 'Step on the button to reset the tiles';
   return 'Step on each blue tile just once'
  }
  if(n===57&&!flag(0x81))return 'Grow in the cell and step on the button';
  if(n===31&&throne&&flag(0x5e)){
   if(!flag(0x5f))return 'Open the Compass chest east of the throne';
   if(!throne.moved)return 'Move the throne from either side'
  }
  if(n===8&&!flag(0x80))return 'Shoot the four eyes before they reopen';
  if(n===12&&!flag(0x4a))return 'Light all eight torches';
  if(n===5&&!all(0x8c00))return 'Press the four switches together';
  if(n===39&&!flag(0x64))return 'Guide four Links to the buttons';
  if((n===38||n===52)&&volley)return 'Return all four cannonballs at once';
  if((n===23&&!flag(0x58))||(n===24&&!flag(0x5a)))return 'Hit all four crystals together';
  if(n===9&&!flag(0x43))return plugs.some(b=>!flag(b.f))?'Open all four key blocks':'Push the broad stone with four Links'
 }
 return {reset,prepare,populate,splitRoom,open,exit,portal,update,animate,strike,arrow,flame,cracked,objective}
})();
