'use strict';
// Preserve all original room IDs used by the earlier route. Additional
// exits replace only the partial first-vine list on Mt. Crenel's Base.
for(const table of ['rooms','tileEntities','entities','exits','seams','tileChanges'])
 Object.assign(crenelROM[table],ascentROM[table]);
Object.assign(cartridge.rooms,ascentROM.rooms);
const ascentLabels={
 summit:'Mt. Crenel Summit',cliffs:'Mt. Crenel',flameGate:'Mt. Crenel',ridge:'Mt. Crenel',
 mine:'Melari’s Mines',flames:'Cave of Flames',pm0:'The green bean',pm1:'Mineral spring',
 pm2:'Mountain rain',pm3:'Mine passage',greatFairy:'Great Fairy’s Fountain',
 rockCrack:'Minish cave',beanCave:'Minish cave'
};
for(const [id,m] of Object.entries(ascentROM.rooms)){
 const outside=m.area==='MtCrenel',dorm=id.startsWith('mine'),title=ascentLabels[id]||
   (dorm?'Melari’s Mines':id==='cc4'?'Business Scrub':'Mt. Crenel Caves');
 const area=id==='flames'?'FIRST FLOOR':dorm?'MOUNTAIN MINISH':'MOUNT CRENEL';
 roadRooms[id]=[title,area,id==='flames'?6:dorm?5:outside?3:6];
 rooms[id]=[m.area,m.index,...roadRooms[id]]
}
