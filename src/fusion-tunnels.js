'use strict';
// SpecialWarpManager loads extra records for KINSTONE_12 and KINSTONE_4E.
// The eastern Lake mouth belongs to the unconditional manager list.
heartRooms.register((()=>{
 const R=tunnelROM,cave='h53_8',crack='h39_8',house='h32_35',chest=R.tileEntities[crack][0];
 const large=id=>!!R.rooms[id],rollers=[];
 const ladder=R.entities[crack][0],door=R.exits.lake.find(e=>e.to===house);
 const elder=R.entities[house].find(e=>e.script==='LibrariLater');
 const hasHeart=()=>!!dungeon.town?.librariHeart;
 // sub_StateChange_MinishHouseInteriors_Librari loads 0xDB238 only
 // after Vaati has revealed the transformed castle (global progress 9).
 const visiting=()=>townRoute.progress()>8&&!hasHeart();
 function* visitElder(p){
  face(p,hero);
  if(hasHeart()){
   // sub_0806B2B4 cycles three room flags, clearing all after reply 4.
   const reply=p.userData.reply||0;
   yield* townSpeech(p,13,0xae+reply);p.userData.reply=(reply+1)%4
  }else{
   yield* townSpeech(p,13,0xad);
   // KHOUSE23_TALK1ST (0xb3) and the USA completion marker (0xd0)
   // are set by the same scene. One durable flag covers both reads.
   dungeon.town.librariHeart=true;
   yield* reward(98,0);journeyGoal()
  }
  p.rotation.y=0
 }
 function prepare(id){
  if(id===crack)bombCaves.chestTile(chest)
 }
 function transfer(x,y){
  if(!tiny||!dungeon.road)return;
  for(const e of R.exits[room]||[]){
   if(e.fusion&&!townFusion.done(e.fusion))continue;
   if(room===crack){
    // Ladder object 77 climbs to the room's north-border transfer.
    if(abs(x-ladder.x)<7&&y<=ladder.y+3)return e
   }else if(roadContact(e,x,y))return e
  }
 }
 function blocked(x,z){
  if(room!==cave)return;
  return groundCodes[(x|0)+W*(z|0)]===33
 }
 function floor(id,tools){
  if(id===house){townArt.build(id,tools,R.rooms[id]);return true}
  const {top,quad}=tools,shade=townArt.caveLight();
  const pit=i=>groundCodes[i]===33;
  const ground=id===crack?0xeac391:new T.Color(.35,.87,2.06);
  top('rock',0,0,W,H,-.43,0x23182d);
  for(let i=0;i<groundCodes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i],water=t>=56&&t<=58;
   if(pit(i)){
    // Continue the dirt and its shadow right up to the rounded lip.
    const shadeAt=townArt.caveShadeAt(x,z,shade(x,z));
    const cap=row=>quad('dirt',...row,row.flatMap(([u,,v])=>[u/3,v/3]),ground,
     row.map(p=>p[1]?1.18:shadeAt(p)));
    crenelScenery.drop(quad,x,z,pit,()=>0,-.43,'rock',0x729ba2,cap);
    continue
   }
   const color=water?t===57?0x55b3fe:0xb9f9ff:ground;
   top(water?'shallows':t===55?'wood':'dirt',x,z,x+1,z+1,water?-.05:0,t===55?0xf9cd89:color,3,null,shade(x,z));
   if(water)top('caustic',x,z,x+1,z+1,-.044,0xb1eeff,3);
  }
  return true
 }
 function art(id){
  if(id===house)return;
  if(!large(id)){
   for(const e of R.exits[id]){
    if(e.fusion&&!townFusion.done(e.fusion))continue;
    const x=e.x/16,z=e.y/16;
    if(e===door){
     const y=groundHeight(x,z);
     roadModel('BdUlrira',x,z-.43,1.35,1.18,1.03,y+.016).userData.rom=e.addr;
     roadModel('PanelUpstairs',x,z+.25,.61,.058,.33,y+.014)
    }else{
     const y=groundHeight(x,z);
     asset('RanchFieldHole',active,x,z,-.84,y+.043).userData.rom=e.manager;
     if(id==='lake')shrineModel('RanchFieldHole',active,x,z,.56,0,.56,y+.06,0,0x331915)
    }
   }
   return
  }
  for(let i=0;i<groundCodes.length;i++){
   const x=i%W,z=i/W|0;
   if(landTypes[i]===113)asset('RanchFieldHole',active,x+.5,z+.5,-.88,.022);
   if(groundCodes[i]>=16&&groundCodes[i]<=19)passageArt.corner(i,id===crack?0xf6c288:0x78bfc1);
   if(groundCodes[i]!==15||landTypes[i]===115||landTypes[i]===116)continue;
   if(![i-1,i+1,i-W,i+W].some(j=>j>=0&&j<groundCodes.length&&groundCodes[j]!==15))continue;
   const h=passageArt.rise(i,z>6?.5:1.04+.18*cos(i));
   cavernWallRock('ObjCaveRock',x+.5,z+.5,1.14,h,1.13,-.1,i*.93,id===crack?0xf6c288:0x78bfc1);
   if(landTypes[i]===916&&x%4===0&&groundCodes[i+W]===0)
    townArt.caveCrest(x+.5,z+.5,h-.17,id===crack?'ivy':'blue')
  }
  for(const e of R.entities[id]){
   if(e.kind!=='object'||e.subtype!==77)continue;
   const x=e.x/16,z=e.y/16;
   const o=roadModel('TownLadder',x,z-(id===cave?1.4:.24),1.05,id===cave?2.54:1.52,.47);
   o.userData.rom=e.addr
  }
 }
 function roller(e){
  // Both USA records are type 6. The seven-tile cylinder runs north
  // to south and its contact centre sits 56 pixels below its origin.
  const x=e.x/16,z=(e.y+56)/16;
  const o=asset('ObjRollingSpike',active,x,z,-7,.44);
  o.userData.rom=e.addr;o.scale.y=o.scale.z=.95;o.rotation.order='YXZ';o.rotation.y=pi/2;
  // Static props are based at floor height. Centre the mesh on the
  // axle before rotation so the teeth stay seated throughout a turn.
  const m=o.children[0],radius=cache.ObjRollingSpike.size.y*.95/2;
  m.position.y=-cache.ObjRollingSpike.size.y/2;
  const steel=m.material=m.material.clone();
  steel.roughness=.34;steel.metalness=.29;
  steel.emissive.setHex(0xf78017);steel.emissiveIntensity=0;
  steel.customProgramCacheKey=()=>'lakeRoller';
  steel.onBeforeCompile=g=>{
   g.vertexShader='varying vec3 axle;\n'+g.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\naxle=position-vec3(0.,'+(radius/.95).toFixed(6)+',0.);');
   g.fragmentShader='varying vec3 axle;\n'+g.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float edge=smoothstep(.285,.345,length(axle.yz));
    float trim=1.-smoothstep(.085,.102,abs(abs(axle.x)-4.21));
    vec3 shaft=diffuseColor.rgb*vec3(.62,.95,1.58);
    vec3 spikes=vec3(.42,.55,.72)+diffuseColor.rgb*1.35;
    diffuseColor.rgb=mix(mix(shaft,spikes,edge),vec3(.94,.49,.11),trim);
   `)
  };
  rollers.push({o,x,z,radius,steel,limit:e.pointer<<16>>16,
   speed:(e.pointer>>>16)/256,offset:0,clock:-1})
 }
 function populate(){
  for(const r of rollers)r.steel.dispose();
  rollers.length=0;
  if(room===house&&townRoute.progress()>8){
   const p=actor('Librari','Gentari',elder.x,elder.y,1.45);
   Object.assign(p.userData,{script:elder.script,rom:elder.addr});
   npc(p,()=>visitElder(p));journeyLocks.push(p);
   return
  }
  if(room===crack){
   journeyLocks.push(bombCaves.spawnChest(chest).obj);
   return
  }
  if(room!==cave)return;
  roadEnemies.spawn(R.entities[cave]);
  for(const e of R.entities[cave])if(e.kind==='projectile'&&e.subtype===30)roller(e)
 }
 function update(dt){
  if(room!==cave||sequence)return;
  const h=hero.position;
  for(const r of rollers){
   // SpikedRollers_Action1 starts both rollers eastward. The negative
   // route reverses on its first step. Clamp the overshoot at each end.
   r.clock+=dt*60;
   while(r.clock>=1-1e-8){
    r.clock--;
    r.offset+=r.speed;
    const along=r.offset*Math.sign(r.limit);
    if(along<0||along>abs(r.limit)){
     r.offset=along<0?0:r.limit;r.speed=-r.speed
    }
   }
   r.o.position.x=r.x+r.offset/16;r.o.rotation.x=r.offset/(16*r.radius);
   const end=Math.min(abs(r.offset),abs(r.limit-r.offset));
   r.steel.emissiveIntensity=.44*Math.max(0,1-end/16);
   // gUnk_080FD4E8 has half-extents (3,56). Add Minish Link's two
   // pixels on each axis, with his centre shifted north by one pixel.
   if(abs(r.o.position.x*16-Math.floor(h.x*16))<=5&&abs(r.z*16+1-Math.floor(h.z*16))<=58&&
      !flippers.diving&&palaceMotion.height()<.74)roadHurt()
  }
 }
 function objective(save){
  const taken=dungeon.road.caveChests?.[chest.addr];
  const e=R.exits[cave][visiting()?1:hasHeart()?0:hero.position.x>W/2?1:0];
  const [x,y,label]=room===house?(visiting()?[elder.x,elder.y,'Speak to Librari']:[120,H*16-4,'Return to Lake Hylia']):
   room===crack?(taken?[ladder.x,ladder.y,'Return to Minish Woods']:
    [(chest.paramC%64)*16+8,(chest.paramC>>6)*16+8,'Open the Kinstone chest']):
   [e.x,e.y,visiting()?'Cross the cave and climb the east ladder':'Return to Lake Hylia'];
  goal={label,x:x/16,z:y/16,r:0,auto:false};hud();if(save)saveGame()
 }
 return {rooms:R.rooms,entities:R.entities,tileEntities:R.tileEntities,hosts:['lake','woods'],
  labels:{h53_8:['Minish Cave','LAKE HYLIA',6],h39_8:['Minish Crack','MINISH WOODS',6],
   h32_35:['Librari’s House','LAKE HYLIA',7]},
  large,prepare,transfer,blocked,floor,art,populate,update,objective}
})());
