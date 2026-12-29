'use strict';
// GiantTwig, object 0x62. Keep all offsets relative to the USA actor,
// indexed in the actual room width rather than the cartridge's 64 stride.
const ascentTwigs=(()=>{
 const records=id=>ascentROM.entities[id].filter(r=>r.kind==='object'&&r.subtype===98);
 // gMapSpecialTileToCollisionData, ROM 0xb79a7.
 const collision={34:15,35:3,36:5,38:12,39:1,41:4,42:8,61:0,108:16,109:17,110:18,111:19,116:0};
 const mirror={108:109,42:41,111:110};
 function row(r,x,z,values,flip=false){
  for(let n=0;n<values.length;n++){
   const t=values[n];
   if(!t)continue;
   const code=flip?(mirror[t]??t):t;
   const i=((r.y>>4)+z)*W+(r.x>>4)+(flip?-1:1)*(x+n);
   landTypes[i]=0x4000+code;groundCodes[i]=collision[code]
  }
 }
 const carrying=()=>dungeon.road.bean||heldStone||roadItems.holding;
 function bridge(arches,closed){
  for(const r of arches){
   row(r,-1,1,closed?[34,34,34]:[61,61,39]);
   row(r,-1,2,closed?[38,38,38]:[61,61,41])
  }
  if(dest)dest.path=null
 }
 function tiles(id){
  const arches=[];
  for(const r of records(id)){
   const flip=!!(r.type2&1);
   switch(r.type){
    case 0:
     row(r,-4,1,[36,34,34,0,61,39,35,109]);
     row(r,-4,2,[41,38,38,0,61,41,38,38]);
     arches.push(r);break;
    case 1:
     row(r,1,-2,[108],flip);row(r,1,-1,[34],flip);
     row(r,-1,0,[108,34,38,42],flip);row(r,-2,1,[108,34,111],flip);break;
    case 2:
     // gUnk_081228F8 / 0812291E. A leaf has a special tile type
     // throughout its footprint, but zero collision.
     for(const [x,z,width] of [[-1,-2,4],[-2,-1,5],[-2,0,5],[-3,1,5]])
      row(r,x,z,Array(width).fill(116),flip);
     break;
    case 3:row(r,0,0,[34]);break
   }
  }
  const closed=!!carrying();
  active.userData.twigs={arches,closed,timer:60};
  if(closed)bridge(arches,true)
 }
 function update(dt){
  const state=active.userData.twigs;
  if(!state)return;
  if(carrying()){
   if(!state.closed){bridge(state.arches,true);state.closed=true}
  }else if(state.closed&&(state.timer-=dt*60)<1e-6){
   // sub_08093C70 leaves the centre blocked for sixty empty-handed ticks.
   bridge(state.arches,false);state.closed=false;state.timer=60
  }
 }
 const axis=new V(0,1,0),bark=new Map();
 function wood(g,a,b,width,tip=.72,curve=0){
  const sign=g.userData.flip?-1:1,delta=new V(...b).sub(new V(...a));
  delta.x*=sign;
  const vein=width<.1;
  const o=shrineModel('WoodFenceSingle',g,sign*a[0],a[2],width,delta.length()+.04,width,a[1],0,
   vein?0xf5ffa6:0xffe0b0,vein?0x78972b:0x492608);
  o.quaternion.setFromUnitVectors(axis,delta.normalize());
  // Keep the native bark and cut end. Vary the six existing rings to
  // taper branches away from their joints and curve the twig tips.
  const key=tip+' '+curve;
  if(!bark.has(key)){
   const mesh=o.children[0].geometry.clone(),v=mesh.attributes.position;
   for(let i=0;i<v.count;i++){
    const t=v.getY(i)/cache.WoodFenceSingle.size.y,k=1-(1-tip)*t;
    const bend=curve*sin(pi*t);
    v.setXYZ(i,v.getX(i)*k+bend,v.getY(i),v.getZ(i)*k+.4*bend)
   }
   mesh.computeVertexNormals();bark.set(key,mesh)
  }
  o.children[0].geometry=bark.get(key)
 }
 function arch(g){
  // The lifted fork lets Link pass under the low centre with empty hands.
  const a=[-3.98,.14,2],b=[-2.24,.65,1.62],c=[-1.11,1.86,1.89];
  const d=[.39,2.02,1.87],e=[1.54,.8,1.61],f=[3.45,.25,2.03];
  wood(g,b,a,.84,.21,.03);wood(g,b,c,.85,.77,-.03);wood(g,d,c,.82,.78,.02);
  wood(g,e,d,.99,.84,.02);wood(g,e,f,1.02,.52,-.03);
  wood(g,d,[-.62,2.34,.67],.55,.65,-.04);wood(g,[-.62,2.34,.67],[-1.38,2.52,-.57],.36,.27,.11);
  wood(g,b,[-3.4,.4,.74],.36,.15);wood(g,e,[2.52,.4,.62],.46,.11)
 }
 function fork(g){
  const left=[-1.88,.29,1.88],a=[-.7,.45,.94],b=[.86,.53,-.07],tip=[1.33,.26,-1.98];
  wood(g,a,left,.65,.16,.03);wood(g,b,a,.86,.81,.04);wood(g,b,tip,.78,.32,-.06);
  wood(g,b,[2.08,.32,.19],.57,.32,.07);wood(g,[.97,.41,-.54],[1.84,.35,-1.27],.27,.1);
  wood(g,a,[.21,.17,1.11],.34,.1)
 }
 function fallenLeaf(g){
  // Keep the walkable leaf below Link's soles. Its long stem and ribs
  // follow the two reflected sprite poses.
  const angle=g.userData.flip?-.55:.55;
  for(const [w,h,y,turn] of [[5.56,.009,.002,pi],[5.63,.016,.014,0]]){
   const leaf=shrineModel('LotusLeaf',g,0,-.32,w,h,3.54,y,angle+turn,0xdafb68,0x495212);
   leaf.children[0].castShadow=false
  }
  wood(g,[-2.8,.026,1.23],[2.12,.026,-1.7],.095,.4);
  for(const u of [-1,0,1])for(const side of [-1,1]){
   const z=-.43-u*.59;
   wood(g,[u,.029,z],[u+.53+.39*side,.029,z+side*.67],.054,.3)
  }
 }
 function art(id){
  for(const r of records(id)){
   const g=group(active,r.x/16,0,r.y/16);
   if(r.type===0)arch(g);
   else if(r.type===3)shrineModel('ObjCaveRock',g,0,0,1.02,.68+.085*r.type2,.98,-.03,r.type2,0xffcb64,0x813205);
   else{
    if(r.type2&1){g.userData.flip=true;if(r.type===2)g.position.x+=.5}
    if(r.type===1)fork(g);else fallenLeaf(g)
   }
  }
 }
 return {tiles,art,update}
})();
