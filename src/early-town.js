'use strict';
// TABIDACHI before the Gust Jar. This roster is separate from the
// festival guests and from the later Eastern Hills construction crew.
function earlyTownRoadblock(){
 const repairs=sanctuaryROM.repairs;
 if(dungeon.jar||!repairs[room])return;
 if(room==='castleNorth'){
  roadTiles(repairs.tiles);
  for(const tile of repairs.tiles){
   const x=tile.x+.5,z=tile.y+.5,h=groundHeight(x,z);
   if(tile.type===0x4072){
    if(landTypes[(tile.y-1)*W+tile.x]===tile.type)continue;
    for(const dx of [-.32,.32]){
     for(const dz of [-.27,1.27])roadModel('WoodFenceSingle',x+dx,z+dz,.21,.9,.21,h-.03);
     roadModel('WoodFenceSingle',x+dx,z-.43,.16,1.86,.16,h+.51).rotation.x=pi/2
    }
    for(let i=0;i<4;i++)roadModel('WoodFenceSingle',x-.46,z+.04+i*.31,.26,.92,.26,h+.69).rotation.z=-pi/2
   }else{
    const turn=(tile.type-467)*1.59;
    roadModel('ObjRock',x,z,.98,.79,.96,h-.04,turn);
    for(const sign of [-1,1])roadModel('ObjRock',x+.37*sign,z+.32,.31,.25,.3,h-.03,turn+sign)
   }
  }
 }
 for(const e of repairs[room]){
  const guard=e.subtype===8,master=e.subtype===41;
  const model=master?'MasterSmith':['FestivalTown4','FestivalBrocco','FestivalTown6','FestivalTraveler9'][e.type];
  const p=guard?soldier(e):actor(master?'Mutoh':'Carpenter',model,e.x,e.y,master?1.62:1.55);
  p.userData.script=e.script;p.userData.rom=e.addr;
  journeyLocks.push(p);
  npc(p,function*(){
   face(p,hero);
   yield* textPages(p.userData.name,...e.dialogue);
   if(e.subtype===42)yield wait(15);
   if(!guard)p.rotation.y=0
  })
 }
}
