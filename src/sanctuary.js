'use strict';
// Post-Gleerok castle maps are separate from the prologue's actor lists.
Object.assign(cartridge.rooms,sanctuaryROM.rooms);
const sanctuary=(()=>{
 const R=sanctuaryROM, layers={}, here=(id=room)=>id==='ezloMemory'||Object.hasOwn(R.rooms,id);
 const titles={castleNorth:'North Hyrule Field',castleGarden:'Hyrule Castle Garden',castleEntry:'Hyrule Castle',
  castleCellar:'Castle Cellar',castleThrone:'Throne Room',castleGuest:'Guest Room',castleHall:'Hyrule Castle',
  sanctuaryGate:'Castle Courtyard',sanctuaryHall:'Elemental Sanctuary',sanctuary:'Elemental Sanctuary',stainedGlass:'Stained Glass'};
 for(const [id,m] of Object.entries(R.rooms)){
  roadRooms[id]=[titles[id],id==='castleNorth'?'CENTRAL HYRULE':'HYRULE CASTLE',id==='castleNorth'?0:id.startsWith('castle')?2:6];
  rooms[id]=[m.area,m.index,...roadRooms[id]]
 }
 const state=()=>dungeon.sanctuary??={};
 const X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const index=(x,z)=>(z|0)*W+(x|0);
 const record=name=>R.entities[room].find(e=>e.script===name);
 // Only fully formed copies may participate in puzzles or attacks.
 const clones=[],previews=[];
 const tunics=[0xff8783,0x84bfff,0xc799ff];
 let twin=null,remaining=0,altar=null,trial=null,plinths=[];
 function reset(){
  skyGarden.reset();
  dispel();
  $('splitMeter').hidden=true;
  altar=trial=null;plinths=[];adviceAt=-1
 }
 function tiles(id){
  const s=state();
  s.lit=[];s.pressed=[false,false];
  layers[1]={types:landTypes,collision:groundCodes};
  layers[2]={types:new Uint16Array(raw64(terrain.top.types)),collision:new Uint8Array(raw64(terrain.top.collision))};
  if(id==='ezloMemory')return;
  roadTiles(R.tileChanges[id]);skyGarden.tiles(id);
  if(id==='castleNorth'&&s.bridge)roadTiles(R.bridgeTiles);
  for(const e of R.tileEntities[id])if(e.type===10&&dungeon.road.broken[e.addr]){
   const i=e.tileY*W+e.tileX;groundCodes[i]=0;landTypes[i]=e.replacement
  }
 }
 function layer(x,z){
  const i=index(x,z),b=landTypes[i],t=layers[2].types[i];
  return t&&(b===784||b===0||b===135&&t===942)?2:1
 }
 function valid(x,z,fromX,fromZ){
  const garden=skyGarden.valid(x,z);if(garden!==undefined)return garden;
  if(blockedByActor(x,z,undefined,undefined,fromX,fromZ))return false;
  const i=index(x,z),u=x*16&15,v=z*16&15;
  if(room==='sanctuary'){
   if(state().closed&&R.doorTiles.some(t=>t.x===(x|0)&&t.y===(z|0)))return false;
   if(state().backDoor&&(x|0)===14&&(z|0)===2)return true;
   if(state().tablet&&!state().four&&(z|0)===9&&(x|0)===14)return false
  }
  if(room==='stainedGlass'&&(x|0)===9&&(z|0)>=19)return true;
  if(room==='castleGarden'&&state().four&&abs(x*16-504)<16&&(z|0)===2)return true;
  if(room==='castleNorth'&&ranchCane.open(i))return true;
  if(room==='castleNorth'&&dungeon.town?.flippers&&landTypes[i]===57&&groundCodes[i]===48)return true;
  if(room==='castleEntry'&&(x|0)===22&&(z|0)===13)return false;
  // Object 62 overlays a door on the solid room shell at (200,512).
  // Its exit rectangle is inside the wall tile and faces north.
  if(room==='sanctuaryHall'&&(x|0)===12&&(z|0)===31)return true;
  if(room==='sanctuaryGate'&&dungeon.road.whiteSword&&state().gate&&(x|0)===8&&(z|0)===3)return true;
  const c=layers[layer(x,z)].collision[i];
  if(c<16)return !(c&(8>>((u>>3)+2*(v>>3))));
  if(c===39||c===103||c===35)return true;
  // The garden hedge (21) and north field tunnel (71) use the
  // Minish-width masks only after shrinking at their hidden stumps.
  const lookup=tiny?cartridge.tinyLookup:cartridge.playerLookup;
  return !(cartridge.playerMasks[lookup[c-16]??15][v]&(0x8000>>u))
 }
 function transfer(x,y){
  if(!dungeon.fire||tiny)return;
  if(state().four){
   const e=room==='sanctuaryHall'?darkROM.adjunct.sanctuaryHall.fourExits[0]:room==='castleGarden'?darkROM.adjunct.castleGarden.exits[0]:null;
   if(e&&abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry)return e
  }
  const crossing=skyGarden.contact(x,y);if(crossing)return crossing;
  for(const e of R.exits[room]||[]){
   if(!skyGarden.allow(e))continue;
   if(e.to==='stainedGlass'&&!state().backDoor||e.to==='sanctuaryHall'&&room==='sanctuaryGate'&&(!dungeon.road.whiteSword||!state().gate))continue;
   if(e.shape==='BORDER_SOUTH'&&dest&&dest.z<y/16)continue;
   if(e.rx&&abs(x-e.x)<e.rx&&y>=e.y&&y-e.y<=12&&[145,146].includes(landTypes[index(e.x/16,e.y/16)]))return e;
   if(e.rx?abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry:roadBorder(e.shape,x,y))
    return {...e,tx:e.tx===4095?x:e.tx,ty:e.ty===4095?y:e.ty}
  }
 }
 function objective(mark,n){
  const r=dungeon.road,s=state(),x=X(),y=Y();
  if(!r.whiteSword){
   if(room==='mine')mark('Return to Melari at the forge',400,320);
   if(room==='flameGate'){
    if(x>224)mark('Enter the Minish passage to the mines',238,264);
    else if(!tiny)mark('Shrink at the stone portal • R',56,264);
    else mark('Enter the west passage to Melari',192,312)
   }
   if(here())mark('Return to Melari for the White Sword',W*8,H*16-4);
   return Math.max(n,68)
  }
  n=Math.max(n,69);
  if(room==='mine')mark('Leave through the west passage',112,300);
  if(room==='flameGate'&&tiny)mark('Grow at the stone portal • R',56,264);
  else if(['flameGate','ridge','crenel'].includes(room)&&typeof descent!=='undefined')descent.goal(mark,n);
  if(room==='trilby')mark('Take the east road to Hyrule Town',W*16-4,560);
  if(room==='returnTown')mark('Leave by the north gate',504,4);
  if(s.door)return reunion.objective(mark,n);
  if(!here())return n;
  switch(room){
   case 'castleNorth':mark('Cross the bridge to Hyrule Castle',504,56);break;
   case 'castleGarden':mark('Enter Hyrule Castle',504,40);break;
   case 'castleEntry':mark('Descend the western staircase',72,216);break;
   case 'castleGuest':mark('Return to the throne room',4,136);break;
   case 'castleThrone':case 'castleHall':mark('Return to the entrance hall',W*8,H*16-4);break;
   case 'castleCellar':if(y<150)mark('Climb back up to the hall',x<280?104:456,24);
    else mark('Enter the central passage',280,456);break;
   case 'sanctuaryGate':mark('Find the glowing doorway',136,56);break;
   case 'sanctuaryHall':mark('Go north to the pedestal',200,4);break;
   case 'sanctuary':
    if(!s.infused)mark('Place the White Sword in the pedestal • E',232,312);
    else if(!s.cloned)mark('Hold Space and walk across both panels',216,184);
    else if(twin)mark('Move both Links onto the switches',twin.dx<0?264:200,552);
    else mark('Charge and cross two panels four tiles apart',200,520);
    break
  }
  return Math.max(n,s.cloned?73:s.infused?72:room==='sanctuary'?71:room==='castleNorth'||room==='castleGarden'?69:70)
 }
 // kinstone.c, gUnk_080B3D20. LV2_CLEAR selects bank 12's third
 // block. Serve three story hints, then five shuffled general hints.
 let hints,adviceAt=-1;
 function* advice(){
  const s=state(),w=dungeon.wild;
  const level=w?.boots?7:w?.mushroom?6:w?.remMinish?5:w?.dashHint?4:s.cloned?3:s.intro?2:dungeon.road.whiteSword?1:0;
  function shuffle(rows){
   for(let i=rows.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]
   }
   return rows
  }
  if(adviceAt!==level){
   const start=45+level*3;
   hints=[start,start+1,start+2,...shuffle([139,140,141,142,143])];adviceAt=level
  }
  const msg=hints.shift();
  if(!hints.length){
   const start=45+level*3;
   hints=shuffle([start,start+1,start+2,139,140,141,142,143]);
   if(hints[0]===msg)hints.push(hints.shift())
  }
  yield* textPages(E,12,msg)
 }
 function peopleAtCastle(){
  for(const e of R.entities[room]){
   if(!e.dialogue)continue;
   const {x,y,script}=e;
   let p;
   if(script==='KingDaltus')p=daltus(x,y);
   else if(script==='MinisterPotho')p=potho(x,y);
   else if(script==='StoneZelda'){p=princess(x,y);frozen(p)}
   else if(script==='CastleMaid')p=actor('Castle Maid','CastleMaid',x,y);
   else p=soldier(e);
   p.userData.rom=e.addr;journeyLocks.push(p);
   const idle=pi-e.direction*pi/4;
   p.rotation.y=idle;
   npc(p,function*(){
    if(p.animation.frozen)p.rotation.y=idle;else face(p,hero);
    const before={GuardAtEntry:40,KingDaltus:38,MinisterPotho:39}[script];
    const line=!dungeon.road.whiteSword&&before?[19,before]:state().infused&&e.after||e.dialogue;
    yield* textPages(p.animation.frozen?'Link':p.userData.name,...line);
    yield wait(15);p.rotation.y=idle
   })
  }
 }
 function* openBridge(){
  const s=state();if(s.bridge)return;
  cue(hero,'push');yield wait(28);
  yield* pan(184,608,.45);
  for(let i=1;i<=3;i++){
   roadTiles(R.bridgeTiles.filter(e=>e.x===9+i));s.bridgeProgress=i;
   sound(3);yield wait(8)
  }
  s.bridge=true;release(hero);yield wait(30);
  yield* pan(X(),Y(),.45);aim=null;journeyGoal()
 }
 function northField(){
  if(reunion.populate())return;
  ranchCane.populate();
  skyValley.fieldPopulate();
  const s=state();
  if(!s.bridge){
   const lever=R.entities[room].find(e=>e.subtype===47);
   const p=roadPoint('Extend bridge',lever.x,lever.y,function*(){yield* openBridge();p.visible=false})
  }
  for(const e of R.tileEntities[room]){
   if(e.type===5)roadPoint('Read sign',16*(e.paramC%64)+8,16*(e.paramC>>6)+8,()=>textPages('Sign',e.paramD>>8,e.paramD&255));
   if(e.type!==10||dungeon.road.broken[e.addr])continue;
   const i=e.tileY*W+e.tileX,x=e.tileX+.5,z=e.tileY+.5;
   // The four trees at the ranch seam remain sword-cuttable when
   // revisiting the field. Type 10 also covers these plant flags.
   if(landTypes[i]===372)continue;
   roomRocks.get(i)?.removeFromParent();roomRocks.delete(i);
   const o=roadModel('ObjSplitCaveRock',x,z,1.08,1.05,1.05,groundHeight(x,z),0,0xffbd83);
   roadBoulders.set(i,{e,o})
  }
  roadEnemies.spawn(R.entities[room])
 }
 function showTablet(){
  const e=record('CutsceneMiscObjectTextBoard');
  roadPoint('Read tablet',e.x,e.y,()=>textPages(E,21,lines(e.script)[state().cloned?1:0]))
 }
 function populate(){
  shrineLayer=layer(X()/16,Y()/16);
  // The door's 0x8000 is a room flag, independent of the earlier
  // two-Link lesson. Returning from the glass resets the two plates.
  if(room==='stainedGlass')state().returnGate=true;
  if(room==='sanctuary'&&state().four&&dungeon.dark?.revealed){
   const s=state();
   if(Y()>=R.triggers.doorY)s.returnGate=false;
   s.returnGate??=stage===170;
   s.closed=s.returnGate
  }
  if(room==='sanctuary'&&Y()>=R.triggers.doorY&&!state().door)state().closed=false;
  sanctuaryArt.populate();if(!skyGarden.populate())peopleAtCastle();
  if(room==='castleNorth')northField();
  if(room==='castleGarden')for(const e of R.tileEntities[room]){
   if(e.type!==2)continue;
   bombCaves.chestTile(e);
   const {obj}=bombCaves.spawnChest(e);
   obj.userData.box=true;
   journeyLocks.push(obj)
  }
  if(room==='stainedGlass')darkStory.gallery();
  if(room!=='sanctuary')return;
  const s=state(),e=s.triple?darkROM.adjunct.sanctuary.entities.find(e=>e.script==='Npc4EThirdSanctuary'):s.infused?skyStory.actors.Npc4ESecondSanctuary:record('Npc4EPedestal');
  if(s.triple&&!s.four&&dungeon.palace?.wind)sky.milestone(168);
  if(s.tablet&&!s.four)showTablet();
  if(s.infused)plinths=jewels();
  if(dungeon.road.whiteSword&&dungeon.earth&&dungeon.fire&&(!s.infused||dungeon.temple?.water&&!s.triple||dungeon.palace?.wind&&!s.four))
   altar=roadPoint('Place sword',e.x,e.y,infuse)
 }
 function* entrance(){
  const script='PlayerAtSanctuaryEntrance';
  yield* follow(hero,moves(script));hero.rotation.y=pi;yield wait(ops(script,'Wait')[0][0]);
  yield* textPages(E,19,lines('CutsceneOrchestratorSanctuaryEntrance')[0]);
  state().gate=true;journeyGoal()
 }
 function* intro(){
  const name='Npc4ESanctuaryIntro',pauses=ops(name,'Wait');
  yield {...wait(pauses[0][0]),exclamation:true};yield* pan(...spots(name)[0],abs(Y()-spots(name)[0][1])/60);
  yield wait(pauses[1][0]);yield* pan(X(),Y(),.72);aim=null;
  yield* textPages(E,21,lines(name)[0]);state().intro=true;journeyGoal()
 }
 function* prevent(){
  yield* textPages(E,21,lines('NPC4EPreventPlayerLeave')[0]);
  yield relativeMarch(hero,0,-ops('PlayerSanctuary','WalkNorth')[0][0]);hero.rotation.y=pi
 }
 function jewels(){
  const elements=[...R.elements];
  if(state().triple){
   const [x,y]=moves('CutsceneMiscObjectWaterElementFloating')[0];elements.push({x,y})
  }
  if(state().four){const [x,y]=moves('CutsceneMiscObjectWindElementFloating')[0];elements.push({x,y})}
  return elements.map((e,i)=>{
   const gem=asset(['EarthElement','FireElement','WaterElement','WindElement'][i],active,e.x/16,e.y/16,1.12,1.92);
   gem.userData.water=i===2;gem.userData.wind=i===3;gem.rotation.x=-.48;
   return gem
  })
 }
 function swordAtPedestal(){
  const e=record('Npc4EPedestal');
  const blade=asset('ItemSwordLv2',active,e.x/16,e.y/16,1.79,3.06);
  blade.rotation.x=pi;return blade
 }
 function power(blade,gems){
  const root=group(active),spark=roadItems.spark(root);
  const links=gems.map((g,i)=>{
   const tint=g.userData.wind?0xbb77ff:g.userData.water?0x48cbff:i?0xff5424:0x55ffac;
   const glow=new T.PointLight(tint,0,5);root.add(glow);
   const start=g.position.clone();start.y+=.46;
   glow.position.copy(start);
   const end=blade.position.clone();end.y-=.53;
   const aura=impactModels.puffs[2].clone();
   aura.color.setHex(tint);aura.blending=T.AdditiveBlending;aura.opacity=.64;
   const stream=Array.from({length:38},()=>{
    const dot=new T.Sprite(aura);root.add(dot);return dot
   });
   return (p,age)=>{
    const l=Math.max(0,Math.min(1,p));
    glow.intensity=4*l;
    stream.forEach((dot,j)=>{
     let t=(j/stream.length+age/42)%1;
     const a=age*.12+j*.7;
     dot.position.lerpVectors(start,end,t);
     dot.position.y+=sin(t*pi)*(.75+.11*sin(a));
     dot.position.x+=.12*cos(a);dot.position.z+=.12*sin(a);
     dot.scale.setScalar(t>l?0:.096+.138*sin(t*pi))
    })
   }
  });
  const lamp=new T.PointLight(0xffedb6,0,6);root.add(lamp);
  lamp.position.copy(blade.position);lamp.position.y-=.47;
  spark.position.copy(lamp.position);
  const step=age=>{
   links.forEach((fn,i)=>fn((age-90-30*i)/30,age));
   const a=Math.max(0,Math.min(1,(age-90)/120));
   spark.rotation.z=age*.053;spark.scale.setScalar(a*(2+.33*sin(age*.2)));
   lamp.intensity=a*7
  };
  step(0);return {root,step}
 }
 function* infuse(){
  const s=state(),second=s.infused,final=!!s.triple;
  const name=final?'Npc4EThirdSanctuary':second?'Npc4ESecondSanctuary':'Npc4EPedestal',pauses=ops(name,'Wait').flat();
  const target=moves('PlayerAtPedestal')[0];
  if(Y()>312){
   const west=ops('PlayerAtPedestal','CallWithArg')[0][1];
   yield motion(hero,[west,Y()]);yield motion(hero,[west,target[1]])
  }else if(abs(X()-232)>12)yield motion(hero,[X(),target[1]]);
  yield motion(hero,target);hero.rotation.y=0;
  altar.visible=false;trial='pedestal';
  cue(hero,'push',null,.32);sound(3);
  let sword=swordAtPedestal();
  yield {...wait(pauses[0]),step(t){sword.position.y=3.06+.5*(1-Math.min(1,t*5))}};
  // script_Npc4ESecondSanctuary floats just the new element at
  // speed 0x80. The Earth and Fire Elements remain on their plinths.
  const gems=second?[asset(final?'WindElement':'WaterElement',active,0,0,1.12,1.92)]:jewels();
  const rise=gems.map((g,i)=>{
   if(final)g.userData.wind=true;else if(second)g.userData.water=true;
   const key=final?'CutsceneMiscObjectWindElementFloating':second?'CutsceneMiscObjectWaterElementFloating':R.elements[i].script+'Floating';
   g.position.copy(hero.position);g.position.y+=1.2;
   return motion(g,moves(key)[0],ops(key,'SetEntitySpeed')[0][0]/256)
  });
  const drift=marchTogether(rise);
  yield {duration:drift.duration,step(t){
   drift.step(t);
   for(const g of gems){
    g.position.y=1.92+.24*(1-t)+sin(pi*t)*1.45;
    g.rotation.y=pi*2*t
   }
  }};
  const halo=power(sword,second?[...plinths,...gems]:gems);
  let frame=0;
  // The sprite animation callbacks each finish one beam. Resolve one
  // half-second stream for each active plinth before the next pause.
  const beams=Array(second?plinths.length+gems.length:gems.length).fill(30);
  for(const n of [pauses[1],pauses[2],...beams,pauses[3]]){
   sound(3);
   yield {...wait(n),step(t){halo.step(frame+t*n)}};
   frame+=n
  }
  const colors=new Set(halo.root.children.filter(o=>o.isSprite).map(o=>o.material));
  halo.root.removeFromParent();for(const material of colors)material.dispose();
  flash=.48;yield wait(pauses[4]);
  yield {...wait(24),step(t){sword.position.y=3.06+t*.46;sword.rotation.y=t*2*pi}};
  yield wait(pauses[5]);
  s.infused=true;if(second)s.triple=true;
  if(final){
   s.four=true;sword.visible=false;
   const last=asset('FourSword',active,0,0,1.79,3.06);
   last.position.copy(sword.position);last.rotation.copy(sword.rotation);sword.removeFromParent();sword=last
  }
  cue(hero,'item_get_st','item_get_lp');
  const start=sword.position.clone(),finish=hero.position.clone();finish.y+=2.42;
  yield {...wait(pauses[6]),step(t){
   sword.position.lerpVectors(start,finish,t);
   sword.position.y+=sin(pi*t)*.48;sword.rotation.set(pi-(pi+.62)*t,0,-.52*t)
  }};
  yield {...wait(16),step(t){flash=t*.5}};yield {...wait(pauses[7]),step(){flash=.5}};
  yield {...wait(32),step(t){flash=(1-t)*.5}};
  sound(2);yield* textPages('Link',5,lines(name)[0]);
  sword.removeFromParent();trial=null;cue(hero,'item_get_ed',null,.32);
  if(final){yield* darkStory.openGallery();return}
  if(second){sky.milestone(130);journeyGoal();return}
  const board='Npc4ESpawnTextBoard',delay=ops(board,'Wait');
  yield {...wait(delay[0][0]),exclamation:true};yield* pan(...spots(board)[0],.46);
  yield wait(delay[1][0]);s.tablet=true;showTablet();sound(3);
  yield {...wait(delay[2][0]),step(t){aim.position.x=14.5+sin(103*t)*.07*(1-t)}};
  yield* follow(hero,moves('PlayerTextBoardAppears'));hero.rotation.y=pi;
  yield* textPages(E,21,lines(board)[0]);aim=null;journeyGoal()
 }
 function removeCopy({root,shade,coat,copy}){
  copy.animation.skeleton.dispose();
  copy.variant.children.find(m=>m.name==='arm__low__MI_body').geometry.dispose();
  root.removeFromParent();shade?.removeFromParent();
  for(const mat of coat)mat.dispose()
 }
 function cancelPreviews(){
  if(!previews.length)return;
  for(const c of previews){c.reveal();removeCopy(c)}
  previews.length=0;
  if(dungeon.sanctuary)dungeon.sanctuary.lit=[]
 }
 function dispel(){
  cancelPreviews();
  for(const c of clones)removeCopy(c);
  clones.length=0;twin=null;remaining=0
 }
 // Keep the original skins, sockets and bonnet. Only these temporary
 // materials are translucent. The hero and solid copies share textures.
 function fadeCopy(copy,i){
  const materials=new Map(),parts=[],tint=new T.Color(tunics[i]);
  function fade(mesh){
   if(!mesh.isMesh||mesh.material.isMeshDepthMaterial)return;
   const source=mesh.material;
   if(!materials.has(source)){
    const mat=source.clone();
    mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;
    mat.opacity*=.56;mat.alphaTest*=.56;
    mat.color.lerp(tint,.18);
    mat.emissive?.lerp(tint,.065);
    const depth=new T.MeshDepthMaterial({side:source.side,map:source.map,alphaTest:source.alphaTest,
     transparent:true,colorWrite:false,depthWrite:true});
    depth.forceSinglePass=true;
    materials.set(source,{mat,depth})
   }
   // Establish the nearest skin before blending. Otherwise the shield,
   // hair and face show through one another instead of fading as a unit.
   const {mat,depth}=materials.get(source),mask=mesh.clone(false);
   mask.material=depth;mask.renderOrder=-1;mask.matrixAutoUpdate=false;mask.matrix.identity();
   mask.morphTargetInfluences=mesh.morphTargetInfluences;
   mask.castShadow=mask.receiveShadow=false;mesh.add(mask);
   parts.push([mesh,source,mesh.castShadow,mesh.receiveShadow,mask]);
   mesh.material=mat;mesh.castShadow=mesh.receiveShadow=false
  }
  copy.traverseVisible(fade);
  // Ezlo's GLB is attached asynchronously, possibly after a quick split.
  copy.ezlo.ready.then(()=>{if(parts.length)copy.ezlo.traverseVisible(fade)});
  return ()=>{
   for(const [mesh,mat,cast,receive,mask] of parts){
    mask.removeFromParent();
    mesh.material=mat;mesh.castShadow=cast;mesh.receiveShadow=receive
   }
   for(const {mat,depth} of materials.values()){mat.dispose();depth.dispose()}
   parts.length=0;materials.clear()
  }
 }
 function preview(tile){
  const i=previews.length;
  const root=group(active),copy=makeLink(root);
  dressLink(copy,true,true,true);
  // Preserve the skin weights and animated facial slots. Only tint the tunic.
  const coat=[];
  for(const skin of copy.variant.children)if(/^(arm|body)/.test(skin.name)){
   const mat=skin.material=skin.material.clone();coat.push(mat);
   mat.color.setHex(tunics[i]);mat.emissive.setHex([0x791811,0x14347e,0x441586][i])
  }
  root.name='Clone preview';
  placeAt(root,(tile%W)*16+8,Math.floor(tile/W)*16+8);
  root.scale.copy(hero.scale);root.rotation.copy(hero.rotation);
  copy.animation.clock=30;
  selectMotion(copy.animation,'slash_hold_lp',0);
  previews.push({root,copy,coat,tile,reveal:fadeCopy(copy,i)})
 }
 function split(b){
  for(const c of previews){
   c.reveal();delete c.reveal;
   c.root.name='Link clone';
   c.shade=shadow(active,0,0,.92);
   c.dx=c.tile%W-b%W;c.dz=Math.floor(c.tile/W)-Math.floor(b/W);
   clones.push(c)
  }
  previews.length=0;
  twin=clones[0];
  remaining=800;placeAt(hero,(b%W)*16+8,Math.floor(b/W)*16+8);
  state().lit=[];roadItems.cancel();
  // A roaming actor may have stepped onto an earlier panel while
  // the faded copy was waiting. Never activate it inside that actor.
  if(clones.some(blockedCopy)){dispel();journeyGoal(false);return}
  flash=.18;sound(3);
  sync(0);journeyGoal(false);
  if(!state().cloned)begin(firstSplit())
 }
 function sync(dt){
  for(const {root,copy} of previews){
   // Stay on the chosen panel. Play the stationary charge loop even
   // while Link walks, keeping the faded face materials in place.
   root.rotation.copy(hero.rotation);
   const a=copy.animation;
   a.frame=(a.frame+dt*60)%a.clip.frames;
   sampleJoints(a.bones,a.clip,a.frame,1,0);
   playBonnet(copy.ezlo,dt,false,false,.8)
  }
  for(const clone of clones)syncCopy(clone,dt)
 }
 function syncCopy(clone,dt){
  const {root,copy,shade,dx,dz}=clone,x=hero.position.x+dx,z=hero.position.z+dz;
  placeAt(root,x*16,z*16);root.rotation.copy(hero.rotation);
  shade.position.copy(root.position);shade.position.y-=.006;
  const a=hero.animation,b=copy.animation;
  if(b.name!==a.name)selectMotion(b,a.name,0);
  b.frame=a.frame;sampleBones(b,a.frame,1);
  playBonnet(copy.ezlo,dt,false,false,.8)
 }
 function* firstSplit(){
  yield wait(ops('08013F94','Wait')[0][0]);
  yield* textPages(E,21,lines('08013F94')[0]);
  state().cloned=true;dispel();journeyGoal();
 }
 function* openDoor(){
  sound(3);yield wait(12);
  const s=state();s.closed=false;s.door=true;
  if(s.returnGate)s.returnGate=false;
  dispel();s.pressed=[false,false];journeyGoal();
  yield wait(32)
 }
 function blockedCopy({root,dx,dz}){
  // The rig is still at the last synchronized position. Walk its own
  // path, including thin masks crossed during a long frame or dash.
  const p=hero.position,x=p.x+dx,z=p.z+dz,start=root.position;
  const steps=Math.max(1,Math.ceil(hypot(x-start.x,z-start.z)*16));
  let u=start.x,v=start.z;
  for(let i=1;i<=steps;i++){
   const a=start.x+(x-start.x)*i/steps,b=start.z+(z-start.z)*i/steps;
   if(!playerStep(a,b,undefined,u,v)||touchesEnemy(a,b))return true;
   u=a;v=b
  }
  return abs(groundHeight(x,z)-groundHeight(p.x,p.z))>.6
 }
 function panels(dt,outside=false){
  const s=state(),p=hero.position,i=index(p.x,p.z);
  if(twin){
   remaining-=dt*60;
   if(remaining<0||hurt||rolling||clones.some(blockedCopy)){
    dispel();journeyGoal(false)
   }
  }else if(!roadItems.ready||hurt)cancelPreviews();
  else if(roadItems.splitReady&&(outside&&darkCastle.here()?darkCastle.panel(p.x,p.z):outside&&palace.here()?palace.panel(p.x,p.z):(outside?landTypes:layers[layer(p.x,p.z)].types)[i]===789)&&!s.lit.includes(i)){
   const required=s.four&&(darkCastle.here()||room==='sanctuary'||townRoute.splitRoom())?3:s.triple&&(sky.splitRoom()||room==='sanctuary'||townRoute.splitRoom())?2:1;
   if(s.lit.length===required){split(i);return}
   s.lit.push(i);preview(i);sound(3)
  }
  if(outside)return;
  if(!s.cloned){
   if(Y()>R.triggers.preventY)return begin(prevent());
   return
  }
  const hit=e=>abs(X()-e.x)<8&&abs(Y()-e.y)<8||
    clones.some(c=>abs(X()+16*c.dx-e.x)<8&&abs(Y()+16*c.dz-e.y)<8);
  s.pressed=R.entities[room].filter(e=>e.kind==='object'&&e.subtype===3).map(hit);
  if((!s.door||s.returnGate)&&s.pressed.length===2&&s.pressed.every(Boolean))begin(openDoor())
 }
 function animate(dt){
  const splitRoom=room==='sanctuary'||room==='cc16'||room==='ranchCave'||room==='tunnel'||townRoute.splitRoom()||fortRoute.splitRoom()||temple.splitRoom()||sky.splitRoom();
  if(!here()&&!splitRoom)return;
  if(here())sanctuaryArt.update(dt);
  sync(dt);
  if(splitRoom){
   const bar=$('splitMeter');
   bar.hidden=!state().infused||!!dialog||!twin&&!roadItems.charging;
   if(!bar.hidden)bar.value=twin?remaining:roadItems.splitCharge
  }
 }
 const inside=e=>abs(X()-e.x)<e.rx&&abs(Y()-e.y)<e.ry;
 function update(dt){
  const s=state();
  shrineLayer=layer(X()/16,Y()/16);
  if(skyGarden.update(dt))return;
  if(room==='stainedGlass')return darkStory.look();
  if(room==='sanctuary'&&s.four&&!dungeon.dark?.revealed&&Y()>ops('Npc4EPreventPlayerLeaving','CallWithArg')[0][1]){
   begin(darkStory.prevent());return
  }
  if(room==='sanctuaryGate'&&dungeon.road.whiteSword&&!s.gate&&inside(R.triggers.entrance))return begin(entrance());
  if(room==='castleNorth')return ranchCane.update(dt)||skyValley.fieldUpdate(dt)||reunion.update();
  if(room!=='sanctuary')return;
  if(!s.closed&&!s.door&&dungeon.road.whiteSword&&dungeon.earth&&Y()<R.triggers.doorY){
   s.closed=true;sound(3)
  }
  if(!s.intro&&inside(R.triggers.intro))return begin(intro());
  if(s.infused)panels(dt)
 }
 return {here,state,layers,layer,reset,tiles,valid,transfer,objective,populate,update,animate,advice,
  sync,dispel,cancelPreviews,clones,outdoorSplit:dt=>panels(dt,true),
  get placing(){return !!trial},get clone(){return twin}}
})();
