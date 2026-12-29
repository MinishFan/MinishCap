'use strict';
// Hyrule Town Minish caves. The hitbox manager opens property 8, the
// FightManager owns its enemies, the room flag reveals the big chest.
const dropletsCaves=(()=>{
 const records=townRoomsData.entities;
 const trials={h98_3:'bracelets',h98_16:'flippers'};
 let doors=[],reveal;
 const state=(id=room)=>dungeon.town?.trials?.[id];
 function cleared(id=room){
  const item=trials[id];
  return !item||!!(state(id)?.cleared||dungeon.town?.[item]||
   dungeon.road.caveChests?.[townRoomsData.tileEntities[id][0].addr])
 }
 function blocked(x,z){
  const u=x*16,v=z*16;
  if(room==='h98_1')return u>=336&&v>=112&&v<160&&!cleared('h98_3');
  if(!trials[room]||cleared())return false;
  if(room==='h98_3'&&u<48&&v>=112&&v<160)return true;
  return !!state()?.active&&v>=(room==='h98_3'?192:176)
 }
 function gates(){
  // Door type 18 drops behind Link. The paired side door leads to the
  // upper ledge, so the lower route remains independent of this switch.
  for(const [o,e] of doors){
   const closed=e.type===18?state()?.active:!cleared('h98_3');
   o.setOpen(closed?0:1)
  }
 }
 function start(){
  const s=dungeon.town,tr=(s.trials??={})[room]??={};
  tr.active=true;
  const gate=records[room].find(e=>e.kind==='object'&&e.subtype===8&&e.type===18);
  roadStart=[gate.x,136];
  const p=hero.position;
  if(blocked(p.x,p.z)||!townRoute.open(p.x,p.z))placeAt(hero,...roadStart);
  gates();
  const rows=records[room].filter(e=>e.kind==='enemy'&&e.conditional);
  if(room==='h98_16')windCombat.caveEnemies(rows);
  else roadEnemies.spawn(rows,true);
  soundtrack.cue(soundtrack.fight)
 }
 function populate(chests){
  doors=[];reveal=chests;
  // The schoolyard enemy list has one free-roaming Scissors Beetle.
  // Unlike the trial below the library it has no encounter shutter.
  if(room==='h12_0'||room==='h17_2')windCombat.caveEnemies(records[room]);
  if(room==='h98_1'||trials[room]){
   for(const e of records[room])if(e.kind==='object'&&e.subtype===8){
    const o=shrineProp('door',e.x/16,e.y/16,{w:1.55,h:1.65,d:.67,turn:e.type===18?0:pi/2});
    o.userData.rom=e.addr;doors.push([o,e])
   }
   gates();
   if(!cleared()&&state()?.active)start()
  }
  if(['h98_0','h98_2','h98_19','h98_20','h17_4'].includes(room)){
   const enemies=records[room].filter(e=>e.kind==='enemy'&&[16,17,50].includes(e.subtype));
   roadEnemies.spawn(enemies)
  }
 }
 function update(dt){
  if(windCombat.lakeCave()&&windCombat.update(dt))return true;
  if(!trials[room]||cleared()||sequence)return false;
  if(!state()?.active){
   const r=records[room].find(e=>e.kind==='manager'&&e.subtype===30);
   const u=hero.position.x*16-r.x,v=hero.position.z*16-r.y;
   if(u>=0&&u<(r.type2&65535)&&v>=0&&v<(r.type2>>>16)){
    start();sound('block');journeyGoal();return true
   }
  }else if(!roadEnemies.enemies.some(e=>e.hp)&&!windCombat.targets.some(e=>e.hp)){
   const s=state();s.active=false;s.cleared=true;
   gates();reveal();sound(3);soundtrack.cue(soundtrack.track(room));
   const chest=townRoomsData.tileEntities[room][0];
   burst('chip',chest.paramC/16,.44+groundHeight(chest.paramC/16,chest.paramD/16),chest.paramD/16,.7);
   journeyGoal();return true
  }
  return false
 }
 return {populate,blocked,cleared,update}
})();
