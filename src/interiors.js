'use strict';
// Coordinates are in ROM tiles. Scale the model, never the room or its collision grid.
const hallMaterials=new WeakMap();
// The LA house panel has a top beam, a middle rail and a window backing.
// Light the upper bevel and shade the foot in model space. Keeping the
// colours on copies preserves the original wall for outdoor scenery.
const panelGeometry=new WeakMap(),panelFinishes=new WeakMap();
function finishHomeWall(panel){
 const height=cache.HomeWall.size.y;
 for(const mesh of panel.children){
  const {geometry,material}=mesh;
  if(!panelGeometry.has(geometry)){
   const g=geometry.clone(),{position,normal}=g.attributes,colors=[];
   for(let i=0;i<position.count;i++){
    const y=position.getY(i)/height,up=Math.max(0,normal.getY(i));
    const beam=y>.88,light=beam?1.06+up*2.15:.42+y*.63+up*.48;
    colors.push(light*(beam?1.18:1),light,light*(beam?.81:.93))
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   panelGeometry.set(geometry,g)
  }
  if(!panelFinishes.has(material)){
   const m=material.clone();m.vertexColors=true;
   panelFinishes.set(material,m)
  }
  mesh.geometry=panelGeometry.get(geometry);
  mesh.material=panelFinishes.get(material)
 }
 return panel
}
// The castle uses the beveled slab and masonry atlas from the shrine.
// Keep its finishes on separate materials so other rooms retain their tint.
const royalFinishes={
 ivory:[1.53,2.13,3.27],stone:[.53,1.32,3.66],
 gold:[2.78,1.92,.56],base:[.18,.52,1.48]
};
const royalStoneMaterials=new Map();
function royalSlab(parent,x,z,w,h,d,y,angle=0,tone='ivory'){
 const o=shrineModel('ObjDungeonCollapseTileLv01',parent,x,z,w,h,d,y,angle);
 entranceStone(o,tone==='stone'?6:0);
 const tile=o.children[0];
 if(!royalStoneMaterials.has(tone)){
  const m=tile.material.clone();
  m.color.setRGB(...royalFinishes[tone]);
  royalStoneMaterials.set(tone,m)
 }
 tile.material=royalStoneMaterials.get(tone);
 return o
}
// A continuous recessed bed closes the joints in the beveled stone.
// The low front course and the taller returns share a visible lip.
function royalWall(parent,x,z,endX,endZ,h,width,y=0){
 const dx=endX-x,dz=endZ-z,len=Math.hypot(dx,dz),turn=-Math.atan2(dz,dx);
 const cx=x+dx/2,cz=z+dz/2,n=Math.ceil(len/1.53),step=len/n;
 const cap=h<.9?.14:.21,foot=h<.9?.14:.31;
 royalSlab(parent,cx,cz,len,y+h-.04,width-.22,-.05,turn,'base');
 royalSlab(parent,cx,cz,len,y+foot+.03,width-.02,-.03,turn,'base');
 royalSlab(parent,cx,cz,len,.075,width-.04,y+h-cap-.064,turn,'gold');
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,u=x+dx*t,v=z+dz*t;
  royalSlab(parent,u,v,step-.008,h-cap-foot,width-.08,y+foot-.02,turn,'stone');
  royalSlab(parent,u,v,step-.008,cap,width,y+h-cap,turn+(i%2)*pi)
 }
}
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
 const fort=id==='guest'||id==='council';
 const lights=[];
 function put(key,x,z,width,height,depth,y=0,angle=0){
  const o=asset(key,active,x,z,-width,y),s=cache[key].size;
  if(height)o.scale.y=height/s.y;
  if(depth)o.scale.z=depth/s.z;
  o.rotation.y=angle;
  if(key==='StonePillar')for(const p of o.children){
   if(!hallMaterials.has(p.material)){
    const m=p.material.clone();
    m.color.setRGB(2.16,3.83,6.54);
    hallMaterials.set(p.material,m)
   }
   p.material=hallMaterials.get(p.material)
  }
  return o
 }
 function run(x,z,endX,endZ,h){
  // Keep the low lip north of the open half-cells at z=11.75.
  if(fort)return royalWall(active,x,z,endX,endZ,h,h<.9||x===endX?.68:.86);
  const dx=endX-x,dz=endZ-z,len=Math.hypot(dx,dz),turn=-Math.atan2(dz,dx);
  const cx=x+dx/2,cz=z+dz/2;
  const wall=put('HomeWall',cx,cz,len+.01,h,.64,-.03,turn);
  for(const mesh of wall.children)shrineTint(mesh,id==='smith'?0xffbb8f:0xffe6ba);
  return finishHomeWall(wall)
 }
 function pillar(x,z,h,w=fort?.68:1.12){
  if(!fort){
   // Fit the binding inside the blocked timber. The stair jambs leave
   // just one tile between them and the side doors have half-tile ends.
   const d=Math.min(w,.77);
   put('WoodFenceSingle',x,z,d-.064,h,d-.064,-.085);
   shrineModel('WoodFenceSingle',active,x,z,d,.126,d,h-.31,0,id==='smith'?0x58638d:0x9b5938);
   return
  }
  put('StonePillar',x,z,w,h-.075,w,-.085);
  royalSlab(active,x,z,w,.16,w,h-.225);
  royalSlab(active,x,z,w*.67,.052,w*.67,h-.082,0,'base');
  royalSlab(active,x,z,w*.36,.05,w*.36,h-.04,pi/4,'gold')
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
   const side=(u,v,h=high*.82)=>run(a,a===x?v:u,a,a===x?u:v,h);
   if(door&&fort){
    // Both side transfers occupy a two-tile strip. The south jamb and
    // the front corner share one short pier so Link stays in view.
    side(z,door-1.44);
    const edge=a===x?0:W;
    for(const b of [door-1.35,door+1.35])run(edge,b,a,b,.42);
    pillar(a,door-1.49,2.24);
    pillar(a,Z,.97);
    pillar(a,z,high+.35);
    continue
   }else if(door){
    // At 47° the near jamb used to conceal Link during the transfer.
    side(z,door-.89);side(door+.89,Z,.74);
    pillar(a,door-.89,2.08);pillar(a,door+.89,.94)
   }else side(z,Z);
   pillar(a,z,high+.35);pillar(a,Z,fort?2.24:door?.97:2.06)
  }
  // Low front cutaway keeps the inside visible from the game camera.
  if(bottom){
   // The throne-room returns end at x=4 and 13. Leave a path on
   // each side of the two wide column bases, including row 11.
   const radius=fort?4.5:.51;
   const end=radius+(fort?0:.24);
   run(X,Z,bottom+end,Z,.52);run(bottom-end,Z,x,Z,.52);
   if(!fort)for(const s of [-1,1])pillar(bottom+s*end,Z,.79,.48)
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
 function lamp(x,z,y){
  shrineModel('FlameLantern',active,x,z,.45,.79,.44,y,0,0xffda8b,0x542107);
  shrineFire(active,x,y+.51,z,.53);
  lights.push([x,z,3.28,1.52])
 }
 if(!fort)frame(1.61,1.61,13.39,8.39,id==='smith'?5.5:0,id==='hall'?5.5:0,id==='hall'?7.5:0);
 if(id==='bed'||id==='hall'){
  // Row 1, column 5 is the 145/146 stair. Both native panels face
  // north. Offset the root against the grade added by packScenery.
  const down=id==='bed',z=down?1.07:1.18;
  put(down?'PanelDownstairs':'PanelUpstairs',5.5,z,1.13,down?.91:.84,down?1.86:1.84,
      (down?-.894:-.10)-groundBase(5.5,z));
  // Catch the light on the landing. The recess and treads keep the
  // original stair grade and meet the illuminated boards at z=2.
  lights.push([5.5,2.18,1.34,down?1.47:.92]);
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
  // Only the two half-width ends of the window recess are solid.
  for(const x of [4.25,6.75]){
   royalSlab(active,x,2.5,.47,.49,.95,.02,0,'base');
   royalSlab(active,x,2.5,.49,.12,.98,.48);
   lamp(x,2.5,.6)
  }
  for(const x of [2.57,13.43]){
   put('ObjHousePot',x,2.66,.92,.78,.92);
   put('PotFlowers',x,2.66,1.14,.74,.98,.69)
  }
 }else if(id==='council'){
  frame(1.65,2.55,15.35,11.38,0,9.5,8.5);
  // The assembly room narrows to a long colonnade.
  for(const x of [3.65,13.35]){
   run(x,x<8?19.35:11.4,x,x<8?11.4:19.35,1.65);
   pillar(x,19.35,1.92);
   for(const z of [12.5,16.5]){
    // Both ends of the three-tile base are solid. A low course and a
    // recessed crystal keep the cross-aisle visible from above.
    const u=x<8?6:11;
    royalSlab(active,u,z,1.99,.23,2.99,-.034,0,'base');
    royalSlab(active,u,z,1.95,.088,2.94,.18);
    put('StonePillar',u,z,1.79,1.53,1.95,.25);
    put('ObjBlueQuartz',u,z,1.16,.43,1.21,1.69)
   }
   for(const z of [11.9,15.4])pillar(x,z,1.71)
  }
  run(13.35,19.35,10,19.35,.55);run(7,19.35,3.65,19.35,.55);
  // The departure uses just the middle column. The return room opens
  // the inner half of both jamb tiles with its player masks.
  const width=room==='council'?1:.5;
  for(const x of [7+width/2,10-width/2])royalWall(active,x,19,x,22,.55,width-.02);
  for(const x of [3.15,13.85])
   shrineModel('SanctuaryBanner',active,x,3.05,1.56,1.83,.11,.73,0,0x83a6ff);
  put('RoyalSeat',8.5,3.5,1.94,1.95,.98,.04);
  for(const x of [7.75,9.25]){
   royalSlab(active,x,4.75,.48,.27,1.49,.018,0,'base');
   royalSlab(active,x,4.75,.49,.094,1.48,.27);
   lamp(x,4.4,.364)
  }
 }
 interiorLight(id,lights)
}
