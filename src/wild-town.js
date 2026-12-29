'use strict';
// UpdateGlobalProgress skips directly from 2 to 4 at SOUGEN_08_TORITSUKI.
// The room itself never switches to a different collision or graphics bank.
const wildTown=(()=>{
 const step=[[0,-1],[1,0],[0,1],[-1,0]];
 const adapted=new Map();
 // Contact boxes from USA 0x111154, left-facing. Cat animation 6 at
 // 0x111204 has 13 startup frames followed by five live frames.
 const paws=[[5,-1,4,2],[1,3,4,4],[-7,4,8,4],[-12,3,4,4]];
 let cats=[];
 function resetCats(){cats=[]}
 function watchCats(dt){
  if(sequence||!cats.length)return;
  for(const a of cats){
   const {p,e}=a,pos=p.position;
   const dx=Math.floor(hero.position.x*16)-Math.floor(pos.x*16),dy=Math.floor(hero.position.z*16)-e.y;
   const exposed=tiny&&townRoute.layer()===e.layer&&!flippers.swimming&&onHeroLevel(pos.y);
   if(!exposed){
    if(a.alert||a.attack){release(p);a.alert=a.attack=0}
    continue
   }
   if(a.attack){
    // At higher game speeds one update can cross several claw boxes.
    const end=Math.min(18,a.attack+dt*60);
    for(let n=Math.max(13,Math.floor(a.attack));n<end&&!a.hit;n++){
     const [x,y,w,h]=paws[Math.min(n-13,3)];
     if(abs(dx+a.dir*x)<=w+2&&abs(dy-y)<=h+2){
      // USA collision matrix row 0xA8, player column 0 (0xC8734).
      roadHurt(6/8,30/60);a.hit=true
     }
    }
    a.attack=end;
    if(end===18){a.attack=0;a.recover=20;release(p)}
    continue
   }
   if(a.recover>0){a.recover-=dt*60;continue}
   if(dx>=(a.dir>0?-16:-40)&&dx<=(a.dir>0?32:8)&&dy>=-4&&dy<=52){
    if(!a.alert)cue(p,'listen');
    a.alert+=dt*60;
    if(abs(dx)>4)a.dir=Math.sign(dx);
    p.rotation.y=a.dir*pi/2;
    if(a.alert>=20&&dx>=(a.dir>0?-8:-24)&&dx<=(a.dir>0?22:6)&&dy>=0&&dy<23){
     a.alert=0;a.attack=.001;a.hit=false;
     cue(p,'attack',null,18/60)
    }
   }else{
    if(a.alert){release(p);a.alert=0}
    if((a.rest-=dt*60)>0)continue;
    const x=pos.x*16+a.dir*dt*30;
    if(x<e.x||x>e.x+a.range||!canMoveAnimal(p,x/16,pos.z)){a.dir*=-1;a.rest=60;continue}
    p.rotation.y=a.dir*pi/2;
    pos.set(x/16,groundHeight(x/16,pos.z)+.04,pos.z)
   }
  }
 }
 function street(){
  const level=typeof townRoute==='undefined'?dungeon.wild?.takeover?4:2:townRoute.progress();
  return level>=5?townRoomsData.street:level>=4?wildROM.town:wildROM.townBefore
 }
 function streetTiles(){
  const s=dungeon.town;
  // sub_0804E150 selects three separate groups of tile overrides.
  return street().tiles.filter(t=>
   t.addr>=0xeed8c?!s?.libraryQuest:t.addr>=0xeed7a?!s?.phonographOpen:true)
 }
 function roster(){
  townVisit.patrol=[];
  if(room!=='returnTown')return;
  const base=street();
  if(!dungeon.wild?.reunion&&base.progress<5)return;
  // Property 58 is a separate delayed load. MIZUKAKI_START removes
  // both the reader outside the library and the blocking tile.
  const residents=base.residents.filter(e=>e.list!==0xef7a0||!dungeon.town?.libraryQuest);
  return {...base,residents}
 }
 function speak(p,entry){
  face(p,hero);return townResident(p,entry)
 }
 // Retain the original first-bottle field when reading and writing old saves.
 const milkCount=(slot='bottle')=>slot==='bottle'?dungeon.wild?.milk:dungeon.wild?.milkBottles?.[slot];
 function fillMilk(slot,count=2){
  const w=dungeon.wild??={};
  if(slot==='bottle')w.milk=count;
  else (w.milkBottles??={})[slot]=count
 }
 function* milk(p){
  face(p,hero);yield* townSpeech(p,59,11,100);
  if(!(yield* roadChoice('Buy',"Don't buy")))yield* townSpeech(p,59,13);
  else if(dungeon.rupees<100)yield* townSpeech(p,59,14);
  else{
   const slot=bootsQuest.openBottle();
   if(!slot)yield* townSpeech(p,59,15);
   else{
    dungeon.rupees-=100;fillMilk(slot);hud();saveGame();
    yield* item(34,'ItemBottle');yield* townSpeech(p,59,17)
   }
  }
  p.rotation.y=0
 }
 function drink(slot='bottle'){
  const count=milkCount(slot);
  if(!count||hp>=maxHearts()||sequence)return false;
  fillMilk(slot,count-1);
  recoverHearts(5);sound(2);hud();saveGame();
  return true
 }
 function patrol(e,d){
  const p=soldier(e);
  p.userData.type2=e.type2;
  townVisit.patrol.push({p,e,wait:60,frames:0,dir:2});
  npc(p,()=>speak(p,d.guards[e.type2]));
  journeyLocks.push(p)
 }
 // Patrols share the same lower-floor masks as a grown pedestrian, even
 // when the player is Minish or on the upper route. Check the guard's
 // feet, not the animated spear, against the edges of buildings.
 function patrolSpace(p,x,z){
  const y=groundHeight(x,z,1)+.04;
  for(const u of [-4,4])for(const v of [-4,4]){
   const a=Math.floor(x*16+u),b=Math.floor(z*16+v);
   const c=groundCodes[(b>>4)*W+(a>>4)];
   if(c===48||townRoute.blocked(c,a,b,false))return false
  }
  if(abs(y-hero.position.y)<.55&&hypot(x-hero.position.x,z-hero.position.z)<.65)return false;
  for(const o of people){
   if(o===p||!o.visible||o.userData.airborne)continue;
   const q=o.position;
   if(abs(q.y-y)<.55&&hypot(x-q.x,z-q.z)<.86)return false
  }
  return true
 }
 // The round-nine Cucco (282,583) starts within the guard at
 // (280,584). Keep the bird on the USA mark. Yield inside the guard's
 // existing patrol square, including on a reload during the round.
 function yieldForBirds(){
  const birds=people.filter(p=>p.visible&&p.kind==='cucco');
  for(const a of townVisit.patrol||[]){
   const {p,e}=a,q=p.position;
   if(!birds.some(b=>q.distanceTo(b.position)<.86))continue;
   for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]){
    const x=e.x/16+u,z=e.y/16+v;
    if(!patrolSpace(p,x,z))continue;
    q.set(x,groundHeight(x,z,1)+.04,z);a.wait=60;a.frames=0;break
   }
  }
 }
 function update(dt){
  // GuardWithSpear sub_0806407C. Wait 60 frames between excursions,
  // step at 0x80 / 256 pixels per frame and stay within the home square.
  for(const a of townVisit.patrol||[]){
   const {p,e}=a,pos=p.position;
   let budget=dt*60;
   if(a.wait){
    const spent=Math.min(budget,a.wait);
    budget-=spent;a.wait-=spent;
    if(budget<=0)continue
   }
   if(!a.frames){
    const next=Math.floor(Math.random()*4);
    a.dir=next===(a.dir+2)%4?(a.dir+1)%4:next;
    a.frames=32+Math.floor(Math.random()*64);
    p.rotation.y=pi-a.dir*pi/2
   }
   const moved=Math.min(budget,a.frames),[u,v]=step[a.dir];
   const x=pos.x+u*moved/32,z=pos.z+v*moved/32;
   const nx=T.MathUtils.clamp(x,e.x/16-1,e.x/16+1),nz=T.MathUtils.clamp(z,e.y/16-1,e.y/16+1);
   if(patrolSpace(p,nx,nz))pos.set(nx,groundHeight(nx,nz,1)+.04,nz);
   else a.frames=0;
   a.frames-=moved;
   if(x!==nx||z!==nz||a.frames<=0){a.wait=60;a.frames=0}
  }
 }
 // Half sizes in USA pixels, independent of animated skin, tails and hops.
 // Resting cat from cat.c (08110EF0). For the other bodies use the stance
 // of the fitted models. The horse faces west with its cart behind it.
 const footprints={Cat:[5,4],Dog:[5,6],Cucco:[6,6],Chick:[3,2],Epona:[11,4],Cow:[9,12]};
 function trackAnimal(p,kind,layer=1){
  const [width,depth]=footprints[kind];
  p.userData.animal={kind,width,depth,layer:layer||1};
  journeyLocks.push(p)
 }
 function sameLevel(a,bridgeLayer){
  if(room==='returnTown'&&a.kind==='Cat'&&a.layer===2)return bridgeLayer===2;
  return !townRoute.active()||townRoute.layer()===a.layer
 }
 function contact(p,dx,dz,fromX,fromZ,other){
  const a=p.userData.animal,turn=a.kind==='Cow'&&abs(sin(p.rotation.y))>.5;
  const radius=tiny?2:6,w=(turn?a.depth:a.width)+(other?.width??radius),
   d=(turn?a.width:a.depth)+(other?.depth??radius);
  if(abs(dx)>=w||abs(dz)>=d)return false;
  const distance=(x,z)=>(x/w)**2+(z/d)**2;
  const now=distance(dx,dz);
  if(now>=1)return false;
  // An old save, a scripted movement or a turning cow may already overlap
  // Link. Accept an outward step, but never a shortcut across the centre.
  return fromX===undefined||now<=distance(fromX,fromZ)||
   (dx-fromX)*fromX/(w*w)+(dz-fromZ)*fromZ/(d*d)<0
 }
 function blocksAnimal(p,x,z,bridgeLayer,fromX,fromZ,ignore){
  if(!p.visible||p.userData.airborne||ignore?.userData?.airborne)return false;
  const q=p.position,a=p.userData.animal,dx=x-q.x,dz=z-q.z;
  if(abs(dx)>1.5||abs(dz)>1.5||!sameLevel(a,bridgeLayer))return false;
  if(a.layer===1&&abs(groundHeight(x,z,bridgeLayer)-groundHeight(q.x,q.z,1))>.55)return false;
  return contact(p,dx*16,dz*16,fromX===undefined?undefined:(fromX-q.x)*16,(fromZ-q.z)*16,ignore?.userData?.animal)
 }
 function touchesLink(p,x,z){
  if(!sameLevel(p.userData.animal,townBridge.current())||!onHeroLevel(groundHeight(x,z,1)))return false;
  const h=hero.position,q=p.position;
  return contact(p,(x-h.x)*16,(z-h.z)*16,(q.x-h.x)*16,(q.z-h.z)*16)
 }
 function canMoveAnimal(p,x,z){
  return !touchesLink(p,x,z)&&valid(x,z,1,false,false,p,p.position.x,p.position.z)
 }
 // The supplied actor directories have no dedicated cat or dog rig.
 // Refit the weighted LA Fox in bind space. Retain the animated joints,
 // face textures and per-vertex skin influences for both roles.
 function animal(e,role){
  const cat=role==='Cat';
  const p=townPerson({...e,script:role},'NpcFox',role,cat?.61:.75);
  trackAnimal(p,role,e.layer);
  if(cat&&e.layer===2&&room==='returnTown'){
   p.position.y=townBridge.perch(e.x/16)+.04;
   p.userData.approach=()=>townBridge.current()===2
  }
  if(cat&&e.type!==5&&(room==='h34_7'||room==='returnTown'))
   cats.push({p,e,range:e.paramD??e.type2>>>8,dir:hero.position.x*16>e.x?1:-1,rest:180,alert:0,attack:0});
  for(const m of p.children){
   if(!m.isSkinnedMesh)continue;
   const key=role+'/'+m.name;
   if(!adapted.has(key)){
    const geo=m.geometry.clone(),attr=geo.attributes.position,skin=geo.attributes.skinIndex;
    for(let i=0;i<attr.count;i++){
     let x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
     const joint=skin.getX(i);
     if(joint>=28){
      x*=cat?.34:.55;z=-.23+(z+.23)*(cat?.48:.76)
     }else if(joint>=14&&joint<=17&&!cat){
      y=.57-(y-.57)*.9
     }else if(z>.31)z=.31+(z-.31)*(cat?.38:.73);
     attr.setXYZ(i,x,y,z)
    }
    geo.computeVertexNormals();
    adapted.set(key,geo)
   }
   m.geometry=adapted.get(key);
   if(m.name.includes('body'))shrineTint(m,cat?0xffe9c2:0xc2a48a)
  }
  return p
 }
 // MACHI_02_DOG replaces only the tile eight pixels north of the dog.
 // The alley below the carpenter remains reachable through the café.
 let alleyDog;
 function dogBlocks(i){
  if(dungeon.wild?.dogPassed)return false;
  const e=alleyDog??=townRoomsData.street.residents.find(e=>e.subtype===53&&e.type===2);
  return i===(e.x>>4)+W*((e.y-8)>>4)
 }
 function* dog(p,e,d){
  if(e.type2===1)return yield* speak(p,d.dogs[0]);
  const w=dungeon.wild??={};
  const index=tiny?w.dogPassed?4:3:w.dogPassed?2:w.dogBarked?1:0;
  if(tiny)w.dogPassed=true;else w.dogBarked=true;
  yield* townSpeech(p,...d.dogs[1][index]);
  if(index===3){
   yield motion(p,[e.x+16,e.y],2);
   journeyGoal()
  }else saveGame()
 }
 function extra(e,d){
  const s=e.script;
  if(s==='GuardPatrolling'){patrol(e,d);return true}
  if(s==='SmallTownMinish'){
   if(tiny){
    const p=townPerson(e,'ForestMinish','Town Minish',.32);
    journeyLocks.push(p);
    npc(p,()=>speak(p,d.small[e.type]))
   }
   return true
  }
  if(s==='Ghost'){
   if(townFusion.done(40))return true;
   // The ghost at (904,824) floats over the Cucco House arrival at
   // (904,820). Keep that landing open before match 40 as well.
   const p=townPerson(e,'NpcGhost','Ghost',1.14,-pi/2);
   npc(p,()=>speak(p,d.Ghost));return true
  }
  if(e.subtype===44||e.subtype===53){
   const cat=e.subtype===44,p=animal(e,cat?'Cat':'Dog');
   if(!cat&&e.type===2&&dungeon.wild?.dogPassed)placeAt(p,e.x+16,e.y);
   npc(p,cat?()=>speak(p,d.cats[e.type]):()=>dog(p,e,d));return true
  }
  if(e.list!==0xef760)return false;
  if(!dungeon.wild.ranchOpen)return true;
  if(s==='MalonHyruleTown'){
   const p=townPerson(e,'NpcMarin','Malon',1.44);
   npc(p,()=>milk(p));journeyLocks.push(p)
  }else if(e.subtype===31){
   const p=townPerson({...e,script:'Epona'},'TownHorse','Epona',1.37,-pi/2);
   p.userData.milkStand=true;
   npc(p,()=>townSpeech(p,...(tiny?[63,60]:[32,23])));trackAnimal(p,'Epona',e.layer)
  }else if(e.subtype===32){
   const y=groundHeight(e.x/16,e.y/16);
   const cart=shrineModel('OreCart',active,e.x/16,e.y/16,.95,.8,1.24,y,pi/2);
   cart.userData.rom=e.addr;cart.name='Milk cart';cart.userData.milkStand=true;journeyLocks.push(cart);
   for(const sign of [-1,1])asset('ItemBottle',active,e.x/16+.21*sign,e.y/16,.44,y+.57)
  }
  return true
 }
 return {roster,extra,update,milkCount,fillMilk,drink,animal,trackAnimal,blocksAnimal,touchesLink,canMoveAnimal,
  street,streetTiles,dogBlocks,resetCats,watchCats,yieldForBirds}
})();
