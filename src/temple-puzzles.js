'use strict';
// Area 96 objects. Coordinates are tiles here and pixels only in the ROM
// records. SPECIAL_TILE_* overlays leave the supplied floor masks intact.
const templePuzzles=(()=>{
 let id,n,run,pad,glideX=0,glideZ=0,held=0,contact=null;
 let ice=[],levers=[],covers=[],posts=[],rays=[],torches=[],upper,topCodes;
 const state=()=>temple.state();
 const flag=i=>!!i&&temple.flag(i);
 const put=(i,v=true)=>{if(i&&!!flag(i)!==v)temple.set(i,v)};
 const at=(x,z,b,r=.5)=>x>=b.x-r&&x<b.x+r&&z>=b.z-r&&z<b.z+r;
 const same=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const up=(x,z)=>temple.layer(x,z)===2;
 const type=(x,z)=>up(x,z)?upper[same(x,z)]:landTypes[same(x,z)];
 const water=t=>t===57||t===58||t===60;
 const nearPad=(x,z)=>!!pad&&hypot(pad.x-x,pad.z-z)<=1.5;
 // The east side of 45 is a water inlet below the Madderpillar exit.
 // The Lantern can be used from the leaf, not while swimming beside it.
 const channel=n=>[6,7,12,13,40,45,49,50,52,53].includes(n);
 const riding=(x,z)=>nearPad(x,z)&&water(type(x,z));
 // asm/src/player.s sub_080086D8 rejects low collision codes while
 // swimming, except on SURFACE_SHALLOW_WATER (0x18). A leaf clears
 // swim_state, so landing from a leaf can reach the raised ice banks.
 function shore(x,z,u,v){
  if(type(x,z)!==57||nearPad(x,z))return false;
  return (up(u,v)?topCodes:groundCodes)[same(u,v)]<16
 }
 const lights=()=>torches.filter(b=>b.on).map(b=>[b.x,b.z]);
 // COORD_TO_TILE_OFFSET subtracts, so both arms point north or west.
 const arm=b=>flag(b.f)?[-1,0]:[0,-1];
 function leverAt(b,x,z){
  const [dx,dz]=arm(b);return at(x,z,b)||at(x-dx,z-dz,b)||b.big&&at(x-2*dx,z-2*dz,b)
 }
 const raised=b=>!!b.e.type2===!!flag(b.f);
 const gated=(x,z)=>posts.some(b=>raised(b)&&at(x,z,b));
 const covered=(x,z)=>covers.some(b=>!flag(b.f)&&at(x,z,b,1.5));
 const solid=b=>!b.melted||b.melting>.8;
 const frozen=(x,z)=>ice.some(b=>solid(b)&&at(x,z,b,b.r));
 const weight=(x,z)=>ice.some(b=>!b.big&&solid(b)&&at(x,z,b));
 function open(x,z){
  if(gated(x,z)||frozen(x,z)||levers.some(b=>leverAt(b,x,z))||torches.some(b=>at(x,z,b)))return false;
  if(covered(x,z))return true
 }
 function height(x,z,y){
  return riding(x,z)?Math.max(y,(pad.base??y)+.16):y
 }
 function prepare(key,codes,types){
  id=key;n=Number(key.split('_')[1]);upper=types;topCodes=codes;
  glideX=glideZ=held=0;contact=pad=null;
  ice=[];levers=[];covers=[];posts=[];rays=[];torches=[];
  const s=state();
  // sub_0804D0B4 seeds the two initially open shutters only once.
  if([0,17,46].includes(n)&&!flag(0x29)){put(0x29);put(0x4b);put(0x4e)}

  if(n===17){put(0x4a,!!(flag(0x4b)&&flag(0x6c)));if(!flag(0x4b))put(0x49,false)}
  // The secondary list for the pressure plate changes only on re-entry.
  if(s.puzzle?.id!==id)s.puzzle={id,blocks:{},touched:!!flag(0x59),timers:{}};
  run=s.puzzle;
  for(const e of templeROM.entities[id]||[]){
   if(e.conditional&&!(n===40&&e.list===(run.touched?0xe5680:0xe5660)||
      n===17&&e.list===(flag(0x6c)?0xe4cd8:0xe4cf8)||
      n===46&&e.list===(flag(0x4b)?0xe5e5c:0xe5e3c)))continue;
   const b={e,x:e.x/16,z:e.y/16,f:e.pointer>>>16,output:e.pointer&65535};
   if(e.kind==='object'){
    switch(e.subtype){
     case 18:covers.push(b);break;
     case 20:if(!e.type||flag(e.type2))pad=b;break;
     case 51:
      // The boss controller owns all three arena bars and their lock.
      if(n!==14)posts.push(b);
      break;
     case 123:case 131:b.big=e.subtype===131;levers.push(b);break;
     case 132:case 133:
      if(n===3||flag(b.f))break;
      b.big=e.subtype===133;b.r=b.big?1:.5;
      b.item=b.big?0:e.type===1?83:e.type===2?82:0;
      if(run.blocks[e.addr])Object.assign(b,run.blocks[e.addr]);
      ice.push(b);break
    }
   }else if(e.kind==='manager'&&e.subtype===35){
    b.duration=e.type===3?(e.type2>>>16)&255:0;
    b.left=run.timers[e.addr]||0;
    b.on=!!(flag(b.output)||b.left||flag(b.f));
    if(b.on)put(b.f);
    torches.push(b)
   }else if(e.kind==='manager'&&e.subtype===21&&e.type!==6){
    if(n===8){
     for(const [i,f] of [[8,0x34],[9,0x36]]){
      const region=templePuzzleData.sunlight[n][i];
      if(flag(f))put(region.flag);
      rays.push({...b,f,region,output:region.flag})
     }
    }else{
     b.region=templePuzzleData.sunlight[n]?.[8];
     if(b.output)put(b.output,!!flag(b.f));
     if(e.type!==7)rays.push(b)
    }
   }
  }
  if(!channel(n))delete s.pad
 }
 function marker(b,title){
  const p=b.o.userData;p.rom=b.e.addr;p.name=title;
  p.reach=b.big?2.65:1.72;
  Object.defineProperty(p,'talk',{get(){return command(b)?.go}});
  people.push(b.o)
 }
 function modelIce(b){
  const floor=temple.ground(b.x,b.z);
  b.o=group(active,b.x,floor,b.z);
  if(b.item){
   const item=b.item===82?'ItemNightmareKey':'ItemSmallKey';
   b.key=asset(item,b.o,0,0,b.item===82?.81:.61,.29)
  }
  if(b.melted)return;
  iceModel(b,!!b.key);
  marker(b,b.big?'Melt ice':'Push ice')
 }
 // The west library cave has the same BigIceBlock object around a
 // chest. The visual shell and steam are independent of dungeon flags.
 function iceModel(b,transparent=false){
  const w=b.r*1.98;
  b.block=shrineModel('ObjIceBlock',b.o,0,0,w,b.big?1.57:.97,w,0,0,0xefffff,0x216c97);
  b.original=b.block.scale.y;
  if(transparent)b.block.traverse(m=>{
   if(!m.isMesh)return;
   m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.52;
   m.material.depthWrite=false;m.renderOrder=2
  })
 }
 function modelLever(b){
  b.o=group(active,b.x,temple.ground(b.x,b.z),b.z);
  const a=b.big?1.33:1;
  shrineModel('ShrinePool',b.o,0,0,.94,.18,.94,.015,0,0xeed498);
  b.handle=group(b.o,0,.16,0);
  shrineModel('ObjLever',b.handle,0,b.big?1.06:.57,.72*a,.62*a,b.big?2.82:1.83,.03,0,0xffcb70,0x370c04);
  b.handle.rotation.y=flag(b.f)?-pi/2:pi;
  marker(b,b.big?'Push together':'Push lever')
 }
 let beamShape,spotShape;
 function modelRay(b){
  const r=b.region,w=r?r.w/16:3,d=r?r.h/16:3;
  const x=r?(r.x+r.w/2)/16:b.x,z=r?(r.y+r.h/2)/16:b.z;
  b.o=group(active,x,temple.ground(x,z)+.043,z);
  // Additive light only. The floor and shutters under it are still 3D.
  beamShape??=new T.CylinderGeometry(.41,.5,1,24,1,true);
  spotShape??=new T.CircleGeometry(.5,32);
  const add=geometry=>{
   const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xfff0a2,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   b.o.add(m);return m
  };
  b.foot=add(spotShape);b.foot.rotation.x=-pi/2;b.foot.scale.set(w,d,1);
  b.shaft=add(beamShape);b.shaft.scale.set(w,7,d);b.shaft.position.y=3.5;
  beam(b,flag(b.f)?1:0)
 }
 function beam(b,t){
  b.o.visible=t>.005;b.o.scale.x=Math.max(.001,t);
  b.foot.material.opacity=.29*t;b.shaft.material.opacity=.095*t
 }
 function populate(){
  Object.assign(effects,{
   templeFire:'SE_MAPOBJ/008_0027_SE_MAP_TORCH2_ON',templeTurn:'SE_MAPOBJ/008_0044_SE_MAP_LEVER_PULL',
   templeStop:'SE_MAPOBJ/008_0046_SE_MAP_LEVER_STOP'});
  for(const b of ice)modelIce(b);
  for(const b of levers)modelLever(b);
  for(const b of posts){
   b.o=group(active,b.x,temple.ground(b.x,b.z),b.z);
   shrineModel('StonePillar',b.o,0,0,.87,1.02,.87,-.08,0,0x8db6de,0x12244d);
   b.o.scale.y=raised(b)?1:.075
  }
  for(const b of covers){
   if(flag(b.f))continue;
   const y=temple.ground(b.x,b.z);
   for(const side of [-1,1])shrineModel('ObjHookBridge',active,b.x+.75*side,b.z,1.51,.19,3.02,
    y-.135,side>0?pi:0,0xafbdde)
  }
  for(const b of torches){
   b.o=group(active,b.x,temple.ground(b.x,b.z),b.z);
   shrineModel('ObjDungeonStandLamp',b.o,0,0,.89,.83,.89);
   palaceArt.lampRim(0,0,0,1.05,false,b.o);
   b.fire=shrineFire(b.o,0,.76,0,1.18);b.fire.visible=b.on
  }
  for(const b of rays)modelRay(b);
  preparePad()
 }
 function actionAt(b){
  const [dx,dz]=arm(b),x=b.x+dx-dz,z=b.z+dz-dx;
  const p=hero.position,c=sanctuary.clone;
  const fits=(u,v)=>abs(p.x-u)<.48&&abs(p.z-v)<.48;
  if(!b.big)return fits(x,z);
  if(!c||!flag(0x34)&&b.f===0x36)return false;
  return fits(x,z)&&c.dx===dx&&c.dz===dz||fits(x+dx,z+dz)&&c.dx===-dx&&c.dz===-dz
 }
 function* turn(b){
  if(!actionAt(b))return;
  const before=!!flag(b.f),start=b.handle.rotation.y,a=before?-1:1;
  hero.rotation.y=before?pi:-pi/2;
  cue(hero,'push');sound('push');
  yield {duration:60/60,step(t){
   b.handle.rotation.y=start+a*.045*sin(t*24*pi)
  }};
  sound('templeTurn');
  yield {duration:.42,step(t){b.handle.rotation.y=start+a*pi/2*t}};
  release(hero);put(b.f,!before);sound('templeStop');
  if(n===17)put(0x4a,!!(flag(0x4b)&&flag(0x6c)));
  const ray=rays.find(r=>r.f===b.f);
  if(ray&&(!flag(ray.output)||n!==8)){
   if(n!==16){
    aim=ray.o;yield wait(60)
   }
   yield {duration:n===8?1.35:64/60,step(t){beam(ray,before?1-t:t)}};
   // LightRay sets the eastern signal first. The second signal starts
   // FrozenOctorok and FrozenWaterElement in the boss controller.
   if(n===8){
    if(!before){
     put(ray.output);
     if(b.f===0x34){temple.mark(100);meltSun()}
    }
   }else if(ray.output)put(ray.output,!before);
   if(n!==16){yield wait(24);aim=null}
  }
  glideX=glideZ=0;journeyGoal()
 }
 function remember(b){
  run.blocks[b.e.addr]={x:b.x,z:b.z,melted:b.melted||false}
 }
 function sunlight(b){
  if(!b.e.type2)return false;
  const r=templePuzzleData.sunlight[n]?.[b.e.type2];
  return !!r&&flag(r.flag)&&b.x*16>=r.x&&b.x*16<=r.x+r.w&&b.z*16>=r.y&&b.z*16<=r.y+r.h
 }
 function thaw(b){
  if(b.melted)return false;
  if(!b.e.type)put(b.f);
  startSteam(b);remember(b);return true
 }
 function startSteam(b){
  b.melted=true;b.melting=1;
  effects.templeMelt='SE_MAPOBJ/008_0191_SE_MAP_ICE_BLOCK_LOST';
  sound('templeMelt');
  impactModels??=buildImpactModels();
  b.steam=Array.from({length:b.big?12:7},(_,i)=>{
   const p=new T.Sprite(impactModels.puffs[2]);b.o.add(p);
   p.position.x=b.r*.86*sin(i*1.78);p.position.z=b.r*.82*cos(i*2.7);return p
  })
 }
 function meltSun(){
  for(const b of ice)if(!b.melted&&sunlight(b))thaw(b)
 }
 function steam(b,dt){
  b.melting=Math.max(0,b.melting-dt);
  const t=1-b.melting;
  b.block.scale.y=b.original/(1+7.5*t);
  for(let i=0;i<b.steam.length;i++){
   const p=b.steam[i],s=(t*1.8+i/7)%1;
   p.position.y=.23+s*1.42;p.scale.setScalar((.19+.23*b.r)*sin(pi*s)*Math.min(1,5*b.melting))
  }
  if(!b.melting){
   for(const p of b.steam)p.removeFromParent();
   b.steam=[];b.block.removeFromParent();saveGame()
  }
 }
 function* pickup(b){
  if(flag(b.f))return;
  b.o.visible=false;b.taken=true;put(b.f);yield* temple.award(b.item)
 }
 function canSlide(x,z){
  if(x<=0||x>=W||z<=0||z>=H)return false;
  const k=type(x,z);
  // A floor button can carry a block. It is not a stop by itself.
  return (k===61||k===119||k===121||k===11)&&temple.open(x,z)
 }
 function* push(b,dx,dz){
  let reach=0;
  while(canSlide(b.x+(reach+1)*dx,b.z+(reach+1)*dz))reach++;
  if(!reach)return;
  hero.rotation.y=Math.atan2(dx,dz);cue(hero,'push',null,.38);sound('push');
  const path=[0];
  for(let f=0;path[f]<reach;f++){
   const speed=f<22?32+16*f:512;
   path.push(Math.min(reach,path[f]+speed/4096))
  }
  yield {duration:(path.length-1)/60,step(t){
   const d=path[Math.round(t*(path.length-1))];
   b.o.position.x=b.x+dx*d;b.o.position.z=b.z+dz*d
  }};
  b.x+=dx*reach;b.z+=dz*reach;
  b.o.position.set(b.x,temple.ground(b.x,b.z),b.z);
  remember(b);release(hero);sound('block');
  glideX=glideZ=0;meltSun();journeyGoal()
 }
 function command(b){
  if(sequence||rolling||slash||gust.active||hurt||heldStone||rockBusy()||flippers.swimming)return;
  if(b.handle){
   if(!actionAt(b))return;
   const [u,v]=arm(b);
   return {b,dx:v,dz:u,go:()=>turn(b)}
  }
  if(b.melted||b.big)return;
  const p=hero.position,x=b.x-p.x,z=b.z-p.z;
  const dx=abs(x)>abs(z)?Math.sign(x):0,dz=dx?0:Math.sign(z);
  if(abs(dx*z-dz*x)>.46||hypot(x,z)>1.34||!canSlide(b.x+dx,b.z+dz))return;
  return {b,dx,dz,go:()=>push(b,dx,dz)}
 }
 function prompt(){
  for(const b of [...levers,...ice]){
   const c=command(b);if(c)return c
  }
 }
 function tap(p){
  if(sequence)return false;
  for(const b of [...levers,...ice]){
   if(b.handle?!leverAt(b,p.x,p.z):!at(p.x,p.z,b,b.r+.12))continue;
   const c=command(b);if(!c)continue;
   begin(c.go());return true
  }
  return false
 }
 function pressure(dt){
  const x=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));
  const z=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup));
  if(!!x===!!z){contact=null;return false}
  const c=prompt();
  if(!c||x!==c.dx||z!==c.dz||!c.b.handle&&distance(c.b.o.position)>1.03){
   contact=null;return false
  }
  if(c.b!==contact){contact=c.b;held=0}
  held+=dt;
  if(held<.10)return false;
  contact=null;begin(c.go());return true
 }
 function ignite(b){
  b.on=true;b.left=b.duration;b.fire.visible=true;put(b.f);
  if(b.duration)run.timers[b.e.addr]=b.left;
  sound('templeFire');
  if(n===39&&torches.every(t=>t.on)){
   put(b.output);for(const t of torches)t.fire.visible=true
  }
  saveGame()
 }
 function lantern(x,z,radius){
  if(!state().lantern||!state().lit||id!==room)return false;
  let hit=false;
  for(const b of ice)if(!b.melted&&hypot(Math.max(0,abs(x-b.x)-b.r),Math.max(0,abs(z-b.z)-b.r))<=radius){
   hit=thaw(b)||hit
  }
  for(const b of torches)if(!b.on&&hypot(x-b.x,z-b.z)<radius+.33){ignite(b);hit=true}
  templeEnemies.thaw(x,z,radius);
  return hit
 }
 function strike(x,z,radius,kind){
  if(kind==='fire'||kind==='lantern')return lantern(x,z,radius);
  return (kind==='arrow'||kind==='boomerang')&&(ice.some(b=>solid(b)&&hypot(x-b.x,z-b.z)<radius+b.r)||gated(x,z))
 }
 // A large lilypad spans the water-room seams. The original rider
 // test is a 24-pixel circle. On dismount the leaf keeps its momentum.
 function preparePad(){
  const s=state(),p=hero.position,v=s.pad;
  if(!channel(n))return;
  if(v?.id===id)pad={...v};
  else if(v?.aboard&&water(type(p.x,p.z)))pad={x:p.x,z:p.z,source:v.source};
  // The south door of the Compass room is a dry cul-de-sac. Keep the
  // dismounted leaf on the other side, including while saving in 50.
  else if(n===50&&v?.id==='h96_53'&&!v.aboard)return;
  else if(!pad){delete s.pad;return}
  pad.source??=pad.e.addr;
  pad.vx=pad.vz=0;
  pad.base=(up(pad.x,pad.z)?shrineStep:0)-.12;
  pad.o=shrineModel('LotusLeaf',active,pad.x,pad.z,2.96,.21,2.81,pad.base,pi*.82);
  pad.o.userData.rom=pad.source;
  s.pad={id,x:pad.x,z:pad.z,source:pad.source,aboard:riding(p.x,p.z)}
 }
 function blow(power){
  const p=hero.position;
  if(id!==room||!riding(p.x,p.z))return;
  // 0x5000, 0x18000 or 0x28000 of 16.16 velocity, capped to 1 px/frame.
  const v=power<.67?.3125:power<.91?1.5:2.5;
  pad.vx-=sin(hero.rotation.y)*v;pad.vz-=cos(hero.rotation.y)*v
 }
 const clamp=v=>Math.max(-1,Math.min(1,v));
 function flow(x,z){
  const t=type(x,z);
  if(n===13&&x>=6&&x<9&&z>=11.53&&z<23.2)return true;
  return t===60&&(n===6||n===49)
 }
 function drift(dt){
  const p=hero.position,isRider=riding(p.x,p.z);
  if(!isRider&&flow(p.x,p.z)){
   p.z+=dt*3.75;p.y=temple.ground(p.x,p.z)+.04
  }
  if(!pad)return;
  const {x,z}=pad,s=state(),dx=p.x-x,dz=p.z-z;
  const drop=isRider&&(flow(x,z)||flow(p.x,p.z));
  const ok=(u,v)=>{
   if(u<0||u>=W||v<0||v>=H)return true;
   return water(type(u,v))&&!gated(u,v)&&!frozen(u,v)
  };
  if(drop){
   pad.vx=clamp(7.5-x);pad.vz=1
  }else if(!isRider&&gust.active){
   const d=hypot(dx,dz);
   if(d<6.5&&(-dx*sin(hero.rotation.y)-dz*cos(hero.rotation.y))>d*.72){
    pad.vx=dx/d;pad.vz=dz/d
   }
  }
  const drag=v=>Math.sign(v)*Math.max(0,abs(v)-dt*60/512);
  for(const axis of ['x','z']){
   const key=axis==='x'?'vx':'vz',speed=clamp(pad[key]);
   if(!speed)continue;
   const shift=speed*dt*3.75,forward=shift+.82*Math.sign(speed);
   const u=pad.x+(axis==='x'?shift:0),v=pad.z+(axis==='z'?shift:0);
   const a=pad.x+(axis==='x'?forward:0),b=pad.z+(axis==='z'?forward:0);
   const moving=drop||ok(u,v)&&ok(a,b)&&(!isRider||temple.open(u+dx,v+dz));
   if(moving){pad[axis]+=shift;if(isRider)p[axis]+=shift}
   pad[key]=moving?drag(speed):-speed/4
  }
  pad.base=(up(pad.x,pad.z)?shrineStep:0)-.12;
  pad.o.position.set(pad.x,pad.base+.025*sin(3*time),pad.z);
  pad.o.rotation.z=.034*sin(2*time);
  if(isRider)p.y=temple.ground(p.x,p.z)+.04;
  Object.assign(s.pad,{x:pad.x,z:pad.z,aboard:isRider})
 }
 function motion(dt,dx,dz){
  const p=hero.position;
  const floor=type(p.x,p.z),ice=floor===61||n===14&&floor===56&&templeBoss.battle?.frozen;
  if(dest||rolling||hurt||sequence||!ice||gust.active&&jarBraced()){
   glideX=glideZ=0;return [dx,dz]
  }
  const speed=5.2*dt,len=hypot(dx,dz),a=1-Math.exp(-dt*(len?10:5));
  glideX+=((len?dx/len:0)-glideX)*a;
  glideZ+=((len?dz/len:0)-glideZ)*a;
  if(!len&&hypot(glideX,glideZ)<.045)glideX=glideZ=0;
  return [speed*glideX,speed*glideZ]
 }
 function update(dt){
  if(sequence||room!==id)return false;
  drift(dt);
  for(const b of posts)b.o.scale.y+=((raised(b)?1:.075)-b.o.scale.y)*Math.min(1,dt*13);
  for(const b of torches){
   if(!b.left||flag(b.output))continue;
   b.left=Math.max(0,b.left-dt);run.timers[b.e.addr]=b.left;
   if(!b.left){
    b.fire.visible=b.on=false;put(b.f,false);saveGame()
   }else if(b.left<1)b.fire.visible=Math.floor(b.left*10)%2===0
  }
  meltSun();
  for(const b of ice){
   if(b.melting)steam(b,dt);
   if(!b.key||b.taken)continue;
   b.key.rotation.y=time*2.1;
   if(b.melted){
    b.key.position.y=.35+.08*sin(4*time);
    if(!solid(b)&&distance(b.o.position)<.86){begin(pickup(b));return true}
   }
  }
  return pressure(dt)
 }
 return {prepare,populate,update,tap,prompt,open,height,lantern,strike,motion,blow,lights,
  frozen,weight,covered,riding,shore,iceModel,startSteam,steam}
})();
