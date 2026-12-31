'use strict';
// Visual instances only. Coordinates are local 16 px tile boundaries. Keep
// collisions, room exits, script anchors and delayed entities in ROM space.
let stairGateGeometry;
const townDoorways=new WeakMap(),townWing=new WeakMap();
const townReliefs=new WeakMap();
// Keep the native Kanalet albedos, normal and occlusion maps. The field
// sun is behind the gate, so give the shaded stone some reflected sky.
// The submerged sections share the brick and tower atlases with the walls.
const royalMasonry=new WeakMap(),royalFootings=new WeakMap();
function royalStone(o){
 for(const mesh of o.children){
  const foundation=mesh.name.endsWith('_w');
  const paints=foundation?royalFootings:royalMasonry;
  if(!paints.has(mesh.material)){
   const m=mesh.material.clone(),map=mesh.userData.albedo;
   if(o.name==='ObjDungeonCollapseTileLv01'){
    m.emissiveMap=m.map;
    m.emissive.copy(m.color).multiplyScalar(.22)
   }else if(foundation){
    m.color.setRGB(.63,1.87,3.98);
    m.emissive.setRGB(.006,.026,.057)
   }else if(map==='MI_f_Kanaletto_01_alb'){
    m.color.setRGB(1.34,4.4,8.85);
    m.emissive.setRGB(.012,.068,.129)
   }else if(map==='MI_f_Kanaletto_06_alb'||map==='MI_f_Kanaletto_02_alb'){
    m.color.setRGB(2.21,2.67,3.6);
    m.emissiveMap=m.map;
    m.emissive.setRGB(.64,.77,.94)
   }else{
    m.color.setRGB(1.69,1.95,2.38);
    m.emissiveMap=m.map;
    m.emissive.setRGB(.37,.45,.57)
   }
   paints.set(mesh.material,m)
  }
  mesh.material=paints.get(mesh.material)
 }
 return o
}
// The well, fountains and Barrel House have curved or slanted rims that
// don't follow cell edges. Reuse the terrain's animated Field foam.
function poolWash(quad,a,b){
 const strip=[a[0],a[1],b[1],b[0]];
 quad('surf',...strip,strip.flatMap(([x,,z])=>[x,z]),0xffffff,[1,0,0,1])
}
const fountainWater='Field_06D1__MI_ff_water_a_01';
const streetBasin=[4.4,2.7,3.8,-1.92],gardenBasin=[5.87,5.32,4.37,-2.36];
function fountainShore(quad,id,base){
 const garden=id==='court';
 if(!garden&&id!=='town'&&id!=='returnTown')return;
 // LA's water mesh comes with a grid preview. Batch its actual faces
 // with the Field water and caustics, keeping the floating flowers.
 if(!cache.TownFountain)asset('TownFountain',new T.Group());
 const {root,size}=cache.TownFountain;
 const {attributes:{position:p},index}=root.getObjectByName(fountainWater).geometry;
 const [w,d,h,offset]=garden?gardenBasin:streetBasin;
 for(const x of garden?[14.5,48.5]:[id==='town'?3:22]){
  if(room==='castleGarden'&&townFusion.done(x>31?24:53))continue;
  const z=garden?4.51:25.6,y=base(x,z)+offset;
  const point=(u,v,t)=>[x+u*w/size.x,y+t,z+v*d/size.z];
  for(const [key,dy,tint] of [['shallows',0,0x68ceff],['caustic',.01,0xc0ffff]]){
   const ps=Array.from({length:p.count},(_,i)=>point(p.getX(i),p.getZ(i),p.getY(i)*h/size.y+dy));
   for(let i=0;i<index.count;i+=3){
    const a=ps[index.getX(i)],b=ps[index.getX(i+1)],c=ps[index.getX(i+2)];
    quad(key,a,b,c,a,[a,b,c,a].flatMap(([u,,v])=>[u/3.3,v/3.3]),tint)
   }
  }
  // Follow the inside of the raised stone surround, in model space.
  const ring=[],water=p.getY(0)*h/size.y+.018;
  for(let k=0;k<4;k++)for(let j=0;j<=5;j++){
   const theta=(k+j/5)*pi/2;
   ring.push([.37,.09].map(r=>point((k===0||k===3?1:-1)*1.66+r*cos(theta),
    (k<2?.87:-.66)+r*sin(theta),water)))
  }
  ring.forEach((v,i)=>poolWash(quad,v,ring[(i+1)%ring.length]))
 }
}
// The school and inn share an EOW arched entrance. Its curved sides
// narrow into the USA door tile below head height. Lift the arch in
// model space, keeping the threshold, roof ridge and rear wall in place.
function fitTownDoorway(house,front,corner=false){
 const x=house.position.x;
 // The inn's east door is reached from outside a solid wall tile.
 if(landTypes[(front-1)*W+Math.floor(x)]===160)return;
 const fitted=corner?townWing:townDoorways;
 for(const m of house.children){
  const arch=m.name.startsWith('bace__');
  if(!arch&&!corner)continue;
  const source=m.geometry;
  if(!fitted.has(source)){
   const g=source.clone(),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i);
    // Both meshes have the same front jambs above the .027 sill.
    // Extend the posts, carry the arch up and taper into the gable.
    if(arch&&Math.abs(x)<.85&&p.getZ(i)>1&&y>.05&&y<2.68){
     p.setY(i,y+Math.min(y*1.04,1.06,(2.68-y)*.79))
    }
    // Only the east classroom borders the narrow Minish alley.
    if(corner&&x<-.75)p.setX(i,-.75+(x+.75)*.4)
   }
   g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   fitted.set(source,g)
  }
  m.geometry=fitted.get(source)
 }
 // Hide the stone curb at the back of the opening. The board faces
 // south from the blocked row and leaves the entire door tile clear.
 shrineModel('ShrineBoard',active,x,front-1,1.12,.08,2,1,0,0x23152a).rotation.x=-Math.PI/2
}
// Mount the shop's carved board and flowers above the eaves. Face side
// doors partly towards the camera so the mark reads from the street.
// The mount uses the building's ground sample, independent of walk height.
function townSign(house,item,dx,y,dz,turn=0,size=1){
 const mount=group(active,house.position.x,y,house.position.z);
 mount.name=item;
 mount.userData.townSign=house.name;
 const board=townPlaque(mount,item,dx,0,dz,turn,size);
 const stock=house.getObjectByName(board.name);
 if(stock)stock.visible=false
}
function townPlaque(parent,item,dx,y,dz,turn,size){
 // The first shop in either town already loaded this board. Share its
 // geometry and native surface maps with every other sign in the batch.
 const original=cache.BdShop.root.children.find(m=>m.name.startsWith('signboard_flower__'));
 const sign=group(parent,dx,y,dz);
 sign.rotation.y=turn;
 sign.scale.setScalar(size);
 const board=original.clone();
 board.position.set(0,-2.34,-.83);
 sign.add(board);
 // Relief follows the tilt of the signboard, with a shallower profile
 // than a loose item. Its texture stays readable on the shaded face.
 const face=new T.Group();
 const symbol=asset(item,face);
 // Only the whole fruit, excluding its two partially eaten variants.
 if(item==='ObjAppleRed')for(const m of symbol.children)m.visible=m.name.startsWith('Apple1__');
 if(item==='TownLedger')symbol.rotation.x=Math.PI/2;
 if(item==='ItemPegasusBoots')symbol.rotation.y=-1.05;
 if(item==='ObjTreasureBox')symbol.rotation.x=.32;
 if(item==='TownCandy')symbol.rotation.x=.74;
 if(item==='ObjBed2')symbol.rotation.set(.46,1.26,0);
 const bounds=new T.Box3().setFromObject(symbol);
 const span=bounds.getSize(new V());
 const scale=Math.min(1.27/span.x,.97/span.y);
 symbol.scale.multiplyScalar(scale);
 bounds.getCenter(symbol.position).multiplyScalar(-scale);
 face.position.set(0,.76,.095);
 face.rotation.x=-.37;
 face.scale.z=Math.min(.48,.22/(span.z*scale));
 sign.add(face);
 symbol.traverseVisible(m=>{
  if(!m.isMesh)return;
  if(!townReliefs.has(m.material)){
   const paint=m.material.clone();
   paint.emissiveMap=paint.map;
   if(item==='DarkBell'||item==='TownCandy')paint.emissive.setRGB(.91,.76,.56);
   else paint.emissive.setRGB(.45,.4,.32);
   townReliefs.set(m.material,paint)
  }
  m.material=townReliefs.get(m.material)
 });
 return board
}
function buildArchitecture(id){
 if(!['town','returnTown','field','east','south','woods','north','trilby'].includes(id))return;
 const half=Math.PI/2;
 function fit(key,x,z,width,depth,height,y=0,turn=false){
   const o=asset(key,active,x,z,1,y),v=cache[key].size;
   o.scale.set((turn?depth:width)/v.x,height/v.y,(turn?width:depth)/v.z);
   if(turn)o.rotation.y=half;
   o.userData.staticLA=true;
   return o
 }
 // Models point south, so use the front threshold rather than the roof
 // center as the anchor. Values are measured against the collision footprint.
 function house(model,x,front,width=4.8,depth=3.45,height=3){
   return fit('Bd'+model,x,front-depth/2,width,depth,height)
 }
 function wall(x,z,w,d,h,mirror=false){
   const o=fit('CastleWall',x,z,w,d,h*1.35,-h*.35);
   if(id==='north')royalStone(o);
   if(mirror)o.scale.x*=-1;
 }
 function turret(x,z,width,height){
   // The corner spire and submerged support are separate shapes in Field_08I.
   if(!library.KeepSpire){
     const [shapes,maps]=library.CastleWall;
     library.KeepSpire=[shapes.filter(s=>s[0].includes('Kanaletto_03')),maps]
   }
   const spire=fit('KeepSpire',x,z,width,width*1.32,height+.7,-.7);
   if(id==='north')royalStone(spire)
 }
 function plank(x,z,width,depth,across=true){
   // The intact LA planks sit .25 above the bottoms of their lashings.
   const deck=fit('ObjHookBridge',x,z,width,depth,.3,-.21,across);
   deck.userData.bridge=!(id==='returnTown'&&z===15)
 }
 function footbridge(x,z,width,depth){
   // ObjBridge depicts a collapsed span. Use the intact deck and timber
   // piles on the ROM's paired 968/969 edges, clear of the walking lane.
   // Woods end tiles 973/965 block just the outer half of the first
   // column on land. Center the terminal posts in those two quadrants.
   const lip=id==='woods'?.42:0;
   plank(x+lip/2,z,width+lip,depth);
   const n=Math.max(1,Math.ceil(width/2.5)),left=x-width/2+.17,length=width-.34+lip;
   for(const side of [-1,1]){
     const edge=z+side*(depth/2-(lip?.25:.14));
     for(let j=0;j<=n;j++){
       const pile=fit('WoodFenceSingle',left+length*j/n,edge,.24,.24,1.67,-1.02);
       pile.userData.bridge=true
     }
     const rail=fit('WoodFenceSingle',left,edge,.14,.14,length,.43);
     rail.rotation.z=-half;rail.userData.bridge=true;
     if(lip&&library.ShrineIvy){
       for(let j=0;j<n;j++){
         const leaf=fit('ShrineIvy',left+(j+(side>0?.36:.66))*length/n,edge,.57,.44,.28,.34);
         leaf.rotation.y=.73*j+side;leaf.userData.bridge=true
       }
     }
   }
 }
 function span(){
   // Runs of 968/969 form the opposite rail edges on field and forest bridges.
   const layer=new Uint16Array(raw64(terrain.bottom.types));
   for(let z=0;z<H;z++)for(let x=0;x<W;x++){
     const i=z*W+x;
     if(layer[i]!==968)continue;
     const depth=layer[i+W]===969?2:layer[i+W*2]===969?3:0;
     if(!depth)continue;
     let end=x+1;
     while(end<W&&layer[z*W+end]===968)end++;
     if(end-x>=2)footbridge((x+end)/2,z+depth/2,end-x,depth);
     x=end-1
   }
 }
 // Reuse the cottage rug with its original albedo and UVs.
 function furniture(part,name){
   if(!library[name]){
     const [shapes,maps]=library.MarinTarinHouse_01A;
     library[name]=[shapes.filter(s=>s[0].startsWith(part)),maps]
   }
 }
 function square(offset,festival){
   furniture('carpet','FairCarpet');
   for(const [x,z] of [[10,32],[15,32],[10,37],[15,37]]){
     fit('FairCarpet',offset+x,z,3.98,3.98,.01,.024);
     // Keep the storyteller's gathering free of tables.
     if(festival?x===10&&z===37:x===15)continue;
     // The eight USA half-tile masks together cover exactly 3 x 1.
     // Keep the walkable corners and the lane between counters open.
     fit('MarketTable',offset+x,z+1,3,1,.785,.035);
     if(festival&&x===15&&z===37){
       // Leave all three places free for the script's prize reveal.
       fit('MarketTill',offset+x-1.5,z-.5,.82,.72,.69,.035).rotation.y=-.16;
       continue
     }
     const rows=x===10&&z===32?
       ['ObjAppleGreen','ItemSleepyMushroom','ObjAppleRed','ObjAppleGreen','ItemSleepyMushroom']:
       ['ObjAppleRed','ObjTableBananas','ItemPineapple','ObjTableBananas','ObjAppleRed'];
     function produce(key,dx,dz,size,angle){
       const o=asset(key,active,offset+x+dx,z+dz,size,.82),v=cache[key].size;
       // Scale each item uniformly to its row, accounting for rotation.
       const c=abs(cos(angle)),s=abs(sin(angle));
       o.scale.setScalar(Math.min(o.scale.x,.56/(c*v.x+s*v.z),.49/(c*v.z+s*v.x)));
       o.rotation.y=angle;o.userData.staticLA=true
     }
     rows.forEach((key,j)=>produce(key,(j-2)*.59,1.25,key==='ItemPineapple'?.88:.58,(j-2)*.24));
     for(const dx of [-1.13,-.39,.39,1.13])produce(dx<0?'ObjAppleGreen':'ObjAppleRed',dx,.75,.46,dx)
   }
 }
 // Build the rental lots with the street, before packScenery samples
 // the raised west terrace. The stone foundations are .28 above grade.
 function rentals(){
   const s=dungeon.town||{},base=.27;
   function facade(x,z,tenant,wide=false){
     // The native shells have open windows and archways. Recess the
     // panels inside the frames so the pavement cannot show through.
     function panel(u,v,y,w,h,tint,glow=0){
       shrineModel('ShrineBoard',active,u,v,w,.07,h,base+y,0,tint,glow).rotation.x=-half
     }
     panel(x,z-.24,.6,1.24,1.24,0x23152a);
     for(const side of [-1,1]){
       const u=x+side*(wide?1.48:1.13),y=base+(wide?.38:.54);
       panel(u,z-.06,.82,.77,.93,0xffdf98,tenant?0xb76f29:0x754421);
       fit('WoodFenceSingle',u,z-.024,.058,.056,.91,y);
       fit('WoodFenceSingle',u-.35,z-.022,.052,.054,.7,y+.29).rotation.z=-half
     }
     if(tenant){
       // Keep the rug on the flat part of the threshold. Tint it to
       // match the current tenant's charm, including after a reload.
       const color={23:0xa41f22,24:0x174eaa,25:0x107448}[tenant];
       shrineModel('FairCarpet',active,x,z+(wide?.25:.22),.98,.016,.4,.335,0,color,color)
     }
   }
   fit('BdBanana',43.5,52.585,4.99,3.13,2.94,base);
   facade(43.5,53.67,s.eastTenant,true);
   const tenant=townRent.thirdTenant();
   if(tenant){
     // The garden shares the west rental's four-tile foundation. Keep
     // the roof low enough to see Gorman on the path behind the house.
     const x=townRent.thirdDoor.x/16,z=townRent.thirdDoor.y/16;
     fit('BdMarinTarin',x,z-1.5,3.98,2.98,2.52,base);
     facade(x,z-.54,tenant);
     fit('PanelUpstairs',x,z+.27,1.17,.73,.34,-.032);
     for(const side of [-1,1]){
       const u=x+side*1.3;
       fit('ObjHousePot',u,z-.32,.45,.45,.38,base);
       fit('FieldFlower1',u,z-.32,.57,.53,.32,base+.27)
     }
   }
   if(s.westHouse){
     fit('BdUlrira',4,26.5,3.98,2.98,2.88,base);
     facade(4,27.46,s.westTenant)
   }else if(s.workSite){
     for(const x of [2.28,5.72]){
       for(const z of [25.88,27.76])fit('WoodFenceSingle',x,z,.31,.31,2.03,base);
       fit('ShrineBoard',x,26.82,.33,2.28,.14,base+1.88)
     }
     for(const z of [25.88,27.76]){
       fit('ShrineBoard',4,z,3.88,.35,.18,base+1.91);
       fit('ShrineBoard',4,z,3.89,.17,.16,base+.72)
     }
     for(const z of [26.13,26.84,27.55])fit('ShrineBoard',4,z,3.38,.67,.15,base)
   }
 }
 function city(festival){
   const shift=festival?0:19;
   square(shift,festival);
   // East-facing shop doors are centred on the two half-tiles in rows
   // 32/33, 36/37 and 40/41. Keep the four-tile bays separate, including
   // their roof edges. The reunion adds Rem's sign to the same building.
   const rem=fit('BdShop',shift+2.35,33,4.62,3.94,3.28,0,true);
   if(!festival&&dungeon.wild?.reunion)townSign(rem,'ItemPegasusBoots',1.22,2.12,0,.52);
   const simon=fit('BdUlrira',shift+2.13,37,4.23,3.95,2.95,0,true);
   townSign(simon,'ItemSleepyMushroom',1.01,2.08,.12,.52,.9);
   const figurines=fit('BdMarinTarin',shift+2.33,41,3.91,3.94,2.89,0,true);
   townSign(figurines,'ItemSecretSeashell',.96,2.13,.1,.52,.91);
   const bakery=fit('BdBanana',shift+22.72,31,4.42,3.92,2.94,0,true);
   bakery.rotation.y=-half;
   townSign(bakery,'TownCandy',-1.11,1.98,.12,-.52);
   townSign(house('Shop',shift+6.5,47,4.94,3.94,3.07),'ObjAppleRed',0,1.98,.97);
   townSign(house('MarinTarin',shift+18.5,47,4.94,3.94,3.07),'ItemShield',0,2.22,1.18);
   townSign(house('Shop',shift+22.5,38,4.94,3.94,3.07),'ObjTreasureBox',0,1.98,.97);
   // Both town variants share the north row too. The 784 tiles behind
   // the south-facing doors are open ground beneath the upper roof art.
   const upper=house('BedRoom',shift+.5,4.98,4.94,1.94,2.44);
   if(!festival)townSign(upper,'TownLedger',0,1.84,.56,0,.77);
   townSign(house('Library',shift+3.5,11.06,4.94,2.05,2.79),'TownLedger',0,2.38,.68,0,.92);
   house('BedRoom',shift+25.5,20,4.94,3.94,2.93);
   // Gatehouse's lane sits 0.75 units to the right of its source pivot.
   // Remove only the two strips of level bridge decking and the narrow
   // lips beneath them. The steps sit on a slope below those strips.
   const gate=fit('Gatehouse',shift+11.97,21.28,10.6,4.8,5.25,-1.82);
   for(const m of gate.children){
     if(m.name.endsWith('Kanaletto_06'))m.visible=false;
     if(!m.name.endsWith('Kanaletto_07'))continue;
     const original=m.geometry;
     if(!stairGateGeometry){
       const g=original.clone(),p=g.attributes.position,idx=g.index.array,tris=[];
       for(let i=0;i<idx.length;i+=3){
         const tri=[idx[i],idx[i+1],idx[i+2]];
         if(tri.every(n=>p.getY(n)<3.05&&p.getX(n)>-1.52&&p.getX(n)<3.02))continue;
         tris.push(...tri)
       }
       g.setIndex(tris);stairGateGeometry=g
     }
     m.geometry=stairGateGeometry
   }
   wall(shift+8.1,22.58,2.55,1.6,1.75);
   wall(shift+16.9,22.58,2.55,1.6,1.75,true);
   for(const x of [9.5,15.5])turret(x+shift,21.9,1.84,4.1);
   townBridge.art();
   if(festival){
     fit('TownFountain',3,25.6,...streetBasin).getObjectByName(fountainWater).visible=false;
     wall(5.5,1.4,11,2.9,3.2);
     wall(19.5,1.4,11,2.9,3.2,true);
   }else{
     // Pool water is about 58% of the way up the Fairy Fountain mesh.
     fit('TownFountain',22,25.6,...streetBasin).getObjectByName(fountainWater).visible=false;
     fit('TownWell',47.55,39.7,1.95,1.95,2.35,-1.1);
     const corner=house('HyruleHouse00',50.5,7,4.92,1.98,2.79);
     fitTownDoorway(corner,7,true);
     // Pair the school bells and inn beds across their separate lots.
     // Keep the walk-behind cells north of the shallow roofs exposed.
     townSign(corner,'DarkBell',0,2.38,.65,0,.85);
     for(const [x,z,w,d,h,item] of [
       [4.5,11,4.94,4.65,3.06,'TownEnvelope'],
       [44.5,10,4.94,1.98,2.61,'DarkBell'],
       [54.5,28,4.94,3.92,2.86,'ObjBed2'],
       [58.5,34,4.95,4.52,3.12,'ObjBed2'],
       [56.5,38,5.19,1.98,2.68,'ObjBed2']
     ]){
       const model=item==='TownEnvelope'?'HyruleHouse05':
        item==='DarkBell'?'HyruleHouse00':'HyruleHouse01';
       const building=house(model,x,z,w,d,h);
       if(model==='HyruleHouse00'||model==='HyruleHouse01')fitTownDoorway(building,z);
       townSign(building,item,0,h*.85,d/2-.35,0,.85)
     }
     for(const [model,x,z,w,d,h] of [
       ['Shop',9.5,22.64,4.85,3.57,3.08],['Ulrira',3.5,36.63,4.96,3.46,3.02],
       ['RapidsRide',9.2,45.08,4.35,3.05,2.81],
       // BdMadam's arch is left of centre, at the dojo's x=312.
       // Its west wall leaves the Minish strip in column 17 open.
       ['Madam',20.04,56.98,3.94,4.08,2.89],
       ['Ulrira',46.5,47.39,4.96,3.33,2.97],['MarinTarin',52.5,47.83,4.94,3.77,3.07],
       ['Shop',59.5,53.27,4.89,3.21,3.05]
     ])house(model,x,z,w,d,h);
     rentals();
     for(const [x,w] of [[5,10],[17,8],[25.5,9],[38,10],[48,10],[58,10]])wall(x,1.45,w,2.85,3);
     plank(14.5,15,7,2);
     plank(13,50,5,2)
   }
 }
 switch(id){
   case 'field':
     // Two-section cottage. The main arch is 1.08 tiles left of center.
     house('Madam',42.08,25,6.8,4.53,4);
     // Keep the river gap [11,14) and the northern road [29,34) open.
     for(const [x,w] of [[5.5,11],[17.75,7.5],[25.25,7.5],[38,8],[46,8],[53.5,7],[60,6]])
       wall(x,1.6,w,3.25,3.55);
     span(); break;
   case 'north':
     wall(27.5,-.1,8.1,3.4,6.3);
     wall(35.5,-.1,8.1,3.4,6.3,true);
     royalStone(fit('Castle',30.73,1.85,15.4,6.35,10.6,-.06));
     wall(4.5,1.8,9,3.6,3.4);
     wall(59.5,1.8,7,3.6,3.4,true);
     wall(17.16,2.4,11.44,4.1,5.3);
     wall(45.06,2.4,13.4,4.1,5.3,true);
     wall(24.2,5.2,10.1,2.3,3.8);
     wall(38.8,5.2,10.1,2.3,3.8,true);
     // Carry the brickwork through the two solid piers (columns
     // 21–26 and 36–41). Leave both swimming lanes beside the deck.
     if(!library.KeepPier){
       const [shapes,maps]=library.CastleWall;
       library.KeepPier=[shapes.filter(([name])=>!name.includes('Kanaletto_03')),maps]
     }
     for(const x of [24,39])royalStone(fit('KeepPier',x,6.39,4.95,2.55,3.05,-1.09));
     for(const x of [22,26,37,41])turret(x,6.9,2.13,5.9);
     // Carry the coping out over the exposed stone supports. The inner
     // pair ends at row five, clear of the two drawbridge drops.
     for(const side of [-1,1]){
       const outer=31.5+14.5*side,inner=31.5+2*side;
       royalStone(royalSlab(active,outer,4.14,1.99,2.95,1.65,-.79,0,'stone'));
       royalSlab(active,outer,4.14,2.07,.23,1.71,2.13);
       royalStone(royalSlab(active,inner,4.48,.95,1.9,.92,-.72,0,'stone'));
       royalStone(royalSlab(active,inner,4.48,.99,.18,.99,1.16))
     }
     // Keep the passage behind the threshold dark. Its three paving
     // stones meet the existing deck without raising the walking floor.
     royalSlab(active,31.5,2.45,3.08,.29,1.24,-.279,0,'base');
     for(const x of [30.48,31.5,32.52])royalStone(royalSlab(active,x,3.6,1.02,.52,1.14,-.505));
     plank(31.5,6.5,3.2,5,false);
     plank(8.5,38,3,2);plank(14.5,38,3,2);break;
   case 'town':city(true);break;
   case 'returnTown':city(false);break;
   case 'east':house('RapidsRide',4,5,4.25);span();break;
   case 'south':case 'trilby':span();break;
   case 'woods':{
     if(typeof belariHut==='function')belariHut();
     for(const e of townRoomsData.exits.woods||[])if(e.shape==='DIG'){
       const i=(e.src>>6)*W+(e.src&63);
       entrances.digging(e.x/16,e.y/16,1,landTypes[i]!==624,'marsh')
     }
     house('Ulrira',44,5.6,4.3,3.2,3.1);
     // The central shrine doorway is the only type 998 tile at (28,37).
     fit('WoodsShrine',28.5,35.9,7.65,4.16,4.1,-.28);
     // The shrine roof and hedges use a different tile bank than forest trees.
     const bottom=new Uint16Array(raw64(terrain.bottom.tiles));
     for(const [i,tile] of bottom.entries()){
       const x=i%W+.5,z=Math.floor(i/W)+.5;
       if(tile===703||tile===719||tile===727)fit('LACanopy',x,z,1.14,1.39,1.22);
       if(tile>=680&&tile<=686&&tile!==683)fit('FieldFlower1',x,z,.54,.52,.32);
       if(tile>=712&&tile<=718&&tile!==715)fit('FieldFlower3',x,z,.48,.46,.3);
       if(tile===1009||tile===1040||tile===1056||tile===1058){
         if(x===33.5&&z>37&&z<43)fit('LAGrassSingle',x,z,.88,.88,.32)
       }
     }
     for(const x of [26.5,30.5])fit('FieldFlower1',x,38.2,1.25,1.03,.82);
     for(const x of [26.25,27.75,29.25,30.75])
       for(const z of [34.85,36.1])fit('LACanopy',x,z,2.1,1.95,1.22,3.16);
     span();break;
   }
 }
}
