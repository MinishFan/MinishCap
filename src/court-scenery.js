'use strict';
// Castle Garden, area 7 room 0. Coordinates are 16 px cells in the USA
// garden. The centre of the processional path stays at x=504 all the way
// from the south stairs to the threshold between the two banners.
const gardenMaterials=new WeakMap();
function buildCourtScenery(){
 const tones={
  LACanopy:[3.35,2.38,1.52],LAGrassSingle:[1.55,1.82,1.15],
  StoneWall:[1.56,1.83,2.11],StonePillar:[5.31,6.11,7.53],
  Castle:[1.31,1.37,1.55],CastleWall:[1.49,1.56,1.78],
  ObjBlueQuartz:[.67,3.54,1.81],FieldFlower1:[1.3,1.42,1.43]
 };
 function fit(key,x,z,w,d,h,y=0,turn=0){
  const o=asset(key,active,x,z,1,y),size=cache[key].size;
  o.scale.set(w/size.x,h/size.y,d/size.z);
  o.rotation.y=turn;
  if(tones[key])for(const mesh of o.children){
   if(!gardenMaterials.has(mesh.material)){
    const tint=mesh.material.clone();
    tint.color.setRGB(...tones[key]);
    gardenMaterials.set(mesh.material,tint)
   }
   mesh.material=gardenMaterials.get(mesh.material)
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
 // Kanalet's doorway lies .75 model units east of the mesh pivot. The
 // banners extend farther south than the facade, flanking the stair.
 fit('Castle',31.5-.75*16.4/15,.82,16.4,6.55,10.8,-.095);
 for(const side of [-1,1]){
  const X=d=>31.5+d*side;
  for(const d of [14.2,25.9]){
   const wall=fit('CastleWall',X(d),.96,12.12,3.74,6.75,-1.92);
   if(side>0)wall.scale.x*=-1
  }
  // The door leaves fold against the pilasters so actors can disappear
  // into the entrance itself without a closed portcullis across the lane.
  const name=side<0?'GardenGateL':'GardenGateR';
  if(!library[name]){
   const [pieces,maps]=library.ObjKanaletCastleGate;
   library[name]=[[pieces[side<0?0:1]],maps]
  }
  fit(name,X(1.81),2.82,1.71,.19,2.82,-.05,side*pi*.53);
  fit('StonePillar',X(2.2),3.12,.91,.94,2.67,-.16);
  fit('StonePillar',X(3.21),4.55,.59,.65,.76,-.09);
  // The two large fountains are centred on the water tiles at columns
  // 13–15 and 47–49. LA's pool surface sits 58% up the complete model.
  if(room==='castleGarden'&&townFusion.done(side>0?24:53)){
   // The west stair is supplied by fusionRewards. The east one leads
   // to the Piece of Heart. Leave the southern approach clear on both.
   const x=X(17);
   rail(x-2.25,2.25,x+2.25,2.25,.57,.53);
   for(const s of [-1,1]){
    rail(x+s*2.25,2.25,x+s*2.25,6.6,.57,.53);
    rail(x+s*2.25,6.6,x+s*.84,6.6,.49,.53)
   }
   if(side>0)fit('PanelDownstairs',x,4.5,1.35,1.44,.28,-.05)
  }else fit('TownFountain',X(17),4.51,...gardenBasin).getObjectByName(fountainWater).visible=false;
  // Garden perimeter and low parapets either side of the main stair.
  rail(X(29.72),1.2,X(29.72),26.6,3.23,2.84,-.61);
  rail(X(29.72),26.6,X(13.71),26.6,2.12,3.26,-.53);
  rail(X(13.71),26.6,X(13.71),30.9,1.73,1.57,-.47);
  rail(X(13.71),31.53,X(4.79),31.53,1.35,1.76,-.4);
  rail(X(4.79),31.53,X(1.54),31.53,.81,1.22,-.34);
  for(const z of [6.8,12.8,18.8,24.8]){
   fit('StonePillar',X(29.8),z,2.69,2.73,3.59,-.34)
  }
  for(const d of [2.91,4.21])fit('StonePillar',X(d),30.56,.6,.73,1.02,-.16);
  rail(X(2.58),16.17,X(8.06),16.17,.57,.6,-.19);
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
