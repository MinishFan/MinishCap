'use strict';
// Only adventure data crosses devices. Mode, speed, sound and input preferences stay local.
const saveFiles=(()=>{
 const format='the-minish-road',version=1,maxBytes=8*1024*1024;
 const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
 const number=Number.isFinite;
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 const points=a=>Array.isArray(a)&&a.every(p=>Array.isArray(p)&&p.length===2&&p.every(number));
 function check(ok){
  if(!ok)throw Error('This file contains incomplete or invalid game data.')
 }
 function checkpoint(s){
  check(record(s)&&count(s.stage)&&s.stage<=chapters.at(-1)[0]);
  check(typeof s.room==='string'&&Object.hasOwn(rooms,s.room));
  const [areaName,index]=rooms[s.room],[,,w,h]=source.bounds[areaName][index];
  // Transfers can land just inside the next tile. Keep fractional pixels.
  check(number(s.x)&&number(s.y)&&s.x>=-16&&s.y>=-16&&s.x<=w+16&&s.y<=h+16);
  check(record(s.goal)&&typeof s.goal.label==='string');
  for(const key of ['x','z','r'])if(key in s.goal)check(number(s.goal[key]));
  if(s.hp!==undefined)check(number(s.hp)&&s.hp>=0);
  if(s.tiny!==undefined)check(typeof s.tiny==='boolean');
  if(s.crates!=null)check(points(s.crates));
  if(s.escort!=null){
   check(record(s.escort)&&number(s.escort.x)&&number(s.escort.y));
   for(const key of ['lead','trail'])if(s.escort[key]!=null)check(points(s.escort[key]))
  }
  // Legacy replay points can predate the dungeon and separate room layers.
  if(s.dungeon===undefined)return;
  const d=s.dungeon;
  check(record(d));
  if(d.picoBloom!==undefined){
   const bloom=d.picoBloom;
   check(record(bloom)&&count(bloom.harvests)&&bloom.harvests<=3);
   if(bloom.started!==undefined)check(count(bloom.started)&&bloom.harvests<3)
  }
  if(d.town?.librariHeart!==undefined)check(typeof d.town.librariHeart==='boolean');
  for(const key of ['flags','cleared','visited','objects','road','flame','sanctuary','wild','wind','fort','town','temple','sky','dlc'])
   if(key in d)check(record(d[key]));
  if(d.dlc?.oracleHouse!==undefined){
   check(typeof d.dlc.oracleHouse==='boolean');
   if(d.dlc.oracleHouse){
    const east=d.town?.eastTenant,west=d.town?.westTenant;
    check(d.dark?.gameClear===true&&east!==west&&[east,west].every(id=>Number.isInteger(id)&&Object.hasOwn(townRent.leases,id)))
   }
  }
  if(d.sky){
   const s=d.sky;
   if(s.room!==undefined)check(sky.here(s.room));
   if(s.layer!==undefined)check(s.layer===1||s.layer===2);
   for(const name of ['visited','garden','valley','crypt','veil','cloud','chests'])if(name in s)check(record(s[name]))
  }
  const area=d.temple;
  if(area){
   if(area.room!==undefined)check(temple.here(area.room));
   if(area.layer!==undefined)check(area.layer===1||area.layer===2);
   if(area.keys!==undefined)check(count(area.keys));
   for(const flag of ['lantern','lit','map','compass','bigKey','boss','heart','water'])
    if(flag in area)check(typeof area[flag]==='boolean');
   for(const key of ['local','flags','visited','moves','battles','webs'])
    if(key in area)check(record(area[key]));
   if(area.moves)check(points(Object.values(area.moves)));
   if(area.pad)check(record(area.pad)&&temple.here(area.pad.id)&&number(area.pad.x)&&number(area.pad.z));
   const p=area.puzzle;
   if(p)check(record(p)&&temple.here(p.id)&&record(p.blocks)&&record(p.timers))
  }
  const t=d.town;
  if(t?.fusions!==undefined){
   const f=t.fusions;
   check(record(f)&&['cursor','offers','done','claimed'].every(k=>record(f[k])));
   for(const [id,n] of Object.entries(f.cursor))check(count(n)&&n<=townFusionData.partners[id]?.offers.length);
   for(const [id,n] of Object.entries(f.offers)){
    const partner=townFusionData.partners[id];
    check(count(n)&&partner&&townFusionData.events[n]);
    const entry=partner.offers[f.cursor[id]||0];
    check(n===entry||entry===255&&townFusionData.shared.includes(n))
   }
  }
  if(t?.dream!==undefined){
   const battle=t.dream;
   check(record(battle)&&count(battle.round)&&battle.round<townDreamData.schedules.length);
   check(count(battle.prize)&&battle.prize<townDreamData.chests.length);
   check(Array.isArray(battle.defeated)&&battle.defeated.every(count))
  }
  if(t?.figurines!==undefined)check(Array.isArray(t.figurines)&&t.figurines.every(n=>count(n)&&n>=1&&n<=136));
  if(t?.chestGame!=null){
   const game=t.chestGame;
   check(record(game)&&count(game.row)&&game.row<8&&count(game.prize)&&game.prize<=999)
  }
  for(const value of [d.pieces,d.rupees,d.shells,d.keys,d.road?.bombs,d.wind?.arrows])
   if(value!==undefined)check(count(value));
  if(d.pieces!==undefined)check(d.pieces<=256);
  if(d.road?.progress!==undefined)check(count(d.road.progress)&&d.road.progress<=chapters.at(-1)[0]);
  for(const map of [d.road?.broken,d.road?.crests,d.flame?.walls,d.flame?.flags,d.fort?.flags])
   if(map!==undefined)check(record(map))
 }
 function decode(text){
  let file;
  try{
   file=JSON.parse(text,(key,value)=>{
    if(key==='replay')return undefined;
    // The game merges nested room and puzzle records into existing objects.
    check(key!=='__proto__'&&key!=='constructor'&&key!=='prototype');
    if(typeof value==='number')check(number(value));
    return value
   })
  }catch{throw Error('Choose a valid JSON save exported by The Minish Road.')}
  if(file?.format!==format)throw Error('Choose a save exported by The Minish Road.');
  if(file.version!==version)throw Error('This save version is not supported by this game.');
  const {checkpoint:current,archive:a}=file;
  check(record(a)&&record(a.starts));
  checkpoint(a.furthest);
  // Replaying the opening clears only the active slot, not the high-water mark.
  if(current!==null){checkpoint(current);check(current.stage<=a.furthest.stage)}
  for(const [id,s] of Object.entries(a.starts)){
   checkpoint(s);
   check(String(s.stage)===id&&s.stage<=a.furthest.stage)
  }
  if('blasts' in a)check(record(a.blasts)&&record(a.blasts.broken)&&record(a.blasts.walls));
  if('portalSeen' in a)check(count(a.portalSeen));
  if('enemyTotal' in a)check(count(a.enemyTotal));
  if('defeats' in a){
   check(record(a.defeats));
   for(const [room,ids] of Object.entries(a.defeats))
    check(Object.hasOwn(rooms,room)&&Array.isArray(ids)&&ids.every(id=>number(id)||typeof id==='string'))
  }
  return {checkpoint:current,archive:a}
 }
 function encode(){
  if(!archive.furthest)throw Error('Reach the first checkpoint before exporting a save.');
  // Replay histories stay in this browser's IndexedDB.
  return JSON.stringify({format,version,checkpoint:lastCheckpoint,archive},(key,value)=>key==='replay'?undefined:value)
 }
 function chapter(snapshot){
  const i=chapters.findLastIndex(([id])=>id<=(snapshot?.stage??0));
  return (i+1)+' · '+chapters[i][1]
 }
 function commit(file,storage){
  // Unlike autosave, an import must surface storage errors and roll back
  // the first write if the second one fails, including on a fresh device.
  const history=JSON.stringify(file.archive),active=JSON.stringify(file.checkpoint);
  const previous=storage.getItem('minishArchive');
  storage.setItem('minishArchive',history);
  try{storage.setItem('minishChapter3',active)}
  catch(error){
   if(previous===null)storage.removeItem('minishArchive');
   else storage.setItem('minishArchive',previous);
   throw error
  }
 }
 return {encode,decode,chapter,commit,maxBytes}
})();
