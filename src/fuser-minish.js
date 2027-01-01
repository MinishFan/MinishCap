'use strict';
// Optional cottages and cracks keep the normal town bag and cursor state.
// The Minish Village house, Belari, mines and Castor scrub already have actors.
const fuserMinish=(()=>{
 const R=fuserMinishROM;
 const labels={
  fuseHouse32:['Minish House','WESTERN WOOD',7],fuseHouse33:['Minish House','SOUTH HYRULE FIELD',7],
  fuseHouse34:['Minish House','TRILBY HIGHLANDS',7],fuseHouse36:['Minish House','EASTERN HILLS',7],
  fuseCrack1:['Forest Minish','LAKE HYLIA',7],fuseCrack2:['Forest Minish','HYRULE CASTLE GARDEN',7],
  fuseCrack4:['Forest Minish','NORTH HYRULE FIELD',7],scrubTree:['Hollow Tree','MINISH WOODS',7],
  scrubShop:['Business Scrub','MINISH WOODS',6]
 };
 const large=id=>R.large.includes(id),houses=id=>id.startsWith('fuseHouse'),crack=id=>id.startsWith('fuseCrack');
 function portal(){
  const m=R.stumps[room]?.manager;
  if(m&&landTypes[(m.y>>4)*W+(m.x>>4)]===401&&distance({x:m.x/16,z:m.y/16})<2&&
     onHeroLevel(groundHeight(m.x/16,m.y/16,1)))return m
 }
 function prepare(id){
  if(R.stumps[id]&&dungeon.road?.fuserStumps?.[id])roadTiles(R.stumps[id].tiles)
  // The scrub's tree has two torch bases. In the shop below, the top
  // strip is a foreground arch. Crack furniture uses indoorFurniture.
  if(id==='scrubTree'){
   const masks=new Uint8Array(raw64(R.rooms[id].top.collision));
   for(let i=0;i<masks.length;i++)if(masks[i])groundCodes[i]|=masks[i]
  }
 }
 function* reveal({tree,tiles}){
  dest=null;
  sound('block');yield* portalArt.shakeTree();
  roadTiles(tiles);
  const x=tree.x/16,z=tree.y/16;
  // The garden is raised. A live reveal happens after scenery is batched.
  const ground=groundBase(x,z+1);
  portalArt.stump(x,z+1).position.y=ground;
  burst('leaf',x,ground+.9,z+.5,2);
  (dungeon.road.fuserStumps??={})[room]=true;
  yield wait(60);sound(3);journeyGoal()
 }
 function transfer(x,y){
  if(room==='woods'&&!townFusion.done(39))return;
  // The split rock's type 10 tile entity restores this opening.
  if(room==='castleNorth'&&landTypes[24*W+60]!==360)return;
  for(const e of R.exits[room]||[]){
   if(tiny!==e.tiny)continue;
   if(e.ladder){
    const [u,v]=e.ladder;
    if(abs(x-u)<7&&y<=v)return e
   }else if(room==='scrubTree'&&e.to==='scrubShop'){
    // At the foot of the stairs, probe the transfer in the solid cell
    // ahead without changing that cell's movement mask.
    if(abs(x-e.x)<e.rx&&y>=e.y&&y<e.y+12)return e
   }else if(roadContact(e,x,y))return e
  }
 }
 function* speak(p,msg){
  const prev=p.rotation.y;
  face(p,hero);yield* townSpeech(p,msg>>8,msg&255);p.rotation.y=prev
 }
 function* shop(p){
  const s=R.merchant;
  face(p,hero);yield* townSpeech(p,s.intro>>8,s.intro&255,s.price);
  if(!(yield* roadChoice('Sure','No, thanks')))yield* townSpeech(p,41,5);
  else if(dungeon.rupees<s.price)yield* townSpeech(p,41,3);
  else{
   const piece=R.stock[Math.floor(gameRandom()*8)];
   if(!townFusion.give(piece))yield* townSpeech(p,41,4);
   else{
    dungeon.rupees-=s.price;hud();yield* townFusion.award(piece);
    cue(p,'bow');yield* townSpeech(p,s.repeat>>8,s.repeat&255)
   }
  }
  journeyGoal()
 }
 function populate(){
  if(room==='sideHouse'){
   const o=people.find(o=>fuserData.actors[o.userData.rom]===77);
   if(o)o.userData.fuser=77;
   return
  }
  if(room==='ruinsCrack'){
   const p=people.find(o=>fuserData.actors[o.userData.rom]===94);
   if(p)p.userData.talk=()=>speak(p,R.ruinsDialog[townRoute.progress()<5?2:+townFusion.done(23)]);
   return
  }
  if(room==='scrubShop'){
   const e=R.entities[room].find(e=>e.subtype===22);
   const p=roadActor('Business Scrub','BusinessScrub',e,1.37,dungeon.road.scrubs?.[room]?shop:null);
   face(p,hero);merchant={actor:p,rock:makeRock(),offer:shop,delay:.83};return
  }
  if(!large(room))return;
  const e=R.entities[room].find(e=>e.kind==='npc'&&e.subtype===3);
  const row=R.dialog[e.type2&255];
  const p=roadActor('Forest Minish','ForestMinish',e,1.27,o=>
   speak(o,row.condition&&townFusion.done(row.condition)?row.yes:row.no));
  p.rotation.y=pi-(e.type2>>8&3)*pi/2
 }
 function update(dt){
  if(room==='scrubShop'&&merchant)merchantFire(dt);
  const stump=R.stumps[room];
  if(!stump||!wildRoute.dashing||tiny||dungeon.road.fuserStumps?.[room])return;
  const p=hero.position,a=hero.rotation.y,u=p.x*16+sin(a)*4,v=p.z*16+cos(a)*4;
  if(abs(u-stump.tree.x)<=24&&abs(v-stump.tree.y)<=32&&landTypes[(v>>4)*W+(u>>4)]===1014){
   begin(reveal(stump));return true
  }
 }
 function floor(id,tools){
  if(houses(id)){
   const color={32:0xff9f84,33:0xffdf62,34:0x9dfa6c,36:0x70eaff}[R.rooms[id].index];
   return roadSurfaces('belari',{...tools,quad(k,a,b,c,d,uv,tint,light){
    tools.quad(k,a,b,c,d,uv,tint===0xdb6de7?color:tint,light)
   }})
  }
  if(id==='scrubTree')return roadSurfaces('heartTree',tools,id);
  return windArt.floor(crack(id)?'ruinsCrack':'castorSouth',tools)
 }
 // These Minish homes use the same object records, independent of which
 // route leads there. Keep each shelf on its own side of the ladder.
 function furnishings(records,arched=false){
  const put=roadModel,hasShelf=records.some(e=>e.subtype===77&&e.type===15);
  for(const e of records)if(e.kind==='object'&&e.subtype===77){
   const x=e.x/16,z=e.y/16;
   if(e.type===11){
    if(arched)put('TownLadder',x,z-.24,1.05,1.52,.47).userData.rom=e.addr;
    else ladder(x,z+.6,.86,1.36,1.26)
   }else if(e.type===12||e.type===13){
    put('ObjHousePot',x,z,.88,.73,.88);
    put('LotusLeaf',x,z,1.08,.36,.95,.66,.3);
    shrineFire(active,x,1,z,.59,true)
   }else if(e.type===14){
    put('Drawer',x,z,1.42,.89,.94);
    if(!hasShelf)put('ObjBook',x,z,.86,.27,.68,.89,.18)
   }else if(e.type===15){
    put('HomeShelf',x,z,2.95,1.08,.94);
    put('ObjBook',x,z,.86,.27,.68,1.08,.22)
   }
  }
 }
 function art(id){
  if(id==='sideHouse'||id==='ruinsCrack')return;
  const put=roadModel;
  // North Hyrule Field uses buildNature. Court scenery has no tree pass.
  if(id==='castleGarden'){
   const {tree,manager}=R.stumps[id];
   if(dungeon.road?.fuserStumps?.[id])portalArt.stump(manager.x/16,manager.y/16);
   else{
    const o=put('Tree2',tree.x/16,tree.y/16+.5,4.35,3.54,4.35,-.06,.02);
    portalArt.hidePortal(o)
   }
  }
  if(id==='scrubTree'){
   buildRoadArt('heartTree');
   put('PanelDownstairs',7.5,4.5,1.53,.22,1.35,.04);
   for(const x of [5.5,9.5]){
    put('ObjDungeonStandLamp',x,2.5,.87,.96,.87);
    palaceArt.lampRim(x,2.5,groundBase(x,2.5),1.12);
    shrineFire(active,x,.8,2.5,.82)
   }
   return
  }
  if(houses(id)){
   minishHomeArt.ring(7.5,5,4.36,3.89,{fusion:true});
   put('Drawer',7.5,1.89,2.38,1.19,.84);
   put('ObjBook',7.26,1.88,.8,.24,.63,1.17,.25);
   // Trim the cabinet recess and the workbench to the half-tile
   // shoulder on the occupied side. Room 33 has the mirrored bench.
   const west=id==='fuseHouse33',x=west?4.75:10.25;
   minishHomeArt.sill(6.51,3.25,1.98);
   minishHomeArt.sill(5.25,2.02,1.96,true);
   if(id!=='fuseHouse36')minishHomeArt.sill(9.75,2.02,1.96,true);
   if(west)put('HomeFirewood',9.24,3.48,1.44,.85,.93);
   else minishHomeArt.timberPost(9.25,4.25,.53);
   put('MarketTable',x,4.75,1.46,.76,1.46);
   put('ObjHousePot',x,4.7,.67,.67,.67,.76);
   for(const side of [-1,1]){
    const x=7.5+side*2.35;
    put('WallSconce',x,2.52,.62,.86,.54,1.15);
    put('FieldFlower1',x+side*.78,3.22,.84,.83,.61,1.29)
   }
   return
  }
  if(crack(id)||id==='scrubShop'){
   const walls=new Uint8Array(raw64(R.rooms[id].bottom.collision));
   if(crack(id)){
    const n=R.rooms[id].index;
    const [x,z,width]=n===1?[7.5,5.5,2.94]:n===2?[6.5,5.5,2.94]:[3,4.5,1.94];
    put('HomeTable',x,z,width,.87,2.75,.026);
    for(const a of n===4?[1]:[-1,1])put('LATrunk',x+a*(width/2+.5),z,.82,.51,.82,.026);
    if(n===1)put('ObjBed2',12.25,4.75,1.46,.82,2.45,.024);
    else put('ObjBed',12,n===2?5.5:4.5,1.94,.76,1.85,.024,pi/2)
   }
   for(let i=0;i<groundCodes.length;i++){
    if(id==='scrubShop'&&groundCodes[i]===29)
     asset('LAGrassSingle',active,i%W+.5,(i/W|0)+.5,-1.02,-.023).userData.cutIndex=i;
    if(walls[i]!==15)continue;
    const x=i%W,z=i/W|0;
    if(![i-1,i+1,i-W,i+W].some(j=>walls[j]!==undefined&&walls[j]!==15))continue;
    const h=passageArt.rise(i,z>=7?.46:1.04+.34*cos(i));
    cavernWallRock('ObjCaveRock',x+.5,z+.5,1.07,h,1.01,-.11,i*.2,0xe7bd85)
   }
   if(crack(id))furnishings(R.entities[id]);
   return
  }
  if(id==='woods')return;
  for(const e of R.exits[id]||[]){
   const x=e.x/16,z=e.y/16;
   if(e.tiny)asset('RanchFieldHole',active,x,z,-.84,groundHeight(x,z)+.043)
  }
 }
 const returns={};
 for(const id of Object.keys(R.rooms)){
  const e=R.exits[id].at(-1);
  returns[id]=e.ladder?[...e.ladder,'Climb the ladder']:[120,156,'Leave through the south door']
 }
 heartRooms.register({rooms:R.rooms,entities:R.entities,tileEntities:R.tileEntities,hosts:[...R.hosts,'sideHouse','ruinsCrack'],
  labels,returns,transfer,large,populate,update,floor,art,prepare});
 return {transfer,large,portal,furnishings}
})();
