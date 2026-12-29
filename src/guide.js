'use strict';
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
  arrow.style.left=(box.left-28)+'px';arrow.style.top=(box.top+box.height/2)+'px';
  arrow.style.transform='translate(-50%,-50%) rotate(-90deg)';
  arrow.hidden=false;return
 }
 if(!target||!Number.isFinite(target[0])||!Number.isFinite(target[1]))return;
 const [x,z]=[target[0]/16,target[1]/16],p=hero.position;
 // Let the interaction prompt take over when Link reaches the target.
 if(near&&hypot(near.position.x-x,near.position.z-z)<1.6)return;
 // Keep the tip close to the floor when tracing a formation. At the
 // actor height it appears a row above the required panel.
 const floor=!sanctuary.clone&&(dungeon.sanctuary?.lit?.length||
  landTypes?.[Math.floor(z)*W+Math.floor(x)]===789||
  room==='sanctuary'&&(stage===72||stage===73));
 const height=floor?.22:1.85;
 const [sx,sy]=project(x,groundHeight(x,z)+height,z);
 const [px,py]=project(p.x,p.y+height,p.z);
 const [left,top,angle]=guidePlacement(sx,sy-22,px,py-22,innerWidth,innerHeight);
 const arrow=$('guideArrow');
 arrow.style.left=left+'px';arrow.style.top=top+'px';
 arrow.style.transform='translate(-50%,-50%) rotate('+angle+'rad)';
 arrow.hidden=false
}
