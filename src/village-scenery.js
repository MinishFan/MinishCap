'use strict';
// Rooms on the Minish route share the terrain renderer, water clock and
// resource lifecycle in ground.js. All coordinates here are ROM metatiles.
const villageSceneryKeys=new Set(['path','village','side','elder','elderExit','abbey','red','green','blue','sideHouse','shoe','pot','barrel','shrineEntry']);
// All area 32 rooms, including the side chambers of Melari's Mines,
// use the same local fittings. Leave the furniture and actor grids intact.
const minishHomeArt=(()=>{
 const profiles={
  elder:[7.5,5,6.35,4],elderExit:[9,5,4,4],abbey:[14.5,8,14,8],shoe:[7.5,5,6.4,4],
  pot:[7.5,7.5,6.5,7],barrel:[7.5,10,7,12],mine16:[7.5,5,7,5],mine17:[7.5,5,7,5],mine18:[11,5,11,5]
 };
 function finish(id){
  if(terrain.area!=='MinishHouseInteriors'&&terrain.area!==32)return;
  const [cx,cz,rx,rz]=profiles[id]||(['red','green','blue','sideHouse'].includes(id)?[8,5,4.2,4]:[7.5,5,4.6,4]);
  const pools=[],cool=id==='abbey'||id==='pot';
  function lamp(x,z,y,size=.85){
   const o=roadModel('FlameLantern',x,z,.61*size,.84*size,.61*size,y);
   for(const m of o.children)if(m.name==='Carry loop')shrineTint(m,0xffdc92,0x854313);
   shrineFire(active,x,y+.41*size,z,.68*size,cool);
   pools.push([x,z])
  }
  const plant=(x,z,y)=>roadModel('TownPlant',x,z,.55,.72,.52,y);
  if(id==='abbey'){
   for(const x of [11,18])for(const z of [4.1,7,10])pools.push([x,z]);
   for(const x of [13.03,15.97])lamp(x,2.91,2.46,1.08)
  }else if(id==='elder'){
   for(const x of [5.82,9.18])lamp(x,1.94,1.17);
   roadModel('TownLedger',7.54,1.97,1.64,.17,.73,1.16,.06)
  }else if(id==='elderExit'){
   for(const x of [5.26,12.74])pools.push([x,3.8])
  }else if(id==='sideHouse'){
   lamp(7.42,2.16,.91);plant(8.42,2.22,.91)
  }else if(id==='red'||id==='blue'){
   lamp(id==='red'?5.85:10.15,3.36,.98)
  }else if(id==='shoe'){
   lamp(7.1,1.98,.81);plant(7.98,1.98,.81)
  }else if(id==='pot'){
   // The cauldron is 2.15 tiles high. Seat its fire among the logs.
   palaceArt.lampRim(10.87,3.08,groundBase(10.87,3.08),2.52);
   shrineFire(active,10.87,1.78,3.08,1.92,true);
   pools.push([10.87,3.08]);lamp(4.26,2.32,1.47,1.22)
  }else if(id==='barrel'){
   for(const x of [1.36,13.64])for(const z of [6,14])lamp(x,z,1.99,1.19)
  }else if(id==='belari'){
   lamp(6.7,1.87,1.12);roadModel('TownMedicine',8.21,1.87,.56,.67,.54,1.12)
  }else if(id==='h32_37'||id==='h32_39'){
   lamp(10.43,3.1,1.27);
   for(const x of [4.94,10.06])roadModel('ShrineIvy',x,2.05,1.46,.57,.97,1.31,x)
  }else if(id==='h32_35'){
   for(const x of [3.5,11.5])pools.push([x,5]);
   for(const x of [5.42,9.58])roadModel('TownBook',x,1.89,.9,.29,.71,1.64,x)
  }else if(id.startsWith('fuseHouse')){
   const piece={
    fuseHouse32:['ItemGuardianAcorn',.49,.62],fuseHouse33:['ObjAppleRed',.55,.59],
    fuseHouse34:['TownMedicine',.51,.64],fuseHouse36:['PotFlowers',.61,.71]
   }[id];
   if(piece)roadModel(piece[0],8.25,2.02,piece[1],piece[2],.54,1.18,.24);
   lamp(6.64,2,1.17,.73)
  }else if(id==='mine16')lamp(12.46,3.61,.98,1.2);
  else if(id==='mine17')lamp(5.96,4.87,1.04,1.1);
  else if(id==='mine18')for(const x of [5.5,11.5])lamp(x,6.5,.87,.96);
  // The Shop_01A wax sconces retain their original mesh. Light the pair
  // of wicks on each and shade their part of the floor at room load.
  for(const o of active.children.filter(q=>q.name==='WallSconce')){
   const {x,z}=o.position;
   lightSconce(o);
   pools.push([x,z])
  }
  for(const o of land.children){
   if(!o.name.startsWith('Terrain '))continue;
   const {position:p,color:c}=o.geometry.attributes;
   if(!c)continue;
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j);
    const d=Math.min(1,((x-cx)/rx)**2+((z-cz)/rz)**2);
    const l=1.16-.58*d;
    let light=0;
    for(const [u,v] of pools)light=Math.max(light,1-((x-u)**2+(z-v)**2)/14);
    c.setXYZ(j,c.getX(j)*(l+light*(cool?.23:1.55)),c.getY(j)*(l+light*(cool?1.41:.83)),
      c.getZ(j)*(l+light*(cool?2.36:.2)))
   }
  }
 }
 // Blue masonry follows the abbey's facets and the Pot House rim. The
 // LA coping is slightly proud of its shaft. Stagger the corner heights
 // to keep the overhanging bevels from sharing a plane on the bends.
 function crystalWall(x,z,u,v,h,d,i){
  const {slab}=shrineMasonry(),length=hypot(u-x,v-z),n=Math.ceil(length/1.58);
  const turn=-Math.atan2(v-z,u-x),rise=h+.018*(i%2),cap=Math.min(.21,h*.28);
  for(let j=0;j<n;j++){
   const joint=d>.8?.18:.048,left=j===0?joint:0,right=j===n-1?joint:0;
   const f=(j+.5)/n+(right-left)/(2*length),X=x+(u-x)*f,Z=z+(v-z)*f,w=length/n+left+right;
   slab(X,Z,w+.012,d*.91,-.06,rise-cap+.07,6,'slate',turn);
   slab(X,Z,w-.006,d,rise-cap,cap,0,'jade',turn);
   const tile=roadModel('ObjDungeonCollapseTileLv01',X,Z,w-.048,.084,d*.68,rise-.045,turn);
   entranceStone(tile,0);
   villageDye(tile,'CrystalRim')
  }
 }
 function timberPanel(x,z,w,h,d,turn,fusion=false){
  finishHomeWall(roadModel('HomeWall',x,z,w,h,d,-.05,turn,fusion?0xffe6c6:0xf5c489))
 }
 function ring(x,z,rx,rz,{gapSouth=1.16,gapLeft=false,gapRight=false,stone=false,fusion=false}={}){
  // Place one inward-facing panel along each chord. Keep the end posts
  // within the panel so the south and side openings stay clear.
  const arcs=[];
  for(let i=0;i<24;i++){
   const a=pi*(i-.5)/12,b=pi*(i+.5)/12;
   const X=x+rx*cos(a),Z=z+rz*sin(a),U=x+rx*cos(b),V=z+rz*sin(b);
   const cx=(X+U)/2-x,cz=(Z+V)/2-z;
   if(cz>0&&abs(cx)<gapSouth||abs(cz)<1.07&&(cx<0?gapLeft:gapRight))continue;
   const rise=cz/rz,h=rise>.45?.52:rise>.04?1.06:fusion?2.08:1.88;
   if(stone){crystalWall(X,Z,U,V,h,.66,i);continue}
   timberPanel(x+cx,z+cz,hypot(U-X,V-Z)+.08,h,.69,-Math.atan2(V-Z,U-X),fusion);
   arcs[i]={X,Z,U,V,h}
  }
  for(const [i,p] of arcs.entries())if(p){
   const prev=arcs[(i+23)%24],next=arcs[(i+1)%24];
   if(!prev||prev.h!==p.h||i%3===0){
    const t=prev?0:.2;
    timberPost(p.X+(p.U-p.X)*t,p.Z+(p.V-p.Z)*t,Math.max(prev?.h||0,p.h))
   }
   if(!next)timberPost(p.U+(p.X-p.U)*.2,p.V+(p.Z-p.V)*.2,p.h)
  }
 }
 function timberPost(x,z,h){
  shadeCavernWall(roadModel('WoodFenceSingle',x,z,.48,h+.09,.48,-.04,0,0xffd294))
 }
 // Lay one of the barrel staves along a blocked half-row or column.
 // The pivot of the LA post is at its foot, not its midpoint.
 function sill(x,z,length,alongZ=false){
  const o=roadModel('WoodFenceSingle',x,z,.46,length,.46,.17,0,0xffdc9b);
  if(alongZ)o.rotation.x=pi/2;
  else o.rotation.z=-pi/2
 }
 return {finish,ring,crystalWall,timberPost,timberPanel,sill}
})();
// The seven passable columns in the shrine approach span x = 4..11.
// Use the same tread heights for the visible stones and Link's feet.
const shrineTreads=[
 // north, south, height, paving stones
 [5.98,7.46,.405,6],[7.46,8.18,.27,7],[8.18,8.9,.135,6]
];
function villageHedge(key,i,bottom,top){
 return groundCodes[i]===15&&(bottom[i]===49||top[i]>0&&top[i]<480||key==='village'&&bottom[i]>=304&&bottom[i]<500)
}
function villageSurfaces(key,{top,skirt,block,quad}){
 if(!villageSceneryKeys.has(key))return false;
 // Share the original grass_b albedo without the mainland alpha skirt.
 groundBitmaps.meadow=groundBitmaps.dirt;
 function disc(style,cx,cz,rx,rz,y,col,n=32,luma=1,fade){
  const pt=(a,r)=>[cx+r*rx*cos(a),y,cz+r*rz*sin(a)],uv=(a,r)=>[.5+.49*r*cos(a),.5+.49*r*sin(a)];
  for(let i=0;i<n;i++){
   const a=2*pi*i/n,b=2*pi*(i+1)/n;
   const p=pt(a,1);
   quad(fade?'path_'+style:style,p,pt(a,0),pt(b,1),p,[...uv(a,1),...uv(a,0),...uv(b,1),...uv(a,1)],
    col,[.8*luma,luma,.8*luma,.8*luma],fade?[0,fade,0,0]:undefined)
  }
 }
 function rug(x,z,w,d,color,n=24){
  disc('paving',x,z,w+.14,d+.14,.016,0xffcf81,n,2.4);
  if(key==='abbey'){
   disc('abbeyFloor',x,z,w,d,.022,color,n,4.75);
   disc('paving',x,z,w*.64,d*.64,.025,0xffdf93,6,2.2);
   disc('abbeyFloor',x,z,w*.60,d*.60,.027,color,6,5.72);
   return
  }
  // Use the Kanalet weave inside a double cord, with a bright stitch
  // at each eighth turn. The walking surface stays at the same height.
  disc('carpet',x,z,w,d,.021,color,n,3.8);
  disc('paving',x,z,w*.87,d*.87,.026,0xffe195,n,2.56);
  disc('carpet',x,z,w*.84,d*.84,.031,color,n,5.1);
  for(let i=0;i<8;i++){
   const a=pi*.25*i;
   disc('paving',x+w*.74*cos(a),z+d*.74*sin(a),w*.047,d*.047,.034,0xffdf84,4,3.4)
  }
 }
 function pool(x,z,r,b,shallow=false){
  const y=shallow?-.045:-.29;
  top('shallows',x,z,r,b,y,shallow?0x90ffd5:0x68a6ff,4.4);
  top('caustic',x,z,r,b,y+.01,0x8feaff,3.3)
 }
 if(key==='path'){
  block('meadow',2,0,13,H,0,-.55,0xfff89e,8);
  for(const x of [0,13])block('earth',x,0,x+2,H,1.12,-.55,0x9e7756,3);
  for(let z=0;z<H;z+=10){
   for(const [x,b,w,d] of [[5,1.9,1.7,.76],[8.6,3.65,2.32,1.12],[4.4,6.12,2.12,.87],[9.2,8.1,3.28,.94],[11.3,.77,1.26,.69]]){
    disc('meadow',x,z+b,w*1.14,d*1.37,.008,0xfff899,13,1.55,.65)
   }
  }
 }else if(key==='village'||key==='side'){
  const b=new Uint16Array(raw64(terrain.bottom.tiles)),t=new Uint16Array(raw64(terrain.top.tiles));
  const style=[];
  for(let i=0;i<b.length;i++){
   const x=i%W,z=Math.floor(i/W),hedge=villageHedge(key,i,b,t);
   let k=hedge?'forest':'meadow';
   const type=landTypes[i];
   if(type===56||type===57||type===781||type===782||type===1162||type===1163||type===1165||type===1168||type===1169){
    k='water'
   }else if(key==='side'){
    if(!hedge)k=b[i]>=1425&&z<10||type===456?'wood':'water'
   }else if(type===1054&&x===46&&z>=6&&z<12){
    k='wood'
   }else if(x>=31&&x<47&&z<12){
    if(!hedge)k='water'
   }else if((z>=6&&z<=8&&x>=46)||(x<=13&&z<15)||(x>=50&&x<61&&z>=24&&z<41)||(x>=41&&x<53&&z>=30&&z<32)){
    if(!hedge)k='wood'
   }else if(z>=44&&z<48&&x>=26&&x<34&&!hedge)k=type===11?'paving':'water';
   style.push(k)
  }
  function shade(x,z){
   let count=0;
   for(let j of [z*W+x,z*W+x-1,(z-1)*W+x,(z-1)*W+x-1])count+=+(groundCodes[j]===15);
   return (1-.104*count)*(.99+.07*sin(x*1.38+z*.91)+.072*cos(z*.76-x*.83))
  }
  // Fade the soil beneath the shrubs across the same vertices on both
  // sides of a bend. Keep one-tile lanes brighter than the hedgerow.
  function soil(x,z){
   let n=0;
   for(const u of [x-1,x])for(const v of [z-1,z]){
    if(u>=0&&u<W&&v>=0&&v<H&&style[v*W+u]==='forest')n++
   }
   return [0,.08,.28,.66,1][n]
  }
  for(const [i,s] of style.entries()){
   const x=i%W,z=Math.floor(i/W);
   if(s==='water'){
    pool(x,z,x+1,z+1,key==='village'&&z>=42);
    if(landTypes[i]===997)disc('paving',x+.5,z+.5,.57,.53,.004,0xf2ee7f,9,1.98);
    continue
   }
   const light=[shade(x,z),shade(x,z+1),shade(x+1,z+1),shade(x+1,z)];
   if(s==='meadow'||s==='forest'){
    top('meadow',x,z,x+1,z+1,0,0x90eeff,6,null,light.map(v=>v*2.15));
    const fade=[soil(x,z),soil(x,z+1),soil(x+1,z+1),soil(x+1,z)];
    if(fade.some(Boolean)){
     const pts=[[x,.004,z],[x,.004,z+1],[x+1,.004,z+1],[x+1,.004,z]];
     quad('path_forest',...pts,pts.flatMap(([u,,v])=>[u/6,v/6]),0x9fff91,light,fade)
    }
   }else top(s,x,z,x+1,z+1,0,s==='wood'?0xf7cd94:0xeac88f,s==='wood'?4:6,null,light);
   for(const [u,v] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const y=x+u,c=z+v;
    if(y>=0&&y<W&&c>=0&&c<H&&style[c*W+y]!=='water')continue;
    const px=x+.5+.5*u,pz=z+.5+.5*v;
    skirt('earth',px-.5*v,pz+.5*u,px+.5*v,pz-.5*u,-.82,0,0xffdc93)
   }
   if(s==='meadow'&&i%13===1)disc('grass',x+.5,z+.5,.45+i%4*.12,.4+.09*(i%3),.007,0xfdff98,10,1.82,.45);
   if(s==='meadow'&&i%4===0)disc('meadow',x+.5,z+.5,.66+i%5*.14,.55+.07*(i%3),.009,0xaceaff,10,2.26,.46)
  }
  if(key==='village'){
   for(let j=0;j<3;j++)disc('paving',30.5+.17*sin(j*3),45.97+j*.81,.38,.42,.006,0xf2ee7f,9,1.98);
   for(let j=0;j<5;j++)disc('paving',7.48+.21*sin(j*2.7),9.74+j*.82,.51,.49,.006,0x92ffcf,11,2.1);
   block('wood',35.5,5,39.5,9.5,0,-.57,0xffdb94);
   block('wood',36.35,9.5,38.65,12.12,.004,-.57,0xffdb94);
   top('ladder',7,13.6,8,15.2,.04,0xffef99,1,[0,0,1,1]);
   top('ladder',54,33.7,55,35.9,.05,0xffffff,1,[0,0,1,1]);
   for(const z of [29.5,32,34.5])block('abbeyFloor',56,z,58,z+1.62,.028,.011,0xabfeff,2);
  }else{
   for(const [x,z] of [[3,8.6],[21,9.6]])top('ladder',x,z,x+1,z+1.5,.04,0xffffff,1,[0,0,1,1])
  }
 }else if(key==='shrineEntry'){
  block('grass',0,0,W,H,0,-.49,0xa7ffc2,6);
  block('abbeyFloor',0,1,W,8.5,.012,.002,0xbde9ff);
  top('abbeyFloor',6.73,5.25,8.27,5.98,.436,0x829c99);
  for(const [z,end,h] of shrineTreads)top('abbeyFloor',4,z,11,end,h-.003,0x829c99);
  // Ease the worn path into the grass around the six stepping stones.
  for(let i=0;i<6;i++){
   const x=7.4+.17*sin(i*3),z=9.5+i*1.03;
   disc('meadow',x,z,2.42,1.36,.009,0xf6e5ad,18,1.6,.68);
   disc('paving',x,z,1.14+.15*cos(i),.43,.015,0x92e4d7,22,1.63)
  }
 }else if(key==='barrel'){
  block('wood',1.35,1.26,13.65,18.3,0,-.63,0xffeda8,6);
  block('wood',6,18.3,9,22.2,0,-.62,0xffdda6);
  block('meadow',2.08,4,12.92,17.92,.012,-.01,0xffea9b);
  for(const x of [2,9]){
   top('earth',x,5.1,x+4,11.8,.032,0xdb8d42);
   // Let the garden floor show through around each bed, leaving the
   // full rectangular top for the original height and collision samples.
   const rimPoint=(u,v)=>[u,.036,v];
   const garden=[];
   for(let k=0;k<4;k++)for(let j=0;j<=4;j++){
    const theta=(k+j/4)*pi/2;
    const u=x+(k===0||k===3?3.12:.88),v=k<2?10.92:5.98;
    const a=cos(theta),b=sin(theta),r=.89/Math.max(abs(a),abs(b));
    garden.push([rimPoint(u+r*a,v+r*b),rimPoint(u+.48*a,v+.48*b),
     rimPoint(u+(r+.28)*a,v+(r+.28)*b)])
   }
   garden.forEach(([a,b,outer],i)=>{
    const [c,d,next]=garden[(i+1)%garden.length];
    for(const pts of [[a,b,d,c],[c,next,outer,a]]){
     quad('path_meadow',...pts,pts.flatMap(([u,,v])=>[u/4,v/4]),0xffea9b,[1,1,1,1],[1,0,0,1])
    }
   });
   // The south wall of each pool is a sloping stave, running from
   // (1.36,18.3) to (5.9,20.23) on the left. Mirror around the aisle.
   const side=x===2?1:-1;
   const point=(u,v,y)=>[7.5+side*(u-7.5),y,v];
   const corners=[[2,18.3],[2,18.57],[6,20.27],[6,18.3]];
   for(const [key,y,tint,scale] of [['shallows',-.29,0x68a6ff,4.4],['caustic',-.28,0x8feaff,3.3]]){
    const pts=corners.map(([u,v])=>point(u,v,y));
    quad(key,...pts,pts.flatMap(([u,,v])=>[u/scale,v/scale]),tint)
   }
   const [a,b]=[point(2,18.57,0),point(6,20.27,0)];
   skirt('wood',a[0],a[2],b[0],b[2],-.31,-.04,0xffdda6);
   const inner=[[2.9,18.54],[2.9,18.69],[5.76,19.89]];
   const rim=inner.map(([u,v],i)=>[point(...corners[i],-.273),point(u,v,-.273)]);
   // Round the exposed join between the floor and the centre aisle.
   const pivot=point(6,18.3,0);
   let last;
   for(let j=0;j<=5;j++){
    const arc=(r,y)=>point(5.62+r*cos(j*pi/10),18.68-r*sin(j*pi/10),y);
    const next=arc(.38,0);
    if(last){
     const pts=[pivot,last,next,pivot];
     quad('wood',...pts,pts.flatMap(([u,,v])=>[u/4,v/4]),0xffdda6);
     skirt('wood',last[0],last[2],next[0],next[2],-.31,0,0xffdda6)
    }
    last=next;
    rim.push([arc(.38,-.273),arc(.14,-.273)])
   }
   rim.forEach((p,i)=>poolWash(quad,p,rim[(i+1)%rim.length]))
  }
  // The plants root directly in the garden beds. Keep the centre aisle
  // clear and let the rim of each earth mound merge into the plot.
  for(const z of [2.4,6,8,10])for(const x of (z<3?[4.4,6.4,8.4,10.4]:[3,5,10,12])){
   disc('earth',x,z,.95,.89,.042,0xbc7843,14,1.35)
  }
  block('abbeyFloor',4,14,6,16,.02,.014,0xd6cbac,2)
 }else if(key==='abbey'){
  block('abbeyFloor',6,3,23,13,0,-.42,0x82c9ff);
  block('abbeyFloor',13,0,16,16,.012,-.42,0x6bb2ff);
  for(const x of [7,22])for(const z of [5,11]){
   disc('abbeyFloor',x,z,4.5,4.15,.016,0x72bcff,6,2.02);
   rug(x,z,2.96,2.71,0x7dffff,6)
  }
  rug(14.5,8,3,2.68,0x7afaff,6)
 }else{
  const side=key==='elderExit',elder=key==='elder',pot=key==='pot',shoe=key==='shoe';
  const x=elder||pot||shoe?7.5:side?9:8,z=pot?7.4:5;
  const rx=elder?6.25:pot?6.32:shoe?6.4:4.08,rz=pot?6.83:3.98;
  disc(pot?'ceramic':'wood',x,z,rx,rz,0,pot?0xd4e7ff:0xffe6a8);
  if(!side)block('wood',x-.98,H-2.37,x+.98,H,.002,-.43,0xffe1ad);
  if(elder||side)block('wood',side?4.4:0,4,side?15:3.5,6,.007,-.44,0xffcd83);
  const c={red:new T.Color(6.1,.29,.12),blue:0x77bbff,green:0x88df88,sideHouse:0xae85fa,shoe:0x75d4fd,
   elder:new T.Color(5.1,.41,.13),elderExit:new T.Color(4.3,.99,.14),pot:0x6da0f6};
  rug(x,z,elder?4.52:shoe?1.8:pot?5.4:2.66,pot?4.81:shoe?1.78:2.48,c[key]);
  if(elder){
   top('paving',5.99,2.57,9.01,5.55,.038,0xffd792,4,null,[2.52,2.52,2.52,2.52]);
   top('meadow',6.15,2.73,8.85,5.39,.044,0xffef87,4,null,[1.34,1.34,1.34,1.34])
  }
  if(pot){
   block('abbeyFloor',5,1,10,12.6,.037,.028,0x8bc4ff);
   // Gold thread is decoration. It must not register as an elevated step.
   for(const a of [5.12,9.78])quad('paving',[a,.045,1.8],[a,.045,12.51],[a+.1,.045,12.51],[a+.1,.045,1.8],
    [0,0,0,5,.05,5,.05,0],0xffdc86,[2,2,2,2])
  }
 }
 return true
}

