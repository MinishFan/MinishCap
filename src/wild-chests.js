'use strict';
// LoadSmallChestTile registers all three on the bottom layer. In Castor
// Wilds the KINSTONE_5B check enables special warp 17, not the chest.
const wildChests={
 populate(){
  for(const record of wildROM.tileEntities[room]||[]){
   if(record.type!==2)continue;
   bombCaves.chestTile(record);
   const {obj,open}=bombCaves.spawnChest(record);
   obj.userData.box=true;
   if(open)continue;
   const take=obj.userData.talk;
   // The general NPC interaction turns both participants to face each
   // other. Keep the lid on its north hinge when Link opens the chest.
   const openLid=()=>{obj.rotation.y=0;return take()};
   Object.defineProperty(obj.userData,'talk',{
    configurable:true,
    get:()=>tiny?undefined:openLid
   })
  }
 }
};
