'use strict';
// Interior colour and lighting are baked into the room's own terrain,
// after decoration and before batching. No added lights or collision cells.
const passageArt=(()=>{
 const hollows=new Set(['heartTree','westernHeart','dojoTree','scrubTree','h36_16','h36_17',
  'h36_21','h36_22','h36_23','h36_24','h36_26','h36_27']);
 const passages=new Set(['path','shrineEntry','ranchCave','fieldMinishHeart','h17_3','h20_0','h23_0',
  'h53_9','h66_0','h39_0','h53_5','h53_6','fuseCrack1','fuseCrack2','fuseCrack4','scrubShop']);
 function includes(id){
  return passages.has(id)||hollows.has(id)||!!windROM.rooms[id]&&!windRoute.outdoor(id)
 }
 function finish(id){
  if(!includes(id))return;
  const ice=id==='h53_5'||id==='h53_6'||id==='h53_9',garden=id==='h66_0',pond=id==='fieldMinishHeart';
  const armor=id.startsWith('armos'),hall=id==='fortress',den=terrain.area===39||id.includes('Crack')||id==='bowCave'||id==='bowNext';
  const burrow=id==='h20_0'||id==='h23_0';
  const stride=W+1,warm=new Float32Array(stride*(H+1)),blue=new Float32Array(warm.length);
  // Use one smooth falloff per group. Overlapping pools cannot blow out
  // a narrow walkway between two lamps.
  function pool(x,z,r,cold=false){
   const grid=cold?blue:warm;
   for(let v=Math.max(0,Math.ceil(z-r));v<=Math.min(H,z+r);v++)
    for(let u=Math.max(0,Math.ceil(x-r));u<=Math.min(W,x+r);u++){
     const d=Math.max(0,1-((x-u)**2+(z-v)**2)/(r*r)),q=v*stride+u;
     grid[q]=Math.max(grid[q],d*d)
    }
  }
  // The brass loop is the existing EOW fitting on the LA dungeon lamp.
  function lantern(x,z,y,cold=false,size=1){
   const o=roadModel('FlameLantern',x,z,.56*size,.84*size,.56*size,y);
   for(const m of o.children)if(m.name==='Carry loop')shrineTint(m,0xffdb83,0x844716);
   o.userData.passageTrim=true;
   shrineFire(active,x,y+.46*size,z,.7*size,cold);
   pool(x,z,4.35*size,cold)
  }
  if(id==='shrineEntry')for(const x of [3.59,11.41])lantern(x,6.51,.59,true,.78);
  if(id==='ranchCave')for(const x of [2.4,4.63])lantern(x,1.73,.63);
  if(hollows.has(id)&&id!=='h36_17'){
   // Follow each tree's own log ring. Keep the centre available for
   // stairs, the treasure or the reward that appears after a fusion.
   const ivy=active.children.filter(o=>o.name==='ShrineIvy');
   const posts=active.children.filter(o=>o.name==='WoodFenceSingle'&&o.position.z<3.35&&
    o.position.y<0&&o.scale.y*cache.WoodFenceSingle.size.y>1&&
    !ivy.some(v=>(v.position.x-o.position.x)**2+(v.position.z-o.position.z)**2<.64));
   const carlov=id==='h36_16',lake=id==='dojoTree',woods=id==='scrubTree';
   for(const side of [-1,1]){
    const back=posts.filter(p=>side*(p.position.x-W/2)>0).sort((a,b)=>a.position.z-b.position.z);
    for(const [index,o] of back.entries()){
     const {x,z,y}=o.position,top=y+o.scale.y*cache.WoodFenceSingle.size.y;
     if(index===1&&!woods)lantern(x,z,top-.004,lake||id==='h36_27',.97);
     else if(index===3||woods&&index===1){
      roadModel('ShrineIvy',x,z,1.04,.49,.93,top-.29,side*.6);
      roadModel('FieldFlower1',x,z+.06,.84,.64,.69,top-.17,-side*.39,lake?0x8db6ff:0xffdd97)
     }else if(carlov&&index===0){
      if(side<0)roadModel('ShopCraft',x,z,.64,.78,.62,top-.004,.34);
      else roadModel('ItemSecretSeashell',x,z,.61,.72,.56,top,-.92,0xffefd0).rotation.x=.32
     }
    }
   }
  }
  if(den&&/^fuseCrack[124]$/.test(id)){
   const table=active.children.find(o=>o.name==='HomeTable');
   if(table){
    // The full height includes the teapot. On the left the tabletop
    // is 56% of the way up the supplied mesh.
    const {x,z,y}=table.position,top=y+.56*table.scale.y*cache.HomeTable.size.y;
    const left=x-table.scale.x*cache.HomeTable.size.x/2+.39;
    lantern(left,z-.79,top,id==='fuseCrack2',.83);
    roadModel(id==='fuseCrack4'?'ShopBag':'ShopCactus',left,z+.68,.57,.67,.53,top,.11)
   }
  }
  if(id==='scrubShop'){
   const stones=active.children.filter(o=>o.name==='ObjCaveRock'&&o.position.z<2);
   for(const o of stones){
    const {x,z,y}=o.position,top=y+o.scale.y*cache.ObjCaveRock.size.y;
    if(groundCodes[Math.floor(x)+W*Math.floor(z)]!==15)continue;
    const d=abs(x-W/2);
    if(d===2)lantern(x,z,top-.015,false,.94);
    if(d===3)roadModel(x<W/2?'ShopCactus':'ShopBag',x,z,.74,.9,.72,top-.017,.27)
   }
  }
  if(id==='darknut')for(const x of [3.5,13.5])lantern(x,1.26,1.88);
  if(hall)for(const x of [7.5,18.5,29.5,40.5,51.5]){
   for(const sign of [-1,1])lantern(x+sign*1.04,2.06,1.84,false,.67)
  }
  if(garden)for(const x of [1.5,13.5])for(const z of [3.35,6.6])lantern(x,z,1.57,true);
  if(armor)pool(7.5,3.8,3.7,true);
  if(ice||burrow||pond||id==='ranchCave'){
   // Fit a seam into an existing wall crown. A blocked square alone
   // is insufficient here since clay and switches can also block Link.
   const ledges=active.children.filter(o=>o.name==='ObjCaveRock');
   for(const o of ledges){
    const {x,z,y}=o.position,i=Math.floor(x)+W*Math.floor(z);
    if(groundCodes[i]!==15||i+W>=groundCodes.length||groundCodes[i+W]!==0||
       ![427,428,429,430,431,916,920,924,925,926,927,953,956].includes(landTypes[i])||
       (i%W+Math.floor(i/W)*3)%4!==2)continue;
    const cold=ice||pond,h=y+o.scale.y*cache.ObjCaveRock.size.y;
    for(let n=-1;n<=1;n++){
     const a=shrineModel('ObjBlueQuartz',active,x+n*.19,z+.06,.195,n?.32:.54,.21,h-.16,i+.9*n,
      cold?0x99deff:0xffcf80,cold?0x197eaf:0x9e4513);
     a.rotation.z=-.37*n;
     a.userData.passageTrim=true
    }
    pool(x,z,3.2,cold)
   }
  }
  if(pond||garden)pool(7.5,2.9,5.6,true);
  if(den)pool(W/2,4,5.8);
  if(hollows.has(id))pool(W*.5,H*.62,6);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i];
   if(t===118)pool(x,z,4.7);
   if(t===115||t===116||t===145||t===146)pool(x,z,2.8);
   if(ice&&t===61)pool(x,z,2.2,true);
   if(t===786&&!garden&&!pond)pool(x,z,2.5);
  }
  const edge=new Float32Array(warm.length),shallow=new Float32Array(warm.length);
  for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
   let blocked=0,wet=0,ford=0;
   for(const x of [i-1,i])for(const z of [j-1,j]){
    if(x<0||x>=W||z<0||z>=H){blocked++;continue}
    const k=x+z*W,t=landTypes[k];
    if(groundCodes[k]===15||groundCodes[k]===33)blocked++;
    if(t===56||t===58){ford++;wet++}else if(t===57)wet++
   }
   const k=i+j*stride;
   edge[k]=1-.16*Math.min(3,blocked)+.065*sin(i*1.53+j*.78)*cos(j*.73-i*.39);
   shallow[k]=wet?ford/wet:0
  }
  // Most positions are whole tile corners. Seals and cut stones also
  // sample the same falloff where their vertices sit between corners.
  function sample(g,q,u,v,a,b){
   if(!a&&!b)return g[q];
   const right=u<W?1:0,below=v<H?stride:0;
   return ((1-a)*g[q]+a*g[q+right])*(1-b)+((1-a)*g[q+below]+a*g[q+right+below])*b
  }
  for(const o of land.children){
   if(!o.name.startsWith('Terrain '))continue;
   const {position:p,color:c}=o.geometry.attributes;
   if(!c)continue;
   const water=o.name==='Terrain shallows',iceSheet=o.name==='Terrain dropletsIce';
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j);
    if(x<0||z<0||x>W||z>H)continue;
    const u=Math.floor(x),v=Math.floor(z),q=v*stride+u,a=x-u,b=z-v;
    const l=sample(edge,q,u,v,a,b),sun=sample(warm,q,u,v,a,b),glow=sample(blue,q,u,v,a,b);
    if(water&&(pond||id==='castorPath')){
     const w=sample(shallow,q,u,v,a,b);
     c.setXYZ(j,.098*l,(.37+.65*w)*l,(1.18-.27*w)*l)
    }else if(iceSheet){
     c.setXYZ(j,c.getX(j)*l*.69,c.getY(j)*l*1.15,c.getZ(j)*l*1.18)
    }else{
     c.setXYZ(j,c.getX(j)*(l+sun*1.51+glow*.23),
      c.getY(j)*(l+sun*.76+glow*1.21),c.getZ(j)*(l+sun*.15+glow*2.15))
    }
   }
  }
 }
 // Feather the wall's earthen toe over the existing floor. Distance
 // to each neighbouring face also covers the round end of a wall.
 function wallDust(quad,x,z,tint){
  const walls=[];
  for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
   if(i<0||i>=W||j<0||j>=H||i===x&&j===z)continue;
   const k=i+j*W;
   if(groundCodes[k]===15&&![115,116,118,784].includes(landTypes[k]))walls.push([i+.5,j+.5])
  }
  if(!walls.length)return;
  const sample=(u,v)=>{
   let d=1;
   for(const [a,b] of walls)d=Math.min(d,hypot(Math.max(0,abs(u-a)-.5),Math.max(0,abs(v-b)-.5)));
   const width=.44+.08*sin(4*u-3*v)+.06*cos(8*u+5*v);
   return {p:[u,.004,v],alpha:.88*Math.max(0,1-d/width)**1.65}
  };
  const row=[];
  for(let v=0;v<=4;v++)for(let u=0;u<=4;u++)row.push(sample(x+u/4,z+v/4));
  for(let v=0;v<4;v++)for(let u=0;u<4;u++){
   const i=u+v*5,s=[row[i],row[i+5],row[i+6],row[i+1]];
   if(s.some(e=>e.alpha))quad('path_earth',...s.map(e=>e.p),s.flatMap(({p})=>[p[0]/3,p[2]/3]),tint,undefined,s.map(e=>e.alpha))
  }
 }
 // A wall one tile south of an open lane can cover the player at 47°.
 // Include freshly dug lanes, since the buried soil clears in place.
 function rise(i,h){
  if(i<W)return h;
  const c=groundCodes[i-W],t=landTypes[i-W];
  if(c!==15&&c!==33||t===115||t===116||t>=663&&t<=677)return Math.min(h,.57);
  return h
 }
 // The same LA slab has two cuts in the Armos Shrine atlas. Show
 // masonry on the long face and the lighter bevel on the crown.
 const colors={
  fountain:[[.31,.71,2.1],[.44,1.23,4.42]],
  ruins:[[.36,.62,.48],[.48,1.17,1.53]],
  hall:[[1.02,.52,.33],[1.13,.77,.44]],
  copper:[[.83,.24,.21],[.98,.43,.38]]
 };
 const stones=new Map(),wedges=new WeakMap();
 function masonry(i,height,style){
  const c=groundCodes[i],slant=c>=16&&c<=19;
  const dx=c===16||c===18?1:-1,dz=c<18?1:-1;
  const x=i%W+.5+(slant?.245*dx:0),z=(i/W|0)+.5+(slant?.245*dz:0),h=rise(i,height);
  const leaf=style==='copper'&&!slant&&[i-1,i+1,i-W,i+W].some(j=>groundCodes[j]===0);
  function course(cap,w,y,d){
   const o=slant?roadModel('ObjDungeonCollapseTileLv01',x,z,1.32*w,d,.66*w,y,Math.atan2(dx,dz)):
    roadModel('ObjDungeonCollapseTileLv01',x,z,w,d,w,y);
   entranceStone(o,cap?(leaf?3:0):6);
   const tile=o.children[0],key=colors[style][cap];
   // Keep the bevel along the diagonal. Only narrow the far edge of
   // this copy, so trimmed corners never fill the open half of a tile.
   if(slant){
    const source=tile.geometry;
    if(!wedges.has(source)){
     const g=source.clone(),p=g.attributes.position,depth=cache.ObjDungeonCollapseTileLv01.size.z;
     for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)*Math.max(.015,.5-p.getZ(j)/depth));
     g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
     wedges.set(source,g)
    }
    tile.geometry=wedges.get(source)
   }
   if(!stones.has(key)){
    const m=tile.material.clone();
    m.color.setRGB(...key);
    m.emissiveMap=m.map;
    m.emissive.copy(m.color).multiplyScalar(cap?.23:.12);
    stones.set(key,m)
   }
   tile.material=stones.get(key);
   o.userData.passageTrim=true
  }
  course(0,.977,-.09,h-.055);
  course(1,1,h-.166,.166)
 }
 // The four diagonal masks leave half the square open. Fit the
 // rock's entire footprint within the solid quarter at that corner.
 function corner(i,tint){
  const c=groundCodes[i],dx=c===16||c===18?1:-1,dz=c<18?1:-1;
  const x=i%W+.5+dx*.25,z=(i/W|0)+.5+dz*.25;
  cavernWallRock('ObjCaveRock',x,z,.49,c<18?.48:.35,.49,-.058,0,tint)
 }
 // These ledges turn within a tile. Follow the same NW, NE, SW, SE
 // bits as movement, keeping the open quarters and nearby pits clear.
 function curb(i,tint){
  const mask=groundCodes[i];
  for(let n=0;n<4;n++)if(mask&(8>>n)){
   const x=i%W+.25+.5*(n%2),z=(i/W|0)+.25+.5*(n>>1);
   cavernWallRock('ObjCaveRock',x,z,.49,.39+.052*sin(i*3+n),.49,-.07,n*pi/2,tint)
  }
 }
 // Cut away just the outside of a diagonal wall. Its reverse metatile
 // is a playable inside bend and keeps the full floor beneath it.
 function outerCorner(quad,i,tint){
  const t=landTypes[i],c=groundCodes[i];
  if(c<16||c>19||![432,434,959,960].includes(t))return false;
  const x=i%W,z=i/W|0,pts=[[x,0,z],[x,0,z+1],[x+1,0,z+1],[x+1,0,z]];
  pts.splice([0,3,1,2][c-16],1);pts.push(pts[0]);
  quad('earth',...pts,pts.flatMap(([u,,v])=>[u/4,v/4]),tint);
  return true
 }
 return {finish,wallDust,rise,masonry,corner,curb,outerCorner}
})();

