'use strict';
// Health is measured in hearts, including fractions. Limited recovery
// keeps that fraction and cannot exceed Link's current capacity.
function recoverHearts(amount){
 hp=Math.min(maxHearts(),hp+amount)
}
function takeHeartDamage(amount){
 hp=Math.max(0,hp-amount);
}

// Fixed USA ground items use a room's entity list, independently of
// transient drops. Some rooms reuse the same local flag number.
const fieldHearts=(()=>{
 const pieces=[];
 function populate(){
  // Shrinking for the first time also repopulates the existing scene.
  for(const p of pieces){p.o.removeFromParent();p.shade.removeFromParent()}
  pieces.length=0;
  const records=room==='side'?terrain.entities:
   room==='woods'?crenelROM.entities.woods:
   room==='lake'||room==='ranch'?wildROM.entities[room]:
   ['h17_2','h33_10','h35_5'].includes(room)?townRoomsData.entities[room]:
   typeof heartRooms!=='undefined'&&heartRooms.here(room)?heartRoomsROM.entities[room]:null;
  if(!records)return;
  for(const e of records){
   if(e.kind!=='object'||e.subtype!==0||e.type!==99||dungeon.fieldHearts?.[e.addr])continue;
   const x=e.x/16,z=e.y/16,h=groundHeight(x,z),sunken=e.type2>>>8===8;
   const o=asset('ItemHeartPiece',active,x,z,.78,h+.25);
   o.userData.rom=e.addr;o.userData.name='Piece of Heart';o.visible=!sunken;
   const shade=shadow(active,x,z,.54);shade.position.y=h+.024;shade.visible=!sunken;
   pieces.push({e,o,h,shade,sunken})
  }
 }
 function* take(p){
  (dungeon.fieldHearts??={})[p.e.addr]=true;
  if(room==='h66_0')townFusion.claim(24);
  if(room==='westernHeart')townFusion.claim(17);
  p.o.removeFromParent();p.shade.removeFromParent();
  yield* reward(99);
  // The woods piece is in reach before rescuing Ezlo. Keep the active
  // cry, rescue or stump trigger instead of starting the village route.
  if(stage<28)saveGame();else journeyGoal()
 }
 function update(){
  for(const p of pieces){
   const {o,h,sunken}=p;
   if(o.parent!==active)continue;
   o.position.y=h+.27+.085*sin(time*4);o.rotation.set(-.86,.34*sin(time*2),0);
   if(rolling||heldStone||roadItems.holding||distance(o.position)>=.68)continue;
   // ItemOnGround_Sunken_Action2 in the USA build requires a full-size
   // dive. Swimming over the same pixel leaves the piece in place.
   if(sunken?tiny||!flippers.diving:!onHeroLevel(h))continue;
   begin(take(p));return true
  }
  return false
 }
 return {populate,update}
})();

