'use strict';
let terrain,groundCodes,landTypes,homeMasks;
// In these single-floor interiors the top layer describes the feet of
// furniture. Keep it separate from the floor's diagonal and doorway codes.
// Other rooms can have walkable bridges, rafters or roofs on that layer.
const indoorFurniture=(()=>{
 // FurnitureInit (08121EF8). These objects occupy one row, in 8px halves.
 // A ladder has no footprint. Its own room handles the transfer.
 const widths={0:48,1:16,3:24,8:32,12:16,13:16,14:24,15:48,16:32,17:24,18:16,19:32};
 // Fixed 24px cabinets in manager 38, properties 8 and 9. These entries
 // have zero travel, unlike the moving bookcases handled by libraryBooks.
 const cabinets={h34_8:[140,164],h34_20:[100],ranchHouse:[124,148]};
 let masks;
 function load(id){
  masks=null;
  let objects;
  if(fuserRoomsROM.rooms[id])objects=fuserRoomsROM.entities[id];
  else if(id==='ranchHouse'||id==='ranchEast'||id==='syrup')objects=wildROM.entities[id];
  else if(id==='rockCrack')objects=ascentROM.entities[id];
  else if(id==='ruinsCrack')objects=windROM.entities[id];
  else if(id==='h39_0')objects=bootsBranchesROM.entities[id];
  else if(id.startsWith('fuseCrack'))objects=fuserMinishROM.entities[id];
  else if(id!=='h36_26'&&!/^dojo(?:[12346]|1[0-3])$/.test(id))return;
  masks=terrain.top?new Uint8Array(raw64(terrain.top.collision)):new Uint8Array(W*H);
  for(let i=0;i<masks.length;i++)if(masks[i]>15)masks[i]=0;
  function stamp(x,y,width){
   const row=(y>>4)*W,first=(x-width/2)>>3;
   for(let j=first;j<first+width/8;j++)masks[row+(j>>1)]|=j&1?5:10
  }
  for(const o of objects||[])if(o.kind==='object'&&o.subtype===77&&widths[o.type])
   stamp(o.x,o.y,widths[o.type]);
  for(const x of cabinets[id]||[])stamp(x,40,24);
  if(id==='syrup'&&townFusion.done(20)){
   const e=fuserRoomsROM.potion[0];
   stamp(e.x,e.y,widths[e.type])
  }
 }
 function blocked(x,z){
  return masks&&(masks[(z|0)*W+(x|0)]&(8>>(((x*2)&1)+2*((z*2)&1))))
 }
 function recover(){
  const {x,z}=hero.position;
  if(!blocked(x,z))return;
  // Old saves can be inside a table. Use clear floor in the same room
  // before populateRoad records the respawn point. Keep valid saves exact.
  if(room==='rockCrack'||room==='ruinsCrack'||room.startsWith('fuseCrack'))
   placeAt(hero,room==='fuseCrack4'?88:152,48);
  else if(room==='h39_0')placeAt(hero,120,56);
  // The door mats in these houses are solid to Minish Link.
  else if(room==='h34_20'&&tiny)placeAt(hero,176,80);
  else if(room==='ranchHouse'||room==='ranchEast')placeAt(hero,room==='ranchHouse'?104:120,104);
  else placeAt(hero,120,room==='h34_8'?136:120)
 }
 return {load,blocked,recover,cabinets}
})();
function homeDoorClosed(){return room==='hall'&&stage<3}
// HouseInteriors2 stores beds, tables, stools and cabinets in the upper
// layer. The room's object list contributes the remaining masks at load.
// Keep both cartridge layers intact, including partial furniture tiles.
function homeCollision(id){
 if(id!=='bed'&&id!=='hall'&&id!=='smith')return null;
 const masks=new Uint8Array(raw64(terrain.top.collision));
 if(id==='hall'){
  // 080F2DCC. The shelf at (148,40) starts on the east half of
  // column 8 (SPECIAL_TILE_36), then a water barrel fills column 10.
  masks.set([5,15,15],W*2+8);
  if(homeDoorClosed())masks[8*W+7]=15
 }else if(id==='smith'){
  // 080F2EE4. Both pot masks (collision 29) are solid to Link.
  masks[W*2+2]=masks[W*3+2]=15;
  masks.fill(15,W*2+6,W*2+13); // three log piles and the four-tile forge
  masks[W*5+9]=15 // water barrel beside the workbench
 }
 return masks
}
function loadTerrain(id){
 terrain=cartridge.rooms[id];
 if(terrain.w!==W*16||terrain.h!==H*16)throw Error('Room header mismatch '+id);
 groundCodes=Uint8Array.from(atob(terrain.bottom.collision),c=>c.charCodeAt(0));
 const key=id;
 landTypes=new Uint16Array(raw64(terrain.bottom.types));
 homeMasks=homeCollision(id);
 indoorFurniture.load(id);
 if(typeof applyRoadTiles==='function')applyRoadTiles(id);
 if(typeof townRoute!=='undefined')townRoute.prepare(id);
 if(typeof townFusion!=='undefined')townFusion.tiles(id);
 heartRooms.prepare(id);
 entrances.prepare(id);
 townBridge.load(id);
 if(isShrineRoom(key))buildShrineScenery(key);
 else if(key in villageRooms){
  buildVillageScenery(key);
  if(key==='path')pathObjects()
 }else{
 buildGround(key);
 if(key==='court')buildCourtScenery();
 else if(typeof roadRooms!=='undefined'&&key in roadRooms)buildRoadArt(key);
 else if(typeof townRoute==='undefined'||!townRoute.here(key)){
  if(small)buildInterior(key);
  else{
   buildArchitecture(key);
   buildNature(key)
  }
 }
 }
 if(id==='returnTown'&&typeof townRoute!=='undefined'&&townRoute.active())townRoute.streetArt();
 entrances.art(id);
 heartRooms.art(id);
 if(typeof passageArt!=='undefined')passageArt.finish(id);
 if(typeof minishHomeArt!=='undefined')minishHomeArt.finish(id);
 if(typeof finishHouse==='function')finishHouse(id);
 waterfalls.build(id);
 packScenery();
 // The first trips through the field and the woods precede the regular
 // road roster. Their boards already use the same sign records.
 if(blade&&(id==='field'||id==='woods')&&!onCrenelRoad(id)){
  for(const e of crenelROM.tileEntities[id])if(e.type===5)readSign(e)
 }
 scene.background.setHex(0x171f24)
}
// Test both sides of a step. Sampling the sloped render at two nearby
// pixels alone loses the difference between the two terrace levels.
// Jumps, cart rides and scripted landings follow their own paths.
function crossesLedge(x,z,u,v){
 const a=Math.floor(x),b=Math.floor(z),c=Math.floor(u),d=Math.floor(v);
 if(a===c&&b===d)return false;
 if(room==='f4'||room==='f17'){
  // Ground paths run below the rail at the north door and the cart tunnel.
  return Math.abs(flames.height(x,z)-flames.height(u,v))>.75
 }
 if(sky.here())return sky.crosses(x,z,u,v);
 if(temple.here())return temple.crosses(x,z,u,v);
 const fort=fortRoute.here();
 if(!fort&&room!=='ranch'&&room!=='lake'&&room!=='ruins0'&&room!=='ruins1'&&room!=='ruins4')return false;
 const t=landTypes[b*W+a],s=landTypes[d*W+c];
 if(t>=135&&t<=138||s>=135&&s<=138)return false;
 if(fort)return Math.abs(fortRoute.ground(x,z)-fortRoute.ground(u,v))>.5;
 const height=room==='ranch'||room==='lake'?wildArt.height:windArt.height;
 return Math.abs(height(room,a,b)-height(room,c,d))>.5
}
// Link can enter an empty depression. It is still a gap for enemies,
// moving blocks and the search for safe landing spots.
// Only an actual movement step may enter deep water to trigger a fall.
// Landing searches, NPCs and ordinary routes still require safe footing.
function heroStep(x,z,throughGrass=false){
 const p=hero.position;
 return playerStep(x,z,undefined,p.x,p.z,throughGrass,true)
}
function playerStep(x,z,bridgeLayer,fromX=hero.position.x,fromZ=hero.position.z,throughGrass=false,enterDeep=false){
 if((heldStone||roadItems.holding)&&flippers.water(x,z,bridgeLayer))return false;
 if(townBridge.present()&&!townBridge.canStep(fromX,fromZ,x,z,bridgeLayer))return false;
 if(crossesLedge(fromX,fromZ,x,z))return false;
 if(enterDeep&&woodsIce.pit(x,z))return true;
 if(fortRoute.here()){const a=fortRoute.pitStep(x,z,true);if(a!==undefined)return a}
 if(flames.here())return x>=.15&&z>=.15&&x<=W-.15&&z<=H-.15&&flames.valid(x,z,hero);
 return valid(x,z,bridgeLayer,throughGrass,enterDeep,undefined,fromX,fromZ)
}
// Ignore only the moving animal (or a Cucco being picked up). Position
// probes without an origin still return false inside an occupied footprint.
function valid(x,z,bridgeLayer=townBridge.current(),throughGrass=false,enterDeep=false,ignore,fromX,fromZ){
 if(x<.15||z<.15||x>W-.15||z>H-.15)return false;
 if(indoorFurniture.blocked(x,z))return false;
 // Apply the equipment gate before room overrides can admit a swimmer.
 if(flippers.blocked(x,z,bridgeLayer,enterDeep))return false;
 if(flippers.moatEdge(x,z))return true;
 if(heartRooms.blocked(x,z))return false;
 if(heartRooms.open(x,z))return true;
 if(fortRoute.here()){const a=fortRoute.pitStep(x,z);if(a!==undefined)return a}
 if(sanctuary.here())return sanctuary.valid(x,z,fromX,fromZ);
 if(flames.here())return flames.valid(x,z);
 if(isShrineRoom())return dungeonValid(x,z,null,enterDeep);
 // Zelda's temporary Scrub barriers, gUnk_08110BE0 (64 tile stride).
 if(room==='north'&&stage===14){
  const u=Math.floor(x),v=Math.floor(z);
  if(u===28&&v>=32&&v<=39||v===39&&u>=28&&u<=34)return false
 }
 // npc4E.c, gUnk_081141F4. Restore the three exits as soon as the
 // rescue ends, before Link starts walking away from the grounded cap.
 if(room==='woods'&&stage===25&&!dungeon.rescued&&rescueBarriers.has((z|0)*64+(x|0)))return false;
 const i=Math.floor(z)*W+Math.floor(x),c=townBridge.code(x,z,i,bridgeLayer),u=(x*16)&15,v=(z*16)&15;
 // The Southern Path chasm uses an open mask with the pit terrain code.
 // Suction and flight cross it, but a walking step needs a bank.
 if(room==='south'&&c===33)return false;
 if(homeMasks){
  if(homeMasks[i]&(8>>((u>>3)+2*(v>>3))))return false;
  // The stair tile itself is solid in the base layer. Its area warp
  // handles contact before the ordinary wall check.
  if(landTypes[i]===145||landTypes[i]===146)return true;
  if(room==='smith'&&people.includes(smith)&&blocksPerson(smith,x,z,bridgeLayer,fromX,fromZ))return false
 }
 if((room==='town'||stage<28&&['north','court','council','guest'].includes(room))&&blockedByActor(x,z,bridgeLayer,ignore,fromX,fromZ))return false;
 if(room==='ranch'&&stage===20){
  if(blockedByActor(x,z,bridgeLayer,ignore,fromX,fromZ)||wildRoute.blocked(x,z))return false;
  if(wildRoute.passable(i))return true
 }
 // Early room masks treat an open water tile as a wall. Keep partial
 // shoreline masks and the Scrub's event barrier above intact.
 if(stage<28&&c===48&&flippers.surface(x,z,bridgeLayer))return true;
 if(stage>=28){
  if(room==='woods'&&tiny){
   if(abs(x*16-456)<4.01&&z*16>=737&&z*16<=813)return true;
  }
  if(blockedByActor(x,z,bridgeLayer,ignore,fromX,fromZ))return false;
  if(typeof townRoute!=='undefined'&&townRoute.active()){
   const allowed=townRoute.open(x,z);
   if(allowed!==undefined)return allowed
  }
  if(onCrenelRoad()){
   const i=Math.floor(z)*W+Math.floor(x);
   if(roadEnemies.blocked(x,z))return false;
   if(roadPassable(i))return true;
   if(landTypes[i]===57||landTypes[i]===58)return c===48||c===34
  }
  if(throughGrass&&c===29&&bootsCanCut(i))return true;
 }
 // The festival bell stairs use the same player mask as the return visit.
 // The early object mask blocks their centre. The raffle gate is scripted.
 if(c>=16&&(stage>=28||room==='town'&&c===41&&landTypes[i]===135)){
  const code=(tiny?cartridge.tinyLookup:cartridge.playerLookup)[c-16]??15;
  return !(cartridge.playerMasks[code][v]&(0x8000>>u))
 }
 if(!c)return true;
 if(c<16)return !(c&(8>>((u>>3)+2*(v>>3))));
 // The house and castle door scripts transfer Link on contact.
 if((room==='center'||room==='east')&&c===41&&landTypes[i]===135)return true;
 if(c===35||c===39||room==='council'&&c===103)return true;
 const fn=cartridge.lookup[c-16]??1;
 return !(cartridge.masks[fn][v]&(1<<u))
}
// Search on four-pixel centers. Stop at the nearest reachable point when
// the clicked actor or object stands on an impassable tile.
function route(start,target){
 // Preview the lane without cutting anything while the boots charge.
 const throughGrass=!!dungeon.wild?.boots&&!tiny&&(keys.shift||wildRoute.pressing);
 // Garden stair collision leaves just two usable pixels inside the transfer.
 // Find the southern approach on the 4px grid, then walk onto the lip.
 const stair=room==='castleGarden'&&(skyGarden.contact(target.x*16,target.z*16)||typeof dojoRooms!=='undefined'&&dojoRooms.gardenStair?.(target.x*16,target.z*16));
 if(stair)target={x:stair.x/16,z:(stair.y+stair.ry)/16};
 const w=W*4,h=H*4,size=w*h,span=townBridge.present();
 const from=new Int32Array(span?size*2:size).fill(-1),q=new Int32Array(from.length);
 const cell=(x,z)=>Math.floor(z*4)*w+Math.floor(x*4);
 let laneX=-1,laneZ=-1;
 const point=i=>{
  const col=i%w,row=Math.floor(i%size/w);
  return {x:col===laneX?start.x:(col+.5)/4,z:row===laneZ?start.z:(row+.5)/4}
 };
 let best=cell(start.x,start.z)+(span&&townBridge.current()===2?size:0),dist=Infinity,end=1;
 // At the school door the walkable strip between the transfer and the
 // teacher is narrower than a four-pixel cell. If rounding enters an
 // actor, keep the exact departure lane until the path clears their feet.
 if(room==='returnTown'){
  const p=point(best),layer=best>=size?2:1;
  if(blockedByActor(p.x,p.z,layer)&&!blockedByActor(start.x,start.z,layer)){
   if(playerStep(p.x,start.z,layer,start.x,start.z,throughGrass))laneZ=Math.floor(start.z*4);
   else if(playerStep(start.x,p.z,layer,start.x,start.z,throughGrass))laneX=Math.floor(start.x*4)
  }
 }
 // At the abbey, shrine approach and indoor doorways the cell centre can be
 // inside the doorway behind Link. Keep an outward click off that strip.
 // Compare exit records because all three shrine edges lead to the woods.
 let reverse;
 const villagePath=stage>=28&&!isShrineRoom()&&!onCrenelRoad()&&(room in villageRooms||room==='woods'&&tiny);
 const gateAt=isShrineRoom()?dungeonThreshold:journeyExit;
 const townPath=typeof townRoute!=='undefined'&&townRoute.active();
 const outsideGate=dungeon.wild?.reunion&&(wildRoute.here()||room==='woods'||room==='returnTown'||room==='trilby');
 // The rock crack returns Link to (344,84), four pixels north of the
 // hole. A southwest tap otherwise picks (342,86) as the first step,
 // immediately re-entering the crack. Still accept an explicit tap on it.
 const crack=room==='crenel'&&tiny&&dungeon.road?.crack&&crenelROM.exits.crenel.find(e=>e.to==='rockCrack');
 const avoidCrack=crack&&!specialWarpContact(crack,target.x*16,target.z*16);
 if(isShrineRoom()||villagePath){
  const p=point(best),gate=gateAt(p.x*16,p.z*16);
  if(gate&&gate!==gateAt(target.x*16,target.z*16)&&!gateAt(start.x*16,start.z*16))reverse=gate
 }
 q[0]=best;from[best]=best;
 for(let j=0;j<end;j++){
 const i=q[j],p=point(i),layer=i>=size?2:1;
 const d=(p.x-target.x)**2+(p.z-target.z)**2+(span&&target.bridgeLayer&&layer!==target.bridgeLayer?64:0);
 if(d<dist){dist=d;best=i;if(d<=.03126)break}
 // A door can be the end of a route, never an intermediate waypoint.
 // This keeps the walk back from the Jabber Nut clear of the upper exit.
 if(j&&!townPath&&skyROM.exits[room]&&sky.contact(p.x*16,p.z*16))continue;
 if(j&&townPath&&!townRoute.nav(p.x,p.z))continue;
 // The town landing at (504,952) shares its route cell with the South
 // Field exit at y=954. The exit belongs to the road, outside townRoute.
 // Keep a deliberate south tap reachable but never route through it.
 if(j&&room==='returnTown'&&!tiny&&roadBorder('BORDER_SOUTH',p.x*16,p.z*16))continue;
 if(j&&fortRoute.inDungeon()&&fortRoute.transfer(p.x*16,p.z*16))continue;
 if(j&&villagePath&&journeyExit(p.x*16,p.z*16))continue;
 // Lake Hylia's southern arrival is only two pixels off its return strip.
 // An exit may end a walk, but must never act as a shortcut to another exit.
 if(j&&outsideGate&&(p.x<=.375||p.z<=.375||W-p.x<=.375||H-p.z<=.375||
    room==='ranch'||room==='shoeShop'||room==='returnTown'||room==='woods')&&
    wildRoute.transfer(p.x*16,p.z*16))continue;
 const here=i%size;
 for(let k of [here-1,here+1,here-w,here+w]){
 if(k<0||k>=size||!span&&from[k]!==-1)continue;
 const n=point(k);
 if(span&&townBridge.next(n.x,n.z,layer)===2)k+=size;
 if(from[k]!==-1||Math.abs(n.x-p.x)>1||!playerStep(n.x,n.z,layer,p.x,p.z,throughGrass)||flames.here()&&!flames.nav(n.x,n.z,target)||fortRoute.here()&&!fortRoute.nav(n.x,n.z,target))continue;
 if(reverse&&gateAt(n.x*16,n.z*16)===reverse)continue;
 if(avoidCrack&&specialWarpContact(crack,n.x*16,n.z*16))continue;
 from[k]=i;q[end++]=k
 }
 }
 let steps=[];
 // A tap on open water can take one final step off the bank. Never
 // enqueue that step as a shortcut to a dry destination across the pool.
 const level=best>=size?2:1;
 if(flippers.unsafe(target.x,target.z,target.bridgeLayer||level)){
  const edge=point(best);
  let endPoint;
  for(const [x,z] of [[edge.x-.25,edge.z],[edge.x+.25,edge.z],[edge.x,edge.z-.25],[edge.x,edge.z+.25]]){
   const d=(x-target.x)**2+(z-target.z)**2;
   if(d<=dist&&flippers.unsafe(x,z,level)&&playerStep(x,z,level,edge.x,edge.z,throughGrass,true)){
    endPoint={x,z};dist=d
   }
  }
  if(endPoint)steps.push(endPoint)
 }
 // A return threshold and its landing can share a four-pixel route
 // cell. Move to the centre only for a deliberate tap across that gate.
 const firstGarden=stage===18&&room==='castleGarden';
 if(best===from[best]&&(firstGarden||onCrenelRoad()&&!flames.here()||room==='woods'&&tiny||room==='shrineEntry'||isShrineRoom())){
  const exit=firstGarden?(x,y)=>sanctuaryROM.exits.castleGarden.find(e=>roadContact(e,x,y)):onCrenelRoad()?roadTransfer:gateAt,p=point(best);
  const gate=exit(target.x*16,target.z*16);
  if(gate&&valid(p.x,p.z)&&exit(p.x*16,p.z*16)?.to===gate.to&&
     !exit(start.x*16,start.z*16))steps.push(p)
 }
 for(let i=best;i!==from[i];i=from[i]){
  // Keep the four-pixel route, but don't waste the rest of a frame when
  // a gliding Link reaches a sample in the middle of a straight segment.
  if((flames.flying||dungeon.wild?.boots&&(keys.shift||wildRoute.pressing))&&steps.length){
   const a=point(i),b=point(from[i]),c=steps.at(-1);
   if(a.x===b.x&&b.x===c.x||a.z===b.z&&b.z===c.z)continue
  }
  steps.push(point(i))
 }
 if(stair){
  const lip={x:stair.x/16,z:(stair.y+stair.ry-1)/16},last=steps[0]||start;
  if(hypot(last.x-lip.x,last.z-lip.z)<.25&&valid(lip.x,lip.z))steps.unshift(lip)
 }
 // The centre of each Veil Falls dig exit is two pixels beyond
 // the last route sample. Keep the 19-pixel arrival buffer intact.
 if(room==='h22_0'&&skyVeil.contact(target.x*16,target.z*16)){
  const last=steps[0]||start;
  if(hypot(last.x-target.x,last.z-target.z)<.25&&valid(target.x,target.z)&&
     !skyVeil.contact(last.x*16,last.z*16))steps.unshift({x:target.x,z:target.z})
 }
 return steps
}

