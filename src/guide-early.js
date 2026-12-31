'use strict';
// Return the next actionable target in room-local USA pixels. Undefined
// delegates to the current quest or the dungeon-specific guide.
function guideEarly(){
 const x=hero.position.x*16,y=hero.position.z*16;
 if(stage===18&&room==='castleHall'){
  // The gallery's middle is walled off. Stay with the aisle Link chose.
  const aisle=x<=248?88:408;
  if(y<90&&abs(x-248)<24)return [248,104];
  if(y<402)return [aisle,abs(x-aisle)>22?104:424];
  if(abs(x-248)>12)return [248,424];
  return [248,524]
 }
 if(stage===21&&room==='field'&&x<=600&&groundCodes[W*6+37]===29)
  return [600,104];
 if(earlyRoadStage[room]===stage){
  // Follow the bends in both roads. A direct diagonal from the
  // starting bridge points through the trees above the junction.
  if(room==='castleNorth'){
   if(y<448&&x>620)return [584,408];
   if(x<694&&y<678)return [584,696];
   if(x<710)return [728,696]
  }
  if(room==='ranch'){
   if(y<710)return [152,728];
   if(x<268)return [312,728]
  }
  return earlyRoadObjective().slice(1)
 }
 if(flames.here())return guideFlames(x,y);
 if(room==='summit'||room==='cc1'){
  const target=crenelBoulders.target();
  if(target)return target
 }
 const r=dungeon.road;
 const unpushed=([u,v])=>!r.pushes?.cells.some(([from])=>from===(v>>4)*W+(u>>4));
 if(room==='cc6'){
  if(!r.broken['cc6:113'])return [136,120];
  return [[136,104],[120,88]].find(unpushed)||[56,189]
 }
 if(room==='cc0'&&x<470){
  // Every small block locks after one push. Open the right-hand bend
  // before moving the last stone west into the space left by the first.
  if(y>=320)return [88,476];
  return [[280,216],[200,264],[168,248],[168,232],[168,296],[104,280],[120,312],
   [152,296],[152,312],[136,312]].find(unpushed)||[88,476]
 }
 if(room==='castleNorth'&&dungeon.wild?.ambush&&!dungeon.wild.reunion){
  const enemy=roadEnemies.enemies.find(e=>e.hp);
  if(enemy)return [enemy.position.x*16,enemy.position.z*16]
 }
 if(room==='sanctuary'){
  const s=dungeon.sanctuary;
  if(s?.infused&&!s.door){
   const first=(s.lit?.[0]%W)*16+8,twin=sanctuary.clone;
   if(twin)return abs(twin.dx)===4?[twin.dx<0?264:200,552]:[200,520];
   if(s.lit?.length){
    if(!s.cloned)return [first===216?248:216,184];
    return [first===200?264:200,520]
   }
  }
 }
}

function guideFlames(x,y){
 const s=dungeon.flame,f=s.flags;
 const point=o=>o&&[o.position.x*16,o.position.z*16];
 const find=(kind,test)=>flames.props.find(o=>o.kind===kind&&o.visible&&(!test||test(o)));
 const cart=()=>point(find('cart'));
 const enemy=id=>guideOpponent(flameEnemies.enemies,e=>e.id===id&&e.actor.visible);
 // A carried Rollobite must be thrown into the next empty hole. Once
 // the floor is complete follow the live pillar all the way to its socket.
 function plug(px,py,u,v){
  if(heldStone?.o.kind==='roller'||find('roller',o=>o.suction?.attached))return [px,py];
  const free=o=>!o.plug&&!o.moving;
  const roller=find('roller',o=>free(o)&&o.record.x===u&&o.record.y===v)||find('roller',free);
  return point(roller)||[px,py]
 }
 switch(room){
  case 'f22':if(s.walls[52])return [120,4];break;
  case 'f21':if(!f[49])return enemy(30);break;
  case 'f7':if(!f[34])return enemy(32);break;
  case 'f6':
   if(!tiny&&y>=128)return s.firstKey?cart():s.walls[31]?[4,200]:[40,200];
   break;
  case 'f8':
   if(f[36])return [184,4];
   if(f[37])return s.firstKey?[312,56]:[136,72];
   if(y>192){
    if(!s.filled['f8.467'])return plug(120,328,104,328);
    if(!s.filled['f8.376'])return plug(136,264,104,296);
    if(!s.filled['f8.282'])return plug(104,200,120,232)
   }
   if(!s.blocks['f8.107'])return (x<240||y>192)&&!flames.flying?[184,152]:[248,72];
   return point(find('pillar'));
  case 'f1':
   if(!s.cane&&flames.inCaneArena()&&!f[22]){
    const target=enemy(11);
    if(target)return target;
    // Landing precedes the first enemy update. The USA wave is ordered
    // by arrival time, so follow the next spawn until a survivor is visible.
    const next=flameROM.waves.f1.find(e=>e.subtype===11&&!enemyLife.defeated(e));
    if(next)return [next.x,next.y]
   }
   if(s.cane&&!flames.inCaneArena())return point(find('pillar'))||(!s.chests[24]?[264,56]:cart());
   break;
  case 'f0':
   if(!f[21])return y>=192?[104,216]:x>184?[192,112]:[136,152];
   if(!f[20]&&!s.keys)return [136,268];
   break;
  case 'f16':
   // The optional west ledge drops behind a pushable block.
   if(y>=272&&y<304&&x>=448&&x<496&&!s.blocks['f16.745'])return [504,280];
   break;
  case 'f17':
   if(f[46])return [392,4];
   if(f[47])return point(find('lever'));
   for(const [i,u,v] of [[454,520,168],[455,536,104],[456,552,136],[457,520,120]])
    if(!s.filled['f17.'+i])return plug(16*(i%W)+8,168,u,v);
   return point(find('pillar'));
  case 'f20':
   if(x<200&&y<74)return [216,62];
   if(y<95||x>225&&!flames.flying)return [216,104];
   return y<192?[136,186]:[4,200];
  case 'f23':
   // Return from the southwest Kinstone via the Cane hole, then the current.
   if(x<140&&y>352)return flames.flying?[168,328]:[72,376];
   if(f[54])return [168,4];
   if(s.big)return [168,40];
   if(s.visited.f20&&(x>560||y>=300||x>=176&&x<256&&y>=138)){
    // Switch to the next current inside the 0.68-tile refill radius.
    // The final leg turns north over the elevated Big Key platform.
    if(x>560&&y<105)return [616,77];
    if(x>560&&y<130&&!flames.flying)return [616,120];
    if(x>594||x>500&&y<334)return [584,344];
    if(x>426)return [416,376];
    if(x>306)return [296,408];
    if(x>226&&y>340)return [216,392];
    if(y>338)return [168,328];
    return [224,168]
   }
   break;
  case 'gleerok':{
   const boss=gleerok.state;
   if(s.boss||!boss)break;
   // The fallen neck only connects one bank to the heart. Point at that
   // bank first, and back at the same bank while the bridge retracts.
   if(boss.mode==='open'||boss.mode==='sink'){
    if(boss.mode==='open'&&!boss.broken&&gleerok.safe(x/16,y/16))
     return [boss.x*16,boss.z*16-8];
    const side=boss.turn/8;
    return [boss.x*16+[0,96,0,-96][side],boss.z*16+[-96,0,96,0][side]]
   }
   return [boss.x*16,boss.z*16]
  }
 }
}
