'use strict';
// Hyrule Town interiors. Units are USA metatiles (16 px). The renderer only
// reads the original tile layers, object lists and active route state.
// Reference PNGs are kept outside the normal rendering path.
const townArt=(()=>{
 let floorAt=()=>0,sliding,soil,backDoor;
 function openPhonograph(){
  backDoor?.removeFromParent();backDoor=null
 }
 const height=(x,z)=>floorAt(x,z);
 const exitSteps=new Set([143,144,145,146]);
 const ix=(x,z)=>Math.floor(x)+W*Math.floor(z);
 // A shared corner receives less skylight when the surrounding walls
 // close in. Calculate once per room, without a light or decal per tile.
 function caveLight(){
  const stride=W+1,levels=new Float32Array(stride*(H+1));
  for(let z=0;z<=H;z++)for(let x=0;x<=W;x++){
   let shade=0;
   for(let v=Math.max(0,z-1);v<=z&&v<H;v++)for(let u=Math.max(0,x-1);u<=x&&u<W;u++){
    const i=u+v*W,t=landTypes[i];
    if(groundCodes[i]===33||t===784)shade+=.13;
    else if(groundCodes[i]===15&&!soilType(t))shade+=.21
   }
   levels[x+z*stride]=(1.29+.12*cos(x*.86+z*.37)+.15*sin(z*.95-x*.31))*(1-shade)
  }
  return (x,z)=>{
   const i=x+z*stride;
   return [levels[i],levels[i+stride],levels[i+stride+1],levels[i+1]]
  }
 }
 // Sample the same corner lighting on adjoining cave floors and curved rims.
 function caveShadeAt(x,z,light){
  return ([u,,v])=>(1-v+z)*((1-u+x)*light[0]+(u-x)*light[3])+
   (v-z)*((1-u+x)*light[1]+(u-x)*light[2])
 }
 // Small mineral outcrops and lamps sit on permanent rock, clear of the
 // transfer tile. FlameLantern carries the supplied EOW brass loop.
 function caveCrest(x,z,y,kind){
  if(kind==='lamp'){
   put('FlameLantern',x,z,.44,.62,.44,y,0,0xffdb9c,0x542107);
   shrineFire(active,x,y+.34,z,.44);
  }else if(kind==='ivy'){
   put('ShrineIvy',x,z,.76,.32,.76,y-.07,x*.54,0x92e4ab)
  }else{
   const amber=kind==='amber',tint=amber?0xffbe56:0x7fe2ff,glow=amber?0x82310a:0x0d6087;
   put('ObjBlueQuartz',x-.09,z,.34,.54,.32,y-.09,.52,tint,glow);
   put('ObjBlueQuartz',x+.14,z+.12,.24,.31,.24,y-.067,.12,tint,glow)
  }
 }
 const lookout=(x,z)=>room==='h98_3'||room==='h98_1'&&x>=19&&z>=7&&z<10||
   room==='h98_2'&&z<4&&x>=6&&x<11;
 const rise=(x,z)=>lookout(x,z)?1.18:0;
 const put=(key,x,z,w,h,d,y=0,turn=0,tint=0,glow=0)=>{
  const o=shrineModel(key,active,x,z,w,h,d,y+rise(x,z),turn,tint,glow);
  // Scenery lives on its own level, even when Link changes layers.
  o.userData.bridge=true;
  return o
 };
 const post=(x,z,r,h,y=0,tint=0)=>put('WoodFenceSingle',x,z,r,h,r,y,0,tint);
 // In the public buildings, cut the same bevelled LA stone as the
 // castle. The inn has warm clay, the school slate and the library jade.
 // A recessed continuous course backs the joints between the blocks.
 const townGlazes=new Map();
 function civicWall(n,x,z,w,h,d,turn){
  const glaze=n>=11?[.46,1.31,2.38]:n>=4?[1.32,.93,.91]:
   n>=2?[.39,1.42,1.56]:n===1?[.64,.95,2.27]:[1.16,1.26,1.26];
  const count=Math.ceil(w/1.49),step=w/count,cap=h<.9?.12:.17,base=h<.9?.11:.26;
  function block(offset,length,y,height,depth,pattern,light){
   const o=put('ObjDungeonCollapseTileLv01',x+offset*cos(turn),z-offset*sin(turn),length,height,depth,y,turn);
   entranceStone(o,pattern);
   const tile=o.children[0],key=glaze.join('/')+'/'+light;
   if(!townGlazes.has(key)){
    const material=tile.material.clone();
    material.color.setRGB(...glaze).multiplyScalar(light);
    townGlazes.set(key,material)
   }
   tile.material=townGlazes.get(key)
  }
  block(0,w,-.05,h-.03,d-.17,0,.4);
  block(0,w,-.04,base+.04,d-.025,0,.4);
  for(let i=0;i<count;i++){
   const k=(i+.5)*step-w/2;
   block(k,step-.008,base-.018,h-cap-base,d-.083,6,1);
   block(k,step-.009,h-cap-.022,cap,d,0,1.73)
  }
 }
 // The town well and its tunnels share weathered limestone. Keep the
 // green stone of the original lining under the lighter coping.
 let limestone;
 const wellStones=new Map();
 function coping(x,z,w,d,y,angle=0,radius=0){
  const o=put('ObjDungeonCollapseTileLv01',x,z,w,.135,d,y,angle);
  entranceStone(o,0);
  const mesh=o.children[0];
  if(!limestone){
   limestone=mesh.material.clone();
   limestone.color.setRGB(.51,.98,1.71)
  }
  mesh.material=limestone
  if(radius){
   // Fit the ring with wedge-shaped blocks. Only the private copy of
   // the LA tile tapers, with the wider edge facing away from the pool.
   if(!wellStones.has(radius)){
    const g=mesh.geometry.clone(),p=g.attributes.position,size=cache.ObjDungeonCollapseTileLv01.size;
    for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1+d*p.getZ(i)/(radius*size.z)));
    g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
    wellStones.set(radius,g)
   }
   mesh.geometry=wellStones.get(radius)
  }
 }
 const lamp=(x,z,size=1,y=0)=>{
  put('StonePillar',x,z,.6*size,.59*size,.59*size,y);
  const cup=put('ObjDungeonStandLamp',x,z,.68*size,1.02*size,.67*size,y+.56*size);
  palaceArt.lampRim(x,z,cup.position.y,1.2*size);
  shrineFire(active,x,cup.position.y+.85*size,z,.77*size).userData.bridge=true
 };
 const light=(x,z,s=1,y=0)=>lightCandle(put('TownCandle',x,z,.39*s,.62*s,.42*s,y,0,0xffe6be,0x4e2208),Math.min(.93,.4*s));
 const plant=(x,z,s=1,y=0)=>put('TownPlant',x,z,.74*s,1.1*s,.79*s,y);
 const book=(x,z,s=1,y=0,r=0)=>put('TownBook',x,z,.5*s,.18*s,.7*s,y,r);
 const crate=(x,z,w=1,d=1)=>put('ObjWoodenBox',x,z,w-.054,.99,d-.054);
 const drawer=(x,z,w=1.5)=>put('Drawer',x,z,w-.055,1.28,.94);
 const stool=(x,z,w=.91,d=.91)=>put('HomeSeat',x,z,w,.53,d);
 const bed=(x,z,d=2.5)=>put('ObjBed2',x,z,1.94,1.48,d-.05,.023);
 const board=(x,z,w,d,h=.88,tint=0)=>{
  const o=put('MarketTable',x,z,w-.045,h-.025,d-.045,.025,0,tint);return o
 };
 function table(x,z,w,d=2){
  put('HomeTable',x,z,w-.055,1.14,d-.055,.025)
 }

 const horizontal=new Set([70,71,72,98,99]);
 // Only these cells in the town digging cave map to ACT_TILE_86 in
 // collision.c. In particular 428 is permanent, even beside soft dirt.
 const soilType=t=>t===615||t===618||t>=663&&t<=677;
 function installSoil(){
  if(!['h15_0','h12_0'].includes(room)||soil)return;
  const byCell=new Map();
  for(let i=0;i<landTypes.length;i++)
   if(groundCodes[i]===15&&soilType(landTypes[i])&&landTypes[i]!==618)byCell.set(i,byCell.size);
  if(!byCell.size)return;
  const root=shrineModel('ObjFilledWall',new T.Group(),0,0,.996,.65,.996,-.065,0,0xe89d58);
  const mesh=root.children[0],pile=new T.InstancedMesh(mesh.geometry,mesh.material,byCell.size);
  pile.name='Town diggable earth';pile.receiveShadow=pile.castShadow=true;
  for(const [i,index] of byCell){
   root.position.set(i%W+.5,-.076+.037*sin(i),0);
   digPassage.fitEarth(root,i);
   root.rotation.y=(i%2)*pi;
   root.updateMatrixWorld(true);pile.setMatrixAt(index,mesh.matrixWorld)
  }
  active.add(pile);soil={pile,byCell}
 }
 function removeSoil(i){
  if(!soil?.byCell.has(i))return;
  const {byCell,pile}=soil;
  pile.setMatrixAt(byCell.get(i),new T.Matrix4().makeScale(0,0,0));
  pile.instanceMatrix.needsUpdate=true;byCell.delete(i)
 }
 // DoubleBookshelf's moving child must stay out of the instanced batches.
 // The room script translates this whole assembly when the shelf slides.
 function installShelf(){
  if(room==='h35_1'&&!sliding){
   const e=townGamesData.cafeShelf;
   sliding=group(active,(e.x+(dungeon.town.cafeShelf?e.travel:0))/16,0,e.y/16);
   sliding.userData.rom=e.addr;
   shrineModel('TownLibrary',sliding,0,0,1.48,1.89,.96);
   return
  }
  if(room!=='h34_7'||sliding)return;
  sliding=group(active,townRoute.bookshelf()?6.5:7.5,0,5.5);
  shrineModel('TownLibrary',sliding,0,0,2.96,2.05,.96);
  shrineModel('TownLadder',sliding,-.97,.45,.48,2.04,.22)
 }
 function build(id,{top,skirt,quad},r=townRoomsData.rooms[id]){
  sliding=soil=backDoor=null;
  const a=r.area,n=r.no;
  const objects=townRoute.objects();
  const portal=townRoute.portals(),exits=townRoomsData.exits[id]||[];
  const oak=a===34||a===40,stone=a===33||a===65,shop=a===35,house=oak||a===33||shop;
  const tinyHouse=a===32||a===45,beam=a===46;
  const braceTop=.212;
  const lower=new Uint8Array(raw64(r.bottom.collision)),types=landTypes;
  const upper=r.top&&new Uint8Array(raw64(r.top.collision));
  const topTiles=r.top&&new Uint16Array(raw64(r.top.tiles));
  const topKinds=r.top&&new Uint16Array(raw64(r.top.types));
  const high=upper?.some(c=>horizontal.has(c));
  const leftShelf=id==='h34_7'?5:id==='h40_5'?6:null;
  // The foot of the bakery ladder is in the oven room's open layer,
  // unlike the other ten rooms whose paired 96/97 codes mark it.
  const ladderEnd=i=>upper?.[i]===98||upper?.[i]===99;
  const onLadder=i=>ladderEnd(i)||ladderEnd(i-W);
  const step=i=>exitSteps.has(types[i]);
  const inRange=(x,z)=>x>=0&&z>=0&&x<W&&z<H;
  function horizontalRuns(columns,rows,cell,draw){
   for(let z=0;z<rows;z++){
    let last=0,start=0;
    for(let x=0;x<=columns;x++){
     const v=x===columns?0:cell(x,z);
     if(last===v)continue;
     if(last)draw(start,z,x,last);
     last=v;start=x
    }
   }
  }
  // Carpets use the original LA rug material, or the castle weave for
  // coloured runners. All trim sits above the face below it.
  function rug(x,z,w,d,c=0xa63748,y=.018){
   if(c===0xae3e53||c===0xa63748){
    top('rug',x,z,x+w,z+d,y,0xfff9f4,3,[0,0,1,1]);return
   }
   const thread=Array.isArray(c)?c:c===0x5d9b40?[3.4,5.2,.79]:c===0x318e8b?[1.37,5.4,2.15]:[6.1,2.4,2.75];
   top('carpet',x,z,x+w,z+d,y,new T.Color(...thread),3,null,[1.25,1,1,1.25]);
   const rim=(l,t,r,b)=>top('paving',l,t,r,b,y+.006,new T.Color(2.5,2.3,1),1);
   const p=.105,q=.153;
   rim(x+p,z+p,x+w-p,z+q);rim(x+p,z+d-q,x+w-p,z+d-p);
   rim(x+p,z+q,x+q,z+d-q);rim(x+w-q,z+q,x+w-p,z+d-q)
  }
  function counter(x,z,w,d=1.5,trim=0xa9433a){
   board(x+w/2,z+d/2,w,d,.866,0xf7d8b7);
   const cloth=trim===0xae3e53?'rug':'masonry';
   top(cloth,x+.087,z+.087,x+w-.087,z+d-.087,.88,cloth==='rug'?0xffffff:new T.Color(trim).multiplyScalar(2.29),2,
       cloth==='rug'?[0,0,1,1]:[.185,.018,.823,.104])
  }
  // Several shop counters start half a tile behind their visible front.
  // Return the ends to the mask, leaving room for the clerks in between.
  function counterEnd(x,z,d,w=.5){
   board(x+w/2,z+d/2,w,d,.866,0xf7d8b7)
  }
  const planks=(x,z,r,b,y=0,col=0xffe3bf)=>top('wood',x,z,r,b,y,col,4);
  const plate=(x,z,r,b,y,color)=>top('paving',x,z,r,b,y,color,2);
  // Draw the inlay in the colour pass so it cannot change the heights
  // used to position a walking character, a book or a stair landing.
  function weave(x,z,w,d,color){
   function strip(k,l,t,r,b,y,c,uv){
    quad(k,[l,y,t],[l,y,b],[r,y,b],[r,y,t],uv,c)
   }
   const r=x+w,b=z+d,uv=[x/3,z/3,x/3,b/3,r/3,b/3,r/3,z/3];
   strip('carpet',x,z,r,b,.006,new T.Color(...color),uv);
   const hem=(l,t,r,b)=>strip('paving',l,t,r,b,.011,new T.Color(2.8,2.1,.78),[0,0,0,1,1,1,1,0]);
   hem(x+.1,z+.1,r-.1,z+.16);hem(x+.1,b-.16,r-.1,b-.1);
   hem(x+.1,z+.16,x+.16,b-.16);hem(r-.16,z+.16,r-.1,b-.16)
  }
  const teal=[.81,2.81,1.21];
  function carlovRunner(x,z,rows){
   weave(x-1.39,z,2.78,.28+rows*.6,teal);
   for(const u of [x-1,x+1])for(let i=0;i<rows;i++){
    const v=z+.43+i*.6;
    quad('paving',[u,.014,v-.14],[u-.1,.014,v],[u,.014,v+.14],[u+.1,.014,v],
     [0,0,0,1,1,1,1,0],new T.Color(2.8,2.1,.78))
   }
  }
  function carlovStairs(x,z){
   // Extend the boards beneath the log ring, leaving just the stair
   // opening and the original southern doorway clear of the walls.
   const l=x-.9,r=x+.9,back=z-1,lip=z+.5;
   function boards(a,b,c,d){
    const pts=[a,b,c,d];
    quad('wood',...pts,pts.flatMap(([u,,v])=>[u/4,v/4]),0xffe3bf,[.62,1,1,.62])
   }
   boards([4.95,0,1.4],[2.4,0,back],[12.6,0,back],[10.05,0,1.4]);
   planks(2.4,back,l,lip);planks(r,back,12.6,lip);
   planks(2.4,lip,12.6,6.5);
   boards([10.05,0,8.6],[12.6,0,6.5],[2.4,0,6.5],[4.95,0,8.6]);
   planks(x-.66,8.6,x+.66,10);
   carlovRunner(x,lip+.06,5);
   // Keep the 0.65-radius logs outside the open halves of the edge tiles.
   shadeCavernWall(post(x,1.34,1.3,1.56,-.05));
   for(const side of [-1,1]){
    for(const [offset,v] of [[1.2,1.34],[2.4,1.34],[3.36,1.91],[4.15,2.7],[4.91,3.45],[5.16,4.48]]){
     const u=x+side*offset;
     for(const w of [v,10-v]){
      const h=w<3.35?1.56:w>6.5?.56:1.16;
      shadeCavernWall(post(u,w,1.3,h,-.05));
      if(offset===4.91||w>8&&offset===2.4)put('ShrineIvy',u,w,1.03,.47,.79,h-.29,side*.67)
     }
    }
   }
   // The front two thirds of PanelDownstairs carry the treads. Set the
   // south lip flush with the runner, with the recessed end under the deck.
   const depth=(lip-back)*1.5;
   put('PanelDownstairs',x,lip-depth/2,r-l+.03,.73,depth,-.718);
   skirt('wood',l,back,r,back,-.8,0,0x643a28);
   for(const side of [-1,1]){
    const edge=x+side*.9,u=x+side*.8;
    skirt('wood',edge,back,edge,lip,-.8,0,0x985e36);
    for(const v of [back+.21,lip+.15]){
     post(u,v,.34,.65);
     put('ObjPedestal',u,v,.38,.11,.38,.62,0,0xffd485)
    }
    post(u,back+.21,.18,lip-back-.06,.52).rotation.x=pi/2
   }
  }
  function treads(x,z,down,span=1){
   // Remove the underlying floor entirely for a down flight. The top
   // of the native mesh then meets the walkway at the south lip.
   const delta=span*.5;
   put(down?'PanelDownstairs':'PanelUpstairs',x,z,span*1.1,delta+.084,span*1.13,down?-delta-.067:-.068);
   for(const side of [-1,1])skirt('wood',x+side*delta,z-delta,x+side*delta,z+delta,-delta-.08,.007,0x985e36);
   skirt('wood',x-delta,z-delta,x+delta,z-delta,-delta-.08,0,0x643a28)
  }
  function stair(x,z,t){
   if(t===145||t===146)treads(x+.5,z+.5,t===146);
   else{
    // Floor-set stairs span the centre tile and half of each neighbour.
    treads(x+.5,z+.5,t===144,1.89);
    // The pivot is the foot of the log. Start at the north end so
    // the rail stops at the last blocked half-tile beside the landing.
    for(const side of [-1,1]){
     const edge=x+.5+side*.84;
     post(edge,z-.36,.14,1.72,.23,0xfdca84).rotation.x=.5*pi;
     for(const v of [z-.36,z+1.36])post(edge,v,.26,.38,0,0xffd798)
    }
   }
  }
  function buildHeight(x,z){
   if(temple.here(id))return temple.ground(x,z);
   if(!inRange(x,z))return 0;
   if(a===98)return rise(x,z);
   const i=ix(x,z),t=types[i],u=upper?.[i];
   if(t===145||t===146)return (1+Math.floor(z)-z)*(t===145?.5:-.5);
   if(high&&townRoute.layer()===2){
    if(onLadder(i))return Math.min(2.06,Math.max(0,1.56*(3.87-z)));
    if(leftShelf!==null&&z>=3&&z<6){
     const lx=leftShelf+(id==='h34_7'&&z>=5&&!townRoute.bookshelf()?1:0);
     if(x>=lx&&x<lx+3)return 2.06
    }
    if((z>=2&&z<3)||horizontal.has(u))return 2.06
   }
   return 0
  }
  floorAt=buildHeight;
  if(id==='h36_16'){
   const stairs=exits.find(e=>e.to==='h35_7');
   carlovStairs(stairs.x/16,stairs.y/16);
   decorate();
   return
  }
  const floorHoles=new Set();
  for(let i=0;i<types.length;i++)if(step(i)){
   const x=i%W,z=i/W|0;
   if(types[i]===144||types[i]===143){
    for(let u=x-1;u<=x+1;u++)for(let v=z-1;v<=z+1;v++)floorHoles.add(ix(u,v));
    const s=x+.5,b=z+.5;
    const c=0xb89c67;
    planks(x-1,z-1,x+2,b-.945,0,c);planks(x-1,b+.945,x+2,z+2,0,c);
    planks(x-1,b-.945,s-.945,b+.945,0,c);planks(s+.945,b-.945,x+2,b+.945,0,c)
   }else floorHoles.add(i);
   stair(x,z,types[i])
  }
  // The same LA wall and pillar models as the opening, seated just
  // outside walkable cells. The short south face leaves Link visible.
  function walls(open,cabinet=false){
   const paint=a===65?0x85d7df:shop?(n===3?0xffcd8d:n===4?0xa487f3:n>=5?0xc57989:0xe69767):
    a===40&&n===5?0xc7d7e1:cabinet?0xf9d187:0xffdba4;
   const domestic=house||a===45;
   // The west teacher and the hurdy-gurdy player are only eight
   // pixels from the wall. Recess the trim into its blocked tile.
   const trim=id==='h33_12'||id==='h35_1'?.14:0;
   const endPosts=new Set();
   function run(start,v,end,sign,vertical){
    if(!vertical&&end===2)end-=trim;
    const outside=sign>0?1:0,edge=v+outside-(vertical&&v===2&&sign<0?trim:0),reach=end-start;
    const south=!vertical&&sign>0;
    const door=domestic&&vertical&&reach<=2&&(v>=H-2||a===45&&start===6);
    const h=south?.54:door?.73:vertical?1.56:high?1.86:2.08;
    const thick=stone?.65:.59,center=edge+sign*(thick/2+.009);
    const count=Math.ceil(reach/4.7);
    const turn=vertical?-sign*pi/2:sign>0?pi:0;
    if(a===33){
     // Keep the side of the classroom's west transfer clear at 47°.
     const depth=vertical&&v===2&&sign<0?thick-trim:thick;
     civicWall(n,vertical?center:(start+end)/2,vertical?(start+end)/2:center,reach,h,depth,turn)
    }
    for(let j=0;j<count;j++){
     const pos=start+reach*(j+.5)/count;
     // Recess the two wall cases behind Carlov's counter. Keep the
     // inner edge of each shelf north of the floor.
     const niche=id==='h35_7'&&!vertical&&sign<0&&j!==1;
     const recess=niche?.87:0;
     // Close the gaps between the rounded ends of the underground
     // rock courses. Overlap only interior joins, never a doorway.
     const joint=stone&&cabinet?.062*reach/count:0;
     const left=j?joint:0,right=j<count-1?joint:0;
     const along=pos+(right-left)/2,inset=joint&&j%2?.014:0;
     if(a!==33){
      const panel=put(stone?'StoneWall':'HomeWall',vertical?center:along,vertical?along:center-recess,
           reach/count-.012+left+right,h-recess-inset,thick-inset,-.027,turn,paint);
      if(domestic)finishHomeWall(panel)
     }
     if(a===17){
      // The schoolyard and cabin passages retain their timber lining.
      // Short boards make the edge visible even over the water route.
      put('ShrineBoard',vertical?center:pos,vertical?pos:center,reach/count-.024,.122,thick,
       h-.096,vertical?pi/2:0,0xffd69a);
      if(j)post(vertical?center:start+reach*j/count,vertical?start+reach*j/count:center,
       .376,h+.128,-.045,0xc1926f)
     }
     if(!niche&&!vertical&&sign<0&&reach/count>=2.95&&!high)
      lightSconce(put('WallSconce',pos,edge-.033,.86,.72,.55,h-.81,0,0xffedc0,0x271201),cabinet?.47:.36)
    }
    for(const k of [start,end]){
     // Close a corner only if both adjoining tiles are solid. Where
     // either tile is open, pull the jamb into its own wall instead.
     const side=k===start?-1:1,at=k+(side<0?-1:0);
     const solid=t=>vertical?inRange(t,at)&&!open(t,at):inRange(at,t)&&!open(at,t);
     // The top of a ladder has an upper lane behind its north posts.
     const atLadder=high&&(vertical?k:v)<=2;
     const corner=domestic&&!trim&&!atLadder&&solid(v)&&solid(v+sign);
     const along=k+side*(corner?thick/2+.009:-.21);
     const x=vertical?center:along,z=vertical?along:center;
     const k2=x+'_'+z;
     if(endPosts.has(k2))continue;endPosts.add(k2);
     const size=corner?thick+.032:.47;
     const top=corner&&vertical?(side<0?high?1.86:2.08:.54):h;
     if(stone){
      const pillar=put('StonePillar',x,z,size,top+.17,size,-.058,0,0xb6cfdf);
      if(domestic)shadeCavernWall(pillar)
     }
     else{
      const upright=post(x,z,corner?size:.48,top+.19,-.061,shop?0xe6964f:0xd9a67c);
      if(domestic)shadeCavernWall(upright)
     }
    }
   }
   for(const sign of [-1,1]){
    horizontalRuns(W,H,(x,z)=>open(x,z)&&inRange(x,z+sign)&&!open(x,z+sign)?1:0,
      (l,v,r)=>run(l,v,r,sign,false));
    horizontalRuns(H,W,(z,x)=>open(x,z)&&inRange(x+sign,z)&&!open(x+sign,z)?1:0,
      (l,v,r)=>run(l,v,r,sign,true))
   }
  }
  // Keep the shop fittings on the existing counters, behind the sale
  // slots. A thin woven cloth sits under the original merchandise lift.
  function displayCloth(x,z,w,d,color,height=.884){
   const l=x-w/2,r=x+w/2,t=z-d/2,b=z+d/2;
   top('carpet',l,t,r,b,height,new T.Color(...color),2);
   const stitch=(x,z,u,v)=>top('paving',x,z,u,v,height+.003,new T.Color(3.2,2.4,.78),1);
   stitch(l,t,r,t+.046);stitch(l,b-.046,r,b);
   stitch(l,t+.046,l+.046,b-.046);stitch(r-.046,t+.046,r,b-.046)
  }
  function shopLamp(x,z,y=.89){
   put('FlameLantern',x,z,.5,.77,.5,y,0,0xffe4b7,0x552613);
   shrineFire(active,x,y+.38,z,.5)
  }
  function valance(x,w){
   // The LA Crane Game tassels hang on the inside of the north wall.
   put('ShopCurtain',x,2.054,w,.99,.14,1.3,0,0xffdac2)
  }
  function shopFloor(x,z,end){
   if(n===0||n===1||n===7){
    const oak=n===0?[1.09,1.03,1.36]:n===7?[.88,.75,.9]:[.89,.84,1.09];
    const tone=new T.Color(...oak).multiplyScalar(1+.045*cos(3*z));
    for(let u=x;u<end;u++)planks(u,z,u+1,z+1,0,tone);
    return
   }
   const stone=n===3?[1.45,1.02,.68]:n===4?[.42,.61,1.75]:n===5?[1.28,.96,.81]:[.47,.97,1.24];
   for(let u=x;u<end;u++){
    const tone=new T.Color(...stone).multiplyScalar((u+z)%2?1:n===4?.94:.73);
    top('masonry',u,z,u+1,z+1,0,tone,1,[.151,.005,.845,.117])
   }
  }
  function cottage(){
   const open=(x,z)=>{
    const i=x+W*z;
    if(step(i)||types[i]===986||onLadder(i))return true;
    // Desks and café tables share the solid background code with the
    // surrounding masonry. Keep a floor beneath their actual meshes.
    if(id==='h33_12'&&z>=3&&z<=7&&x>=5&&x<=15)return true;
    if(id==='h35_1'&&(z===6&&x>=10&&x<=12||z===9&&x>=3&&x<=5))return true;
    if(lower[i]===15)return types[i]===988;
    return types[i]!==0&&types[i]!==2&&types[i]!==7&&types[i]!==948
   };
   const municipal=a===33,home=a===34||id==='h40_5';
   const inn=municipal&&n>=4&&n<=10,school=municipal&&n>=11;
   // The post office, library and inn each use a different glaze on
   // the same LA cut stone. Narrow contrasting courses follow the walls.
   const glaze=municipal?(inn?[1.49,.89,.76]:school?[.94,1.24,1.37]:
    n===0?[1.12,1.02,1.27]:n===1?[.78,1.16,1.68]:[1.23,1.17,.78]):null;
   const oakTone=home?(a===40?[.76,.94,1.65]:n===0?[1.02,.84,1.28]:
    n===4?[.87,.71,.86]:n===6||n===7?[1.23,.89,1.08]:
    n===12?[1.17,1.03,1.16]:[1.12,1.11,1.54]):null;
   function flooring(x,z,end){
    for(let u=x;u<end;u++){
     const edge=!open(u-1,z)||!open(u+1,z)||!open(u,z-1)||!open(u,z+1);
     if(home){
      const shade=(edge?.82:1)*(1+.045*cos(z*2.7));
      planks(u,z,u+1,z+1,0,new T.Color(...oakTone).multiplyScalar(shade));
     }else{
      const shade=(edge?.71:1)*((u+z)%2?1:n===1?.79:.935);
      top('masonry',u,z,u+1,z+1,0,new T.Color(...glaze).multiplyScalar(shade),1,[.151,.005,.845,.117])
     }
    }
   }
   function readingLamp(x,z,y){
    put('FlameLantern',x,z,.44,.69,.44,y,0,0xffdba8,0x552412);
    shrineFire(active,x,y+.31,z,.49)
   }
   // The LA LargeTable includes dishes on the right. The bare half
   // ends at 56% of the full mesh height. The chest's planter occupies
   // its left edge and the clear right side is at 87.4% of its height.
   function supper(x,z,w,d=2){
    table(x,z,w,d);
    light(x-w*.305,z-d*.22,.91,.664);
    put('ObjAppleRed',x-w*.28,z+d*.19,.39,.39,.39,.664,.53)
   }
   function writingDesk(x,z){
    board(x,z,3,2,.97);
    put('TownLedger',x-.28,z+.13,1.26,.19,1.01,.971,-.13);
    book(x+.82,z+.32,1.17,.971,.29);
    readingLamp(x-.98,z-.56,.971)
   }
   const plank=a===40?new T.Color(1.12,1.09,2):new T.Color(1.25,1.34,1.47);
   const tile=new T.Color(.38,.93,1.11);
   horizontalRuns(W,H,(x,z)=>{
    if(!open(x,z)||floorHoles.has(x+W*z))return 0;
    const c=lower[x+W*z];
    return c===48?3:c===35||c===39?2:1
   },(x,z,b,key)=>{
    if(key===3){
     top('shallows',x,z,b,z+1,-.078,0x459ad7,3);
     top('caustic',x,z,b,z+1,-.046,0xb7eaff,4)
    }else if(key===2)planks(x,z,b,z+1,0,0xd39863);
    else if(shop)shopFloor(x,z,b);
    else if(municipal||home)flooring(x,z,b);
    // Sample one complete bevelled stone in the LA masonry atlas.
    else if(stone)for(let u=x;u<b;u++)top('masonry',u,z,u+1,z+1,0,tile,1,[.151,.005,.845,.117]);
    else for(let u=x;u<b;u++)planks(u,z,u+1,z+1,0,plank)
   });
   walls(open);
   // Upper bookcase ledges and tiny lanes can run above a blocked row.
   // Split each ladder out of the lip so the rungs remain visible.
   if(high){
    const deck=new Set();
    for(let i=0;i<upper.length;i++)if(horizontal.has(upper[i]))deck.add(i);
    const xs=Array.from(deck).filter(i=>(i/W|0)===2).map(i=>i%W);
    if(leftShelf!==null){
     xs.push(leftShelf+2);
     for(let x=leftShelf;x<leftShelf+3;x++)deck.add(x+3*W)
    }
    for(const e of exits)if(e.shape==='CRACK'&&e.y===40)xs.push(e.x>>4);
    if(xs.length)for(let x=Math.min(...xs);x<=Math.max(...xs);x++)if(!libraryBooks.gap(id,x))deck.add(x+2*W);
    for(const i of deck){
     const x=i%W,z=i/W|0;
     if(ladderEnd(i)){
      const center=upper[i]===98?.37:.63;
      put('TownLadder',x+center,z+1,.73,2.1,1.79,-.015);
      planks(x,z,x+1,z+.53,2.061,0xd69455);
      continue
     }
     // Carry the light across adjoining shelf tops. The shaded rebate
     // and pale edge only face the drop, never an adjoining book.
     const front=deck.has(i+W)?1.11:1.55,back=deck.has(i-W)?1.11:.79;
     top('wood',x,z,x+1,z+1,2.06,0xf5bd79,4,null,[back,front,front,back]);
     for(const [j,l,t,r,b] of [[i+W,x,z+1,x+1,z+1],[i+1,x+1,z,x+1,z+1],[i-1,x,z,x,z+1]]){
      if(deck.has(j))continue;
      // Seat the ledge against the back wall. Never extend the apron
      // over a ladder, a stair or a lower walking lane.
      if(z===2&&j===i+W&&lower[j]===15&&!open(x,z+1))
       skirt('wood',l,t,r,b,.89,1.82,0xb86f40);
      skirt('wood',l,t,r,b,1.82,1.978,0x5c3022);
      skirt('wood',l,t,r,b,1.978,2.06,0xffdb94)
     }
    }
   }
   for(let i=0;i<types.length;i++){
    const x=i%W,z=i/W|0,m=topTiles[i];
    if(m===174||m===110){
     const d=upper[i+W*3]===12?3:3.5;
     bed(x+1,z+.5+d/2,d)
    }
    if(m===94||m===95){
     const lip=topTiles[i-W]===78;
     crate(x+.5,z+(lip?.25:.5),1,lip?1.5:1)
    }
    if(a===34&&types[i]===988)put('HomeBucket',x+.5,z+.5,.89,.73,.89,.016,0,0x71bfff);
    if(m===32){
     if(id==='h33_9'&&x===7&&z===11)stool(7.5,11.23,.87,.45);
     else stool(x+.5,z+.5)
    }
    if(m===24)stool(x+.5,z+1);
    if(m===254){drawer(x+1,z+.5,2);put('HomeBucket',x+1,z+.5,.71,.46,.74,1.29)}
    if(m===70){
     const burning=upper[i+1]!==80&&id!=='h34_6'&&id!=='h34_4';
     put('Hearth',x+1.5,z+.5,2.94,1.8,.95,0,0,0xd2c1b2);
     if(burning)lightHearth(x+1.5,.24,z+.59,.75)
    }
   }
   // Fixed furniture in the ROM tile layers. The movable objects and
   // furniture spawned by the room initializer are handled separately.
   const green=0x5d9b40,red=0xae3e53,blue=0x318e8b,violet=0x7d63ac;
   switch(id){
    case 'h33_0':
     rug(5,4,7,4.5,red);
     for(const x of [8.1,9.6])readingLamp(x,4.48,1.12);
     for(const x of [3.1,12.92])put('SanctuaryBanner',x,3.98,.96,1.91,.24,.31);
     break;
    case 'h33_1':
     counter(3,4.09,5,.91,0xffe6ce);
     for(const x of [3,7.5])counterEnd(x,3.5,.59);
     readingLamp(3.41,4.49,.89);
     put('TownLedger',5.5,4.54,.8,.13,.62,.89,-.06);
     plant(7.54,4.52,.65,.89);
     // Keep the eight USA newsletter positions clear. Lay the letters
     // flat on the near edges, below the two rows at z=4 and z=6.5.
     for(const [x,z] of [[10.75,4.25],[8.6,6.75]]){
      board(10,z,4,1.5);
      for(let j=0;j<3;j++){
       const letter=put('TownEnvelope',x+.19*j,z+.66,.48,.31,.034,.902+.036*j);
       letter.rotation.set(-pi/2,.08*(j-1),0,'YXZ')
      }
     }
     break;
    case 'h33_2':
     weave(6.32,3.06,2.36,5.86,[1.34,4.51,1.64]);
     for(const x of [5.53,9.47])readingLamp(x,6.52,1.96);
     for(const x of [3.56,11.44])plant(x,6.46,.7,1.96);
     break;
    case 'h33_3':
     rug(2,4,18,2,green);rug(5,2,3,2,green);rug(5,6,3,2,green);
     rug(12,6,4,2,green);rug(13,8,3,5.72,green);
     board(18,9.16,4,1.32);board(16.5,11,1,2);
     for(const x of [5.52,8.48])readingLamp(x,6.5,1.96);
     for(const x of [3.62,10.43])plant(x,2.5,.74,1.96);
     put('TownLedger',17.2,9.17,1.19,.18,.98,.89,.16);
     book(19.25,9.15,1.18,.89,-.16);
     // Keep the ledgers beside the clerks, clear of their faces at 47°.
     for(const x of [9,17]){
      counter(x,11.04,3,.96,red);
      for(const edge of [x,x+2.5])counterEnd(edge,10.5,.54);
      put('TownLedger',x+.6,11.52,.96,.2,.81,.892)
     }
     board(12.5,11.25,1,1.5);
     break;
    case 'h33_4':
     rug(2,2,5,4,green);counter(2,4.04,3,.96,0xefd6a4);board(5.5,3.5,1,3);
     counterEnd(2,3.5,.54,1);
     weave(7.21,5.14,8.68,1.78,[5.85,1.13,1.26]);
     put('TownLedger',3.3,4.52,1.06,.22,.85,.89);light(5.45,3.1,1.1,.89);
     break;
    case 'h33_5':
     rug(2,2,4.5,4.5,green);rug(7,3.5,5,3,green);
     readingLamp(8.6,2.51,1.12);
     supper(9.5,5,3);break;
    case 'h33_6':rug(4,2,4,5,green);table(6,6,2);break;
    case 'h33_7':weave(5.1,4.33,2.8,2.32,[5.85,1.13,1.26]);table(9,3,2);stool(9,4.5);break;
    case 'h33_8':rug(5,4,6,2,green);rug(5,6,2,1,green);break;
    case 'h33_9':
     rug(7,9,5,5,green);rug(9,6,4,2,green);supper(9.5,11.5,3,3);
     for(const x of [2.5,12.5])plant(x,25.5,1.04);
     break;
    case 'h33_10':rug(4,2,3,3,violet);break;
    case 'h33_11':
     weave(6,6.56,3,5.86,[1.23,3.46,4.76]);
     for(const x of [3.5,11.5])put('SanctuaryBanner',x,1.93,1.48,1.86,.19,.28);
     break;
    case 'h33_12':
     weave(13.13,3,2.74,5,[1.23,3.46,4.76]);
     for(const z of [4,7])for(const x of [5,8,11]){
      board(x+.5,z,1,2,.8);
      // Extend the two feet into the blocked quarters on the seat
      // side, leaving the pupils' stance and the aisle clear.
      for(const s of [-1,1])put('ShrineBoard',x-.2,z+.765*s,.57,.17,.42,.008,0,0xd0985a);
      // The supplied child rigs are standing. Tuck an occupied stool
      // under the desk so the child can stand at the scripted point.
      if(townPeople.pupilAt(x*16-8,z*16))stool(x+.28,z,.65,.76);
      else stool(x-.5,z);
      book(x+.5,z,1.12,.82,.16)
     }
     put('MarketTable',15.5,5.5,2.95,.94,.94,.02,pi/2);
     put('TownLedger',15.59,5.5,.71,.14,.89,.97,.02);
     put('ObjAppleRed',15.51,6.44,.45,.43,.45,.97,-.23);
     light(15.53,4.45,.84,.97);
     put('TownEasel',18.23,5.5,2.35,1.84,.43,0,-pi/2);
     break;
    case 'h34_0':rug(2,2,4,4,violet);writingDesk(11.5,6);break;
    case 'h34_1':rug(2,7,3,3,blue);rug(9,6,4,4,blue);supper(11,8.5,2.95,1.95);break;
    case 'h34_2':rug(9,6,4,4,blue);writingDesk(3.5,8);break;
    case 'h34_3':
     rug(5,5,5,3,blue);supper(3.5,9,3);
     plant(10.08,4.5,.76,1.12);readingLamp(11.6,4.5,1.12);break;
    case 'h34_4':rug(5,6,5,2.5,blue);break;
    case 'h34_6':rug(3,5,3,3,blue);rug(9,6,4,2,blue);break;
    case 'h34_7':
     rug(2,6,4.5,3,violet);table(11,8.24,2,1.52);
     // Recess the crossbar between the two rear feet. Julietta leans
     // over the centre when speaking.
     put('ShrineBoard',11,7.44,1.94,.137,.22,.006,0,0xd0985a);
     for(const x of [10.25,11.75])put('ShrineBoard',x,7.25,.45,.16,.48,.008,0,0xd0985a);
     break;
    case 'h34_9':
     rug(9,2,4,4,blue);supper(3.5,6,3);
     readingLamp(10.1,2.52,1.12);break;
    case 'h34_10':rug(2,4,3,4,blue);writingDesk(11.5,5);break;
    case 'h34_11':
     rug(2,5,3,3,green);board(11.5,6,3,2,1.16);
     put('TownCauldron',11.5,6,.94,.76,.93,1.17);
     put('TownMedicine',10.63,6.14,.42,.19,.41,1.17);
     put('TownPowder',12.46,5.72,.45,.45,.45,1.17);
     break;
    case 'h34_12':
     rug(9,2,4,5,blue);
     for(let j=0;j<7;j++)post(2.24+j*.46,4.28,.4,.7);
     // Keep the gap between the two half-width end posts open.
     for(const z of [4.24,4.63,7.23,7.69])post(5.12,z,.23,.7);
     for(const [x,z] of [[2.74,5.25],[4.12,6.6],[2.84,7.23]])put('LAGrassSingle',x,z,1.22,.13,.99,.014,z,0xffd580);
     put('TownSack',8.5,2.5,.76,.64,.68,.99,.09,0xffdc99);
     put('TownBroom',4.72,4.27,.53,1.69,.2).rotation.z=.34;
     break;
    case 'h35_0':
     rug(2,4,5,4,red);
     counter(2,3.5,5,1.5,0xffeac8);counter(2,7.5,4,1.5,0xffeac8);
     board(7.5,6.25,1,5.5,.88);
     // The counter mask starts at Stockwell's feet. His animated
     // hands reach y=132. Keep the deeper return only under the till.
     counter(8,8.36,2.5,.64,0xffeac8);counter(10.5,7.5,1.5,1.5,0xffeac8);
     counterEnd(8,7.5,.86);counterEnd(10.25,7.5,.86,.25);
     put('MarketTill',11.29,8,.95,.76,.98,.89,-.04);
     displayCloth(4.5,4.2,4.72,1.13,[1.34,4.1,2.26]);
     displayCloth(4,8.2,3.72,1.13,[1.34,4.1,2.26]);
     put('ShopPurse',7.48,7.89,.65,.59,.65,.89,-.45);
     put('ShopCase',7.5,4,.83,1.13,.89,.89,.13);
     shopLamp(7.5,5.25);
     put('TownLedger',7.5,6.6,.76,.14,.95,.89,-.1);
     break;
    case 'h35_1':
     rug(2,4,5.5,4.2,red);counter(2,5.5,4,1.5,0xffeac8);board(6.5,5.25,1,3.5);
     table(3.84,9.78,1.68,1.42);stool(2.5,9.78);stool(5.35,9.54,.8,.8);board(10.95,6.25,1.9,1.4);
     for(const x of [10.54,11.23])put('HomeBucket',x,6.15,.42,.3,.42,.887);
     displayCloth(4,6.24,3.65,1.18,[1.74,4.72,2.61]);
     put('ShopBag',4.76,6.04,.47,.61,.5,.893);
     put('ObjAppleRed',5.21,6.28,.35,.33,.35,.892,.6);
     put('ObjAppleGreen',5.49,6.01,.31,.29,.31,.892);
     shopLamp(6.51,4.1);
     light(3.74,6.15,.78,.89);
     stool(12.5,5.77,.85,.51);break;
    case 'h35_3':
     counter(2,5.93,1.75,1.07,0xffe9bd);counter(3.75,5.5,5.25,1.5,0xffe9bd);
     // Only the east half of the two cells beside the oven is solid.
     counter(8.5,4,.5,1.5,0xffe9bd);
     displayCloth(6.36,6.24,4.94,1.16,[4.27,1.26,.77]);
     put('ShopBag',8.37,5.95,.49,.59,.48,.89,.1);
     for(const [x,z,c] of [[8.12,6.42,'Red'],[8.51,6.39,'Green']])
      put('ObjApple'+c,x,z,.32,.31,.32,.89,x);
     rug(2,5,2,2,red);break;
    case 'h35_4':
     rug(2,2,6,4,0x927655);rug(9,2,4,3,red);
     // The crystal rails widen at the pillow and at the foot of the
     // bed. Keep each side open through the narrow middle stretch.
     for(const s of [-1,1]){
      for(const [x,z,w,d] of [[2.5,3.25,1,.5],[2.75,4.5,.5,2],[2.25,5.75,1.5,.5]])
       put('ShrineBoard',5+s*x,z,w-.025,.17,d-.025,.016,0,0x729bdc);
      put('ObjBlueQuartz',5+s*1.77,5.75,.42,.46,.39,.18,.31,0x8ddbef,0x1d7bc4)
     }
     for(const x of [2.22,7.78])for(const z of [3.5,4.5,5.5])
      put('ObjBlueQuartz',x,z,.4,.62,.49,.18,z,0x8ddbef,0x1d7bc4);
     for(const x of [2.4,7.6])put('TownPowder',x,2.42,.77,.71,.72,.035);
     valance(5,5.82);
     break;
    case 'h35_5':
     rug(5,2,5,4,red);counter(5,2,5,1,0xf5bd84);
     displayCloth(7.5,2.53,4.7,.74,[1.48,3.72,2.01]);
     for(const x of [5.66,9.34])put('ShopCraft',x,2.49,.62,1,.6,.89,x<7?1.12:-1.12);
     for(const x of [6.43,8.57])light(x,2.56,.91,.89);
     for(let z=2;z<8;z++)post(4.75,z+.5,.48,.57);
     if(!dungeon.town?.phonographOpen){
      backDoor=put('ObjClosedDoor',13.5,5.5,1.08,1.42,.34,.018,-pi/2);
      backDoor.userData.animatedPanel=true
     }
     break;
    case 'h35_6':case 'h35_8':{
     const x=n===6?7.5:11.5,z=n===6?5:4;
     for(const sign of [-1,1]){
      board(x+sign*2,(z+1+2)/2,1,z-1);
      board(x+sign,z+.25,1,1.5);
      displayCloth(x+sign*2,(z+3)/2,.83,z-1.28,[3.96,1.22,2.22]);
      shopLamp(x+sign*2,z+.42);
      put('ShopParcel',x+sign*2,2.67,.67,.77,.65,.89,.16*sign)
     }
     if(n===8){
      valance(5.47,6.82);
      // Use the same presentation for each possible chest. Nothing
      // here depends on which one contains the prize.
      weave(2.42,3.4,6.15,2.95,[3.48,1.27,2.23])
     }
     const start=n===6?0:2,end=n===6?z+1:H;
     for(let i=start;i<end;i++)planks(x-.4,i,x+.4,i+.19,.027);
     for(const s of [-1,1])post(x+s*.32,start,.03,end-start,.023,0x8196a2).rotation.x=pi/2;
     break
    }
    case 'h35_7':{
     // The three original rugs carry walking heights. The runner is
     // woven directly onto the boards, south of the interaction row.
     const velvet=[.82,3.54,1.25];
     for(const x of [2,10])rug(x,2,3,4,teal);
     rug(5,5,5,1,teal);carlovRunner(7.5,5.92,3);
     const plinth=(x,z,y,d,h=.15)=>{
      put('ObjPedestal',x,z,d,h,d,y,0,0xffdab2);
      put('ShrinePlate',x,z,d*.74,.05,d*.74,y+h-.01);
      return y+h+.04
     };
     function miniature(key,x,z,y,h,angle){
      // Keep native idle poses as sculptures. Packing would drop the
      // skin weights and display these in their bind poses.
      const o=asset(key,active,x,z,h,y);
      o.rotation.y=angle;o.userData.bridge=o.userData.animatedPanel=true;
      sampleBones(o.animation,0,1);o.animation.frozen=true
     }
     for(const side of [-1,1]){
      const x=7.5+side*3.67;
      put('HomeShelf',x,1.56,3.54,.64,.86,0,0,0xf5ab77);
      put('ShrineBoard',x,1.56,3.61,.12,.87,.64,0,0xe5a25e);
      put('ShrineBoard',x,1.01,3.61,.1,.21,1.19,0,0xffcb70);
      for(const s of [-1,1])post(x+1.66*s,1.68,.22,1.77,0,0xffce81);
      const lineup=side<0?['NpcRaccoon','NpcOwl','NpcFox']:['NpcBirdOrange','ForestMinish','EnemyOctorok'];
      for(const [j,key] of lineup.entries()){
       const u=x+(j-1)*.98;
       // Turn the fox inwards to clear its tail from the backboard.
       const turn=key==='NpcFox'?-.83:(1-j)*.37;
       miniature(key,u,1.61,plinth(u,1.61,.76,.62),j===1?.81:.61,turn)
      }
      const end=7.5+side*2;
      drawer(end,3.5,1);
      shopLamp(end+.22,3.5,1.28);
      put('PotFlowers',end-.25,3.5,.51,.28,.52,1.27);
      put('SanctuaryBanner',7.5+side*1.17,2.12,.68,1.51,.12,.51);
      const station=7.5+side*4;
      board(station,4.5,3,1,.89,0xeeb078);
      displayCloth(station,4.5,2.83,.84,velvet,.898)
     }
     valance(7.5,3.61);
     counter(5,4.18,5,.82,0xffe9d4);
     for(const x of [6,8.5])counterEnd(x,3.5,.68);
     displayCloth(7.5,4.59,4.77,.68,velvet);
     put('ShopCase',5.57,4.52,.53,.84,.48,.89,.21);
     put('ShopCraft',6.18,4.52,.48,.67,.53,.89,.34);
     put('TownLedger',8.7,4.61,.95,.13,.61,.89,-.1);
     put('ItemSecretSeashell',9.44,4.57,.49,.59,.48,.94,-.92,0xffefd0,0x572a0b).rotation.x=.32;
     // town-people installs the featured figurine and pull handle at
     // their original interaction coordinates.
     plinth(3.5,4.5,.91,.86,.27);
     miniature('NpcCucco',2.56,4.5,plinth(2.56,4.5,.91,.76),.67,.51);
     miniature('TownDog',4.44,4.5,plinth(4.44,4.5,.91,.76),.75,-.53);
     for(const s of [-1,1]){
      const x=11.5+.93*s,y=plinth(x,4.5,.91,.83);
      put('ItemBottle',x,4.5,.87,1.18,.87,y);
      put('ShrinePlate',x,4.5,.64,.12,.64,y+1.11);
      put('GripRing',x,4.5,.44,.12,.39,y+1.22);
      // Enamel capsules inside the original transparent bottle.
      const colors=[0xee4631,0x38baa9,0xffbb29,0x5a91f4,0xe475a9];
      for(let j=0;j<9;j++){
       const a=j*pi/2+j*.2,c=colors[(j+(s<0?0:2))%colors.length];
       put('ObjOctorokRock',x+.19*cos(a),4.5+.19*sin(a),.3,.3,.3,y+.08+.066*j,0,c,c)
      }
     }
     plinth(11.5,4.36,.91,.71,.26);
     break
    }
    case 'h40_5':
     rug(2,7,3.5,3,red);
     // The small doorway and its landing extend over the inlet. Leave
     // the two rows travelled by the cabin's moving leaf unobstructed.
     put('ShrineBoard',11.5,4,.98,.14,1.98,-.134,0,0xdfbd8b);
     // Railing of the inlet, open at x=11 where the ROM puts the rung.
     for(const [x,z,w,d] of [[9.5,6,1,4],[10.5,7.5,1,1],[12.5,7.5,1,1]])
      put('ShrineBoard',x,z,w-.025,.39,d-.035,-.08,0,0xe6be73);
     put('TownLadder',11.5,7.5,.81,.39,1.09,-.09);
     break
   }
  }
  // The enlarged Minish rooms use direct collision. Join matching
  // half-tile runs vertically, keeping the open quarters unobstructed.
  function timberFooting(mask,y,h,tint){
   const runs=new Map();
   horizontalRuns(2*W,2*H,(x,z)=>{
    const i=(x>>1)+(z>>1)*W;
    return mask(i)&(8>>((x&1)+2*(z&1)))?1:0
   },(x,z,r)=>{
    const key=x+r*(2*W+1),prev=runs.get(key);
    if(prev?.end===z)prev.end++;
    else{
     if(prev)draw(prev);
     runs.set(key,{x,z,r,end:z+1})
    }
   });
   for(const run of runs.values())draw(run);
   function draw({x,z,r,end}){
    const count=Math.ceil((r-x)/8),span=(r-x)/count;
    for(let i=0;i<count;i++)
     put('ShrineBoard',(x+(i+.5)*span)/2,(z+end)/4,span/2-.022,h,(end-z)/2-.022,y,0,tint)
   }
  }
  function littleRoom(){
   // Stitch a coloured selvage inside the original rug. Direct quads
   // have no walking-height overlay, including those on Librari's book.
   function hem(x,z,w,d,y,col){
    const band=(l,t,r,b)=>{
     quad('shrinePaving',[l,y,t],[l,y,b],[r,y,b],[r,y,t],
      [6,482,6,514,176,514,176,482].map(q=>q/768),col,[1.44,.95,.95,1.44])
    };
    for(let i=0;i<4;i++){
     const a=x+.21+i*(w-.42)/4,b=a+(w-.42)/4;
     band(a,z+.21,b,z+.38);band(a,z+d-.38,b,z+d-.21)
    }
   }
   // The book stacks use the editor's direct collision layer. Keep each
   // of the five moving book/ladder positions clear of the spines.
   if(id==='h45_16'){
    top('wood',0,0,W,H,0,0xedaa6c,4,null,[.67,1.16,1.16,.67]);
    const records=townPeople.shelfRecords(objects);
    // The short ladder starts one row below the top of the book.
    // Its blocked spine remains visible above the first rung.
    const ladders=records.filter(o=>o.subtype===70&&o.type!==1);
    const slots=records.filter(o=>o.subtype===101);
    // Both the empty hole and the fitted ladder need the full opening.
    // Leave the original flat threshold in place under each one.
    const lip=i=>{
     const x=i%W,z=i/W|0;
     if(z>=24||lower[i]>15)return 0;
     if(z%8===7)return slots.some(o=>abs(o.x/16-x-.5)<1&&(o.y>>4)===z)?0:lower[i];
     // Chamfered ends of the stacks, including the half-width rail
     // running out to the landing beside the central ladder.
     if(lower[i]===15)return 0;
     return lower[i]
    };
    timberFooting(lip,.022,.184,0xffc777);
    for(const z of [0,8,16]){
     for(let j=0;j<W;j++){
      if(ladders.some(o=>abs(o.x/16-j-.5)<.76&&abs(o.y/16-z-3)<3))continue;
      let end=z+1;
      while(end<z+7&&lower[j+end*W]===15)end++;
      if(end===z+1)continue;
      const tint=[0xa0f255,0xff8671,0x6eedff,0xffed62][(j+z/2)%4];
      const endGap=z===16&&(j===7||j===8)?.24:0;
      const leather=[0x21300a,0x561914,0x0b243c,0x4e2a04][(j+z/2)%4];
      put('TownBook',j+.97,(z+1+end-endGap)/2,1.56,.94,end-z-1.08-endGap,.82,0,tint,leather).rotation.z=pi/2
     }
     top('wood',0,z+6.9,W,z+7.65,.022,0xffd797,4,null,[.39,2.24,2.24,.39]);
     // Stop the gilt inlay at each opening, including the half-width
     // return on the bottom shelf.
     horizontalRuns(W*2,1,k=>lip((k>>1)+(z+7)*W)&(k&1?5:10)?1:0,(l,_,r)=>{
      for(let j=l/2;j<r/2;j+=3){
       const v=z+7.63,b=Math.min(j+3,r/2);
       quad('shrinePaving',[j,.211,v],[j,.211,v+.17],[b,.211,v+.17],[b,.211,v],
        [6,482,6,514,176,514,176,482].map(q=>q/768),new T.Color(3.1,2.52,1.07))
      }
     });
     // Keep the shelf flush across the lanes. Both lamps sit on
     // fixed end boards, clear of the movable book ladders.
     for(const j of [0,W-1]){
      if(lower[j+(z+7)*W]!==15)continue;
      put('FlameLantern',j+.5,z+7.31,.55,.81,.53,.206);
      shrineFire(active,j+.5,.582,z+7.31,.52)
     }
    }
    // On the bottom landing both halves of the south edge lead back
    // to the library. Mark the lip flush with the boards for both exits.
    for(let x=0;x<W;x+=3){
     const b=Math.min(x+3,W);
     quad('shrinePaving',[x,.014,H-.42],[x,.014,H-.2],[b,.014,H-.2],[b,.014,H-.42],
      [6,482,6,514,176,514,176,482].map(q=>q/768),new T.Color(3.1,2.52,1.07))
    }
    // townPeople attaches the moving shelf ladders after instancing.
    for(const x of [3,7,11,15,19]){
     put('TownLibrary',x,.46,3.98,2.4,.91);
     put('ShrineBoard',x,.46,3.97,.145,.92,2.32,0,0xffd28a)
    }
    return
   }
   if(id==='h45_17'){
    put('TownLedger',7.5,7.5,10,1.35,14.9,-1.34);
    rug(6.11,4,2.81,7,0x5d9b40,.06);
    hem(6.11,4,2.81,7,.073,0xffd774);
    // Keep the desk off the top of the runner. Follow the wider lower
    // part of the reading nook and leave the central trapdoor clear.
    timberFooting(i=>{
     const x=i%W,z=i/W|0;
     if(z<4||z>11||x<5||x>9)return 0;
     return lower[i]<16?lower[i]:0
    },.036,.14,0xb36a40);
    board(7.5,3.41,2,1.16,1.09);
    put('TownLedger',7.34,3.41,1.34,.25,1.05,1.1);
    light(8.23,3.41,.83,1.1);
    put('TownBook',5.56,6.17,.98,.44,2.78,.176,0,0x78cdaf);
    put('TownBook',10.22,7.33,1.05,.51,2.56,.06);return
   }
   if(a===32){
    const loop=[];
    for(let j=0;j<28;j++){
     const t=j*2*pi/28,x=7.5+4.42*cos(t);
     // Keep the walkable recesses on either side of the seat open.
     const z=5+(sin(t)<0?3.96:3.68)*sin(t);
     loop.push([x,0,z]);
     if(z>8&&abs(x-7.5)<1.17)continue;
     const h=z>7.45?.52:1.55+.25*cos(t*4);
     shadeCavernWall(post(x,z,1.26,h,-.09,0xffde9d));
     if(j%5===0)put('ShrineIvy',x,z,.83,.31,.88,h-.16,t)
    }
    const center=[7.5,0,5];
    let last=loop.at(-1);
    for(const p of loop){
     const patch=[center,p,last,center];
     quad('wood',...patch,patch.flatMap(([x,,z])=>[x/4,z/4]),0xffecc8);last=p
    }
    if(n===35){
     // Two narrow aisles run north between the bookcases and the seat.
     for(const side of [-1,1]){
      const x=7.5+side*2.7;
      board(x,3.35,1.38,1.25,.73);
      if(side<0){
       book(x,3.36,1.18,.73,.19);
       book(x+.04,3.33,1.05,.94,-.13)
      }else plant(x,3.32,.82,.73);
      const arm=7.5+side*.75;
      post(arm,3.24,.46,.39,0,0xffdea6);
      post(arm,2.06,.46,.71,0,0xffdea6);
      post(arm,2.06,.15,1.16,.33,0xffca82).rotation.x=.5*pi
     }
     stool(7.5,2.95);
     for(const [x,z]of [[3.5,5],[11.5,5],[7.5,1.96]])lamp(x,z,.85,.39);
     planks(7,8,8,10,.013);return
    }
    rug(5,3,5,4,n===39?0x318e8b:0xae3e53);
    plant(4.73,3.1,1.41);drawer(10.43,3.1,1.26);
    put('RoyalSeat',7.5,2.77,1.28,1.59,1.1);
    put('HomeBucket',10.18,4.73,.79,.72,.72);
    planks(7,8,8,10,.013);return
   }
   // The six town wall alcoves are rectangular, with distinct openings
   // on the south, west or east edge (MinishSizedArchway).
   const south=n===0||n===2;
   const opening=(x,z)=>south?x===7&&z>=8:(n===4?x<3:x>=12)&&z>=4&&z<6;
   walls((x,z)=>x>=3&&x<12&&z>=2&&z<8||opening(x,z),true);
   planks(3,2,12,8,0,0xe3aa74);
   // The centre wall holds the occupant's tools, books or pennant.
   if(n===0||n===1)put('SanctuaryBanner',7.5,2.018,1.32,1.18,.13,1.13);
   else if(n===3){
    put('ShrineBoard',7.5,2.08,2.19,.12,.43,1.23);
    put('WorkshopTools',7.5,2.06,1.32,.81,.34,1.31)
   }else put('TownLibrary',7.5,2.03,2.4,.91,.35,1.34);
   if(south)planks(7,8,8,10);
   else planks(n===4?0:12,4,n===4?3:15,6);
   rug(3.21,2.2,8.58,5.59,n===0||n===3?0x318e8b:0x7d63ac);
   hem(3.21,2.2,8.58,5.59,.032,[0xffd479,0xff95cd,0x80e8ff,0xeaaa63,0xffd7a3,0x91ffc6][n]);
   timberFooting(i=>{
    const x=i%W,z=i/W|0;
    return x>=3&&x<12&&z>=2&&z<8&&lower[i]<16?lower[i]:0
   },.033,.135,0xc17b50);
   if(n===0||n===2||n===5)put('ObjBed2',4.18,3.88,1.39,1.01,2.09,.04);
   if(n===0||n===2){
    drawer(6.62,2.52,2.84);book(6.87,2.54,.92,1.31,-.23);
    if(n===2)book(6.87,2.54,.89,1.48,.29)
   }
   if(n===0)put('ObjBed',10.93,3.88,1.56,.94,2.11,.04);
   if(n===1){
    for(const x of [4.1,10.75])plant(x,2.6,1.3);
    put('RoyalSeat',7.5,2.78,1.36,1.56,1.3);
    put('TownCandy',5.39,5.36,1.06,.92,1.03)
   }
   if(n===2)put('TownEasel',10.76,3.57,1.81,1.37,1.11);
   if(n===3){
    put('Drawer',5.49,2.24,2.01,1.28,.47);
    put('ObjBed2',7.71,2.75,1.38,.97,1.46);
    put('ObjHorseNeckPedestal',3.86,2.72,1.37,1.8,.93);
    put('HomeFirewood',4.26,6.99,2.36,.63,1.69,.168);
    plant(10.47,2.49,.94,.168)
   }
   if(n===4){
    put('HomeBucket',8.94,2.51,1.55,1.2,.96);drawer(5.61,2.5,3);
    put('TownLedger',7.34,5.43,5.92,.17,3.86,-.087);
    put('TownBook',5.5,6.98,.97,.31,1.87,.168,0,0xa7de9a)
   }
   if(n===5){
    plant(10.99,2.96,1.32);
    board(8.5,3,3,1.92);put('TownLedger',8.5,3,1.86,.19,1.38,.895)
   }
  }
  function rafters(){
   // Type 818 is open air. Match the edge of every cut beam rather
   // than drawing a plane below Link that suggests a second floor.
   const solid=(x,z)=>inRange(x,z)&&lower[x+z*W]!==33&&!floorHoles.has(x+z*W);
   // An inset on the exposed grain highlights the usable side of the
   // beam. Do not span gaps, face a stairwell or register floor heights.
   const wood=[0xffbd81,0xdb9d71,0xe6b78b,0xffcd86][n];
   // The outer frame is taller than the braces beneath the furniture.
   const frame=(x,z)=>inRange(x,z)&&lower[x+z*W]===15&&types[x+z*W]===427;
   const border=(x,z,r,side)=>{
    const count=Math.ceil((r-x)/3.2),span=(r-x)/count;
    for(let i=0;i<count;i++){
     const k=x+(i+.5)*span;
     finishHomeWall(put('HomeWall',side?z+.5:k,side?k:z+.5,span-.012,side?.61:1.09,.98,
      -.06,side?pi/2:0,wood))
    }
   };
   horizontalRuns(W,1,(x,z)=>frame(x,z)?1:0,(x,z,r)=>border(x,z,r,false));
   const sideBeam=(x,z)=>z>0&&(x===0||x===W-1)&&frame(x,z)&&frame(x===0?1:W-2,z);
   horizontalRuns(H,W,(z,x)=>sideBeam(x,z)?1:0,(l,v,r)=>border(l,v,r,true));
   // Cut low braces to the actual frame and partial stop masks. Leave
   // dust, reward chests, stair landings and Dr. Left's book alone.
   timberFooting(i=>{
    const x=i%W,z=i/W|0;
    if(sideBeam(x,z)||z===0||types[i]===115||step(i)||lower[i]>15)return 0;
    // Two café residents flank the tray on the east crossbeam.
    // Keep the end boards flush beneath their animated feet.
    if(n===0&&(z===10||z===11)&&(x===18||x===21))return 0;
    return lower[i]
   },.008,braceTop-.008,0xc58254);
   const shade=(x,z)=>{
    let light=1.02+.14*cos(.6*x+.44*z)+.12*sin(.57*z-.27*x);
    for(let v=Math.max(0,z-1);v<=z&&v<H;v++)for(let u=Math.max(0,x-1);u<=x&&u<W;u++){
     const mask=lower[v*W+u];
     if(mask===33)light+=.15;
     else if(mask===15)light-=.12
    }
    return light
   };
   horizontalRuns(W,H,(x,z)=>solid(x,z)?1:0,(x,z,r)=>{
    for(let i=x;i<r;i++){
     top('wood',i,z,i+1,z+1,0,wood,4,null,[shade(i,z),shade(i,z+1),shade(i+1,z+1),shade(i+1,z)]);
     for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
      if(!inRange(i+dx,z+dz)||lower[i+dx+(z+dz)*W]!==33)continue;
      const p=(a,b)=>[i+.5+dx*a+dz*b,.006,z+.5+dz*a-dx*b];
      quad('shrinePaving',p(.498,-.498),p(.498,.498),p(.386,.386),p(.386,-.386),
       [6,482,176,482,176,514,6,514].map(q=>q/768),new T.Color(2.4,1.76,.94),[.77,.77,1.52,1.52])
     }
     if(!solid(i,z-1))skirt('wood',i,z,i+1,z,-.52,0,0x7d4237);
     if(!solid(i,z+1))skirt('wood',i,z+1,i+1,z+1,-.52,0,0x7d4237)
    }
    skirt('wood',x,z,x,z+1,-.52,0,0x7d4237);
    skirt('wood',r,z,r,z+1,-.52,0,0x7d4237)
   });
   for(let i=0;i<types.length;i++){
    const x=i%W,z=i/W|0;
    if(step(i))for(const j of [x-2,x+2]){
     if(!inRange(j,z)||lower[j+z*W]!==15)continue;
     put('FlameLantern',j+.5,z+.5,.61,.94,.6,.212);
     shrineFire(active,j+.5,.657,z+.5,.6)
    }
    if(n!==2&&(types[i]===105||types[i]===106))
     put('ShrineDust',x+.5,z+.5,.98,.17,.97,.014,.3*(i%3),0xffead0);
   }
   if(n===2)put('TownLedger',10,5.6,7.88,.17,4.84,.01);
   if(n===0)for(const [x,z] of [[3,12],[20,10.78],[11,13],[23,6.55]])
    put('TownCandy',x,z,1.1,.71,.99,.212)
  }
  function undergroundWalls(rock){
   // A narrow divider can have open floor on all four sides. Fit just
   // one course to its solid cells, with no overlapping corner posts.
   const runs=new Map();
   for(let i=0;i<rock.length;i++)if(rock[i]){
    const x=i%W,z=i/W|0,front=z>0&&!rock[i-W],back=z+1<H&&!rock[i+W];
    const edge=j=>!rock[j]||z>0&&!rock[j-W]||z+1<H&&!rock[j+W];
    if(!front&&!back&&!(x&&edge(i-1))&&!(x+1<W&&edge(i+1)))continue;
    runs.set(i,front?.48:back?1.67:1.03)
   }
   for(const [i,h] of runs){
    const x=i%W,z=i/W|0;
    let length=1;
    while(x+length<W&&runs.get(i+length)===h)length++;
    const count=Math.ceil(length/1.53),step=length/count;
    for(let j=0;j<count;j++){
     const u=x+(j+.5)*step;
     put('StoneWall',u,z+.5,step-.005,h-.018,.977,-.067,0,0x85d7df);
     coping(u,z+.5,step-.011,.993,h-.133)
    }
    if(h>1.5&&length>=3){
     const lamps=Math.ceil(length/5);
     for(let j=0;j<lamps;j++)
      lightSconce(put('WallSconce',x+(j+.5)*length/lamps,z+.945,.86,.72,.55,h-.81,0,0xffedc0,0x271201),.47)
    }else if(h<1&&length>=3&&z+1<H&&!rock[i+W+(length>>1)]){
     lightSconce(put('WallSconce',x+length/2,z+.56,.54,.426,.32,h-.036,0,0xffedc0,0x271201),.29)
    }
    for(let j=0;j<length;j++)runs.delete(i+j)
   }
  }
  function cavern(){
   const rock=new Uint8Array(W*H),natural=a!==65,digging=a===15||a===12;
   const shade=caveLight(),frost=a===98&&n>=16;
   const caveTiles=a===98&&new Uint16Array(raw64(r.bottom.tiles));
   const pacciTiles=id==='h98_2'&&caveTiles;
   // The two one-way drops leave the upper walk in different directions.
   function dropMark(x,z,west){
    for(const v of [-.19,.19])for(const s of [-1,1]){
     const u=x+(west?v:s*.17),b=z+(west?s*.17:v),turn=(west?0:pi/2)-s*pi/4;
     put('ShrineBoard',u,b,.55,.024,.145,.014,turn,0x704128);
     put('ShrineBoard',u,b,.49,.025,.085,.039,turn,0xffedb0,0xbe8747)
    }
   }
   for(let i=0;i<types.length;i++){
    const c=digging?groundCodes[i]:lower[i],t=types[i],x=i%W,z=i/W|0,wall=topKinds?.[i];
    if(floorHoles.has(i))continue;
    if(digging&&townRoute.caveExterior(i)){
     // Recess the foreground beyond the exit so its wall cannot hide
     // the threshold. Only the paving continues into the shadow.
     if(t===11)top('paving',x,z,x+1,z+1,0,0x684933,2,null,shade(x,z));
     else rock[i]=1;
     continue
    }
    const high=lookout(x+.5,z+.5),y=high?1.18:0;
    const shallow=flippers.surface(x+.5,z+.5)===1;
    const water=shallow||c===34&&t!==59||c===36||c===48,soil=digging&&(soilType(t)||t===621||t===624);
    const column=a===98&&t===112;
    const blockFloor=id==='h98_17'&&townIce.isBlock(t)||(id==='h17_2'||id==='h65_0')&&t>=873&&t<=886;
    const cracked=id==='h65_0'&&(t===871||t===872||dungeon.road?.broken?.[id+':'+i]);
    // The lower map continues under the elevated passages as filler.
    // Close only the walls where the upper layer actually blocks it.
    const blocked=high||a===98&&t===784?upper[i]===15:c===15&&!blockFloor&&!cracked;
    if((blocked||id==='h65_0'&&t===784)&&!soil&&!column&&![115,118,135,153].includes(t)&&
       ![115,118].includes(wall)){
     rock[i]=1;continue
    }
    const light=shade(x,z);
    if(id==='h65_1'){
     // The circular basin below spans the ladder mouths as a single face.
    }else if(water||t===55){
     top('shallows',x,z,x+1,z+1,-.13,shallow?0xaaffed:0x4e9bf6,3.8,null,light);
     top('caustic',x,z,x+1,z+1,-.107,0xabfeff,3.3,null,light);
     if(t===55)put('ShrineBoard',x+.5,z+.5,.971,.17,.994,-.156,pi/2,0xdfbfd0)
    }else if(digging&&t===11)top('paving',x,z,x+1,z+1,0,0xedc694,2,null,light);
    else if(id==='h17_4')top('wood',x,z,x+1,z+1,0,0xffe3bf,4,null,light);
    else if(digging||a===17)top('dirt',x,z,x+1,z+1,0,digging?0xffc48d:0xf9cd89,5,null,light);
    else if(a===98&&t===784&&!high)
     top('altarStone',x,z,x+1,z+1,0,0x211c28,3.12,null,light);
    else if(t===786||!natural||high||t===784)
     top('altarStone',x,z,x+1,z+1,y,high?new T.Color(1.12,1.83,2.97):new T.Color(.61,1.31,2.15),3.12,null,light);
    else top('dirt',x,z,x+1,z+1,y,frost?new T.Color(.18,.75,3.54):new T.Color(.29,.82,.97),4,null,light);
    if(a===98&&!high&&c>=16&&c<=19)passageArt.corner(i,frost?0x9fe5ff:0x9bb184);
    if(column){
     const deep=types[i-W]===1084&&lower[i-W]===3;
     // Keep the rear half low enough to see the lane behind the shaft.
     if(deep)put('ObjDungeonCollapseTileLv01',x+.5,z+.25,.98,.25,1.48,-.045,0,0x81b3ac);
     put('StonePillar',x+.5,z+.5,.93,deep?1.12:1.63,.93,deep?.17:-.03,0,0xbbfbd4)
    }
    if(t===135||t===153)put('TownLadder',x+.5,z+.5,.8,.91,1.18);
    if(a===98){
     const tile=high?topTiles?.[i]:caveTiles[i];
     if(tile===23)put('ShrinePool',x+.5,z+.5,.979,.055,.979,-.012,0,0x9ab3ff,0x263552);
     if(tile===1619)put('ShrinePool',x+1,z+1,1.94,.04,1.94,-.017,0,0x829949)
    }
    if(t===113)put('RanchFieldHole',x+.5,z+.5,pacciTiles?1.23:.89,0,pacciTiles?1.23:.89,.021);
    if(pacciTiles&&t===113){
     for(let j=0;j<8;j++){
      const theta=pi*j/4;
      put('ObjCaveRock',x+.5+.43*cos(theta),z+.5+.41*sin(theta),.31,.11+.032*sin(4*j),.23,-.018,theta,0xacc898)
     }
     // Return drop above the socket, on the top layer of the same column.
     dropMark(x+.5,z-2.46,false)
    }
    // Both pairs of diamond engravings have a plain floor collision.
    // Unlike the northern socket they are neither holes nor switches.
    if(pacciTiles&&(pacciTiles[i]===1570||pacciTiles[i]===1585))
     put('ShrinePool',x+.5,z,.97,.033,.82,-.009,0,0x819849);
    if(!high&&c>0&&c<15&&wall!==112&&!(digging&&t===754&&soilType(types[i+W])))for(let q=0;q<4;q++)if(c&(8>>q)){
     put('ObjCaveRock',x+.25+.5*(q&1),z+.25+.5*(q>>1),.47,.42,.49,-.05,0,0x9bb184)
    }
   }
   // Mark the walk-out strip before the foreground rock hides its edge.
   if(digging)for(const e of exits)if(e.shape==='DIG')digPassage.marker(e.x,e.y);
   if(id==='h65_1'){
    // Recessed circular well. Keep the two ladder mouths clear.
    // Continue the wading surface out to the stone lining. Use the same
    // water and caustic planes as the square cells, shaded under the rim.
    for(const [key,y] of [['shallows',-.13],['caustic',-.107]])for(let j=0;j<24;j+=2){
     const edge=k=>[7.54+2.55*cos(k*pi/12),y,5+2.55*sin(k*pi/12)];
     const pts=[[7.54,y,5],edge(j+2),edge(j+1),edge(j)];
     quad(key,...pts,pts.flatMap(([x,,z])=>[x/3.8,z/3.8]),0x8bf6ff,[1.86,.24,.24,.24])
    }
    // Break the wash at the north and east ladders.
    const rim=j=>[2.30,1.98].map(r=>[7.54+r*cos(j*pi/24),-.101,5+r*sin(j*pi/24)]);
    for(let j=2;j<46;j++)if(j<34||j>=38)poolWash(quad,rim(j),rim(j+1));
    for(let ring=0;ring<2;ring++)for(let j=0;j<17;j++){
     const theta=(j+ring*.5)*2*pi/17;
     const r=2.58+.57*ring,x=7.54+r*cos(theta),z=5+r*sin(theta);
     if(z<4&&abs(x-7.5)<.63||x>9&&abs(z-5)<.57)continue;
     const h=.8+ring*.51-.48*Math.max(0,sin(theta));
     put('StoneWall',x,z,r*.38,h+.161,.6,-.24,pi/2-theta,0x84a8ab);
     coping(x,z,2*r*Math.tan(pi/17)-.011,.568,h-.118,pi/2-theta,r);
     if(ring&&[2,6,9,11,15].includes(j))caveCrest(x,z,h+.016,j===11?'lamp':'ivy')
    }
   }else if(a===65){
    undergroundWalls(rock)
   }else if(a===17){
    walls((x,z)=>!rock[ix(x,z)],true);
   }else{
    // Use the rounded cliff profile on both sides of the actual drop.
    // Upper walking surfaces meet at exactly the same height over seams.
    crenelScenery.banks(quad,rise,rock,digging?0xd39b75:frost?0x78b8ff:0x96b4a1,
     {key:'rock',color:digging?0x784c43:frost?0x466799:0x51736b});
    for(let i=W;i<types.length-W;i++){
     const x=i%W,z=i/W|0;
     if(!rock[i]||rock[i+W]||groundCodes[i]!==15||types[i]!==916||entrances.omit(i))continue;
     if((x+3*z)%5===0)caveCrest(x+.5,z+.5,1.08,digging?'amber':frost?'blue':'ivy')
    }
   }
   if(id==='h98_1'){
    dropMark(19.65,8.5,true);
    for(const z of [7.25,9.75]){
     for(let q=0;q<5;q++)post(19.2+.4*q,z,.38,.53,.012);
     put('ShrineBoard',20,z,1.985,.128,.372,.472,0,0xffd69a)
    }
    skirt('rock',19,7,19,10,-.04,1.18,0x668779);
    for(let z=7;z<10;z++)dungeonLip(quad,19,z,1.18,-1,0,x=>x<19,'rock',0xc2e8c1)
   }
   if(id==='h98_2'){
    skirt('rock',6,4,11,4,-.04,1.18,0x668779);
    for(let x=6;x<11;x++)dungeonLip(quad,x,3,1.18,0,1,(u,v)=>v>=4,'rock',0xc2e8c1)
   }
   for(const e of exits){
    if(e.shape?.startsWith('AREA_')&&!step(ix(e.x/16,e.y/16))){
     const x=e.x/16,z=e.y/16;
     put('TownLadder',x,z,.84,1.47,.94);
     plate(x-.5,z-.5,x+.5,z+.5,.015,0x94613c)
    }
   }
  }
  function furniture(o){
   const w=o.width/16||1,d=o.height/16||1;
   // FurnitureInit paints half tiles from the leading edge, starting
   // at the anchor row for two-tile objects. Centre each rafter prop
   // on that footprint and mark its full extent with a low wood base.
   const raised=beam&&o.furnitureFlags!==32;
   const x=raised?Math.floor((o.x-o.width/2)/8)/2+w/2:o.x/16;
   const z=raised?(o.y>>4)-(d===3?1:0)+d/2:o.y/16;
   if(raised)put('ShrineBoard',x,z,w-.025,.119,d-.026,-.012,0,0xbe8055);
   switch(o.type){
    case 0:case 37:case 60:
     put('TownLibrary',x,z,w-.043,o.type===60?1.01:1.95,d-.051);
     if(o.type===37)put('TownLadder',x,z+.55,.52,1.96,.29);break;
    case 1:crate(x,z);break;
    case 2:
     board(x,z,w,d);
     put('ObjSignboard',x,z,2.4,1.4,.28,.8);break;
    case 3:case 10:case 36:
     if(id==='h35_1'&&o.type===10){
      put('HomeShelf',x,4.23,w-.05,1.08,.44);
      // Keep the plinth behind the full sweep of the server's feet.
      put('ShrineBoard',x,4.445,w-.05,.14,.164,.006,0,0xd0985a)
     }
     else put('HomeShelf',x,z,w-.05,1.08,d-.04);
     break;
    case 4:put('TownSack',x,z,w-.12,1.05,.81);break;
    case 5:case 19:put('HomeFirewood',x,z,w-.05,.65,.95);break;
    case 6:put('HomeBucket',x,z,.88,.62,.86);break;
    case 23:
     // The two-row bench starts at the anchor row, not half a tile
     // inside the north wall. Seat the tools on the front row.
     board(x,z+1,w,1.04);
     for(const u of [-2,0,2])put('HomeFirewood',x+u,z,1.9,.78,.88);
     put('WorkshopTools',x,z+.97,2.66,1.13,.91,.89);
     put('ObjSinkingSword',x+1.93,z+.93,.22,1.45,.16,.99).rotation.z=pi/2;
     break;
    case 25:
     put('Drawer',x,z-.16,w-.055,1.28,.61);
     for(const dx of [-.42,.3])put('TownEnvelope',x+dx,z+.03,.53,.42,.04,1.29,-.16).rotation.x=-pi/2;
     break;
    case 26:put('HomeShelf',x,z,w-.045,1.31,.91);put('TownCandy',x,z,.59,.65,.59,1.31);break;
    case 27:
     if(o.type2)put('RoyalSeat',x,z-.315,.95,1.59,.37);
     else{
      board(x,z+.84,w,1.32);
      for(const edge of [x-w/2,x+w/2-.5])counterEnd(edge,z-.5,.68);
      put('TownLedger',x-.49,z+.85,1.01,.22,.93,.89);light(x+.81,z+.85,1.2,.89)
     }
     break;
    case 35:drawer(x,z);plant(x,z,.65,1.3);break;
    case 38:put('ObjBed',x,z,1.91,.86,1);break;
    case 39:case 43:
     for(let j=-1;j<2;j++)put('TownMedicine',x+j*.91,z+.32*Math.sin(j),.81,.22,.81,0,.4*j);
     break;
    case 40:put('TownSack',x,z,3.8,1.23,1.82,.02,.1,0xffcf6e);break;
    case 41:
     for(const s of [-1,1])put('ObjAppleRed',x+s*.43,z,.96,.96,.96,.015,.25*s);break;
    case 42:put('ObjHorseNeckPedestal',x,z,1.37,beam?1.24:1.8,.93);break;
    case 44:
     // The café bucket is decorative. Its sprite anchor falls on the
     // open bend, so seat the mesh on the solid brace west of the apples.
     if(id==='h46_0')put('HomeBucket',1.5,13.5,.92,0,0,braceTop);
     else put('HomeBucket',x,z,w*.73,1.72,d*.9);
     break;
    case 45:case 46:
     board(x,z,w,d);put('TownLedger',x,z,w*.8,.32,d*.71,.88);break;
    case 48:put('ShrineDrum',x,z,1.81,.77,1.79);break;
    case 49:put('TownSack',x,z,2.4,1.26,1.64,.01,.15,0xe04436);break;
    case 50:put('ShrineDrum',x,z,1.69,1.49,1.69);break;
    case 51:
     post(x,z+.72,.28,2.46,.17).rotation.x=pi/2;
     put('ShrineDrum',x,z-.32,1.98,.97,1.13,.11);break;
    case 52:crate(x,z,1.8,1.83);book(x,z,1.5,1.01);break;
    case 53:put('ObjAppleRed',x,z,beam?1.77:2.12,beam?1.81:2.17,beam?1.64:1.95);break;
    case 54:light(x,z,beam?2.45:3.6);break;
    case 55:put('ShrineBoard',x,z,2,.19,.95,.02);break;
    case 58:board(x,z+.22,w,d-.44);put('TownSack',x+.94,z+.22,.47,.61,.44,.89);break;
    case 59:board(x,z+.54,w,d-.08);light(x+.75,z+.54,.8,.89);break;
    case 68:put('TownMedicine',x,z,2,1.13,1.96);break;
    case 69:put('TownCandy',x,z,2.02,beam?1.61:1.93,beam?1.54:1.88);break
   }
  }
  function decorate(){
   const placed=new Set();
   function nearPortal(x,z){return portal.some(p=>abs(p.x/16-x)<.9&&abs(p.y/16-z)<.9)}
   function chest(x,z){
    // The room or fusion actor owns the lid, including on the Minish paths.
    if([12,15,17,46,50,65,98].includes(a)||id==='h35_5')return;
    const key=x+','+z;if(placed.has(key))return;
    placed.add(key);put('ObjTreasureBox',x,z,.94,.77,.89)
   }
   for(let i=0;i<types.length;i++){
    const x=i%W+.5,z=(i/W|0)+.5;
    // At the inn, the stay and prize script owns the lid and contents.
    if((types[i]===115||topKinds?.[i]===115)&&!(a===33&&n>=5&&n<=7))chest(x,z);
    if(types[i]===118||topKinds?.[i]===118)lamp(x,z,.9)
   }
   for(const o of objects){
    const x=o.x/16,z=o.y/16;
    if(nearPortal(x,z))continue;
    switch(o.subtype){
     case 5:if(a!==98&&!dropletsTraps.hasJars(id))put('ObjHousePot',x,z,.87,.96,.87);break;
     case 12:case 133:chest(x,z);break;
     case 34:if(id!=='h35_7')board(x,z,1.66,1.3);break;
     case 39:if(id!=='h65_0')put('ObjDungeonOwlStatue',x,z,.96,1.5,.91);break;
     case 65:if(!exits.some(e=>abs(e.x-o.x)<11&&abs(e.y-o.y)<19))put('TownLadder',x,z,.87,1.44,.95);break;
     case 76:drawer(x,z);if(o.type===2)plant(x,z,.71,1.29);break;
     case 77:furniture(o);break;
     case 79:{
      const t=types[ix(x,z)];
      if(t===157||t===961)put('ShrineBoard',x,z,.96,.08,.28,-.022,t===961?pi/2:0,0xffdf8b);
      break
     }
     case 120:put('LACanopy',x,z,2.3,.96,2.46);break;
     case 138:
      if(o.type===0)put('TownLibrary',x,z+.5,2.95,2.05,1.97);
      if(o.type===1){
       // The cabin cabinet is only one tile wide at the rear.
       put('HomeShelf',x-.25,z,.94,1.1,.94);
       drawer(x,z+1,1.46);plant(x,z+1,.65,1.3)
      }
      if(o.type===2)table(x,z,2);
      break;
     case 139:put('TownLibrary',x,z,2.96,2.05,.96);break;
     case 146:put('Hearth',x,z,2.41,1.73,.92);break;
     case 164:light(x,z,1.7);break
    }
   }
   // Gold tacks and a recessed opening distinguish the tiny passages
   // from regular doors. Keep them on the correct side of the ledge.
   for(const e of exits){
    if(e.shape!=='CRACK'&&e.shape!=='SPECIAL')continue;
    const x=e.x/16,z=e.y/16;
    if(!inRange(x,z)||nearPortal(x,z))continue;
    const i=ix(x,z),u=upper?.[i];
    const elevated=high&&(z===2.5||horizontal.has(u));
    const hearth=topKinds?.[i]===780||topKinds?.[i]===779;
    const y=elevated?2.103:e.facing===4?.598:hearth?.078:.039;
    const facing=e.facing??0,sideDoor=facing===2||facing===6;
    const px=x+(elevated?0:facing===2?-.31:facing===6?.31:0);
    const pz=z+(hearth?.54:facing===0&&!elevated?.29:0);
    put('RanchFieldHole',px,pz,.63,0,.53,y,sideDoor?pi/2:0);
    for(const s of [-1,1])put('ObjBlueQuartz',px+(sideDoor?0:s*.33),pz+(sideDoor?s*.33:0),.11,.14,.12,y+.01,.5,0xffd26d,0xc96a12)
   }
  }
  if(id==='h96_3')return dropletsEntry.build({top,put,quad});
  if(temple.here(id))return templeArt.build({top,put,skirt,quad});
  if(id==='h68_0')return townDream.build({top,put});
  if(house)cottage();
  else if(tinyHouse)littleRoom();
  else if(beam)rafters();
  else cavern();
  decorate()
 }
 return {build,height,caveLight,caveShadeAt,caveCrest,installShelf,shelf:()=>sliding,soilType,installSoil,removeSoil,openPhonograph}
})();

