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
 const R=dropROM,loose=[],fairies=new Map(),rupees=new Map();
 const values={84:1,85:5,86:20,87:50,88:100,89:200};
 let area=0,stones=0;
 function enter(id){
  loose.length=stones=0;fairies.clear();rupees.clear();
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
 function leaves(tile,x,z){
  const table=room==='village'?17:R.foliage[tile];
  if(table)spawn(roll(table),x,z)
 }
 // Springs and Kinstone rooms own the flight paths and reward flags. Their
 // callback consumes the same actor as walking into it would, without healing.
 function trackFairy(actor,claim){
  actor.userData.drop=96;
  fairies.set(actor,claim)
 }
 // Room pickups own their flags, values and unlock conditions. Only
 // register real loose Rupees, never chest displays or Rupee Like bait.
 function trackRupee(actor,floor,claim,eligible=()=>true,shade=null){
  rupees.set(actor,{actor,floor,claim,eligible,shade})
 }
 function carried(actor){return !!rupees.get(actor)?.carried}
 function gather(p,loot){
  // Reserve at contact on either leg. A carried drop no longer bounces,
  // expires, responds to the Gust Jar or pays out on walking contact.
  for(let i=loose.length-1;i>=0;i--){
   const d=loose[i];
   if(!values[d.id]||d.age<12||!boomerangContact(p,d.actor.position,d.floor))continue;
   loose.splice(i,1);d.shade.removeFromParent();d.actor.visible=true;loot.push(d)
  }
  for(const d of rupees.values()){
   if(d.carried||!d.actor.visible||d.actor.parent!==active||
      !boomerangContact(p,d.actor.position,d.floor)||!d.eligible())continue;
   d.carried=true;
   if(d.shade)d.shade.visible=false;
   loot.push(d)
  }
  for(let i=0;i<loot.length;i++){
   const o=loot[i].actor;
   // Keep the colored face readable above the spinning blades.
   o.rotation.set(-.76,.42*sin(time*7+i),0);
   o.position.copy(p);
   o.position.y+=.3+.21*Math.min(i,3);
   if(i)o.position.x+=(i%2?1:-1)*Math.min(.48,.16*Math.ceil(i/2))
  }
 }
 function deliver(loot){
  let amount=0;
  for(const d of loot){
   if(d.claim){
    rupees.delete(d.actor);
    d.actor.position.copy(hero.position);
    d.claim()
   }else{
    d.actor.removeFromParent();amount+=values[d.id]
   }
  }
  if(amount)take({amount})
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
 function take({id,param,fixedPiece,amount=values[id]}){
  let label;
  if(id===95)recoverHearts(1);
  else if(id===96)hp=maxHearts();
  else if(id===63){dungeon.shells=Math.min(999,dungeon.shells+1);label='+1 Mysterious Shell'}
  else if(id===94){windCombat.addArrows(5);label='+5 arrows'}
  else if(id===93){
   const r=dungeon.road;
   r.bombs=Math.min(bombCapacity(r),r.bombs+5);label='+5 bombs'
  }else if(id===92){
   if(fixedPiece){townFusion.give(param);fixedPiece.claim()}
   else (dungeon.road.cavePieces??=[]).push(param);
   label='Kinstone piece'
  }else{
   const added=creditRupees(amount);
   label=added?'+'+added+(added===1?' Rupee':' Rupees'):'Wallet full'
  }
  if(label)note(label);
  sound(id===95||id===96?3:2);hud();
  if(stage>=28)journeyGoal(false);
  saveGame()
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
  const p=hero.position;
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
   const dx=q.x-p.x,dz=q.z-p.z,dist=hypot(dx,dz);
   const level=onHeroLevel(d.floor);
   if(level&&sucking&&dist<=gust.range&&dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)>.83*dist&&clearGustLine(q)){
    const f=Math.min(1,dt*7);q.x-=dx*f;q.z-=dz*f;
    shade.position.set(q.x,d.floor+.027,q.z)
   }
   if(d.id===96&&action?.kind==='bottle'&&action.elapsed<4/60)continue;
   const available=permanent||age<expires,collect=age>=12&&available&&level&&dist<.77;
   if(!collect&&available)continue;
   actor.removeFromParent();shade.removeFromParent();loose.splice(i,1);
   if(collect)take(d)
  }
 }
 return {enter,weights,roll,spawn,stealRupees,enemy,jar,leaves,update,loose,trackFairy,fairyTarget,canBottle,useBottle,
  trackRupee,carried,gather,deliver,random:()=>Math.floor(gameRandom()*0x80000000)}
})();