// Dye the red cap in the village's roof colors. A ring of spots follows
// the cap in object space while LA's albedo, UVs and stem remain intact.
const villageDyes=new WeakMap(),villageCaps=new Map(),barrelBands=new WeakMap();
function villageDye(o,key){
 // Vertex colors use linear light. Warm timber rims and blue stonework
 // take their albedos from the same LA walls, pillars and crystals.
 const tones={
  ObjBlueQuartz:[.42,3.7,1.24],CrystalRim:[.71,1.93,7.46],StonePillar:[2.13,5.34,7.92],
  HomeWall:[1.83,1.29,.49],FieldFlower1:[1.34,1.4,1.45],BushLeaves:[1.62,1.54,1.35],
  LACanopy:[2.65,1.89,1.48],WoodsShrine:[.67,1.37,2.89],ObjBigPot:[.32,.93,6.52]
 };
 const dye=tones[key];if(!dye)return;
 for(const p of o.children){
  if(!villageDyes.has(p.material)){
   const m=p.material.clone();m.color.setRGB(...dye);villageDyes.set(p.material,m)
  }
  p.material=villageDyes.get(p.material)
 }
}
function villageCap(o,shade){
 if(!shade)return;
 if(!villageCaps.has(shade)){
  const target=o.children[0].material.clone();
  target.customProgramCacheKey=()=>'village-cap-'+shade;
  target.onBeforeCompile=shader=>{
   const v='varying vec3 capPosition;\n';
   shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncapPosition=position;');
   shader.fragmentShader=v+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float cap = smoothstep(.02,.24,diffuseColor.r-diffuseColor.g);
    vec3 dyed = vec3(${shade})*diffuseColor.r + vec3(diffuseColor.g);
    vec2 p=capPosition.xz;
    float angle=atan(p.y,p.x);
    float sector=floor(.5+angle*1.2732395)*.78539816;
    float d=distance(p,vec2(cos(sector),sin(sector))*.187);
    float spots=1.-smoothstep(.028,.036,d)*smoothstep(.062,.068,length(p));
    if(capPosition.y>.36)dyed=mix(dyed,vec3(.98,.86,.54)+dyed*.22,spots*.85);
    diffuseColor.rgb=mix(diffuseColor.rgb,dyed,cap);`)
  };
  villageCaps.set(shade,target)
 }
 o.children[0].material=villageCaps.get(shade)
}
// Reuse the beveled floor stone from Tail Cave. Its top UVs occupy the
// middle 71% of the tile. Sample the plain and carved stones in the same
// Armos Shrine atlas as the roof. Never change the shared dungeon mesh.
// The interior also uses the woven border and the brickwork below it.
const entranceStones=new Map();
const shrinePatterns=[
 [355,101],[482,222],[225,226],[353,226],[99,226], // slab, moss, split, leaf, mossy leaf
 [91,498,85,16],[672,279,83,48], // woven border and masonry
 [349,85,53,14],[360,103,49,10] // adjacent cuts for shallow stair treads
];
function shrineStoneMaterial(){
 // Checkpoints can load an interior before the outdoor approach.
 if(!cache.WoodsShrine)asset('WoodsShrine',new T.Group());
 return cache.WoodsShrine.root.children.find(p=>p.userData.albedo==='MI_ArmosShrineEnter_01_alb').material
}
function entranceStone(placement,pattern,fall=0){
 const key=pattern+'/'+fall;
 const mesh=placement.children[0];
 if(!entranceStones.has(key)){
  const [u,v,du=61,dv=61]=shrinePatterns[pattern];
  const geometry=mesh.geometry.clone(),{position,uv}=geometry.attributes;
  const colors=[],size=cache.ObjDungeonCollapseTileLv01.size;
  const sample=t=>Math.max(-61,Math.min(61,(t-.5)*158));
  for(let i=0;i<uv.count;i++){
   const h=position.getY(i)/size.y;
   let a=sample(uv.getX(i))*du/61,b=sample(uv.getY(i))*dv/61;
   if(pattern===6){
    // Project the brick courses down the exposed sides of the stone.
    a=2*du*(Math.abs(uv.getY(i)-.5)>.39?position.getX(i)/size.x:position.getZ(i)/size.z);
    b=(1-2*h)*dv
   }
   uv.setXY(i,(u+a)/768,(v+b)/768);
   const shade=h>.96?1:h>.5?.79:.47;
   colors.push(shade,shade,shade);
   // Tip both surfaces of the coping forward to follow the stair pitch.
   position.setY(i,position.getY(i)-fall*size.y*position.getZ(i)/size.z)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const material=shrineStoneMaterial().clone();
  material.vertexColors=true;material.color.setRGB(.63,1.31,2.77);
  entranceStones.set(key,{geometry,material})
 }
 Object.assign(mesh,entranceStones.get(key))
}
function buildVillageScenery(key){
 buildGround(key);
 function fit(k,x,z,w,h,d=w,y=0,turn=0){
  const o=asset(k,active,x,z,-w,y),s=cache[k].size;
  o.scale.set(w/s.x,h/s.y,d/s.z);o.rotation.y=turn;villageDye(o,k);return o
 }
 function run(k,x,z,u,v,height=1.84,depth=.68){
  const length=hypot(u-x,v-z),pieces=Math.ceil(length/5.25);
  for(let i=0;i<pieces;i++){
   const f=(i+.5)/pieces,X=x+(u-x)*f,Z=z+(v-z)*f,turn=-Math.atan2(v-z,u-x);
   if(key==='barrel')minishHomeArt.timberPanel(X,Z,length/pieces-.008,height,depth,turn);
   else fit(k,X,Z,length/pieces+.025,height,depth,-.05,turn)
  }
 }
 function stem(x,z,w,h,y=0){return fit('WoodFenceSingle',x,z,w,h,w,y)}
 function canopy(x,z,w,h,seed,y=0){return fit(seed%5===1?'BushLeaves':'LACanopy',x,z,w,h,w,y,seed*2.39)}
 function vine(x,z,w,h,y=0,i=0){return fit('LivelyFlowersFl17_01',x,z,w,h,w,y,i*2.399)}
 function post(x,z,h=1.84){fit('StonePillar',x,z,1.08,h,1.08,-.09)}
 function crystal(x,z,h,y=.04){fit('ObjBlueQuartz',x,z,h*.78,h,h*.85,y)}
 function arch(x,z,width=1.22,height=1.22){
  fit('ObjClosedDoor',x,z,width,height,.38,.015);
  fit('PanelUpstairs',x,z+.26,width+.16,.17,.58);
  for(const sign of [-1,1])stem(x+sign*width*.51,z,.21,height+.03)
 }
 function plant(x,z,w=1){
  fit('ObjHousePot',x,z,w,.73*w,w,.02);
  vine(x,z,w*1.6,w*.79,w*.64)
 }
 function cap(x,z,w,h,d,color,y=0){
  const mushroom=fit('ItemSleepyMushroom',x,z,w,h,d,y);
  villageCap(mushroom,color);
  return mushroom
 }
 function garden(){
  const b=new Uint16Array(raw64(terrain.bottom.tiles)),t=new Uint16Array(raw64(terrain.top.tiles));
  // Group adjacent matching foliage cells. Narrow lanes can be as little
  // as one metatile wide, so don't bridge a lane with a shared shrub.
  const shrub=t.map((_,i)=>+villageHedge(key,i,b,t));
  for(let i=0;i<b.length;i++){
   const x=i%W,z=Math.floor(i/W);
   if(shrub[i]){
    const wide=x+1<W&&shrub[i+1],deep=z+1<H&&shrub[i+W];
    const pair=wide&&deep&&shrub[i+W+1];
    if(pair)shrub[i+1]=shrub[i+W]=shrub[i+W+1]=0;
    const h=(pair?1.42:.88)+.068*(i%6);
    canopy(x+(pair?1:.5),z+(pair?1:.5),pair?2.77:1.62,h,i,-.15);
    if(pair&&i%4!==1)fit('BushLeaves',x+1,z+1,2.55,.84,2.51,h*.66,i*2.1)
   }
   if([222,286,334,382].includes(t[i]))vine(x+.47,z+.35,2.96,1.37,1.47,i);
   if([142,190].includes(t[i]))fit('FieldFlower1',x+.6,z+.6,2.64,.8,2.67,1.75,i*2.39)
  }
 }
 function boardwalk(){
  // Follow the blocked halves of the planks. Join consecutive rails but
  // stop at the two ladders, water passages, switches and door thresholds.
  const bank=key==='side';
  for(let i=0;i<groundCodes.length;i++){
   const x=i%W,z=Math.floor(i/W),t=landTypes[i],c=groundCodes[i];
   const east=bank||x>=46&&z<12,barrel=!bank&&x>=42&&z>=28&&z<37;
   // The rail turns around the mushroom on a single solid quarter.
   if(bank&&t>=1007&&t<=1010&&(c===1||c===2||c===4||c===8)){
    stem(x+(c===1||c===4?.75:.25),z+(c<4?.75:.25),.38,.58,-.05);
    continue
   }
   // Mark only the blocked half beside each mushroom threshold and
   // the outer top corners of the diagonal approach to the abbey.
   if(!bank&&t===1091&&c===12&&x>=17&&x<=27&&z>=30&&z<=35)
    fit('ObjCaveRock',x+.5,z+.25,.98,.37,.45,-.04);
   if(!bank&&z===6&&(t===1166&&c===19||t===1167&&c===18))
    fit('StonePillar',x+(c===19?.23:.77),z+.23,.45,.56,.45,-.13);
   if(!east&&!barrel)continue;
   const vertical=t===1054&&c===10||t===1006&&c===5;
   if(!vertical&&!(t===1091&&c===12||t===1084&&c===3||t===364&&c===12||t===1164&&c===3))continue;
   const stride=vertical?W:1,start=vertical?z:x,end=vertical?H:W;
   const same=j=>landTypes[j]===t&&groundCodes[j]===c;
   if(start&&same(i-stride))continue;
   let n=1;
   while(start+n<end&&same(i+n*stride))n++;
   const u=vertical?0:1,v=1-u,px=x+v*(c===10?.25:.75),pz=z+u*(c===12?.25:.75);
   const h=c===3?.24:.36,pieces=Math.ceil(n/3.5);
   for(let j=0;j<=pieces;j++){
    const d=.16+(n-.32)*j/pieces;
    stem(px+u*d,pz+v*d,.29,h+.24,-.05);
    if(j===pieces)break;
    const rail=stem(px+u*d,pz+v*d,.19,(n-.32)/pieces,h);
    if(vertical)rail.rotation.x=pi/2;
    else rail.rotation.z=-pi/2
   }
  }
 }
 if(key==='path'){
  for(let z=0;z<H;z++)for(const x of [.66,14.4]){
   const n=x*3+z;
   cavernWallRock('ObjRock',x,z+.45,2.78,1.9+.38*sin(n),2.02,-.26,n,0xb3c5a1);
   if(z%5===1)canopy(x,z+.6,2.4,.9,z,1.5)
  }
  for(const e of terrain.entities){
   if(e.kind!=='object')continue;
   const x=e.x/16,z=e.y/16,sign=e.type%2?-1:1;
   if(e.subtype===154){
    const o=fit('ItemGuardianAcorn',x-sign*1.74,z+.5,2.98,3.98,2.95,1.31,-sign*.1);
    o.rotation.z=-sign*pi/2;
    // The last two macroAcorn shapes have a separate, solid two-cell
    // sprig. The loose leaf decal alone looks like walkable ground.
    if(e.type>=2)fit('BushLeaves',x+sign*3.87,z-.53,1.79,.78,1.04,-.07,sign*.11)
   }
   if(e.subtype===63)fit('LotusLeaf',x,z,4.09,.49,3.76,.015,sign*.56)
  }
 }else if(key==='village'||key==='side'){
  garden();boardwalk();
  if(key==='side'){
   for(let i=0;i<groundCodes.length;i++)if(landTypes[i]===1068&&groundCodes[i]===15)
    fit('WoodFenceSingle',i%W+.5,Math.floor(i/W)+.4,.95,.63,.88,-.43);
   cap(19.5,4.84,4.75,3.59,4.5,'1.2,.22,.71');arch(19.5,6.45);
   fit('ObjFootSwitch',7,6.71,1,.26);
   return
  }
  for(const e of terrain.entities)if(e.kind==='enemy'&&e.subtype===6){
   const x=e.x/16,z=e.y/16;
   fit('ItemGuardianAcorn',x,z,.56,.78,.56,.03,e.addr%6).userData.cutIndex=Math.floor(z)*W+Math.floor(x)
  }
  // The door coordinates match gExitList_MinishVillage_Main. Only the
  // roofs extend north of their original collision footprints.
  for(const [x,z,color] of [[18.5,34.5,'1.2,.04,.02'],[22.5,29.5,'.09,1.08,.72'],[26.5,32.5,'.17,.42,1.1']]){
   cap(x,z-1.42,4.43,3.69,3.78,color);arch(x,z-.28,1.51,1.35)
  }
  const yellow='1.38,.8,.015';
  cap(7.5,6.8,5.24,3.64,4.15,yellow);arch(7.5,8.36,1.6,1.28);
  fit('PanelUpstairs',7.5,9.12,1.72,.24,1.07);
  // The platform at Gentari's house can be climbed only at the ladder.
  for(let x=2;x<13;x++)if(landTypes[14*W+x]===428&&groundCodes[14*W+x]===15)
   fit('ObjCaveRock',x+.5,14.5,1.07,.58+.09*sin(x*3),1,-.12);
  for(let x=0;x<4;x++)if(groundCodes[5*W+x]===15)canopy(x+.5,5.48,1.16,.83,x,-.08);
  for(const [x,z,w] of [[4.76,7.24,2.52],[10.78,6.2,2.74],[4.54,10.6,1.43],[5.75,8.8,1.46],[9.1,9.4,1.44],[10.8,10.2,2.24],[5.58,12.5,2.05],[9.38,12.46,1.76],[11.4,13.21,1.31],[12.25,8,1.25],[3.3,9.3,.97]]){
   cap(x,z,w,w*.81,w,yellow)
  }
  // This doorway is on the west face of the mushroom, at the village
  // transition (56,112). Leave the narrow landing at (40,112) uncovered.
  fit('PanelUpstairs',3.3,6.94,1.56,.18,.83,.02,-pi/2);
  for(const s of [-1,1])stem(3.64,6.94+s*.77,.23,1.16);
  fit('WoodFenceSingle',3.64,6.01,.26,1.86,.26,1.1).rotation.x=pi/2;
  for(const z of [1.71,5.82])for(const x of [33.09,41.91]){
   fit('StonePillar',x,z,4.24,2.21,4.06,-.34);
   fit('ObjBlueQuartz',x,z,5.25,2.56,4.87,1.74)
  }
  fit('WoodsShrine',37.5,2.82,5.48,4.49,5.78,-.19);
  // Plinths under the abbey crystals extend one row into the pond.
  // Keep the side waterway and both angled entries to the pier open.
  for(let z=1;z<=9;z++)for(let x=32;x<=44;x++){
   const i=z*W+x;
   if(groundCodes[i]!==15)continue;
   if(landTypes[i]===1068||landTypes[i]===991||x===44&&landTypes[i]===427)
    fit('StonePillar',x+.5,z+.5,1,.71,1,-.36)
  }
  for(const x of [36.42,38.58]){
   for(const z of [9.6,11.9])stem(x,z,.47,.77);
   stem(x,9.52,.27,2.69,.55).rotation.x=pi/2
  }
  for(const x of [32.49,42.51]){
   for(const sign of [-1,1])stem(x+sign*.76,12.57,.41,.86);
   stem(x-.76,12.57,.23,1.52,.53).rotation.z=-pi/2
  }
  // Side-facing boot planter and tipped pot. The threshold lies at the
  // south edge of each planter, on the same plane as the village path.
  fit('ItemPegasusBoots',29.38,43.32,4.5,4.38,7.36,0,-pi/2);
  arch(30.5,45.37,1.91,1.18);
  for(let n=0;n<6;n++)fit('FieldFlower3',30.7+cos(n*1.04)*1.12,43+sin(n*1.04)*1.16,1.65,.85,1.72,3.24,n);
  fit('ObjBigPot',4.5,31.12,5.17,5.7,4.96,2.35).rotation.x=pi/2;
  arch(4.5,36.53,1.55,1.34);
  // Cutaway stave barrel. Keep its roof passage playable at ground height.
  fit('ObjHookBridge',46.68,31,1.88,.26,11.4,-.203,pi/2);
  for(const x of [51.23,59.78]){
   run('HomeWall',x,25.9,x,29.99,1.7,2.22);
   run('HomeWall',x,32.01,x,38.8,1.23,2.22)
  }
  // Lay LA timbers along the barrel's axis. The staves describe a curved
  // rim at both ends, with an open centre for the existing roof passage.
  for(const z of [26.45,38.67])run('HomeWall',51.45,z,59.55,z,z<30?1.55:1.04,3.15);
  for(const sign of [-1,1]){
   const x=55.5+sign*4.52;
   for(const [z,len] of [[24.8,5.31],[32,6.91]]){
    const stave=fit('WoodFenceSingle',x,z,2.18,len,2.04,.45);
    stave.rotation.x=pi/2;
   }
   for(const z of [25.77,27,37.83,39.12])fit('WoodFenceSingle',x,z,2.4,.42,2.3,.51).rotation.x=pi/2
  }
  for(const back of [false,true]){
   const rim=n=>(back?1.27:.85)+1.4*Math.sqrt(1-(n/5.5)**2);
   for(let n=-5;n<=5;n++){
    const x=55.5+n*.865,bow=.73*(n/5)**2;
    const log=stem(x,back?24.56+bow:37.02,.985,3.47-bow,rim(n)-.48);
    log.rotation.x=pi/2
   }
   for(let n=-5;n<5;n++)for(const z of back?[25.65,27.44]:[37.52,39.38]){
    const dy=rim(n+1)-rim(n);
    const band=stem(55.48+n*.865,z,.25,hypot(.865,dy)+.07,rim(n)+.02);
    band.rotation.z=-Math.atan2(.865,dy);
    for(const p of band.children){
     if(!barrelBands.has(p.material)){
      const m=p.material.clone();m.color.setRGB(.22,.26,.38);barrelBands.set(p.material,m)
     }
     p.material=barrelBands.get(p.material)
    }
   }
  }
  fit('PanelDownstairs',54.5,35.13,1.25,.25,1.84,.045);
  arch(55.5,40.31,1.68,1.29);
  for(const z of [53.5,56.5,59.5])for(const x of [31.77,33.23])fit('BushLeaves',x,z,1.41,.84,.93,.01,z)
 }else if(key==='abbey'){
  for(const s of [-1,1]){
   const X=x=>14.5+s*x;
   // Keep the entire centre column of each stair open between the jambs.
   minishHomeArt.crystalWall(X(1),.18,X(1),2.63,1.12,.96,0);
   minishHomeArt.crystalWall(X(1),13.56,X(1),15.82,.48,.96,1);
   const outer=[[1.17,3.45],[4.14,3.45],[5.63,1.59],[9.62,1.59],[11.68,4.44],[11.68,5.22],[10.02,8],[11.68,10.78],[11.68,11.56],[9.62,14.41],[5.63,14.41],[4.14,12.55],[1.17,12.55]];
   for(let j=1;j<outer.length;j++){
    const [x,z]=outer[j-1],[u,v]=outer[j];
    minishHomeArt.crystalWall(X(x),z,X(u),v,z<5?1.91:z>=12?.62:.96,1.05,j)
   }
   for(const z of [4.1,7,10]){
    const h=z===4.1?1.55:1.1;
    post(X(3.5),z,h);
    crystal(X(3.5),z,1.06,h-.21)
   }
   for(const z of [5,11])crystal(X(12),z,2.74)
  }
  for(const z of [2.91,13.27]){
   for(const x of [13.03,15.97])post(x,z,z<8?2.56:1.11);
   fit('PanelUpstairs',14.5,z,2.4,.24,1.31,.026)
  }
 }else if(key==='elder'||key==='elderExit'||['red','green','blue','sideHouse'].includes(key)){
  const exit=key==='elderExit',main=key==='elder',x=exit?9:main?7.5:8;
  minishHomeArt.ring(x,5,main?6.1:3.86,main?3.96:3.77,{gapLeft:exit||main,gapRight:exit,gapSouth:exit?0:1.3});
  // The side and south passages only admit Link along the middle tile.
  for(const s of [-1,1]){
   if(main){
    minishHomeArt.sill(.01,5+s*.75,1.98);
    minishHomeArt.timberPost(2.25,5+s*.75,.52)
   }else if(exit){
    minishHomeArt.sill(4.01,5+s*.75,1.98);
    minishHomeArt.sill(12.01,5+s*.75,2.98)
   }else minishHomeArt.sill(8+s*.75,8.01,1.98,true)
  }
  for(const side of [-1,1]){
   const span=main?2.78:1.46;
   fit('WallSconce',x+side*span,1.99,.89,.83,.57,1.04,-side*.37)
  }
  if(main){
   for(const a of [3.3,11.71])plant(a,2.55,1.22);
   fit('MarketTable',11.77,4.55,1.39,.77,1.01);
   fit('ObjBook',11.77,4.55,.62,.22,.58,.77);
   fit('Drawer',7.5,1.82,4.4,1.17,.82)
  }else if(exit){
   for(const at of [5.26,12.74]){
    for(const s of [-1,1]){
     stem(at,5+s*1.14,.36,1.19);
     fit('WallSconce',at,5+s*1.14,.56,.58,.5,1.1)
    }
   }
   fit('HomeSeat',9.5,2.78,2.91,.73,1.38);
   vine(9,2.6,1.82,.76,.72)
  }else if(key==='sideHouse'){
   fit('Drawer',8,2,2.02,.91,.85)
  }else{
   const left=key==='blue'?1:-1;
   fit('MarketTable',8,2.96,1.94,.97,1.5,.015);
   if(key==='blue')fit('TownLedger',8,2.98,1.34,.22,.93,.98,.17);
   if(key==='red')fit('TownCandy',8,3,1,.71,.85,.98);
   if(key==='green'){
    fit('ObjTableBananas',7.72,2.9,.97,.51,.73,.98,.3);
    fit('ObjAppleGreen',8.49,3.18,.5,.5,.49,.98)
   }
   plant(8-2.14*left,2.87);
   if(key==='green')plant(8+2.14*left,2.87);
   else fit('Drawer',8+2.15*left,3.36,1.26,.98,.89);
   // The blue seat occupies only the north half of the row. The
   // opposite wall of the green house has room for a deeper planter.
   if(key==='blue'){
    fit('HomeSeat',5.73,5.24,1.4,.53,.46);
    fit('TownPlant',6.25,4.24,.44,.68,.44)
   }else{
    fit('HomeSeat',10.23,5.24,1.38,.63,1.35);
    if(key==='green'){
     fit('HomeFirewood',5.74,4.5,1.44,.81,.94);
     minishHomeArt.timberPost(9.75,4.25,.6)
    }else minishHomeArt.sill(5.01,4.25,1.48)
   }
  }
 }else if(key==='shoe'){
  minishHomeArt.ring(7.5,5,6.18,3.92);
  for(let n=0;n<18;n++){
   const a=n*pi/9;
   if(sin(a)>.85)continue;
   const x=7.5+5.91*cos(a),z=5+3.64*sin(a);
   const h=sin(a)>.45?.62:sin(a)>.04?.98:1.65;
   canopy(x,z,1.84,h,n);
   fit('FieldFlower3',x,z,1.45,.88,1.43,h-.18,a)
  }
  fit('Drawer',7.5,1.96,2,.81,.95);
  plant(10.43,4.74,.94);fit('HomeTable',2.66,4.66,1.63,.9,1.6);
  plant(9.6,3.47,.73);
  for(const [x,z,w] of [[5,6.25,1],[6,7.25,1],[9,6.25,2],[9,7.25,1]]){
   minishHomeArt.sill(x,z,w);
   fit('FieldFlower3',x+.5,z+.33,.85,.58,.67,.1,x)
  }
 }else if(key==='pot'){
  minishHomeArt.ring(7.5,7.48,6.1,6.58,{stone:true});
  fit('Drawer',4.43,2.23,2.09,1.48,.5);
  fit('MarketTable',3.09,4.26,1.76,1.05,1.71);
  fit('ObjBook',3.09,4.26,.97,.18,.84,1.06);
  // The pot's waist narrows south of the table. Follow the stepped
  // outline with the same blue glaze as the outer wall.
  const {crystalWall}=minishHomeArt;
  crystalWall(2.51,6.06,2.51,8.23,.64,.84,0);
  crystalWall(4.25,3.55,4.25,4.45,.54,.48,1);
  crystal(4.48,5.47,.92);
  for(const s of [-1,1]){
   const x=7.5+3*s;
   crystalWall(x,10.18,x,11.82,.52,.9,1);
   crystalWall(x-s*.43,9.75,x+s*1.43,9.75,.39,.47,0);
   crystalWall(7.5+s*1.08,12.75,7.5+s*1.91,12.75,.34,.47,1);
   crystal(7.5+s*1.25,2.25,.53)
  }
  fit('ObjDungeonStandLamp',10.87,3.08,2.25,2.15,2.28);
  fit('HomeTable',11.28,7.03,1.99,.88,2.03);
  for(const x of [2.5,12.5])plant(x,5,1.12)
 }else if(key==='barrel'){
  for(const x of [1.36,13.64]){
   run('HomeWall',x,1.45,x,18.3,1.89,1.03);
   run('HomeWall',x,18.3,x<7?5.9:9.1,20.23,.63);
   minishHomeArt.timberPost(x<7?5.69:9.31,20.14,.63);
   for(const z of [2,6,10,14,18])shadeCavernWall(stem(x,z,.75,2))
  }
  run('HomeWall',1.31,1.49,13.69,1.49,2.02,1.16);
  // Harvest rows are separate object lists in the ROM. Deduplicate their
  // shared positions across progression flags, keeping the center aisle open.
  const planted=new Set();
  for(const e of terrain.entities){
   if(e.kind!=='object'||e.y>=166||e.x>=96&&e.x<=144&&e.y>40)continue;
   const id=e.x+','+e.y;if(planted.has(id)||e.y===64)continue;planted.add(id);
   canopy(e.x/16,e.y/16+.48,1.89,1.45,e.x+e.y,.02)
  }
  fit('MarketTable',10.93,15.35,3.13,.91,1.38);
  fit('ObjHousePot',11.84,15.27,.77,.88,.77,.94);
  fit('ObjBigPot',12.23,12.61,.91,1.14);
  fit('ObjBook',10.61,15.22,1.04,.22,.83,.94);
  // End the harvest beds at the first open row, well south of the
  // movable crates. Frame the exit after the two side pools.
  const {sill,timberPost}=minishHomeArt;
  sill(3,13.75,2);sill(4.75,12,1.5,true);sill(5,11.75,1);
  timberPost(2.75,13.25,.45);
  sill(10,13.75,1.5);timberPost(11.75,13.25,.57);
  fit('HomeFirewood',12,16.47,1.9,.76,.9);
  for(const x of [6.5,8.5])sill(x,20.51,2.48,true)
 }else if(key==='shrineEntry'){
  fit('WoodsShrine',7.5,3.63,8.02,5.8,5.85,-.37);
  for(let x=.7;x<15;x+=1.36)canopy(x,.76,2.11,1.45,0);
  for(const x of [1.61,13.39]){
   canopy(x,4.88,4.52,2.58,5);
   for(let n=0;n<3;n++)vine(x+.51*cos(n*2.1),4.6+.77*sin(n*2.1),2.27,.97,2.11,n)
  }
  function stone(x,z,w,d,bottom,top,pattern=0,drop=0,finish){
   const h=top-bottom;
   const o=fit('ObjDungeonCollapseTileLv01',x,z,w,h,d,bottom);
   entranceStone(o,pattern,drop/h);
   if(finish)stoneFinish(o.children[0],finish)
  }
  // Join the lowest original doorway tread to the exterior landing.
  stone(7.5,5.615,1.54,.73,-.025,.439);
  for(const [row,[z,end,h,n]] of shrineTreads.entries()){
   const w=7/n;
   for(let j=0;j<n;j++){
    const pattern=(row+j*2)%7===0?2:(row+j)%4===1?1:0;
    stone(4+(j+.5)*w,(z+end)/2,w-.006,end-z-.004,-.025,h,pattern)
   }
  }
  for(const side of [-1,1]){
   const x=7.5+side*3.91;
   // Low stone sides on the blocked strips, with a matching floral end.
   stone(x,7.43,.74,2.61,-.18,.47,6,.34,'root');
   stone(x,7.07,.812,2.06,.477,.686,1,.32,'moss');
   stone(x,8.51,.79,.84,-.035,.365,6,0,'root');
   stone(x,8.51,.816,.846,.35,.54,3,0,'fern');
   for(let j=0;j<3;j++){
    const a=7.5+side*(4.82+j*1.07);
    stone(a,8.1,1.068,1.79,-.045,.26,j===2?1:0);
    canopy(a,7.08,1.61,.87,j+2)
   }
   for(const [dx,z,h] of [[.85,7.27,.78],[1.55,7.08,.8]]){
    fit('FieldFlower1',x+side*dx,z,.96,.19,.91,h,side*dx)
   }
  }
  for(const x of [1.32,13.68])fit('FieldFlower3',x,14.87,2.35,.86,1.69)
 }
}


// GentariCurtain_Init offsets the origin two pixels east and covers the
// two metatiles eight pixels above and below it until the animation ends.
function makeElderCurtain(e){
 const x=(e.x+2)/16,z=e.y/16,root=group(active,x,0,z),wings=[];
 root.name='Gentari’s leaf curtain';
 const post=(z,y,h)=>shrineModel('WoodFenceSingle',root,0,z,.21,h,.21,y);
 for(const side of [-1,1]){
  post(side*1.14,0,1.63);
  const wing=group(root,0,0,0);
  wings.push({side,wing});
  for(let i=0;i<2;i++){
   const leaf=shrineModel('LotusLeaf',wing,-.37+i*.15,side*(.91-i*.59),1.87-i*.08,.14,1.14,.86,
    0,0xb7f581,0x18420c);
   leaf.rotation.z=1.03+.09*i
  }
 }
 shrineModel('LivelyFlower_01',root,.04,0,.62,.47,.62,1.55,0);
 const rod=post(-1.28,1.63,2.56);rod.rotation.x=pi/2;
 let closed=true;
 function open(t){
  const u=t*t*(3-2*t);
  for(const {side,wing} of wings){
   wing.scale.z=1-.78*u;wing.position.z=side*1.12*.78*u;
   wing.scale.y=1-.23*u;wing.position.y=1.6*.23*u
  }
  closed=t<1
 }
 open(dungeon.elderReported?1:0);
 return {open,blocks:(u,v)=>closed&&Math.floor(u)===Math.floor(x)&&abs(v-z)<1}
}