// Visuals are keyed by metatile and source position. The collision array
// remains the authority for movement, even under the stairs and foliage.
const windArt=(()=>{
 const put=(...args)=>roadModel(...args);
 const pale=0xfff1d0,brass=0xffc364;
 const inside=id=>id==='darknut'||id==='darknutHall';
 const wet=t=>[56,57,58,59].includes(t);
 function height(id,x,z){
  // The stair rows sit halfway between the adjacent terraces.
  if(id==='ruins0'){
   // The first flight faces the west approach. Its east path wraps
   // behind the cliff before descending to the broad central terrace.
   const east=x>=10&&z>=6?Math.max(0,Math.min(1,(14-z)/5)):0;
   return (z<21?.81:0)+.76*(x>=5&&z<7?1:east)
  }
  if(id==='ruins1')return x>=8&&z<6?.83:0;
  if(id==='ruins4')return x>=17&&z<9?.92:0;
  return 0
 }
 function floor(id,{top,quad}){
  if(windRoute.outdoor(id))return false;
  const hall=id==='fortress',armor=id.startsWith('armos'),den=terrain.area===39||windRoute.crack(id),water=id==='castorPath';
  const ruin=inside(id)||hall,soil=armor?'shrineTile':den?'altarFloor':ruin?'altarFloor':'forest';
  top('rock',0,0,W,H,-.2,armor?0x2b1732:water?0x0d394a:inside(id)?0x151329:hall?0x50442f:0x343b20);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i],c=groundCodes[i];
   if(t===784||passageArt.outerCorner(quad,i,ruin?0x594a44:0x57613a))continue;
   if(wet(t)||water&&t>=16384||t===1347){
    top('shallows',x,z,x+1,z+1,-.055,t===56||t===58?0x95fccd:armor?0x4c2638:0x52bbf3);
    if(!armor)top('caustic',x,z,x+1,z+1,-.048,0xadecdc);
    continue
   }
   if((c===79||c===15)&&![115,116,118,112,145,146].includes(t)&&
      !(armor&&t!==916)&&!(den&&t!==427)&&!(t>=16384&&id==='bowCave'))continue;
   if(id==='fieldMinishHeart'){
    top(t===786?'altarStone':'earth',x,z,x+1,z+1,0,t===786?0xffefb5:0xbce29c,2);
    if(t===786&&x===7)top('altarSeal',x,z,x+1,z+1,.01,0xffddb5,1,[0,0,1,1]);
    continue
   }
   const dirt=hall&&(t===754||t===755);
   const col=armor?0xeda881:den?0xf9dfc2:hall?dirt?0xe6a16c:0xffdaae:ruin?0xbde2de:water?0xdff49b:0xd9e6aa;
   const light=den||ruin?1.28:armor?1.19:1.24;
   const plate=armor&&x>=6&&x<=8&&z>=3&&z<6;
   const style=dirt?'earth':armor&&!plate?'shrineStone':soil;
   const uv=plate?[(x-6)/3,(z-3)/3,(x-5)/3,(z-2)/3]:null;
   top(style,x,z,x+1,z+1,0,col,4,uv,[light,light,light,light]);
   if(dirt||den||id==='ruinsCave'||inside(id))passageArt.wallDust(quad,x,z,ruin?0xb19068:0xc2aa81)
  }
  if(id==='darknut'||den||id==='castorSouth'||id==='castorNorth'||id==='ruinsCave'){
   const [x,z,r]=id==='castorNorth'?[16.5,4,1.34]:id==='darknut'?[8.5,6.45,2.1]:den?[7.5,4.35,1.86]:[7.5,4,1.26];
   top('altarStone',x-r-.09,z-r-.09,x+r+.09,z+r+.09,.009,den?0xf9cb9d:0xc29266);
   top('altarSeal',x-r,z-r,x+r,z+r,.018,den?0xe8a3ab:ruin?0xb7bd79:0x88afba,1,[0,0,1,1])
  }
  return true
 }
 function ivy(x,z,y,i,w=1){
  put('ShrineIvy',x,z,w,.36*w,w,y,i*2.39,i%3?0xbdf379:0x93d88b)
 }
 function pier(x,z,w,h,col){
  put('StonePillar',x,z,w,h,w,-.08,0,col);
  put('ObjPedestal',x,z,w*1.04,.16,w*1.04,h-.15,0,col)
 }
 function arch(x,z,w=1.6,h=1.6){
  const half=w*.53;
  put('ObjCaveRock',x,z-.13,w*1.29,h*.87,.44,-.06,0,0x100b16);
  for(const d of [-half,half])pier(x+d,z,.44,h*.83,pale);
  put('StoneWall',x,z,w*1.39,h*.33,.71,h*.76,0,pale);
  put('ObjPedestal',x,z+.34,.56,.14,.56,h*.86).rotation.x=pi/2;
  ivy(x-half,z,h*.93,3,.88)
 }
 function slit(x,z){
  asset('RanchFieldHole',active,x,z,-.91,.042);
  for(const d of [-1,1])put('ObjCaveRock',x+d*.43,z-.04,.24,.18,.39,.01,d,0xc8b779);
  put('LAGrassSingle',x-.28,z-.31,.46,.29,.46,0,.4,0xb7d746)
 }
 function gates(id){
  const style=id==='wilds'?'marsh':'ruins';
  for(const e of windROM.exits[id]){
   if(e.fusion||e.shape==='ARMOS'||!e.rx)continue;
   // Ground slits and upright Minish caves have different ROM triggers.
   if(e.minish){slit(e.x/16,e.y/16);continue}
   const size=landTypes[(e.y>>4)*W+(e.x>>4)]===1002?.5:.95;
   entrances.stone(active,e.x/16,0,e.y/16,size,style)
  }
 }
 function walls(){
  const laid=new Set();
  for(let i=0;i<landTypes.length;i++){
   if(landTypes[i]!==427||laid.has(i))continue;
   const x=i%W,z=i/W|0;
   let a=1,b=1;
   while(x+a<W&&landTypes[i+a]===427&&!laid.has(i+a))a++;
   while(z+b<H&&landTypes[i+b*W]===427&&!laid.has(i+b*W))b++;
   const across=a>=b,n=Math.max(a,b),step=across?1:W,turn=across?0:pi/2;
   if(n===1){pier(x+.5,z+.5,.94,1.31,pale);continue}
   for(let j=0;j<n;j++)laid.add(i+j*step);
   // One native stone course per two to four cells. Keep the final
   // course inside the same footprint and let the ivy drape over the lip.
   const count=Math.ceil(n/3.6),span=n/count;
   for(let j=0;j<count;j++){
    const u=span*(j+.5),cx=x+(across?u:.5),cz=z+(across?.5:u);
    shrineModel('StoneWall',active,cx,cz,span+.008,1.29,.99,-.079,turn,0xfff9d9,0x423e31);
    shrineModel('StoneWall',active,cx,cz,span+.012,.29,1.04,1.17,turn,0xfffedc,0x635e4c);
    if((i+j)%3===1)ivy(cx,cz,1.28,i+j,.97)
   }
  }
 }
 // Small Link follows an eight-pixel slot through the broken walls and
 // turns west at the top of ruins3. Keep the actual slot clear down to
 // its corners, even though the entire cell stops full-size Link.
 const crevice=t=>t===1088||t===1090||t>=1092&&t<=1094;
 function creviceEdge(i,x,z){
  if(landTypes[i]===1088){
   put('StoneWall',x+.25,z,.99,.6,.48,-.06,pi/2,pale);
   ivy(x+.25,z,.46,i,.34);
   return
  }
  const mask=cartridge.playerMasks[cartridge.tinyLookup[groundCodes[i]-16]];
  for(const u of [4,12])for(const v of [4,12]){
   if(!(mask[v]&(0x8000>>u)))continue;
   const a=x+u/16-.5,b=z+v/16-.5;
   put('ObjCaveRock',a,b,.49,.43,.49,-.06,(i+u+v)%4*pi/2,0xa37e50);
   if((i+(v>>3))%2===0)ivy(a,b,.25,i,.35)
  }
 }
 function gateFloor(x,z,base=0){
  put('ObjHorseNeckPedestal',x,z,1.03,.04,1.04,base+.012,0,0xc6a265)
 }
 function outdoors(id){
  const rocks=new Set(windROM.entities[id].filter(e=>e.kind==='manager'&&e.subtype===15&&e.type===9)
    .map(e=>(e.y>>4)*W+(e.x>>4)));
  gates(id);walls();
  for(let i=0;i<landTypes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i],c=groundCodes[i];
   if(t===396){portalArt.stump(x,z+.5);continue}
   if(t===353||t===85){
    const grass=put('LAGrassSingle',x,z,.95,t===85?.78:.42,.97,-.026,i*1.89,t===85?0xffde68:0xccf472);
    grass.userData.cutIndex=i;continue
   }
   if(t===455||t===456){
    if(landTypes[i+W]!==455&&landTypes[i+W]!==456)ladder(x,z+.5,.77,.15,2);
    continue
   }
   if(t===135&&landTypes[i-W]!==135){
    for(const d of [-.79,.79]){
     for(const a of [-.16,1.17])pier(x+d,z+a,.4,.68,pale)
    }
    continue
   }
   if(t===427)continue;
   if(crevice(t)){
    creviceEdge(i,x,z)
   }else if(t===112&&!rocks.has(i)){
    put('ObjCaveRock',x,z,.92,.73,.93,-.05,i*.56,0xc4c39f);
    if(i%4===0)ivy(x,z,.46,i,.72)
   }else if(c===15&&(t>=428&&t<=431||t>=920&&t<=927)){
    // Narrow the neighboring bluff at a slit so its overhang cannot
    // obscure the half-tile route at the room boundary.
    const narrow=[i-1,i+1,i-W,i+W].some(j=>crevice(landTypes[j]));
    const w=narrow?1:1.34;
    put('ObjCaveRock',x,z,w,1.05,w,-.24,narrow?0:i*.52,0xa37e50);
    ivy(x,z,.51,i,narrow?.72:1.23)
   }else if(t===1089){
    put('StoneWall',x,z+.26,1.01,.57,.45,-.08,0,0xbaa676)
   }else if(c>0&&c<15&&!(t>=389&&t<=408)){
    for(let n=0;n<4;n++)if(c&(8>>n))put('ObjCaveRock',x+(n%2-.5)*.51,z+((n>>1)-.5)*.51,.49,.35,.49,-.02,n,0xc8bb90)
   }else if(t===10||t===29){
    gateFloor(x,z)
   }else if((t===9||t===11)&&i%23===1)put('FieldFlower3',x,z,.47,.23,.47,.023,i,0xffeab3)
  }
  if(id==='ruins4'){
   arch(25.5,1.2,2.14,2.3);
   for(const x of [22,29]){
    pier(x,1.49,1.53,.73,pale);
    put('ObjDungeonOwlStatue',x,1.49,1.39,1.84,1.11,.63,0,0xffdda7)
   }
  }
 }
 function build(id){
  if(windRoute.outdoor(id))return outdoors(id);
  const den=terrain.area===39||windRoute.crack(id),metal=id.startsWith('armos'),hall=id==='fortress',marble=inside(id)||hall;
  if(id==='castorPath')for(const e of windROM.entities[id]){
   if(e.kind!=='object'||e.subtype!==120)continue;
   const x=e.x/16,z=e.y/16;
   put('ObjCaveRock',x,z,4.09,2.35,4.1,-.14,e.type2,[0x81aab7,0x9faf94,0x9d8da5][e.type2]);
   ivy(x,z-.41,1.81,e.type2,2.74);
   put('LAGrassSingle',x-.51,z+.12,1.42,1.28,1.42,1.86,e.type2,0xa2db6c)
  }
  const records=den&&(windROM.entities[id]??heartRoomsROM.entities[id]);
  const slitX=den?(records.find(e=>e.kind==='object'&&e.subtype===77&&e.type===11)?.x??120)/16:0;
  for(let i=0;i<landTypes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i],c=groundCodes[i];
   if(t===118){cavernLamp(x,z);continue}
   if(t===79){put('LAGrassSingle',x,z,.95,.72,.95,0,i,0x9fec61).userData.cutIndex=i;continue}
   if(t===115||t===116||t>=16384||t===157||t===962||t===653||t>=865&&t<=869||wet(t))continue;
   if(metal&&x===7.5&&z===3.5)continue;
   if(t===145||t===146){
    put(t===145?'PanelUpstairs':'PanelDownstairs',x,z,1.33,.68,1.24,-.12);
    arch(x,z-.38,1.47,1.47);continue
   }
   if(hall&&(t===754||t===755)){
    if(t===754)put('ObjCaveRock',x,z,.94,.46,.79,-.08,i,0xb98764);
    continue
   }
   if(t===112&&id==='darknutHall'){
    if(x%2===1.5&&z===4.5)pier(x+.5,z+.5,1.88,2.62,brass);
    continue
   }
   if(id==='darknutHall'&&t===969&&c===3){
    put('ObjPedestal',x,z+.25,.99,.31,.49,-.054,0,brass);
    continue
   }
   if(id==='ruinsMinish'&&c>0&&c<15){
    passageArt.curb(i,0xbba67b);
    continue
   }
   if(den&&z<2&&Math.abs(x-slitX)<1)continue;
   if(c>=16&&c<=19){
    if(marble||metal)passageArt.masonry(i,c<18?.67:.43,metal?'copper':'ruins');
    else passageArt.corner(i,den?0xffdd94:0xbba67b)
   }
   else if(c===15||c===79){
    if(marble||metal){
     if(hall&&t===427&&z>6&&[i-1,i+1,i-W,i+W].every(k=>!landTypes[k]||landTypes[k]===427))continue;
     if(hall&&fortRoute.soil(t))continue;
     if(hall&&t>=663&&t<=676){
      cavernWallRock('ObjCaveRock',x,z,1.23,.6,1.24,-.14,i*.87,0xffd690)
     }else{
      const h=t===427?hall&&z>=7?.67:1.26:metal?.93:1.29;
      passageArt.masonry(i,h,metal?'copper':hall?'hall':'ruins')
     }
    }else if(id==='fieldMinishHeart'){
     // Keep the north ledge and south water passage clear of overhanging ivy.
     const edge=z===2.5&&x>=6&&x<9||z>=12&&Math.abs(x-7.5)<=1;
     const h=passageArt.rise(i,edge?.68:.95+.21*sin(i*3));
     cavernWallRock('ObjCaveRock',x,z,edge?1.07:1.23,h,edge?1.04:1.2,-.13,i*.91,0x92ba9d);
     if(!edge&&i%7===1)ivy(x,z,h-.31,i,1.08)
    }else{
     const h=passageArt.rise(i,1.06+.23*sin(i*3));
     cavernWallRock('ObjCaveRock',x,z,1.24,h,1.23,-.13,i*.91,den?0xffdd94:0xbba67b);
     if(!den&&i%3!==0||den&&i%7===1)ivy(x,z,h-.31,i,1.05)
    }
   }
  }
  if(den){
   arch(slitX,1.64);
   if(id==='ruinsCrack'||id==='h39_0'){
    fuserMinish.furnishings(records,true);
    if(id==='ruinsCrack'){
     put('ObjBed2',2.75,4.75,1.46,.82,2.45,.024);
     put('HomeTable',7.5,6,2.94,.93,1.96,.024);
     for(const x of [5.5,9.5])put('LATrunk',x,6,.87,.53,.87,.024)
    }
   }else for(const x of [3.7,11.3])put('LAGrassSingle',x,2.18,1.55,1.21,1.44,.05,x,0x9fe680)
  }
  if(hall){
   for(const e of [120,296,472,648,824])arch(e/16,2.06,1.95,1.77);
   for(const x of [26.1,32.9]){
    pier(x,11.44,1.39,.7,pale);
    put('ObjDungeonOwlStatue',x,11.44,1.33,1.69,1.04,.63,0,0xffdda7)
   }
  }
  if(id==='darknutHall')arch(8.5,.57);
  if(id==='darknut')for(const x of [3.5,13.5])pier(x,1.26,1.37,1.9,brass)
 }
 return {floor,build,height,gates,gateFloor}
})();
