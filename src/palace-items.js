'use strict';
// A tile entity identifies its collected flag. A separate encounter or
// manager flag controls when a hidden chest or falling key first appears.
function createSkyTreasures(R,route){
 const castle=R!==palaceROM,chests=[],jars=[],drops=[],warps=[];
 const near=(o,x,z,r=.5)=>abs(o.position.x-x)<r&&abs(o.position.z-z)<r;
 const potAt=(x,z)=>jars.find(o=>o.solid&&o.visible&&near(o,x,z));
 const high=e=>e.pointer>>>16,low=e=>e.pointer&65535;
 const atHeight=(o,x,z)=>abs(o.position.y-route().ground(x,z))<.56;
 const revealed=castle?{101:100}:{116:112,87:86,110:109};
 function reset(){chests.length=jars.length=drops.length=warps.length=0}
 function blocked(x,z){
  const o=potAt(x,z);
  return !!o&&atHeight(o,x,z)||chests.some(b=>b.o.visible&&near(b.o,x,z,b.big?.75:.5)&&atHeight(b.o,x,z))
 }
 function* award(id,v){
  const s=route().state(),model={20:'PalaceCape',80:'ItemDungeonMap',81:'ItemCompass',82:'ItemNightmareKey',
   83:'ItemSmallKey',89:'ItemRupeeGold'};
  if(id===20)s.cape=true;
  if(id===80)s.map=s.chart=true;
  if(id===81)s.compass=true;
  if(id===82)s.bigKey=true;
  if(id===83)s.keys++;
  if(id===89)creditRupees(200);
  // The USA item sequence still runs when AddKinstoneToBag caps a stack.
  if(id===92)yield* townFusion.chestPiece(v);
  else if(id===99)yield* reward(99);
  else yield* item(id,model[id]);
  if(id===20)route().milestone(153);
  if(id===82)route().milestone(castle?178:161);
  route().save()
 }
 function* take(b){
  const {e,a,o}=b;if(!a.visible||route().flag(e.paramA)||tiny)return;
  a.visible=false;face(hero,o);sound(3);
  yield {duration:.42,step(t){o.setOpen(t)}};
  route().set(e.paramA);yield* award(e.paramB&255,e.paramB>>>8)
 }
 function reveal(b){
  const p=b.o.position;
  if(near(hero,p.x,p.z,b.big?.75:.5)&&onHeroLevel(p.y)){
   for(const [u,v] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1]]){
    const x=p.x+u,z=p.z+v;
    if(!route().open(x,z)||route().pit(x,z)||!onHeroLevel(route().ground(x,z)))continue;
    placeAt(hero,x*16,z*16);dest=null;break
   }
  }
  sound(3);burst('chip',p.x,p.y+.54,p.z,.94)
 }
 function show(b){
  const k=b.e.paramA,opened=route().flag(k),condition=revealed[k];
  b.o.visible=opened||!condition||route().flag(condition);
  b.a.visible=!tiny&&b.o.visible&&!opened
 }
 function chest(e){
  const big=e.type===3,x=big?e.paramC/16:(e.paramC&63)+.5,z=big?e.paramD/16:(e.paramC>>6)+.5;
  const o=shrineProp(big?'bigChest':'chest',x,z,{open:route().flag(e.paramA)});
  const b={o,e,big};o.setOpen(+route().flag(e.paramA));o.userData.rom=e.addr;
  b.a=roadPoint('Open chest',x*16,z*16,()=>take(b));b.a.userData.reach=big?1.83:1.55;
  b.a.position.copy(o.position);show(b);chests.push(b)
 }
 function pickup(e){
  const managed=e.kind==='manager',key=managed?low(e):high(e);if(route().flag(key))return;
  // The heart beneath the room 15 grate and the rupees below the
  // rotating grate in 33 are lower-layer objects, even on an arrival
  // from the upper deck. Falling-key managers have no assigned plane.
  const plane=!castle&&!managed?e.layer:0;
  const x=e.x/16,z=e.y/16,y=plane===1?0:route().ground(x,z);
  const o=asset(({83:'ItemSmallKey',84:'ItemRupeeGreen',99:'ItemHeartPiece'})[e.type],active,x,z,e.type===99?.83:.6,y+.28);
  o.userData.rom=e.addr;o.visible=!managed;
  const d={e,o,key,y,plane,condition:managed?high(e):0,t:0};
  drops.push(d);
  if(!managed&&e.type===84)itemDrops.trackPickup(o,y,()=>claim(d),()=>!tiny&&!route().flag(key)&&(!plane||route().layer()===plane))
 }
 function claim(d){
  d.o.visible=false;route().set(d.key);sound(2);
  if(d.e.type===84){creditRupees(1);hud();saveGame()}
  else{begin(award(d.e.type));return true}
 }
 function* warp(e){
  placeAt(hero,e.x,e.y);cue(hero,'float');sound(3);const y=hero.position.y;
  yield {duration:1.6,step(t){hero.rotation.y=pi*2*(t+3*t*t);hero.position.y=y+t*t*2}};
  release(hero);yield* sky.go(e.to,e.tx,e.ty,e.layer||1,e.direction)
 }
 function populate(){
  for(const e of R.tileEntities[room])if(e.type===2||e.type===3)chest(e);
  for(const e of R.entities[room]){
   if(castle&&room==='h136_6'&&!!e.conditional===vaatiBoss.here(room))continue;
   if(e.kind==='object'&&e.subtype===5){
    const o=fixture('pot',e.x/16,e.y/16,e);o.templeJar=true;o.palaceJar=true;placeJar(o);jars.push(o)
   }
   if(e.kind==='object'&&e.subtype===0||e.kind==='manager'&&e.subtype===23)pickup(e)
  }
  // sub_unk3_DarkHyruleCastle_1FEntrance replaces the normal warp list.
  if(castle&&room==='h136_0'&&route().state().escape)return;
  for(const e of R.warps[room]||[])if(e.type!==2){
   const o=shrineProp('warp',e.x/16,e.y/16,{red:e.type===1});
   o.userData.rom=e.addr;o.visible=route().flag(e.flag);
   warps.push({e,o,armed:!near(hero,e.x/16,e.y/16,.75)})
  }
 }
 function update(dt){
  for(const b of chests){
   const before=b.o.visible;show(b);
   if(b.o.visible&&!before)reveal(b)
  }
  for(const d of drops){
   if(route().flag(d.key)||d.condition&&!route().flag(d.condition)||itemDrops.carried(d.o))continue;
   const o=d.o,p=o.position;o.visible=true;d.t+=dt;
   const h=d.condition?2.45*(1-Math.min(1,d.t/.55)**2):0;
   p.y=d.y+.27+h+.09*sin(4*time);o.rotation.y+=dt*2;
   if(tiny||h||distance(p)>.7||!onHeroLevel(d.y)||d.plane&&route().layer()!==d.plane)continue;
   if(claim(d))return true
  }
  for(const a of warps){
   const e=a.e;a.o.visible=route().flag(e.flag);
   if(!near(hero,e.x/16,e.y/16,.66))a.armed=true;
   else if(a.armed&&a.o.visible&&!tiny&&!rolling&&!gust.active&&!heldStone){
    a.armed=false;begin(warp(e));return true
   }
  }
 }
 function strike(x,z,radius,kind){
  for(const o of jars){
   if(!o.solid||!o.visible)continue;
   const p=o.position;
   if(hypot(p.x-x,p.z-z)<=radius&&onHeroLevel(p.y)&&(kind!=='sword'||inSwordReach(p.x,p.z,radius)))
    breakJar(o,p.x,p.y,p.z,true)
  }
 }
 return {reset,chests,drops,jars,warps,populate,blocked,potAt,award,update,strike}
}
const palaceItems=createSkyTreasures(palaceROM,()=>palace);
