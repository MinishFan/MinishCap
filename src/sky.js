'use strict';
// Post-Droplets route. Persist the entrance layer separately from the active
// tile. A scroll can carry its perpendicular coordinate across a map origin.
const sky=(()=>{
 const R={...skyROM};
 for(const k of ['rooms','origins','exits','seams','entities','tileEntities','holes'])R[k]={...R[k],...palaceROM[k],...darkROM[k]};
 const modules=[darkCastle,palace,skyGarden,skyValley,skyCrypt,skyVeil,skyCloud];
 const areaNames={8:'CloudTops',9:'RoyalValley',10:'VeilFalls',22:'VeilDiggingCave',26:'VeilFallsTop',
  34:'HouseInteriors2',41:'GreatFairies',48:'WindTribeTower',49:'WindTribeRoof',50:'Caves',51:'VeilFallsCaves',
  52:'Graves',67:'CastleUnderground',104:'RoyalCrypt',112:'PalaceOfWinds',113:'PalaceOfWindsBoss',
  136:'DarkHyruleCastle',137:'DarkHyruleCastleOutside',138:'VaatisArms',139:'Vaati3',140:'Vaati2',141:'DarkHyruleCastleBridge'};
 const here=(id=room)=>Object.hasOwn(R.rooms,id);
 // Fusion cutaways need the target's terrain and event flags. Work on
 // a copy so a camera visit cannot consume an arrival or change rooms.
 let preview;
 const state=()=>preview??(dungeon.sky??={});
 const X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const index=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const milestone=n=>dropletsQuest.milestone(n);
 const say=(name,msg)=>textPages(name,msg>>>8,msg&255);
 for(const [id,m] of Object.entries(R.rooms)){
  const area=areaNames[m.area],n=m.no;
  (source.bounds[area]??=[])[n]=[...m.origin,m.w,m.h];
  const [title,label]=id==='h22_0'?['Digging Cave','VEIL FALLS']:[m.title,m.label];
  rooms[id]=[area,n,title,label||area.replace(/([a-z])([A-Z])/g,'$1 $2').toUpperCase(),4];
  cartridge.rooms[id]=townRoomsData.rooms[id]=m;
  for(const key of ['entities','tileEntities','exits','seams'])townRoomsData[key][id]=R[key][id]||[]
 }
 let region,top,upper,mask,arrivals,exits;
 const splitRoom=()=>here()&&!!region?.splitRoom?.();
 const busy=()=>here()&&!!region?.busy?.();
 function reset(){
  region?.reset?.();skyArt.reset?.();skyActors.reset();
  preview=region=arrivals=exits=top=upper=mask=null
 }
 function prepare(id,codes,types,blocked){
  region=modules.find(m=>m.here(id));
  if(!region)throw Error('Missing route for '+id);
  top=types;upper=codes;mask=blocked;
  exits=[...R.exits[id],...R.seams[id]];
  if(townRent.previewing)preview=structuredClone(dungeon.sky||{});
  const s=state();
  if(preview)layerTo(1);
  else{
   layerTo(s.arriving||(s.room===id?s.layer:1));delete s.arriving;
   s.room=id;(s.visited??={})[id]=true;
   sanctuary.state().lit=[]
  }
  region.prepare?.(id,codes,types,blocked)
 }
 function layerTo(l){state().layer=dungeon.town.layer=l===2?2:1}
 function layer(x=hero.position.x,z=hero.position.z){
  const n=region.layer?.(x,z);if(n)return n;
  const i=index(x,z),t=top[i],b=landTypes[i];
  if(!t||t===784)return 1;
  if(!b||b===784)return 2;
  return state().layer===2?2:1
 }
 function type(x,z,l=layer(x,z)){return (l===2?top:landTypes)[index(x,z)]}
 function code(x,z,l=layer(x,z)){return (l===2?upper:groundCodes)[index(x,z)]}
 function stair(x,z){
  const i=index(x,z),t=landTypes[i];
  if(t===135||t===136){
   const f=(z%1+(landTypes[i-W]===t?1:0))/2;
   return (t===135?1-f:f)*shrineStep
  }
  if(t===137||t===138){
   const f=(x%1+(landTypes[i-1]===t?1:0))/2;
   return (t===137?1-f:f)*shrineStep
  }
 }
 function ground(x,z){
  if(x<0||x>=W||z<0||z>=H)return 0;
  return region.ground?.(x,z)??stair(x,z)??((layer(x,z)===2?shrineStep:0)-([57,58,60,1347,1348].includes(type(x,z))?.13:0))
 }
 function crosses(x,z,u,v){
  return region.crosses?.(x,z,u,v)??(layer(x,z)!==layer(u,v)&&stair(x,z)===undefined&&stair(u,v)===undefined)
 }
 function depth(x,z){
  if(region.depth)return region.depth(x,z);
  const t=type(x,z);
  return t===57&&code(x,z)===48?2:t===56||t===58?1:t===60?3:0
 }
 function open(x,z){
  if(x<0||x>=W||z<0||z>=H||skyActors.blocked(x,z))return false;
  const custom=region.open?.(x,z);if(custom!==undefined)return custom;
  const t=type(x,z),c=code(x,z);
  if(t===145||t===146)return exits.some(e=>e.rx&&index(e.x/16,e.y/16)===index(x,z));
  if(t===56||t===57||t===58)return true;
  if(c===35||c===39||c===41||c===43||c===103||t===789)return true;
  return !mask(c,Math.floor(x*16),Math.floor(z*16),tiny)
 }
 function matches(e,x,y){
  if(e.side)return roadBorder('BORDER_'+e.side,x,y);
  if(e.shape==='SPECIAL')return specialWarpContact(e,x,y);
  if(!e.rx)return roadBorder(e.shape,x,y);
  if(abs(x-e.x)>=e.rx)return false;
  if(abs(y-e.y)<e.ry)return true;
  const i=index(e.x/16,e.y/16);
  // A down stair's solid north half stops the feet at the lower lip.
  // Include the first four-pixel route centre on that lip.
  if(room==='castleNorth'&&landTypes[i]===416)return abs(y-e.y)<=e.ry;
  return y>=e.y&&y-e.y<=12&&(landTypes[i]===145||landTypes[i]===146)
 }
 function resolve(e,x,y){
  const dest=cartridge.rooms[e.to];if(!dest)return;
  const origin=R.origins?.[room]||terrain.origin;
  const target=R.origins?.[e.to]||dest.origin;
  const dir=e.direction??{NORTH:0,EAST:2,SOUTH:4,WEST:6}[e.side];
  let tx=e.tx,ty=e.ty;
  if(e.side||tx===4095)tx=x+(e.dx??16*(origin[0]-target[0]));
  if(e.side||ty===4095)ty=y+(e.dy??16*(origin[1]-target[1]));
  if(e.side){
   if(dir===2||dir===6)tx=dir===2?10:dest.w-10;
   else ty=dir===4?10:dest.h-10
  }
  if(tx<0||tx>=dest.w||ty<0||ty>=dest.h)return;
  return {...e,tx,ty,layer:e.layer||state().layer||1,direction:dir}
 }
 function contact(x,y){
  const local=here();
  // The North Field ladder and the dry west path from the ranch are
  // reachable before the Water Element. Both swimming approaches
  // open with the Flippers, independently of the Royal Crypt.
  const fieldCaves=!local&&!dungeon.temple?.water;
  const ranchPath=room==='ranch'&&dungeon.fire;
  if(!local&&(tiny||fieldCaves&&!ranchPath&&!(room==='castleNorth'&&dungeon.road.whiteSword)))return;
  if(local){
   const extra=region.contact?.(x,y);
   if(extra!==undefined)return extra||undefined
  }
  for(const e of (local?exits:R.exits[room]||[])){
   if(fieldCaves&&e.to!=='h50_1'&&e.to!=='h50_21'&&
      !(e.to==='h10_0'&&(dungeon.town?.flippers||ranchPath&&e.shape==='BORDER_NORTH_WEST')))continue;
   if(arrivals?.has(e)||!matches(e,x,y))continue;
   const dest=resolve(e,x,y);if(!dest)continue;
   const gate=local?region.exit?.(dest,x,y):undefined;
   if(gate!==false)return gate??dest
  }
 }
 function nav(x,z){return region.nav?.(x,z)??!contact(x*16,z*16)}
 function tap(p){return region?.tap?.(p)||false}
 function prompt(){return region?.prompt?.()}
 function* go(id,x,y,l=1,dir=4){
  const s=state();
  if(here(id))s.arriving=l;
  if(['castleNorth','ranch','trilby','field','h9_0','h10_0','h26_0','h8_0','h8_1','h8_2','h49_0'].includes(room))
   s.pin=[...terrain.origin,X(),Y()];
  stopRoll();dest=null;
  if(!(palace.here()&&palace.here(id)&&id!=='h113_0'&&id!=='h112_0'||darkCastle.here()&&darkCastle.here(id)))tiny=false;
  yield* fadeTo(id,x,y,()=>{hero.rotation.y=pi-dir*pi/4;populateJourney()});
  journeyGoal()
 }
 function* pass(e){
  const script=region?.pass?.(e);
  if(script)return yield* script;
  yield* go(e.to,e.tx,e.ty,e.layer,e.direction)
 }
 function populate(){
  if(room==='h9_0'&&dungeon.sanctuary?.triple)milestone(132);
  layerTo(layer());const p=hero.position;
  p.y=ground(p.x,p.z)+.04;
  if(region!==palace&&region!==darkCastle){skyArt.populate?.();skyActors.populate()}
  region.populate?.();
  arrivals=new Set(exits.filter(e=>matches(e,X(),Y())));
  if(region!==palace&&region!==darkCastle&&R.tileEntities[room].some(e=>e.type===9))templeArt.darkness();
  flippers.sync(true)
 }
 function objective(save){
  goal={label:region.objective?.()||rooms[room][2],auto:false,complete:true};
  hud();if(save)saveGame()
 }
 function update(dt){
  layerTo(layer());
  if(gust.active)vacuum(dt);
  if(splitRoom())sanctuary.outdoorSplit(dt);
  if(sequence||region.update?.(dt)||sequence)return true;
  skyActors.update(dt);
  if(sequence)return true;
  for(const e of arrivals)if(!matches(e,X(),Y()))arrivals.delete(e);
  if(!busy()&&!rolling&&!gust.active&&!roadItems.holding&&!roadItems.spinning){
   const e=contact(X(),Y());if(e)begin(pass(e))
  }
  return true
 }
 function* advice(){
  if(palace.here()){
   const hint=palaceROM.entities[room].find(e=>e.kind==='ezlo_hint');
   if(hint)return yield* say(E,hint.msg)
  }
  if(here()&&region.advice)return yield* region.advice();
  // kinstone.c selects the highest completed event, including while
  // backtracking to the castle and before an early visit to Gregal.
  const s=state();
  const start=dungeon.sanctuary?.four?114:dungeon.palace?.wind?111:s.cloud?.siroc?108:s.cloud?.tower?105:s.tatsumaki?102:s.source?99:s.gustaf?96:
   s.crypt?.flags?.[192]?93:dungeon.sanctuary?.triple?90:87;
  const n=s.hintGroup===start?s.hint:0;s.hintGroup=start;s.hint=(n+1)%3;
  yield* textPages(E,12,start+n)
 }
 // USA Entities_LakeHylia_Main, script_CutsceneOrchestratorAfterToD,
 // script_KingGustafHologram and script_PlayerAfterToD. The last two
 // scripts synchronize after Link has turned to face the apparition.
 function* apparition(){
  if(!dungeon.temple?.water||state().vision)return;
  dest=null;stopRoll();roadItems.cancel();
  const script='KingGustafHologram',e=skyStory.actors[script];
  const [down,up]=ops(script,'Wait').flat(),[dive,lift]=ops(script,'SetEntityVelocity').map(([v])=>(v|0)/65536/16);
  const [fadeIn,fadeOut]=ops(script,'SetFadeProgress').map(([n],i)=>n/ops(script,'SetFadeTime')[i][0]);
  const speak=(who,[group,index])=>textPages(who,skyStory.constants[group],index);
  const [first,last]=ops(script,'EzloMessage');
  yield* speak(E,ops('CutsceneOrchestratorAfterToD','EzloMessage')[0]);
  soundtrack.cue(null);
  const x=e.x/16,z=e.y/16,h=groundHeight(x,z);
  const king=skyArt.gustaf(x,z,h);king.visible=false;
  const tint=scene.background.clone();
  yield {...wait(fadeIn),step(t){
   scene.background.copy(tint).lerp(new T.Color(0x301b59),t);flash=t*.19
  }};
  soundtrack.cue(soundtrack.track('sanctuary'));
  yield* speak(E,first);
  king.visible=true;king.rotation.y=0;sound(3);
  yield {...wait(down),step(t){king.position.y=h+.5-dive*down*(1-t)}};
  hero.rotation.y=pi;yield wait(ops('PlayerAfterToD','Wait')[0][0]);cue(king,'talk');
  yield* speak('King Gustaf',ops(script,'MessageNoOverlap')[0]);release(king);
  soundtrack.cue(null);
  yield {...wait(up),step(t){king.position.y=h+.5+lift*up*t}};
  king.visible=false;
  yield {...wait(fadeOut),step(t){flash=.35*(1-t)}};
  scene.background.copy(tint);soundtrack.cue(soundtrack.track(room));
  yield* speak(E,last);state().vision=true;
  yield {speaker:'Map of Hyrule',html:mapGraphic(true,'gustaf'),id:'map'};
  milestone(128);dungeon.town.globalProgress=Math.max(dungeon.town.globalProgress||0,6)
 }
 function outsideGoal(mark){
  const s=state(),triple=dungeon.sanctuary?.triple;
  if(dungeon.palace?.wind)return darkStory.goal(mark);
  if(!triple){
   if(room==='lake'&&!tiny&&dungeon.road.crests?.returnTown)return mark('Play the Ocarina of Wind • Hyrule Town');
   if(room==='sanctuary'){
    milestone(129);return mark('Place the White Sword on the pedestal • E',232,312)
   }
   if(room==='sanctuaryHall')return mark('Go north to the pedestal',200,4);
   if(room==='sanctuaryGate')return mark('Enter the Elemental Sanctuary',136,56);
   if(room==='castleCellar')return mark('Enter the central passage',280,456);
   if(room==='castleGarden')return mark('Slip past the guards to the western stairs',104,116);
   if(room==='castleNorth')return mark('Cross the bridge to Hyrule Castle',504,56);
   if(room==='returnTown')return mark('Leave by the north gate',504,4);
   return mark('Return to the Elemental Sanctuary in Hyrule Castle')
  }
  if(room==='sanctuary')return mark('Leave through the south doorway',232,636);
  if(room==='sanctuaryHall')return mark('Return to the courtyard',200,508);
  if(room==='sanctuaryGate')return mark('Return to the cellar',136,428);
  if(room==='castleCellar'||room==='castleGarden')return mark('Return to North Hyrule Field');
  if(room==='returnTown')return mark('Leave by the north gate',504,4);
  if(room==='castleNorth'){
   if(!s.gustaf){
    milestone(131);
    if(X()<192)return mark('Follow the west trail to Royal Valley',4,80);
    if(roadBoulders.has(16*W+21))return mark('Bomb the cracked stone west of the castle',344,264);
    return mark('Descend the western stairwell',280,244)
   }
   if(X()<192&&Y()<400)return mark('Follow the west ridge south and drop down',88,400);
   if(X()<192&&Y()<496)return dungeon.sanctuary.bridge?mark('Drop south to the bridge',88,496):mark('Extend the bridge with the lever',56,456);
   if(roadBoulders.has(10*W+55)&&roadBoulders.has(10*W+56))return mark('Bomb the rocks on the eastern trail',888,168);
   return mark('Follow the east trail to Veil Falls',W*16-4,104)
  }
  mark(s.palace?'Palace of Winds reached':s.source?'Climb Veil Falls to Cloud Tops':s.gustaf?'Find the source of the flow at Veil Falls':'Follow the mark to Royal Valley')
 }
 function animate(dt){
  if(!here())return;
  skyArt.animate?.(dt);region.animate?.(dt);updateShrineArt(dt);
  if(!sequence&&dungeon.temple?.lit&&!flippers.swimming){
   const p=hero.position;
   region.flame?.(p.x+.76*sin(hero.rotation.y),p.z+.76*cos(hero.rotation.y),.73)
  }
 }
 function strike(x,z,radius,kind){
  if(busy()&&region!==palace&&region!==darkCastle)return;
  region.strike?.(x,z,radius,kind);skyActors.strike(x,z,radius,kind)
 }
 function arrow(x,z,dx,dz){return region.arrow?.(x,z,dx,dz)||skyActors.arrow(x,z)}
 function dash(contact,kind){region.dash?.(contact,kind);skyActors.dash(contact)}
 return {here,advice,apparition,outsideGoal,state,X,Y,index,layer,layerTo,type,code,ground,crosses,open,depth,splitRoom,busy,reset,
  prepare,populate,objective,nav,contact,prompt,tap,go,pass,milestone,say,update,animate,strike,arrow,dash}
})();
