'use strict';
// Visual instances only. Coordinates are local 16 px tile boundaries. Keep
// collisions, room exits, script anchors and delayed entities in ROM space.
let stairGateGeometry;
const townWing=new WeakMap();
const townRoofs=new WeakMap(),townReliefs=new WeakMap();
// The school and the inn have multiple entrances. Glaze just the roofs
// of the repeated library model, retaining the native diamond masonry,
// flowers, window frames and the shortened west wing by the Minish lane.
function townGlaze(house,color){
 const body=house.children.find(m=>m.name.startsWith('body__'));
 const original=body.geometry;
 if(!townRoofs.has(original))townRoofs.set(original,new Map());
 const finishes=townRoofs.get(original);
 if(!finishes.has(color)){
  const geometry=original.clone(),p=geometry.attributes.position;
  const rgb=[],tint=new T.Color(color);
  for(let i=0;i<p.count;i++){
   if(p.getY(i)>=1.74)rgb.push(tint.r,tint.g,tint.b);
   else rgb.push(1,1,1)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const material=body.material.clone();
  material.vertexColors=true;
  finishes.set(color,{geometry,material})
 }
 Object.assign(body,finishes.get(color))
}
// Mount the shop's carved board and flowers above the eaves. Face side
// doors partly towards the camera so the mark reads from the street.
// The mount uses the building's ground sample, independent of walk height.
function townSign(house,item,dx,y,dz,turn=0,size=1){
 // The first shop in either town already loaded this board. Share its
 // geometry and native surface maps with every other sign in the batch.
 const original=cache.BdShop.root.children.find(m=>m.name.startsWith('signboard_flower__'));
 const stock=house.getObjectByName(original.name);
 if(stock)stock.visible=false;
 const mount=group(active,house.position.x,y,house.position.z);
 mount.name=item;
 mount.userData.townSign=house.name;
 const sign=group(mount,dx,0,dz);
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
 })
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
   if(mirror)o.scale.x*=-1;
 }
 function turret(x,z,width,height){
   // The corner spire and submerged support are separate shapes in Field_08I.
   if(!library.KeepSpire){
     const [shapes,maps]=library.CastleWall;
     library.KeepSpire=[shapes.filter(s=>s[0].includes('Kanaletto_03')),maps]
   }
   fit('KeepSpire',x,z,width,width*1.32,height+.7,-.7)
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
     fit('TownFountain',3,25.6,4.4,2.7,3.8,-1.92);
     wall(5.5,1.4,11,2.9,3.2);
     wall(19.5,1.4,11,2.9,3.2,true);
   }else{
     // Pool water is about 58% of the way up the Fairy Fountain mesh.
     fit('TownFountain',22,25.6,4.4,2.7,3.8,-1.92);
     fit('TownWell',47.55,39.7,1.95,1.95,2.35,-1.1);
     // The west wing of the north-east house shares a tile with the
     // Minish alley (type 454). Shorten that wing in local space, leaving
     // the door centred on column 50 and the other library meshes alone.
     const corner=house('Library',50.5,7,4.92,1.98,2.79);
     for(const m of corner.children){
       const source=m.geometry;
       if(!townWing.has(source)){
         const g=source.clone(),p=g.attributes.position;
         for(let i=0;i<p.count;i++){
           const x=p.getX(i);
           if(x<-.75)p.setX(i,-.75+(x+.75)*.4)
         }
         g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
         townWing.set(source,g)
       }
       m.geometry=townWing.get(source)
     }
     // Pair the school bells and inn beds across their separate lots.
     // Keep the walk-behind cells north of the shallow roofs exposed.
     townGlaze(corner,0x83cee0);
     townSign(corner,'DarkBell',0,2.38,.65,0,.85);
     for(const [x,z,w,d,h,item,glaze] of [
       [4.5,11,4.94,4.65,3.06,'TownEnvelope',0xff8e78],
       [44.5,10,4.94,1.98,2.61,'DarkBell',0x83cee0],
       [54.5,28,4.94,3.92,2.86,'ObjBed2',0xc49ada],
       [58.5,34,4.95,4.52,3.12,'ObjBed2',0xc49ada],
       [56.5,38,5.19,1.98,2.68,'ObjBed2',0xc49ada]
     ]){
       const building=house('Library',x,z,w,d,h);
       townGlaze(building,glaze);
       townSign(building,item,0,h*.85,d/2-.35,0,.85)
     }
     for(const [model,x,z,w,d,h] of [
       ['Shop',9.5,22.64,4.85,3.57,3.08],['Ulrira',3.5,36.63,4.96,3.46,3.02],
       ['RapidsRide',9.2,45.08,4.35,3.05,2.81],
       // BdMadam's arch is left of centre, at the dojo's x=312.
       // Its west wall leaves the Minish strip in column 17 open.
       ['Madam',20.04,56.98,3.94,4.08,2.89],
       ['Ulrira',46.5,47.39,4.96,3.33,2.97],['MarinTarin',52.5,47.83,4.94,3.77,3.07],
       ['Banana',43.5,54.15,4.99,3.13,2.94],['Shop',59.5,53.27,4.89,3.21,3.05]
     ])house(model,x,z,w,d,h);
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
     fit('Castle',30.73,1.85,15.4,6.35,10.6,-.06);
     wall(4.5,1.8,9,3.6,3.4);
     wall(59.5,1.8,7,3.6,3.4,true);
     wall(17.16,2.4,11.44,4.1,5.3);
     wall(45.06,2.4,13.4,4.1,5.3,true);
     wall(24.2,5.2,10.1,2.3,3.8);
     wall(38.8,5.2,10.1,2.3,3.8,true);
     for(const x of [22,26,37,41])turret(x,6.9,2.13,5.9);
     plank(31.5,6.5,3.2,5,false);
     plank(8.5,38,3,2);plank(14.5,38,3,2);break;
   case 'town':city(true);break;
   case 'returnTown':city(false);break;
   case 'east':house('RapidsRide',4,5,4.25);span();break;
   case 'south':case 'trilby':span();break;
   case 'woods':
     if(typeof belariHut==='function')belariHut();
     // Surface faces of the two Lake Woods Cave digging entrances.
     for(const e of townRoomsData.exits.woods||[])if(e.shape==='DIG'){
       const x=e.x/16,z=(e.src>>6)+.5;
       fit('ObjFilledWall',x,z,2.85,1.04,1.09,-.03);
       for(const dx of [-1,1])fit('ObjCaveRock',x+dx*1.22,z+.28,.5,.5,.51,-.04)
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
