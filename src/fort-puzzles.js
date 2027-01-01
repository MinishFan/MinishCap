'use strict';
// The sensor blades in the Fortress and the library caves share one
// attack. Keep the LA material palette separate from hit positions.
const bladeTraps=(()=>{
 const ramps=new WeakMap();
 function signal(o){
  const surfaces=[];
  o.traverse(m=>{
   if(!m.isMesh)return;
   const base=m.material;
   if(!ramps.has(base)){
    const palette=[base];
    for(let i=1;i<=8;i++){
     const mat=base.clone();
     mat.emissive.setHex(0xff7c20);mat.emissiveIntensity=i/16;
     palette.push(mat)
    }
    ramps.set(base,palette)
   }
   surfaces.push({m,palette:ramps.get(base)})
  });
  return amount=>{
   const level=Math.max(0,Math.min(8,Math.round(amount*8)));
   for(const {m,palette} of surfaces)m.material=palette[level]
  }
 }
 // SensorBladeTrap, USA 0xCD3D4 and 0xCD3DC. The two halves of
 // the record give independent travel limits in pixels.
 function sensor(e,dt){
  const a=e.actor,rig=e.blade||a,p=a.position,h=hero.position,dx=h.x-p.x,dz=h.z-p.z;
  if(e.phase==='idle'&&Math.min(abs(dx),abs(dz))<=14/16&&onHeroLevel(p.y-.04)){
   const across=abs(dx)>abs(dz);
   e.u=across?Math.sign(dx):0;e.v=across?0:Math.sign(dz)||1;
   const range=across?e.record.pointer&65535:e.record.pointer>>>16;
   if(range&&valid(p.x+e.u*.75,p.z+e.v*.75)){
    e.range=range/16;e.phase='attack';a.rotation.y=Math.atan2(e.u,e.v);
    cue(rig,'attack_st','attack')
   }
  }
  if(e.phase==='attack'){
   const speed=(0x100+0x80*e.record.type)*60/4096;
   const step=Math.min(speed*dt,e.range),x=p.x+e.u*step,z=p.z+e.v*step;
   const clear=valid(x,z)&&abs(groundHeight(x,z)-p.y)<.58;
   if(clear){p.x=x;p.z=z;e.range-=step}
   e.glow(.38+.62*Math.max(0,1-e.range/1.2));
   if(!clear||e.range<=0){
    e.phase='return';a.rotation.y+=pi;cue(rig,'attack_ed','wait');e.glow(1);
    return true
   }
  }else if(e.phase==='return'){
   const step=0xc0*60/4096*dt;
   e.glow(0);
   if(hypot(p.x-e.x,p.z-e.z)<=step){p.x=e.x;p.z=e.z;e.phase='idle';release(rig)}
   else{p.x-=e.u*step;p.z-=e.v*step}
  }
  return false
 }
 // Static assets have a floor origin. Spin the mesh around its axle
 // without displacing either endpoint or the projectile hitbox.
 function axle(o,horizontal){
  const radius=cache.ObjRollingSpike.size.y/2;
  o.children[0].position.y=-radius;
  o.scale.y=o.scale.z=.95;o.rotation.order='YXZ';o.rotation.y=horizontal?0:pi/2;
  return radius*o.scale.y
 }
 function touchesRoller(q,half,horizontal){
  // 0xFD4C8, 0xFD4D0 and 0xFD4F8. Three pixels across the axle.
  // gPlayerHitbox and the Minish box are offset towards the north.
  const h=hero.position,r=tiny?2:6;
  const dx=abs(q.x*16-Math.floor(h.x*16)),dz=abs(q.z*16-Math.floor(h.z*16)+(tiny?1:3));
  return dx<=(horizontal?half*16:3)+r&&dz<=(horizontal?3:half*16)+r
 }
 return {signal,sensor,axle,touchesRoller}
})();
// Fortress of Winds. Flags are the area-local USA numbers. The 0x8000
// room flags (plates, moving bridges and battle triggers) are separate.
const fortPuzzles=(()=>{
 const state=()=>dungeon.fort??={};
 const flag=n=>!!state().flags?.[n];
 const set=n=>(state().flags??={})[n]=true;
 const pos=e=>[e.x/16,e.y/16];
 const high=e=>e.pointer>>>16,low=e=>e.pointer&65535;
 const ground=(x,z)=>fortRoute.ground(x,z);
 const boxes=[],buttons=[],gates=[],stones=[],eyes=[],jars=[],spikes=[],platforms=[],bridges=[],
  pickups=[],portals=[],levers=[];
 const fight={fort0:27,fort16:39,fort19:42,fort23:48,fort35:66};
 const timers=[[31,32,30],[35,36,30],[45,43,30],[72,39,60],[73,48,60],[101,99,30]];
 const moveFlags={fort0:26,fort2:30,fort20:43};
 let region,wall,clock,waitFight,pitBridge,shelter;
 function reset(){
  for(const a of [boxes,buttons,gates,stones,eyes,jars,spikes,platforms,bridges,pickups,portals,levers])a.length=0;
  region=wall=shelter=null;clock=waitFight=pitBridge=0
 }
 function floor(x,y,t=11){
  const i=x+y*W;landTypes[i]=t;groundCodes[i]=0
 }
 function opened(e){
  return flag(e.paramA)||!!dungeon.road.broken?.[e.addr]
 }
 function passage(e){
  const x=e.paramC>>4,y=e.paramD>>4;
  for(let i=y-1;i<=y;i++)floor(x,i,157)
 }
 function tiles(id){
  const f=state();
  f.flags??={};f.keys??=0;f.engaged??={};f.moves??={};f.delay??={};
  // An extra push can seal the one-tile lane in the western chamber.
  // Reload keeps the current attempt, leaving the room resets it. The
  // lever, key and independent red shortcut on the east remain permanent.
  if(id!=='fort4'&&!flag(36)){
   delete f.moves['fort4:523'];delete f.moves['fort4:653']
  }
  // The collision on a movable stone travels with its actor. Leaving a
  // second solid tile at the original cell would block both push routes.
  for(const b of fortROM.changes[id]?.blocks||[]){
   const w=b.type===873?2:1;
   for(let j=0;j<w;j++)for(let i=0;i<w;i++)floor(b.x+i,b.y+j)
  }
  for(const e of fortROM.tileEntities[id]||[]){
   if(e.type===4&&opened(e)){set(e.paramA);passage(e)}
   if(e.type===2&&flag(e.paramA))landTypes[(e.paramC&63)+(e.paramC>>6)*W]=116
  }
 }
 function point(name,o,talk){
  const p=o.position,a=roadPoint(name,p.x*16,p.z*16,talk);
  a.position.copy(p);return a
 }
 function buildChest(e){
  const big=e.type===3,x=big?e.paramC/16:(e.paramC&63)+.5,z=big?e.paramD/16:(e.paramC>>6)+.5;
  const o=shrineProp(big?'bigChest':'chest',x,z,{open:flag(e.paramA)});
  o.userData.rom=e.addr;
  const b={o,e,need:({28:27,62:60,67:66,93:92})[e.paramA],big};
  if(!flag(e.paramA))b.point=point('Open chest',o,()=>takeChest(b));
  boxes.push(b)
 }
 function* takeChest({o,e,point:a,big}){
  if(!o.visible||flag(e.paramA)||tiny)return;
  a.visible=false;face(hero,o);sound(3);
  yield {duration:.42,step(t){o.setOpen(t)}};
  const f=state(),id=e.paramB&255,v=e.paramB>>8;
  if(!big)landTypes[(e.paramC&63)+(e.paramC>>6)*W]=116;
  set(e.paramA);
  if(id===63)yield* reward(63,v);
  if(id===92)yield* townFusion.chestPiece(v);
  if(id===88){
   creditRupees(100);
   yield* item(id,'ItemRupeeSilver')
  }
  if(id===19){f.mitts=true;set(95);yield* item(id,'ItemMoleMitts');fortRoute.milestone(97)}
  if(id===80){f.map=true;yield* item(id,'ItemDungeonMap')}
  if(id===81){f.compass=true;yield* item(id,'ItemCompass')}
  if(id===82){f.bigKey=true;yield* item(id,'ItemNightmareKey');fortRoute.milestone(98)}
  journeyGoal()
 }
 function buildPickup(e){
  const key=e.kind==='manager',taken=key?low(e):high(e);
  if(flag(taken))return;
  const [x,z]=pos(e),y=ground(x,z)+.16;
  const model={83:'ItemSmallKey',84:'ItemRupeeGreen',85:'ItemRupeeBlue',87:'ItemRupeePurple',99:'ItemHeartPiece'}[e.type];
  if(!model)return;
  const o=asset(model,active,x,z,e.type===99?.72:.58,y);
  o.userData.rom=e.addr;
  const a={o,e,y,taken,need:key&&high(e),age:0};
  pickups.push(a);
  if(!key&&[84,85,87].includes(e.type))itemDrops.trackPickup(o,y-.16,()=>claim(a),()=>!flag(taken))
 }
 function* take({e}){
  if(e.type===99)yield* reward(99);
  else{
   state().keys++;yield* item(83,'ItemSmallKey');fortRoute.milestone(95)
  }
  journeyGoal()
 }
 function buildDoor(e,conditional=false){
  const [x,z]=pos(e),boss=e.subtype===57,lock=boss||(e.type&12)===8;
  const n=high(e)||low(e),side=e.type&1;
  const o=shrineProp(boss?'bossDoor':lock?'lockedDoor':'door',x,z,{turn:side?pi/2:0});
  const d={e,o,n,side,boss,lock,conditional,open:flag(n)};
  o.setOpen(+d.open);o.userData.rom=e.addr;
  if(lock&&!d.open)d.point=point(boss?'Unlock the boss door':'Unlock door',o,()=>unlock(d));
  gates.push(d)
 }
 function* unlock(d){
  const f=state();
  if(d.open||tiny||flag(d.n))return;
  if(d.boss?!f.bigKey:!f.keys){sound('block');note(d.boss?'A Big Key is needed.':'A Small Key is needed.');return}
  if(d.boss)f.bigKey=false;else f.keys--;
  face(hero,d.o);sound('lift');set(d.n);
  yield {duration:.42,step(t){d.o.setOpen(t)}};
  sync();
  if([54,55].includes(d.n))fortRoute.milestone(96);
  journeyGoal()
 }
 function canExit(e){
  if(room==='fort24'&&e.to==='fortOuter3')return flag(52);
  const p=hero.position;
  return !gates.some(d=>!d.open&&(d.side?abs(p.z-d.o.position.z)<1.1&&abs(p.x-d.o.position.x)<3:
    abs(p.x-d.o.position.x)<(d.boss?1.57:1)&&abs(p.z-d.o.position.z)<2.7))
 }
 function buildLever(e){
  const [x,z]=pos(e),n=room==='fort2'?32:room==='fort4'?36:room==='fort29'?(high(e)&1?60:59):0;
  const o=shrineProp('lever',x,z,{turn:e.type2&2?pi:0,open:flag(n)});
  const a={e,o,n};a.point=point('Pull lever',o,()=>pull(a));
  levers.push(a)
 }
 function* pull({o,n}){
  if(tiny||flag(n))return;
  if(n===32&&fortRoute.living(42)){sound('block');note('Clear the Armos guarding the lever.');return}
  face(hero,o);cue(hero,'push',null,.65);sound('lift');
  yield {duration:.65,step(t){o.setOpen(t)}};
  if(n)set(n);else pitBridge=480;
  if(n===32||n===36){
   const e=fortROM.entities[room].find(e=>e.kind==='manager'&&e.subtype===15);
   const [x,z]=pos(e),k=asset('ItemSmallKey',active,x,z,.71,ground(x,z)+3);
   aim=k;sound(3);
   yield {duration:.84,step(t){k.position.y=3-5*t*t;k.rotation.y=t*4*pi}};
   aim=null;k.removeFromParent()
  }
  sync();journeyGoal()
 }
 function buildEye(e){
  const [x,z]=pos(e),o=group(active,x,ground(x,z)+.35,z);
  // The wall mount follows the normal encoded by the eye's direction.
  o.rotation.y=-e.type*pi/2;
  shrineModel('ObjPedestal',o,0,0,1.36,.22,1.36,.56,0,0xb58d62).rotation.x=pi/2;
  const iris=group(o,0,.51,.24);iris.rotation.x=pi/2;
  flameProps.pillarSwitch(iris,false);
  o.userData.rom=e.addr;eyes.push({e,o,iris,n:low(e),timer:0})
 }
 function arrow(x,z,y=hero.position.y+.83){
  const a=eyes.find(a=>!flag(a.n)&&abs(y-a.o.position.y-.51)<.55&&hypot(x-a.o.position.x,z-a.o.position.z)<.87);
  if(!a)return false;
  a.timer=(a.e.type2>>8)||Infinity;a.iris.setOpen(1);sound(3);
  if(eyes.every(b=>b.n!==a.n||b.timer>0)){
   set(a.n);sync();journeyGoal()
  }
  return true
 }
 // A paired eye counts only while its timer is running. The marker must
 // switch back if the first eye closes before the next arrow lands.
 function nextEye(n){
  const eye=eyes.find(a=>a.n===n&&a.timer<=0&&!flag(n));
  if(eye)return [eye.e.x,eye.e.y]
 }
 // Either order of the split panels is valid. Find the free plate for
 // Link's feet by testing where the copy would stand in that formation.
 function pairTarget(){
  const c=sanctuary.clone;
  if(!c||!moveFlags[room]||flag(moveFlags[room]))return;
  const free=buttons.filter(b=>!stones.some(s=>inside(s.o.position.x,s.o.position.z,b.o,.45)));
  const b=free.find(a=>free.some(q=>q.e.x===a.e.x+16*c.dx&&q.e.y===a.e.y+16*c.dz));
  if(b)return [b.e.x,b.e.y]
 }
 function buildWall(e){
  const x=e.paramC/16,z=e.paramD/16;
  const y=ground(x,z);
  // Of the six tiles in this recess, only the centre lane opens. Leave
  // stone jambs on the four flanking cells even on a previously blown wall.
  for(const d of [-1,1]){
   shrineModel('StoneWall',active,x+d,z-.5,1.02,1.32,2,y,0,0xffe0a7,0x372315);
   shrineModel('StoneWall',active,x+d,z-.5,1.04,.21,2.03,y+1.29,0,0xffc97c,0x44301b)
  }
  if(opened(e))return;
  const o=shrineModel('ObjSplitCaveRock',active,x,z,1.25,1.43,1.07,y,0,0xe4c89e);
  o.userData.rom=e.addr;wall={e,o,x,z}
 }
 function blast(x,z,radius=2){
  if(!wall||hypot(wall.x-x,wall.z-z)>radius+.41)return false;
  const {e,o}=wall;wall=null;
  dungeon.road.broken[e.addr]=true;bombCaves.remember();
  burst('stone',e.paramC/16,o.position.y+.42,e.paramD/16,1.44);
  set(e.paramA);passage(e);o.removeFromParent();journeyGoal();return true
 }
 function buildJar(e){
  if(high(e)&&flag(high(e)))return;
  const o=fixture('pot',...pos(e),e);o.fortJar=true;placeJar(o);jars.push(o)
 }
 function strike(x,z,radius,radial=false){
  let hit=false;
  for(const o of jars){
   const p=o.position,dx=p.x-x,dz=p.z-z;
   if(!o.solid||!o.visible||hypot(dx,dz)>radius||abs(ground(x,z)-p.y)>.54||!radial&&dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)<-.16)continue;
   breakJar(o,p.x,p.y,p.z,true);hit=true
  }
  return hit
 }
 function jarBreak(o,x,z){
  const e=o.record;
  if(!e.type||high(e)&&flag(high(e)))return;
  itemDrops.spawn(e.type,x,z);
  if(high(e))set(high(e))
 }
 function buildPortal(e){
  const [x,z]=pos(e),o=portalArt.stone(x,z);
  o.position.y=ground(x,z);o.scale.y=portalArt.height(room);
  const m=fortROM.entities[room].find(r=>r.kind==='manager'&&r.subtype===3&&r.x===e.x&&r.y===e.y);
  const dir=m.type2&3;o.rotation.y=pi-dir*pi/2;
  portals.push({o,e:{...m,type:1},need:high(e)===65535?0:high(e)})
 }
 function portal(){
  return portals.find(({o})=>o.visible&&distance(o.position)<1.9&&onHeroLevel(o.position.y))?.e
 }
 function buildStone(e,statue=false){
  const w=e.type===873?2:1,slot=room+':'+(statue?e.addr:e.x+64*e.y);
  if(stones.some(b=>b.slot===slot))return; // One stone on both planes in the Big Key room.
  const [x,z]=state().moves[slot]||(statue?pos(e):[e.x+w/2,e.y+w/2]);
  const o=shrineProp(statue?'statue':'block',x,z,{w:w-.04,h:w===2?1.13:statue?1.25:.84,d:w-.04,
    tileType:e.type,oneWay:w===1});
  const s={e,w,o,statue,slot};
  // begin() clears the input table before the first generator step.
  s.point=point(statue?'Push or pull':'Push',o,()=>push(s,keys.shift));
  registerPush(s.point,{width:w,action:()=>push(s,false,true)});
  if(statue){
   s.point.kind='statue';s.point.userData.prompt='Push statue';s.point.userData.alternate='Pull'
  }else if(w===2)s.point.userData.prompt='Push together';
  stones.push(s)
 }
 const inside=(x,z,o,w,d=w)=>abs(o.position.x-x)<w&&abs(o.position.z-z)<d;
 function blocked(x,z,ignore){
  const pad=tiny?.08:.18;
  for(const s of stones)if(ignore!==s&&inside(x,z,s.o,s.w*.5+pad))return true;
  for(const {o} of portals)if(o.visible&&inside(x,z,o,.5+pad))return true;
  for(const {o,big} of boxes)if(o.visible&&inside(x,z,o,(big?.83:.44)+pad,(big?.58:.41)+pad))return true;
  for(const {o,open,boss,side} of gates)if(!open&&inside(x,z,o,side?.43+pad:boss?1.63:.93,side?.93:.43+pad))return true;
  for(const o of jars)if(o!==ignore&&o.visible&&o.solid&&inside(x,z,o,.4+pad))return true;
  return false
 }
 function canSeat(s,dx,dz){
  const p=s.o.position;
  for(let i=0;i<s.w;i++){
   const offset=i-(s.w-1)/2;
   const x=p.x+dx*(s.w+1)/2+dz*offset,z=p.z+dz*(s.w+1)/2+dx*offset,j=(x|0)+(z|0)*W;
   if(groundCodes[j]===15||[145,146,157,961,980,1227].includes(landTypes[j])||
    landTypes[j]>=803&&landTypes[j]<=817||blocked(x,z,s))return false
  }
  return true
 }
 function* push(s,pullBack,forwardOnly=false){
  if(tiny)return;
  const p=hero.position,q=s.o.position,orig=q.clone(),start=p.clone(),mode=s.e.type;
  const ax=q.x-p.x,az=q.z-p.z,ux=abs(ax)>abs(az)?Math.sign(ax):0,uz=ux?0:Math.sign(az);
  if(s.w===2){
   // A broad stone needs the two neighbouring cells along its face.
   const c=sanctuary.clone;
   if(!c||c.contact||abs(ux*c.dx+uz*c.dz)>.01||abs(c.dx+c.dz)!==1||
      abs(ux*(az-c.dz/2)+uz*(ax-c.dx/2))>.51){
    sound('block');note('Push together with a second Link.');return
   }
  }
  if(mode===865&&!ux||mode===866&&!uz||mode===867&&ux!==-1||mode===868&&ux!==1){sound('block');return}
  const pull=s.statue&&(pullBack||!forwardOnly&&!canSeat(s,ux,uz)),dx=pull?-ux:ux,dz=pull?-uz:uz;
  if(!canSeat(s,dx,dz)||pull&&!valid(q.x+dx*2,q.z+dz*2)){sound('block');return}
  const gap=(s.w+1)/2;
  const tx=ux?q.x+dx-ux*gap:s.w===1?q.x:p.x,tz=uz?q.z+dz-uz*gap:s.w===1?q.z:p.z;
  face(hero,s.o);cue(hero,'push',null,.37);sound('lift');
  yield {duration:.36,step(t){
   q.x=orig.x+dx*t;q.z=orig.z+dz*t;p.x=start.x+(tx-start.x)*t;p.z=start.z+(tz-start.z)*t;
   s.point.position.copy(q)
  }};
  state().moves[s.slot]=[q.x,q.z];
  if(room==='fort4'&&s.e.x+64*s.e.y===282)set(37);
  weigh();sync();journeyGoal()
 }
 function weigh(){
  const p=hero.position,c=sanctuary.clone;
  let pressed=0;
  for(const b of buttons){
   const {e,o}=b;
   // button.c sub_08081D74 uses the same 5x6 pixel radii for the
   // original and each clone. Minish Link alone cannot depress a plate.
   const held=!tiny&&inside(p.x,p.z,o,5/16,6/16)&&onHeroLevel(o.position.y)||
     c&&!c.contact&&inside(p.x+c.dx,p.z+c.dz,o,5/16,6/16)&&abs(ground(p.x+c.dx,p.z+c.dz)-o.position.y)<.55||
     stones.some(s=>inside(s.o.position.x,s.o.position.z,o,.45)&&abs(s.o.position.y-o.position.y)<.55);
   const down=!!held||!e.type&&flag(high(e));
   if(down)pressed++;
   if(down===b.down)continue;
   if(down&&!e.type&&!flag(high(e))){set(high(e));sound(3);journeyGoal()}
   b.down=down;o.setOpen(+down)
  }
  const n=moveFlags[room];
  if(n&&!flag(n)&&pressed===buttons.length&&pressed){
   set(n);sound(3);sanctuary.dispel();
   if(room==='fort0')roadStart=retry()??roadStart;
   journeyGoal()
  }
 }
 function buildBridge(e){
  const dir=e.type2&3,dx=[0,1,0,-1][dir],dz=[-1,0,1,0][dir],len=((e.type2>>2)&15)+1;
  const b={e,dx,dz,age:28,parts:[],count:0};
  // BridgeManager advances *before* writing the first tile.
  for(let j=1;j<=len;j++){
   const x=e.x+dx*j+.5,z=e.y+dz*j+.5,i=(z|0)*W+(x|0);
   const o=shrineProp('bridge',x,z,{w:dx?1.04:.99,d:dx?.99:1.04});
   o.visible=false;b.parts.push({i,o,t:landTypes[i],code:groundCodes[i]})
  }
  bridges.push(b);
  if(flag(high(e)))while(b.count<len)extend(b,true)
 }
 function extend(b,add){
  const {i,o,t,code}=b.parts[add?b.count++:--b.count];
  landTypes[i]=add?(b.dx?55:54):t;groundCodes[i]=add?0:code;o.visible=add
 }
 function bridgeTime(dt){
  for(const b of bridges){
   const need=high(b.e)===32768?pitBridge>0:flag(high(b.e));
   b.age-=dt*60;
   while(b.age<=0){
    b.age+=8;
    if(need?b.count<b.parts.length:b.count>0){extend(b,need);sound(3)}
   }
  }
  if(pitBridge>0&&(pitBridge-=dt*60)<=0)levers[0].o.setOpen(0)
 }
 function buildTrap(e){
  const [x,z]=pos(e),sensor=e.subtype===31,platform=e.kind==='object';
  if(e.kind==='projectile'){
   // spikedRollers.c offsets the pivot by 32 pixels for type 3.
   // The projectile carries its own signed travel and 8.8 speed.
   const half=(e.type+1)/2,y=ground(x,z+half);
   const o=asset('ObjRollingSpike',active,x,z+half,-2*half,y+.44);
   const radius=bladeTraps.axle(o,false);
   o.userData.rom=e.addr;
   spikes.push({e,o,x,y,half,radius,dx:(e.pointer<<16>>16)/16,speed:high(e)/4096,age:0,glow:bladeTraps.signal(o)});
   return
  }
  const path=fortROM.paths[room][platform?e.type2:e.type];
  const w=platform?(e.type===3?2.98:1.98):1.17,h=ground(x,z);
  const o=group(active,x,h,z);o.userData.rom=e.addr;
  if(platform){
   shrineModel('ObjHeavyRock',o,0,0,w,.32,w,-.31,0,0xcac6a5);
   shrineModel('ObjFloorTipTurtle',o,0,0,w*.95,.09,w*.95,-.04,0,0xffdb94);
  }else{
   const blade=shrineModel('ObjBladeTrap',o,0,0,w,.72,w,.04);
   if(sensor){
    spikes.push({o,sensor,actor:o,blade,record:e,x,z,phase:'idle',glow:bladeTraps.signal(blade)});
    return
   }
  }
  (platform?platforms:spikes).push({e,o,w,platform,path,x,z,index:0,left:path?.[0].frames,
   glow:platform?null:bladeTraps.signal(o)})
 }
 function track(a,frames){
  if(!a.path)return;
  const p=a.o.position;
  let arrived=false;
  while(frames>0){
   const seg=a.path[a.index],f=Math.min(frames,a.left),len=f*seg.speed/4096,ang=pi*seg.direction/16;
   if(!(seg.direction&128)){p.x+=sin(ang)*len;p.z-=cos(ang)*len}
   frames-=f;a.left-=f;
   if(a.left<=0){
    arrived=!(seg.direction&128);
    a.index=(a.index+1)%a.path.length;a.left=a.path[a.index].frames
   }
  }
  if(!a.platform)a.glow(arrived?1:a.path[a.index].direction&128?0:1-a.left/10);
  return arrived
 }
 // floatingPlatform.c gUnk_08120658, types 2 and 3. The extra eight
 // pixels on each side of the latter let it dock at both ends of fort18.
 const aboard=(a,x,z)=>inside(x,z,a.o,(a.e.type===3?26:18)/16);
 function riding(x,z){
  return platforms.some(a=>aboard(a,x,z))||bridges.some(b=>b.parts.some(k=>k.o.visible&&inside(x,z,k.o,.55)))
 }
 // Keep the rollers moving while Link waits below the floor. The normal
 // input and tap path can both lead him out, even after a save in a hole.
 function cover(p,dt){
  if(tiny||room!=='fort20')return false;
  const i=(p.x|0)+(p.z|0)*W;
  const floor=ground(p.x,p.z)+.04;
  if(landTypes[i]===114&&!rolling&&!wildRoute.dashing){
   if(!shelter||shelter.hop){shelter={depth:0};cue(hero,'fall_batabata')}
   const overhead=spikes.some(a=>a.half&&abs(a.o.position.x-p.x)<1.1);
   const target=overhead?2.16:1.04;
   shelter.depth+=Math.max(-dt*5,Math.min(dt*6,target-shelter.depth));
   p.y=floor-shelter.depth;
   return true
  }
  if(shelter){
   if(!shelter.hop){shelter.hop=0;cue(hero,'h_jump','land',.29)}
   const t=Math.min(1,shelter.hop+=dt/.29);
   p.y=floor+(1-t)*(t*2.7-shelter.depth);
   if(t===1)shelter=null
  }
  return false
 }
 function advance(dt){
  const p=hero.position;
  let moved=false;
  for(const a of platforms){
   const q=a.o.position,x=q.x,z=q.z,ride=!moved&&aboard(a,p.x,p.z);
   track(a,dt*60);
   if(!ride)continue;
   const nx=p.x+q.x-x,nz=p.z+q.z-z;
   if(valid(nx,nz)){p.x=nx;p.z=nz;moved=true}
  }
  const hidden=cover(p,dt);
  let clink=false;
  for(const a of spikes){
   if(a.half){
    const extent=abs(a.dx)+a.speed;
    a.age=(a.age+dt*60*a.speed)%(2*extent);
    const d=Math.min(abs(a.dx),a.age,2*extent-a.age)*Math.sign(a.dx);
    a.o.position.x=a.x+d;a.o.rotation.x=d/a.radius;
    a.glow(1-Math.min(abs(d),abs(a.dx-d))/.9);
    if(!hidden&&!hurt&&bladeTraps.touchesRoller(a.o.position,a.half,false)&&
       abs(ground(p.x,p.z)-a.y)<.55)roadHurt();
    continue
   }
   const turn=a.sensor?bladeTraps.sensor(a,dt):track(a,dt*60);
   if(turn&&distance(a.o.position)<7)clink=true;
   a.o.rotation.y+=dt*(a.phase==='attack'?12:3);
   if(!hurt&&inside(p.x,p.z,a.o,tiny?.54:.73)&&onHeroLevel(a.o.position.y))roadHurt()
  }
  if(clink)sound('block')
 }
 function sync(){
  for(const d of gates){
   // A combat shutter stays open while Link is still in the doorway.
   const entrance=(d.conditional||d.e.type>=16)&&!state().engaged[room];
   const open=flag(d.n)||entrance;
   if(d.open!==open){d.open=open;d.o.setOpen(+open)}
   if(d.point)d.point.visible=!open&&!tiny
  }
  for(const a of levers)a.point.visible=!tiny&&!flag(a.n)&&(!pitBridge||!!a.n);
  for(const a of stones)a.point.visible=!tiny;
  for(const {e,o,need,point:a} of boxes){
   const show=flag(e.paramA)||(!need||flag(need))&&(e.paramA!==81||!!buttons[0]?.down);
   // Delay a new collision until Link has stepped clear of the award.
   o.visible=!!show&&(o.visible||!inside(hero.position.x,hero.position.z,o,e.type===3?1.09:.69,.83));
   if(a)a.visible=o.visible&&!flag(e.paramA)&&!tiny
  }
  for(const a of pickups)a.o.visible=!flag(a.taken)&&(!a.need||flag(a.need));
  for(const a of portals)a.o.visible=(!a.need||flag(a.need))&&(a.o.visible||distance(a.o.position)>.95);
  for(const a of eyes)a.iris.setOpen(+(flag(a.n)||a.timer>0))
 }
 function populate(){
  const es=fortROM.entities[room]||[];
  for(const e of es){
   if(e.kind==='enemy'&&(e.subtype===31||e.subtype===47)||e.kind==='projectile'&&e.subtype===30)buildTrap(e);
   if(e.kind==='manager'){
    if(e.subtype===23&&e.type===83)buildPickup(e);
    if(e.subtype===30)region=e;
    if(e.subtype===5)buildBridge(e)
   }
   if(e.kind!=='object')continue;
   switch(e.subtype){
    case 0:buildPickup(e);break;
    case 3:{
     const o=shrineProp('switch',...pos(e));flameProps.floorSwitch(o);
     buttons.push({e,o});break
    }
    case 5:buildJar(e);break;
    case 8:case 57:if(room!=='fort22')buildDoor(e);break;
    case 22:buildTrap(e);break;
    case 35:buildEye(e);break;
    case 39:buildStone(e,true);break;
    case 84:buildLever(e);break;
    case 116:buildPortal(e);break
   }
  }
  if(room==='fort16')for(const e of fortROM.conditional[room][8])
   if(e.kind==='object'&&e.subtype===8)buildDoor(e,true);
  for(const b of fortROM.changes[room]?.blocks||[])buildStone(b);
  for(const e of fortROM.tileEntities[room]||[]){
   if(e.type===2||e.type===3)buildChest(e);
   if(e.type===4)buildWall(e)
  }
  sync()
 }
 // The room transition originally lands beyond the shutter. Once it
 // closes that corridor is still valid floor, but disconnected from the
 // fight. Use the centre of the ROM trigger rectangle as the death point.
 function retry(){
  const p=hero.position;
  if(room==='fort0'&&flag(26)&&!flag(27))return [120,136];
  if(room==='fort19'&&!flag(42))return [136,136];
  if(!region||!state().engaged[room])return;
  // The upstairs path from the trap room runs over the Stalfos room.
  if(room==='fort23'&&p.z<5)return;
  const shutters=gates.filter(d=>!d.open&&(d.conditional||d.e.type>=16||room==='fort23'&&d.n===73));
  if(!shutters.length)return;
  const start=[region.x+(region.type2&65535)/2,region.y+(region.type2>>>16)/2];
  const outside=shutters.some(d=>{
   const q=d.o.position;
   switch(d.e.type&3){
    case 0:return p.z<=q.z;
    case 1:return p.x>=q.x;
    case 2:return p.z>=q.z;
    case 3:return p.x<=q.x
   }
  });
  if(outside||!valid(p.x,p.z))placeAt(hero,...start);
  return start
 }
 function monitor(dt){
  const f=state(),p=hero.position,n=fight[room];
  if(region&&!f.engaged[room]&&p.x*16>=region.x&&p.x*16<region.x+(region.type2&65535)&&
    p.z*16>=region.y&&p.z*16<region.y+(region.type2>>>16)){
   f.engaged[room]=true;
   // Apply the new mask before saving. Link can reach the last pixel of
   // a trigger from the south and overlap a door on the closing frame.
   sync();roadStart=retry()??roadStart;journeyGoal()
  }
  if(n&&!flag(n)&&(room==='fort0'?flag(26):!region||f.engaged[room])){
   // Allow the conditional list to instantiate before counting survivors.
   waitFight+=dt*60;
   if(waitFight>10&&fortRoute.cleared()){
    set(n);sound(3);journeyGoal()
   }
  }
  for(const [to,from,frames] of timers){
   if(flag(to)||!flag(from))continue;
   f.delay[to]=(f.delay[to]??frames)-dt*60;
   if(f.delay[to]<=0){set(to);delete f.delay[to];journeyGoal()}
  }
 }
 function animate(dt){
  clock+=dt;
  for(const a of pickups)if(a.o.visible&&!itemDrops.carried(a.o)){
   a.age+=dt;a.o.rotation.y=1.6*clock;
   a.o.position.y=a.y+.08*sin(clock*4)+(a.need?Math.max(0,2-8*a.age*a.age):0)
  }
 }
 function update(dt){
  if(sequence)return;
  advance(dt);bridgeTime(dt);
  for(const a of eyes)a.timer=Math.max(0,a.timer-dt*60);
  weigh();monitor(dt);sync();
  collect()
 }
 function claim(a){
  a.o.visible=false;set(a.taken);
  if(a.e.type===99||a.e.type===83){begin(take(a));return true}
  const amount={84:1,85:5,87:50}[a.e.type];
  creditRupees(amount);sound(3);hud();journeyGoal()
 }
 function collect(){
  for(const a of pickups){
   if(tiny&&(a.e.type===83||a.e.type===99))continue;
   if(!a.o.visible||itemDrops.carried(a.o)||distance(a.o.position)>.71||!onHeroLevel(a.y-.16)||a.o.position.y-a.y>.99)continue;
   if(claim(a))return
  }
 }
 function objective(mark){
  const f=state(),p=hero.position,x=p.x*16,y=p.z*16;
  const at=(label,u,v)=>{mark(label,u,v);return true};
  const key=pickups.find(a=>a.need&&flag(a.need)&&!flag(a.taken));
  if(key&&!tiny)return at('Pick up the Small Key',key.e.x,key.e.y);
  if(room==='fort0'){
   if(!flag(26))return sanctuary.clone?at('Stand on both switches',152,136):at('Duplicate Link four tiles apart',88,56);
   if(!flag(27))return at('Shoot both Eyegores in the eye',128,80);
   if(!flag(28))return at('Open the compass chest',128,104);
   return at('Return to the moving platforms',120,204)
  }
  if(room==='fort2'){
   // The two exterior entries land in separate corridors. The Big Key
   // shaft is only accessible from the far eastern one.
   if(x>=448){
    if(flag(58)||!flag(29)&&!f.keys)return at('Return to the east stairs',504,408);
    if(!flag(29))return at('Unlock the east corridor',504,248);
    return at('Drop to the Big Key chamber',536,104)
   }
   const guards=windCombat.targets.filter(e=>e.id===42&&e.hp);
   const asleep=guards.find(e=>!windCombat.armed(e.slot));
   if(tiny){
    if(flag(32)&&!flag(65)&&!flag(71))return at('Drop through the pit as a Minish',168,328);
    if(asleep)return at('Enter the dormant Armos from below',asleep.position.x*16,asleep.position.z*16+6);
    return x<320?at('Use the gap and grow at the west portal',56,280):at('Grow at the north portal',392,104)
   }
   if(x<96)return at('Push the stone east',104,360);
   if(!flag(30)){
    if(sanctuary.clone)return at('Take both Links east to the switches',424,264);
    if(x>=320)return at('Cross west to the split tiles',264,264);
    return at('Split four tiles apart',200,264)
   }
   if(!flag(32)){
    if(asleep)return at('Shrink at the north portal',392,104);
    if(guards.length)return at('Defeat the Armos',guards[0].position.x*16,guards[0].position.z*16);
    return at('Pull the east lever',136,244)
   }
   if(!flag(65))return at('Follow the key down the pit',168,328);
   return at('Return to the outer stairs',408,408)
  }
  if(room==='fort3'){
   if(y<80&&x>94&&x<148&&flag(33)&&!flag(28))return at('Visit the compass chamber',120,8);
   if(flag(63))return at('Return to the outer stairs',120,220);
   if(!flag(34))return at('Shoot both east eyes in quick succession',248,104);
   return at('Cross east to the west lever',264,104)
  }
  if(room==='fort4'&&x<320){
   if(!flag(36)){
    const [upper,row]=f.moves['fort4:523']||[12,9],[lower]=f.moves['fort4:653']||[14];
    const c=sanctuary.clone;
    // Both the two-formation route and the narrow lane left by two
    // eastward pushes use the original stone footprints.
    if(upper===14&&lower>14){
     if(lower<17)return c?.dz?at('Push the lower stone east',lower*16,176):at('Split vertically',56,136)
    }else if(upper<17||lower>=14){
     if(upper>14&&lower>14)return at('Leave and return to reset the stones',8,104);
     if(!c?.dz)return at('Split on two vertically adjacent tiles',56,136);
     if(upper<17)return at('Push the upper stone to the east wall',upper*16,144);
     return at('Push the lower stone one tile west',lower*16,176)
    }else if(row>4){
     if(!c?.dx)return at('Split on two horizontally adjacent tiles',56,136);
     return at('Push the east stone north to the wall',upper*16,row*16)
    }
    return at('Pull the west lever',216,36)
   }
   if(!flag(63))return at('Follow the key down the pit',152,104);
   return at('Go west to the platforms',8,104)
  }
  if(room==='fort4'&&x>320&&f.bigKey)return at('Unlock the boss door',408,40);
  if(room==='fort17'&&!flag(40))return at('Shoot both eyes across the gap',40,120);
  if(room==='fort18'&&x>136&&y>302&&!pitBridge)return at('Pull the lever and cross quickly',200,380);
  if(room==='fort19'&&!flag(42))return at('Defeat the Floormasters',136,104);
  if(room==='fort20'){
   if(tiny){
    if(!flag(44)||flag(100)||!f.mitts)return at('Return west to grow',8,56);
    if(x<72&&y<120)return at('Go east through the small opening',152,56);
    if(x>95&&y<303)return at('Go south to the rolling spikes',184,312);
    return at('Pass between the rollers to the south door',56,412)
   }
   if(!flag(44)&&y>376)return f.keys?at('Unlock the chamber',56,376):at('Go south to find a key',56,412);
   if(!flag(43)){
    if(x<95&&y<295)return at('Follow the west corridor south',56,328);
    if(sanctuary.clone)return at('Stand on the two free switches',168,264);
    const loose=stones.find(s=>s.statue&&!buttons.some(b=>inside(s.o.position.x,s.o.position.z,b.o,.45)));
    if(loose)return at('Cover opposite corners with statues',loose.o.position.x*16,loose.o.position.z*16);
    return at('Split from top right to bottom left',200,40)
   }
   if(!flag(46))return at('Collect the key between the statues',184,232);
   if(!flag(44)&&f.keys)return at('Unlock the south door',56,376);
   if(flag(44)&&f.mitts&&!flag(100)&&y<376)return at('Return west to shrink',8,56)
  }
  if(room==='fort21'&&!flag(47))return at('Step on the switch',216,104);
  if(room==='fort24'){
   if(y<78&&!flag(52))return at('Bomb the cracked north wall',136,24);
   if(y<78&&!f.mitts)return at('Enter the hidden chamber',136,8);
   if(y>78&&!flag(51))return at('Shoot the eye on the west wall',40,104)
  }
  if(room==='fort27'&&x>=96&&y>=72){
   // The two drops from fort2 land on opposite sides of a one-way
   // block. Only the eastern shaft reaches the unopened chest.
   const moved=f.moves['fort27:330'];
   if(!moved&&x<160)return at('Jump west and retry the right shaft',104,136);
   if(!flag(58))return at('Open the Big Key chest',192,72);
   if(!moved)return at('Push the stone west',168,88)
  }
  if(room==='fort29'&&!flag(59)&&!flag(32))return at('Pull the west lever',64,172);
  if(room==='fortOuter3'&&!f.mitts)return at('Open the large chest',96,56);
  if(room==='fortOuter4'&&!flag(99))return at(tiny?'Grow at the portal':'Step on the switch',40,tiny?72:120);
  return false
 }
 return {reset,tiles,populate,update,animate,blocked,strike,blast,portal,arrow,nextEye,pairTarget,riding,canExit,objective,retry,
  buildPickup,collect,special:()=>false,jarBreak}
})();