// Sword arcs can reach across a step, but not through a ledge or behind Link.
function inSwordReach(x,z,radius){
 const p=hero.position,dx=x-p.x,dz=z-p.z;
 return hypot(dx,dz)<=radius&&abs(groundHeight(x,z)-p.y)<.79&&
  dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)>-.57
}
// The board, its reading point and the cleared square belong to this
// visit. sceneFor replaces things and reloads the original terrain.
function registerSign(board,reader){
 const {x,z}=board.position,i=(z|0)*W+(x|0);
 board.userData.animatedPanel=true; // keep the board out of the static batch
 (things.signposts??=new Map()).set(i,{board,reader})
}
function readSign(e){
 const x=e.paramC%64,z=e.paramC>>6,post=things.signposts?.get(z*W+x);
 if(post&&(!post.board.visible||people.includes(post.reader)))return;
 const reader=roadPoint('Read sign',16*x+8,16*z+8,()=>textPages('Sign',e.paramD>>8,e.paramD&255));
 if(post)post.reader=reader
}
function cutSignposts(radius,radial=false){
 if(!things.signposts)return;
 for(const [i,{board,reader}] of things.signposts){
  if(!board.visible)continue;
  const {x,y,z}=board.position;
  if(!onHeroLevel(y)||(radial?distance(board.position)>radius:!inSwordReach(x,z,radius)))continue;
  retireActor(board);
  if(reader!==board)retireActor(reader);
  // The maze uses the visible board itself as its solid. Ordinary
  // boards occupy a full square of the lower collision grid.
  if(groundCodes[i]===15)groundCodes[i]=0;
  burst('sign',x,y,z);
  sound('signBreak')
 }
}
function signSavePosition(p){
 const post=things.signposts?.get((p.z|0)*W+(p.x|0));
 if(!post||post.board.visible)return p;
 // On reload the sign will stand here again. Save beside it without
 // moving Link in the live room, favoring the south reading position.
 const {x,z}=post.board.position;
 for(const [u,v] of [[x,z+1],[x+1,z],[x-1,z],[x,z-1]]){
  if(playerStep(u,v,p.layer,p.x,p.z)&&abs(groundHeight(u,v,p.layer)-groundHeight(x,z,p.layer))<.55)
   return {x:u,z:v,layer:p.layer}
 }
 return p
}
function cutFoliage(i,{loot,inhale}={}){
 const x=i%W+.5,z=Math.floor(i/W)+.5;
 // LoadDestructibleTile restores each cleared tree separately. Ordinary
 // bushes have no local flag and grow back on the next visit.
 if(room==='castleNorth'&&landTypes[i]===372){
  const tree=sanctuaryROM.tileEntities[room].find(e=>e.type===10&&e.tileY*W+e.tileX===i);
  if(tree){dungeon.road.broken[tree.addr]=true;bombCaves.remember()}
 }
 // Swamp plants sit on top of the mud. Cutting them leaves the mud intact.
 if(room!=='village'&&landTypes[i]!==62)groundCodes[i]=0;
 removeCuttable(i);
 const drop=itemDrops.leaves(landTypes[i],x,z,loot);
 if(inhale){
  if(drop)drop.inhaling=true;
  drawLeaves(x,groundHeight(x,z,1),z)
 }else burst('leaf',x,groundHeight(x,z),z,landTypes[i]===372?1.26:1)
}
function cuttableGrass(i){
 // The sword batch also contains trunks and fence posts. Tile 85 is
 // grass only in the Wind Ruins. Floor tufts use the passable mask 95.
 const t=landTypes[i];
 return cutInstances.has(i)&&(t===62&&room==='wilds'||
  t===353&&groundCodes[i]===95||
  groundCodes[i]===29&&(dropROM.foliage[t]||t===85&&windRoute.outdoor(room)))
}
function bootsCanCut(i){
 return cuttableGrass(i)&&(landTypes[i]!==62||townBridge.current()===1)
}
function inhaleFoliage(){
 // Search only the local patch, nearest first with row order breaking
 // ties. A cleared plant spawns its normal drop before itemDrops.update.
 const p=hero.position,r=gust.range;
 let nearest=-1,best=Infinity;
 for(let row=Math.max(0,Math.floor(p.z-r));row<H&&row<=p.z+r;row++){
  for(let col=Math.max(0,Math.floor(p.x-r));col<W&&col<=p.x+r;col++){
   const i=row*W+col;
   if(!cuttableGrass(i))continue;
   const x=col+.5,z=row+.5,d=gustPickupDistance({x,z});
   if(!d||d>=best||!onHeroLevel(groundHeight(x,z,1)))continue;
   nearest=i;best=d
  }
 }
 if(nearest>=0)cutFoliage(nearest,{inhale:true})
}
function cutBoomerangPath(p,loot){
 // Check only the cells touched by the blades. Link can move to another
 // level during the throw, so compare the flight with the plant's floor.
 if(!cutInstances.size)return;
 for(let row=Math.max(0,Math.floor(p.z-.53));row<H&&row<p.z+.53;row++){
  for(let col=Math.max(0,Math.floor(p.x-.53));col<W&&col<p.x+.53;col++){
   const i=row*W+col;
   if(!cuttableGrass(i))continue;
   const x=col+.5,z=row+.5;
   if(boomerangContact(p,{x,z},groundHeight(x,z,1)))cutFoliage(i,{loot})
  }
 }
}
function bootsStep(x,z){
 if(!heroStep(x,z,!tiny))return false;
 const i=Math.floor(z)*W+Math.floor(x);
 if(!tiny&&bootsCanCut(i))cutFoliage(i);
 return true
}
function cutNearby(radial=false){
 cutSignposts(1.92,radial);
 // Only foliage is registered in the cut batch. Loose rocks have their own
 // collision lifetime, from the ROM spawn until Link actually lifts them.
 for(const i of cutInstances.keys()){
  const x=i%W+.5,z=Math.floor(i/W)+.5;
  if(!inSwordReach(x,z,1.92))continue;
  if(room!=='village'&&groundCodes[i]!==29&&!(windRoute.here()&&landTypes[i]===353&&groundCodes[i]===95))continue;
  cutFoliage(i)
 }
}
