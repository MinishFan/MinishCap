'use strict';
// Veil Falls, its two digging entrances, the ten passages in area 51
// and the summit. The cave stairs and field edges use skyROM.exits.
const skyVeil=(()=>{
 const R=skyROM,falls='h10_0',summit='h26_0',digCave='h22_0';
 const here=(id=room)=>[10,22,26,51].includes(R.rooms[id]?.area);
 const splitRoom=()=>room==='h51_7';
 const state=()=>sky.state().veil??={};
 const tile=(x,z)=>Math.floor(x)+W*Math.floor(z);
 // Veil Falls has two separate dig routes. The west bank emerges
 // after fusion 31. The east entrance is on the ranch side.
 const dryBank=e=>e.x!==14||townFusion.done(31);
 const opened=e=>landTypes[e.y*W+e.x]===640;
 // East shaft, including its westward branch. The high gallery
 // across the top of the map belongs to the west bank.
 const eastShaft=(x,y)=>y>=464&&x>=(y<560?256:352);
 const backdrop=i=>landTypes[i]===9||landTypes[i]===11&&R.dig[digCave].some(e=>
  (i/W|0)===e.y+2&&abs(i%W-e.x)<=1);
 const near=(x,y,r,s=r)=>abs(sky.X()-x)<r&&abs(sky.Y()-y)<s;
 const at=(x,z,u,v,w)=>abs(u-x)<w&&abs(v-z)<w;
 const sprites=new Map(),loot=[],blocks=[],soil=new Map();
 let door,vortex,seal,advice,lastObjective,landing,biggoron;
 function reset(){
  door=vortex=seal=advice=lastObjective=landing=biggoron=null;
  loot.length=blocks.length=0;soil.clear()
 }
 // The flat portions of each terrace share a level. Interpolate over
 // the original climb surfaces rather than adding an extra stair exit.
 function ground(x,z){
  const ramp=(north,south)=>Math.max(0,Math.min(1,(south-z)/(south-north)));
  if(room===summit)return .65*ramp(10,12)+1.12*ramp(6,9);
  if(room===falls)return 2.45*ramp(18,29)+(x>24?.54*ramp(0,2):0);
  return 0
 }
 function climbing(){
  if(room!==summit&&room!==falls)return false;
  const p=hero.position,i=tile(p.x,p.z);
  return groundCodes[i]===43||groundCodes[i]===23
 }
 // Fusion 19 replaces the centre of the waterfall with the cave tile
 // (141), retaining collision 36. It still has a swimming approach.
 function waterfall(x,z){
  return room===falls&&z>=2&&z<3&&x>=3&&x<4&&townFusion.done(19)
 }
 // The 7 by 4 replacement before fusion 31 floods the digging bank.
 // All 28 cells are SURFACE_WATER, including the last row at 589.
 const deep=t=>t===57||t>=562&&t<=589||t===1347||t===1348;
 function open(x,z){
  const i=tile(x,z),t=landTypes[i],c=groundCodes[i];
  if(seal?.cells.includes(i))return !!dungeon.road.broken[seal.key];
  if(room===falls||room===summit){
   // NPC4E's seventh interactable hitbox is 24 by 8 on each side,
   // centred eight pixels above the NPC origin.
   if(room===falls&&!sky.state().source&&abs(x*16-56)<24&&abs(z*16-501)<8)return false;
   if(c===43)return !!dungeon.road.grip;
   if(c===23)return true;
   if(t===60||t===141)return waterfall(x,z);
   if(room===summit&&x>=11&&z<6)return false
  }
  if(room===digCave&&backdrop(i))return !!contact(x*16,z*16);
  if(room===falls&&t===637)return false; // End a roll on the six-pixel strip below.
  if(room===falls&&t===640)return !tiny&&!!dungeon.fort?.mitts;
  if(splitRoom()&&blocks.some(b=>at(b.x,b.z,x,z,b.w/2)))return false;
  if(t===784)return false;
  if(t===145||t===146)return R.exits[room].some(e=>e.rx&&tile(e.x/16,e.y/16)===i);
  if(c===39||c===35)return true;
  if(deep(t)||t===58||t===59)return true
 }
 function depth(x,z){
  if(waterfall(x,z))return 2;
  const i=tile(x,z),t=landTypes[i];
  if(t===60||t===1068)return 3;
  if(room===falls||room==='h51_8'||room==='h51_9'){
   if(t===1073||t===1075)return groundCodes[i]&(8>>(((x*16&15)>>3)+2*((z*16&15)>>3)))?3:2;
   return deep(t)?2:t===58||t===59?1:0
  }
  return 0
 }
 function exit(e,x,y){
  if(e.side&&seal&&(!dungeon.road.broken[seal.key]||!seal.cells.includes(tile(x/16,y/16))))return false;
  if(room===falls){
   if(e.to==='h51_3'&&!sky.state().source)return false;
   if(e.to==='h51_9'&&!townFusion.done(19))return false;
   if(e.to===summit&&x<416)return false;
   // The field's northernmost row ends in a bank. Only transfer when
   // the preserved Y also lands in the river or on the bridge.
   if(e.to==='castleNorth'&&y<544)return false
  }
  if(room===summit&&x<416)return false
 }
 function contact(x,y){
  // The down stair ends at the quarter-mask on the lower half of
  // tile 416. Link touches it with his feet while still on the lip.
  if(room===falls&&abs(x-200)<6&&y>=108&&y<116)
   return R.exits[falls].find(e=>e.y===116);
  const inside=room===digCave;
  if(!inside&&(room!==falls||tiny||!dungeon.fort?.mitts))return;
  for(const e of R.dig[room]){
   if(!inside&&!opened(e))continue;
   if(digPassage.matches(x,y,e.x*16+8,e.y*16+(inside?24:3),inside))
    return {to:e.to,tx:Math.floor(x)+16*(e.tx-e.x),ty:Math.floor(y)+16*(e.ty-e.y),layer:1,direction:inside?4:0,addr:e.addr}
  }
 }
 function tap(p){
  if(room===falls&&dropletsLedges.tryDrop())return true;
  const inside=room===digCave;
  if(!inside&&room!==falls)return false;
  if(inside)digPassage.aim(p);
  for(const e of R.dig[room]){
   const x=e.x*16+8,y=e.y*16+(inside?24:3);
   if(!digPassage.tap(p,x,y,inside))continue;
   const gate=contact(sky.X(),y);
   if(gate){begin(sky.pass(gate));return true}
  }
  return false
 }
 function fallsHeart(south){
  const piece=R.entities[falls].find(e=>e.kind==='object'&&e.type===99&&ranchSide(e.x,e.y)===south);
  if(!state().collected?.[piece.addr])return piece
 }
 // The waterfall splits the two pools. The eastern digging bank
 // belongs to the lower pool, even north of the waterfall.
 function ranchSide(x,y){return y>=800||x>=352&&y>=608}
 // Give the optional detours their own directions only after Link
 // enters them. Both the Easy arrow and the objective use these targets.
 function detour(){
  const x=sky.X(),y=sky.Y(),s=state();
  const taken=id=>sky.state().chests?.[R.tileEntities[id].find(e=>e.type===2).addr];
  if(room===digCave){
   const east=eastShaft(x,y);
   if(east){
    const chest=R.tileEntities[room].findLast(e=>e.type===2&&e.paramA!==74&&!sky.state().chests?.[e.addr]);
    if(chest){
     if(x>=384&&y>516)return ['Dig north to the bend • N',424,504];
     const u=(chest.paramC&63)*16+8,v=(chest.paramC>>6)*16+8;
     return [x>u+26?'Dig west to the chest • N':'Open the chest • E',u,v]
    }
   }else{
    const piece=R.entities[room].find(e=>e.kind==='object'&&e.type===99);
    if(!s.collected?.[piece.addr])return ['Dig north to the Piece of Heart • N',piece.x,piece.y];
    if(!taken(room))return y>99?['Dig north to the bend • N',232,88]:['Dig east to the chest • N',440,72]
   }
   // The floor chevrons already mark the exit at close range.
   const u=east?424:232,v=east?616:648;
   return near(u,v,32)?['Walk south over the arrows to leave']:['Follow the tunnel back to the bank',u,v]
  }
  if(room==='h51_2'&&!taken(room))return ['Open the chest behind the east wall',152,56];
  if(room==='h51_0'&&x<160&&!taken(room))return ['Open the chest on the west side',120,88];
  if(room==='h51_5'){
   if(!taken(room))return ['Break the jars and open the chest',120,88];
   if(!taken(falls))return ['Climb the stairs to the west',88,56];
   return ['Return south through the bomb opening',152,158]
  }
  if(room==='h51_6')return taken(falls)?['Take the east stairs back to the entrance',152,56]:
   ['Take the west stairs to the block puzzle',88,56];
  if(splitRoom()){
   const moved=s.moves||{},copies=sanctuary.clones;
   const panels=(label,x,y,dx,dy)=>{
    for(let n=0;n<4;n++,x+=dx,y+=dy)if(!sanctuary.state().lit?.includes(tile(x/16,y/16)))return [label,x,y]
   };
   if(!s.fromLedge&&!taken(falls)){
    if(moved[215])return ['Follow the opening east and go south',152,316];
    if(copies.length!==2)return panels('Charge the sword and cross three panels east',40,136,16,0);
    const col=104-16*copies.reduce((sum,c)=>sum+c.dx,0)/3;
    if(y<168)return ['Lead the copies south past the panels',x,200];
    if(abs(x-col)>6)return ['Line up with the broad stone',col,200];
    return ['Push the broad stone south',104,248]
   }
   if(!s.fromLedge||moved[98])return ['Return up the northern stairs',152,56];
   if(!moved[220])return ['Push the lower arrow stone west',168,232];
   if(!moved[205])return ['Push the left arrow stone north',168,216];
   if(!moved[207])return ['Push the right arrow stone north',200,216];
   if(!moved[206])return ['Push the middle arrow stone west',184,216];
   if(copies.length!==2)return panels('Charge the sword and cross three panels south',200,232,0,16);
   if(y>145)return ['Take the copies north through the gap',184,136];
   return ['Push the broad stone west',152,120]
  }
  if(room===falls&&x>=160&&x<250&&y>=320&&y<410)
   return taken(falls)?['Return through the block passage',216,322]:['Open the mountainside chest',200,360];
  if(townFusion.done(31)&&dungeon.sanctuary?.four){
   const piece=R.entities[digCave].find(e=>e.kind==='object'&&e.type===99);
   if(room===falls&&!s.collected?.[piece.addr]){
    if(x>=192&&x<=242&&y>=516&&y<560)return ['Jump west into the lower pool',184,536];
    if(x>=96&&x<290&&y>=528&&y<780)return ['Swim to the raised bank and dig north',232,648]
   }
  }
  // From the lower heart ledge and the flooded digging bank Link
  // still needs to swim west to the bridge, even after opening the source.
  if(room===falls&&dungeon.temple?.water&&y>=580&&x>=96&&x<290)
   return ['Swim west to the bridge',56,632];
  if(townFusion.done(19)){
   const heart=R.entities.h51_9.find(e=>e.type===99);
   if(!s.collected?.[heart.addr]){
    if(room==='h51_8')return ['Swim south to the waterfall',184,316];
    if(room===falls&&y<290&&(x<120||x<196&&y>=140))return ['Swim behind the waterfall',56,40];
    if(room==='h51_9')return ['Collect the Piece of Heart',heart.x,heart.y]
   }
  }
 }
 function objective(){
  const x=sky.X(),y=sky.Y();
  const side=detour();if(side)return side[0];
  switch(room){
   case falls:
    if(!dungeon.temple?.water&&fallsHeart(ranchSide(x,y)))return 'Collect the Piece of Heart';
    if(ranchSide(x,y))return 'Return south to Lon Lon Ranch';
    if(!dungeon.temple?.water)return 'Return west to North Hyrule Field';
    if(!sky.state().gustaf&&!sky.state().source)return 'Seek King Gustaf in the Royal Crypt';
    if(x<96&&y>=460)return sky.state().source?'Enter the passage beyond the stone door':'Fuse Gustaf’s Kinstone at the stone door • E';
    if(y>=290&&x>=260)return 'Climb north using the Grip Ring';
    if(y>=440)return 'Reach the climbing holds to the east';
    if(y>=310&&x<258)return 'Return through the block passage';
    if(y<100&&x>310)return 'Follow the ledge east and climb to the summit';
    if(y<140&&x<236)return 'Return through the cave to the upper east exit';
    if(!dungeon.road?.crests?.[room])return 'Read the Wind Crest';
    return 'Enter the cave north of the Wind Crest';
   case 'h51_3':return 'Light the Lantern and take the northeast stairs';
   case 'h51_4':return 'Follow the southern exit to the climbing wall';
   case 'h51_1':return 'Take the stair at the middle of the north wall';
   case 'h51_0':return 'Use the southeast exit to reach the summit';
   case 'h51_2':return 'Return through the opening to the west';
   case 'h51_8':return 'Dive for Rupees or take the northern stairs';
   case 'h51_9':return 'Swim south through the waterfall';
   case summit:return 'Climb the western ladder to the vortex';
   default:return 'Return to the climbing wall through the cave'
  }
 }
 function emblem(key,parent,size,overlay=false){
  const id=key+overlay;
  if(!sprites.has(id)){
   const map=albedoMap(R.fusions[9][key]);map.flipY=true;map.magFilter=T.NearestFilter;
   sprites.set(id,new T.SpriteMaterial({map,depthTest:!overlay,depthWrite:false}))
  }
  const o=new T.Sprite(sprites.get(id));
  if(overlay)o.renderOrder=42;
  parent.add(o);o.scale.setScalar(size);return o
 }
 function source(e){
  const z=(e.y-8)/16,x=e.x/16,root=group(active,x,ground(x,z),z);
  root.userData.rom=e.addr;root.name='Source of the Flow';
  const stones=[-1,1].map(side=>{
   const p=group(root,side*(sky.state().source?1.5:.5),0,0);
   shrineModel('SanctuaryTablet',p,0,0,1.015,2.1,.89,-.04,0,0xdac6a6);
   shrineModel('ObjBlueQuartz',p,side*.12,.42,.27,.54,.22,.59,0,0xffdb77,0x714917);
   return p
  });
  if(sky.state().source)return;
  const offer=emblem('offer',root,1.48);offer.position.y=2.61;
  const point=roadPoint(sky.state().gustaf?'Fuse Kinstones':'Missing Kinstone piece',e.x,e.y+8,fuse);
  point.userData.reach=1.48;door={root,stones,offer,point}
 }
 function* fuse(){
  if(!door||sky.state().source)return;
  const {root,stones,offer,point}=door;
  face(hero,root);
  if(!sky.state().gustaf){sound('block');return}
  const pair=group(root,0,2.5,0),left=emblem('gift',pair,2.48,true),right=emblem('offer',pair,2.48,true);
  left.position.x=-1.24;right.position.x=1.24;offer.visible=false;
  $('speaker').textContent='Kinstone Fusion';
  if(!(yield* roadChoice('Fuse','Cancel'))){
   pair.removeFromParent();offer.visible=true;return
  }
  yield {duration:.52,step(t){left.position.x=-1.24*(1-t*t);right.position.x=-left.position.x}};
  left.visible=right.visible=false;
  const whole=emblem('filled',pair,2.48,true);sound(7);
  yield {duration:.8,step(t){whole.scale.setScalar(2.48+.65*sin(pi*t));whole.position.y=.35*sin(pi*t)}};
  pair.removeFromParent();point.visible=false;
  // NPC4ESouurceOfTheFlowOpening synchronizes the two scripts. Each
  // holds for 60 frames, walks 128 frames at 0x20, then waits 30.
  const camera=aim={position:hero.position.clone()};
  let beat=-1;
  yield {...wait(218),step(t){
   const frame=Math.floor(218*t),u=Math.min(128,Math.max(0,frame-60));
   camera.position.x=hero.position.x+.09*sin(frame*1.94);
   stones[0].position.x=-(.5+u/128);stones[1].position.x=-stones[0].position.x;
   if(u>0&&u<128&&(u>>5)!==beat){
    beat=u>>5;sound('lift');
    for(const sign of [-1,1])burst('chip',root.position.x+sign*(.55+u/128),root.position.y+.16,root.position.z+.3,.52)
   }
  }};
  aim=null;sound(3);sky.state().source=true;
  yield* sky.say(E,0xb1f);sky.milestone(142);journeyGoal()
 }
 function* hint(e){
  yield wait(30);yield* sky.say(E,e.msg);yield wait(30);
  (state().hints??={})[e.flag]=true;journeyGoal()
 }
 function hiding(e){
  // The USA pre-fusion list has a BG1 actor with no face or hand
  // sprites. Its (320,248) anchor is 176 pixels below the top of
  // the graphic. Only the crown projects above the northern rim.
  const root=group(active,e.x/16,0,e.y/16);
  root.name=e.script;root.userData.rom=e.addr;
  const crown=group(root,0,0,-176/16);
  shrineModel('PortalCap',crown,0,-.48,6.18,2.68,1.5,-.31,0,0x99570a,0xd1a424);
  shrineModel('PortalCap',crown,0,-.12,5.28,2.58,1.2,.14,0,0x57595a,0xf3f2f0);
  root.traverse(m=>{if(m.isMesh)m.castShadow=false});
  biggoron={root,x:e.x,frames:0,voice:256}
 }
 function tryLift(){
  if(!vortex||!near(vortex.x,vortex.y,8))return false;
  const altitude=hero.position.y;
  if(palaceMotion.fieldJump())palaceMotion.releaseCape();
  begin(lift(altitude));return true
 }
 function* lift(altitude){
  const {x,y}=vortex,p=hero.position;
  stopRoll();placeAt(hero,x,y);p.y=Math.max(p.y,altitude);windCap.fill();
  const h=p.y;aim={position:p.clone()};
  yield {duration:1.55,step(t,dt){
   windCap.advance(dt);hero.rotation.y=pi*(2*t+6*t*t);
   p.y=h+1.55*t+5.25*t*t
  }};
  sky.state().tatsumaki=true;
  // Screen transition 1 from gUnk_0813AD88. The reverse hole targets
  // (88,72), a full tile south of the 8-pixel vortex trigger.
  windCap.reset();release(hero);aim=null;
  const e=R.whirlwinds[1];yield* sky.go(e.to,e.tx,e.ty,e.layer,e.direction)
 }
 function pickup(e){
  if(state().collected?.[e.addr])return;
  const x=e.x/16,z=e.y/16,h=ground(x,z),piece=e.type===99;
  const bigGreen=e.type===87&&e.type2===0x700;
  const model=piece?'ItemHeartPiece':bigGreen?'ItemRupeeGreen':['ItemRupeeGreen','ItemRupeeBlue','ItemRupeeRed','ItemRupeePurple'][e.type-84];
  const o=asset(model,active,x,z,piece?.83:bigGreen?.94:.63,h+.24);
  o.userData.rom=e.addr;o.visible=e.type2===0x400;
  const a={o,e,h,piece,sunken:e.type2===0x800,buried:e.type2===0x700};
  loot.push(a);
  if(!piece&&!a.sunken)itemDrops.trackPickup(o,h,()=>claim(a),()=>!a.taken&&!a.buried)
 }
 function* heart(){yield* reward(99);journeyGoal()}
 function claim(a){
  const {o,e,piece}=a;
  o.visible=false;a.taken=true;(state().collected??={})[e.addr]=true;
  if(piece){begin(heart());return true}
  creditRupees([1,5,20,50][e.type-84]);sound(2);hud();saveGame()
 }
 function collect(){
  for(const a of loot){
   if(a.taken||itemDrops.carried(a.o))continue;
   const {o,e,h}=a;
   o.visible=a.sunken?flippers.diving:!a.buried;
   if(!o.visible||!near(e.x,e.y,10)||!onHeroLevel(h))continue;
   if(claim(a))return true
  }
 }
 function prepareWall(id){
  const from=({h51_2:'h51_1',h51_5:'h51_4'})[id]||id;
  const e=R.tileEntities[from].find(r=>r.type===4);
  if(!e)return;
  const cells=[],along=from==='h51_1',back=id!==from,key='veil:'+e.flag;
  const x=along?(back?0:e.tileX):e.tileX,z=along?e.tileY:back?H-2:0;
  const count=back?2:along?W-x:e.tileY+1;
  for(let k=0;k<count;k++){
   const i=x+W*z+k*(along?1:W);
   cells.push(i);landTypes[i]=along?961:157;groundCodes[i]=along?35:39
  }
  seal={key,e,back,cells}
 }
 function strike(x,z,radius,kind){
  if(kind!=='bomb'||!seal?.o||dungeon.road.broken[seal.key])return;
  const p=seal.o.position;
  if(hypot(p.x-x,p.z-z)>radius+.6)return;
  dungeon.road.broken[seal.key]=true;bombCaves.remember();
  burst('stone',p.x,p.y+.5,p.z,1.42);seal.o.removeFromParent();journeyGoal()
 }
 function isSoil(i){return landTypes[i]>=663&&landTypes[i]<=677}
 function excavate(i){
  if(!isSoil(i))return;
  groundCodes[i]=0;landTypes[i]=756;
  if(landTypes[i-W]===754){landTypes[i-W]=756;groundCodes[i-W]=0}
  const o=soil.get(i);if(o)o.visible=false;
  soil.delete(i)
 }
 function digTarget(){
  if(!dungeon.fort?.mitts||tiny||room!==digCave&&room!==falls)return;
  const a=Math.round(hero.rotation.y/(pi/2))*pi/2,dx=Math.round(sin(a)),dz=Math.round(cos(a));
  const x=hero.position.x,z=hero.position.z,i=tile(x+dx*.92,z+dz*.92);
  if(room===digCave){
   let cell=tile(x,z)+dx+dz*W;
   if(dz>0&&landTypes[cell]===754)cell+=W;
   if(isSoil(cell))return {i:cell,dx,dz};
   return
  }
  if(depth(x,z)===2)return;
  const entrance=R.dig[room].find(e=>dryBank(e)&&near(e.x*16+8,e.y*16+8,15,26)&&sky.Y()>=e.y*16+8);
  if(entrance)return {entrance};
  const found=loot.find(a=>a.buried&&!a.taken&&tile(a.e.x/16,a.e.y/16)===i);
  if(found)return {found}
 }
 function canDig(){return !!digTarget()}
 function dig(){
  const target=digTarget();
  if(!target||sequence)return false;
  if(target.entrance)begin(digAt(target));
  else useMovingTool(digAt(target));
  return true
 }
 function* digAt({entrance,i,found,dx,dz}){
  if(entrance)hero.rotation.y=pi;
  yield* fortRoute.shovel(true,()=>{
   sound('crack');
   if(found)found.buried=false;
   if(i!==undefined)for(const d of [0,-1,1]){
    const j=i+d*(dz+W*dx);
    if(!isSoil(j))continue;
    excavate(j);(state().dug??=[]).push(j);
    burst('rock',j%W+.5,.35,Math.floor(j/W)+.5,.65)
   }
  });
  if(entrance)yield* sky.go(entrance.to,entrance.tx*16+8,entrance.ty*16+3,1,0);
  else saveGame()
 }
 function preparePuzzle(){
  for(let i=0;i<landTypes.length;i++){
   const t=landTypes[i];
   if(t!==875&&t!==876&&(t<865||t>869))continue;
   const w=t>=875?3:1,moved=state().moves?.[i];
   const [x,z]=moved||[i%W+w/2,Math.floor(i/W)+w/2];
   blocks.push({i,t,w,x,z,fixed:t===869||w===1&&!!moved});
   for(let u=0;u<w;u++)for(let v=0;v<w;v++){
    const j=i+u+W*v;landTypes[j]=11;groundCodes[j]=0
   }
  }
 }
 function puzzle(){
  for(const [i,t] of landTypes.entries())if(t===789){
   const x=i%W+.5,z=Math.floor(i/W)+.5;
   shrineModel('ShrinePlate',active,x,z,.93,.046,.93,.008,0,0x7aff96,0x2d9a51);
   shrineModel('ObjBlueQuartz',active,x,z,.32,.073,.32,.056,.76,0xffffa7,0x99cc33)
  }
  for(const b of blocks){
   const {w,x,z,t}=b;
   b.o=shrineProp('block',x,z,{w:w-.045,d:w-.045,h:w===3?1.14:.89,
    tileType:b.fixed?869:t===875?866:t===876?867:t,oneWay:!b.fixed});
   if(!b.fixed){
    b.point=registerPush(roadPoint(w===3?'Push together':'Push',x*16,z*16,()=>push(b)),{width:w});
    b.point.userData.reach=w===3?2.54:1.32
   }
  }
 }
 function* push(b){
  const p=hero.position,{x,z,t,w}=b,u=x-p.x,v=z-p.z;
  const dx=abs(u)>abs(v)?Math.sign(u):0,dz=dx?0:Math.sign(v);
  if(b.fixed||t===865&&dz!==-1||(t===866||t===875)&&dz!==1||(t===867||t===876)&&dx!==-1){sound('block');return}
  const along=dx?v:u;
  if(w===3){
   const coverage=new Set([Math.round(along)]);
   for(const c of sanctuary.clones){
    if(c.contact||dx*c.dx+dz*c.dz!==0)continue;
    coverage.add(Math.round(along-(dx?c.dz:c.dx)))
   }
   if(![-1,0,1].every(d=>coverage.has(d))){
    sound('block');note('Line up three Links along the same edge.');return
   }
  }
  for(let j=-(w-1)/2;j<=(w-1)/2;j++){
   const a=x+dx*(w+1)/2+dz*j,f=z+dz*(w+1)/2+dx*j;
   if(!sky.open(a,f)||groundCodes[tile(a,f)]!==0){sound('block');return}
  }
  const start=p.clone(),endX=dx?x-dx*(w-1)/2:x-Math.round(along),endZ=dz?z-dz*(w-1)/2:z-Math.round(along);
  hero.rotation.y=Math.atan2(dx,dz);sound('lift');cue(hero,'push',null,32/60);
  yield {...wait(32),step(t){
   b.o.position.x=x+t*dx;b.o.position.z=z+t*dz;b.point.position.copy(b.o.position);
   p.x=start.x+(endX-start.x)*t;p.z=start.z+(endZ-start.z)*t
  }};
  b.x+=dx;b.z+=dz;
  if(w===1){b.fixed=true;b.point.visible=false}
  (state().moves??={})[b.i]=[b.x,b.z];
  release(hero);journeyGoal()
 }
 function prepare(id,upper,types){
  reset();
  const s=state();dungeon.road.broken??={};
  if(id===digCave)for(const i of s.dug||[])excavate(i);
  // playerUtils.c, sub_0807B8A8. These walls use the 634 family,
  // with a walkable centre and a solid lintel on the upper layer.
  for(const e of R.dig[id]||[]){
   if(id===falls&&(!s.entrances?.[e.addr]||!dryBank(e)))continue;
   for(let n=0;n<6;n++){
    const j=e.x+n%3-1+(e.y-(n<3?1:0))*W;
    landTypes[j]=[636,637,638,639,640,642][n];groundCodes[j]=n%3===1?39:15;
    if(n<3){types[j]=643+n;upper[j]=15}
   }
  }
  if(id==='h51_7')preparePuzzle();else{delete s.moves;delete s.fromLedge}
  if(R.rooms[id].area===51)prepareWall(id)
 }
 function digMouth(e){
  const x=e.x+.5,z=e.y+.5;
  if(room===falls)entrances.digging(x,z,.94,!opened(e),'falls',ground(x,z));
  else digPassage.marker(e.x*16+8,e.y*16+24)
 }
 function settleDig(){
  const x=sky.X(),y=sky.Y(),i=tile(x/16,y/16);
  // The north gallery is part of the west shaft, even at its east
  // end. Restore only the visited bank when loading an older save.
  const east=eastShaft(x,y);
  const gate=R.dig[falls].find(e=>(e.x===26)===east);
  (state().entrances??={})[gate.addr]=true;
  if(backdrop(i)||contact(x,y)){
   roadStart=[gate.tx*16+8,gate.ty*16+3];
   placeAt(hero,...roadStart);focus.copy(hero.position)
  }
  if(landTypes[tile(hero.position.x,hero.position.z)]===640)hero.rotation.y=pi
 }
 // The loose stones stay separate for collision and pickup. Until moved,
 // draw nearby stones together in both the gameplay and shadow passes.
 function looseStones(){
  const groups=new Map();
  for(const [i,t] of landTypes.entries())if(t===85){
   const x=i%W+.5,z=Math.floor(i/W)+.5;
   const rock=asset('ObjRock',active,x,z,-.95,ground(x,z)-.028);
   rock.rotation.y=.27*i;registerRock(i,rock);
   const cell=(x>>4)+W*(z>>4);
   if(!groups.has(cell))groups.set(cell,[]);
   groups.get(cell).push(rock)
  }
  for(const rocks of groups.values()){
   if(rocks.length<2)continue;
   const source=rocks[0].children[0];
   const batch=new T.InstancedMesh(source.geometry,source.material,rocks.length);
   batch.name='Loose stones';batch.matrixAutoUpdate=false;
   batch.castShadow=source.castShadow;batch.receiveShadow=source.receiveShadow;
   active.add(batch);
   rocks.forEach((rock,index)=>{
    const mesh=rock.children[0];
    rock.updateMatrix();mesh.updateMatrix();
    batch.setMatrixAt(index,new T.Matrix4().multiplyMatrices(rock.matrix,mesh.matrix));
    mesh.visible=false;
    // A lift uses the original, animated rock. A blast removes the root
    // directly. Both retire exactly one instance, even after a throw.
    function unpack(){
     rock.removeEventListener('removed',unpack);delete rock.userData.unpackRock;
     batch.setMatrixAt(index,new T.Matrix4().makeScale(0,0,0));
     batch.instanceMatrix.needsUpdate=true;mesh.visible=true
    }
    rock.userData.unpackRock=unpack;
    rock.addEventListener('removed',unpack)
   })
  }
 }
 function populate(){
  const list=R.entities[room],s=sky.state();
  advice=list.find(e=>e.kind==='ezlo_hint');
  if(room===falls){
   dropletsLedges.populate();
   // The northeast ranch transition points into the blocked outer
   // border at (456,1000). Finish the arrival on its adjacent water
   // tile, retaining the original X and both collision grids.
   landing=sky.X()===456&&sky.Y()===1000&&!sky.open(456/16,1000/16)&&sky.open(456/16,984/16);
   if(s.gustaf||s.source)sky.milestone(s.source?sky.Y()<=480?143:142:141);
   source(list.find(e=>e.script==='NPC4ESourceOfTheFlow'));
   spawnWindCrest(list.find(e=>e.script==='Windcrest'));
   looseStones()
  }
  if(room===summit){
   sky.milestone(144);
   if(!townFusion.done(14))hiding(list.find(e=>e.script==='BigGoronHiding'));
   vortex=list.find(e=>e.list===0xf9bf8&&e.subtype===130);
   const x=vortex.x/16,z=vortex.y/16;
   skyArt.funnel(x,z,ground(x,z),1.75).userData.rom=vortex.addr
  }
  if(room===digCave){
   settleDig();
   for(let i=0;i<landTypes.length;i++)if(isSoil(i)){
    const o=shrineModel('ObjFilledWall',active,i%W+.5,Math.floor(i/W)+.5,.998,.63,.998,-.06,i%2*pi,0xe89d58);
    digPassage.fitEarth(o,i);
    soil.set(i,o)
   }
  }
  if(room===digCave||room===falls)for(const e of R.dig[room])digMouth(e);
  if(splitRoom()){
   state().fromLedge??=sky.Y()>=216&&!state().moves?.[215]||!!state().moves?.[220];
   puzzle()
  }
  if(seal&&!dungeon.road.broken[seal.key]){
   const i=seal.back?seal.cells[0]:tile(seal.e.x/16,seal.e.y/16);
   seal.o=shrineModel('ObjSplitCaveRock',active,i%W+.5,Math.floor(i/W)+.5,1.23,1.43,.97,-.03,seal.e.flag===73?pi/2:0,0xe8c08f)
  }
  for(const e of list)if(e.kind==='object'&&e.subtype===0)pickup(e);
  lastObjective=objective()
 }
 function animate(dt){
  if(biggoron){
   // MoveToOffset compares the integer X after each 1/16 px step.
   // At step 113 X=312+15/16, so the script turns back. The next
   // 113 steps restore X=320. Jump takes one frame before repeating.
   biggoron.frames=(biggoron.frames+dt*60)%227;
   const frame=Math.floor(biggoron.frames);
   biggoron.root.position.x=(biggoron.x-Math.ceil(Math.min(frame,226-frame)/16))/16;
   if((biggoron.voice-=dt*60)<=0){
    // The four original VO_GORON cues have no LA counterpart.
    // Use the supplied low vocal effects with the same timer table.
    const r=Math.floor(gameRandom()*8);
    const file=['0011_SE_ENV_TARIN_SNORE','0194_SE_ENV_TARIN_SNORE2',
     '0195_SE_ENV_TARIN_SNORE3','0035_SE_ENV_WALRUS_SNORE'][r%4];
    effects.veilGoron='SE_ENVIROMENT/009_'+file;
    sound('veilGoron');biggoron.voice+=128+16*r
   }
  }
  if(door?.offer.visible)door.offer.position.y=2.61+.09*sin(time*4);
  for(const a of loot)if(a.o.visible&&!itemDrops.carried(a.o)){
   a.o.rotation.y+=dt*2;a.o.position.y=a.h+.24+.06*sin(4*time+a.e.x)
  }
 }
 function* arriveFromRanch(){
  landing=false;
  yield motion(hero,[456,984],1,.16);
  flippers.sync(true);roadStart=[456,984];journeyGoal()
 }
 // Veil Falls has one Red Wisp. Derive its 636-tick return from the
 // saved curse, storing only the final 36 ticks after item use resumes.
 const curseDuration=600,returnDelay=0x27c-curseDuration;
 function wispTicks(){
  const s=state();
  return s.curse>0?s.curse+returnDelay:s.wispReturn||0
 }
 function curse(){
  state().curse=curseDuration;
  keys.g=false;
  cancelGust();roadItems.cancel();sanctuary.dispel()
 }
 const cursed=()=>here()&&!!dungeon.sky?.veil?.curse;
 function update(dt){
  const s=state();
  if(cursed()){
   s.curse-=dt*60;
   if(s.curse<1e-8){
    s.wispReturn=returnDelay+s.curse;
    delete s.curse
   }
  }else if(s.wispReturn){
   s.wispReturn-=dt*60;
   if(s.wispReturn<1e-8)delete s.wispReturn
  }
  if(landing){begin(arriveFromRanch());return true}
  if(room===falls&&dropletsLedges.update(dt))return true;
  if(advice&&!state().hints?.[advice.flag]&&!(room===falls&&sky.state().source)&&near(advice.x,advice.y,advice.rx,advice.ry)){
   begin(hint(advice));return true
  }
  if(tryLift())return true;
  if(collect())return true;
  const label=objective();
  if(lastObjective!==label){lastObjective=label;journeyGoal(false)}
 }
 return {here,reset,prepare,populate,update,animate,objective,fallsHeart,ranchSide,ground,open,depth,deep,climbing,contact,exit,digMouth,
  splitRoom,strike,canDig,dig,curse,cursed,wispTicks,detour,tap,backdrop,tryLift}
})();
