'use strict';
// Coordinates are in ROM tiles. Scale the model, never the room or its collision grid.
const hallMaterials=new WeakMap();
// The ChristineHouse candle's handle rises above the wick. Anchor the
// flame to the tip of the wick in the original, recentered mesh.
function lightCandle(o,size=.38){
 const s=cache.TownCandle.size;
 o.updateMatrix();
 const {x,y,z}=new V(0,.808*s.y,.106*s.z).applyMatrix4(o.matrix);
 const base=o.userData.bridge?0:groundBase(o.position.x,o.position.z);
 shrineFire(o.parent,x,y+base,z,size).userData.bridge=true;
 return o
}
// Smith's grate has a hot center and two shorter tongues at the sides.
// One parent lets a poured bottle extinguish all three together.
function lightHearth(x,y,z,scale=1){
 const fire=group(active,x,y,z);
 fire.name='Hearth fire';
 fire.scale.setScalar(scale);
 for(const d of [-1,0,1])shrineFire(fire,d*.34,.06,-.04,d?1.04:1.48);
 return fire
}
// The cottage floors, rugs and the throne carpet each span whole quads.
// Bake fixed sconce light once per floor plan, then sample the same field
// across the different fabrics without splitting any walking surfaces.
const roomLightFields=new Map();
function interiorLight(id,lights){
 if(!roomLightFields.has(id)){
  const royal=id==='council',guest=id==='guest',w=W*6,h=H*6;
  const pixels=new Uint8Array(4*w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=(i+.5)/6,z=(j+.5)/6,k=4*(i+j*w);
   const margin=royal&&z>11?3.65:1.6;
   const edge=Math.min(x-margin,W-margin-x,z-(royal?2.55:1.6),H-1.6-z);
   const base=.52+.53*Math.min(1,Math.max(0,edge*.68));
   let amber=0;
   for(const [u,v,r,p] of lights){
    const falloff=Math.max(0,1-((x-u)**2+(z-v)**2)/(r*r));
    amber=Math.max(amber,p*falloff*falloff)
   }
   const blue=royal?Math.max(0,1-((abs(x-8.5)-2.5)**2+Math.min(abs(z-12.5),abs(z-16.5))**2)/8):0;
   pixels[k]=Math.min(255,64*(base+amber+.18*blue));
   pixels[k+1]=Math.min(255,64*(base+amber*.57+.61*blue));
   pixels[k+2]=Math.min(255,64*(base*(royal||guest?1.12:.9)+amber*.17+1.47*blue));
   pixels[k+3]=255
  }
  const map=new T.DataTexture(pixels,w,h);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  roomLightFields.set(id,map)
 }
 for(const o of land.children){
  if(!o.name.startsWith('Terrain '))continue;
  const map=roomLightFields.get(id),size=new T.Vector2(W,H);
  o.material.onBeforeCompile=shader=>{
   shader.uniforms.roomLight={value:map};
   shader.uniforms.roomSize={value:size};
   shader.vertexShader='varying vec2 roomXZ;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nroomXZ=position.xz;');
   shader.fragmentShader='varying vec2 roomXZ; uniform sampler2D roomLight; uniform vec2 roomSize;\n'+
    shader.fragmentShader.replace('#include <map_fragment>',
     '#include <map_fragment>\ndiffuseColor.rgb*=texture2D(roomLight,roomXZ/roomSize).rgb*4.0;')
  }
 }
}
function buildInterior(id){
 const fort=id==='guest'||id==='council', wall=fort?'StoneWall':'HomeWall';
 const lights=[];
 function put(key,x,z,width,height,depth,y=0,angle=0){
  const o=asset(key,active,x,z,-width,y),s=cache[key].size;
  if(height)o.scale.y=height/s.y;
  if(depth)o.scale.z=depth/s.z;
  o.rotation.y=angle;
  if(key==='StoneWall'||key==='StonePillar')for(const p of o.children){
   if(!hallMaterials.has(p.material)){
    const m=p.material.clone();
    if(key==='StonePillar')m.color.setRGB(3.9,4.55,5.7);
    else m.color.setRGB(1.48,1.53,1.86);
    hallMaterials.set(p.material,m)
   }
   p.material=hallMaterials.get(p.material)
  }
  return o
 }
 function run(x,z,endX,endZ,h){
  const dx=endX-x,dz=endZ-z,n=fort?Math.ceil(Math.hypot(dx,dz)/3.45):1;
  for(let i=0;i<n;i++){
   const t=(i+.5)/n;
   put(wall,x+dx*t,z+dz*t,Math.hypot(dx,dz)/n+(fort?.29:.01),h,fort?.84:.64,-.03,-Math.atan2(dz,dx))
  }
 }
 function pillar(x,z,h){
  put(fort?'StonePillar':'WoodFenceSingle',x,z,fort?1.12:.77,h,fort?1.12:.77,-.085)
 }
 function frame(x,z,X,Z,left,right,bottom){
  const high=fort?2.45:2.28;
  if(id==='bed'||id==='hall'){
   // The north stair is just one tile wide. Keep the two jambs outside
   // column 5, with a window return down each side of the recess.
   run(x,z,4.61,z,high);run(6.39,z,X,z,high);
   run(4.61,z,4.61,.22,high*.76);run(6.39,.22,6.39,z,high*.76);
   pillar(4.61,z,high+.11);pillar(6.39,z,high+.11)
  }else run(x,z,X,z,high);
  for(const a of fort?[x+3.1,X-3.1]:[x+1.45,7.37]){
   lightSconce(put('WallSconce',a,z+.5,.96,.78,.62,high-.78),.46);
   lights.push([a,z+.8,3.54,1.19])
  }
  for(const [a,door] of [[x,left],[X,right]]){
   const side=(u,v)=>run(a,a===x?v:u,a,a===x?u:v,high*.82);
   if(door){
    const offset=fort?.95:.89;
    side(z,door-offset);side(door+offset,Z);
    for(const b of [door-offset,door+offset])pillar(a,b,1.86)
   }else side(z,Z);
   pillar(a,z,high+.35);pillar(a,Z,.97)
  }
  // Low front cutaway keeps the inside visible from the game camera.
  if(bottom){
   const radius=fort?1.5:.51;
   run(X,Z,bottom+radius,Z,.52);run(bottom-radius,Z,x,Z,.52)
  }
  else run(X,Z,x,Z,.52)
 }
 function stool(x,z){put('HomeSeat',x,z,.88,.48,.88)}
 function table(x,z,w,d){
  put('HomeTable',x,z,w,1.15,d,.02);
  // The teapot and cups belong to the table mesh. The board itself
  // is only 0.66 high, and the left third of it is bare.
  const u=x-w*.27;
  if(id==='hall'){
   put('ObjAppleGreen',u+.17,z+.03,.34,.36,.34,.66);
   put('ObjAppleRed',u-.16,z+.25,.38,.39,.38,.66,-.8);
   put('ObjAppleRed',u-.18,z-.18,.35,.37,.35,.66,.85)
  }else{
   put('TownLedger',u,z+.18,.99,.14,.67,.66,-.18);
   lightCandle(shrineModel('TownCandle',active,u-.12,z-.56,.38,.52,.38,.66,0,0xffdb9c,0x542107),.39);
   lights.push([u,z-.56,2.4,.94])
  }
 }
 function lamp(x,z){
  shrineModel('FlameLantern',active,x,z,.76,1.34,.74,0,0,0xffda8b,0x542107);
  shrineFire(active,x,.86,z,.89);
  lights.push([x,z,3.28,1.52])
 }
 if(!fort)frame(1.61,1.61,13.39,8.39,id==='smith'?5.5:0,id==='hall'?5.5:0,id==='hall'?7.5:0);
 if(id==='bed'||id==='hall'){
  // Row 1, column 5 is the 145/146 stair. Both native panels face
  // north. Offset the root against the grade added by packScenery.
  const down=id==='bed',z=down?1.07:1.18;
  put(down?'PanelDownstairs':'PanelUpstairs',5.5,z,1.13,down?.91:.84,down?1.86:1.84,
      (down?-.894:-.10)-groundBase(5.5,z));
  // The repeated upper tiles 78/94 are stacked wooden crates.
  for(const x of down?[11.5,12.5]:[2.5,3.5])
   put('ObjWoodenBox',x,down?7.26:2.5,.96,1.06,down?1.39:.96)
 }
 if(id==='bed'){
  for(const x of [9,12])put('ObjBed',x,3.25,1.92,1.54,2.44,.025);
  table(3.5,6,2.95,1.92);stool(3.5,4.5);stool(5.5,6)
 }else if(id==='hall'){
  if(homeDoorClosed())put('ObjClosedDoor',7.5,8.46,1.05,1.29,.49);
  table(8.75,4,2.45,1.92);stool(7,4);stool(10.5,4);
  put('HomeShelf',9.25,2.5,1.44,.9,.93);
  put('TownBook',8.95,2.49,.54,.15,.65,.9,.16);
  put('TownBook',8.99,2.47,.52,.16,.66,1.05,-.09);
  put('TownPlant',9.62,2.47,.56,.67,.54,.9);
  put('HomeBucket',10.5,2.5,.9,.62,.87);
  put('Drawer',12,2.5,1.92,1.8,.91);
  put('PotFlowers',12,2.5,.84,.53,.74,1.77)
 }else if(id==='smith'){
  // 080F2EE4 places the pots and fuel. The chest is tile entity 080F2F84.
  for(const z of [2.5,3.5])put('ObjHousePot',2.5,z,.92,.93,.92);
  const chest=put('ObjTreasureBox',5.5,2.5,.95,.79,.89);
  chest.userData.animatedPanel=true;
  chest.setOpen=chestLid(chest);
  chest.setOpen(dungeon.smithChest?1:0);
  if(!dungeon.smithChest){
   chest.userData.name='Open chest';
   things.smithChest=npc(chest,()=>openSmithChest(chest))
  }
  for(const x of [6.75,8.25])put('HomeFirewood',x,2.5,1.48,.46,.96);
  const hearth=put('Hearth',11,2.5,3.92,2.34,.97);
  for(const m of hearth.children)shrineTint(m,0xffd5a5,0x351604);
  // Keep the entire ember cluster behind the grate, inside row two.
  lightHearth(11,.32,2.59);
  lights.push([11,2.84,4.7,2.54]);
  put('HomeBucket',9.5,5.5,.9,.62,.87);
  put('ObjBigPot',10.5,5.5,.92,.83,.92);
  // Smith's return mark (184,96) is at the north edge of the workbench.
  // Fit the table to the western part of the mask and recess the tool rack.
  put('MarketTable',10.15,6.75,1.28,.76,1.4,.015);
  put('ObjHousePot',9.93,7.05,.51,.46,.51,.78);
  put('ObjSinkingSword',10.72,6.45,.29,1.07,.26,.89).rotation.z=pi/2;
  // The workshop mask narrows by half a cell at z=7. Keep the rack
  // west of x=12.5 and mark Smith's standing area with the cottage mat.
  if(!library.WorkshopMat){
   const [pieces,maps]=library.MarinTarinHouse_01A;
   library.WorkshopMat=[pieces.filter(s=>s[0].startsWith('carpet')),maps]
  }
  put('WorkshopMat',11.9,6.49,2.1,.01,.96,.012);
  put('WorkshopTools',11.81,7.08,1.32,1.29,.78);
  put('HomeFirewood',10.98,7.23,.38,.32,.46);
  // Display the blades along the cutaway wall. Both crossbars stay
  // within the east wall, and the blade's local angle cancels its tilt.
  for(const z of [3.28,4.37])put('WoodFenceSingle',13.09,z,.13,.6,.13,1.89).rotation.z=-pi/2;
  for(const x of [13.23,13.55])put('ObjSinkingSword',x,3.03,.3,1.67,.31,1.82).rotation.x=Math.atan2(1.67,.31)
 }else if(id==='guest'){
  frame(1.64,1.65,14.36,10.35,8.5,0,0);
  const bed=put('ObjBed2',11,3.5,1.95,1.54,2.7,.025);
  for(const m of bed.children)if(m.name.startsWith('quilt'))shrineTint(m,0x839dff);
  table(8.5,7.5,3,2.52);stool(6.5,7.5);stool(10.5,7.5);
  put('RoyalSeat',5.5,2.84,2.4,1.34,1.52,.02);
  for(const x of [2.57,13.43]){
   put('ObjHousePot',x,2.66,.92,.78,.92);
   put('PotFlowers',x,2.66,1.14,.74,.98,.69)
  }
 }else if(id==='council'){
  frame(1.65,2.55,15.35,11.38,0,9.5,8.5);
  // The assembly room narrows to a long colonnade.
  for(const x of [3.65,13.35]){
   run(x,x<8?19.35:11.4,x,x<8?11.4:19.35,1.65);
   pillar(x,19.35,1.4);
   for(const z of [12.5,16.5]){
    put('StonePillar',x<8?6:11,z,1.83,2.49,2.26);
    put('ObjBlueQuartz',x<8?6:11,z,1.25,.57,1.56,2.39)
   }
   for(const z of [11.4,15.4])pillar(x,z,2.08)
  }
  run(13.35,19.35,10,19.35,.55);run(7,19.35,3.65,19.35,.55);
  for(const x of [3.15,13.85])
   shrineModel('SanctuaryBanner',active,x,3.05,1.56,1.83,.11,.73,0,0x83a6ff);
  put('RoyalSeat',8.5,4.05,1.92,2.02,1.9,.04);
  lamp(6.86,3.77);lamp(10.14,3.77)
 }
 interiorLight(id,lights)
}
