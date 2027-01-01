'use strict';
// A separate visit state prevents the cave or shrine key rings from being spent here.
Object.assign(cartridge.rooms,fortROM.rooms);
const fortRoute=(()=>{
 const R=fortROM,here=(id=room)=>Object.hasOwn(R.rooms,id),inDungeon=(id=room)=>id==='fortress'||here(id);
 const state=()=>dungeon.fort??={};
 const X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const index=(x,z)=>Math.floor(z)*W+Math.floor(x);
 const splitRoom=()=>['fort0','fort2','fort4','fort20'].includes(room);
 const upperOnly=new Set(['fort16','fort19','fort20','fort21']);
 const floorName=id=>fortCharts[id]?.floor||({fortOuter1:'2F',fortOuter2:'3F',fortOuter3:'2F',fortOuter4:'2F',fortTop:'ROOFTOP'})[id];
 for(const [id,m] of Object.entries(R.rooms)){
  const sub=floorName(id)||'FORTRESS OF WINDS',title=id.startsWith('mazaal')?'Inside Mazaal':
   id.startsWith('armos')?'Inside an Armos':id==='fort22'?'Mazaal':'Fortress of Winds';
  roadRooms[id]=[title,sub,id==='fortTop'?3:2];rooms[id]=[m.area,m.index,...roadRooms[id]]
 }
 const soil=t=>t>=663&&t<=677;
 let levels,stepTypes,arrival,cell,anchor,glove,drop,warps=[];
 const dirt=new Map(),drops=[];
 function reset(){
  if(glove)glove.removeFromParent();
  levels=stepTypes=arrival=anchor=glove=drop=null;cell=-1;
  dirt.clear();warps.length=drops.length=0;fortPuzzles.reset();mazaal.reset();fortEnemies.reset();fortArt.reset()
 }
 function layerAt(x,z){return levels?.[index(x,z)]||1}
 function ground(x,z){
  const i=index(x,z),t=stepTypes?.[i];
  if(t===137)return .61*(1-(x-3)/2);
  if(t===138)return .61*(x-13)/2;
  if(t===135)return .61*(1-(z-4)/2);
  if(t===136)return .61*(z-8)/2;
  return levels?.[i]===2?.61:0
 }
 function tiles(id){
  const s=state();s.visited??={};s.flags??={};s.keys??=0;
  s.visited[id]=true;
  levels=new Uint8Array(W*H).fill(1);
  // A void in the lower collision buffer exposes the upper room. Decorative
  // lintels sit over walkable door tiles and must never close those doors.
  if(/^fort\d+$/.test(id)){
   const top=R.rooms[id].top,t=new Uint16Array(raw64(top.types)),c=new Uint8Array(raw64(top.collision));
   for(let i=0;i<landTypes.length;i++){
    const a=landTypes[i],b=t[i];
    // The continuous upper path in the portal room also spans three
    // lower floor cells. Dropping to the lower copy would strand Link.
    if(upperOnly.has(id)||a===784||a===0&&b||b>=936&&b<=940||b===55||id==='fort26'&&b===19){
     landTypes[i]=b;groundCodes[i]=c[i];levels[i]=2
    }
   }
   if(id==='fort17')levels.fill(2,7*W+5,7*W+11);
   // The Big Key room repeats its one-way block on both grids.
   // Removing the movable collision must leave its upper floor intact.
   for(const e of R.changes[id]?.blocks||[])if(e.layer===2)levels[e.y*W+e.x]=2;
   stepTypes=landTypes.slice()
  }
  for(const i of s.dug?.[id]||[])if(soil(landTypes[i]))excavated(i);
  // Central doorway opens onto a half-cell. A return landing is on
  // its boundary, and must retain the saved whole-pixel address.
  if(id==='fortOuter2'&&landTypes[3*W+29]===754)groundCodes[3*W+29]=0;
  if(id==='fortress')return;
  if(splitRoom())sanctuary.state().lit=[];
  if(room.startsWith('armos')||room==='fort2')windCombat.tiles(id);
  fortPuzzles.tiles(id);
  ledges()
 }
 // The top-layer lips use the same four directions as the Cave of Flames.
 // A valid drop needs both a high approach and lower dry floor beyond the
 // wall. This excludes the two decorative sides under fort17's bridge.
 function ledges(){
  drops.length=0;
  for(let i=0;i<landTypes.length;i++){
   const t=landTypes[i];
   if(t<936||t>939||levels[i]!==2)continue;
   const [dx,dz]=[[0,-1],[0,1],[-1,0],[1,0]][t-936],k=dx+dz*W;
   if(levels[i-k]!==2||levels[i+2*k]!==1||[15,33].includes(groundCodes[i+2*k]))continue;
   const edge=dx?i%W+(dx<0?1:0):(i/W|0)+(dz<0?1:0);
   const lane=dx?i/W|0:i%W,rail=groundCodes[i-k]>0&&groundCodes[i-k]<15;
   const d=drops.find(d=>d.t===t&&d.edge===edge&&d.to===lane&&d.rail===rail);
   if(d)d.to++;
   else drops.push({t,dx,dz,edge,rail,from:lane,to:lane+1,size:.78})
  }
  for(const d of drops){
   const mid=(d.from+d.to)*.5,inset=d.rail?.86:.55;
   d.x=d.dx?d.edge-d.dx*inset:mid;d.z=d.dz?d.edge-d.dz*inset:mid
  }
 }
 function tryDrop(){
  if(!drops.length||sequence||tiny&&room!=='fort26'||rolling||heldStone||rockBusy()||roadItems.spinning||roadItems.holding||gust.active)return false;
  const {x,z}=hero.position;
  if(layerAt(x,z)!==2)return false;
  for(const d of drops){
   const {dx,dz,from,to,edge}=d,lane=dx?z:x,back=(edge-(dx?x:z))*(dx||dz);
   if(lane<from||lane>=to||back<0||back>(d.rail?.93:.72))continue;
   if(dest){
    const along=dx?dest.z:dest.x;
    const tap=hypot(dest.x-d.x,dest.z-d.z)<.43&&distance(dest)<.32;
    if(!tap&&(along<from||along>=to||((dx?dest.x:dest.z)-edge)*(dx||dz)<-.23))continue
   }else{
    const key=dx<0?keys.a||keys.arrowleft:dx>0?keys.d||keys.arrowright:dz<0?keys.w||keys.arrowup:keys.s||keys.arrowdown;
    if(!key||back>(d.rail?.7:.33)||dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)<.45)continue
   }
   const u=dx?edge+2.5*dx:x,v=dz?edge+2.5*dz:z;
   if(!valid(u,v)||layerAt(u,v)!==1||pit(index(u,v)))continue;
   begin(jump(u,v));return true
  }
  return false
 }
 function* jump(u,v){
  dest=null;
  const p=hero.position,a=p.clone(),b=new V(u,ground(u,v)+.04,v);
  hero.rotation.y=Math.atan2(u-p.x,v-p.z);cue(hero,'h_jump','idle_bare');sound(6);
  yield {duration:.49,step(t){p.lerpVectors(a,b,t);p.y+=6.4*t*(1-t)}};
  placeAt(hero,u*16,v*16);release(hero);state().layer=1;anchor=[u*16,v*16];journeyGoal()
 }
 function milestone(n){dungeon.road.progress=Math.max(n,dungeon.road.progress||94)}
 function blocked(x,z){
  return fortPuzzles.blocked(x,z)||windCombat.blocked(x,z)||roadEnemies.blocked(x,z)||
    mazaal.here()&&mazaal.blocked(x,z)||fortEnemies.blocked(x,z)
 }
 function passable(i){
  const t=landTypes[i],c=groundCodes[i];
  return c===35||c===39||c===41||t===990||t===145||t===146||t===144&&room==='fortTop'||room==='fort20'&&t===114&&!tiny||
   [979,980,981].includes(t)||tiny&&[1239,918,919,1236,125,126,984].includes(t)
 }
 // SurfaceAction_Hole sends a Minish into a pit. A full-size player
 // can hide in these same cells while the rollers travel overhead.
 const pit=i=>groundCodes[i]===33||tiny&&room==='fort20'&&landTypes[i]===114;
 function pitStep(x,z,walking=false){
  if(x<.15||z<.15||x>W-.15||z>H-.15)return false;
  const i=index(x,z);
  if(!pit(i))return;
  if(fortPuzzles.riding(x,z))return true;
  return walking&&!blocked(x,z)
 }
 function nav(x,z,target){
  const i=index(x,z);
  if(!pit(i)||fortPuzzles.riding(x,z))return true;
  const tx=target.x,tz=target.z;
  return pit(index(tx,tz))&&abs(tx-x)<=1.4&&abs(tz-z)<=1.4
 }
 function landSafe(){
  const p=hero.position;
  if(valid(p.x,p.z)&&!pit(index(p.x,p.z)))return;
  // A legacy save or a room-sized transition may land against a closed
  // door. Search deterministically on the same side, keeping valid pixels.
  const x=p.x,z=p.z;
  for(let n=1;n<=40;n++){
   for(let j=0;j<8;j++){
    const a=j*pi/4,u=x+sin(a)*n/8,v=z+cos(a)*n/8;
    if(valid(u,v)&&!pit(index(u,v))){placeAt(hero,u*16,v*16);return}
   }
  }
 }
 function arrive(e){
  state().layer=e.layer||1
 }
 function* go(id,x,y,layer=1,small=tiny,dir=4){
  arrive({layer});tiny=small;stopRoll();dest=null;
  yield* fadeTo(id,x,y,()=>{hero.rotation.y=pi-dir*pi/4;populateJourney()});
  journeyGoal()
 }
 function touch(e,x,y){
  if(e.shape==='ARMOS')return false;
  if(e.minish)return tiny&&specialWarpContact(e,x,y);
  if(e.shape.startsWith('BORDER'))return roadBorder(e.shape,x,y);
  const u=x-e.x,v=y-e.y;
  if(room==='fortOuter2'&&e.y===132&&abs(u)<e.rx&&v<=0&&Math.floor(-v)<=9)return true;
  if(room==='fortOuter1'&&e.y===216&&abs(u)<e.rx&&v>=0&&Math.floor(v)<=10)return true;
  return abs(u)<e.rx&&(abs(v)<e.ry||e.direction===0&&v>=0&&v<=9)
 }
 function transfer(x,y){
  if(!inDungeon()||mazaal.here()&&!(room==='fort22'&&state().boss))return;
  if(room.startsWith('armos'))return windCombat.armosExit(x,y);
  if(room==='fort2'&&tiny){
   const e=windCombat.armosPortal(x,y);if(e)return e
  }
  for(const e of R.exits[room]||[]){
   if(!touch(e,x,y)||arrival?.has(e.addr)||!fortPuzzles.canExit(e))continue;
   if(e.to==='fortOuter4'&&!tiny||room==='fortress'&&tiny)continue;
   const tx=e.tx===4095?x+e.dx:e.tx,ty=e.ty===4095?y+e.dy:e.ty;
   const m=cartridge.rooms[e.to];
   if(tx<0||ty<0||tx>=m.w||ty>=m.h)continue;
   return {...e,tx,ty,tiny}
  }
  for(const e of R.seams[room]||[]){
   if(arrival?.has(e)||!roadBorder('BORDER_'+e.side,x,y)||!fortPuzzles.canExit(e))continue;
   if((room==='fort34'||room==='fort36')&&!tiny)continue;
   const m=R.rooms[e.to],direction={NORTH:0,EAST:2,SOUTH:4,WEST:6}[e.side],u=x+e.dx,v=y+e.dy;
   if(direction%4===0?(u<0||u>=m.w):(v<0||v>=m.h))continue;
   return {to:e.to,direction,tx:direction===2?10:direction===6?m.w-10:u,ty:direction===4?10:direction===0?m.h-10:v,layer:layerAt(x/16,y/16),tiny}
  }
 }
 function* fall(h){
  const p=hero.position.clone(),q=hero.scale.x;
  stopRoll();dest=null;cue(hero,'fall_batabata');sound('portalFall');
  yield {duration:.39,step(t){hero.position.y=p.y-2*t*t;hero.scale.setScalar(q*(1-t*.86))}};
  hero.scale.setScalar(q);release(hero);
  if(h){
   const x=Math.floor(p.x*16)+h.dx,y=Math.floor(p.z*16)+h.dy;
   yield* go(h.to,x,y,h.layer,tiny);cue(hero,'land')
  }else{
   const [x,y]=anchor||roadStart;placeAt(hero,x,y);landSafe();cue(hero,'land');payFallDamage();
   if(!hp){enemyLife.revive();hp=maxHearts();yield* go(room,...roadStart)}
   else journeyGoal()
  }
 }
 function dirtArt(){
  for(let i=0;i<landTypes.length;i++)if(soil(landTypes[i])){
   const x=i%W+.5,z=(i/W|0)+.5;
   dirt.set(i,fortArt.soil(x,z,i))
  }
 }
 function digReset(id){if(state().dug)delete state().dug[id]}
 function excavated(i){
  // playerUtils.c releases the half tile above a freshly cleared cell.
  const open=k=>{landTypes[k]=756;groundCodes[k]=0};
  open(i);
  if(landTypes[i-W]===754)open(i-W)
 }
 function clearSoil(x,z){
  const i=index(x,z);
  if(!soil(landTypes[i]))return false;
  const a=(state().dug??={})[room]??=[];a.push(i);
  excavated(i);
  const o=dirt.get(i);if(o)o.visible=false;
  return true
 }
 function skyDig(){
  if(typeof skyCloud!=='undefined'&&skyCloud.here()&&skyCloud.canDig())return skyCloud;
  if(typeof skyVeil!=='undefined'&&skyVeil.here()&&skyVeil.canDig())return skyVeil
 }
 const canDig=()=>toolsAvailable()&&(!!skyDig()||!!heartRooms.dig()||!!townRoute.dig()||!!ascentLoot.dig()||
  !!dungeon.fort?.mitts&&(!tiny||room.startsWith('mazaal')));
 function dig(){
  if(!canDig()||darkEnemies.cursed()||sequence||movingTool||!$('shade').hidden||heldStone||rockBusy()||rolling||slash||windCombat.aiming||
     gust.active||roadItems.holding||roadItems.spinning||roadItems.charging||flames.casting)return;
  hero.rotation.y=toolHeading();
  const skyArea=skyDig();
  if(skyArea)return skyArea.dig();
  const hit=heartRooms.dig();
  if(hit)return (hit.entry||hit.door?begin:useMovingTool)(heartRooms.dug(hit));
  const passage=townRoute.dig();
  if(passage)return (passage.soil===undefined?begin:useMovingTool)(townRoute.tunnel(passage));
  const soil=ascentLoot.dig();
  useMovingTool(soil?ascentLoot.excavate(soil):excavate())
 }
 // Room scripts pick the target on button-down. The stroke owns only
 // the glove and timing, so walking cannot change the tile being dug.
 function* shovel(hit,strike,reach=10,recover=14){
  const rate=townButterfly.digRate();
  glove=asset('ItemMoleMitts',hero,0,0,.49);
  try{
   cue(hero,hit?'shovel':'shovel_miss',null,.41/rate);
   yield wait(reach/rate);
   strike();
   yield wait(recover/rate)
  }finally{
   glove?.removeFromParent();glove=null
  }
  release(hero)
 }
 function* excavate(){
  const p=hero.position,a=Math.round(hero.rotation.y/(pi/2))*pi/2;
  hero.rotation.y=a;
  const dx=Math.round(sin(a)),dz=Math.round(cos(a));
  const x=Math.floor(p.x)+dx+.5,z=Math.floor(p.z)+dz+.5;
  const hit=inDungeon()&&soil(landTypes[index(x,z)]);
  yield* shovel(hit,()=>{
   if(hit){
    for(const k of [0,-1,1]){
     const u=x+dz*k,v=z+dx*k;
     if(clearSoil(u,v))burst('stone',u,.24,v,.65)
    }
    sound('crack')
   }else{sound('block');burst('chip',p.x+dx*.7,p.y+.13,p.z+dz*.7,.43)}
  },.17*60,.24*60);
  if(inDungeon())journeyGoal()
 }
 function* warp(e){
  const to='fort'+(e.type2>>8&255),x=(e.pointer&63)*16+8,y=(e.pointer>>6&63)*16+8;
  sound(6);yield {duration:.56,step(t){hero.rotation.y=pi*4*t;hero.position.y=ground(hero.position.x,hero.position.z)+t*t*2}};
  yield* go(to,x,y,1,false)
 }
 function portals(){
  for(const e of R.entities[room])if(e.kind==='object'&&e.subtype===52){
   const o=shrineProp('warp',e.x/16,e.y/16,{red:!!e.type});
   const point=roadPoint('Warp',e.x,e.y,()=>warp(e));
   warps.push({e,o,point,locked:distance(o.position)<.6})
  }
  syncPortals()
 }
 function syncPortals(){
  for(const a of warps){
   const enabled=!!state().flags[a.e.type?37:72];
   a.o.visible=enabled;a.point.visible=enabled&&!tiny
  }
 }
 function* readTablet(){
  const s=state();
  if(!s.fallen&&!s.ocarina)yield motion(hero,moves('PlayerAtTextboard')[0],.5);
  hero.rotation.y=pi;
  yield* textPages('Tablet',19,lines('Npc4EWindRuinsTextBoard')[0]);
  if(s.ocarina||s.fallen)return;
  const r=R.conditional.fortTop.bird[0];
  const bird=asset('NpcBirdOrange',active,0,r.y/16-.5,.78,3.54);
  cue(bird,'walk');sound(6);drop.visible=true;
  const q=drop.position,from=r.x/16-49*2.5/16;
  yield {duration:105/60,step(t){
   const n=t*105,a=Math.max(0,n-49);
   bird.position.set(from+n*2.5/16,3.55+.002*(n-48)**2,r.y/16-.5);
   bird.rotation.set(0,pi/2,.12*sin(n*.45));
   q.set(n>49?r.x/16:bird.position.x,a<19?3.11*(1-(a/19)**2):.04+Math.max(0,.68-(a-19)*.026)*abs(sin((a-19)*pi/13)),r.y/16);
   drop.rotation.y=n*.084
  }};
  bird.removeFromParent();bird.animation.skeleton.dispose();s.fallen=true;s.flags[69]=true;sound(3);journeyGoal()
 }
 function* receive(){
  const s=state();drop.visible=false;s.ocarina=true;
  yield* item(23,'ItemOcarina');
  yield* textPages(E,19,lines('Npc4EReceiveOcarina')[0]);
  // gNpc4ETransitions[0] = gUnk_0813AB6C, slow white fade.
  sound(6);$('curtain').style.background='#fff';
  yield {duration:.7,step(t){$('curtain').style.opacity=t}};
  const w=R.returnWarp;
  sceneFor(w.to,w.tx,w.ty);populateJourney();hero.rotation.y=pi-w.direction*pi/4;
  yield {duration:.7,step(t){$('curtain').style.opacity=1-t}};
  $('curtain').style.background='';milestone(101);journeyGoal();
  yield* returnScene()
 }
 function* returnScene(){
  yield* textPages(E,28,lines('EzloTalkFoW')[0]);state().returned=true;journeyGoal()
 }
 function returnHint(){
  const s=dungeon.fort;
  if(s?.roof&&!s.returned){begin(returnScene());return true}
  return false
 }
 function rooftop(){
  const s=state(),r=R.conditional.fortTop.ocarina[0],a=R.entities[room].find(e=>e.script==='Npc4EWindRuinsTextBoard');
  s.roof=true;
  roadPoint('Read tablet',a.x,a.y,readTablet).userData.reach=2.22;
  drop=asset('ItemOcarina',active,r.x/16,r.y/16,.62,.15);drop.visible=!!s.fallen&&!s.ocarina
 }
 function hall(){
  dirtArt();arrival=new Set();
  // Wind Ruins already populates the entrance chest. Load only the loose
  // item from the dungeon list, with its own local flag and reward.
  for(const e of R.entities.fortress)if(e.kind==='object'&&e.subtype===0)fortPuzzles.buildPickup(e)
 }
 function populate(){
  if(windRoute.large(room)){hero.scale.setScalar(1);feet.scale.set(1.84,1.4168,1)}
  dirtArt();fortPuzzles.populate();portals();
  if(room==='fortTop')rooftop();
  if(mazaal.here())mazaal.populate();
  else fortEnemies.populate();
  // Do not move a legitimate arrival. Only recover a genuinely blocked
  // save, and never snap a cinematic starting position onto another cell.
  const retry=fortPuzzles.retry();
  if(!mazaal.here())landSafe();
  arrival=new Set(R.exits[room].filter(e=>touch(e,X(),Y())).map(e=>e.addr));
  // Seams lack entity addresses. Latch their records just like a warp
  // until Link has actually walked out of the saved overlap.
  for(const e of R.seams[room]||[])if(roadBorder('BORDER_'+e.side,X(),Y()))arrival.add(e);
  anchor=[X(),Y()];if(!mazaal.here())roadStart=retry??anchor
 }
 function* hint(e){
  state().flags[e.flag]=true;yield wait(30);
  yield* textPages(E,e.msg>>8,e.msg&255);yield wait(30);journeyGoal()
 }
 function* advice(){
  if(mazaal.here())return yield* mazaal.advice();
  if(room==='fort16'&&!state().flags[39])return yield* textPages(E,11,4);
  if(state().ocarina)return yield* textPages(E,28,3);
  note(goal.label)
 }
 function hallGoal(mark){
  const s=state(),f=s.flags||{};
  if(s.ocarina)return setRoadEnd('Explore the Fortress of Winds');
  if(!f[63])mark('Climb the west staircase',296,34);
  else if(!f[65])mark('Climb the east staircase',648,34);
  else mark('Enter the central stairway',472,34)
 }
 function objective(mark,n){
  const s=state(),f=s.flags;
  if(mazaal.here())return mazaal.objective(mark,n);
  if(room==='fortTop'){
   if(!s.fallen)mark('Read the stone tablet',160,88);
   else if(!s.ocarina)mark('Take the Ocarina of Wind',160,176);
   else mark('Return to the lower floor',160,416);
   return Math.max(100,n)
  }
  if(room.startsWith('armos')){
   const k=+room.slice(5);
   if(windCombat.armed(k))mark('Leave the statue',120,155);
   else mark('Strike the switch',120,56);
   return n
  }
  if(fortPuzzles.objective(mark))return n;
  const x=X(),y=Y(),bossPath=s.bigKey||f[38],wantEast=!f[46]||!f[100];
  // The gaps between the four exterior sections are impassable even
  // after digging. Guide each landing to a door in its own section.
  const section=x<384?0:x<560?1:x<736?2:3;
  switch(room){
   case 'fortOuter1':
    if(section===0){
     if(!f[36])mark('Climb the west stairs',296,216);
     else mark('Return to the west chambers',120,34)
    }else if(section===1){
     if(s.mitts&&bossPath)mark('Dig toward the central stairs',472,216);
     else mark('Enter the central hall',472,146)
    }else if(section===2){
     if(!f[32])mark('Climb to the east lever',648,216);
     else mark('Return to the east stairwell',648,146)
    }else if(s.mitts&&!bossPath&&(s.keys||f[29]))mark('Dig south to the far east stairs',824,216);
    else mark('Return through the north door',824,34);
    break;
   case 'fortOuter2':
    if(section===0){
     if(!f[63])mark('Enter the moving platform room',104,34);
     else mark('Go down the west stairs',296,132)
    }else if(section===1){
     if(s.mitts&&bossPath)mark('Dig north to the boss door',472,34);
     else mark('Return to the second floor',472,132)
    }else if(x<784){
     if(!f[65])mark('Enter the east lever chamber',744,34);
     else mark('Return to the east stairs',648,132)
    }else if(!bossPath&&(s.keys||f[29]))mark('Dig north to the Big Key passage',824,34);
    else mark('Return to the far east stairs',824,132);
    break;
   case 'fortOuter3':mark('Dig back to the south exit',136,201);break;
   case 'fortOuter4':
    if(!f[100])mark('Dig east to the Small Key',184,90);
    else if(!tiny)mark('Shrink to leave the chamber',40,72);
    else mark('Return through the small opening',88,168);
    break;
   case 'fort1':mark('Enter the guardian’s chamber',136,5);break;
   case 'fort4':
    if(f[38])mark('Climb to the guardian',408,4);
    else mark('Return south for the Big Key',408,218);
    break;
   case 'fort16':
    if(!s.engaged?.fort16&&!f[39])mark('Approach the south door',136,144);
    else if(!f[39])mark('Defeat the Darknut',136,88);
    else if(s.mitts&&f[72])mark('Warp to the central stairs',136,104);
    else mark('Follow the south corridor',136,204);
    break;
   case 'fort17':mark('Cross west to the Darknut',4,120);break;
   case 'fort18':
    if(y<122){
     if(x<136)mark('Climb the west steps',4,88);
     else mark('Climb the east steps',268,88)
    }else if(x<136)mark('Ride north around the blocks',104,96);
    else mark('Cross the temporary bridge',184,88);
    break;
   case 'fort19':
    if(f[44]&&s.mitts&&!f[100]){
     if(tiny)mark('Take the eastern passage',268,56);
     else mark('Shrink at the portal',136,104)
    }else if(tiny)mark('Grow at the portal',136,104);
    else mark('Take the eastern passage',268,56);
    break;
   case 'fort20':mark('Find the southern door',56,412);break;
   case 'fort21':mark('Head south past the traps',152,204);break;
   case 'fort23':
    if(y<76)mark('Follow the upper ledge east',268,40);
    else if(!s.engaged?.fort23&&!f[48])mark('Approach the centre of the room',136,136);
    else if(!f[48])mark('Clear the Stalfos',136,152);
    else if(!f[36])mark('Go south to the west stairs',136,204);
    else mark('Go east to the stair room',268,152);
    break;
   case 'fort24':
    if(y<78)mark('Head east across the upper path',267,40);
    else if(!f[36])mark('Take the west passage',4,152);
    else mark('Go south to the stair room',56,204);
    break;
   case 'fort25':
    if(y<85&&x<70){
     if(!s.mitts)mark('Head west to the cracked wall',4,40);
     else mark('Jump south into the hall',40,56)
    }else if(y<85&&x>204){
     if(s.mitts&&!bossPath&&!f[100])mark('Head east to the Minish portal',268,40);
     else mark('Jump south into the hall',232,56)
    }else if(s.mitts&&bossPath)mark('Go south to the central stairs',136,412);
    else if(!s.map&&y>=125)mark('Open the map chest',136,200);
    else if(!s.mitts&&(f[54]||s.keys))mark(f[54]?'Enter the west passage':'Open the west door',104,f[54]?5:24);
    else if(wantEast&&(f[55]||s.keys))mark(f[55]?'Enter the east passage':'Open the east door',168,f[55]?5:24);
    else mark('Take the stairs down to the entrance',136,248);
    break;
   case 'fort26':
    if(tiny&&f[100]&&y<64)mark('Jump south from the ledge',72,51);
    else if(tiny&&(!s.mitts||f[100]||bossPath))mark('Grow at the portal',72,120);
    else if(tiny)mark('Enter the Minish opening',120,32);
    else if(!s.mitts||bossPath)mark('Head west on the upper path',4,40);
    else if(!f[100])mark('Shrink at the portal',72,120);
    else mark('Take the lower passage east',268,136);
    break;
   case 'fort27':
    if(y<72){
     if(!f[100]||bossPath)mark('Follow the upper path west',4,40);
     else mark('Jump south to the lower door',40,56)
    }else if(x>=80)mark('Jump west from the Big Key ledge',104,136);
    else if(!s.mitts||bossPath||!f[100]&&!f[29])mark('Take the lower passage west',4,136);
    else mark('Leave through the south doorway',40,204);
    break;
   case 'fort28':
    if(!f[36])mark('Take the northwest passage',56,4);
    else if(!f[63])mark('Drop to the west key',136,104);
    else mark('Go down the stairs',136,40);
    break;
   case 'fort29':
    if(!f[32])mark('Go south to the outer wall',136,204);
    else if(!f[65])mark('Drop to the east key',136,104);
    else mark('Go down the stairs',136,40);
    break;
   case 'fort32':case 'fort34':
    if(tiny)mark('Go east to the portal',236,120);
    else if(f[room==='fort32'?63:65])mark('Return to the entrance hall',104,204);
    else mark('Go up the stairs',104,40);
    break;
   case 'fort33':
    if(bossPath&&f[37])mark('Take the red warp to the boss door',136,104);
    else if(!s.mitts&&f[72])mark('Take the blue warp',104,104);
    else if(!s.keys&&(!f[63]||!f[65]))mark('Return to the entrance hall',120,204);
    else mark('Climb to the main hall',120,40);
    break;
   case 'fort35':
    if(!f[66])mark('Defeat the Wizzrobes',120,128);
    else if(!f[67])mark('Open the shell chest',120,104);
    else mark('Return to the entrance hall',120,204);
    break;
   case 'fort36':
    if(tiny)mark('Grow at the portal',184,72);
    else if(!s.moves['fort36:581']&&y>=144&&x>=96)mark('Return to the entrance hall',136,204);
    else if(!f[71])mark('Collect the Piece of Heart',88,68);
    else if(!s.moves['fort36:581'])mark('Push the southwest block down',88,152);
    else mark('Return to the entrance hall',136,204);
    break;
   default:setRoadEnd('Explore the Fortress of Winds')
  }
  return n
 }
 function strike(x,z,radius,kind){
  if(kind==='bomb')fortPuzzles.blast(x,z,radius);
  fortPuzzles.strike(x,z,radius,kind!=='sword');
  if(mazaal.here())return mazaal.hit(x,z,kind,radius);
  windCombat.strike(x,z,radius,kind!=='sword');roadEnemies.strike(x,z,radius,kind!=='sword');
  fortEnemies.strike(x,z,radius,kind)
 }
 function arrow(x,y,z,dx,dz){
  if(mazaal.here())return mazaal.arrow(x,y,z,dx,dz);
  return fortPuzzles.arrow(x,z,y)||fortEnemies.arrow(x,y,z)
 }
 function animate(dt){
  if(glove){
   const hand=hero.getObjectByName('hand_R');
   if(hand){hand.getWorldPosition(glove.position);hero.worldToLocal(glove.position)}
  }
  if(!inDungeon())return;
  if(room==='fortress')return fortPuzzles.animate(dt);
  if(drop?.visible&&!sequence){drop.rotation.y+=dt*2;drop.position.y=.23+.085*sin(time*4)}
  updateShrineArt(dt);fortArt.animate(dt);fortPuzzles.animate(dt);mazaal.animate(dt)
 }
 function update(dt){
  const x=X(),y=Y(),i=index(x/16,y/16),s=state();
  for(const e of R.exits[room])if(arrival.has(e.addr)&&!touch(e,x,y))arrival.delete(e.addr);
  for(const e of R.seams[room]||[])if(arrival.has(e)&&!roadBorder('BORDER_'+e.side,x,y))arrival.delete(e);
  if(windCombat.update(dt)||sequence)return;
  if(splitRoom())sanctuary.outdoorSplit(dt);
  fortPuzzles.update(dt);if(sequence)return;
  if(mazaal.here()){
   if(!mazaal.update(dt)&&room==='fort22'&&s.boss&&y>H*16-7){
    const exit=transfer(x,y);if(exit)begin(roadPass(exit))
   }
   return
  }
  if(fortEnemies.update(dt)||sequence)return;
  if(tryDrop())return;
  if(pit(i)&&!fortPuzzles.riding(x/16,y/16)){
   const h=R.holes[room]?.find(e=>!e.w||x>=16*e.x&&x<16*(e.x+e.w)&&y>=16*e.y&&y<16*(e.y+e.h));
   begin(fall(h));return
  }
  if(!pit(i)&&valid(x/16,y/16)&&!transfer(x,y))anchor=[x,y];
  if(cell!==i){cell=i;s.layer=layerAt(x/16,y/16);journeyGoal(false)}
  if(roadItems.holding||roadItems.spinning||gust.active)return;
  if(drop?.visible&&distance(drop.position)<.74)return begin(receive());
  for(const e of R.entities[room])if(e.kind==='ezlo_hint'&&!e.type&&!s.flags[e.flag]&&(!e.flag2||s.flags[e.flag2])&&
   abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry)return begin(hint(e));
  syncPortals();
  for(const a of warps){
   if(distance(a.o.position)>.65)a.locked=false;
   if(!tiny&&a.o.visible&&!a.locked&&abs(x-a.e.x)<=5&&abs(y-a.e.y)<=5&&onHeroLevel(a.o.position.y))return begin(warp(a.e))
  }
  const exit=transfer(x,y);
  if(exit)begin(roadPass(exit))
 }
 return {here,inDungeon,reset,tiles,populate,hall,arrive,transfer,go,objective,hallGoal,advice,returnHint,milestone,drops,tryDrop,
  animate,update,passable,blocked,ground,pitStep,nav,landSafe,splitRoom,soil,canDig,dig,shovel,digReset,clearSoil,strike,arrow,
  cleared:()=>fortEnemies.cleared(),living:id=>fortEnemies.living(id),get layer(){return layerAt(hero.position.x,hero.position.z)},get digging(){return !!glove}}
})();

