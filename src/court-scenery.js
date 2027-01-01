'use strict';
// Castle Garden, area 7 room 0. Coordinates are 16 px cells in the USA
// garden. The centre of the processional path stays at x=504 all the way
// from the south stairs to the threshold between the two banners.
const gardenMaterials=new WeakMap();
function buildCourtScenery(){
 const tones={
  LACanopy:[3.35,2.38,1.52],LAGrassSingle:[1.55,1.82,1.15],
  StoneWall:[1.56,1.83,2.11],StonePillar:[5.31,6.11,7.53],
  footing:[1.51,2.52,4.14],ashlar:[5.43,8.35,9.3],
  coping:[10.8,11.86,7.56],brass:[17.4,8.13,1.21],
  ObjBlueQuartz:[.67,3.54,1.81],FieldFlower1:[1.3,1.42,1.43]
 };
 function fit(key,x,z,w,d,h,y=0,turn=0,tone=key,parent=active){
  const o=asset(key,parent,x,z,1,y),size=cache[key].size;
  o.scale.set(w/size.x,h/size.y,d/size.z);
  o.rotation.y=turn;
  if(key==='Castle'||key==='CastleWall')return royalStone(o);
  if(tones[tone])for(const mesh of o.children){
   if(!gardenMaterials.has(mesh.material))gardenMaterials.set(mesh.material,new Map());
   const colors=gardenMaterials.get(mesh.material);
   if(!colors.has(tone)){
    const tint=mesh.material.clone();
    tint.color.setRGB(...tones[tone]);
    if(key==='PalacePlate'){
     tint.emissiveMap=tint.map;
     tint.emissive.copy(tint.color).multiplyScalar(.16)
    }
    colors.set(tone,tint)
   }
   mesh.material=colors.get(tone)
  }
  return o
 }
 function rail(x,z,u,v,height,depth,y=-.07){
  const length=hypot(u-x,v-z),n=Math.ceil(length/3.6);
  for(let i=0;i<n;i++){
   const t=(i+.5)/n;
   fit('StoneWall',x+(u-x)*t,z+(v-z)*t,length/n+.13,depth,height,y,-Math.atan2(v-z,u-x))
  }
 }
 // Keep the intricate Palace tile on the visible caps. The long wall
 // courses use the same lighter masonry as the keep. Group each quadrant
 // for instancing and use absolute heights across the three terraces.
 const quarters=[];
 function slab(x,z,w,d,h,y,tone,course=false){
  const key=(x>31.5?1:0)+(z>16?2:0);
  if(!quarters[key]){
   const o=quarters[key]=group(active,x,0,z);
   o.userData.bridge=true
  }
  const parent=quarters[key],u=x-parent.position.x,v=z-parent.position.z;
  if(course){
   const side=d>w;
   royalStone(royalSlab(parent,u,v,side?d:w,h,side?w:d,y,side?pi/2:0,tone))
  }else fit('PalacePlate',u,v,w,d,h,y,0,tone,parent)
 }
 function wall(x,z,u,v,depth,base,h){
  const length=hypot(u-x,v-z),n=Math.ceil(length/1.76);
  function course(y,rise,d,tone,count){
   for(let i=0;i<count;i++){
    const f=(i+.5)/count,w=length/count+.017;
    slab(x+(u-x)*f,z+(v-z)*f,x===u?d:w,x===u?w:d,rise,y,tone,tone!=='coping')
   }
  }
  course(base,h*.3,depth*.96,'base',n);
  const rows=Math.max(1,Math.round(h/1.07));
  for(let i=0;i<rows;i++)course(base+h*(.28+.57*i/rows),h*.57/rows+.018,depth*.89,'stone',n+i%2);
  course(base+h*.84,h*.16,depth,'coping',n)
 }
 function pier(x,z,w,base,h){
  fit('StonePillar',x,z,w,w,h,base-groundBase(x,z));
  slab(x,z,w*.98,w*.98,h*.068,base+h*.89,'brass');
  slab(x,z,w*1.04,w*1.04,h*.111,base+h*.938,'coping');
  if(w>1){
   slab(x,z,w*.73,w*.73,.084,base+h*1.043,'brass');
   slab(x,z,w*.645,w*.645,.134,base+h*1.046+.061,'ashlar')
  }
 }
 // Kanalet's doorway lies .75 model units east of the mesh pivot. The
 // banners extend farther south than the facade, flanking the stair.
 const keep=31.5-.75*16.4/15;
 fit('Castle',keep,.82,16.4,6.55,10.8,-.095);
 // A recessed, dark threshold under the open arch and the top landing
 // between the standards, flush with the existing stair mesh.
 slab(31.5,1.85,2.66,1.54,.12,1,'footing');
 for(let i=-1;i<=1;i++)slab(31.5+1.14*i,3.31,1.18,1.44,.14,.981,'ashlar');
 // The occupied garden seals all three threshold cells. Reuse those
 // masks so the gate opens again for the Four Sword return.
 const sealed=groundCodes[2*W+31]===15;
 // The wing foundations occupy just the north half of row three.
 // Interrupt the course at the fountain basins and hedge ends.
 for(const [a,b] of [[9,12],[17,23],[40,46],[51,56],[57,59]])
  wall(a,3.24,b,3.24,.49,1,.54);
 for(const side of [-1,1]){
  const X=d=>31.5+d*side;
  const joint=keep+19.7*side;
  for(const [x,w] of [[keep+14.1*side,12.12],[(joint+X(31.2))/2,abs(joint-X(31.2))]]){
   const wing=fit('CastleWall',x,1.16,w,3.74,6.75,-1.92);
   if(side>0)wing.scale.x*=-1
  }
  wall(X(1.13),2.02,X(30),2.02,.85,.94,1.04);
  // Fold the leaves against the pilasters on every open visit.
  const name=side<0?'GardenGateL':'GardenGateR';
  if(!library[name]){
   const [pieces,maps]=library.ObjKanaletCastleGate;
   library[name]=[[pieces[side<0?0:1]],maps]
  }
  if(sealed)fit(name,X(.74),2.86,1.49,.21,2.42,-.05);
  else fit(name,X(1.81),2.82,1.71,.19,2.82,-.05,side*pi*.53);
  pier(X(2.2),3.12,.91,.94,2.67);
  pier(X(3.21),4.55,.59,.82,.76);
  // The keep projects beyond the wings. Carry its footing to the two
  // sides of the upper stair, leaving the full seven-tile flight open.
  wall(X(3.5),3.49,X(8.5),3.49,1.02,.92,1.03);
  wall(X(3.5),4.49,X(6.5),4.49,.97,.67,.85);
  // The two large fountains are centred on the water tiles at columns
  // 13–15 and 47–49. LA's pool surface sits 58% up the complete model.
  if(room==='castleGarden'&&townFusion.done(side>0?24:53)){
   // The west stair is supplied by fusionRewards. The east one leads
   // to the Piece of Heart. Leave the southern approach clear on both.
   const x=X(17);
   wall(x-2.25,2.65,x+2.25,2.65,.53,.9,.57);
   for(const s of [-1,1]){
    wall(x+s*2.25,2.88,x+s*2.25,6.39,.53,.66,.81);
    wall(x+s*2.49,6.6,x+s*.84,6.6,.53,.66,.49)
   }
   if(side>0)fit('PanelDownstairs',x,4.5,1.35,1.44,.28,-.05)
  }else fit('TownFountain',X(17),4.51,...gardenBasin).getObjectByName(fountainWater).visible=false;
  // Garden perimeter and low parapets either side of the main stair.
  const outer=X(30),turn=X(15.15);
  wall(outer,1.66,outer,26.5,2.53,.09,2.83);
  for(const z of [6.8,12.8,18.8,26.68])pier(outer,z,2.82,.12,3.21);
  // The wall steps in one cell between the recesses. Stop at the
  // original grass patches so the entire cuttable lane stays visible.
  for(const [a,b] of [[3,5],[6,11],[12,17]])
   wall(X(28.17),a,X(28.17),b,1.29,.49,1.12);
  // The patrol lane runs along row 24. Keep its near wall low and
  // recess the corner cap so it cannot hide a head at the 47° camera.
  wall(X(29),26.68,turn,26.68,2.38,.08,1.57);
  pier(turn,26.68,2.21,.08,1.7);
  wall(turn,27.7,turn,32.34,1.08,-.12,1.66);
  wall(X(14.09),27.48,X(14.09),30,1.14,-.07,1.24);
  wall(X(14.72),31.5,X(12.5),31.5,.98,-.12,1.02);
  wall(X(17.5),32.49,X(5.15),32.49,.98,-.2,1.19);
  pier(turn,32.34,1.14,-.2,1.77);
  pier(X(5.15),32.38,1.18,-.2,1.37);
  wall(X(5.5),31.97,X(1.52),31.97,1.73,-.19,.88);
  for(const d of [2.91,4.21])pier(X(d),30.56,.6,.17,1.02);
  wall(X(2.58),16.17,X(8.06),16.17,.6,.57,.56);
  // The flanking crystal plinths are the paired 266–268 / 282–284
  // motifs above the long beds. Keep the centre opening five tiles wide.
  fit('StonePillar',X(4),19.43,2.04,2.02,.45,-.08);
  fit('StonePillar',X(4),19.37,1.43,1.39,.94,.18);
  fit('ObjBlueQuartz',X(4),19.33,.81,.76,.98,1.05);
  for(const z of [21.02,23.98]){
   const x=X(7);
   fit('LACanopy',x,z,2.28,2.25,1.23,-.03,z);
   fit('FieldFlower1',x,z+.2,1.43,1.36,.16,1.05,z)
  }
 }
 // The south face of the rampart meets the moat. Keep the two
 // chest shelves and all shallow and deep water cells unobstructed.
 for(const [a,b] of [[0,16.3],[46.7,63]])wall(a,28.88,b,28.88,2.19,-.12,1.31);
 for(const x of [1,5,9,13,50,54,58,62])wall(x,29.89,x,31,1.92,-.17,1.09);
 for(const side of [-1,1]){
  wall(31.5+17.5*side,30.49,31.5+15.2*side,30.49,1,-.14,.91);
  wall(31.5+18.5*side,31.48,31.5+15.2*side,31.48,1,-.14,.97)
 }
 for(let i=30*W;i<landTypes.length;i++)if(landTypes[i]===112)
  fit('ObjCaveRock',i%W+.5,(i/W|0)+.5,.91,.93,.61+.09*sin(i*7),-.16,i*2.39);
 // Each raised flower bed starts at a 1150/1067/1151 cap and ends at
 // the next 983 marker in the same column. The planters have two rows
 // across and step along the same 16-pixel pitch as the source blooms.
 for(let i=0;i<landTypes.length;i++){
  const x=i%W+.5,z=(i/W|0)+.5;
  if(groundCodes[i]===29)
   fit('LAGrassSingle',x,z,1.05,1.04,.71,-.04,i*2.39).userData.cutIndex=i;
  if(landTypes[i]!==1067)continue;
  let end=i+W;
  while(end<landTypes.length&&landTypes[end]!==983)end+=W;
  if(end>=landTypes.length)continue;
  const last=(end/W|0)+.5;
  for(const dx of [-1.01,1.01])rail(x+dx,z,x+dx,last,.36,.25);
  for(const u of [z,last])rail(x-1,u,x+1,u,.36,.25);
  for(let j=0;j<last-z;j++)for(const dx of [-.42,.42]){
   const y=z+j+.5,n=j*2+(dx>0);
   fit('LACanopy',x+dx,y,1.26,1.32,.37,-.055,n);
   fit(n%3?'FieldFlower1':'FieldFlower3',x+dx,y,.97,.99,.15,.25,n*1.21)
  }
 }
 // The top-layer hedge masks also cover several empty border cells.
 // Follow the middle of the visible leaf strips, joining adjacent runs
 // at one shared shrub. Each turn and opening comes from the USA garden.
 const hedge=new Set();
 function strip(x,z,u,v){
  const n=abs(u-x)+abs(v-z);
  for(let i=0;i<=n;i++)hedge.add((z+Math.sign(v-z)*i)*W+x+Math.sign(u-x)*i)
 }
 for(const [z,x,u] of [
  [3,4,8],[6,56,58],[10,5,24],[10,38,57],
  [13,16,23],[13,43,48],[14,10,14],[15,24,28],[15,34,39],
  [16,5,7],[16,17,19],[16,39,41],[17,21,23],[17,48,51],
  [17,55,57],[18,7,9],[19,11,17],[22,8,16],[22,48,51],
  [24,19,21],[24,41,43],[27,18,21],[27,41,44]
 ])strip(x,z,u,z);
 for(const [x,z,v] of [
  [4,3,7],[8,3,7],[56,3,7],[24,4,8],[38,4,8],
  [7,10,16],[8,10,16],[20,10,13],[21,10,13],[39,10,16],[40,10,16],
  [4,13,14],[12,13,24],[16,12,13],[23,13,17],[48,13,17],[56,13,17],
  [17,16,19],[41,16,24],[21,17,24],[51,17,22],[53,17,22],[54,17,22],
  [5,19,22],[19,20,22],[11,18,20],[13,18,20]
 ])strip(x,z,x,v);
 for(const i of hedge){
  const x=i%W+.5,z=(i/W|0)+.68;
  // The garden sentries stand on the north edge of the two hedge ends.
  // Turn the cut ends into the blocked strip south of their boots.
  const end=(i/W|0)===10&&abs(x-31.5)===7;
  if(end)fit('LACanopy',x,11.06,1.55,.97,1.12,-.06,0);
  else fit('LACanopy',x,z,1.53,1.49,1.19+.08*sin(i*7),-.06,i*2.39)
 }
 // On return visits the hidden Minish tree occupies the pavilion site.
 if(room!=='castleGarden'){
  fit('BdMadam',52.5,14.18,3.38,2.93,2.11,-.09);
  for(const x of [2.5,10.5])fit('ObjTreasureBox',x,30.5,.9,.81,.69)
 }
}
