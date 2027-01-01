'use strict';
// Optional detours from the shoe quest. Keep their pickups independent
// of Rem's scene and the player's current story checkpoint.
heartRooms.register((()=>{
 const R=bootsBranchesROM,crack='h39_0',tree='h36_27',spring='h41_1';
 const chest=R.tileEntities[crack][0],slit=R.entities[crack].find(e=>e.type===11);
 const event=R.entities[spring].find(e=>e.script==='GreatFairyRupees');
 let fairy,visited;
 function prepare(id){
  if(id===crack)bombCaves.chestTile(chest);
  if(id===tree){
   // Only the two lamp records override the bottom layer. In the
   // spring the top layer spans the walkable south exit as a roof.
   const top=new Uint16Array(raw64(R.rooms[id].top.types));
   const collision=new Uint8Array(raw64(R.rooms[id].top.collision));
   for(const [i,t] of top.entries())if(t===118){groundCodes[i]=collision[i];landTypes[i]=t}
  }
 }
 function transfer(x,y){
  if((room===crack||room==='ranch')!==tiny)return;
  for(const e of R.exits[room]){
   // The north-border warp starts at the ladder, below the solid cliff.
   if(room===crack){
    if(abs(x-slit.x)<7&&y<=slit.y+3)return e
   }else if(e.to===spring){
    // The top tread itself (144) is solid. Probe north from the foot
    // of the steps, leaving the return at (120,88) clear.
    // A restore can put Link right on the walkable foot of the stairs.
    // Probe only when approaching the stairs, never while backing away.
    const climbing=dest?dest.z*16<=e.y+8:keys.w||keys.arrowup;
    if(climbing&&y>=e.y+8&&y<e.y+12&&roadContact(e,x,y-8))return e
   }else if(roadContact(e,x,y))return e
  }
 }
 function floor(id,tools){
  if(id===tree)return roadSurfaces('heartTree',tools,id);
  if(id===spring)return ascentArt.surfaces('greatFairy',tools);
  return windArt.floor(id,tools)
 }
 function art(id){
  if(id==='ranch'){
   const e=R.exits.ranch[0];
   asset('RanchFieldHole',active,e.x/16,e.y/16,-.84,groundHeight(e.x/16,e.y/16)+.04).userData.rom=e.manager
  }else if(id===crack){
   windArt.build(id)
  }else if(id===tree){
   buildRoadArt('heartTree');
   const e=R.exits[tree][0],x=e.x/16,z=e.y/16;
   // The centre approach opens half a tile south of the transfer.
   // Only the two side quarters continue past the bottom tread.
   roadModel('PanelUpstairs',x,z-.25,1.54,.87,1.49,.025,0,0xffebc7);
   for(const side of [-1,1]){
    const edge=x+side*.8;
    for(const offset of [-.8,.74])roadModel('WoodFenceSingle',edge,z+offset,.36,offset<0?.95:.39,.36,.025);
    roadModel('WoodFenceSingle',edge,z-.8,.14,1.63,.14,.88,0,0xffd992).rotation.x=pi*.61
   }
   for(const [i,t] of landTypes.entries())if(t===118)cavernLamp(i%W+.5,(i/W|0)+.5)
  }else if(id===spring)ascentArt.art('greatFairy')
 }
 function populate(){
  if(room===crack)journeyLocks.push(bombCaves.spawnChest(chest).obj);
  if(room===spring){
   // Saves made when the fairy departs keep Link north of the trigger.
   // Walking back to the stairs should not summon her a second time.
   visited=hero.position.z*16<168;
   fairy=springFairy(event)
  }
 }
 function* visit(){
  const say=id=>textPages('Great Fairy',5,id);
  const options=id=>source.groups[5][id].split(/\{Choice:[^}]+\}/).slice(1).map(s=>s.trim());
  visited=true;dest=null;stopRoll();frameSpring(fairy);
  yield* follow(hero,[[120,hero.position.z*16],[120,144]]);
  hero.rotation.y=pi;fairy.visible=true;cue(fairy,'heel_st','wait');yield wait(48);
  if(dungeon.road.fairyWallet){
   yield* say(144);
   cue(fairy,'heel_st','heel_lp');sound(3);yield wait(36);
   hp=maxHearts();hud();flash=.23;cueOnce(fairy,'heel_ed');yield wait(30);
   yield* say(127)
  }else{
   // Both choices must agree. Neither branch actually takes Rupees.
   yield* say(123);
   let agree=(yield* roadOptions(options(123)))===0;
   if(agree){yield* say(124);agree=(yield* roadOptions(options(124)))===0}
   if(agree){
    yield* say(126);dungeon.road.fairyWallet=true;
    yield* item(100,'TownSack');yield wait(30);yield* say(127)
   }else yield* say(125)
  }
  cueOnce(fairy,'depop');yield wait(38);fairy.visible=false;aim=null;yield wait(30);journeyGoal()
 }
 function update(){
  if(room!==spring||sequence||visited||!dungeon.rupees)return;
  const x=hero.position.x*16,y=hero.position.z*16;
  // script_GreatFairyRupees requires one Rupee, even for repeat healing.
  if(x>=24&&x<216&&y>=168&&y<200){begin(visit());return true}
 }
 function objective(save){
  let mark;
  if(room===crack)mark=dungeon.road.caveChests?.[chest.addr]?[slit.x,slit.y,'Return to Lon Lon Ranch']:
   [(chest.paramC%64)*16+8,(chest.paramC>>6)*16+8,'Open the Kinstone chest'];
  else if(room===spring)mark=visited||!dungeon.rupees?[120,284,'Return to the stairs']:[120,184,'Approach the spring'];
  else mark=hero.position.z<=6||!dungeon.rupees?[120,156,'Return to Minish Woods']:[120,80,'Climb to the spring'];
  goal={x:mark[0]/16,z:mark[1]/16,label:mark[2],r:0,auto:false};hud();if(save)saveGame()
 }
 return {...R,hosts:['woods','ranch'],labels:{h39_0:['Minish Crack','LON LON RANCH',6],
  h36_27:['Hollow Tree','MINISH WOODS',4],h41_1:['Great Fairy’s Fountain','MINISH WOODS',7]},
  large:id=>id===crack,prepare,transfer,floor,art,populate,update,objective}
})());
