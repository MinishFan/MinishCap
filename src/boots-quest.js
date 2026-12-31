'use strict';
// Rem, the Town Minish, the ranch family and Syrup. All actor and script
// coordinates are in room pixels. Only completed script steps enter the save.
const bootsQuest=(()=>{
 const state=()=>dungeon.wild??={};
 const entities=()=>wildROM.entities[room]||[];
 const entry=(id)=>entities().find(e=>e.script===id);
 const speed=script=>ops(script,'SetEntitySpeed')[0][0]/256;
 const waits=script=>ops(script,'Wait').map(([frames])=>frames);
 const remScene='RemFallingAsleep',lon='TalonGotKey',girl='MalonLostKey';
 let rem,remCounter,talon,malon,syrup,mushroom,displayPair,keyObject,door,patrol,craft,slumber,selection,carrying,herd;
 function person(e,name,key,h,talk){
  if(!e)throw Error('Missing '+name+' record in '+room);
  const o=roadActor(name,key,e,h,talk);
  // The ranch family only speaks to full-size Link. Keep their bodies
  // solid at both sizes and refresh the prompt at the outdoor stump.
  if(name==='Talon'||name==='Malon')fullSizeNpc(o,o.userData.talk);
  if(key==='NpcTarin')for(const part of o.children)if(/^(backpack|strap)_/.test(part.name))part.visible=false;
  o.userData.script=e.script;return o
 }
 function counter(p,x,y,talk){
  // An interaction rectangle extends over the front of the counter. Never
  // move the character's feet to this point or use it for collision.
  return roadPoint(p.userData.name,x,y,()=>talk(p))
 }
 function* show(o,bank,id){
  for(const page of textPages(o.userData.name,bank,id))yield {...page,actor:o}
 }
 function* present(model){
  const gift=asset(model,hero,0,.24,.84,1.8);
  gift.userData.award=true;hero.rotation.y=0;sound(2);cue(hero,'item_get_st','item_get_lp');
  yield {duration:hero.animation.clip.frames/60,step(t){
   gift.visible=t>.48;gift.position.y=1.55+.88*Math.min(1,Math.max(0,(t-.48)/.52))
  }};
  gift.removeFromParent();cue(hero,'item_get_ed',null,.32);yield wait(19)
 }
 function rowOfShoes(x,y,h,size){
  const pair=asset('ItemPegasusBoots',active,x/16,y/16,size,h+groundHeight(x/16,y/16));
  pair.rotation.y=-.28;return pair
 }
 // A single shared glyph for the floating sleep marks. Keep them on
 // Rem's display rig so neither collision nor the counter target moves.
 let sleepInk;
 function drift(){
  const marks=slumber.marks.children;
  for(let i=0;i<marks.length;i++){
   const t=(.17+i/3+rem.animation.frame/120)%1;
   const mark=marks[i];
   mark.position.set(-.42-.63*t+.043*sin(pi*4*t),1.42+.7*t,.14-.64*t);
   mark.scale.setScalar((.26+.2*t)*Math.min(1,8*t,8*(1-t)))
  }
 }
 function sleep(fade=0){
  if(!sleepInk){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
   const g=canvas.getContext('2d');
   g.textAlign='center';g.textBaseline='middle';g.font='italic 900 101px Georgia, serif';
   g.strokeStyle='#432435';g.lineJoin='round';g.lineWidth=15;
   g.strokeText?.('Z',62,70);g.fillStyle='#ffefb6';g.fillText?.('Z',62,70);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
   sleepInk=new T.SpriteMaterial({map,depthWrite:false,toneMapped:false})
  }
  slumber={marks:group(rem)};
  slumber.marks.name='Sleep marks';
  for(let i=0;i<3;i++)slumber.marks.add(new T.Sprite(sleepInk));
  for(const slot of rem.animation.faces)if(slot.eyes){
   slumber.eyes=slot.variants;
   slot.variants=[slumber.eyes[1],slumber.eyes[1]]
  }
  cue(rem,'sleep',null,0,fade);drift()
 }
 function* doze(){
  const p='PlayerAtRem',delay=waits(p);
  yield motion(hero,moves(p)[0],speed(p));yield wait(delay[0]);
  hero.rotation.y=pi;yield wait(delay[1]);face(hero,rem);yield wait(delay[2]);
  sleep(.28);sound(3);
  const start=displayPair.position.clone();
  yield {...wait(24),step(t){
   displayPair.position.y=start.y+sin(pi*t)*.73;
   displayPair.rotation.y=-.28+sin(2*pi*t)*.24
  }};
  state().remAsleep=true;journeyGoal()
 }
 function* talkRem(){
  if(tiny)return;
  const w=state(),speech=lines(remScene);
  if(w.boots){
   const index=craft?6:5;craft=!craft;
   yield* show(rem,68,speech[index]);rem.rotation.y=0;return
  }
  if(!w.remAsleep){
   yield* show(rem,68,lines('Rem')[+!!w.greetedRem]);
   w.greetedRem=true;journeyGoal();return
  }
  rem.rotation.y=0;
  if(!w.mushroom){yield* show(rem,68,speech[0]);return}
  const delay=waits(remScene);
  yield* present('ItemSleepyMushroom');yield wait(delay[0]);hero.rotation.y=pi;
  for(const slot of rem.animation.faces)if(slot.eyes)slot.variants=slumber.eyes;
  slumber.marks.removeFromParent();slumber=null;
  cue(rem,'wake',null,0,.12);yield wait(delay[1]);face(rem,hero);yield wait(delay[2]);
  yield* show(rem,68,speech[1]);yield wait(delay[3]);rem.rotation.y=0;yield wait(delay[4]);
  yield* show(rem,68,speech[2]);yield wait(delay[5]);
  cue(rem,'work');
  const y=displayPair.position.y;
  yield {...wait(delay[6]),step(t){
   displayPair.position.y=y+.08*abs(sin(t*pi*12));displayPair.rotation.y=-.28+sin(t*pi*12)*.18
  }};
  release(rem);face(rem,hero);yield* show(rem,68,speech[3]);
  displayPair.visible=false;yield* item(21,'ItemPegasusBoots');
  hero.rotation.y=pi;yield* show(rem,68,speech[4]);
  rem.rotation.y=0;w.mushroom=false;w.boots=true;journeyGoal()
 }
 function shop(){
  const e=entities().find(e=>e.kind==='npc'&&e.subtype===55);
  rem=person(e,'Rem','Rem',1.73,null);
  if(!state().boots)displayPair=rowOfShoes(119,74,.82,.59);
  if(state().remAsleep&&!state().boots)sleep();
  remCounter=counter(rem,e.x,e.y+16,talkRem);
  remCounter.visible=!tiny;
  // Old saves could be inside the counter, in its enclosed rear space,
  // or inside the shoe display. Never move a valid ladder or pot landing.
  const {x,z}=hero.position;
  if(z>=2&&z<6&&x>=4&&x<13&&!valid(x,z)){
   if(x>=9)placeAt(hero,x*16,54);
   else if(tiny)placeAt(hero,116,100);
   else placeAt(hero,e.x,96)
  }
 }
 // MacroShoe_Init stores half-extents in room pixels. The two conditional
 // entity lists are selected by the sleep scene and the Pegasus Boots.
 const shoes=wildROM.entities.shoeBench.filter(e=>e.kind==='object'&&e.subtype===124);
 function shoePresent(e,w){
  if(e.list===0xdbb50)return !w.remAsleep&&!w.boots;
  if(e.list===0xdbb70)return !!w.boots;
  return true
 }
 function benchBlocked(x,z){
  const w=state();
  // At bench scale the actor's origin is behind the table edge. Keep
  // a fixed footprint for each pose, independent of the animated hands.
  const dx=(x-10)/(w.boots?2.8:2.55),dz=(z-4)/(w.boots?2.7:2.2);
  if(dx*dx+dz*dz<1)return true;
  return shoes.some(e=>shoePresent(e,w)&&abs(x*16-e.x)<(e.type?48:52)&&abs(z*16-e.y)<(e.type?16:32))
 }
 function bench(){
  const w=state();
  const children=entities().filter(e=>e.list===(w.boots?0xdbb10:0xdbad0)&&e.kind==='npc');
  // The detailed table map sees the same sleeping merchant at Minish scale.
  rem=actor('Rem','Rem',160,54,7.28);
  if(!w.boots){
   rem.position.y-=3.1;sleep()
  }else{
   rem.position.y-=2.68;rem.rotation.x=.04;cue(rem,'work')
  }
  for(const e of shoes)if(shoePresent(e,w)){
   // Use a pair of the supplied boots to fill the wide shoe hitbox.
   for(const side of [-1,1]){
    const boot=rowOfShoes(e.x+side*(e.type?24:25),e.y,.012,e.type?2.48:2.79);
    boot.rotation.y=e.type?pi/2:side*.37
   }
  }
  // sub_0806AA50 advances the speakers beginning with the Minish approached
  // by Link. They hop in sequence and mark the witch's hut on the first talk.
  const helpers=children.map(e=>person(e,'Town Minish','ForestMinish',1.17,function*(p){
   const first=w.boots?16:w.remMinish?31:28;
   const queue=[p,...helpers.filter(o=>o!==p)];
   for(let j=0;j<queue.length;j++){
    const speaker=queue[j];face(speaker,hero);
    const base=speaker.position.y;
    yield {...wait(18),step(t){speaker.position.y=base+.34*sin(t*pi)}};
    yield* show(speaker,68,first+j)
   }
   if(first===28){w.remMinish=true;sound(3);journeyGoal()}
  }));
  for(const helper of helpers)face(helper,hero);
  const {x,z}=hero.position;
  if(benchBlocked(x,z)||!w.remAsleep&&!w.boots&&z>=16&&z<17&&!valid(x,z)){
   // Recover an older save on the nearest clear side of a shoe. The
   // return ladder is a trigger and must never be a repair destination.
   for(let r=1;r<=16;r++)for(const [u,v] of [[x,z+r/4],[x,z-r/4],[x-r/4,z],[x+r/4,z]]){
    if(v<17&&valid(u,v)){placeAt(hero,u*16,v*16);return}
   }
   placeAt(hero,280,271)
  }
 }
 function* giveKey(){
  const t=moves(lon),m=moves(girl),p='PlayerGiveKey',tw=waits(lon),mw=waits(girl);
  const ts=speed(lon),ms=speed(girl);
  yield wait(tw[0]);yield marchTogether([
   motion(hero,moves(p)[0],speed(p)),motion(talon,t[0],ts),motion(malon,m[0],ms)
  ]);
  malon.rotation.y=0;face(talon,hero);
  yield wait(waits(p)[0]);hero.rotation.y=pi/2;yield wait(tw[1]);
  yield* present('ItemSmallKey');face(hero,talon);
  yield* show(talon,32,lines(lon)[0]);yield wait(tw[2]);
  yield motion(talon,t[1],ts);yield wait(tw[3]);
  yield motion(talon,t[2],ts);yield wait(tw[4]);
  door=true;sound('doorOpen');yield motion(talon,t[3],ts);yield wait(tw[5]);
  talon.visible=false;door=false;sound('doorClose');
  yield* show(malon,32,lines(girl)[1]);yield motion(malon,m[1],ms);
  malon.rotation.y=pi;yield wait(mw[0]);door=true;sound('doorOpen');
  malon.visible=false;yield wait(mw[1]);door=false;sound('doorClose');
  const w=state();w.ranchKey=false;w.ranchOpen=true;journeyGoal()
 }
 function ranch(){
  const w=state();
  if(w.ranchOpen)return;
  if(!w.remMinish){
   person(entry('MalonAtRanch'),'Malon','NpcMarin',1.44,function*(o){
    if(!tiny)yield* show(o,32,lines('MalonAtRanch')[0]);o.rotation.y=0
   });return
  }
  malon=person(entry(girl),'Malon','NpcMarin',1.44,function*(o){
   if(!tiny)yield* show(o,32,lines(girl)[0]);o.rotation.y=0
  });
  talon=person(entry('TalonLostKey'),'Talon','NpcTarin',1.68,function*(o){
   if(tiny)return;
   if(w.ranchKey)yield* giveKey();
   else yield* show(o,32,ops('TalonLostKey','SetIntVariable')[0][0]&255)
  });
  patrol={target:0,turns:0,pause:0}
 }
 function search(dt){
  // Talon's two MoveTo targets are separated by six sub_08065780 turns.
  const n='TalonLostKey',p=talon.position,frames=dt*60;
  if(patrol.pause>0){patrol.pause-=frames;return}
  if(patrol.turns){
   patrol.turns--;patrol.pause=[10,20,30,18,28,38,12,24][gameRandom()*8|0];
   talon.rotation.y=(gameRandom()*4|0)*pi/2;return
  }
  const [x,y]=moves(n)[patrol.target],dx=x/16-p.x;
  p.x+=Math.sign(dx)*Math.min(abs(dx),frames*speed(n)/16);
  p.z=y/16;p.y=groundHeight(p.x,p.z)+.04;talon.rotation.y=Math.sign(dx)*pi/2;
  if(p.x===x/16){patrol.target=1-patrol.target;patrol.turns=6}
 }
 // Neither supplied actor set has a cow. Use a single shared piebald coat
 // with three materials for the entire herd, and hinge each leg separately.
 const milk=0xfff1cc,ink=0x382a2a,pink=0xe68c7f,soft=new T.SphereGeometry(1,7,4);
 const coat=new T.SphereGeometry(1,16,10),colors=[];
 for(let i=0;i<coat.attributes.position.count;i++){
  const {x,y,z}=new V().fromBufferAttribute(coat.attributes.position,i);
  const spot=abs(x)>.55&&((z+.32+.17*x)**2+(y-.32)**2<.24||
   (z-.55)**2+(y+.07*x)**2<.12)||y>.78&&z<-.11;
  const c=new T.Color(spot?ink:milk);colors.push(c.r,c.g,c.b)
 }
 coat.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const coatMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
 // Share the coat material with the pink muzzle, nostril surround and udder.
 const muzzle=soft.clone(),rose=new T.Color(pink);
 muzzle.setAttribute('color',new T.Float32BufferAttribute(
  Array.from({length:muzzle.attributes.position.count},()=>rose.toArray()).flat(),3));
 function pinkPart(parent,x,y,z,w,h,d){
  const o=new T.Mesh(muzzle,coatMat);o.position.set(x,y,z);o.scale.set(w,h,d);
  o.castShadow=o.receiveShadow=true;parent.add(o);return o
 }
 function cow(e){
  const root=placeAt(group(active),e.x,e.y,0),body=new T.Mesh(coat,coatMat);
  body.castShadow=body.receiveShadow=true;body.position.y=.79;body.scale.set(.55,.53,.78);
  root.add(body);root.userData.name='Cow';root.userData.rom=e.addr;shadow(root,0,0,.84);
  const face=group(root,0,1.05,.54),tail=group(root,0,1.03,-.74),legs=[],ears=[];
  mesh(face,soft,milk,0,0,.19,.44,.407,.4);
  const snout=pinkPart(face,0,-.128,.48,.35,.21,.23);
  mesh(tail,cylinder,milk,0,-.22,0,.043,.48,.043);
  mesh(tail,soft,ink,0,-.48,0,.074,.14,.08);
  pinkPart(root,0,.41,-.26,.27,.15,.25);
  for(const s of [-1,1]){
   for(const z of [-.42,.4]){
    const leg=group(root,s*.325,.69,z);legs.push(leg);
    mesh(leg,soft,milk,0,-.256,0,.15,.36,.15);
    mesh(leg,soft,ink,0,-.58,0,.15,.125,.164)
   }
   ears.push(mesh(face,soft,ink,s*.448,.147,.072,.235,.094,.14));
   ears[ears.length-1].rotation.z=s*.28;
   mesh(face,cone,milk,s*.296,.37,.075,.09,.26,.095).rotation.z=-s*.51;
   mesh(face,soft,ink,s*.206,.096,.52,.057,.091,.042);
   mesh(face,soft,ink,s*.123,-.1,.69,.041,.046,.026)
  }
  mesh(face,soft,ink,-.105,.298,.352,.166,.074,.12).rotation.x=.74;
  let dir=e.type2&3,phase=0,frames=60+(gameRandom()*64|0),t=0;
  root.rotation.y=pi-dir*pi/2;
  // Cow_ShowDialogue in cow.c indexes the five DIALOG_MINISH rows by type.
  people.push(npc(root,function*(){
   yield* show(root,tiny?63:32,tiny?52+e.type:24);
   root.rotation.y=pi-dir*pi/2
  }));
  wildTown.trackAnimal(root,'Cow',e.layer);
  herd.push(dt=>{
   frames-=dt*60;t+=dt;
   if(frames<=0){
    phase=(phase+1)%3;frames=60+(gameRandom()*64|0);
    if(phase===1){
     dir=(dir+(gameRandom()<.5?1:3))&3;root.rotation.y=pi-dir*pi/2
    }
   }
   const walk=phase===1&&!(e.type2>>8);
   face.rotation.x=phase===2?.55+.16*sin(t*7):.06*sin(t*3);
   const chew=phase===2?Math.max(0,sin(t*7)):0;
   snout.position.y=-.128-.044*chew;
   for(let i=0;i<2;i++)ears[i].rotation.z=(i?1:-1)*(.28+.38*Math.max(0,sin(t*4+i*.7))**12);
   face.rotation.y=.12*sin(t*2);tail.rotation.z=.51*sin(t*3);
   legs.forEach((leg,i)=>leg.rotation.x=walk?.27*sin(t*8)*(i===0||i===3?1:-1):0);
   if(walk){
    const p=root.position,x=p.x+sin(root.rotation.y)*dt*15/16,z=p.z+cos(root.rotation.y)*dt*15/16;
    if(abs(x-e.x/16)>1||abs(z-e.y/16)>1||!wildTown.canMoveAnimal(root,x,z))frames=0;
    else p.set(x,groundHeight(x,z),z)
   }
  })
 }
 function* shove(o){
  const q=o.position,a=q.clone(),b=hero.position.clone(),dx=q.x-b.x,dz=q.z-b.z;
  const u=abs(dx)>abs(dz)?Math.sign(dx):0,v=u?0:Math.sign(dz);
  if(!valid(q.x+u,q.z+v)||abs(q.y-groundHeight(q.x+u,q.z+v))>.5){sound('block');return}
  cue(hero,'push');face(hero,o);sound('lift');
  yield {duration:.36,step(t){
   q.x=a.x+u*t;q.z=a.z+v*t;hero.position.lerpVectors(b,a,t);hero.position.y=b.y
  }};
  release(hero);
  if(o.palaceJar&&(darkCastle.here()?darkCastle:palace).pit(q.x,q.z)){
   yield {duration:.24,step(t){q.y=a.y-t*t*1.6}};
   breakJar(o,q.x,q.y,q.z)
  }else dungeon.objects[o.slot]=[16*q.x,16*q.z];
  journeyGoal()
 }
 function createKey(x,z){
  state().looseKey=[x,z];
  keyObject=asset('ItemSmallKey',active,x,z,.78,groundHeight(x,z)+.27);
  keyObject.userData.name='Lon Lon Ranch key';
  people.push(npc(keyObject,takeKey))
 }
 function* takeKey(){
  const w=state();
  if(tiny||!keyObject||w.ranchKey||w.ranchOpen)return;
  keyObject.removeFromParent();keyObject.visible=false;keyObject=null;
  yield* item(55,'ItemSmallKey');w.ranchKey=true;delete w.looseKey;journeyGoal()
 }
 function jarBreak(o,x,z){
  const w=state();
  if(room==='ranchHouse'&&o.record.type===55&&!w.ranchOpen&&!w.ranchKey&&!w.looseKey)createKey(x,z)
 }
 function strike(x,z,radius,radial=false){
  if((room!=='ranchHouse'&&room!=='ranchEast')||tiny)return;
  for(const o of fixtures)if(o.kind==='pot'&&o.solid&&o.visible){
   const p=o.position;
   if(radial?hypot(x-p.x,z-p.z)<=radius:inSwordReach(p.x,p.z,1.67))breakJar(o,p.x,p.y,p.z,true)
  }
 }
 function ranchHouse(){
  const w=state();
  if(room==='ranchHouse'&&w.ranchOpen)person(entities().find(e=>e.list===0xf3604),'Malon','NpcMarin',1.44,function*(o){
   if(!tiny)yield* show(o,32,14);o.rotation.y=0
  });
  // Pot_Init rejects another pot on the same cell. The key-bearing record
  // precedes a plain replacement at (168,56) in the USA entity list.
  const occupied=new Set();
  for(const e of entities())if(e.kind==='object'&&e.subtype===5){
   const cell=e.x+','+e.y;
   if(occupied.has(cell))continue;
   if(e.type===55&&w.looseKey){occupied.add(cell);continue}
   if(e.type===55&&(w.ranchKey||w.ranchOpen))continue;
   occupied.add(cell);
   const jar=fixture('pot',e.x/16,e.y/16,e);
   // A save made while carrying the quest jar has no live hand socket.
   if(e.type===55&&dungeon.objects[room+'.j'+e.addr]===null)delete dungeon.objects[room+'.j'+e.addr];
   placeJar(jar)
  }
  if(room==='ranchHouse'&&w.looseKey&&!w.ranchOpen&&!w.ranchKey)createKey(...w.looseKey)
 }
 // ItemForSale_Action1/2. Only a paid item can travel through the exit.
 function* selectMushroom(){
  carrying=true;sound('lift');cue(hero,'carry','idle_carry');
  const start=mushroom.position.clone();
  yield {...wait(24),step(t){
   mushroom.position.copy(hero.position);mushroom.position.y+=1.91;
   mushroom.position.lerp(start,1-t)
  }};
  selection.userData.name='Put back mushroom';
  journeyGoal(false)
 }
 function putBack(){
  carrying=false;release(hero);
  mushroom.position.copy(selection.position);
  if(townFusion.done(20))mushroom.position.y+=.85;
  selection.userData.name='Wake-up mushroom';journeyGoal(false)
 }
 function* buy(){
  const w=state();if(w.mushroom||w.boots||tiny)return;
  const script=lines('Syrup');
  face(syrup,hero);release(syrup);
  yield* show(syrup,45,script[0]);
  if(yield* roadChoice('Buy',"Don't buy")){
   if(dungeon.rupees<60)yield* show(syrup,45,script[1]);
   else{
    dungeon.rupees-=60;hud();mushroom.visible=false;selection.visible=false;carrying=false;
    cue(syrup,'give');yield* item(56,'ItemSleepyMushroom');hero.rotation.y=pi;
    yield* show(syrup,45,script[2]);w.mushroom=true;stockRedPotion();journeyGoal()
   }
  }
  if(carrying)putBack();
  syrup.rotation.y=0;cue(syrup,'mix')
 }
 // Syrup and Beedle share all four slots. Preserve saved Red Potions
 // from before the shops stored individual USA bottle item numbers.
 const potion=id=>dungeon.road?.brews?.[id]||(dungeon.road?.redPotions?.[id]?36:0);
 const bottles=Object.freeze(['bottle','dogBottle','fusionBottle','goronBottle']);
 // Older saves keep the first bottle's two water flags directly on road.
 // Extra bottles keep their own water until that particular slot is used.
 function waterIn(id){
  const r=dungeon.road;
  if(id==='bottle')return r.mineral?'mineral':r.water?'water':undefined;
  return r.waters?.[id]
 }
 // Route hints need only check whether a suitable bottle exists.
 function waterSlot(kind){
  if(!kind)return waterSlot('water')||waterSlot('mineral');
  return bottles.find(id=>waterIn(id)===kind)
 }
 function takeWater(id){
  const kind=waterIn(id);
  if(!kind)return;
  if(id==='bottle')dungeon.road[kind]=false;
  else delete dungeon.road.waters[id]
 }
 function ownsBottle(id){
  const r=dungeon.road;
  if(id==='bottle')return !!(r.boughtBottle||waterIn(id));
  return bottles.includes(id)&&!!r[id]&&(id!=='dogBottle'||!dungeon.town?.dogFood)
 }
 function empty(id='bottle'){
  return ownsBottle(id)&&!waterIn(id)&&!potion(id)&&!townRent.bottled(id)&&!wildTown.milkCount(id)
 }
 function canPour(slot,kind){
  if(kind==='food')return slot==='dogBottle'&&dungeon.town?.dogFood;
  if(!bottles.includes(slot)||!ownsBottle(slot))return false;
  return kind==='either'?!!waterIn(slot):waterIn(slot)===kind
 }
 const openBottle=()=>bottles.find(empty);
 function fillWater(kind){
  const id=openBottle();
  if(!id)return false;
  if(id==='bottle')dungeon.road[kind]=true;
  else (dungeon.road.waters??={})[id]=kind;
  return true
 }
 function brew(type){
  if(type===40)return {name:'Fairy',model:'ItemBottleFairy',
   detail:'Restores up to four hearts.'};
  const model=({36:'RedPotionBottle',37:'WaterBottle',41:'RedPotionBottle',
   42:'OrangePicolyteBottle',43:'YellowPicolyteBottle',44:'MineralWaterBottle',
   45:'BluePicolyteBottle',46:'WhitePicolyteBottle'})[type];
  const effect=({41:'hearts',42:'Fairies',43:'Rupees',44:'Mysterious Shells',45:'items',46:'Kinstone pieces'})[type];
  return {...townGamesData.brews[type],model,detail:effect?
   'Find more '+effect+' for 15 seconds.':
   'Restores up to '+(type===37?'ten':'five')+' hearts.'}
 }
 function* fill(slot,type){
  const {price,model}=brew(type);
  dungeon.rupees-=price;(dungeon.road.brews??={})[slot]=type;
  hud();yield* item(type,model)
 }
 function drink(id){
  const type=potion(id);
  if(!type||sequence)return false;
  delete dungeon.road.brews?.[id];delete dungeon.road.redPotions?.[id];
  if(type===40)recoverHearts(4);
  else if(type>=41){
   dungeon.picolyte=type;dungeon.picolyteFrames=900
  }else recoverHearts(type===37?10:5);
  sound(2);hud();saveGame();return true
 }
 function* buyPotion(type){
  if(tiny||carrying)return;
  const slot=openBottle(),r=dungeon.road,flag=type===37?'triedBluePotion':'triedRedPotion';
  face(syrup,hero);release(syrup);
  yield* show(syrup,45,(type===37?2:4)+(r[flag]?0:1));
  if(!(yield* roadChoice('Buy',"Don't buy")))yield* show(syrup,45,10);
  else if(!slot)yield* show(syrup,45,12);
  else if(dungeon.rupees<brew(type).price)yield* show(syrup,45,11);
  else{
   r[flag]=true;
   cue(syrup,'give');yield* fill(slot,type);hero.rotation.y=pi;
   yield* show(syrup,45,6);journeyGoal()
  }
  syrup.rotation.y=0;cue(syrup,'mix')
 }
 function potionPoint(e,type){
  const p=roadPoint(brew(type).name,e.x,e.y,()=>buyPotion(type));
  Object.assign(p.userData,{rom:e.addr,script:e.script,approach:()=>!tiny&&!carrying})
 }
 // The mushroom and the fusion reward share one counter position.
 function stockRedPotion(){
  if(!townFusion.done(20))return;
  const [display,e]=fuserRoomsROM.potion;
  const o=asset('RedPotionBottle',active,display.x/16,display.y/16,.78,.85);
  o.userData.rom=display.addr;
  potionPoint(e,36)
 }
 function hut(){
  const e=entry('Syrup');
  syrup=person(e,'Syrup','NpcSyrup',1.96,null);
  cue(syrup,'mix');
  counter(syrup,e.x,e.y+24,function*(){
   if(carrying)return yield* buy();
   release(syrup);face(syrup,hero);yield* show(syrup,45,townFusion.done(20)?9:1);syrup.rotation.y=0;cue(syrup,'mix')
  });
  potionPoint(entry('CutsceneOrchestratorPotionBlue'),37);
  if(!state().mushroom&&!state().boots){
   const item=entities().find(o=>o.list===0xf9f88);
   mushroom=asset('ItemSleepyMushroom',active,item.x/16,item.y/16,.86,(townFusion.done(20)?.89:.04)+groundHeight(item.x/16,item.y/16));
   selection=roadPoint('Wake-up mushroom',item.x,item.y,function*(){
    if(carrying)putBack();else yield* selectMushroom()
   })
  }else stockRedPotion()
 }
 function populate(){
  rem=remCounter=talon=malon=syrup=mushroom=displayPair=keyObject=patrol=slumber=selection=null;
  door=craft=carrying=false;herd=[];
  if(room==='ranch'||room==='ranchEast')for(const e of entities())if(e.kind==='npc'&&e.subtype===49)cow(e);
  switch(room){
   case 'shoeShop':shop();break;
   case 'shoeBench':bench();break;
   case 'ranch':if(dungeon.earth)ranch();break;
   case 'ranchHouse':ranchHouse();break;
   case 'ranchEast':
    ranchHouse();
    if(state().ranchOpen)person(entry('TalonInside2'),'Talon','NpcTarin',1.68,function*(o){
     if(!tiny)yield* show(o,32,lines('TalonInside2')[0]);o.rotation.y=0
    });
    break;
   case 'syrup':hut();break
  }
 }
 function* hint(id){
  const w=state();yield wait(30);yield* textPages(E,11,id);yield wait(30);
  (w.hints??={})[id]=true;journeyGoal()
 }
 function update(dt){
  if(sequence)return;
  if(slumber)drift();
  for(const step of herd||[])step(dt);
  const w=state();
  if(room==='shoeShop'&&rem){
   remCounter.visible=!tiny;
   if(!w.remAsleep&&!w.boots&&w.dashHint&&!tiny)return begin(doze());
   for(const e of entities())if(e.kind==='ezlo_hint'){
    const n=e.msg&255;
    if(w.hints?.[n]||n===110&&!w.mushroom||e.type===2&&!tiny)continue;
    if(abs(hero.position.x*16-e.x)<e.rx&&abs(hero.position.z*16-e.y)<e.ry)return begin(hint(n))
   }
  }
  if(room==='syrup'&&carrying){
   if(rolling||slash||roadItems.holding||hero.position.z>7.5)putBack();
   else{
    mushroom.position.copy(hero.position);mushroom.position.y+=1.91;
    mushroom.position.z+=.26*cos(hero.rotation.y);mushroom.position.x+=.26*sin(hero.rotation.y)
   }
  }
  if(room==='ranch'&&talon?.visible&&patrol)search(dt);
  if(room==='ranchHouse'&&keyObject){
   keyObject.rotation.y+=dt*2.6;
   if(!tiny&&!heldStone&&distance(keyObject.position)<.72)return begin(takeKey())
  }
 }
 return {populate,update,strike,shove,jarBreak,benchBlocked,bottles,potion,drink,empty,openBottle,brew,fill,
  ownsBottle,canPour,waterIn,waterSlot,takeWater,fillWater,get carrying(){return !!carrying&&room==='syrup'},
  get doorOpen(){return door||!!state().ranchOpen}}
})();
