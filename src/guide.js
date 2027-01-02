'use strict';
function guideChuchu(){
 if(room==='dBoss')return shrineFight.enemies.find(e=>e.kind==='Chuchu'&&e.hp>0);
 if(room==='h96_16'&&templeEnemies.blue?.hp>0)return templeEnemies.blue
}
// These cues change faster than quest milestones. Read the room directly
// so that a new opening never causes an autosave or advances the chapter.
function guideBossHint(){
 switch(room){
  case 'h136_18':return guideCastleFireRow()?.hint;
  case 'h140_0':return guideTransfigured(dungeon.dark?.vaati?.body)?.hint;
  case 'h136_6':
   if(vaatiBoss.here())return vaatiBoss.objective();
   break;
  case 'h139_0':
  case 'h138_0':
  case 'h138_1':
   return vaatiBoss.objective();
  case 'd0':{
   if(dungeon.miniboss)break;
   const worm=shrineFight.enemies.find(e=>e.hp>0);
   if(!worm)break;
   if(worm.state==='stagger')return 'Move around to the tail';
   if(worm.state==='open')return 'Slash the exposed tail';
   if(worm.state==='closing'||worm.state==='rage')return 'Dodge until the segments turn blue';
   return 'Strike the armored head'
  }
  case 'dBoss':
  case 'h96_16':{
   const chu=guideChuchu();
   if(!chu)break;
   const mode=room==='dBoss'?chu.state:chu.mode;
   if(mode==='down')return 'Slash the fallen head';
   if(mode==='wobble'||mode==='fall')return 'Step aside as it topples';
   if(mode==='rise')return 'Back away as it gets up';
   if(mode==='jump'||mode==='leap')return 'Move clear of the landing';
   if(chu.charge>0)return 'Keep back until the sparks fade';
   return 'Vacuum the base with the Gust Jar • F'
  }
  case 'f1':{
   if(dungeon.flame?.cane||!flames.inCaneArena())break;
   const foes=flameEnemies.enemies;
   if(foes.some(e=>e.caneAmbush&&e.hp>0&&e.spines.visible))return 'Deflect the spikes or use a bomb';
   if(foes.some(e=>e.caneAmbush&&e.hp>0&&e.state==='leap'))return 'Sidestep and strike as they land';
   break
  }
  case 'gleerok':{
   const b=gleerok.state;
   if(!b||dungeon.flame.boss)break;
   if(b.mode==='quake')return b.broken?'Dodge the falling rocks and rising lava':'Dodge the falling rocks';
   if(b.mode==='sink'||b.broken)return 'Retreat along the neck to dry ground';
   if(b.mode==='flip')return 'Wait for the neck to land';
   if(b.mode==='open')return gleerok.safe(hero.position.x,hero.position.z)?
    'Strike the exposed heart':'Walk onto the fallen neck';
   return gleerok.flippable?'Flip the shell from the side • C':'Dodge the flames until the shell cools'
  }
  case 'fort22':{
   const b=mazaal.state,s=dungeon.fort?.mazaal;
   if(!b||tiny||s?.down||s?.fall||dungeon.fort.boss)break;
   if(b.hands.some(h=>h.state==='stun'))return 'Slash the fallen bracelet';
   if(b.mode==='ray')return 'Shoot the open palm to stop the ray • V';
   if(b.hands.some(h=>h.state==='guard'))return 'Shoot the pink palm with the Bow • V';
   return 'Dodge until a palm opens'
  }
  case 'h96_14':{
   const b=templeBoss.battle,s=dungeon.temple;
   if(!b||s.boss)break;
   if(b.mode==='burn')return 'Dodge the burning Octorok';
   if(b.frozen)return s.lit?'Touch the tail with the lit Lantern':'Light the Lantern behind the tail • L';
   if(b.shots.some(p=>p.kind===0&&!p.returned))return 'Face the snout and slash the rock back';
   if(b.mode==='vacuum')return 'Move across the pull of the snout';
   if(b.mode==='charge')return 'Step out of the charge';
   return b.dark&&!s.lit?'Light the Lantern to see through the ink • L':'Watch the snout for a rock'
  }
  case 'h113_0':{
   const g=dungeon.palace?.gyorg;
   if(!g||g.phase<0)break;
   if(!(g.phase&1)&&g.mask&&g.mask!==255&&sanctuary.clones.length===2)
    return 'Line up and strike all three open eyes';
   return gyorg.objective()
  }
 }
}

