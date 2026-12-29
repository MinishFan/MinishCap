'use strict';
// Water Element return to the castle. This is separate from the festival
// and the first White Sword visit, which use different garden actor lists.
const skyGarden=(()=>{
 const G=skyGardenROM, garden='castleGarden', cellar='castleCellar';
 const start='h67_0', end='h67_1';
 const here=(id=room)=>id===start||id===end;
 const activeVisit=(id=room)=>!!dungeon.temple?.water&&(id===garden||id===cellar);
 const state=()=>sky.state().garden??={};
 const patrols=[],rays=[];
 let accumulator=0,plate,gate,grace=0,reading=false;
 function reset(){
  patrols.length=rays.length=0;
  accumulator=grace=0;gate=plate=null;reading=false
 }
 function tiles(id){
  if(!activeVisit(id)||id!==garden)return;
  // Undo the east sentry barrier from the first visit before applying
  // sub_StateChange_CastleGarden_Main's post-possession tile changes.
  const c=new Uint8Array(raw64(terrain.bottom.collision)),t=new Uint16Array(raw64(terrain.bottom.types));
  for(const z of [9,10]){
   const i=z*W+38;landTypes[i]=t[i];groundCodes[i]=c[i]
  }
  roadTiles(dungeon.sanctuary?.four?G.blocks.filter(e=>e.y!==2):G.blocks);
  if(state().ladder)roadTiles(G.stairs)
 }
 function valid(x,z){
  if(!activeVisit())return;
  if(room===cellar&&G.doors.some(e=>abs(16*x-e.x)<8&&abs(16*z-e.y)<8))return false;
  if(room===garden&&patrols.some(g=>abs(16*x-g.x)<8&&abs(16*z-g.y)<8))return false
 }
 function allow(e){
  return !activeVisit()||!(e.to==='castleEntry'||e.to==='castleHall')
 }
 function contact(x,y){
  if(!activeVisit())return;
  const e=G.links[room];
  if(room===garden){
   if(state().ladder&&abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry)return e
  }else if(roadBorder(e.shape,x,y)&&landTypes[(y>>4)*W+(x>>4)]===961)return e
 }

 function stairModel(){
  const x=G.ladder.x/16,z=G.ladder.y/16;
  roadModel('PanelDownstairs',x,z,1.58,.53,1.74,groundHeight(x,z)-.23,pi)
 }
 function reveal(){
  // The cuttable batch clears collision when a sword, spin or bomb hits
  // the centre shrub. HiddenLadderDown remembers the revealed 3x3 group.
  const p=G.ladder,i=(p.y>>4)*W+(p.x>>4);
  if(state().ladder||groundCodes[i]===29)return;
  state().ladder=true;
  for(const t of G.stairs)removeCuttable(t.y*W+t.x);
  roadTiles(G.stairs);stairModel();sound(3);journeyGoal()
 }
 function populate(){
  if(here()){
   // Chapter starts in the sanctuary may predate the excavation flags.
   // The only way into either tunnel from the garden is the hidden ladder.
   state().ladder=true;
   if(room===start){
    const e=skyROM.entities[start].find(e=>e.subtype===65);
    roadModel('TownLadder',e.x/16,e.y/16,.95,1.94,.37,.025)
   }else{
    const records=skyROM.entities[end],button=records.find(e=>e.subtype===3),door=records.find(e=>e.subtype===8);
    plate=shrineProp('switch',button.x/16,button.y/16);
    flameProps.floorSwitch(plate);
    gate=shrineProp('door',door.x/16,door.y/16,{turn:pi/2,w:1.04});
    if(sky.X()>=door.x-8)state().opened=true;
    plate.setOpen(+!!state().opened);gate.setOpen(+!!state().opened)
   }
   return true
  }
  if(!activeVisit())return false;
  if(room===cellar){
   state().opened=state().ladder=true;
   for(const e of G.doors)shrineProp('door',e.x/16,e.y/16);
   return true
  }
  if(state().ladder)stairModel();
  for(const e of G.guards){
   if(dungeon.sanctuary?.four&&e.script==='GuardEntry2')continue;
   if(e.subtype!==21)continue;
   const p=soldier(e);
   if(e.script){
    const yaw=pi-e.direction*pi/4;
    journeyLocks.push(p);p.rotation.y=yaw;
    npc(p,function*(){
     face(p,hero);yield* sky.say('Guard',e.msg);p.rotation.y=yaw
    });
    continue
   }
   const g={p,x:e.x,y:e.y,path:G.paths[e.type].words,pc:0,loop:0,phase:Math.floor(Math.random()*256)};
   next(g);patrols.push(g)
  }
  grace=60;
  return true
 }

 // NPC movement commands in npcUtils.c. Command 7 marks the loop origin.
 function next(g){
  while(true){
   const v=g.path[g.pc++],op=v&255;
   if(op===0){g.pc=g.loop;continue}
   if(op===7){g.loop=g.pc;continue}
   if(op===4){g.speed=g.path[g.pc++]/256;continue}
   if(op===5){g.face=v>>>8;g.p.rotation.y=pi-g.face*pi/2;continue}
   if(op===2){g.wait=g.path[g.pc++];return}
   if(op===1){g.tx=g.path[g.pc++];g.ty=g.path[g.pc++];return}
   throw Error('Unknown USA castle guard command '+op)
  }
 }
 function step(g){
  if(g.wait){if(!--g.wait)next(g);return}
  const dx=g.tx-g.x,dy=g.ty-g.y,d=hypot(dx,dy);
  if(d<=g.speed){g.x=g.tx;g.y=g.ty;next(g)}
  else{g.x+=g.speed*dx/d;g.y+=g.speed*dy/d}
  const x=g.x/16,z=g.y/16;
  g.p.position.set(x,groundHeight(x,z)+.04,z)
 }
 function alert(g){
  if(reading||sequence)return;
  reading=true;face(g.p,hero);
  begin((function*(){
   stopRoll();dest=null;
   yield {...wait(30),exclamation:true};
   yield* sky.say('Guard',G.guards.find(e=>e.script==='GuardGarden7').msg);
   const e=G.caught;
   yield* sky.go(e.to,e.tx,e.ty,e.layer,e.direction);
   yield* sky.say('Guard',G.guards.find(e=>e.script==='GuardGarden8').msg);
   // The USA spawn is on the first blocked pixel of the southern hedge.
   // Move one pixel into the lane after the arrival message.
   if(!validAtHero())yield motion(hero,[e.tx,e.ty-1],1);
   journeyGoal()
  })())
 }
 function validAtHero(){return sanctuary.valid(hero.position.x,hero.position.z)}
 function sight(){
  const x=sky.X(),y=sky.Y(),u=Math.max(0,Math.min(W*16-240,x-120)),v=Math.max(0,Math.min(H*16-160,y-80));
  for(const g of patrols){
   step(g);
   if(grace||g.x<u-8||g.x>u+248||g.y<v||g.y>v+184)continue;
   if(abs(x-g.x)<12&&abs(y-g.y)<12){alert(g);return}
   if((g.phase++&3)===0){
    const angle=(8*g.face+G.sight[(g.phase>>2)&7])*pi/16;
    rays.push({g,x:g.x,y:g.y,dx:8*sin(angle),dy:-8*cos(angle),life:18})
   }
  }
  if(grace)grace--;
  for(let i=rays.length-1;i>=0;i--){
   const s=rays[i];
   s.x+=s.dx;s.y+=s.dy;
   const c=groundCodes[(s.y>>4)*W+(s.x>>4)];
   const blocked=s.x<0||s.y<0||s.x>=16*W||s.y>=16*H||
    (c<16?c&(8>>(((s.x>>3)&1)+2*((s.y>>3)&1))):
     cartridge.masks[G.sightCollision[c-16]??1][s.y&15]&(1<<(s.x&15)));
   if(blocked||!--s.life){rays.splice(i,1);continue}
   if(abs(s.x-x)<G.sightBox[6]+5&&abs(s.y-y)<G.sightBox[7]+5){alert(s.g);return}
  }
 }
 function open(x,z){
  if(room===end&&!state().opened&&x>=13&&z>=5&&z<6)return false
 }
 function update(dt){
  if(sequence)return;
  if(room===end&&!state().opened&&abs(sky.X()-plate.position.x*16)<8&&abs(sky.Y()-plate.position.z*16)<8){
   state().opened=true;plate.setOpen(1);sound(3);
   begin((function*(){yield {duration:.32,step:t=>gate.setOpen(t)};journeyGoal()})());
   return true
  }
  if(room!==garden||!activeVisit())return;
  reveal();
  accumulator+=dt*60;
  while(accumulator>=1&&!sequence){accumulator--;sight()}
  return !!sequence
 }
 function objective(){
  const back=dungeon.sanctuary.triple&&!dungeon.palace?.wind;
  if(room===start)return back?'Climb the ladder to the garden':'Follow the passage north, then east';
  return back?'Go west to the garden ladder':state().opened?'Take the eastern passage to the cellar':'Step on the switch by the gate'
 }
 return {here,reset,tiles,valid,allow,contact,populate,open,update,objective}
})();
