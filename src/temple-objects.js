'use strict';
// Objects share the USA local flag bank. Room flag 0x8000 is distinct
// from permanent flag 0, even when both act on the same row of barriers.
const templeObjects=(()=>{
 const doors=[],chests=[],stones=[],plates=[],jars=[],warps=[],drops=[],walls=[],plugs=[];
 const f=i=>temple.flag(i),set=(i,v)=>temple.set(i,v);
 const high=e=>e.pointer>>>16,low=e=>e.pointer&65535;
 const at=(p,x,z,u,v=u)=>abs(p.x-x)<u&&abs(p.z-z)<v;
 const floor=(x,z)=>temple.ground(x,z);
 let n,watch;
 function reset(){
  for(const list of [doors,chests,stones,plates,jars,warps,drops,walls,plugs])list.length=0;
  watch=null
 }
 function prepare(number,upper,top){
  reset();n=number;
  for(const plane of [1,2]){
   const types=plane===1?landTypes:top,codes=plane===1?groundCodes:upper;
   for(let i=0;i<types.length;i++){
    const t=types[i],x=i%W,z=Math.floor(i/W);
    if(![864,865,866,867,868,873,875].includes(t))continue;
    const w=t>=873?2:1,key=plane+':'+i;
    const [u,v]=temple.state().moves?.[key]||[x+w/2,z+w/2];
    stones.push({key,t,w,x:u,z:v,plane,origin:x+z*64,moved:w===1&&!!temple.state().moves?.[key]});
    for(let a=0;a<w;a++)for(let b=0;b<w;b++){
     const j=i+a+b*W;types[j]=plane===1?11:19;codes[j]=0
    }
   }
  }
  // Opposite faces of the same two bomb walls. Each opening is one
  // tile wide, across the two innermost columns or rows of masonry.
  const sourceRoom=({47:43,44:48})[n]??n;
  const bomb=templeROM.tileEntities['h96_'+sourceRoom].find(e=>e.type===4);
  if(bomb){
   const {flag:key,tileX,tileY,layer}=bomb,reverse=sourceRoom!==n;
   const dx=Number(sourceRoom===43),dz=1-dx;
   const length=reverse?3:1+(dx?tileX:tileY);
   const x=dx?(reverse?W-length:0):tileX,z=dz?(reverse?H-length:0):tileY;
   const wall={key,x,z,dx,dz,length,layer,reverse};
   if(dungeon.road.broken?.['temple:'+key])set(key);
   for(let k=0;k<length;k++){
    const i=x+k*dx+W*(z+k*dz);
    if(layer===2){top[i]=157;upper[i]=39}
    else{landTypes[i]=157;groundCodes[i]=39}
   }
   walls.push(wall)
  }
  if(n===54)watch=templeROM.entities[room].find(e=>e.kind==='manager'&&e.subtype===13)
 }
 function point(label,o,fn,r=1.5){
  const q=o.position,a=roadPoint(label,q.x*16,q.z*16,fn);
  a.position.copy(q);a.userData.reach=r;return a
 }
 function gate(e){
  const x=e.x/16,z=e.y/16,boss=e.subtype===57,lock=boss||(e.type&12)===8;
  const side=!!(e.type&1),key=high(e);
  const o=shrineProp(boss?'bossDoor':lock?'lockedDoor':'door',x,z,{turn:side?pi/2:0,w:boss?3:1.55});
  const g={o,x,z,boss,side,key,e,lock};
  doors.push(g);
  if(lock)g.a=point(boss?'Unlock with the Big Key':'Unlock door',o,()=>unlock(g),boss?2.16:1.6)
 }
 function* unlock(g){
  const s=temple.state();
  if(g.open)return;
  if(g.boss?!s.bigKey:!s.keys){sound('block');note(g.boss?'A Big Key is needed.':'A Small Key is needed.');return}
  if(g.boss)s.bigKey=false;else s.keys--;
  face(hero,g.o);sound('lift');set(g.key);
  if(low(g.e)!==65535)set(low(g.e));
  yield {duration:.42,step(t){g.o.setOpen(t)}};
  sync();journeyGoal()
 }
 function chest(e){
  const big=e.type===3,x=big?e.paramC/16:(e.paramC&63)+.5,z=big?e.paramD/16:(e.paramC>>6)+.5;
  const o=shrineProp(big?'bigChest':'chest',x,z,{open:f(e.paramA)});
  const b={e,o,x,z,big};o.setOpen(+f(e.paramA));o.userData.rom=e.addr;
  b.a=point('Open chest',o,()=>takeChest(b),big?1.83:1.6);chests.push(b)
 }
 function* takeChest({o,e,a,x,z}){
  if(!a.visible||f(e.paramA)||templePuzzles.frozen?.(x,z))return;
  a.visible=false;face(hero,o);sound(3);
  yield {duration:.42,step(t){o.setOpen(t)}};
  set(e.paramA);yield* temple.award(e.paramB&255,e.paramB>>>8)
 }
 function buildWall(w){
  if(f(w.key))return;
  const k=w.reverse?0:w.length-1,x=w.x+w.dx*k+.5,z=w.z+w.dz*k+.5;
  w.o=shrineModel('ObjSplitCaveRock',active,x,z,1.37,1.56,1.08,floor(x,z),w.dx?pi/2:0,0xb9c6eb)
 }
 function strike(x,z,radius,kind){
  if(kind==='bomb')for(const w of walls){
   if(!w.o||f(w.key)||temple.layer(x,z)!==w.layer||hypot(w.o.position.x-x,w.o.position.z-z)>radius+.6)continue;
   (dungeon.road.broken??={})['temple:'+w.key]=true;
   set(w.key);bombCaves.remember();burst('stone',w.o.position.x,w.o.position.y+.55,w.o.position.z,1.45);
   w.o.removeFromParent();journeyGoal()
  }
  for(const o of jars){
   if(!o.solid||!o.visible||!onHeroLevel(o.position.y))continue;
   const p=o.position;
   if(hypot(p.x-x,p.z-z)<=radius&&(kind!=='sword'||inSwordReach(p.x,p.z,radius)))breakJar(o,p.x,p.y,p.z,true)
  }
 }
 function blocked(x,z,ignore){
  for(const g of doors)if(!g.open&&at(g,x,z,g.side?.5:1,g.side?1:.5)&&onPlane(g.o,x,z))return true;
  for(const b of chests)if(b.o.visible&&at(b,x,z,b.big?.87:.5,b.big?.6:.5)&&onPlane(b.o,x,z))return true;
  for(const a of stones)if(a!==ignore&&a.plane===temple.layer(x,z)&&x>=a.x-a.w/2&&x<a.x+a.w/2&&z>=a.z-a.w/2&&z<a.z+a.w/2)return true;
  for(const a of plugs)if(a.o.visible&&at(a,x,z,.5))return true;
  for(const o of jars)if(o.visible&&o.solid&&at(o.position,x,z,.52)&&onPlane(o,x,z))return true;
  for(const w of walls)if(!f(w.key)&&x>=w.x&&z>=w.z&&x<w.x+(w.dx?w.length:1)&&z<w.z+(w.dz?w.length:1))return true;
  return false
 }
 function onPlane(o,x,z){return abs(o.position.y-floor(x,z))<.55}
 function closed(e,x,z){
  return doors.some(g=>!g.open&&at(g,x,z,g.side?3.5:g.boss?1.6:1,g.side?1:3.5)&&onPlane(g.o,x,z))
 }
 function stone(a){
  const {w,x,z,t}=a;
  const o=a.o=shrineProp('block',x,z,{w:w-.04,d:w-.04,h:w===2?1.12:.87,tileType:t,oneWay:w===1});
  o.position.y=a.plane===2?shrineStep:0;
  a.point=registerPush(point(w===1?'Push':'Push together',o,()=>push(a),w===1?1.35:1.9),{width:w})
 }
 function pairedTarget(){
  // At a corner two stones can be equally near. Only the face shared
  // with the clone can be moved by the pair.
  const c=sanctuary.clone,p=hero.position;
  if(!c||c.contact)return;
  for(const a of stones){
   if(a.w!==2||a.plane!==temple.layer()||!withinReach(a.point))continue;
   const u=a.x-p.x,v=a.z-p.z;
   if(abs(u)>abs(v)?!c.dx&&abs(v-c.dz/2)<=.51:!c.dz&&abs(u-c.dx/2)<=.51)return a.point
  }
 }
 function* push(a){
  const p=hero.position,u=a.x-p.x,v=a.z-p.z,c=sanctuary.clone;
  const dx=abs(u)>abs(v)?Math.sign(u):0,dz=dx?0:Math.sign(v),w=a.w;
  if(a.moved||a.t===865&&dz!==-1||a.t===866&&dz!==1||a.t===867&&dx!==-1||a.t===868&&dx!==1||a.t===875&&dz!==1){sound('block');return}
  if(w===2&&(!c||c.contact||dx*c.dx+dz*c.dz!==0||abs(c.dx+c.dz)!==1||
     abs(dx*(v-c.dz/2)+dz*(u-c.dx/2))>.51)){
   sound('block');note('Line up two Links along the same edge.');return
  }
  for(let j=0;j<w;j++){
   const off=j-(w-1)/2;
   const x=a.x+dx*(w+1)/2+dz*off,z=a.z+dz*(w+1)/2+dx*off;
   if(!temple.open(x,z)||temple.layer(x,z)!==a.plane||![11,19,32,33,46,47,61,786,789].includes(temple.type(x,z))){
    sound('block');return
   }
  }
  const start=p.clone(),endX=dx?a.x+dx*(1-(w+1)/2):a.x-(w===2?c.dx/2:0);
  const endZ=dz?a.z+dz*(1-(w+1)/2):a.z-(w===2?c.dz/2:0);
  face(hero,a.o);cue(hero,'push',null,32/60);sound('lift');
  yield {duration:32/60,step(t){
   a.o.position.x=a.x+dx*t;a.o.position.z=a.z+dz*t;a.point.position.copy(a.o.position);
   p.x=start.x+(endX-start.x)*t;p.z=start.z+(endZ-start.z)*t
  }};
  // BlockPushed_Action1 turns small blocks into 0x365, while the
  // two-Link blocks keep their original direction for subsequent pushes.
  a.x+=dx;a.z+=dz;a.moved=w===1;a.point.visible=!a.moved;
  (temple.state().moves??={})[a.key]=[a.x,a.z];
  if(watch&&a.origin===watch.x){yield wait(15);set(high(watch));sound(3)}
  sync();release(hero);journeyGoal()
 }
 function weigh(){
  const p=hero.position,c=sanctuary.clone;
  let count=0;
  for(const b of plates){
   const held=onHeroLevel(b.o.position.y)&&(at(p,b.x,b.z,5/16,6/16)||
    c&&!c.contact&&at(p,b.x-c.dx,b.z-c.dz,5/16,6/16))||templePuzzles.weight?.(b.x,b.z);
   const down=!!held||!b.e.type&&f(b.key);
   if(down)count++;
   if(b.down===down)continue;
   b.down=down;b.o.setOpen(+down);
   if(b.e.type)set(b.key,down);
   else if(down&&!f(b.key)){
    set(b.key);sound(3);journeyGoal()
   }
  }
  if(n===34&&count===3&&!f(84)){set(84);sanctuary.dispel();sound(3);journeyGoal()}
 }
 function sync(){
  for(const g of doors){
   // Door types 16..19 seal after Link enters the encounter region.
   const open=!!(f(g.key)||low(g.e)!==65535&&f(low(g.e))||g.e.type>=16&&!templeEnemies.locked&&!templeEnemies.cleared(n));
   if(g.open!==open){g.open=open;g.o.setOpen(+open)}
   if(g.a)g.a.visible=!open
  }
  for(const b of chests){
   // The Big Blue Chuchu can fall with Link standing on the spot
   // where the Lantern chest rises. Leave him at the front of the lid.
   const rising=n===16&&!b.o.visible&&f(72);
   b.o.visible=n!==16||f(72);
   if(rising&&at(hero.position,b.x,b.z,.87,.6)&&temple.open(b.x,b.z+1)){
    dest=null;placeAt(hero,b.x*16,(b.z+1)*16);face(hero,b.o)
   }
   b.a.visible=b.o.visible&&!f(b.e.paramA)&&!templePuzzles.frozen?.(b.x,b.z)
  }
  for(const a of warps)a.o.visible=f(high(a.e));
  for(const a of plugs)a.o.visible=!f(a.key)
 }
 function* warp(a){
  const k=low(a.e),dest=a.e.type2>>>8;
  placeAt(hero,a.e.x,a.e.y);cue(hero,'float');sound(3);
  yield {duration:1.6,step(t){hero.rotation.y=pi*2*(t+3*t*t);hero.position.y=a.o.position.y+.04+t*t*2}};
  release(hero);yield* temple.go(dest,(k%64)*16+8,(k>>6)*16+8,2)
 }
 function pickup(e){
  const x=e.x/16,z=e.y/16,key=e.kind==='manager'?low(e):high(e);
  if(f(key))return;
  const submerged=e.type2>>>8===8,under=e.layer===1&&(n===13||n===37);
  const o=asset(({83:'ItemSmallKey',84:'ItemRupeeGreen',85:'ItemRupeeBlue'})[e.type],active,x,z,.58,floor(x,z)+.26);
  o.userData.rom=e.addr;o.visible=false;
  const a={x,z,e,o,key,submerged,under,age:0};
  drops.push(a);
  if(e.kind==='object'&&!submerged&&(e.type===84||e.type===85))
   itemDrops.trackPickup(o,under?0:floor(x,z),()=>collect(a),()=>!f(key)&&(!under||temple.layer()===1))
 }
 function collect(a){
  a.o.visible=false;set(a.key);sound(2);
  if(a.e.type===83){begin(temple.award(83));return true}
  // Rupees are silent pickups with respect to the input state. Do not
  // interrupt a held direction or a tap path through the covered tunnel.
  creditRupees((a.e.type===84?1:5));hud();saveGame()
 }
 // pot.c sub_0808288C stores a fixed half's subtype in byte 5. The
 // low byte 2 selects ground-item kind 5. Only picking it up sets the
 // room's reward flag. A saved loose half returns at the impact point.
 function dropHalf(e,x,z){
  if(f(high(e)))return;
  const run=temple.state().puzzle;
  run.half=[x,z];
  itemDrops.spawn(e.type,x,z,temple.layer(x,z),{
   piece:e.type2>>>8,claim(){set(high(e));delete run.half}
  })
 }
 function jarBreak(o,x,z){
  const e=o.record;
  if(temple.pit(x,z)||[56,57,58,60].includes(temple.type(x,z)))return;
  if(e.type===92&&(e.type2&255)===2)dropHalf(e,x,z);
  else if(e.type)itemDrops.spawn(e.type,x,z,temple.layer(x,z));
  else itemDrops.jar(o,x,z)
 }
 function populate(number){
  n=number;
  for(const a of stones){stone(a);a.point.visible=!a.moved}
  for(const w of walls)buildWall(w);
  if(n===14)return;
  for(const e of templeROM.tileEntities[room]){
   if(e.type===2||e.type===3)chest(e);
   if(e.type===5){
    const x=(e.paramC&63)+.5,z=(e.paramC>>6)+.5;
    const o=shrineModel('ObjSignboard',active,x,z,.93,1.29,.43,floor(x,z));
    const reader=point('Read',o,function*(){
     if(hero.position.z<z||abs(hero.position.x-x)>.85)return;
     hero.rotation.y=pi;yield* textPages('Sign',e.paramD>>>8,e.paramD&255)
    });
    registerSign(o,reader)
   }
  }
  for(const e of templeROM.entities[room]){
   const x=e.x/16,z=e.y/16;
   if(e.kind==='manager'){
    if(e.subtype===23)pickup(e);
    if(n===43&&e.subtype===15)plugs.push({x,z,o:shrineProp('block',x,z),key:high(e)});
    continue
   }
   if(e.kind!=='object')continue;
   switch(e.subtype){
    case 0:pickup(e);break;
    case 3:plates.push({x,z,e,o:shrineProp('switch',x,z),key:high(e)});break;
    case 5:{
     const o=fixture('pot',x,z,e);o.templeJar=true;placeJar(o);jars.push(o);
     const half=temple.state().puzzle?.half;
     if(e.type===92&&!o.visible&&Array.isArray(half)&&half.length===2&&half.every(Number.isFinite))dropHalf(e,...half);
     break
    }
    case 8:case 57:gate(e);break;
    case 49:if(n===32)shrineModel('FieldFlower1',active,x,z,.71,.22,.71,.01);break;
    case 50:fixture('mushroom',x,z,e);break;
    case 52:{
     const o=shrineProp('warp',x,z,{red:e.type===1});
     warps.push({e,o,x,z,armed:!at(hero.position,x,z,.6)});break
    }
   }
  }
  sync()
 }
 function update(dt){
  weigh();sync();
  const p=hero.position;
  for(const a of warps){
   if(!at(p,a.x,a.z,.46)){a.armed=true;continue}
   if(a.armed&&a.o.visible&&!rolling&&onHeroLevel(a.o.position.y)){
    a.armed=false;begin(warp(a));return true
   }
  }
  for(const a of drops){
   if(f(a.key)||a.e.kind==='manager'&&!f(high(a.e))||itemDrops.carried(a.o))continue;
   a.age+=dt;a.o.visible=(!a.submerged||flippers.diving)&&(!a.under||temple.layer()===1);
   a.o.rotation.y+=dt*2;
   const fall=a.e.kind==='manager'?Math.max(0,3-7*a.age*a.age):0;
   a.o.position.y=(a.under?0:floor(a.x,a.z))+fall+.24+.06*sin(4*time);
   if(!fall&&a.o.visible&&at(p,a.x,a.z,.62)&&onHeroLevel(floor(a.x,a.z))&&collect(a))return true;
  }

  return false
 }
 return {reset,prepare,populate,blocked,closed,strike,update,sync,pairedTarget,jarBreak,doors,chests,stones,plates,warps}
})();