// A display-only destination. All helper coordinates are local USA pixels.
// Never replace goal, which also owns automatic story triggers and saves.
function guideTarget(){
 if(!goal)return;
 if(stage===11&&zelda&&near===zelda)return [zelda.position.x*16,zelda.position.z*16];
 if(!tiny&&dungeon.fort?.ocarina&&goal.label?.startsWith('Play the Ocarina of Wind'))return 'inventory';
 if(room==='h35_0'&&stage>=128)return [120,H*16-5];
 // The Stranger's warp is a detour from Gustaf's route. Lead Link back
 // to the town crest after the rescue, before the tower visit closes it.
 if(stage===140&&!tiny){
  if(room==='h34_0'){
   const singer=people.find(o=>o.visible&&o.userData.fuser===48);
   if(singer&&!townFusion.done(15)&&townFusion.count(110))
    return [singer.position.x*16,singer.position.z*16];
   return [120,H*16-5]
  }
  if(room==='field')return townFusion.done(15)&&!dungeon.sky?.cloud?.healed?[584,264]:'inventory';
  if(room==='h48_0'&&dungeon.sky?.cloud?.healed)return [184,88]
 }
 if(stage===25&&mobs.length){
  const p=mobs[0].position;return [p.x*16,p.z*16]
 }
 if(stage<=74){const p=guideEarly();if(p!==undefined)return p}
 if(stage>=75&&stage<94){const p=guideWild();if(p!==undefined)return p}
 if(room==='castleGarden'&&dungeon.palace?.wind&&!dungeon.sanctuary?.four)
  return dungeon.sky?.garden?.ladder?[104,116]:[104,136];
 if(room==='sanctuary'&&dungeon.sanctuary?.returnGate&&dungeon.dark?.revealed){
  const lit=dungeon.sanctuary.lit,c=sanctuary.clones[0];
  if(c)return [(c.tile%W-c.dx)*16+8,552];
  const row=[184,200,264,280];
  if(lit.length&&lit[0]%W>14)row.reverse();
  return [row.find(x=>!lit.includes(32*W+(x>>4)))??row[0],520]
 }
 // Deepwood stores Link's arrival position, not a destination.
 if(isShrineRoom()||palace.here())return guideShrinePalace();
 if(fortRoute.here())return guideFort();
 if(stage>=100&&stage<128){
  const point=guideLibrary();if(point)return point
 }
 if(!goal.complete&&Number.isFinite(goal.x)&&Number.isFinite(goal.z))
  return [goal.x*16,goal.z*16];
 if(darkCastle.here())return guideCastle();
 if(temple.here())return guideTemple();
 if(sky.here())return guideSky();
 if(dungeon.temple?.water&&dungeon.sanctuary?.triple&&!dungeon.palace?.wind){
  if(room==='castleCellar')return [6,668];
  if(room==='castleGarden')return [504,540]
 }
}

// On screen the tip points down at the objective. Outside the playable
// viewport intersect the ray from Link with its edge, including diagonals.
function guidePlacement(x,y,px,py,width,height){
 const compact=width<=760||height<=530;
 const side=Math.min(32,width*.1),right=width-side;
 const top=Math.min(compact?92:136,height*.25);
 const bottom=height-Math.min(compact?108:130,height*.25);
 if(x>=side&&x<=right&&y>=top&&y<=bottom)return [x,y,0];
 const ox=Math.max(side,Math.min(right,px)),oy=Math.max(top,Math.min(bottom,py));
 const dx=x-ox,dy=y-oy;
 const tx=dx?(dx>0?right-ox:side-ox)/dx:Infinity;
 const ty=dy?(dy>0?bottom-oy:top-oy)/dy:Infinity;
 const t=Math.min(tx,ty);
 return [ox+dx*t,oy+dy*t,Math.atan2(-dx,dy)]
}
function drawGuide(){
 const target=guideTarget();
 if(target==='inventory'){
  const arrow=$('guideArrow'),box=$('journal').getBoundingClientRect?.();
  if(!box)return;
  // Point up from below when the clock or touch advice button is beside the bag.
  const beside=$('askEzlo').hidden&&$('runTimer').hidden;
  arrow.style.left=(beside?box.left-28:box.left+box.width/2)+'px';
  arrow.style.top=(beside?box.top+box.height/2:box.bottom+28)+'px';
  arrow.style.transform='translate(-50%,-50%) rotate('+(beside?-90:180)+'deg)';
  arrow.hidden=false;return
 }
 if(!target||!Number.isFinite(target[0])||!Number.isFinite(target[1]))return;
 const [x,z]=[target[0]/16,target[1]/16],p=hero.position;
 // Let the interaction prompt take over when Link reaches the target.
 if(near&&hypot(near.position.x-x,near.position.z-z)<1.6)return;
 // Keep the tip close to the floor when tracing a formation. At the
 // actor height it appears a row above the required panel.
 // Gyorg's rotating panels live on its own upper layer. Before the
 // first selection the generic room tile can still be empty sky.
 // Transfigured's ring sits on layer 2, including before the first
 // selection. Point down at the marked panel or formation's strike spot.
 const vaati=room==='h140_0'&&dungeon.dark?.vaati?.body;
 let floor;
 if(vaati)floor=vaatiBoss.shocked()||!vaatiBoss.eyesClosed(vaati)&&
  ((vaati.revealed&vaati.mask)===vaati.mask||guideEmptyQuiver());
 else if(sanctuary.clone)floor=room==='h136_18'||room==='h136_39';
 else floor=dungeon.sanctuary?.lit?.length||
  gyorg.panel(x,z)||
  landTypes?.[Math.floor(z)*W+Math.floor(x)]===789||
  room==='sanctuary'&&(stage===72||stage===73);
 // A standing Chuchu's vulnerable foot is well below its face.
 const chu=guideChuchu();
 const foot=chu&&!(chu.charge>0)&&['move','crouch','land'].includes(room==='dBoss'?chu.state:chu.mode);
 // The overturned palm already supports Link at the height of its rim.
 // Point to that surface and the southern doorway at walking height.
 const ground=groundHeight(x,z);
 const opening=room==='h139_0'&&tiny&&ground>0||
  (room==='h138_0'||room==='h138_1')&&dungeon.dark.vaati.body.inner?.won;
 const height=(floor||foot||opening) ? .22 : 1.85;
 const aimHeight=!floor&&(vaati||room==='h136_6')?vaatiBoss.guideHeight(...target):undefined;
 const [sx,sy]=project(x,ground+(aimHeight??height),z);
 const [px,py]=project(p.x,p.y+height,p.z);
 const [left,top,angle]=guidePlacement(sx,sy-22,px,py-22,innerWidth,innerHeight);
 const arrow=$('guideArrow');
 arrow.style.left=left+'px';arrow.style.top=top+'px';
 arrow.style.transform='translate(-50%,-50%) rotate('+angle+'rad)';
 arrow.hidden=false
}
