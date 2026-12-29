'use strict';
// Four side rooms share the post-shrine inventory and the original road
// transition code. The other nine exterior walls lead to the Crenel route.
const bombCaves=(()=>{
 const titles={
  hillCache:['Central Path Cave','EASTERN HILLS',6],
  fieldSpring:['Fairy Fountain','SOUTH HYRULE FIELD',7],
  trilbyCache:['Keese Cave','TRILBY HIGHLANDS',6],
  trilbySpring:['Fairy Fountain','TRILBY HIGHLANDS',7]
 };
 const interior=id=>Object.hasOwn(titles,id);
 for(const [id,m] of Object.entries(bombROM.rooms)){
  cartridge.rooms[id]=m;
  roadRooms[id]=titles[id];rooms[id]=[m.area,m.index,...titles[id]];
  for(const key of ['exits','tileEntities','entities'])crenelROM[key][id]=bombROM[key][id];
  crenelROM.seams[id]=[]
 }
 const walls=[],bats=[],fairies=[];
 let chest,secret=0;
 // The single-slot checkpoint may go backwards on chapter replay. Keep a
 // union of opened routes for this playthrough, independent of inventory,
 // enemies, save position and puzzle counters in the selected checkpoint.
 function mergeBlasts(state){
  if(!state)return;
  const b=archive.blasts??={broken:{},walls:{}};
  for(const [k,v] of Object.entries(state.road?.broken||{}))if(v)b.broken[k]=true;
  for(const [k,v] of Object.entries(state.flame?.walls||{}))if(v)b.walls[k]=true;
  if(state.road?.wall)b.wall=true;
  if(state.road?.bridge)b.bridge=true
 }
 function migrate(){
  if(archive.blasts)return;
  for(const s of [archive.furthest,...Object.values(archive.starts)])mergeBlasts(s?.dungeon)
 }
 function remember(write=true){
  mergeBlasts(dungeon);
  const b=archive.blasts,r=dungeon.road;
  Object.assign(r.broken??={},b.broken);
  if(b.wall)r.wall=true;
  if(b.bridge)r.bridge=true;
  if(dungeon.flame)Object.assign(dungeon.flame.walls??={},b.walls);
  // A blast can overlap a cutscene, damage or chapter selection. Persist
  // the change immediately without saving a partial scene as a checkpoint.
  if(write)persist('minishArchive',archive)
 }
 function brokenTile(i){
  // Split blocks and loose stones have no flag in the GBA manager table.
  dungeon.road.broken[room+':'+i]=true
 }
 const opened=e=>!!dungeon.road.broken[e.addr];
 function closed(id,exit){
  return !!bombROM.walls[id]?.some(e=>e.door.x===exit.x&&e.door.y===exit.y&&!opened(e))
 }
 function transfer(x,y){
  if(tiny)return;
  for(const e of bombROM.walls[room]||[]){
   const d=e.door;
   if(interior(d.to)&&opened(e)&&abs(x-d.x)<d.rx&&abs(y-d.y)<d.ry)return d
  }
 }
 function replace(e){
  // Keep the original cartridge layers immutable. The archway's overhang
  // is rendered from the three upper tiles, never a new solid collision.
  roadTiles(e.open);
  const overlay=active.userData.bombTiles??={};
  for(const t of e.open)overlay[t.layer+':'+(t.y*W+t.x)]=t
 }
 function tiles(id){
  for(const k of Object.keys(dungeon.road.broken)){
   if(!k.startsWith(id+':'))continue;
   const i=Number(k.slice(id.length+1));
   if([871,872,85,90].includes(landTypes[i])){
    landTypes[i]=11;groundCodes[i]=0
   }
  }
  for(const e of bombROM.walls[id]||[])if(opened(e))replace(e);
  if(!interior(id))return;
  for(const e of bombROM.tileEntities[id])if(e.type===2)chestTile(e)
 }
 function wall(e){
  const x=e.tileX+.5,z=e.tileY,h=groundBase(x,z+.98);
  const root=group(active,x,h,z);
  root.userData.rom=e.addr;
  const open=opened(e);
  root.name=open?'Opened passage':'Bombable wall';
  entrances.wall(e,root,open);
  if(!open)walls.push({e,root})
 }
 function blast(x,z,radius){
  strike(x,z,radius,true);
  for(let k=walls.length-1;k>=0;k--){
   const {e,root}=walls[k];
   if(tiny||hypot(e.x/16-x,e.y/16-z)>radius||
      abs(groundHeight(x,z)-root.position.y)>.82)continue;
   walls.splice(k,1);
   dungeon.road.broken[e.addr]=true;
   remember();
   replace(e);
   burst('stone',e.x/16,root.position.y+.26,e.y/16+.28,1.36);
   root.removeFromParent();
   // Rebuild relief from the live cells so the new opening is visible
   // immediately, before the next fade. Other actors and props stay put.
   disposeGround();buildGround(room);
   wall(e);secret=90/60
  }
 }
 function goal(mark){
  if(!interior(room))return;
  if(chest&&!chest.open)mark('Open the chest',chest.obj.position.x*16,chest.obj.position.z*16);
  else mark('Leave the cave',120,H*16-4)
 }
 function chestTile(e){
  const i=(e.paramC>>6)*W+(e.paramC&63);
  if(e.paramD&1){
   // Minish houses keep the chest on the upper collision layer.
   groundCodes[i]=atob(terrain.top.collision).charCodeAt(i);
   landTypes[i]=new Uint16Array(raw64(terrain.top.types))[i]
  }
  if(dungeon.road.caveChests?.[e.addr])landTypes[i]=116
 }
 function* takeChest(box){
  if(box.open)return;
  const {obj,e}=box;
  face(hero,obj);sound(3);
  yield {duration:.42,step(t){obj.setOpen(t)}};
  box.open=true;delete obj.userData.talk;
  (dungeon.road.caveChests??={})[e.addr]=true;
  landTypes[(e.paramC>>6)*W+(e.paramC&63)]=116;
  const id=e.paramB&255,amount=e.paramB>>8;
  if(id===63)yield* reward(id,amount);
  if(id>=87&&id<=89){
   creditRupees([50,100,200][id-87]);
   yield* item(id,['ItemRupeePurple','ItemRupeeSilver','ItemRupeeGold'][id-87])
  }
  if(id===92)yield* townFusion.chestPiece(amount);
  journeyGoal()
 }
 function spawnChest(e){
  const x=(e.paramC&63)+.5,z=(e.paramC>>6)+.5;
  const obj=shrineProp('chest',x,z);
  const open=!!dungeon.road.caveChests?.[e.addr];
  obj.userData.rom=e.addr;
  const box={e,obj,open};obj.setOpen(+open);
  if(!open){
   obj.userData.name='Open chest';
   people.push(npc(obj,()=>takeChest(box)))
  }
  return box
 }

 // LA Keese and fairies retain their native skeletons and animation clips.
 // The flight path moves their actor root, independent of skeletal motion.
 function spawn(e,bat){
  const x=e.x/16,z=e.y/16,h=groundHeight(x,z);
  const a=asset(bat?'EnemyKeese':'ItemFairy',active,x,z,bat?.69:.58,h+.72);
  a.userData.rom=e.addr;a.userData.name=bat?'Keese':'Fairy';
  const s=shadow(active,x,z,bat?.41:.29);s.position.y=h+.027;
  if(bat){
   cue(a,'fly_wait');
   const bat={a,s,e,alive:true,x,z,t:0,delay:.9+.42*bats.length,phase:'perch'};
   earlyEnemyMotion.bind(a,bat);bats.push(bat)
  }else{
   a.traverse(m=>{if(m.isMesh)shrineTint(m,0xffd5ec,0x652940)});
   const f={a,s,e,x,z,t:0,phase:fairies.length*2.2};
   fairies.push(f);
   itemDrops.trackFairy(a,()=>{f.taken=true;s.removeFromParent()})
  }
 }
 function populate(records){
  walls.length=bats.length=fairies.length=0;secret=0;chest=null;
  for(const e of bombROM.walls[room]||[])wall(e);
  if(interior(room)){
   for(const e of bombROM.tileEntities[room])if(e.type===2)chest=spawnChest(e)
  }
  if(!records&&!interior(room)&&terrain.area!=='CrenelCaves')return;
  for(const e of records??crenelROM.entities[room]??[]){
   if(e.kind==='enemy'&&e.subtype===8&&!enemyLife.defeated(e))spawn(e,true);
   if(e.kind==='object'&&e.subtype===64&&e.type===96)spawn(e,false)
  }
 }
 function strike(x,z,radius,radial){
  for(const b of bats){
   const p=b.a.position;
   if(!b.alive||hypot(p.x-x,p.z-z)>radius||abs(groundHeight(x,z)-groundHeight(p.x,p.z))>.8)continue;
   if(!radial&&!inSwordReach(p.x,p.z,radius))continue;
   defeatBat(b)
  }
 }
 // Keese have two HP. USA collision matrix row 32, column 0x14 deals two.
 function boomerang(p){
  if(!interior(room)&&terrain.area!=='CrenelCaves')return false;
  for(const b of bats){
   const q=b.a.position;
   if(!b.alive||abs(groundHeight(q.x,q.z)+.77-p.y)>.55||hypot(q.x-p.x,q.z-p.z)>.53)continue;
   defeatBat(b);return true
  }
  return false
 }
 function defeatBat(b){
  const p=b.a.position;
  b.alive=false;b.s.visible=false;enemyLife.kill(b.e);
  cue(b.a,'dead',null,.38);b.a.animation.hideAtEnd=true;
  burst('enemy',p.x,p.y+.13,p.z,.7,b.a);
  sound('octoDead');itemDrops.enemy(b.e,p)
 }
 function dash(contact){
  for(const b of bats)if(b.alive)contact(b.a,b.s,()=>{defeatBat(b);return true})
 }
 function batStep(b,dt){
  if(!b.alive)return;
  const p=b.a.position;
  b.t+=dt;
  const air=.81+.11*sin(b.t*7+b.e.x);
  let dy=air;
  if(b.phase==='perch'){
   b.delay-=dt;
   const d=distance(p);
   if(b.delay<=0&&d<5.4&&d>.01){
    b.phase='aim';b.t=0;
    b.dx=(hero.position.x-p.x)/d;b.dz=(hero.position.z-p.z)/d;
    b.range=Math.min(d+.51,5.6);face(b.a,hero);
    cue(b.a,'attack_st','attack_lp',.31)
   }
  }else if(b.phase==='aim'){
   if(b.t>=.31){b.t=0;b.phase='dive'}
  }else if(b.phase==='dive'){
   const t=Math.min(1,b.t/.63);
   const x=b.x+b.dx*b.range*t,z=b.z+b.dz*b.range*t;
   if(x>.4&&x<W-.4&&z>.4&&z<H-.4){p.x=x;p.z=z}
   dy=.31+.55*(1-t);
   if(distance(p)<.7&&!b.contact&&!tiny&&abs(groundHeight(p.x,p.z)-hero.position.y)<.8){
    b.contact=true;
    if(!roadItems.spinning&&!guardIncoming(-b.dx,-b.dz))roadHurt()
   }
   if(t===1){b.phase='retreat';b.t=0;b.from=p.clone();cue(b.a,'fly_wait')}
  }else{
   const t=Math.min(1,b.t/.96);
   p.x=b.from.x+(b.x-b.from.x)*t;p.z=b.from.z+(b.z-b.from.z)*t;
   dy=.36+.74*Math.sin(t*pi*.73);
   if(t===1){b.phase='perch';b.delay=1.5;b.contact=false}
  }
  const h=groundHeight(p.x,p.z);p.y=h+dy;b.s.position.set(p.x,h+.028,p.z)
 }
 function update(dt){
  if(secret>0&&(secret-=dt)<=0)sound(3);
  for(const e of crenelROM.tileEntities[room]||[]){
   if(e.type!==10)continue;
   const i=e.tileY*W+e.tileX;
   if(landTypes[i]===372&&!groundCodes[i]){
    landTypes[i]=e.replacement;dungeon.road.broken[e.addr]=true
   }
  }
  for(const b of bats)batStep(b,dt);
  for(const f of fairies){
   if(f.taken)continue;
   const a=f.a,p=a.position;f.t+=dt;
   const u=f.phase+f.t*1.6;
   p.x=f.x+.82*sin(u);p.z=f.z+1.6*(1-cos(u));
   const h=groundHeight(p.x,p.z);
   p.y=h+.66+.19*cos(u*3.1);a.rotation.y=u;
   f.s.position.set(p.x,h+.028,p.z);
   if(distance(p)<.67&&hp<maxHearts()&&onHeroLevel(h)){
    f.taken=true;f.s.visible=false;
    a.userData.drop=0;
    cue(a,'recovery',null,.52);a.animation.hideAtEnd=true;
    hp=maxHearts();sound(2);hud();journeyGoal()
   }
  }
 }

 // The four original 15x10 grids have distinct carved walls, diagonal
 // corner masks, shallow shore cells, and a pair of dry exit tiles.
 function floor({top,quad}){
  const glow=cavernLight(room),spring=room==='fieldSpring'||room==='trilbySpring';
  const water=t=>[56,57,58,60].includes(t);
  // Both sides of a water tile edge sample the same four ROM cells.
  // Preserve the darker central current without a rectangular seam.
  function pool(x,z){
   let depth=0;
   for(let v=z-1;v<=z;v++)for(let u=x-1;u<=x;u++)
    if(u>=0&&u<W&&landTypes[v*W+u]===57)depth++;
   return 1.75-depth*.26
  }
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
   const i=z*W+x,t=landTypes[i];
   if(t===784)continue;
   if([432,434,959,960].includes(t)){
    // Only the occupied half of an outer diagonal meets the cavern.
    const corners=[[x,0,z],[x,0,z+1],[x+1,0,z+1],[x+1,0,z]];
    corners.splice([0,3,1,2][groundCodes[i]-16],1);corners.push(corners[2]);
    quad('earth',...corners,corners.flatMap(([u,,v])=>[u/4,v/4]),0xdbaf7c);
    continue
   }
   if(water(t)){
    const depth=[pool(x,z),pool(x,z+1),pool(x+1,z+1),pool(x+1,z)];
    top('shallows',x,z,x+1,z+1,-.027,0x68ecff,3,null,glow(x,z).map((a,k)=>a*depth[k]));
    top('caustic',x,z,x+1,z+1,-.012,0xcdfff8,3.8,null,[1.35,1.35,1.35,1.35]);
    if(t===60&&z===1){
     for(const key of ['shallows','caustic']){
      const v=key==='caustic'?2.21:2.19;
      quad(key,[x,1.68,1.74],[x,0,v],[x+1,0,v],[x+1,1.68,1.74],
       [0,0,0,1,1,1,1,0],0xeeffff,[2.3,1.66,1.66,2.3])
     }
    }
    const edge=(x,z,r,b)=>top('shrinePaving',x,z,r,b,0,0xbcfff0,2,null,[1.36,1.7,1.77,1.3]);
    if(!water(landTypes[i-1]))edge(x,z,x+.25,z+1);
    if(!water(landTypes[i+1]))edge(x+.75,z,x+1,z+1);
    const left=water(landTypes[i-1])?x:x+.25,right=water(landTypes[i+1])?x+1:x+.75;
    if(!water(landTypes[i+W]))edge(left,z+.75,right,z+1);
    if(z===2&&!water(landTypes[i-W]))edge(left,z,right,z+.25)
   }else{
    const path=t===786||t===115||t===116||t===157;
    const floor=groundCodes[i]===15?'earth':'grass';
    top(path?'shrineTile':floor,x,z,x+1,z+1,0,path?0xffdda1:spring?0x83dec7:0xd9c589,4,null,glow(x,z))
   }
  }
 }
 function art(){
  const spring=room==='fieldSpring'||room==='trilbySpring';
  for(const [i,t] of landTypes.entries()){
   const x=i%W+.5,z=(i/W|0)+.5,c=groundCodes[i],a=i*2.293;
   if(t===112){cavernLamp(x,z);continue}
   if(t===115||t===116)continue;
   if(c===15){
    const h=(z>7.5?.6:z>3?1.12:1.55)+.18*sin(a);
    const lamp=!spring&&z===1.5&&abs(x-7.5)===2;
    const rock=spring?0x5691a5:lamp?0xd09062:z<3?0x9d7063:0x72597a;
    roadModel('ObjCaveRock',x,z,1.67,h,1.56,-.1,a,rock);
    if(lamp){
     // Mount the LA lamp with its EOW brass loop above the rear shelf.
     // Keep the treasure and the approach completely free until pickup.
     const fixture=roadModel('FlameLantern',x,z,.62,.92,.57,h-.16);
     fixture.userData.caveAccent=i;
     for(const m of fixture.children)if(m.isMesh)
      shrineTint(m,0xffefd7,m.name==='Carry loop'?0x6a3706:0x48220a)
     // Keep the fire inside the bail, just above the stand's metal collar.
     shrineModel('ObjBlueQuartz',active,x,z+.04,.29,.43,.27,h+.27,0,0xffdd85,0xff9612).userData.caveAccent=i
    }else if(i%4===0)roadModel('ShrineIvy',x,z,.91,.32,.78,h-.19,a,spring?0x9dfff0:0xcfe095)
   }else if(c>=16&&c<=19){
    roadModel('ObjCaveRock',x+(c%2?-.23:.23),z+(c<18?.23:-.23),.85,.56,.78,-.08,a,0xb07c60)
   }else if(t===1346)roadModel('ObjCaveRock',x,z+.27,.86,.37,.49,-.07,0,0xcca778);
   else if(t===1345&&i%2===0)roadModel('LAGrassSingle',x,z-.32,.45,.32,.25,-.06,a,0xaec580)
  }
 }
 return {interior,tiles,closed,transfer,chestTile,spawnChest,blast,strike,dash,populate,update,goal,floor,art,
  remember,migrate,brokenTile,boomerang,
  walls,bats,fairies}
})();

