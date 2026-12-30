'use strict';
// Interior lights fall on the game's existing faces. Keep the samples
// independent of the order in which the shop stock or residents arrive.
function finishHouse(id){
 const school=/^dojo(?:[0-6]|1[0-3])?$/.test(id);
 const shop=/^h35_/.test(id);
 const cottage=/^h(?:33|34|40)_/.test(id)&&!['h34_8','h34_18','h34_20'].includes(id);
 if(!school&&!cottage&&!shop&&id!=='h68_0')return;
 const carpentry=id==='h40_0';
 if(carpentry){
  // The models sit on the back of Mutoh's existing long workbench.
  // Leave the tiny door on its left and the sword at its right free.
  roadModel('ObjBook',8.62,4.96,.79,.19,.53,.88,-.21);
  roadModel('ShopCraft',10.98,4.88,.47,.54,.42,.88,.47);
  shrineBeacon(7.5,4.89,.935,false);
 }
 if(school&&id.length<=5){
  // The weapon racks use the cartridge wall anchors on either side.
  // Frame the central shield and keep all trim behind the training mat.
  const dye=[0xf49356,0x4adbba,0xb8a0ed,0x6fcd91,0xf6a37c,0xdc634d,0x80beff];
  for(const s of [-1,1]){
   roadModel('SanctuaryBanner',7.5+s*1.41,1.724,.90,1.87,.14,.4,0,dye[id.slice(4)]||0xffc369);
   // Grayblade has chests at the floor lamp sites. His lights stay on the wall.
   if(id==='dojo0')shrineModel('WallSconce',active,7.5+s*4.68,1.73,.79,.8,.5,1.38,0,0xffdda1,0x7b3512)
  }
 }
 const sources=[];
 for(const o of active.children){
  const {x,z,y}=o.position;
  switch(o.name){
   case 'WallSconce':sources.push([x,z+.61,4.2,.87]);break;
   case 'TownCandle':sources.push([x,z,2.56,.74]);break;
   case 'FlameLantern':case 'ObjDungeonStandLamp':sources.push([x,z,3.8,1]);break;
   case 'Hearth':
    // A cold fireplace must stay dark, including the library quest.
    if(active.children.some(a=>a.name==='ObjBlueQuartz'&&a.position.y<y+.5&&
       abs(a.position.x-x)<.4&&abs(a.position.z-z)<.6))sources.push([x,z+1,4.8,1.44]);
    break
  }
 }
 const width=W+1,warm=new Float32Array(width*(H+1));
 for(const [x,z,r,intensity] of sources){
  for(let j=Math.max(0,Math.ceil(z-r));j<=Math.min(H,z+r);j++)
   for(let i=Math.max(0,Math.ceil(x-r));i<=Math.min(W,x+r);i++){
    const k=j*width+i,fall=Math.max(0,1-((x-i)**2+(z-j)**2)/(r*r));
    warm[k]=Math.max(warm[k],fall*fall*intensity)
   }
 }
 function glow(x,z){
  const i=Math.floor(x),j=Math.floor(z),k=i+j*width;
  const dx=x-i,dz=z-j,u=i<W?1:0,v=j<H?width:0;
  return ((1-dx)*warm[k]+dx*warm[k+u])*(1-dz)+((1-dx)*warm[k+v]+dx*warm[k+u+v])*dz
 }
 // Daylight across the sill follows the actual south door, even in
 // asymmetrical rooms. Blue reflected light picks out the raised shelves.
 const exits=townRoomsData.exits[id]||[];
 const south=exits.filter(e=>e.y>=H*16-27&&e.x>0&&!e.minish&&e.shape!=='CRACK').map(e=>e.x/16);
 if(school)south.push(7.5);
 for(const o of land.children){
  if(!o.name.startsWith('Terrain '))continue;
  const {position:p,color:c}=o.geometry.attributes;
  if(!c)continue;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
   if(x<0||x>W||z<0||z>H||y<-.01)continue;
   const light=glow(x,z);
   let sun=0;
   for(const door of south){
    const d=H-z,along=x-door+.21*d;
    sun=Math.max(sun,Math.max(0,1-d*d/27-along*along/8)**2)
   }
   const edge=Math.max(0,1-Math.min(x-1,z-1,W-1-x,H-1-z)*.33);
   const base=1.02-.31*edge+(y>1.8?.12:0);
   c.setXYZ(i,c.getX(i)*(base+1.24*light+.98*sun),
    c.getY(i)*(base+.61*light+.94*sun),c.getZ(i)*(base+.12*light+.65*sun+.13*edge))
  }
 }
}
