'use strict';
// The rendered model consumes the same local tile coordinates as sky.js.
// Static props are batched by packScenery. Actors and moving props keep their
// own roots, skeletons and clocks, independent of the two collision grids.
const skyArt=(()=>{
 const motions=[],ghostPaint=new WeakMap();
 const height=(x,z)=>sky.ground(x,z);
 const contains=(x,z)=>x>=0&&z>=0&&x<W&&z<H;
 const type=(x,z)=>contains(x,z)?landTypes[(z|0)*W+(x|0)]:0;
 const hole=t=>t>=803&&t<=811;
 const wet=t=>t>=56&&t<=60||t===1068||t===1073||t===1075||skyVeil.deep(t);
 const shades={violet:0xaa96de,dark:0x515889,gold:0xffd185,pale:0xffedcc,sea:0x89e2e8};
 const directions=[[-1,0],[0,-1],[1,0],[0,1]];
 const cardinal=(x,z,test)=>directions.some(([dx,dz])=>test(type(x+dx,z+dz)));
 function reset(){motions.length=0}
 function animate(dt){for(const action of motions)action(dt)}
 function put(key,x,z,w,h,d,y=height(x,z),turn=0,tint=0,glow=0){
  const o=shrineModel(key,active,x,z,w,h,d,y,turn,tint,glow);
  o.userData.bridge=true;return o
 }
 // Rectangular partial masks use NW, NE, SW, SE bits 8, 4, 2, 1.
 // Keep the model centred on the solid half or quarter of the cell.
 function footprint(x,z,c){
  const west=!!(c&10),east=!!(c&5),north=!!(c&12),south=!!(c&3);
  return {x:x+.5+(east-west)*.25,z:z+.5+(south-north)*.25,w:west===east?1:.5,d:north===south?1:.5}
 }
 // The near walls share the bevel and masonry atlas of the original
 // shrine. Cache the tinted materials here so neither the shrine nor
 // the castles inherit the crypt and palace finishes.
 const finishes={
  glaze:[.28,1.08,5.25],bronze:[1.95,1.1,.59],indigo:[.28,.53,2.77],
  jade:[.21,1.47,3.8],lilac:[.56,1,5.56],patina:[.25,.78,2.86],
  ochre:[1.08,.88,.84],shale:[.65,.53,1.17],lichen:[.39,.79,1.62],sienna:[.62,.49,.59],
  cloud:[.65,1.59,4.19],honey:[1.53,1.26,.94]
 };
 const stones=new Map();
 function slab(x,z,w,h,d,y,tone,turn=0){
  const o=put('ObjDungeonCollapseTileLv01',x,z,w,h,d,y,turn);
  const brick=tone==='indigo'||tone==='patina'||tone==='shale';
  entranceStone(o,brick?6:0);
  const mesh=o.children[0];
  if(!stones.has(tone)){
   const m=mesh.material.clone();
   m.color.setRGB(...finishes[tone]);m.emissiveMap=m.map;
   m.emissive.copy(m.color).multiplyScalar(brick?.24:.42);
   stones.set(tone,m)
  }
  mesh.material=stones.get(tone);
  return mesh
 }
 function course(x,z,w,turn,y,h,finish,d=1){
  const side=finish==='glaze'||finish==='bronze'?'indigo':'patina';
  const count=Math.ceil(w/1.66),length=w/count;
  const block=(offset,width,bottom,height,depth,tone)=>{
   if(turn)slab(x,z+offset,depth,height,width,bottom,tone);
   else slab(x+offset,z,width,height,depth,bottom,tone)
  };
  const top=y+h;
  block(0,w,y-.083,h+.01,d*.87,side);
  block(0,w,y-.075,Math.min(.26,h*.29)+.075,d*.984,side);
  block(0,w,top-.187,.102,d*.975,'bronze');
  for(let i=0;i<count;i++){
   const offset=(i+.5)*length-w/2;
   block(offset,length-.012,y-.037,h-.101,d*.93,side);
   block(offset,length-.006,top-.119,.119,d,finish)
  }
 }
 function gustaf(x,z,y=0){
  const king=asset('CastleKing',active,x,z,1.96,y);
  // Keep the eye and mouth texture variants on this rig only. The King's
  // material cache is shared with the earlier castle assembly.
  function spirit(mat){
   if(!ghostPaint.has(mat)){
    const m=mat.clone();
    m.transparent=true;m.opacity=.77;m.depthWrite=false;
    m.color.setHex(0x99deff);m.emissive.setHex(0x235594);
    ghostPaint.set(mat,m)
   }
   return ghostPaint.get(mat)
  }
  king.traverse(m=>{if(m.isMesh){m.material=spirit(m.material);m.castShadow=false}});
  for(const slot of king.animation.faces)slot.variants=slot.variants.map(spirit);
  king.userData.name='King Gustaf';
  return king
 }
 function funnel(x,z,y=0,size=1){
  const g=group(active,x,y,z);g.scale.setScalar(size);
  flameProps.whirlwind(g);return g
 }
 function cloud(x,z,y=0,size=1,depth=.82*size){
  // A single draw per diggable cell, still individually removable.
  return shrineModel('SkyCloud',active,x,z,1.195*size,.77*size,depth,y,0,0xdfedff,0x829dd0)
 }
 // Keep all four colors on the original feather UVs and one shared material.
 const vaneShapes=new Map();
 function pinwheel(x,z,y=0,fixed=false){
  const g=group(active,x,y,z),hub=group(g,0,.86,.06);
  g.userData.bridge=true;
  shrineModel('WoodFenceSingle',g,0,0,.067,.88,.067,0,0,0xe59654);
  const colors=[0xff5d7e,0x55ccfb,0xffcb45,0xa08aff];
  const c=Math.floor(x*43+z*13)%4;
  for(let i=0;i<4;i++){
   const vane=group(hub);vane.rotation.z=i*pi/2;
   const f=shrineModel('SkyFeather',vane,.205,.05,.43,.23,.053,0,0,0xffffff,0x261506);
   const mesh=f.children[0],hex=colors[(i+c)&3];
   if(!vaneShapes.has(hex)){
    const shape=mesh.geometry.clone(),color=new T.Color(hex);
    const rgb=new Float32Array(shape.attributes.position.count*3);
    for(let j=0;j<rgb.length;j+=3)color.toArray(rgb,j);
    shape.setAttribute('color',new T.BufferAttribute(rgb,3));
    vaneShapes.set(hex,shape)
   }
   mesh.geometry=vaneShapes.get(hex);mesh.material.vertexColors=true;
   f.rotation.x=-.57
  }
  shrineModel('ObjBlueQuartz',hub,0,.088,.117,.127,.116,-.053,0,0xffea85,0x774108);
  hub.rotation.z=x-z;
  if(!fixed)motions.push(dt=>{hub.rotation.z-=dt*2.7});
  return g
 }
 function cap(x,z,w,h,y,tint=shades.pale){
  put('StonePillar',x,z,w,h,w,y-.03,0,tint);
  put('ObjPedestal',x,z,w*1.04,.135,w*1.04,y+h-.103,0,tint)
 }
 function lamp(x,z,y){
  put('ObjDungeonStandLamp',x,z,.71,.88,.71,y);
  palaceArt.lampRim(x,z,y,1.04);
  const f=shrineFire(active,x,y+.76,z,.81);
  f.userData.bridge=true
 }
 function arch(x,z,y,scale=1,tint=shades.gold){
  put('ObjCaveRock',x,z-.32*scale,1.57*scale,1.43*scale,.45*scale,y-.09,0,0x171121);
  for(const side of [-1,1])cap(x+side*.91*scale,z,.39*scale,1.26*scale,y,tint);
  put('StoneWall',x,z,2.38*scale,.38*scale,.77*scale,y+1.23*scale,0,tint);
  put('ObjPedestal',x,z+.37*scale,.41*scale,.17*scale,.42*scale,y+1.4*scale,0,tint).rotation.x=pi/2
 }
 // Restrict each wall course to a continuous run of occupied cells.
 function courses(cells,draw,level){
  for(const i of cells){
   const x=i%W,z=i/W|0;
   let a=1,b=1;
   const matches=k=>cells.has(k)&&(!level||level[k]===level[i]);
   while(a<5&&x+a<W&&matches(i+a))a++;
   while(b<5&&matches(i+b*W))b++;
   const side=b>a,length=Math.max(a,b),turn=side?pi/2:0;
   for(let j=0;j<length;j++)cells.delete(i+j*(side?W:1));
   draw(x+(side?.5:length*.5),z+(side?length*.5:.5),length,turn,i)
  }
 }
 function rail(x,z,w,turn,y,tint){
  const form=(sx,sy,sz,offset)=>put('WoodFenceSingle',x,z,sx,sy,sz,y+offset,turn,tint);
  form(w,.113,.109,.42);form(w,.08,.08,.157);
  const count=Math.ceil(w*1.45);
  for(let j=0;j<count;j++){
   const d=(j+.5)*w/count-w*.5;
   put('WoodFenceSingle',x+d*cos(turn),z+d*sin(turn),.131,.701,.131,y-.037,turn,tint)
  }
 }
 function steps(x,z,t){
  const y=height(x+.5,z+.5);
  if(t===145||t===146||t===143||t===144){
   const down=t===146||t===144;
   if(t===144&&type(x-1,z)===t)return;
   const w=type(x+1,z)===t?2:1;
   if(down){
    for(const side of [-1,1])put('StoneWall',x+w*.5+side*(w*.5+.086),z+.5,.199,.86,1.21,y-.68,0,shades.pale);
    put('StoneWall',x+w*.5,z-.054,w+.31,.88,.18,y-.69,0,shades.pale);
   }
   const tower=terrain.area===48;
   put(down?'PanelDownstairs':'PanelUpstairs',x+w*.5,z+.5,w+.015,.72,1.09,
     y-(down?.61:.075),0,tower?(down?0xa9d0ef:0xffe6b1):0xffddb4,
     tower?(down?0x12223b:0x633e10):down?0x582e12:0);
   if(tower){
    // Warm rising treads, a cool recess and a brass lip flush with
    // the landing. Both side returns stay outside the transfer tile.
    slab(x+.5,z+1.106,.99,.063,.149,y-.038,down?'cloud':'honey');
    for(const side of [-1,1])slab(x+.5+side*.573,z+.97,.14,.12,.19,y+.038,'bronze')
   }
  }else if(t===135||t===963){
   if(type(x,z-1)===t||type(x-1,z)===t)return;
   let d=1,w=1;
   while(type(x,z+d)===t)d++;
   while(type(x+w,z)===t)w++;
   const hi=height(x+.5,z+.005),lo=height(x+.5,z+d-.005);
   // The tomb and roof flights have another half-tread on either side.
   const span=t===963||type(x-1,z)===1118&&type(x+w,z)===1119?w+1:w+.015;
   put('PanelUpstairs',x+w*.5,z+d*.5,span,Math.max(.29,hi-lo+.04),d,lo-.019,0,shades.pale,0x331e11)
  }
 }
 function rug(top,x,z,w,d,color,y=.012){
  if(color===0xe42163||color===0xc3295b||color===0xfa9945){
   top('rug',x,z,x+w,z+d,y,0xffddbe,1,[0,0,1,1],[1.3,1.3,1.3,1.3]);return
  }
  top('paving',x,z,x+w,z+d,y,shades.gold,2);
  top('carpet',x+.075,z+.075,x+w-.075,z+d-.075,y+.009,color,3,null,[2,2,2,2])
 }
 // Keep the frame of the LA house panel, with a low cut stone sill
 // facing the camera. The two stair beacons sit at 1.99 on this cap.
 function houseWall(x,z,w,turn,y,h,tower){
  const tone=tower?'cloud':'honey',base=tower?'patina':'sienna';
  finishHomeWall(put('HomeWall',x,z,w-.003,h-.078,.939,y-.054,turn,tower?0xd4e8ff:0xffd185));
  slab(x,z,w-.002,.054+Math.min(.22,h*.29),.984,y-.054,base,turn);
  slab(x,z,w-.003,.098,.986,y+h-.177,tower?'bronze':'sienna',turn);
  const count=Math.ceil(w/1.53),step=w/count;
  for(let j=0;j<count;j++){
   const offset=(j+.5)*step-w/2;
   slab(x+offset*cos(turn),z+offset*sin(turn),step-.008,.151,.998,y+h-.101,tone,turn)
  }
 }
 function house(id,{top}){
  const hut=id==='h34_18',n=terrain.no;
  // The four floors share a stair layout. The weaving and wind vanes
  // identify the floor at both ends of the passage to the north rooms.
  const dye=[new T.Color(.74,2.73,2.1),new T.Color(5.3,.8,1.14),
   new T.Color(.38,3.54,.64),new T.Color(1.2,.89,2.83)][n];
  function runner(x,z,w,d){
   top('paving',x,z,x+w,z+d,.012,new T.Color(2.4,1.67,.68),2);
   top('carpet',x+.08,z+.08,x+w-.08,z+d-.08,.021,dye,3,null,[.86,1.92,1.92,.86]);
   const span=Math.ceil(w/2);
   for(const v of [z+.17,z+d-.3])for(let i=0;i<span;i++){
    const u=x+.16+(w-.32)*i/span;
    top('shrinePaving',u,v,u+(w-.32)/span,v+.13,.029,0xffdb90,1,[6/768,482/768,176/768,514/768],[1.44,1,1,1.44])
   }
  }
  function beacon(x,z,y){
   put('FlameLantern',x,z,.56,.81,.56,y);
   shrineFire(active,x,y+.39,z,.54,!hut).userData.bridge=true
  }
  const bed=(x,z)=>put('ObjBed',x,z,1.91,1.44,2.83,.014);
  const chair=(x,z)=>put('HomeSeat',x,z,.866,.56,.866);
  const table=(x,z,w,d)=>put('HomeTable',x,z,w,1.03,d,.023);
  const fire=x=>{
   const y=height(x,2.13);
   if(y>0)put('StoneWall',x,2.5,2.99,y,1,0,0,shades.gold);
   put('Hearth',x,2.13,2.91,1.89,1.55,y);
   lightHearth(x,y+.26,2.29,.75).userData.bridge=true
  };
  for(const e of skyROM.entities[id])if(e.kind==='object'&&e.subtype===77){
   const x=e.x/16,z=e.y/16;
   if(e.type===1)put('HomeSeat',x,z,.88,.57,.88);
   // The reception shelves hang above a walkable strip. Keep the
   // width and horizontal anchors of both halves against the wall.
   else put('HomeShelf',x,z-e.height/32+.128,e.width/16-.013,.68,.32,1.15)
  }
  if(hut){
   rug(top,4,2,4,3,0xfa9945);bed(3,3);table(6,3,2,1.9);chair(7.5,3);
   fire(10.5);chair(11,4.52);lamp(12.5,4.5,0);
   // The cabinet starts halfway across column 10. Only its low
   // plinth continues into row 6, ending before the first loose jar.
   put('Drawer',11.75,5.5,2.48,1.02,.985);put('TownBook',12.35,5.51,.7,.14,.56,1.049);
   slab(11.25,6.22,1.48,.21,.53,-.043,'sienna');
   slab(11.25,6.22,1.49,.067,.54,.144,'honey');
   beacon(11.45,5.63,1.032);
   put('ShrineBoard',6.26,2,2.42,.13,.5,1.22);
   put('TownPlant',5.49,2,.48,.73,.45,1.34);
   put('WorkshopTools',6.64,2,1.09,.78,.4,1.34);
   return
  }
  // The bottom of each vane stays within the wall cap. The stair tile
  // between the beacons remains clear at both arrival heights.
  for(const x of [1.5,13.5])pinwheel(x,5.6,1.99);
  for(const j of [7,9])if(type(j,14)===427)beacon(j+.5,14.5,1.99);
  runner(6.6,15.28,5.79,1.95);
  // The field shortcut reaches only the first two floors. The roof
  // stair has its own moving guard and needs no permanent barrier.
  if(!sky.state().cloud?.tower){
   if(n===0)rail(7.5,19.12,.99,0,0,shades.gold);
   if(n===1)rail(8.5,14.94,.99,0,.056,shades.gold)
  }
  for(const z of [3.44,6.18,14.5])for(const x of [1.5,13.5])
   if(type(x,z)===427)put('ShrineIvy',x,z,.98,.44,.95,1.9,x+z,0x93d9aa);
  if(n===0){
   // The west end of the upper mask is a two-tile furnishing,
   // separate from the chests immediately to its right.
   put('Drawer',3,2.5,1.96,1.02,.972);
   put('TownPlant',2.52,2.48,.59,.78,.56,1.027);
   put('TownBook',3.44,2.54,.75,.14,.56,1.03);
   fire(11.5);runner(5,3.54,5,4);table(7.5,5.51,2.96,2.91);
   chair(5.5,5.5);chair(9.5,5.5)
  }else if(n===1){
   for(const x of [3,10]){
    runner(x-1,2,4,3);bed(x,3.47)
   }
   table(7,3,1.96,1.93);chair(7,4.5)
  }else if(n===2){
   runner(2,2,11,3);
   for(const x of [3,6,9,12])bed(x,3.47);
   table(9.5,7,2.97,1.91);chair(7.5,7);chair(11.5,7)
  }else{
   runner(5,2,5,3);runner(2,6.45,3,1.47);runner(2,13,3,1.47);
   for(const x of [5.77,9.23])put('SanctuaryBanner',x,2.04,1.28,1.73,.19,.28);
   for(const x of [4.5,10.5]){
    const y=height(x,2.5);
    if(y>0)put('StoneWall',x,2.5,.99,y,1,0,0,shades.gold);
    lamp(x,2.5,y)
   }
  }
  // Set the paired wicks on the inner wall face, clear of the ivy.
  for(const x of [2.26,12.74])lightSconce(put('WallSconce',x,5.06,.71,.85,.66,1.05,x<3?pi/2:-pi/2))
 }
 // Each shared corner receives the same amount of shelter from stone.
 // Measure the ROM wall faces, leaving room connectors and seals alone.
 function cornerShade(x,z,solid){
  const shade=(u,v)=>1-.165*(+solid(u-1,v-1)+solid(u,v-1)+solid(u-1,v)+solid(u,v));
  return [shade(x,z),shade(x,z+1),shade(x+1,z+1),shade(x+1,z)]
 }
 function graveFloor(id,{top,skirt,quad}){
  const n=terrain.no,m=terrain.area,crypt=m===104,houseRoom=m===34||m===48;
  const hall=id==='h51_0';
  const turquoise=m===41||m===52||crypt&&n<3,cave=m===50||m===51||m===52;
  const masonry=houseRoom?shades.gold:turquoise?0x90dafa:m===67?0xa9aac8:0xbdb1ec;
  const finish=turquoise?'jade':'lilac';
  const paint=new T.Color(...(turquoise?[.3,.73,2.52]:m===67?[.55,.61,1.78]:[.5,.51,1.82]));
  const brass=new T.Color(1.95,1.71,1.12);
  const walls=new Set(),trim=new Set();
  const flames=[];
  if(crypt)for(let i=0;i<landTypes.length;i++)if(landTypes[i]===118)flames.push([i%W,i/W|0]);
  let glaze=paint;
  const pave=(k,a,b,c,d,uv,col,shade)=>quad(k,a,b,c,d,uv,new T.Color(col).multiply(glaze),shade);
  if(!hall)top('rock',0,0,W,H,-2.36,0x181329);
  // Daylight spills onto the two approaches from the open south edge.
  const mouths=[];
  if(hall)for(let x=0;x<W;x++)if(type(x,H-1)===157)mouths.push(x+.5);
  function daylightAt(x,z){
   let light=0;
   for(const u of mouths)light+=Math.max(0,1-((x-u)/1.62)**2-((H-z)/3.87)**2);
   return 1+light*light*13
  }
  function hidden(x,z){
   return id==='h51_1'&&x>=14&&z===5||id==='h51_2'&&x<2&&z===5||
    id==='h51_4'&&x===9&&z<2||id==='h51_5'&&x===9&&z>H-3
  }
  const wall=(x,z)=>{
   const k=type(x,z);
   // The two blast tunnels replace their centre row or column only.
   // Keep the solid shoulders on both sides when the seal disappears.
   return !hidden(x,z)&&(k===427||groundCodes[z*W+x]===15&&(
    k>=916&&k<=956||m===51&&k>=209&&k<=256||crypt&&k===986)||hall&&k===915)
  };
  // The switch alcoves, tomb and pool have L-shaped corner masks.
  // Split only those corners into two short courses, leaving the open
  // quarter and the path between the two torches clear.
  function curb(x,z,c,y,rise=.29){
   function stone(bits){
    const p=footprint(x,z,bits);
    slab(p.x,p.z,p.w-.018,rise-.045,p.d-.018,y-.035,'patina');
    slab(p.x,p.z,p.w-.007,.096,p.d-.007,y+rise-.096,finish)
   }
   if(c===7||c===11||c===13||c===14){stone(c&12);stone(c&3)}
   else stone(c)
  }
  const shelter=(x,z)=>wall(x,z)||contains(x,z)&&sky.code(x,z,2)===15;
  const pit=(a,b)=>hole(type(a,b));
  // Low front courses reveal the landings at 47 degrees. Group only
  // cells at one level so the bevel never connects across a door.
  const levels=new Float32Array(W*H);
  const lane=(x,z)=>type(x,z)&&type(x,z)!==784&&!pit(x,z)&&!wall(x,z);
  const outside=(a,b)=>contains(a,b)&&(!type(a,b)||type(a,b)===784);
  for(let i=0;i<W*H;i++){
   const x=i%W,z=i/W|0,u=x+.5,v=z+.5,t=landTypes[i],y=height(u,v);
   const deck=id==='h104_0'&&x>=12&&x<23&&z>=1&&z<7;
   if(hole(t)||!t||t===784&&!deck)continue;
   if(wet(t)){
    top('shallows',x,z,x+1,z+1,y-.043,sky.depth(u,v)===1?0x9ffff1:0x3e84e2,3,null,cornerShade(x,z,wall));
    top('caustic',x,z,x+1,z+1,y-.031,0x82e0ff);continue
   }
   const c=groundCodes[i],edge=t===427||t>=916&&t<=956&&c===15;
   if(hall){
    // The full-width masks separate the pots from the lower passage.
    // Tile 915 closes the end of the course against the east bank.
    if(c===15&&(t===900||t===901))trim.add(i);
    if(c>=16&&c<=19){
     const dx=c===16||c===18?1:-1,dz=c<=17?1:-1;
     put('StoneWall',u+dx*.17,v+dz*.17,1.22,.95,.39,y-.08,dx*dz*pi/4,0x876564);
     put('ObjCaveRock',u+dx*.25,v+dz*.25,.62,0,0,y+.53,0,0xd3a477)
    }
   }
   if(wall(x,z)){
    if(hall||id==='h104_0'&&z===7||cardinal(x,z,k=>k!==427&&k!==784&&k>0&&(k<916||k>956))||
     !houseRoom&&c===15&&[-1,1].some(a=>lane(x+a,z-1)||lane(x+a,z+1)))walls.add(i);
    else if(houseRoom){
     // Close the four diagonal joins without adding a floor to the void.
     if(c===15&&[-1,1].some(a=>type(x+a,z-1)===11||type(x+a,z+1)===11))walls.add(i);
     else continue
    }
    if(houseRoom){
     // Continue the low front beam over the door mat (127). Keep both
     // returns beside the one-tile corridor below the upper wall.
     const front=type(x,z-1)===11||type(x,z-1)===127;
     levels[i]=front?.49:cardinal(x,z,k=>k===157||k===158||k===162)?.91:1.94
    }else{
     levels[i]=t===949||hall&&z>=H-2||id==='h104_4'&&z>=22?.27:
      id==='h104_0'&&z>=7&&z<9&&x>10&&x<25?.87:
      lane(x,z-1)||cave&&sky.type(u,v,2)===19?.54:cave?1.15:1.42
    }
   }
   const flight=crypt&&(t===963||t===1118||t===1119||t===1281||t===1282);
   const h=t===146||t===144?y-.54:flight?-.01:y;
   if(houseRoom)top('wood',x,z,x+1,z+1,h,m===34?0xeed398:0xffefb4,5,null,cornerShade(x,z,shelter).map(a=>a*1.34));
   else if(cave){
    const col=m===50?0xb2dea6:m===52?0x96e8e2:hall&&t===157?new T.Color(.84,1.04,1.74):0xe9bc93;
    const glow=1.77+.22*sin(.79*u+.34*v)+.14*cos(.48*u-.82*v);
    const shade=cornerShade(x,z,wall).map(a=>a*glow);
    if(hall&&z>=H-4)for(let j=0;j<4;j++)shade[j]*=daylightAt(x+(j>=2),z+(j===1||j===2));
    top(m===50?'forest':'earth',x,z,x+1,z+1,h,col,4,null,shade);
    // Keep the exposed underside of the cave behind the return passage.
    if(!hall)for(const [dx,dz] of directions)if(outside(x+dx,z+dz))
     dungeonLip(quad,x,z,h,dx,dz,outside,'rock',0xbc8c75,-2.36);
   }else{
    const shade=deck?2.16:edge?.58:t===786?1.26:1.05;
    // The amber edge catches the light from fixed flame bowls, distinct
    // from the four unlit puzzle torches and the clone pads.
    let warmth=0;
    for(const [a,b] of flames)warmth=Math.max(warmth,1-((x-a)**2+(z-b)**2)/7);
    glaze=deck?new T.Color(.48,.82,2.25):paint;
    if(warmth>0)glaze=glaze.clone().lerp(new T.Color(1.12,.73,1.6),warmth*warmth);
    shrinePaving(pave,x,z,h,t===786?330:0,deck,cornerShade(x,z,wall).map(a=>a*shade),type);
    if(deck){
     const k=sky.type(u,v,2);
     if(k===112){
      cap(u,v,.91,.51,h,shades.sea);
      put('ObjPedestal',u,v,.79,.087,.79,h+.528,0,shades.gold,0x563515)
     }else if(z===1&&(k===916||k===921||k===923)){
      course(u,v,1,0,h,.67,finish);
      if(x===17)put('SanctuaryEagle',u,v,1.31,1.07,.72,h+.615,0,shades.gold,0x74431b)
     }
     else if(k===1195||k===1196||k===1197||k===1205||k===1206||k===1279||k===1280)
      curb(x,z,sky.code(u,v,2),h,.21);
     else if(k===938||k===939)course(u,v,1,pi/2,h,.30,finish,.88)
    }
   }
   if(crypt){
    for(const [dx,dz] of directions)if(pit(x+dx,z+dz)){
     const a=u+dx*.5,b=v+dz*.5;
     skirt('shrineStone',a+dz*.5,b-dx*.5,a-dz*.5,b+dx*.5,-2.37,y,0x746aa3);
     if(!edge)dungeonLip(quad,x,z,h,dx,dz,pit,'shrineStone',brass)
    }
    if(t>=897&&t<=915)trim.add(i);
    if(t===871)put('ObjSquareBlock',u,v,.97,.63,.97,.01,0,0xcebba8)
   }
   if(crypt&&(t>=966&&t<=977||t===1198||t===1279||t===1280)||
      (crypt||m===52)&&(t===1243||t===1248)||
      (crypt||m===41)&&t===1084)curb(x,z,c,y);
   if(m===41&&(t>=969&&t<=977||t===988||t===1226))curb(x,z,c,y,.21);
   if(hall&&t===112){
    // The blocked tile behind the descending stair is its back wall.
    slab(u,v,1,1.04,1,y-.06,'shale');
    slab(u,v,1,.22,1,y+.93,'ochre')
   }else if(t===112){
    const high=crypt?1.21:.85;
    cap(u,v,.89,high,y,masonry);
    if(crypt||m===41)put('ObjPedestal',u,v,.82,.096,.82,y+high+.016,0,shades.gold,0x583415)
   }
   if(m===67&&t===8)put('ObjCaveRock',u,v,.51,0,0,-.21,i,0x7488b6);
   steps(x,z,t)
  }
  courses(walls,(x,z,w,turn,i)=>{
   const h=levels[i];
   const y=height(x,z);
   if(cave){
    const damp=m===50||m===52;
    // Terminate the exposed ends inside the last rounded stone on
    // either side of the door. Keep the whole exit tile open.
    const threshold=hall&&h<.4&&!turn;
    const left=threshold&&type(x-w/2-.5,z)===157?.31:0;
    const right=threshold&&type(x+w/2+.5,z)===157?.31:0;
    const span=w-left-right,mid=x+(left-right)/2;
    // Keep an irregular native rock crown over a continuous mineral
    // seam. The core supports each rock, including the low exit rows.
    put('StoneWall',mid,z,span,h*.64+.075,.875,y-.079,turn,damp?0x648f94:0x816467);
    slab(mid,z,span,h*.14,.91,y+h*.45,damp?'lichen':'sienna',turn);
    for(let j=0;j<w;j++){
     const d=j+.5-w*.5,u=x+cos(turn)*d,v=z+sin(turn)*d;
     const k=i+j*(turn?W:1),vein=sin(u*1.15+v*.45)+cos(v*.92-u*.6);
     // Sink each crown into its own course. Arbitrary yaw on a full
     // tile can clip the pots along the north wall of Hallway 2F.
     const end=left&&j===0||right&&j===w-1;
     const ridge=y+(h<1?h*.44-.113:.32+.074*sin(2.31*k));
     const size=h<1&&!end?.9+.073*sin(k*2.7):.97;
     put('ObjCaveRock',u,v,size,h<1?h*.87+.089:0,h<1?size:0,ridge,k*pi/2,
      damp?0x98dfeb:vein>.32?0xffce98:0xe9b692,damp?0x143a46:0x502413);
     if(groundCodes[k]!==15||h<1||skyROM.exits[id].some(e=>abs(u-e.x/16)<1.55&&abs(v-e.y/16)<1.55))continue;
     // Keep every tuft on a fixed wall cap. Do not mark the hidden
     // tunnels or scatter stones in the push-block lanes.
     if(vein>1.17)put('ObjBlueQuartz',u,v,.61,.41+.19*sin(k),.5,ridge+.61,k,0x88dbef,0x095b95);
     else if(vein<-.65)put('ShrineIvy',u,v,.66,.33,.62,ridge+.57,k,damp?0x8cdf99:0x9ecfaf)
    }
   }else if(houseRoom){
    houseWall(x,z,w,turn,y,h,m===48)
   }else{
    course(x,z,w,turn,y,h,finish);
    if(w>2&&!(id==='h104_0'&&z===7.5)){
     put('ObjPedestal',x,z,.62,.11,.62,y+h+.036,turn,shades.gold,0x61431c);
     if(h>1&&groundCodes[(z|0)*W+(x|0)]===15)
      put('ObjDungeonFaceLamp',x,z,.62,.52,.62,y+h+.117,turn,0xffdc9e,0x57351a)
    }
   }
  },levels);
  courses(trim,(x,z,w,turn,i)=>{
   if(hall){
    const inset=landTypes[i]===900?.48:0;
    slab(x+inset/2,z,w-inset,.51,.86,-.055,'shale',turn);
    slab(x+inset/2,z,w-inset,.14,.93,.391,'ochre',turn);
    put('ObjCaveRock',x-w/2+inset,z,.93,0,0,-.045,0,0xffd4a0)
   }else course(x,z,w,turn,0,.48,finish,.65)
  });
  if(houseRoom)house(id,{top});
  if(crypt&&[0,1,4].includes(n)){
   // The existing red carpets set the processional axis. Use the same
   // brass border as the pit lip and leave every attachment point clear.
   const [x,z,w,d]=n===0?[15,9,5,6]:n===1?[7,5,3,6]:[17,12,3,9];
   for(const a of [x-.12,x+w])top('altarFloor',a,z,a+.12,z+d,.017,new T.Color(4.5,2.93,1.67),1.25)
  }
  if(id==='h104_0'){
   rug(top,15,9,5,6,0xe42163);
   skirt('shrineStone',12,7,23,7,-.02,shrineStep,shades.sea);
   // Keep the open halves on both sides of Gustaf's stairs. Only the
   // outer quarters of the top row carry the ends of the balustrades.
   for(const side of [-1,1]){
    slab(17.5+side*1.25,7.25,.5,shrineStep,.5,-.03,finish);
    course(17.5+side*1.25,8.25,1.48,pi/2,0,.49,finish,.481)
   }
  }
  if(id==='h104_1')rug(top,7,5,3,6,0xe42163);
  if(id==='h104_4')rug(top,17,12,3,9,0xc3295b);
  if(id==='h41_0'){
   top('altarSeal',4.5,8,10.5,14,.03,0x74e1ff,1,[0,0,1,1]);
   for(const side of [-1,1])cap(7.5+side*4,2.81,.92,1.83,0,shades.sea)
  }
 }
 // The crown of each dead tree sits on blocked ground. Small clustered
 // roots fill the slivers between trunks without fencing off the maze exits.
 const perches=[[64,336],[64,608],[208,512],[416,496],[384,352]];
 // Sample the trail at tile centres. Both sides of a turn share the
 // same feathered edge, including the narrow exits of the maze.
 function forestTrail(quad,x,z,y){
  const trail=(a,b)=>+(type(Math.min(W-1,Math.max(0,a)),Math.min(H-1,Math.max(0,b)))===10);
  const light=(a,b)=>1.26+.1*sin(a*1.7+b*.44)+.09*cos(b*1.22-a*.75);
  const corners=[[x,y,z],[x,y,z+1],[x+1,y,z+1],[x+1,y,z]];
  const uv=([a,,b])=>[a/5,b/5];
  quad('forest',...corners,corners.flatMap(uv),0x9f87cf,corners.map(([a,,b])=>light(a,b)));
  let count=0;
  for(let a=x-1;a<=x+1;a++)for(let b=z-1;b<=z+1;b++)count+=trail(a,b);
  if(!count)return;
  const n=count===9?1:4,points=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const u=x+i/n,v=z+j/n,a=Math.floor(u-.5),b=Math.floor(v-.5),s=u-.5-a,t=v-.5-b;
   const blend=(1-s)*((1-t)*trail(a,b)+t*trail(a,b+1))+s*((1-t)*trail(a+1,b)+t*trail(a+1,b+1));
   const grit=.073*sin(11*u+7*v)*cos(8*v-4*u)+.046*sin(17*v-12*u);
   const alpha=Math.min(1,Math.max(0,(blend-.11+grit)*1.46));
   points.push({p:[u,y+.005,v],light:light(u,v),alpha:alpha*alpha*(3-2*alpha)})
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=j*(n+1)+i,row=[points[k],points[k+n+1],points[k+n+2],points[k+1]];
   if(row.some(p=>p.alpha))quad('path_dirt',...row.map(p=>p.p),row.flatMap(p=>uv(p.p)),
    0xa35d83,row.map(p=>p.light),row.map(p=>p.alpha))
  }
 }
 function valley(id,{top,skirt,quad}){
  const maze=id==='h9_1',trees=new Set(),hedges=new Set(),railHeights=[];
  const pave=(k,a,b,c,d,uv,col,shade)=>quad(k,a,b,c,d,uv,
   new T.Color(col).multiply(new T.Color(.73,.38,1.61)),shade);
  for(let i=0;i<W*H;i++){
   const x=i%W,z=i/W|0,u=x+.5,v=z+.5,t=landTypes[i],y=height(u,v);
   const woods=maze||z>=40&&x<17||z>42;
   if(t===57){
    top('shallows',x,z,x+1,z+1,y,0x5778da);
    top('caustic',x,z,x+1,z+1,y+.012,0x96caff,3.8);continue
   }
   if(woods){
    forestTrail(quad,x,z,y)
   }else{
    shrinePaving(pave,x,z,t===144?y-.67:t===135?-.04:y,0,false,[1.04,1.09,1.13,1.02],type);
    if(y>.01&&t!==135)for(const [dx,dz] of directions)if(height(u+dx,v+dz)<y-.06){
     const a=u+dx*.5,b=v+dz*.5;
     skirt('shrineStone',a+dz*.5,b-dx*.5,a-dz*.5,b+dx*.5,-.05,y,shades.violet)
    }
    if(t===9)put('LAGrassSingle',u,v,.47,.19,.42,y-.032,i,0x936a97)
   }
   if(t===427){
    if(woods)trees.add(i);
    // Continue the graveyard rail behind the hut and along its sides.
    else if(!(x>=24&&x<28&&z>=22&&z<=25)&&!(x>=12&&x<18&&z>=5&&z<=6)){
     hedges.add(i);railHeights[i]=y
    }
   }else if(t===112){
    if(z<10||z===23){
     cap(u,v,.83,.44,y,shades.violet);lamp(u,v,y+.41)
    }else{
     for(const off of [-.24,.24])put('StonePillar',u+off,v,.35,.56,.37,y-.032,0,shades.violet)
    }
   }else if(t===999)rail(u,z+.25,1,0,y,shades.dark);
   else if(t>=428&&t<=431||t>=920&&t<=927)put('ObjCaveRock',u,v,1.11,0,0,y-.22,i,shades.violet);
   else if(t===991)put('StoneWall',u,v,1,.43,.98,y-.07,0,shades.violet);
   else if([993,1006,1054,1009,1010,1084,1091].includes(t)){
    const p=footprint(x,z,groundCodes[i]);
    put('StoneWall',p.x,p.z,p.w-.015,t===993?.51:.27,p.d-.015,y-.045,0,shades.violet)
   }
   else if(t>=994&&t<=997){
    const dx=t===994||t===996?.17:-.17,dz=t<996?.17:-.17;
    put('ObjCaveRock',u+dx,v+dz,.66,0,0,y-.063,i,shades.violet)
   }
   if(t===135||t===144)steps(x,z,t)
  }
  // Split a fence at the crypt steps. A single rail centred below
  // the change in level disappears into the upper terrace.
  courses(hedges,(x,z,w,turn,i)=>rail(x,z,w,turn,railHeights[i],0x554569),railHeights);
  const dead=(x,z,h)=>put('ObjTabahlTree',x,z,h*1.1,h,h*.91,height(x,z)-.06,x*.13,0xcfbdf8,0x130b21);
  if(!maze)for(const [x,z] of perches)dead(x/16,z/16,3.83);
  for(const i of trees){
   const x=i%W,z=i/W|0;
   let w=1;
   for(const size of [2,3]){
    let full=x+size<=W;
    for(let dz=0;dz<size;dz++)for(let dx=0;dx<size;dx++)if(!trees.has(i+dx+dz*W))full=false;
    if(full)w=size
   }
   for(let dx=0;dx<w;dx++)for(let dz=0;dz<w;dz++)trees.delete(i+dx+dz*W);
   const u=x+w/2,v=z+w/2;
   if(w>1)dead(u,v,w*.97+.11*sin(i));
   else if(maze&&i%2===0)dead(u,v,1.33);
   else put('ObjCaveRock',u,v,1.11,0,0,-.17,i,shades.dark);
   if(w>1||i%3===1)put('ShrineIvy',u,v+w*.31,w*.84,.51,w*.44,.027,i,0x8770b4)
  }
  if(!maze){
   // Both side strips remain solid after Dampé opens the central gate.
   for(const x of [14.25,15.75])put('StoneWall',x,23,.46,.74,1.93,-.03,0,shades.violet);
   for(const x of [13,17])put('StoneWall',x,6,2,.82,1.96,0,0,shades.violet);
   for(const x of [13.5,16.5])cap(x,6.42,.51,1.01,0,shades.violet)
  }
 }
 function falls(id,{top,skirt,quad}){
  const dig=id==='h22_0',cliffs=new Uint8Array(W*H);
  const level=(x,z)=>height(Math.min(x,W-.001),Math.min(z,H-.001));
  // Continue the pool through the waterfall, its opened tunnel and the
  // map exits. Only an actual land neighbour gets a bank.
  const pool=(x,z)=>!contains(x,z)||wet(type(x,z))||type(x,z)===141;
  const paths=skyROM.exits[id].filter(e=>e.rx&&e.x>0&&(e.x!==56||e.y!==40||townFusion.done(19)));
  const nearDoor=(u,v)=>paths.some(e=>abs(u-e.x/16)<1.17&&abs(v-e.y/16)<(e.x===200&&e.y===116?1:1.37));
  for(let i=0;i<W*H;i++){
   const x=i%W,z=i/W|0,u=x+.5,v=z+.5,t=landTypes[i],c=groundCodes[i],y=height(u,v);
   if(!t||dig&&t===427&&!cardinal(x,z,k=>k>0&&k!==427))continue;
   if(dig&&skyVeil.backdrop(i)){
    if(t===11)top('paving',x,z,x+1,z+1,y,0x684933,2);
    else cliffs[i]=1;
    continue
   }
   if(wet(t)||t===141){
    if(t===60){
     // Keep a dark channel beneath the moving surface, including the
     // shallow grade between the pools. The water is continuous over it.
     const a=level(u,z)-.024,b=level(u,z+1)-.024;
     quad('shallows',[x,a,z],[x,b,z+1],[x+1,b,z+1],[x+1,a,z],
      [x/4,z/4,x/4,(z+1)/4,(x+1)/4,(z+1)/4,(x+1)/4,z/4],0x4098db)
    }else{
     top('shallows',x,z,x+1,z+1,y,sky.depth(u,v)===1?0xb7ffff:0x4b92da,4);
     top('caustic',x,z,x+1,z+1,y+.012,0x95deff);
     crenelScenery.shore(quad,x,z,pool,y,level);
     // North lip of each cascade. Preserve the water in the open
     // quarters of the USA mask and mark the solid quarters with rocks.
     if(t===1073||t===1075)for(let q=0;q<4;q++)if(c&(8>>q))
      put('ObjCaveRock',x+.25+.5*(q%2),z+.25+.5*(q>>1),.47,.38,.48,y-.04,i+q,0xdbc996)
    }
    continue
   }
   const slope=c===43||c===23;
   if(slope){
    const a=height(u,z+.0001),b=height(u,z+.9999);
    quad('rock',[x,a,z],[x,b,z+1],[x+1,b,z+1],[x+1,a,z],
     [x/4,z/4,x/4,(z+1)/4,(x+1)/4,(z+1)/4,(x+1)/4,z/4],0xe9aa76,[.71,.56,.56,.71]);
    if(c===43)crenelScenery.hold(u,v);
    else if(groundCodes[i-W]!==23){
     let d=1;while(groundCodes[i+d*W]===23)d++;
     const high=level(u,z),low=level(u,z+d),len=hypot(d,high-low);
     // TownLadder's bottom rung is at local y=0. Tilt it from the
     // valley side so every rung lies above the grade of the rock face.
     const ladder=put('TownLadder',u,z+d,1.53,len,.23,low+.125,0,0xffdd9d,0x7d450e);
     ladder.rotation.x=-Math.atan2(d,high-low);
     for(const side of [-1,1])put('ShrineIvy',u+.79*side,z+.26,.56,.47,.86,high-.12,0,0xb7dc4e)
    }
    continue
   }
   if(!nearDoor(u,v)&&(t===112||t===427||t>=428&&t<=431||t>=636&&t<=642&&c===15||t>=916&&t<=956&&c===15||id==='h26_0'&&t===161)){
    cliffs[i]=1;continue
   }
   if(dig&&t===11&&z>=38)top('paving',x,z,x+1,z+1,y,0xedc694,2);
   else if(dig){
    const cliff=(a,b)=>{const k=type(a,b);return k===427||k>=428&&k<=431};
    // Soil carries its own removable lip. Stone banks retain theirs.
    if(t===754&&(cliff(x,z+1)||type(x,z+1)===112))
     put('ObjCaveRock',u,z+.75,.98,.44,.49,y-.058,i%2*pi,0xe6b583);
    top('earth',x,z,x+1,z+1,y,0xffc991,4,null,cornerShade(x,z,cliff).map(s=>s*1.86))
   }
   else{
    const row=[[x,level(x,z),z],[x,level(x,z+1),z+1],
     [x+1,level(x+1,z+1),z+1],[x+1,level(x+1,z),z]];
    crenelScenery.sand(quad,row);
    if(t===9)put('LAGrassSingle',u,v,.44,.17,.46,y-.046,i,0xdcbd57)
   }
   // The stair at (200,116) faces north. Its side stones, the Source
   // causeway and the small banks beside the fords occupy partial tiles.
   if(t===976||t===977||t===412||t===414||t===415||t===417||t>=1007&&t<=1010){
    const p=footprint(x,z,c);
    if(t===976||t===977)put('StoneWall',p.x,p.z,.42,.41,1.01,y-.023,0,shades.pale);
    else put('ObjCaveRock',p.x,p.z,p.w-.02,.35,p.d-.02,y-.065,0,0xf2bb81)
   }else if(t>=994&&t<=997){
    put('ObjCaveRock',u+(t%2?-.19:.19),v+(t<996?.19:-.19),.63,.43,.63,y-.07,i,0xeca671)
   }
   if(nearDoor(u,v))continue;
   if(t>=135&&t<=138)steps(x,z,t)
  }
  // Share the rounded LA sandstone profile across both areas. Isolated
  // outcrops only interrupt the rim away from climb holds and transfers.
  // Let the violet seam at the top catch the light without brightening
  // diggable soil. The floor and both shafts retain their original grade.
  const underground=(key,a,b,c,d,uv,color,light,alpha)=>{
   const rim=key==='crenelOchre',wall=key==='crenelStrata';
   if(wall)light=light.map((k,j)=>k*(.72+.65*Math.max(0,[a,b,c,d][j][1])));
   quad(key,a,b,c,d,uv,rim?0xd4c0ff:color,light,alpha)
  };
  crenelScenery.banks(dig?underground:quad,level,cliffs,dig?0xd4c4e7:0xffdcaf);
  for(let i=0;i<cliffs.length;i++)if(cliffs[i]&&landTypes[i]===112&&i%7===1){
   const x=i%W+.5,z=(i/W|0)+.5;
   if([1,-1,W,-W].some(j=>groundCodes[i+j]===23||groundCodes[i+j]===43))continue;
   crenelScenery.stone('Lively_rock_03',x,z,.54,.33,i,0xffedb5,0x713915)
  }
  for(const e of paths){
   const x=e.x/16,z=e.y/16;
   if(e.to==='h51_9')continue; // Waterfalls place the opening at the split.
   if(e.x===200&&e.y===116)put('PanelDownstairs',x,z-.32,1.18,.34,1.15,height(x,z)-.035,pi);
   else if(e.to==='h51_3')arch(x,z,height(x,z),.94); // Source of the Flow's sliding tablets
   else{
    // packScenery seats the arch at the transfer height. Follow the
    // grade of the two sloping approaches without moving the trigger.
    const cave=entrances.stone(active,x,0,z,.94,'falls');
    cave.rotation.x=Math.atan(level(x,z-.5)-level(x,z+.5))
   }
  }
 }
 // Crop the unpatterned cotton from the same LA pillow as the drifting
 // billows. The centre of a cloud remains flush with the walking plane.
 function clouds(id,{top,skirt,quad}){
  groundBitmaps.cloudCotton??=library.SkyBillow[1].MI_Bed_01_alb;
  const region=terrain.area,islands=region===8,roof=region===49,tower=id==='h8_0';
  const slots=new Set(skyROM.holes[id].filter(r=>r.w===1&&r.h===1).map(r=>r.x+r.y*W));
  const shaft=(x,z)=>hole(type(x,z))||type(x,z)===1147||slots.has(x+W*z);
  const air=(x,z)=>{const t=type(x,z);return !t||t===1061||shaft(x,z)};
  const edge=new Set();
  // Round the island and shaft contours together. Only exposed corners
  // shift, leaving the centres, lip triggers and all gameplay heights fixed.
  const bends=new Map(),pitch=W+1;
  if(islands)for(let z=0;z<=H;z++)for(let x=0;x<=W;x++){
   const nw=air(x-1,z-1),ne=air(x,z-1),sw=air(x-1,z),se=air(x,z);
   const n=nw+ne+sw+se;
   if(n===1||n===3){
    const sign=n===1?1:-1;
    bends.set(x+z*pitch,[(ne+se-nw-sw)*sign,(sw+se-nw-ne)*sign])
   }
  }
  function billow(x,z,y,color,opening){
   const corners=[[x,z],[x,z+1],[x+1,z+1],[x+1,z]];
   const turns=corners.map(([u,v])=>bends.get(u+v*pitch));
   const exposed=[air(x-1,z),air(x,z+1),air(x+1,z),air(x,z-1)];
   const uv=([u,,v])=>[.082+.368*(u-x),.04+.23*(v-z)];
   const mid=[x+.5,y,z+.5];
   if(!turns.some(Boolean)&&exposed.every(v=>v===opening)){
    top('cloudCotton',x,z,x+1,z+1,y,color,1,[.082,.04,.45,.27]);return
   }
   for(let j=0;j<4;j++){
    const next=(j+1)%4,[u,v]=corners[j],[a,b]=corners[next];
    const samples=[0];
    if(turns[j])samples.push(.2);
    if(turns[j]||turns[next])samples.push(.5);
    if(turns[next])samples.push(.8);
    samples.push(1);
    let prev;
    for(const f of samples){
     const turn=turns[f<.5?j:next],s=Math.min(f,1-f);
     const d=turn ? .5-.5*(s+Math.sqrt(.5-s*s)) : 0;
     const X=u+f*(a-u)+d*(turn?.[0]||0),Z=v+f*(b-v)+d*(turn?.[1]||0);
     const p=[X,y,Z];
     if(prev){
      quad('cloudCotton',mid,prev,p,mid,[mid,prev,p,mid].flatMap(uv),color);
      if(exposed[j]&&!opening){
       const h=y-.73;
       quad('cloudCotton',prev,[prev[0],h,prev[2]],[X,h,Z],p,
        [.082,.04,.082,.27,.45,.27,.45,.04],0x8dbbff,[1.5,.51,.51,1.5])
      }
     }
     prev=p
    }
   }
  }
  top('cloudCotton',-20,-20,W+20,H+20,-6,new T.Color(.12,.43,1.47),1,[.082,.04,.45,.27],[.78,1.95,1.95,.78]);
  // Background masses stay well below the platform silhouettes.
  for(let i=0;i<Math.floor(W*H/42)+8;i++){
   const u=(i*17.23)%W,v=(i*11.37)%H,d=2.28+sin(i);
   for(let j=0;j<3;j++){
    const o=put('SkyBillow',u+(j-1)*d,v+.41*cos(j+i),d*2.15,d*(.86-.21*abs(j-1)),d*1.55,
      -5.69+.22*sin(i+j),i*.31,0xb4cdf5,0x2d6694);
    for(const p of o.children)p.castShadow=p.receiveShadow=false
   }
  }
  for(let i=0;i<W*H;i++){
   const x=i%W,z=i/W|0,u=x+.5,v=z+.5,t=landTypes[i],y=height(u,v);
   if(air(x,z)){
    if(islands&&shaft(x,z))billow(x,z,-.38,0x284888,true);
    continue
   }
   if(islands){
    const door=tower&&x>=22&&x<39&&z>=9&&z<=22;
    const dark=t===427&&!door,outer=t>=436&&t<=447;
    const color=dark?new T.Color(.37,.49,1.78):outer?new T.Color(.77,1.18,2.47):new T.Color(1.21,1.74,2.64);
    billow(x,z,y,color,false);
    if(!door&&(outer||dark&&cardinal(x,z,k=>k!==427&&k!==1061&&k!==0))){
     const h=(dark?.69:.36)+.11*sin(i*1.19);
     put('SkyBillow',u,v,1.36+.2*cos(i),h+.23,1.26,y-.23,i,0xbadfff,dark?0x2343a8:0x548cda)
    }
    if(tower&&t===112)pinwheel(u,v,y,true);
    if(t===112||t===983||t===1067||t===1089||t===1124||t===1125||t===1130||t===1131){
     // Carry the billows up to pinwheel bases and the sides of each
     // fusion cloud without covering the open half of the approach.
     const p=footprint(x,z,groundCodes[i]);
     put('SkyBillow',p.x,p.z,p.w,.49,p.d,y-.16,0,0xc0e1ff,0x344989)
    }
   }else{
    const flight=roof&&(t===135||t===1118||t===1119);
    const h=t===146?y-.67:flight?-.02:y;
    top('paving',x,z,x+1,z+1,h,new T.Color(2.27,2.55,3.54),3);
    if(roof){
     if(!flight&&x>=6&&x<9&&z>=4&&z<10)for(const [dx,dz] of directions)if(height(u+dx,v+dz)<y-.06){
      const a=u+dx*.5,b=v+dz*.5;
      skirt('paving',a+dz*.5,b-dx*.5,a-dz*.5,b+dx*.5,-.05,y,shades.gold)
     }
     if(t===427&&cardinal(x,z,k=>k>0&&k!==427))edge.add(i);
     if(t===1118||t===1119||t===1089||t===1091||t===999){
      const p=footprint(x,z,groundCodes[i]);
      put('StoneWall',p.x,p.z,p.w-.015,y+.38,p.d-.015,-.03,0,shades.gold,0x61401a)
     }
     steps(x,z,t)
    }else if(t===1084){
     const p=footprint(x,z,groundCodes[i]);
     put('ObjPedestal',p.x,p.z,.87,.19,.48,y-.02,0,shades.gold,0x75511e)
    }else if(t===112){
     cap(u,v,.74,1.07,y,shades.gold);
     put('ObjPedestal',u,v,.78,.26,.78,1.044,0,0xffca4e,0x9b580b)
    }
   }
   for(const [dx,dz] of directions)if(air(x+dx,z+dz)){
    const a=u+dx*.5,b=v+dz*.5;
    if(!islands)skirt('shrineStone',a+dz*.5,b-dx*.5,a-dz*.5,b+dx*.5,y-.73,y,0x89bfff);
    if(islands&&!shaft(x+dx,z+dz)&&(dx===0||!(i%2)))
     put('SkyBillow',a,b,1.43,.88,1.37,y-.8,i,0xc4ddfa,0x335dab)
   }
  }
  if(tower){
   // The tower uses the full width of the blocked facade on room 8:0.
   for(const x of [25.87,35.13]){
    put('StoneWall',x,21.13,5.83,2.4,.69,-.19,0,0xffddb4,0x704219);
    put('StoneWall',x,21.27,5.98,.32,.76,-.029,0,shades.pale,0x705020)
   }
   put('PanelUpstairs',30.5,22.17,2.89,.23,1.36,-.061,0,shades.pale,0x462d17);
   // Keep the castle's two masonry sections. Repeating the entire model
   // would put a separate flattened turret halfway up each storey.
   library.SkyTowerWall??=[library.CastleWall[0].filter(([,id])=>id==='MI_f_Kanaletto_01_alb'),library.CastleWall[1]];
   for(let row=0;row<4;row++){
    const y=row*2.24,z=17.08-row*.18;
    put('SkyTowerWall',30.5,z,14.74,2.62,8.76,y-.31,0,0xffdb9e,0x674318);
    put('StoneWall',30.5,z+4.23,14.93,.34,.86,y+2.07,0,shades.pale,0x72511f);
    for(const x of [26,30.5,35])arch(x,z+4.74,y,row===0&&x===30.5?1.42:.85);
    for(const x of [23.38,28.28,32.72,37.62])put('StonePillar',x,z+4.32,.56,2.37,.54,y-.13,0,shades.pale,0x6a4318)
   }
   for(const x of [28.58,32.42]){
    cap(x,22.28,.72,2.29,0,shades.gold);
    put('ObjBlueQuartz',x,22.28,.72,.69,.72,2.28,0,0x85e2ff,0x2e93e1)
   }
  }
  if(roof){
   courses(edge,(x,z,w,turn)=>put('StoneWall',x,z,w+.02,.78,.985,height(x,z)-.05,turn,shades.gold,0x61401a));
   top('altarSeal',6,10,9,13,.02,0xe8c384,1,[0,0,1,1]);
   for(const x of [2.5,12.5])for(const z of [7.5,22.5]){
    cap(x,z,2.77,.67,0,shades.gold);
    put('ShrineIvy',x,z+.27,2.65,.83,2.17,.48,x,0x98c557)
   }
  }
  if(region===112){
   rug(top,21,0,5,8,0x375ade);rug(top,26,3,10,5,0x375ade);
   top('carpet',25.91,3.08,26.09,7.92,.025,0x375ade,3,null,[2,2,2,2])
  }
 }
 function floor(id,api){
  const a=terrain.area;
  if(a===9)valley(id,api);
  else if(a===10||a===22||a===26)falls(id,api);
  else if(a===8||a===49||a===112)clouds(id,api);
  else graveFloor(id,api)
 }
 return {floor,reset,animate,gustaf,cloud,pinwheel,funnel,slab,course}
})();
