'use strict';
// Hyrule Town's rental chain. Keep the two fusions, two conversations
// with Gorman and two tenant choices independent when restoring a save.
const townRent=(()=>{
 const db=townRoomsData.rent,street=townRoomsData.entities.returnTown;
 const state=()=>dungeon.town??={};
 const leases={23:'Din',24:'Nayru',25:'Farore'};
 const charmModel=id=>leases[id]+'CharmBottle';
 const activeCharm=()=>dungeon.town?.charmFrames>0&&leases[dungeon.town.charm]?dungeon.town.charm:0;
 const order=[24,25,23]; // Message order in TEXT_GORMAN_ORACLES.
 // DLC 01 uses the furnished, unused east-house variant. Keep the two
 // retail door records and both original tenant choices intact.
 const thirdDoor={...townRoomsData.exits.returnTown.find(e=>e.to==='h34_9'),
  x:352,y:320,to:'h34_11'};
 const thirdExit={...townRoomsData.exits[thirdDoor.to][0],tx:thirdDoor.x,ty:thirdDoor.y+16};
 const garden=db.built.filter(t=>t.layer===1&&t.y>=25).map(t=>({...t,x:t.x+18,y:t.y-8}));
 // Open the east end of the garden for full-size visitors. Preserve
 // the Minish gate and the narrow passage along the south flower bed.
 for(const y of [17,18])garden.push({layer:1,x:25,y,tile:0,type:11,collision:0});
 function lastOracle(){
  const {eastTenant:e,westTenant:w}=dungeon.town||{};
  if(dungeon.dark?.gameClear&&order.includes(e)&&order.includes(w)&&e!==w)
   return order.find(id=>id!==e&&id!==w);
  return 0
 }
 const thirdTenant=()=>dungeon.dlc?.oracleHouse?lastOracle():0;
 function resident(){
  const id=thirdTenant();
  if(id)return townRoomsData.entities.h34_9.find(e=>e.kind==='npc'&&e.subtype===id)
 }
 function rentalEvent(){
  const id=lastOracle(),done=!!thirdTenant();
  const detail=done?leases[id]+' lives in the garden south of the library.':
   id?'Ask Gorman south of the library to build a home for '+leases[id]+'.':
   'Find tenants for both of Gorman’s rentals first.';
  return {title:'A Home for the Last Oracle',status:done?'✓ Complete':id?'Available':'Locked',detail}
 }
 let patrol,marker,cutaway=false,returning=false;
 const materials=new Map();
 function lotTiles(){
  const s=dungeon.town;
  const west=s?.westHouse?db.built:s?.workSite?db.site:[];
  return thirdTenant()?west.concat(garden):west
 }
 function prepare(id,upper,types){
  patrol=marker=null;
  // Show the current lot in cutaways and on reload. Only an actual
  // street visit advances construction (sub_unk3_HyruleTown_0).
  if(!cutaway){
   const s=state();
   if(id==='returnTown'&&s.rentalRoom!==id&&s.carpenterFused){
    if(s.workSite)s.westHouse=true;
    else s.workSite=true
   }
   s.rentalRoom=id
  }
  if(id!=='returnTown')return;
  for(const t of lotTiles()){
   const i=t.x+t.y*W;
   if(t.layer===1){groundCodes[i]=t.collision;landTypes[i]=t.type}
   else{upper[i]=t.collision;types[i]=t.type}
  }
 }
 // The retail door records are invariant. The room's state callback
 // changes its NPC list. The DLC adds its own transfer for room 34/11.
 function roomFor(id){
  if(id==='h34_1'||id==='h34_9')return townRoomsData.exits.returnTown.find(e=>e.to===id&&!e.minish).to;
  return id
 }
 // The original guards and door scripts apply to the front entrance
 // only. Other storeys and cracks have distinct transfer records.
 function blocked(e){
  if(room!=='returnTown'||e.minish)return false;
  const s=state(),level=townRoute.progress();
  switch(e.to){
   case 'h33_3':return level<6&&!s.libraryQuest;
   case 'h33_4':case 'h33_8':return level<4;
   case 'h33_11':return level<6;
   case 'h33_12':case 'h35_4':case 'h35_6':return level<5;
   case 'h35_5':return e.x===376&&!s.phonographOpen;
   default:return false
  }
 }
 function* deny(e){
  if(!blocked(e))return;
  const shop=e.to==='h35_4'||e.to==='h35_5',inn=e.to==='h33_4'||e.to==='h33_8';
  if(!shop&&!inn){
   const row={h33_3:[360,184],h33_11:[712,172],h35_6:[664,616]}[e.to];
   if(!row)return;
   const p=people.find(o=>o.userData.talk&&o.position.x*16===row[0]&&o.position.z*16===row[1]);
   if(p)yield* p.userData.talk();
   return
  }
  // script_PlayerCannotEnter / script_PlayerAtInnDoor step back 16px.
  // Interact can also be pressed from outside that short approach.
  const x=hero.position.x*16,y=hero.position.z*16;
  const tx=shop?Math.max(x,e.x+16):x,ty=inn?Math.max(y,e.y+16):y;
  if((tx!==x||ty!==y)&&valid(tx/16,ty/16))yield motion(hero,[tx,ty],1);
  hero.rotation.y=shop?pi/2:0;
  if(!townVisit.flags[1])yield* textPages(E,11,e.to==='h35_5'?0x64:0x63)
 }
 function visible(e){
  const s=state(),east=s.eastTenant,west=s.westTenant;
  if(e.script.endsWith('MovedIn'))
   return e.subtype===(room==='h34_1'?west:room==='h34_9'?east:room===thirdDoor.to?thirdTenant():null);
  if(townRoute.progress()<4||room!=='h33_8')return false;
  if(!east)return e.list===0xd6bf4;
  if(!west)return e.list===({23:0xd6c64,24:0xd6c94,25:0xd6c34})[east];
  return !thirdTenant()&&e.script.endsWith('Alone')&&e.subtype!==east&&e.subtype!==west
 }
 function gormanProp(){
  const s=state();
  if(!s.eastHouse||townRoute.progress()<4)return 0;
  if(s.westTenant)return 49;
  return !s.eastTenant?47:s.westHouse?50:48
 }
 function gorman(x,y){
  // Use Tarin's standing, walking, surprise and talking tracks without
  // his travel pack. Script coordinates always refer to the actor root.
  const p=actor('Gorman','NpcTarin',x,y,1.56);
  for(const child of p.children)if(/^(backpack|strap)_/.test(child.name))child.visible=false;
  return p
 }
 function populate(){
  if(room!=='returnTown'||cutaway)return;
  const s=state(),prop=gormanProp(),level=townRoute.progress();
  if(prop){
   const e=street.find(e=>e.prop===prop),p=gorman(e.x,e.y);
   Object.assign(p.userData,{rom:e.addr,script:e.script});
   journeyLocks.push(p);
   const path=db.paths[prop];
   // The west end of the cat patrol is two pixels from a Town Minish.
   // Only shorten it while that resident is visible.
   const neighbor=prop===49&&people.find(o=>o.userData.script==='SmallTownMinish'&&
    hypot(o.position.x-p.position.x,o.position.z-p.position.z)<.5);
   if(path){
    patrol={p,path,index:0,turn:0,remaining:0,limit:0}
   }else{
    // Both rental doors land four pixels north of the landlord. Step
    // aside on arrival, then return to the recorded spot once it clears.
    const h=hero.position,u=p.position;
    if(Math.abs(h.x-u.x)<.75&&Math.abs(h.z-u.z)<.75){
     patrol={p,door:u.x};
     u.x+=h.x>u.x?-1:1
    }
   }
   bindPlayerSize(p,()=>{
    npc(p,tiny?null:()=>landlord(p));
    if(!path||!neighbor)return;
    patrol.limit=tiny?(e.x+12)/16:0;
    if(p.position.x<patrol.limit)p.position.x=patrol.limit
   })
  }
  if(level>=5&&s.eastTenant&&(!s.carpenterFused||returning)){
   const e=street.find(e=>e.prop===56);
   const p=townPerson(e,'FestivalTown4','Carpenter',1.57);
   fullSizeNpc(p,()=>carpenter(p,e));
   journeyLocks.push(p)
  }
 }
 function* say(p,id){yield* townSpeech(p,id>>8,id&255)}
 function* gardenHouse(p,id){
  const name=leases[id],line={speaker:'Gorman',actor:p,id:'dlc:oracleHouse'};
  if(thirdTenant()){
   yield {...line,html:name+' lives in the garden now.<br>Take the path on the right.'};
   return
  }
  yield {...line,html:name+' is still at the inn. The cats<br>might share their garden…'};
  yield {...line,html:'Shall I build a house for '+name+'?',question:true};
  if(!(yield* roadChoice('Build it','Not now')))return;
  (dungeon.dlc??={}).oracleHouse=true;
  const resume=townStreetReturn();
  yield* fadeTo('returnTown',thirdExit.tx+16,thirdExit.ty+6,()=>{
   hero.rotation.y=-.78*pi;resume()
  });
  sound(7);
  yield* townPeople.housewarming(resident(),thirdDoor);
  townRoute.settle();
  saveGame();
  note('DLC 01 · '+rentalEvent().title+' · Complete')
 }
 function* landlord(p){
  const s=state(),angle=p.rotation.y;
  face(p,hero);
  const id=lastOracle();
  if(id&&!townCucco.playing){
   yield* gardenHouse(p,id);
   p.rotation.y=angle;
   return
  }
  let i;
  if(!s.eastOffer){s.eastOffer=true;i=0}
  else if(!s.eastTenant)i=1;
  else if(!s.westHouse)i=2;
  else if(!s.westOffer){s.westOffer=true;i=3}
  else i=s.westTenant?5:4;
  yield* say(p,db.gorman[i]);p.rotation.y=angle;saveGame()
 }
 function offer(e){
  if(!e||!dungeon.road?.kinstone||tiny)return;
  const s=state(),f=db.fusers[e.subtype];
  if(!f||townRoute.progress()<f.level)return;
  if(e.subtype===42){
   if(room!=='returnTown'||e.type!==2||!s.eastTenant||s.carpenterFused)return
  }else if(room!=='h33_8'||s.eastHouse||!visible(e))return;
  return f
 }
 function nearby(){
  if(sequence||tiny||room!=='h33_8'&&room!=='returnTown')return;
  let found,nearby=Infinity;
  for(const p of people){
   if(!p.visible||!p.userData.talk||!['Carpenter','Nayru','Din','Farore'].includes(p.userData.script))continue;
   const e=townRoomsData.entities[room].find(e=>e.addr===p.userData.rom);
   const f=offer(e);
   if(!f||!withinReach(p))continue;
   const d=distance(p.position);
   if(d<nearby){nearby=d;found={p,e,f}}
  }
  return found
 }
 function fuse(){
  const found=nearby();
  if(!found)return false;
  face(hero,found.p);face(found.p,hero);
  begin(match(found.p,found.e,found.f));return true
 }
 function stone(f,index,parent,size){
  const key=f.shape*3+index;
  if(!materials.has(key)){
   const map=albedoMap(f.sprites[index]);map.flipY=true;map.magFilter=T.NearestFilter;
   materials.set(key,new T.SpriteMaterial({map,depthTest:false}))
  }
  const o=new T.Sprite(materials.get(key));o.scale.setScalar(size);
  o.renderOrder=40;parent.add(o);return o
 }
 function bagFor(piece){
  return [dungeon.road.cavePieces,dungeon.flame?.kinstones].find(bag=>bag?.includes(piece))
 }
 function* match(p,e,f){
  const data=db.fusions[f.offer],bag=bagFor(data.piece);
  if(marker)marker.visible=false;
  yield* say(p,f.lines[0]);
  const pair=group(active,p.position.x,p.position.y+2.35,p.position.z);
  const a=stone(data,0,pair,2.25),b=stone(data,1,pair,2.25);
  a.position.x=-1.12;b.position.x=1.12;
  if(!bag){
   a.material=a.material.clone();a.material.opacity=.23;
   yield* roadOptions(['No matching red piece']);
   a.material.dispose()
  }
  if(!bag||!(yield* roadChoice('Fuse','Cancel'))){
   pair.removeFromParent();yield* say(p,f.lines[1]);p.rotation.y=0;return
  }
  yield {duration:.52,step(t){a.position.x=-1.12*(1-t*t);b.position.x=-a.position.x}};
  a.visible=b.visible=false;
  const filled=stone(data,2,pair,2.25);
  sound(7);yield {duration:.8,step(t){
   filled.scale.setScalar(2.25+.56*sin(pi*t));filled.position.y=.35*sin(pi*t)
  }};
  pair.removeFromParent();
  bag.splice(bag.indexOf(data.piece),1);
  const s=state(),from=room,{x,z}=hero.position,angle=hero.rotation.y;
  if(data.event===12)s.eastHouse=true;
  else s.carpenterFused=true;
  // The cutaway is a world event, never a playable visit or a save.
  // Resume at the original pixel without advancing the construction.
  const resume=from==='returnTown'?townStreetReturn():populateJourney;
  cutaway=true;
  try{
   yield* worldEvent(data);
   cutaway=false;returning=true;
   yield* fadeTo(from,x*16,z*16,()=>{hero.rotation.y=angle;resume()})
  }finally{cutaway=returning=false}
  const speaker=people.find(o=>o.userData.rom===e.addr);
  if(speaker){
   face(speaker,hero);yield* say(speaker,f.lines[2]);speaker.rotation.y=0
  }
  journeyGoal()
 }
 function* worldEvent(f){
  let p;
  const first=f.event===12;
  yield* fadeTo(f.to,f.x,f.y,()=>{
   hero.visible=false;
   aim={position:new V((f.scrollX+120)/16,0,(f.scrollY+80)/16),offsetZ:0,zoom:Math.max(1,camera.right/7.5)};
   if(first){
    p=gorman(f.x,f.y);
    roadModel('ObjSignboard',760/16,864/16,.86,1.13,.37)
   }else p=actor('Mutoh','MasterSmith',f.x,f.y,1.62)
  });
  // script_GormanFirstAppearance and script_MutohKinstone.
  if(first){yield motion(p,[760,848],.25);yield wait(30);cueOnce(p,'odoroku')}
  yield wait(60);
  if(first){
   p.rotation.y=-pi/2;yield wait(30);
   yield motion(p,[752,848],.25);yield wait(30)
  }
  yield* townSpeech(p,14,first?0:1);yield wait(120)
 }
 function* choose(p,e){
  const f=offer(e);
  if(!f)return false;
  $('speaker').textContent=p.userData.name;
  if(yield* roadChoice('Talk','Fuse Kinstones'))return false;
  yield* match(p,e,f);return true
 }
 function* carpenter(p,e){
  face(p,hero);
  if(yield* choose(p,e))return;
  yield* townSpeech(p,54,state().carpenterFused?0x42:0x41);p.rotation.y=0
 }
 function* oracle(p,e){
  if(yield* choose(p,e))return;
  const s=state(),id=e.subtype,n=order.indexOf(id);
  if(e.script.endsWith('MovedIn'))return yield* movedIn(p,id,n);
  if(e.script.endsWith('Alone'))return yield* townSpeech(p,69,0x25+n);
  const second=e.script.endsWith('2');
  const current=second?s.westTenant:s.eastTenant;
  const invited=second?s.westOffer:s.eastOffer;
  if(!invited||current&&current!==id)
   return yield* townSpeech(p,69,(!current&&second?0x22:0x13)+n);
  if(!current){
   yield* townSpeech(p,49,(second?15:3)+n);
   if(!(yield* roadChoice()))return yield* townSpeech(p,49,9+n)
  }
  yield* townSpeech(p,49,(second?18:6)+n);
  if(second)s.westTenant=id;else s.eastTenant=id;
  saveGame()
 }
 // Keep the original bottle field for saves written before the tenants
 // could fill Link's other bottles. The remaining slots use their item IDs.
 const bottled=slot=>slot==='bottle'?dungeon.town?.charmBottle:dungeon.town?.charms?.[slot];
 function* movedIn(p,id,n){
  const s=state(),first=0x16+6*n,met=s.metTenants??={};
  if(!met[id]){
   yield* townSpeech(p,49,first);met[id]=true;saveGame();return
  }
  if(s.charmBottle===id||Object.values(s.charms||{}).includes(id))return yield* townSpeech(p,49,first+1);
  yield* townSpeech(p,49,first+2);
  if(!(yield* roadChoice('Please','No, thanks')))return yield* townSpeech(p,49,first+4);
  const slot=bootsQuest.openBottle();
  if(!slot)return yield* townSpeech(p,49,first+5);
  yield* townSpeech(p,49,first+3);
  if(slot==='bottle')s.charmBottle=id;
  else (s.charms??={})[slot]=id;
  yield* item(47+n,charmModel(id));saveGame()
 }
 function drink(slot='bottle'){
  const id=bottled(slot);
  if(!id||sequence)return false;
  const s=state();
  s.charm=id;s.charmFrames=3600;delete s.charmPartial;
  if(slot==='bottle')delete s.charmBottle;
  else delete s.charms[slot];
  sound(2);saveGame();return true
 }
 // CalculateDamage divides the incoming damage in eighths of a heart.
 // Even a small protected hit immediately costs at least one unit.
 function guard(hearts){
  const s=dungeon.town;
  if(!s?.charmFrames||s.charm===23||hearts<=0)return hearts;
  return Math.max(1,Math.floor(hearts*8/(s.charm===24?4:2)))/8
 }
 function attack(power){
  const s=dungeon.town;
  if(!s?.charmFrames)return power;
  return s.charm===23?power*2:s.charm===25?Math.floor(power*1.5):power
 }
 function tick(dt){
  const s=dungeon.town;
  if(s?.charmFrames>0){
   s.charmFrames=Math.max(0,s.charmFrames-60*dt);
   if(!s.charmFrames){delete s.charm;delete s.charmPartial}
  }
  if(sequence||cutaway)return;
  if(s&&room!=='returnTown'&&s.rentalRoom==='returnTown')s.rentalRoom=room;
  if(room==='returnTown'&&patrol)walk(patrol,dt);
  if(room!=='returnTown'&&room!=='h33_8')return;
  const found=nearby();
  if(marker)marker.visible=false;
  if(!found)return;
  if(!marker)marker=stone(db.fusions[found.f.offer],1,active,1.12);
  marker.position.copy(found.p.position);marker.position.y+=2.08;
  marker.visible=true
 }
 function walk(a,dt){
  const {p,path}=a;
  const pos=p.position,h=hero.position;
  if(!path){
   if(Math.abs(h.x-a.door)<1.8&&Math.abs(h.z-pos.z)<1.2)return;
   const dx=a.door-pos.x;
   pos.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*15/16);
   if(pos.x===a.door)patrol=null;
   return
  }
  if(a.turn>0){
   a.turn-=60*dt;p.rotation.y=(a.turn>120||a.turn<=90&&a.turn>60?1:-1)*pi/2;
   if(a.turn<=0)a.index=path.next[a.index*2+Math.floor(gameRandom()*2)];
   return
  }
  if(a.remaining<=0){
   a.index=path.start[a.index*2+Math.floor(gameRandom()*2)];
   a.remaining=60+Math.floor(gameRandom()*32)
  }
  const [x,y]=path.points[a.index];
  const dx=Math.max(x/16,a.limit)-pos.x,dz=y/16-pos.z,d=hypot(dx,dz),step=Math.min(d,dt*15/16);
  if(d>.001){
   p.rotation.y=Math.atan2(dx,dz);
   const u=pos.x+step*dx/d,v=pos.z+step*dz/d;
   if(Math.abs(u-h.x)<.49&&Math.abs(v-h.z)<.49&&Math.abs(h.y-pos.y)<.55&&
      hypot(u-h.x,v-h.z)<hypot(pos.x-h.x,pos.z-h.z))return;
   pos.x=u;pos.z=v;pos.y=groundHeight(pos.x,pos.z)+.04
  }
  a.remaining-=60*dt;
  if(a.remaining<=0)a.turn=150;
  else if(d<=step+.001)a.remaining=0
 }
 return {thirdTenant,thirdDoor,thirdExit,resident,rentalEvent,
  stone,bagFor,preview:flag=>{cutaway=flag},get previewing(){return cutaway},lotTiles,prepare,populate,room:roomFor,blocked,deny,visible,oracle,fuse,tick,bottled,drink,attack,guard,leases,charmModel,activeCharm}
})();
