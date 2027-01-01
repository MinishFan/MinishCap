'use strict';
// Draw continuous terrain from collision cells. The ROM PNG is only
// decoded by test.js, never by the production renderer.
const ascentArt=(()=>{
 const ramp=(v,lo,len)=>Math.max(0,Math.min(1,(v-lo)/len));
 function height(x,z){
  switch(room){
   case 'summit':return 1.67*ramp(14-z,0,3);
   case 'cliffs':return 5*ramp(34-z,0,27);
   case 'ridge':return 1.62*ramp(22-z,3,2)+1.4*ramp(14-z,0,2)+1.51*ramp(3-z,0,3);
   case 'flameGate':return 1.76*ramp(38-z,0,3)+1.24*ramp(29-z,0,2)+1.5*ramp(24-z,0,3)+1.12*ramp(15-z,0,3)+1.13*ramp(10-z,0,3);
   case 'mine':return 1.35*ramp(11-z,0,2)+1.04*ramp(28-z,0,2)+.84*ramp(19-z,0,2);
   default:return 0
  }
 }
 const exterior=()=>terrain.area==='MtCrenel';
 const pit=(t,c)=>c===33||t===1060||t===1061||t===784;
 const forgePool=i=>room==='mine'&&i%W>=30&&i%W<=31&&(i/W|0)>=17&&(i/W|0)<=21;
 // In Melari's side rooms the same solid mask describes the furniture
 // and the enclosing rock. Draw floor under furniture without raising it.
 function furnished(i){
  const x=i%W,z=i/W|0;
  if(room==='mine16')return z===4&&(x===4||x===5)||x===12&&z>=3&&z<=5||x===3&&z===3;
  if(room==='mine17')return x>=5&&x<=6&&z>=4&&z<=5||z===3&&x===10;
  if(room==='mine18')return z===2&&x>=4&&x<=17||(z===5||z===6)&&x>=14&&x<=16||z===6&&(x===5||x===11);
  return false
 }
 const solid=(t,i)=>t<0x4000&&groundCodes[i]===15&&!furnished(i)&&!forgePool(i)&&!(room==='flames'&&t===112)&&!pit(t,15)&&![85,111,113,115,116,118,145,146,374,871,872,991,1021].includes(t)&&
   !(t===112&&room.startsWith('cc'))&&!(t>=864&&t<=869)&&!ascentROM.tileEntities[room]?.some(e=>e.type===2&&(e.paramC&63)+(e.paramC>>6)*W===i);
 function surfaces(id,{top,skirt,quad}){
  if(id==='pm2'&&typeof ascentRain.surfaces==='function')return ascentRain.surfaces({top,skirt,quad});
  const outer=exterior(),mine=id==='mine',path=id.startsWith('pm'),hot=id==='flames',spring=id==='greatFairy';
  const shelves=Uint8Array.from(landTypes,(t,i)=>+(solid(t,i)&&!(spring&&(t===112||t===988))));
  const mineral=id==='pm1';
  const bank=spring?{style:'shrineStone',tint:0x77bcd8}:mineral?{style:'dirt',tint:0xd9c38b}:{style:'earth',wall:'rock',tint:0xc2aa88};
  // The mineral spring continues underneath individual rocks and the
  // three half-blocked shallows. Keep the existing quarter-rock meshes.
  const wet=(x,z)=>{
   if(x<0||x>=W||z<0||z>=H)return true;
   const i=z*W+x,t=landTypes[i];
   return !shelves[i]&&(t>=56&&t<=58||mineral&&[991,1176,1181,1182].includes(t))
  };
  // Average only neighbouring water at a shared corner, so the ford
  // blends into the deeper channel without a second rim between them.
  const shallows=new T.Color(mineral?0x9fff87:0x9fffe4).multiplyScalar(id==='cc8'?2.45:1.33);
  const channel=new T.Color(mineral?0x53eb62:0x7dc7fc).multiplyScalar(1.33);
  function poolTint(x,z,light){
   let deep=0,count=0;
   for(let v=z-1;v<=z;v++)for(let u=x-1;u<=x;u++){
    if(u<0||u>=W||v<0||v>=H||!wet(u,v))continue;
    if(landTypes[v*W+u]===57)deep++;
    count++
   }
   return shallows.clone().lerp(channel,deep/count).multiplyScalar(light)
  }
  const cool=spring||id==='pm1'||id==='cc14',glow=outer?null:cavernLight(id,shelves);
  const stone=mine?0xf9a970:path?0xb39784:hot?0xae5b43:outer?0xffdbbe:0xcf986c;
  // The workshop, dining room and dormitory pick up the forge's copper
  // light. Keep the exposed quartz and the existing rounded seam profile.
  const quarters=id==='mine16'||id==='mine17'||id==='mine18';
  const cap=outer?null:{key:hot||spring?'masonry':'rock',color:cool?0x559fcc:mine?0xce8461:quarters?0xa38799:hot?0x8c5847:path?0xa38d85:0x8f7990};
  // Keep the rounded shelf profile. Change the colour along the existing
  // height bands, with a bright lip above a darker mineral seam.
  const seams=cool?[0x36538e,0x4487cd,0x526ead,0x65cfff]:
   mine?[0x6a364b,0xdb895f,0x933f42,0xffdc87]:quarters?[0x382746,0xce7d66,0x622e48,0xffe6a2]:[0x483451,0x97718a,0x633f5a,0xf3c89d];
  function strata(key,a,b,c,d,uv,tint,light){
   if(key==='crenelStrata'){
    const level=uv[3];
    tint=seams[level<.26?0:level<.63?1:level<.81?2:3]
   }else{
    light=[a,b,c,d].map(([x,,z],i)=>light[i]*(.97+.19*sin(.85*x+.59*z)+.13*cos(z*1.23-x*.44)))
   }
   quad(key,a,b,c,d,uv,tint,light)
  }
  crenelBanks(outer?quad:strata,height,shelves,stone,cap);
  const vertex=(x,z)=>[x,height(x,z),z];
  const gap=i=>pit(landTypes[i],groundCodes[i]);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W,z=Math.floor(i/W),t=landTypes[i],c=groundCodes[i];
   if(shelves[i])continue;
   if(outer&&t===413){timberStairs(quad,skirt,x,z,height);continue}
   if(gap(i)){
    if(t!==784){
     top('earth',x,z,x+1,z+1,-1.7,0x211323);
     crenelScenery.drop(quad,x,z,gap,height,-1.7,outer?'crenelOchre':'earth',outer?0xffcf9a:0xbf9072)
    }
    continue
   }
   // The ROM cuts off one corner of these cells along the cave outline.
   // Keep the rock underneath a diagonal wall out of the empty background.
   if([432,434,959,960].includes(t)&&c>=16&&c<=19){
    const corners=[vertex(x,z),vertex(x,z+1),vertex(x+1,z+1),vertex(x+1,z)];
    corners.splice([0,3,1,2][c-16],1);corners.push(corners[0]);
    quad('earth',...corners,corners.flatMap(([u,,v])=>[u/4,v/4]),0xae815c);
    continue
   }
   const water=wet(x,z),slope=c===43||c===23||c===41;
   const key=water?'shallows':spring?'shrineFloor':t===789?'shrineTile':slope?'crenelCliff':mine?'earth':hot?'shrineFloor':path?'dirt':outer?'crenelSand':'earth';
   const col=t===789?0x72ac98:spring?0x86e5ff:slope?0xd0895e:outer?0xfff9f2:hot?0xffba63:mine?0xffbc8d:path?0xffebad:0xf4daad;
   const row=[vertex(x,z),vertex(x,z+1),vertex(x+1,z+1),vertex(x+1,z)];
   const light=outer?row.map(([u,,v])=>1.15+.09*sin(u*1.17)+.064*cos(v*2)+.06*sin((u+v)*2.1)):
    glow(x,z).map(v=>v*(water?1:id==='cc8'&&c===34?2.45:mine?1.83:spring?1.98:path?1.21:1.53));
   if(water){
    for(let j=0;j<4;j++)light[j]=poolTint(row[j][0],row[j][2],light[j]);
    // top() contributes to the indoor height table. Fill in the missing
    // water beneath rocks as geometry only, preserving the old footing.
    if(t>=56&&t<=58)top('caustic',x,z,x+1,z+1,.008,0xb5ffff,3.8);
    else quad('caustic',...row.map(([u,,v])=>[u,.008,v]),row.flatMap(([u,,v])=>[u/3.8,v/3.8]),0xb5ffff);
    crenelScenery.shore(quad,x,z,wet,0,height,bank)
   }
   if(outer&&!water&&t!==789)crenelScenery.sand(quad,row,slope,shelves);
   else quad(key,...row,row.flatMap(([u,,v])=>[(u+.23*sin(v*1.3)+.21*cos(u+v))/4.6,(v+.22*cos(u*1.8)+.11*sin(v*2.4))/4.6]),col,light);
  }
  return true
 }
 function redStone(x,z,w,h,d,y=0){
  return shrineModel('ObjCaveRock',active,x,z,w,h,d,y,.8*x,0xff7840,0xa72c0b)
 }
 function forge(){
  const place=(key,x,z,w,h,d,y=0,turn=0,col)=>roadModel(key,x,z,w,h,d,y,turn,col);
  // Match the forge table and each pick-up point to the workshop floor.
  // A quarter-turn swaps local width and depth. Keep the hammering lanes
  // at x=400 and x=442 clear on both sides of the anvil.
  place('MarketTable',26.5,20,2.96,.51,1.17,0,pi/2,0xc17a40);
  place('ObjSquareBlock',26.5,20,1.05,.23,2.89,.30,0,0x8c8a9e);
  for(const z of [18.5,21.5])place('WoodFenceSingle',25.93,z,.18,1.14,.18,.43).rotation.z=-pi/2;
  for(let i=0;i<6;i++){
   const z=17.87+i*.69;
   shrineModel('ObjCaveRock',active,30.68,z,2.28,.52,1.12,-.1,i*.07,0xff6532,0xec2206);
   shrineModel('ObjCaveRock',active,30.72+.21*sin(i*7),z,.82,.39,.66,.13,i,0xffbb33,0xff7c09);
   if(i%2===1)shrineFire(active,30.24,.39,z,.83)
  }
  for(const z of [17.25,22.64])for(const x of [29.9,30.6,31.3])place('ObjRock',x,z,.89,.73,.77,-.06,x,0x86523b);
  for(const [x,z] of [[9.5,14.4],[15.6,22.3],[20.7,16.3]]){
   place('ObjWoodenBox',x,z,2.1,1.24,1.58,0,-.17);
   for(const side of [-1,1])place('ObjChainIronBall',x+side*.77,z+.79,.82,.39,.82,.36,-.17).rotation.x=pi/2;
   for(let j=0;j<5;j++)place('ObjCaveRock',x+.6*sin(3*j),z+.34*cos(4*j),.94,.57,.72,1.02,j,0xce8144)
  }
  for(const z of [15.15,23.76])place('ObjWoodenBox',28.95,z,2.18,.86,1.02);
  for(const [x,z] of [[10.5,4.5],[16.4,4.5],[28.5,4.5],[21,22.8],[26.2,23.2]])place('ObjCaveRock',x,z,1.86,.68,1.36,-.18,.32,0xc8834a);
  for(const z of [12.4,24.5])for(const x of [14,20,28]){
   const y=crenelScenery.relief(x,z,landTypes[Math.floor(z)*W+x]);
   lightSconce(place('WallSconce',x,z,.67,.91,.74,y-.085,0,0xe68833),.43)
  }
 }
 function art(id){
  const outer=exterior(),put=roadModel;
  const spring=id==='greatFairy'?shrineMasonry():null;
  for(const [i,t] of landTypes.entries()){
   const x=i%W+.5,z=Math.floor(i/W)+.5,c=groundCodes[i];
   if(pit(t,c))continue;
   if(t===79&&c===29){
    put('LAGrassSingle',x,z,.94,.62,.89,-.04,i*.51).userData.cutIndex=i;
    continue
   }
   if(spring){
    // Paired pillar bases and the curved pool coping sit on the blocked
    // halves of the fountain floor. Leave the centre clear for bomb throws.
    if(t===112&&landTypes[i-1]!==112)spring.pillar(x+.5,z-.15,1.81,1.23,0,1.37);
    if(t===977||t===976)spring.slab(x+(c===5?.25:-.25),z,.49,1,0,.32,0,'leaf');
    if(t===969)spring.slab(x,z+.25,1,.49,0,.28,0,'leaf');
    if(t===988)spring.slab(x,z,.99,.99,0,.31,3,'leaf');
    if(t===972||t===973)spring.slab(x+(t===972?.25:-.25),z-.25,.49,.49,0,.3,0,'leaf');
    if(t!==157)continue
   }
   if(outer&&t>=412&&t<=417){
    if(t===413)timberRails(x,z);
    continue
   }
   if(t===1051)continue;
   // The ridge's low outcrops stop grown Link. Minish Link can
   // follow the southern half of each tile beneath the rock line.
   if(id==='ridge'&&t===1064&&c===67){
    for(const side of [-1,1])crenelScenery.stone('Lively_rock_01',x+side*.225,z-.25,
     .54+.04*sin(i+side),-.025,side*.11,0xffdb9c,0x53250b);
    continue
   }
   // Melari's rock walls end on diagonal collision masks. Point a
   // native ledge along the diagonal, backed by a darker corner stone.
   if(id==='mine'&&t>=994&&t<=997&&c>=16&&c<=19){
    // On the northwest mask the diagonal itself is walkable.
    const u=c%2?-1:1,v=c<18?1:-1,narrow=c===19;
    crenelScenery.stone('ObjCaveRock',x+.5*u,z+.5*v,narrow?1.12:1.48,-.07,i*.2,0xffa66c,0x63230d);
    crenelScenery.stone('Lively_rock_01',x+.2*u,z+.2*v,narrow?.8:.94,-.035,u*v*pi/4,0xffc48a,0x50200a);
    continue
   }
   if(outer&&t===983){if(!entrances.omit(i))crenelScenery.root(x,z,i);continue}
   // The two sides of a slanted wall have opposite diagonal masks.
   // Reuse the low corner rocks from the Wind Ruins on the solid side.
   if((id.startsWith('cc')||id==='rockCrack'||id==='mine16'||id==='mine17'||id==='mine18')&&c>=16&&c<=19){
    passageArt.corner(i,id==='cc14'?0x88c8de:0xd9a580);
    continue
   }
   if(t===374){registerSign(put('ObjSignboard',x,z,.93,1.32,.43));continue}
   if(t===1021){portalArt.stone(x,z);continue}
   if(t===118||t===112&&['cc5','cc9'].includes(id)){cavernLamp(x,z);continue}
   if(t===112&&id.startsWith('cc')){put('ObjRock',x,z,.88,.79,.87,-.04,.61*i,0xc38953);continue}
   if(t===85){
    const rock=crenelScenery.stone('ObjRock',x,z,.98,-.04,.23,0xffcb84);
    registerRock(i,rock);continue
   }
   if(c===43){
    if(!entrances.omit(i))crenelScenery.hold(x,z);
    continue
   }
   if(t===456||c===41&&groundCodes[i-W]!==41||t===455&&z<1){
    let d=1;while(groundCodes[i+d*W]===c)d++;
    ladder(x,z+d-.44,.79,.05,d);continue
   }
   if(t===54&&id==='ridge'){
    for(let n=0;n<3;n++)put('WoodFenceSingle',x-.56,z+(n-1)*.33,.29,1.12,.29,.05).rotation.z=-pi/2;
    continue
   }
   if(t===145||t===146){
    put('ShrinePool',x,z,.99,.083,1.17,.02,0,0x130b16);
    ladder(x,z+.87,.74,.45,1.14);continue
   }
   if(t===113&&id!=='cc1'&&id!=='summit')put('ShrinePool',x,z,.89,.06,.89,.012,0,0x28180c);
   if(t===991&&id!=='mine'&&!entrances.omit(i))crenelScenery.stone('Lively_rock_03',x,z,1.05,-.08,.22);
   // Seat both candles above the sandstone cap. The mine passage has
   // its own pair of lanterns on stone pillars at this exit.
   if(t===157&&z>H-3&&landTypes[i-W]!==157&&id!=='pm3')for(const d of [-1,1]){
    const u=x+d*1.03,y=crenelScenery.relief(u,z,landTypes[i+d]);
    lightSconce(put('WallSconce',u,z,.51,.86,.54,y-.085),.36)
   }
   if(entrances.omit(i))continue;
   if(t<0x4000&&c>0&&c<15&&!(id==='mine18'&&z===3.5&&x>4&&x<18)&&!(id==='mine'&&t>=1184)&&!(t>=1018&&t<=1025)&&!(t===387&&landTypes[i+W+1]===1021))for(let j=0;j<4;j++)if(c&(8>>j))
    crenelScenery.stone('Lively_rock_02',x+(j%2-.5)*.5,z+((j>>1)-.5)*.5,.51,-.04,j*.52);
   if(!outer&&solid(t,i)&&i%13===1&&i%2){
    if(id==='pm2'){put('ObjBlueQuartz',x,z,.76,.54,.64,.77,i,0xffcea2);continue}
    // Narrow crystals can only emerge on the full, blocked wall cap.
    // Keep their tilted tips inside the original one-tile footprint.
    const copper=id==='mine',green=id==='pm1'||id==='cc14';
    const base=crenelScenery.relief(x,z,t)-.23;
    for(let n=-1;n<=1;n++){
     const w=n?.23:.39;
     const gem=shrineModel('ObjBlueQuartz',active,x+n*.19,z+n*.07,w,n?.46:.76,w,base,i+n,
      copper?0xffaf69:green?0x6effdf:0x92beff,copper?0xb74419:green?0x098667:0x254d9f);
     gem.userData.caveAccent=i
    }
   }
  }
  if(outer)crenelScenery.spurs();
  for(const e of ascentROM.entities[id]){
   if(e.kind==='object'&&e.subtype===65)ladder(e.x/16,e.y/16+1,.78,1.02,1.75);
   if(e.kind==='object'&&e.subtype===122)redStone(e.x/16,e.y/16,.91,1.35,1.32,.28)
  }
  if(id==='mine')forge();
  if(id==='pm3'){
   for(const side of [-1,1]){
    put('StonePillar',7.5+side*.92,10.32,.66,1.06,.77,.28,0,0xad6e55);
    shrineBeacon(7.5+side*.92,10.32,1.34,false)
   }
   put('PanelDownstairs',7.5,10.99,1.05,.1,2.1,.01)
  }
  if((id==='pm0'||id==='pm1')&&typeof ascentTwigs!=='undefined')ascentTwigs.art(id);
  if(id==='pm1'){
   const source=ascentROM.entities.pm1.find(e=>e.subtype===110);
   const x=source.x/16,z=source.y/16;
   for(let i=0;i<5;i++){
    const fall=shrineModel('ShrinePool',active,x+(i-2)*.34,z-1.6,.47,.12,2.4,.88,0,0x44e662,0x188933);
    fall.rotation.x=1.03;
    shrineModel('ShrinePool',active,x+(i-2)*.4,z-.51,.72,.15,.65,.02,i,0x84ffb3,0x2cab54)
   }
  }
  if(id==='rockCrack'){
   fuserMinish.furnishings(ascentROM.entities[id]);
   put('ObjBed',5.5,6.5,1.95,.81,1.95,0,-pi/2);
   put('HomeTable',11.5,5,2.94,.89,1.96);
   put('LATrunk',11.5,3.5,.87,.53,.87)
  }
  if(id==='mine16'){
   put('WorkshopTools',5,4.49,1.86,1.4,.95);
   put('HomeFirewood',3.5,3.52,.88,.92,.78);
   put('Drawer',12.46,4.52,2.77,.98,.89,0,-pi/2);
   put('ObjBook',12.47,5.16,.65,.21,.76,.98,.13)
  }else if(id==='mine17'){
   put('MarketTable',6,5,1.97,1.04,1.92);
   put('ObjAppleRed',5.49,5.43,.42,.45,.43,1.04);
   put('ObjTableBananas',6.47,5.39,.68,.39,.61,1.04,.34);
   put('HomeFirewood',10.49,3.5,.87,1.33,.81)
  }else if(id==='mine18'){
   // The dormitory opens west between two half-tile sandstone lips.
   for(const z of [4.25,5.75])for(let x=.5;x<2;x++)
    cavernWallRock('ObjCaveRock',x,z,.99,.47,.49,-.045,0,0xd9a580);
   // The north half of row three is occupied by the foot of each bed.
   for(let x=4.75;x<18;x+=2)put('ObjBed',x,2.73,1.47,1.08,1.47);
   for(const x of [5.5,11.5])put('StonePillar',x,6.5,.9,.87,.9);
   put('MarketTable',15.5,6,2.88,.96,1.79);
   put('ObjTableBananas',15.92,6,.88,.45,.7,.96);
   put('ObjHousePot',14.69,6,.54,.52,.56,.96)
  }
  if(id==='ridge')for(let j=0;j<6;j++)vineSegment(j,17.5,-1,true);
  if(id==='flameGate'){
   // The mountain gate has a volcanic crown and a stepped threshold.
   for(let j=-4;j<=4;j++){
    const x=6.5+.47*j,h=1.28-.11*abs(j);
    crenelScenery.stone('ObjCaveRock',x,5.92,1.19,h-.12,.15*j,0xff7840,0x982e0c);
    shrineModel('ObjBlueQuartz',active,x,6.51,.49,h,.62,1.07,j*.67,0xff842d,0xc33603)
   }
   for(let n=0;n<3;n++)put('ObjDungeonCollapseTileLv01',6.5,7.54-n*.27,1.91,.094+n*.058,.31,-.02,0,0xffb169);
   for(const d of [-1,1]){
    put('StonePillar',6.5+d*1.36,6.7,.76,1.35,.86,0,0,0x843d29);
    crenelScenery.stone('ObjCaveRock',6.5+d*1.36,6.7,.8,1.29,d*.32,0xff7840,0x982e0c);
    shrineFire(active,6.5+d*1.36,1.71,7.08,1.18)
   }
  }
  if(id==='flames'){
   for(const [x,z] of [[6,5],[11,5],[5,9],[12,9]]){
    put('ObjCaveRock',x,z,2.06,1.08,2.06,-.07,0,0xd66a35);
    shrineModel('ObjDungeonCollapseTileLv01',active,x,z,1.83,.43,1.83,.65,0,0xffd06a,0x812d0c)
   }
   for(const [x,z,turn] of [[8.5,2.25,0],[8.5,11.38,0],[2.12,6.6,pi/2],[14.84,6.6,pi/2]]){
    for(const d of [-1,1]){
     put('HomeWall',x+3.46*d*cos(turn),z+3.46*d*sin(turn),4.97,1.14,.43,.45,turn,0xbd6e49)
    }
   }
   for(const x of [2.35,14.65])for(const z of [2.16,6.5,10.84])put('StonePillar',x,z,.96,1.55,1,.06,0,0x863c2b);
   for(const x of [6.5,10.5])put('ObjFootSwitch',x,7.5,1.31,.1,1.31,.01,0,x<8?0x659cd7:0xf77a3f);
   for(const [x,z] of [[8.5,1.6],[15.2,6.5]])put('ObjKanaletCastleGate',x,z,2.7,1.68,.64,.02,x>10?pi/2:0,0x743c26)
  }
 }
 return {height,surfaces,art}
})();
