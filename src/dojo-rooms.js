'use strict';
// Blade Brothers. The roads preserve their own checkpoint and equipment
// while the trainer, tests and scrolls use the cartridge's lesson order.
const dojoRooms=(()=>{
 const R=dojoROM,road=()=>dungeon.road;
 const labels={
  dojo0:['Grayblade','MOUNT CRENEL',4],dojo4:['Swiftblade the First','CASTOR WILDS',4],
  dojo5:['Grimblade','HYRULE CASTLE GARDEN',4],dojo6:['Waveblade','LAKE HYLIA',4],
  dojo1:['Splitblade','VEIL FALLS',4],dojo2:['Greatblade','NORTH HYRULE FIELD',4],
  dojo3:['Scarblade','CASTOR WILDS',4],dojoTree:['Hollow Tree','LAKE HYLIA',7]
 };
 // Same-area north/south joins use the room origins, not warp records.
 const adjoining={dojo10:'dojo5',dojo11:'dojo1',dojo12:'dojo2',dojo13:'dojo3'};
 const passage={};
 for(const [a,b] of Object.entries(adjoining)){
  passage[b]=a;labels[a]=['Passage to '+labels[b][0],labels[b][1],4]
 }
 const brother=id=>R.entities[id]?.find(e=>e.script==='BladeBrothers');
 const piece=id=>R.entities[id]?.find(e=>e.kind==='object'&&e.subtype===0&&e.type===99);
 const waterfall=id=>R.exits[id]?.find(e=>e.fusion);
 const cell=(x,y)=>(y>>4)*W+(x>>4);
 const stone=e=>cell(e.x,e.y);
 const entered=()=>road().practice?.room===room?road().practice.skill:null;
 const owned=i=>i===0?!!road()?.spin:!!road()?.skills?.[i];
 const learned=i=>owned(i)||!!road()?.practice&&entered()===i;
 const skill=id=>id==='dojo'?(!owned(1)?1:!owned(2)?2:3):R.assignment[brother(id).type];
 const pots=[],torches=[],boxes=[];
 let visitor,passed=false;
 function eligible(i){
  switch(i){
   case 1:return !!dungeon.sanctuary?.infused;
   case 2:return !!dungeon.wild?.boots;
   case 3:return !!dungeon.palace?.cape;
   case 5:return !!road().grimLit;
   case 6:return maxHearts()>=10;
   case 7:return [0,1,2,3,4,5,6].every(owned);
   case 10:return owned(7);
   default:return true
  }
 }
 function objective(save){
  const mark=(label,x,y)=>{goal={label,x:x/16,z:y/16,r:0,auto:false}};
  const p=piece(room),b=room==='dojo'?crenelROM.entities.dojo.find(e=>e.script==='BladeBrothers'):brother(room);
  if(p&&!dungeon.fieldHearts?.[p.addr])mark('Collect the Piece of Heart',p.x,p.y);
  else if(b){
   const i=skill(room);
   if(entered()!==null)mark('Practice the technique',120,88);
   else if(i===5&&!road().grimLit&&dungeon.temple?.lantern){
    const e=torches.find(t=>!t.lit)?.e;mark('Light both torches',e?.x??40,40)
   }else if(!owned(i)&&eligible(i))mark('Talk to '+(room==='dojo'?'Swiftblade':labels[room][0]),b.x,b.y);
   else mark('Leave the dojo',120,H*16-4)
  }else{
   const next=adjoining[room]||'dojo6',heart=piece(next);
   const leave=road().dojoFrom===next||owned(skill(next))&&(!heart||dungeon.fieldHearts?.[heart.addr]);
   if(leave)mark('Return to the entrance',120,room==='dojo10'?72:156);
   else if(room==='dojo10'&&hero.position.z*16>48){
    // The return ladder occupies the center. The two clear lanes run
    // between its trigger and the lamps at (88,40) and (152,40).
    const side=hero.position.x*16>120?136:104;
    mark('Go around the ladder',side,abs(hero.position.x*16-120)<12?94:38)
   }
   else mark('Enter the dojo',120,room==='dojoTree'?72:4)
  }
  hud();if(save)saveGame()
 }
 function prepare(id){
  if(id==='cc16'&&dungeon.sanctuary)dungeon.sanctuary.lit=[];
  if(id==='castleGarden'&&road()?.grimStairs)roadTiles(R.stairs);
  for(const e of R.tileEntities[id]||[])if(e.type===2)bombCaves.chestTile(e);
  const f=waterfall(id);
  if(f&&townFusion.done(f.fusion)){
   const i=stone(f);
   landTypes[i]=57;groundCodes[i]=48
  }
 }
 function gardenStair(x,y){
  const e=R.exits.castleGarden[0];
  if(road()?.grimStairs&&roadContact(e,x,y))return e
 }
 function transfer(x,y){
  if(tiny||!onCrenelRoad())return;
  const north=adjoining[room],south=passage[room];
  if(north&&y<=6||south&&y>=H*16-6){
   const to=north||south,a=R.rooms[room],b=R.rooms[to];
   return {to,direction:north?0:4,tx:x+(a.origin[0]-b.origin[0])*16,ty:north?b.h-10:10}
  }
  for(const e of R.exits[room]||[]){
   if(e.fusion&&(!townFusion.done(e.fusion)||!dungeon.town?.flippers))continue;
   if(e.to==='dojo0'&&!road().graybladeGate||e.to==='dojo4'&&!road().dojoGrave||
      e.to==='dojo10'&&!road().grimStairs)continue;
   // Recessed ladders have solid centers. A northward contact with
   // their front lip must be possible without walking through a wall.
   const step=(e.to==='dojo4'||e.to==='dojo6')&&abs(x-e.x)<e.rx&&y>=e.y&&y<=e.y+(e.to==='dojo4'?14:12);
   if(roadContact(e,x,y)||step)return e
  }
 }
 function blocked(x,z){
  if(room==='wilds'&&abs(x-R.grave.x/16)<.5&&abs(z-R.grave.y/16+(road()?.dojoGrave?1:0))<.5)return true;
  if(!R.rooms[room]&&room!=='dojo')return;
  const at=v=>abs(x-v.x)<.49&&abs(z-v.z)<.49;
  return pots.some(p=>p.solid&&p.visible&&p.parent===active&&at(p.position))||
   boxes.some(p=>p.parent===active&&at(p.position))||torches.some(t=>t.o.parent===active&&at(t.o.position))
 }
 function open(x,z){
  const f=waterfall(room);
  if(f&&dungeon.town?.flippers&&townFusion.done(f.fusion)&&cell(16*x,16*z)===stone(f))return true;
  if(room==='cc16'&&road()?.graybladeGate&&(x|0)===7&&z<2)return true
 }
 function* moveGrave(o){
  const e=R.grave;
  if(road().dojoGrave||hero.position.z*16<e.y+6||abs(hero.position.x*16-e.x)>10){sound('block');return}
  face(hero,o);cue(hero,'push',null,64/60);sound('lift');
  yield {duration:64/60,step(t){o.position.z=e.y/16-t}};
  road().dojoGrave=true;delete o.userData.talk;
  stair(e);sound(3);journeyGoal()
 }
 function stair(e){
  const x=e.x/16,z=e.y/16;
  roadModel('PanelDownstairs',x,z,1.58,.53,1.74,groundHeight(x,z)-.23,pi)
 }
 function put(key,e,w,h,d){
  const x=e.x/16,z=e.y/16,o=roadModel(key,x,z,w,h,d,groundHeight(x,z));
  o.userData.rom=e.addr;return o
 }
 function setupPots(list){
  for(const e of list)if(e.kind==='object'&&e.subtype===5){
   const o=fixture('pot',e.x/16,e.y/16,e);
   o.dojoJar=true;o.userData.rom=e.addr;placeJar(o);
   o.userData.talk=()=>useJar(o,keys.shift);
   pots.push(o);people.push(o)
  }
 }
 function art(id){
  if(id==='castleGarden'&&road()?.grimStairs)stair(R.ladder);
  if(id==='cc16'){
   for(let i=0;i<landTypes.length;i++)if(landTypes[i]===789){
    const x=i%W+.5,z=Math.floor(i/W)+.5;
    roadModel('ShrinePlate',x,z,.93,.046,.93,groundHeight(x,z)+.01,0,0x68db96)
   }
  }
  if(!R.rooms[id])return;
  if(id==='dojoTree'){
   // Fit the ring to the outside of the clipped corners and the two
   // dry exit tiles. Each log lies along the tangent of the ellipse.
   const rx=5.44,rz=3.82;
   for(let j=0;j<24;j++){
    const a=pi*j/12;if(abs(cos(a))<.23&&sin(a)>0)continue;
    const x=7.5+cos(a)*rx,z=5+sin(a)*rz;
    const dx=-rx*sin(a),dz=rz*cos(a),w=.289*hypot(dx,dz);
    shadeCavernWall(roadModel('WoodFenceSingle',x,z,w,z>6?.79:1.65,.78,-.16,Math.atan2(-dz,dx),0xe3aa64))
   }
   const e=R.exits[id][0],x=e.x/16,z=e.y/16;
   stair(e);
   // The stair recess has a solid back and half-tile shoulders.
   // Keep the open approach centred between the two low rails.
   dojoPanel(x,z-.79,1.94,.61,0,.37);
   for(const side of [-1,1]){
    const u=x+side*.856;
    dojoPanel(u,z,1.62,.45,-side*pi/2,.244);
    dojoPost(u,z+.772,.51,.224);
    dojoPost(x+side*.72,8.25,.67,.36)
   }
   return
  }
  // Only permanent lamps use tile 118. Grayblade's chests and Grimblade's
  // unlit torches are placed by their own object and manager records.
  const upper=new Uint16Array(raw64(terrain.top.types));
  for(let i=0;i<upper.length;i++)if(upper[i]===118){
   const x=i%W+.5,z=Math.floor(i/W)+.5,y=groundHeight(x,z);
   roadModel('ObjDungeonStandLamp',x,z,.76,1.08,.76,y).userData.bridge=true;
   palaceArt.lampRim(x,z,y,1.23);
   shrineFire(active,x,y+.91,z,.89).userData.bridge=true
  }
  if(brother(id)){
   // Use the same extracted dojo wall and weapon rack models as the town.
   dojoPanel(7.5,1.44,11.98,2.46);
   roadModel('ItemShield',7.5,1.75,1.18,1.32,.39,1.19);
   for(const sign of [-1,1]){
    dojoPanel(7.5+sign*5.99,5.84,8.86,1.86,-sign*pi/2);
    dojoPanel(7.5+sign*3.36,10.23,5.31,.79,pi);
    dojoPanel(7.5+sign*.75,10.9,1.24,.58,-sign*pi/2);
    dojoPost(7.5+sign*5.99,1.44,2.52);
    dojoPost(7.5+sign*5.99,10.23,1.83);
    dojoPost(7.5+sign*.75,10.23,.81)
   }
   for(const e of R.entities[id].filter(e=>e.subtype===77)){
    const rack=group(active,e.x/16,0,e.y/16),north=e.y===24;
    rack.rotation.y=north?0:e.x<120?pi/2:-pi/2;rack.userData.rom=e.addr;
    const depth=north?.25:.84;
    for(const y of [.72,1.22])shrineModel('WoodFenceSingle',rack,-.93,depth-.14,.13,1.86,.13,y).rotation.z=-pi/2;
    for(const dx of [-.56,0,.56])shrineModel(dx?'ItemSwordLv1':'ItemSwordLv2',rack,dx,depth,.46,dx?1.16:1.43,.15,.37)
   }
  }else{
   const pool=id!=='dojo10';
   if(!pool)dojoPanel(7.5,8.216,11.63,.66,pi);
   for(const s of [-1,1]){
    dojoPanel(7.5+s*5.82,5,7.3,1.84,-s*pi/2,.39,0);
    dojoPanel(7.5+s*3.25,1.61,5.12,2.22,0,.42,0);
    dojoPost(7.5+s*.69,1.61,2.29);
    dojoPost(7.5+s*5.82,1.61,2.29);
    dojoPost(7.5+s*5.82,8.35,1.92);
    if(pool){
     // Close the bank only up to the submerged return. Sink the
     // inner faces and posts below the pool, leaving column 7 open.
     const jamb=7.5+s*.69;
     dojoPanel(7.5+s*3.23,8.2,5.25,.81,pi,.374,-.296);
     dojoPanel(jamb,9.04,1.8,.66,-s*pi/2,.32,-.3);
     dojoPost(jamb,8.207,.64,.317)
    }
   }
  }
 }
 function floor(id,api){
  if(id==='dojoTree')return roadSurfaces('heartTree',api,id);
  // Match each underground approach to its school using the original mats.
  const school=adjoining[id]||id;
  const thread=({dojo0:0xf9af79,dojo1:0x84e3cd,dojo2:0xbacbe7,dojo3:0x77bfa1,
   dojo4:0xf6a37c,dojo5:0xec8b78,dojo6:0x95d1ff})[school];
  if(brother(id))return roadSurfaces('dojo',{...api,
   top(key,x,z,r,b,y,color,...rest){
    if(y===.035)color=new T.Color(thread).multiplyScalar(r-x>1?1.27:.88);
    api.top(key,x,z,r,b,y,color,...rest)
   }
  });
  api.top('wood',7,0,8,1.52,0,0xe3bb85,4,null,[.41,1.39,1.39,.41]);
  if(id==='dojo10'){
   api.block('wood',1.45,1.52,13.55,8.39,0,-.52,0xc58b5d);
   api.top('paving',5,2,10,8,.014,thread,3,null,[1.6,1.12,1.12,1.6]);
   const e=R.entities[id].find(o=>o.subtype===65);
   roadModel('ShrineBoard',e.x/16,e.y/16,1.23,.075,.55,.016,0,0xffd791)
  }else{
   // The three waterfall passages have a submerged southern entrance.
   // Keep the landing and the narrow throat on their actual tile edges.
   const shade=townArt.caveLight();
   for(let z=1;z<H;z++)for(let x=1;x<W-1;x++){
    const t=landTypes[z*W+x];
    if(t===57||t===58){
     const y=t===57?-.23:-.055;
     if(t===58)api.block('shallows',x,z,x+1,z+1,y,-.23,0xb9f9ff);
     else api.top('shallows',x,z,x+1,z+1,y,0x5ca7ed);
     api.top('caustic',x,z,x+1,z+1,y+.023,0x9ee6ff,2.4,null,shade(x,z))
    }else if(z<9){
     const paving=x>=5&&x<10&&z>=2&&z<8;
     api.block(paving?'paving':'wood',Math.max(x,1.45),Math.max(z,1.52),
      Math.min(x+1,13.55),Math.min(z+1,8.39),0,-.52,paving?new T.Color(thread).multiplyScalar(1.47):0xc58b5d);
     // Cap only the exposed edge of the boards, above the foam.
     for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const t=landTypes[(z+dz)*W+x+dx];
      if(t===57||t===58)roadModel('WoodFenceSingle',x+.5+dx*.44,z+.5+dz*.44,
       .99,.085,.118,-.05,dx?pi/2:0,0xffdb9e)
     }
    }
   }
  }
  return true
 }
 function populate(){
  visitor=null;passed=false;pots.length=torches.length=boxes.length=0;
  if(!road())return;
  if(road().practice&&road().practice.room!==room)delete road().practice;
  if(!R.rooms[room])delete road().dojoFrom;
  if(room==='wilds'){
   const e=R.grave,o=put('ObjGrave',e,.97,1.25,.84);
   if(road().dojoGrave){o.position.z--;stair(e)}
   else{o.userData.name='Push grave';o.userData.reach=1.43;people.push(npc(registerPush(o),()=>moveGrave(o)))}
   return
  }
  if(room==='dojo'){
   visitor=people.find(o=>o.userData.script==='BladeBrothers');
   if(entered()===1)setupPots(R.rocks);
   return
  }
  if(!R.rooms[room])return;
  if(room==='dojo10'){
   const es=R.entities[room];
   put('TownLadder',es.find(e=>e.subtype===65),.95,1.94,.37);
   for(const e of es.filter(e=>e.subtype===76))boxes.push(put('ObjCaveRock',e,.96,.75,.93));
   setupPots(es)
  }
  for(const e of R.tileEntities[room])if(e.type===2)boxes.push(bombCaves.spawnChest(e).obj);
  if(room==='dojo5'){
   for(const e of R.entities[room].filter(e=>e.kind==='manager'&&e.subtype===35)){
    const o=put('WallSconce',e,.72,.95,.61);
    o.userData.bridge=true;
    const t={o,e,lit:false};torches.push(t);
    if(road().grimLit)ignite(t)
   }
  }
  const e=brother(room);
  if(!e)return;
  road().dojoFrom=room;
  visitor=townPerson(e,'FestivalTown13',labels[room][0],1.72);
  const tunic={dojo0:0xbfc6cf,dojo1:0xffbd68,dojo2:0xc2a2ff,dojo3:0xf48e92,dojo5:0x85859c,dojo6:0x81d0ed};
  visitor.traverse(m=>{
   if(!m.isMesh)return;
   if(room==='dojo4'){
    shrineTint(m,0xacebff,0x195884);
    m.material.transparent=true;m.material.opacity=.74
   }else if(m.name.startsWith('body_low'))shrineTint(m,tunic[room])
  });
  if(e.type>=2&&e.type<=4)visitor.userData.fuser=4+e.type;
  const sword=asset('ItemSwordLv1',townSocket(visitor,'waist'),-.37,-.07,1.08,1.02);
  sword.rotation.set(.35,-.3,2.52);
  const master=visitor;
  npc(master,()=>lesson(master));journeyLocks.push(master)
 }
 function ignite(t){
  if(t.lit)return;
  t.lit=true;lightSconce(t.o,.53)
 }
 function light(){
  if(room!=='dojo5'||!dungeon.temple?.lantern||road().grimLit)return;
  const p=hero.position,u=p.x+.76*sin(hero.rotation.y),v=p.z+.76*cos(hero.rotation.y);
  for(const t of torches){
   if(t.lit||hypot(t.e.x/16-u,t.e.y/16-v)>.88)continue;
   ignite(t);sound('lift');
   if(torches.every(a=>a.lit)){road().grimLit=true;sound(3)}
   journeyGoal();return true
  }
 }
 function update(dt){
  if(room==='dojo10'&&goal?.label==='Go around the ladder')objective(false);
  if(room==='castleGarden'&&!road().grimStairs&&groundCodes[stone(R.ladder)]!==29){
   road().grimStairs=true;for(const t of R.stairs)removeCuttable(t.y*W+t.x);
   roadTiles(R.stairs);stair(R.ladder);sound(3);journeyGoal()
  }
  if(room==='dojo5'&&dungeon.temple?.lit)light();
  if(passed&&entered()!==null&&!rolling&&!slash&&!roadItems.spinning&&!wildRoute.dashing&&!sequence){
   const i=entered();passed=false;begin(success(visitor,i));return true
  }
 }
 function shatter(p){breakJar(p,...p.position.toArray(),true)}
 function strike(x,z,radius,radial){
  if(room!=='dojo10'&&!(room==='dojo'&&entered()===1))return;
  for(const o of pots){
   if(!o.solid||!o.visible||o.parent!==active)continue;
   const p=o.position;
   if(radial?hypot(x-p.x,z-p.z)>radius:!inSwordReach(p.x,p.z,radius))continue;
   shatter(o);if(room==='dojo'&&!radial)performed(1)
  }
 }
 function performed(i){
  if(entered()===i&&!sequence){passed=true;return true}
  return false
 }
 function* success(master,i){
  const l=R.lessons[i];
  if(l.macro.length){
   if(l.wait)yield wait(l.wait);
   soundtrack.cue(null);sound(7);yield wait(60);
  }
  soundtrack.cue(soundtrack.trained);
  face(master,hero);face(hero,master);
  yield* townSpeech(master,...l.messages.success);
  yield* item(l.item,'TigerScroll');
  soundtrack.cue(soundtrack.track(room));
  (road().skills??={})[i]=true;
  delete road().practice;master.rotation.y=0;journeyGoal()
 }
 function* lesson(master){
  const i=skill(room),l=R.lessons[i],m=l.messages;
  face(master,hero);
  if(entered()===i){
   if(i===1&&!heldStone&&!pots.some(o=>o.solid&&o.visible)){
    // The player can throw every jar during practice. Reset the exercise
    // when they ask for another explanation, including after a reload.
    for(const o of pots){
     delete dungeon.objects[o.slot];
     placeAt(o,o.record.x,o.record.y,0);placeJar(o)
    }
    saveGame()
   }
   return yield* townSpeech(master,...m.remind)
  }
  if(owned(i))return yield* townSpeech(master,...m.again);
  if(!eligible(i))return yield* townSpeech(master,...m.locked);
  yield* townSpeech(master,...m.intro);yield* townSpeech(master,...m.offer);
  const answers=source.groups[m.offer[0]][m.offer[1]].split(/\{Choice:[^}]+\}/).slice(1).map(s=>s.trim());
  if(!(yield* roadChoice(...answers))){
   yield* townSpeech(master,70,95);master.rotation.y=0;return
  }
  yield motion(hero,moves('PlayerAtBladeBrothers')[0]);hero.rotation.y=pi;face(master,hero);
  if(l.macro.length){
   do{yield* townSpeech(master,...m.explain)}while(!(yield* roadChoice()));
   yield wait(30)
  }
  cue(master,'teach');yield* townSpeech(master,...m.possess);
  cueOnce(master,'show');yield wait(22);
  if(!l.macro.length){release(master);return yield* success(master,i)}
  if(i===1){
   for(const e of R.rocks)delete dungeon.objects[room+'.j'+e.addr];
   setupPots(R.rocks)
  }
  // Show the required health on the HUD during the master's demonstration.
  // Return control with the actual amount so saving, leaving or picking up
  // the room's Piece of Heart always uses the player's own health.
  const priorHp=hp;
  if(i===5||i===6){hp=i===5?maxHearts():.25;hud()}
  yield* demonstration(i,l.macro);
  if(i===5||i===6){hp=priorHp;hud()}
  yield wait(30);release(master);
  yield* townSpeech(master,...m.tryIt);
  road().practice={room,skill:i};passed=false;journeyGoal()
 }
 // The demonstration's direction, attack and wait cues use the USA
 // PlayerMacroEntry durations. Keep the equipped items unchanged.
 function* demonstration(i,macro){
  const p=hero.position,startY=p.y;
  let t=0,rollingUntil=0,attack=0,dir=0;
  for(const [frames,buttons] of macro){
   if(buttons&240)dir=hero.rotation.y=buttons&16?pi/2:buttons&32?-pi/2:buttons&128?0:pi;
   if(buttons&256){cue(hero,'jump',null,.5,.04);rollingUntil=t+30;sound('roll')}
   if(buttons&1)cue(hero,i===3?'h_jump':'run','idle_bare');
   if(buttons&2){
    cue(hero,i===7?(attack?'slash_hold_ed':'slash_hold_st'):'slash',i===7&&!attack?'slash_hold_lp':null);
    attack++;sound(4)
   }
   const beam=(i===5||i===6)&&buttons&2?swordSkills.beamArt(active,i===6):null;
   if(beam){beam.position.set(p.x,p.y+.74,p.z);beam.rotation.y=-pi/2}
   const from=p.x;
   yield {duration:frames/60,step(u){
    const f=t+u*frames;
    if(i===4&&t<rollingUntil)p.x=from+sin(dir)*Math.min(u*frames,rollingUntil-t)*.082;
    if(i===3)p.y=startY+1.6*sin(pi*Math.max(0,Math.min(1,(f-1)/34)));
    if(i===1||i===2){
     p.x=7.5+(i===1?1:-1)*Math.min(i===1?3.9:4.7,Math.max(0,f-(i===1?0:30))*.073);
     if(i===1&&f>60)for(const o of pots)if(o.visible&&o.position.x>12&&abs(o.position.z-p.z)<.97)shatter(o)
    }
    if(i===7&&attack>1)hero.rotation.y=dir+f*pi/9;
    if(beam)beam.position.x=p.x-5*u
   }};
   beam?.removeFromParent();t+=frames
  }
  p.y=startY;release(hero)
 }
 heartRooms.register({rooms:R.rooms,labels,entities:R.entities,tileEntities:R.tileEntities,
  hosts:['cc16','wilds','lake','castleGarden','castleNorth','h10_0','dojo'],
  objective,prepare,transfer,blocked,open,art,floor,populate,update,strike});
 return {learned,performed,light,lesson,gardenStair,objective,practice:entered}
})();
