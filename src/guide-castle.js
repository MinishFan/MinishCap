'use strict';
// Local USA pixels. A target can be an object to hit or a place to stand.
// Never change the quest, puzzle state, tap destination or camera here.
// Either end of a horizontal formation can belong to a copy. Measure
// each turn from the rightmost Link, then mark the player's own lane.
function guideRowOffset(){
 return 16*Math.max(0,...sanctuary.clones.map(c=>c.dx))
}
function guideEmptyQuiver(){
 return dungeon.wind?.arrows===0&&!windCombat.arrows.length
}
// Eye hitboxes move with Vaati. The matching split panels always use the
// original eight offsets, without the height adjustment used for shooting.
function guideTransfigured(m){
 if(!m||m.dead)return;
 if(vaatiBoss.shocked())return {target:[sky.X(),sky.Y()],hint:'Wait for the shock to fade'};
 if(m.stun)return {target:[m.x,m.y],hint:'Strike Vaati’s exposed eye'};
 if(vaatiBoss.eyesClosed(m))return {target:[m.x,m.y],hint:'Wait for Vaati’s eyes to open'};
 if((m.revealed&m.mask)!==m.mask&&guideEmptyQuiver()){
  const x=sky.X(),y=sky.Y();
  const arrows=itemDrops.loose.filter(p=>p.id===94).map(p=>[p.actor.position.x*16,p.actor.position.z*16]);
  const targets=arrows.length?arrows:m.patches.map(p=>[p.x,p.y]);
  if(!targets.length)return {target:[x,y],hint:'Dodge until dark patches land'};
  const distance=([u,v])=>(x-u)**2+(y-v)**2;
  const target=targets.reduce((a,b)=>distance(a)<=distance(b)?a:b);
  return {target,hint:arrows.length?'Pick up the arrows':'Slash dark patches to find arrows'}
 }
 const [first,dx,dy,facing]=({240:[4,0,1,'north'],195:[6,-1,0,'east'],15:[0,0,-1,'south'],60:[2,1,0,'west']})[m.mask];
 const pads=[],snap=t=>Math.sign(t)*(abs(t)>20?24:8);
 for(let j=0;j<4;j++){
  const i=(first+j)%8;
  if(!(m.revealed&(1<<i))){
   const [u,v]=vaatiBoss.eyeOffset(i);
   return {target:[m.x+u,m.y+v],hint:'Shoot the marked eye • V'}
  }
  const [a,b]=vaatiBossROM.transfigured.eyes[i];
  pads.push([176+snap(a),160+snap(b)])
 }
 const tile=([u,v])=>(u>>4)+(v>>4)*W;
 const required=pads.map(tile),copies=sanctuary.clones;
 if(copies.length!==3){
  const covered=m.patches.find(p=>required.includes(p.index));
  if(covered)return {target:[covered.x,covered.y],hint:'Slash to uncover the panel'};
  const lit=dungeon.sanctuary?.lit||[];
  if(lit.some(i=>!required.includes(i)))return {target:pads[0],hint:'Release Space and start here'};
  if(lit[0]===required.at(-1))pads.reverse();
  return {target:pads.find(p=>!lit.includes(tile(p))),hint:roadItems.splitReady?
   'Hold Space and follow the panels':'Hold Space to charge on the panel'}
 }
 // The last selected panel belongs to Link, including in reverse order.
 const c=copies[0],last=required.indexOf(c.tile-c.dx-W*c.dz);
 if(last<0||copies.some(p=>!required.includes(p.tile)))
  return {target:pads[0],hint:'Roll to dismiss the copies'};
 // On the southern leg a full sword's reach can push a copy outside
 // the arena. Close the gap or hold formation until Vaati turns.
 const [u,v]=vaatiBoss.eyeOffset((first+last)%8);
 const fits=(x,y)=>x>=4&&y>=4&&x<=W*16-4&&y<=H*16-4;
 for(let gap=24;gap>=8;gap-=4){
  const x=m.x+u+gap*dx,y=m.y+v+gap*dy;
  if(fits(x,y)&&copies.every(p=>fits(x+16*p.dx,y+16*p.dz)))
   return {target:[x,y],hint:vaatiBoss.redReady(m)?
    'Face '+facing+' and strike all four eyes':'Hold formation until the eyes open'}
 }
 return {target:[sky.X(),sky.Y()],hint:'Wait for Vaati to leave the wall'}
}
function guideCastleFireRow(){
 const s=dungeon.dark;
 if(!s||s.escape||stage>=186)return;
 const block=s.puzzles?.blocks?.['1_193'],x=sky.X(),y=sky.Y();
 if(y>=200||block?.[1]>=15){
  const lane=x<196&&y>=196&&y<208;
  return {target:lane?[200,200]:[240,236],hint:'Go east to the lower doorway'}
 }
 const copies=sanctuary.clones;
 if(copies.length!==3)return {hint:roadItems.splitReady?
  'Hold Shift and cross as the flames pass 12 o’clock':'Hold Space on the left panel to charge the sword'};
 const offset=guideRowOffset(),right=x+offset;
 const run='Hold Shift and follow the bends around the fire bar';
 if(y<98)return {target:[216-offset,102],hint:run};
 if(y<128&&right>94)return {target:[84-offset,102],hint:run};
 // Walkers can arrive as the flames sweep from four to eight o'clock.
 // The outside corner is beyond the tip's reach for the entire sweep.
 const phase=darkEnemies.firebars[0]?.phase;
 const wait=right<96&&phase>=352&&phase<704;
 if(y<164||wait)return {target:[84-offset,172],hint:
  y>=164?'Wait at the corner until the flames pass':run};
 return {target:[152-offset,block?184:168],hint:block?
  'Push the block south once more':'Line up above the block and push south twice'}
}
function guideCastle(){
 const r=darkROM.rooms[room],s=dungeon.dark;
 if(!r||!s||stage>=186)return null;
 const x=sky.X(),y=sky.Y(),f=darkCastle.flag,n=r.no;
 const north=[136,3],south=[136,r.h-3],west=[3,104],east=[269,104];
 if(s.escape)return ({h136_0:[264,216],h136_55:x>320&&x<496&&y<105?[408,3]:[88,3],h136_53:y>80?[88,72]:[269,72],
  h136_28:x<128?[136,72]:north,h137_1:[136,64]})[room]||null;
 const prison=f(113),loop=f(101),blue=f(72),red=f(139);
 const nw=f(62),ne=f(63),sw=f(64),se=f(65),upper=nw&&ne,lower=sw&&se;
 const big=s.bigKey||f(85),p=s.puzzles||{},blocks=p.blocks||{};
 const point=e=>e?[e.x,e.y]:null;
 const warp=to=>point(darkROM.warps[room]?.find(e=>e.to==='h136_'+to&&f(e.flag)));
 const person=name=>point(darkROM.entities[room].find(e=>e.script===name));
 const lit=dungeon.sanctuary?.lit||[],copies=sanctuary.clones;
 const tile=([u,v])=>(u>>4)+(v>>4)*W;
 // Show the next unlit panel. Link occupies the last panel selected, so
 // shift the destination with him when a formation is made in reverse.
 function split(pads,finish,detours){
  if(copies.length!==3){
   const next=pads.find(a=>!lit.includes(tile(a)));
   if(!next||!detours||!lit.length||!lit.every((v,i)=>tile(pads[i])===v))return next;
   // The ring and square puzzles have intervening panels that would
   // consume a clone. Go around them along a safe row or column.
   const from=pads[lit.length-1], [axis,lane]=detours[lit.length-1];
   if(n===23&&lit.length===2&&x<160&&y>236)return [152,232];
   const across=1-axis,pos=[x,y];
   if(abs(pos[across]-next[across])<4)return next;
   const atStart=abs(pos[across]-from[across])<=9&&abs(pos[axis]-lane)>4;
   const turn=[...(atStart?from:next)];
   turn[axis]=lane;
   if(n===23&&lit.length===2&&atStart)turn[1]=232;
   return turn
  }
  const c=copies[0],last=pads.at(-1);
  const u=(c.tile%W-c.dx)*16+8,v=(Math.floor(c.tile/W)-c.dz)*16+8;
  return [finish[0]+u-last[0],finish[1]+v-last[1]]
 }
 function row(u,v,step=16){return [0,1,2,3].map(i=>[u+i*step,v])}
 function closest(list){
  let best,d=Infinity;
  for(const a of list){
   const distance=(x-a.x)**2+(y-a.y)**2;
   if(distance<d){best=a;d=distance}
  }
  return point(best)
 }
 if(vaatiBoss.here()){
  const v=s.vaati,m=v?.body;
  if(room==='h137_0')return [120,104];
  if(room==='h136_6'&&v?.returned)return [168,40];
  if(!m||m.dead)return null;
  // The binding orb follows Link until he breaks out. Movement toward
  // the boss is impossible during that brief struggle.
  if(vaatiBoss.busy())return [x,y];
  if(m.form===1){
   const spell=m.shots.find(p=>p.type==='magic');
   if(spell)return point(spell);
   if(m.guardsLocked)return m.chargingMagic?point(m):[x,y];
   const dark=m.guards.filter(e=>e.dark);
   return closest(dark.length?dark:m.guards)||point(m)
  }
  if(m.form===2)return guideTransfigured(m).target;
  if(m.stun)return point(m);
  if(r.area===138)return m.inner.won?[152,211]:point(m.inner.eyes[0]);
  const flipped=m.flipped.findIndex(Boolean);
  if(tiny&&flipped>=0)return [m.hands[flipped].x,m.hands[flipped].y+2];
  if(tiny||flipped>=0)return point(vaatiBoss.portalStone);
  if(m.arms){
   const arms=m.hands.filter((_,i)=>m.arms&(1<<i));
   const exposed=arms.filter(vaatiBoss.exposedHand);
   return closest(exposed)||closest(arms.filter(a=>a.time>=30))||[x,y]
  }
  return split(row(152,168),[200,168])
 }
 if(darkEnemies.fighting()){
  const living=darkEnemies.actors.filter(a=>a.owner&&a.hp);
  const visible=living.filter(a=>a.o.visible);
  if(living.length)return closest((visible.length?visible:living).map(a=>({x:a.p.x*16,y:a.p.z*16})));
  // The gates rise a few ticks after the last defeat.
  if(n===6)return [168,40]
 }
 // Only advance along a known solution if every visited tile agrees.
 function board(u,v,steps,reset){
  const q=p.paint;
  if(!q)return [u,v];
  if(q.wait)return n===36?[269,88]:[200,205];
  if(q.failed)return reset;
  for(let i=0;i<q.visited.length;i++){
   if(q.visited[i]!==tile([u,v])||!steps[i])return reset;
   const k=steps[i];
   u+=k==='d'?16:k==='a'?-16:0;v+=k==='s'?16:k==='w'?-16:0
  }
  return [u,v]
 }
 if(r.area===141)return !f(124)?[136,248]:y>204?[136,200]:[136,24];
 if(r.area===137)switch(n){
  case 1:return !f(148)?person('GuardStone1'):!f(147)?person('MinishterPothoStone'):
   !f(149)?person('GuardStone2'):[136,429];
  case 2:return [136,200];
  case 3:return y<250?[136,260]:y<468?[136,468]:y<550?[104,568]:[104,621];
  case 4:return y<160?[56,92]:[104,317];
  case 5:return sw?[269,248]:[120,216];
  case 6:
   if(x>552&&!f(130))return [552,216];
   if(x>264&&!f(131))return [264,216];
   if(f(141)&&!sw)return [3,248];
   return sw&&x<264?[136,200]:[408,200];
  case 7:return y<116?[120,116]:y<520?[200,536]:y<585?[200,600]:[3,664]
 }
 if(r.area!==136)return null;
 switch(n){
  // Prison. The centre alcove of room 55 is separate from the upper stairs.
  case 28:return [3,72];
  case 53:return !prison?[88,3]:f(106)?[88,205]:[88,152];
  case 51:
   if(tiny)return [136,88];
   if(prison)return [88,317];
   if(blocks['2_207']?.[1]>=15)return [88,3];
   return split([[56,168],[72,168],[72,184],[56,184]],[56,blocks['2_207']?200:184]);
  case 48:return prison?[88,205]:tiny?[72,204]:f(102)?[269,136]:[232,136];
  case 49:return tiny?[3,136]:prison?north:[72,72];
  case 56:return tiny?[269,88]:[88,24];
  case 57:
   if(tiny)return [136,56];
   if(!f(129))return [168,40];
   if(prison)return y<140?[320,168]:[3,168];
   if(x<222&&y<140)return [128,168];
   return x<290&&y>=140?[320,152]:person('KingDaltusStone');
  case 58:return [72,3];
  case 55:
   if(x>320&&x<496&&y<105)return [408,3];
   if(x>496)return [728,3];
   return f(107)?[264,216]:[408,152];
  // The first-floor circuit and the passages beneath the throne.
  case 0:
   if(red&&(big||!blue||upper&&!lower))return warp(20);
   if(blue)return warp(10);
   return loop||f(61)?[552,216]:[408,3];
  case 41:return loop?south:[3,72];
  case 40:return [152,3];
  case 38:return f(98)?north:split([[88,168],[120,168],[168,168],[200,168]],[200,168]);
  case 35:return [269,72];
  case 36:return f(96)?[269,88]:board(120,136,'dwwdssdwwwawasawwdddsd',[72,120]);
  case 37:return [184,205];
  case 39:{
   if(loop)return [120,317];
   if(f(100))return [120,216];
   if(copies.length!==3)return split([[56,56],[72,56],[152,56],[168,56]]);
   // The pairs must clear each row of stones before turning sideways.
   const offset=guideRowOffset(),right=x+offset;
   if(y<100)return [184-offset,right<181?56:104];
   if(y<132)return [168-offset,right>171?104:136];
   if(y<164)return [200-offset,right<197?136:168];
   return [168-offset,right>171?168:200]
  }
  case 42:return [3,72];
  case 54:return [184,3];
  case 52:return f(105)?north:split([[104,216],[104,248],[152,232],[152,264]],
   [152,152],[[0,88],[0,136],[0,168]]);
  case 50:return f(103)?[3,136]:[40,136];
  case 47:case 34:return n===47?[136,104]:north;
  case 31:return !f(94)?[136,136]:!f(95)?[269,136]:f(111)||f(112)?[136,72]:[104,72];
  case 45:return [269,152];
  case 46:return [184,56];
  case 32:return x<136?(f(95)?[3,136]:[80,40]):[269,88];
  case 33:case 30:case 43:case 44:return [104,56];
  case 18:return guideCastleFireRow()?.target||split(row(168,56));
  // First reach the red warp, then the blue warp to wake the tower guards.
  case 23:return f(88)?north:split([[120,248],[152,248],[168,296],[104,296]],
   [104,152],[[1,232],[0,184],[1,312]]);
  case 20:
   if(big)return f(85)?north:[136,40];
   if(!red)return [136,104];
   if(blue&&(!upper||lower))return warp(0);
   return !blue||se?west:east;
  case 19:return !blue?north:sw?east:south;
  case 17:
   if(darkCastle.layer()===2)return f(78)&&f(79)?[208,112]:f(78)?[208,32]:[64,32];
   if(f(78)&&f(79))return north;
   if(palaceMotion.supported(x/16,y/16))return [f(78)?208:64,104];
   return f(81)?[136,192]:[136,168];
  case 14:return blue&&!nw?north:east;
  case 15:return !blue||upper?north:nw?east:west;
  case 10:return !blue?[168,104]:big||upper&&!lower?warp(0):upper?north:south;
  case 8:
   if(nw)return south;
   if(f(128))return [3,88];
   return point(darkROM.entities[room].find(e=>e.subtype===35&&!f(e.pointer>>>16)));
  case 7:
   if(!nw&&f(66))return [104,56];
   if(!nw&&(x<176&&y<96||x<144))return [88,120];
   if(nw&&x>192)return [269,88];
   for(const i of [79,96,113])if(!blocks['1_'+i])return [184,Math.floor(i/17)*16+8];
   return nw?[269,88]:[144,120];
  case 16:return ne?west:north;
  case 12:
   if(ne)return south;
   if(f(74))return north;
   for(const i of [3,2,1,0,4,5,6,7])if(!f(0x8000+i))
    return point(darkROM.entities[room].find(e=>e.kind==='manager'&&e.subtype===35&&e.pointer>>>16===0x8000+i));
   return null;
  case 11:return ne?south:[269,88];
  case 13:return !f(75)?[136,192]:ne?[3,88]:[104,56];
  case 21:return se?west:south;
  case 24:return se?north:f(90)?[269,296]:split([[72,72],[104,72],[104,104],[72,104]],
   [120,312],[[1,56],[0,120],[1,120]]);
  case 29:return se?[3,296]:f(93)?[104,264]:[184,328];
  case 22:return sw?north:f(87)?[200,205]:board(56,88,'sdddsdsaawaasssdwddsdddwawwwdssd',[56,56]);
  case 26:return sw?[200,3]:south;
  case 25:return sw?[136,192]:[104,56];
  case 1:case 2:case 3:case 4:return f(61+n)?[168,56]:[136,120];
  case 9:
   if(big||!upper||!lower)return south;
   for(const e of darkROM.tileEntities[room])if(e.type===10&&!f(e.flag))return point(e);
   if(blocks['1_109']?.[0]<=6)return [136,40];
   return split([40,56,72,88].map(v=>[216,v]),[16*(blocks['1_109']?.[0]??9)+40,152]);
  case 5:return p.unlatched?[168,3]:split(row(120,360,32),[216,72]);
  case 6:return f(0x8003)||f(126)?[168,40]:[168,176];
  default:return null
 }
}