// USA itemUtils.c, CreateRandomItemDrop and CreateItemDrop. An unavailable
// outcome still takes its share of the roll. Never redistribute its weight.
const itemDrops=(()=>{
 const R=dropROM,loose=[],fairies=new Map(),placed=new Map();
 const values={84:1,85:5,86:20,87:50,88:100,89:200};
 const pickupOffsets=[[0],[-.25,.25],[0,-.45,.45]];
 let area=0,stones=0;
 function enter(id){
  loose.length=stones=0;fairies.clear();placed.clear();
  area=R.rooms[id]??dungeon.dropArea??R.fallback[id]??0;
  // The cc13 room manager overrides the local table only.
  if(id!=='cc13'&&R.rooms[id]!==undefined)dungeon.dropArea=area
 }
 function weights(table){
  const road=dungeon.road,zero=R.modifier[0];
  if(!(table>=1&&table<=12||table>=15&&table<=25))return null;
  // interrupts.c sets needHealthDrop at a quarter of full health, clamped
  // to eight through twenty-four GBA health units, or during a message.
  const low=!!dialog||hp*8<=Math.max(8,Math.min(24,maxHearts()*2));
  const base=table>=24?R.special[+low]:table<15?R.enemy[table]:R.area[area];
  const obj=table>=16&&table<=23?R.object[table-16]:zero;
  const picolyte=R.picolyte[dungeon.picolyte-41]||zero;
  const w=base.map((v,i)=>v+obj[i]+picolyte[i]);
  // A full heart is eight GBA health units. The browser counts hearts.
  if(hp<=1)w[4]+=5;
  if(!road.bombs)w[6]+=3;
  if(!(dungeon.wind?.arrows??road.arrows))w[7]+=3;
  if(dungeon.rupees<=10)w[2]++;
  const figures=R.modifier[dungeon.allFigurines?1:0],fusions=R.modifier[road.allFusions?2:0];
  return w.map((v,i)=>Math.max(0,v+figures[i]+fusions[i]))
 }
 function roll(table){
  // The first Woods orchestrator disables random drops until Ezlo joins.
  if(room==='dojo'||room==='woods'&&stage>=23&&stage<26)return 0;
  const w=weights(table);
  if(!w)return 0;
  const total=w.reduce((a,b)=>a+b,0);
  if(!total)return 0;
  // Bits 24–27 of the same roll determine the starting slot.
  const rnd=itemDrops.random();
  let ticket=rnd%total;
  for(let n=0,i=rnd>>>24&15;n<16;n++,i=(i+1)&15){
   ticket-=w[i];
   if(ticket<0)return R.items[i]
  }
  return 0
 }
 const models={63:'ItemSecretSeashell',84:'ItemRupeeGreen',85:'ItemRupeeBlue',86:'ItemRupeeRed',
  87:'ItemRupeePurple',88:'ItemRupeeSilver',89:'ItemRupeeGold',92:'KinstoneBag',93:'ItemBomb',94:'ItemArrow',95:'ItemRecoveryHeart',96:'ItemFairy'};
 function spawn(id,x,z,layer,fixedPiece,scatter){
  if(room==='castleNorth'&&dungeon.wild?.ambush)return;
  const r=dungeon.road;
  if(!id||id===63&&!dungeon.earth||id===93&&!r.bag||id===94&&!dungeon.wind?.bow)return;
  let param=fixedPiece?.piece??0;
  if(id>=252&&id<=254){
   if(!r.kinstone||stones>=4)return;
   param=R.kinstones[id-252][itemDrops.random()&63];
   if(!param)return;
   id=92;stones++
  }
  if(!models[id])return;
  const floor=groundHeight(x,z,layer);
  const actor=fixedPiece?townRent.stone(townFusionData.shapes[param],0,active,1.04):
   asset(models[id],active,x,z,id===63?.69:id===95?.53:.57,floor+.07);
  if(fixedPiece){actor.center.set(.38,.4);actor.position.set(x,floor+.07,z)}
  if(id===96)actor.traverse(m=>{if(m.isMesh)shrineTint(m,0xffd5ec,0x652940)});
  actor.userData.drop=id;
  const shade=shadow(active,x,z,.38);shade.position.y=floor+.027;
  loose.push({id,param,actor,shade,floor,age:0,fixedPiece,scatter})
 }
 // takkuri.c StealRupees and rupee.c Rupee_Init. Each scattered Rupee
 // gets one random word for its direction and speed and a kind-10 timer.
 function stealRupees(){
  const money=dungeon.rupees||0,count=Math.min(5,money),p=hero.position;
  const [id,value]=money>=500?[86,20]:money>=100?[85,5]:[84,1];
  dungeon.rupees=money-count*value;
  for(let i=0;i<count;i++){
   const r=itemDrops.random(),angle=(r>>>16&31)*pi/16,speed=(r&480)/4096;
   spawn(id,p.x,p.z,1,null,{dx:sin(angle)*speed,dz:-cos(angle)*speed,t:0,h:0,v:0x28000})
  }
 }
 function bounceRupee(d,age){
  const p=d.actor.position,a=d.scatter;
  // BounceUpdate at 080044EC uses Q16.16 vertical speed and gravity.
  while(a.v!==null&&a.t+1<=age){
   a.t++;a.h+=a.v;a.v-=40*256;
   if(a.h<=0){
    a.h=-1;a.v=-a.v>>>1;a.v+=a.v>>>2;
    if(a.v<0xc000){a.h=0;a.v=null}
   }
   if(valid(p.x+a.dx,p.z))p.x+=a.dx;else a.dx*=-1;
   if(valid(p.x,p.z+a.dz))p.z+=a.dz;else a.dz*=-1
  }
  d.floor=groundHeight(p.x,p.z,1);
  d.shade.position.set(p.x,d.floor+.027,p.z);
  return Math.max(0,a.h)/1048576
 }
 function enemy(record,p,stole=false){
  const {subtype:id,type}=record;
  if(id===23)return spawn(R.like[(stole?3:0)+type],p.x,p.z,1);
  // Enemy-specific death handlers override the default DeathFx table.
  if((id===0||id===2)&&type||id===1&&type>=2)return;
  const table=id===1&&type===1?1:id===7&&type?9:R.enemyIds[id];
  spawn(roll(table),p.x,p.z,1)
 }
 function jar(o,x,z){
  if(o.record.type!==0)return;
  const i=Math.floor(z)*W+Math.floor(x),t=landTypes[i];
  if(room==='cc0'&&groundCodes[i]===33)return;
  if([56,57,58,793].includes(t)||flames.here()&&flames.openHole(x,z))return;
  spawn(roll(19),x,z)
 }
 function leaves(tile,x,z,loot){
  const table=room==='village'?17:R.foliage[tile];
  if(!table)return;
  const i=loose.length;
  spawn(roll(table),x,z);
  // The blade is already touching this plant. Even a cut on the
  // return trip can catch its drop before the usual bounce.
  const drop=loose[i];
  if(!drop||!loot||!canCarry(drop.id))return drop;
  carry(i,loot)
 }
 // Springs and Kinstone rooms own the flight paths and reward flags. Their
 // callback consumes the same actor as walking into it would, without healing.
 function trackFairy(actor,claim){
  actor.userData.drop=96;
  fairies.set(actor,claim)
 }
 // Room pickups own their flags and unlock conditions. A claim may
 // return the room's normal item presentation to run on delivery.
 function trackPickup(actor,floor,claim,eligible=()=>true,shade=null){
  placed.set(actor,{actor,floor,claim,eligible,shade})
 }
 function carried(actor){
  const d=placed.get(actor);
  return !!(d?.carried||d?.origin)
 }
 function exposed(d){
  return !d.carried&&d.actor.visible&&d.actor.parent===active&&d.eligible()
 }
 function canCarry(id){
  return id===63||!!values[id]||id===92||id===93||id===94||id===95
 }
 function carry(i,loot){
  const [d]=loose.splice(i,1);
  d.shade.removeFromParent();d.actor.visible=true;loot.push(d)
 }
 function gather(p,loot){
  // Reserve at contact on either leg. A carried drop no longer bounces,
  // expires, responds to the Gust Jar or pays out on walking contact.
  for(let i=loose.length-1;i>=0;i--){
   const d=loose[i];
   if(canCarry(d.id)&&d.age>=12&&boomerangContact(p,d.actor.position,d.floor))carry(i,loot)
  }
  for(const d of placed.values()){
   if(d.origin||!exposed(d)||!boomerangContact(p,d.actor.position,d.floor))continue;
   d.carried=true;
   if(d.shade)d.shade.visible=false;
   loot.push(d)
  }
  // Keep the blades visible under a mixed catch. Center the last row
  // and scale each model from its original size, independent of flight time.
  const scale=loot.length===1?1:loot.length===2?.8:.64;
  for(let i=0;i<loot.length;i++){
   const d=loot[i],o=d.actor,row=Math.floor(i/3),columns=Math.min(3,loot.length-row*3);
   d.size??=o.scale.x;
   o.scale.setScalar(d.size*scale);
   o.rotation.set(d.id===95?-.94:-.76,.42*sin(time*7+i),0);
   o.position.copy(p);
   o.position.y+=.4+.57*row;
   o.position.x+=pickupOffsets[columns-1][i%3]
  }
 }
 function deliver(loot){
  if(!loot.length)return;
  const drops=[],awards=[];
  for(const d of loot){
   if(d.claim){
    placed.delete(d.actor);
    if(d.size!==undefined)d.actor.scale.setScalar(d.size);
    d.actor.position.copy(hero.position);
    const award=d.claim();
    if(award){d.actor.visible=false;awards.push(award)}
   }else{
    d.actor.removeFromParent();drops.push(d)
   }
  }
  loot.length=0;
  if(drops.length)take(drops);
  // begin() ignores a second script while the first is playing.
  if(awards.length)begin((function*(){
   for(const award of awards)yield* award
  })())
 }
 function canBottle(){
  return hp>0&&(!tiny||townRoute.macro())&&!sequence&&$('shade').hidden&&!rolling&&!heldStone&&!rockBusy()&&
   !roadItems.holding&&!roadItems.spinning&&!roadItems.charging&&!gust.active&&!windCap.active&&
   toolsAvailable()&&!flippers.falling&&!flames.inPit&&!flames.casting&&!palaceMotion.airborne()&&
   !sky.busy()&&!windCombat.aiming&&!fortRoute.digging&&
   !dungeon.road.bean&&!darkEnemies.cursed()
 }
 // X swings in the current direction.
 // Test the gameplay floor and the intervening lane, never the floating mesh.
 function fairyTarget(forward=false){
  if(!(loose.length||fairies.size)||!dungeon.road||!bootsQuest.openBottle()||!canBottle())return;
  const p=hero.position,u=sin(hero.rotation.y),v=cos(hero.rotation.y);
  let best,range=1.55;
  function consider(actor,floor){
   if(actor.parent!==active||!onHeroLevel(floor))return;
   const dx=actor.position.x-p.x,dz=actor.position.z-p.z,dist=hypot(dx,dz);
   if(dist>=range||forward&&(dx*u+dz*v<0||abs(dx*v-dz*u)>.79))return;
   for(let r=.25;r<dist-.33;r+=.2){
    if(!valid(p.x+dx*r/dist,p.z+dz*r/dist))return
   }
   best=actor;range=dist
  }
  for(const d of loose)if(d.id===96&&d.age>=12)consider(d.actor,d.floor);
  for(const actor of fairies.keys())if(actor.visible&&actor.userData.drop===96)consider(actor,groundHeight(actor.position.x,actor.position.z));
  if(best)best.userData.name='Catch Fairy';
  return best
 }
 function* swingBottle(slot){
  const owner=active;
  let checked=false,caught=false;
  cue(hero,'bottle_swing',null,35/60,.035);
  // The bottle reaches full extension on frame four of the native swing.
  yield {kind:'bottle',duration:35/60,step(t){
   if(checked||t*35<4-1e-8)return;
   checked=true;
   // Walking can move either side of the catch before the hand reaches out.
   const actor=fairyTarget(true);
   if(!actor||owner!==active||actor.parent!==owner||!bootsQuest.empty(slot))return;
   const i=loose.findIndex(d=>d.actor===actor);
   if(i>=0)loose.splice(i,1)[0].shade.removeFromParent();
   else{
    const claim=fairies.get(actor);
    if(!claim||!actor.visible||actor.userData.drop!==96)return;
    claim();fairies.delete(actor)
   }
   actor.removeFromParent();this.fairy=actor;caught=true;
   (dungeon.road.brews??={})[slot]=40;
   sound(3);saveGame()
  }};
  release(hero);
  if(caught&&owner===active)return item(40,'ItemBottleFairy')
 }
 function useBottle(slot){
  if(!canBottle()||slash||!bootsQuest.bottles.includes(slot))return;
  if(bootsQuest.empty(slot))return useMovingTool(swingBottle(slot));
  if(bootsQuest.potion(slot))return bootsQuest.drink(slot);
  if(townRent.bottled(slot))return townRent.drink(slot);
  if(wildTown.milkCount(slot))return wildTown.drink(slot);
  nearest();
  const target=near?.userData;
  if(target?.pour&&bootsQuest.canPour(slot,target.accepts)){
   face(hero,near);begin(target.pour(slot))
  }else if(target?.equip)note(target.equip+' and press H.');
  else note(bootsQuest.waterIn(slot)?'Stand beside a matching bean or a fireplace.':'Stand beside the dog dish.')
 }
 // Walking, suction and Boomerang catches share limits and fixed-piece claims.
 // Save a mixed catch once, after all of its items have been credited.
 function take(drops){
  let hearts=0,shells=0,arrows=0,bombs=0,pieces=0,money=0;
  for(const {id,param,fixedPiece} of drops){
   if(id===95)hearts++;
   else if(id===96)hearts=maxHearts();
   else if(id===63)shells++;
   else if(id===94)arrows+=5;
   else if(id===93)bombs+=5;
   else if(id===92){
    if(townFusion.give(param))pieces++;
    fixedPiece?.claim()
   }else money+=values[id]
  }
  const labels=[];
  if(hearts)recoverHearts(hearts);
  if(shells){
   const before=dungeon.shells||0;
   dungeon.shells=Math.min(999,before+shells);
   const added=dungeon.shells-before;
   if(added)labels.push('+'+added+' Mysterious Shell'+(added===1?'':'s'))
  }
  if(arrows){
   const before=dungeon.wind.arrows||0,added=windCombat.addArrows(arrows)-before;
   if(added>0)labels.push('+'+added+(added===1?' arrow':' arrows'))
  }
  if(bombs){
   const r=dungeon.road,before=r.bombs||0;
   r.bombs=Math.min(bombCapacity(r),before+bombs);
   const added=r.bombs-before;
   if(added>0)labels.push('+'+added+(added===1?' bomb':' bombs'))
  }
  if(pieces)labels.push(pieces===1?'Kinstone piece':pieces+' Kinstone pieces');
  if(money){
   const added=creditRupees(money);
   labels.push(added?'+'+added+(added===1?' Rupee':' Rupees'):'Wallet full')
  }
  if(labels.length){
   const summary=labels.join(' · ');
   note(summary.length>36?drops.length+' items collected':summary)
  }
  sound(hearts?3:2);hud();
  if(stage>=28)journeyGoal(false);
  saveGame()
 }
 // Keep enough speed to catch a pickup while walking backwards.
 function pull(d,dt){
  const p=hero.position,q=d.actor.position,dist=gustPickupDistance(q,d.inhaling);
  if(!dist)return false;
  if(d.claim)d.origin??=q.clone();
  // Keep a fresh leaf drop visible in front of Link until the bounce
  // reaches its collectible frame, even when the plant was very close.
  const stop=d.inhaling&&d.age<12?.74:0;
  const f=Math.min(Math.max(0,1-stop/dist),dt*Math.max(7,15/dist));
  q.x+=(p.x-q.x)*f;q.z+=(p.z-q.z)*f;
  if(d.shade){d.shade.position.x=q.x;d.shade.position.z=q.z}
  return true
 }
 // Room scripts may test Link against the original tile. If the stream
 // breaks before contact, put that pickup back without claiming its flag.
 function putBack(d){
  d.actor.position.copy(d.origin);
  if(d.shade){d.shade.position.x=d.origin.x;d.shade.position.z=d.origin.z}
  d.origin=null
 }
 function cancelPull(){
  for(const d of loose)if(d.inhaling)d.inhaling=false;
  for(const d of placed.values())if(d.origin)putBack(d)
 }
 function pullPlaced(dt){
  const caught=[];
  for(const d of placed.values()){
   if(exposed(d)&&onHeroLevel(d.floor)&&pull(d,dt)){
    if(distance(d.actor.position)<.77)caught.push(d)
   }else if(d.origin)putBack(d)
  }
  deliver(caught)
 }
 function update(dt,sucking=false){
  stones=0;
  if(sequence||hp<=0)return;
  if(dungeon.picolyte){
   dungeon.picolyteFrames=(dungeon.picolyteFrames||0)-dt*60;
   if(dungeon.picolyteFrames<=1e-8){
    delete dungeon.picolyte;delete dungeon.picolyteFrames
   }
  }
  let caught;
  for(let i=loose.length-1;i>=0;i--){
   const d=loose[i],{actor,shade}=d,q=actor.position;
   const age=d.age+=dt*60;
   // ItemOnGround: 1.875 px/frame, gravity 40/256. Collection opens
   // at the apex. Blink for the last 90 of 600 pickup frames.
   const air=d.scatter?bounceRupee(d,age):Math.max(0,age*(1.875-age*20/256)/16);
   // Keep the heart silhouette readable from the overhead camera.
   if(d.id===95)actor.rotation.set(-.94,.34*sin(age*.07),0);
   else actor.rotation.y+=dt*3.1;
   q.y=d.floor+(d.id===96?.67+.16*sin(age/15):.12+air+.058*sin(age*.095));
   // ItemOnGround_Kind5 bounces like a normal drop but has no expiry.
   const permanent=!!d.fixedPiece,expires=d.scatter?132:612;
   actor.visible=shade.visible=permanent||age<expires-90||Math.floor(age/4)%2===0;
   const level=onHeroLevel(d.floor);
   const pulled=level&&sucking&&pull(d,dt);
   if(d.inhaling&&!pulled)d.inhaling=false;
   if(d.id===96&&action?.kind==='bottle'&&action.elapsed<4/60)continue;
   const available=permanent||age<expires,collect=age>=12&&available&&level&&distance(q)<.77;
   if(!collect&&available)continue;
   actor.removeFromParent();shade.removeFromParent();loose.splice(i,1);
   if(collect)(caught??=[]).push(d)
  }
  if(caught)take(caught);
  if(placed.size){
   if(sucking)pullPlaced(dt);
   else cancelPull()
  }
 }
 return {enter,weights,roll,spawn,stealRupees,enemy,jar,leaves,update,loose,trackFairy,fairyTarget,canBottle,useBottle,
  trackPickup,carried,gather,deliver,cancelPull,random:()=>Math.floor(gameRandom()*0x80000000)}
})();
