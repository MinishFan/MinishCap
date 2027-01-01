'use strict';
// Reuse the game's extracted LA albedos. Room PNGs are drawn only by
// the comparison page. Geometry heights and Link use the same vine slope.
function mountainHeight(x,z){
 const clamp=t=>Math.max(0,Math.min(1,t));
 if(x>48.5){
  const upper=1.88*clamp((23.72-z)/3.18);
  // Blend the two ends of the bean shelf into the open north trail.
  if(z<14)return upper+.95*clamp((14-z)/1.9)*clamp((x-48.5)/3)*clamp((61.5-x)/3);
  return upper
 }
 if(x>30)return 1.88*clamp((24.4-z)/3.45);
 return 1.5*clamp((27-z)/2.8)+1.2*clamp((17-z)/2.75)
}
// The cliff covers only permanent mountain obstacles. The dry bean and
// its two blocked slope tiles switch to a walkable vine in the same scene.
function crenelShelf(t,i){
 // The two cells above the green bean have their own removable shelf.
 if(i===17&&t===465)return false;
 return t===112||t===427||t===428||t===430||t===431||t===924||t===926||t===991||
   t===1002||t===1058||t===1062||t===1063||t===465||
   t>=171&&t<=176||t>=187&&t<=192||t>=251&&t<=256
}
function crenelBanks(quad,heightAt=mountainHeight,mask,tint=0xffdbbe,cap=null){
 const solid=mask||Uint8Array.from(landTypes,(t,i)=>Number(crenelShelf(t,i)||t===466&&i%W!==56&&i%W!==17));
 return crenelScenery.banks(quad,heightAt,solid,tint,cap)
}
function timberStairs(quad,skirt,x,z,height){
 // Leave the actual open center of the timber stairwell uncovered.
 // Recess the textured treads and risers below the movement plane.
 const y=height(x,z);
 for(let n=0;n<5;n++){
  const v=z+n/5,h=y-.048-n*.118;
  quad('wood',[x,h,v],[x,h,v+.2],[x+1,h,v+.2],[x+1,h,v],
   [0,n*.17,0,n*.17+.16,1,n*.17+.16,1,n*.17],0xffca8f,
   [1.32-.22*n,1.02-.19*n,1.02-.19*n,1.32-.22*n]);
  skirt('earth',x,v,x+1,v,h,h+.118,0x462315)
 }
 for(const side of [0,1])skirt('earth',x+side,z,x+side,z+1,y-.75,y,0x65270c);
 skirt('earth',x,z+1,x+1,z+1,y-.75,y,0x55260e);
}
function timberRails(x,z){
 const put=roadModel;
 for(const side of [-1,1]){
  put('WoodFenceSingle',x+.72*side,z,.34,.69,.34,-.03);
  put('WoodFenceSingle',x+.72*side,z,.25,1.21,.25,.31).rotation.x=pi/2
 }
 put('WoodFenceSingle',x-.89,z+.74,.34,1.78,.34,.23).rotation.z=-pi/2;
}
// Bake the light on shared floor corners once when the room is built. The
// lamps and forge have fixed sites. No additional point lights or colliders.
function cavernLight(id,walls){
 const mine=id==='mine',spring=id==='greatFairy'||id==='fieldSpring'||id==='trilbySpring'||id==='pm1';
 const lamps=[],shade=new Float32Array((W+1)*(H+1));
 for(const [i,t] of landTypes.entries()){
  if(t===118||t===112&&(id==='cc5'||id==='cc9'||bombCaves.interior(id)))
   lamps.push([i%W+.5,Math.floor(i/W)+.5])
 }
 if(id==='hillCache'||id==='trilbyCache')lamps.push([5.5,1.5],[9.5,1.5]);
 if(id==='pm3')lamps.push([6.58,10.32],[8.42,10.32]);
 for(let z=0;z<=H;z++)for(let x=0;x<=W;x++){
  let blocked=0,light=0;
  for(let v=z-1;v<=z;v++)for(let u=x-1;u<=x;u++){
   if(u<0||u>=W||v<0||v>=H)continue;
   const i=u+v*W;
   if(walls?walls[i]:groundCodes[i]===15)blocked++
  }
  for(const [u,v] of lamps)light+=Math.max(0,1-((x-u)**2+(z-v)**2)/14)**2;
  if(mine)light+=1.36*Math.max(0,1-((x-30.5)**2+Math.max(0,abs(z-19.5)-2)**2)/32)**2;
  const patch=.084*cos(.94*x+.34*z)+.061*sin(.77*z-.27*x);
  shade[x+z*(W+1)]=(1.15+patch-(spring?.15:.19)*blocked)+light*1.14
 }
 return (x,z)=>{
  const k=x+z*(W+1);
  return [shade[k],shade[k+W+1],shade[k+W+2],shade[k+1]]
 }
}
function roadSurfaces(id,{top,skirt,block,quad},interior=id){
 if(heartRooms.floor(id,{top,skirt,block,quad}))return true;
 if(id==='westernHeart')id='heartTree';
 if(id==='fieldMinishHeart'||windROM.rooms[id])return windArt.floor(id,{top,skirt,block,quad});
 if(wildRoute.here(id))return wildArt.floor(id,{top,skirt,block,quad});
 if(ascent.here(id))return ascentArt.surfaces(id,{top,skirt,block,quad});
 if(typeof bombCaves!=='undefined'&&bombCaves.interior(id)){bombCaves.floor({top,skirt,block,quad});return true}
 if(!(id in roadRooms)||id==='trilby')return false;
 function oval(k,x,z,width,depth,y,color){
  for(let i=0;i<48;i++){
   const a=i*pi/24,b=a+pi/24;
   const pt=t=>[x+width*cos(t),y,z+depth*sin(t)];
   quad(k,pt(a),[x,y,z],[x,y,z],pt(b),
    [1+cos(a),1+sin(a),1,1,1,1,1+cos(b),1+sin(b)],color,[.72,1.3,1.3,.86])
  }
 }
 if(id==='belari'||id==='heartTree'){
  const lab=id==='belari';
  oval('wood',7.5,5,lab?4.7:5.8,4.2,0,0xffdeb1);
  top('wood',6.5,8,8.5,10,.003,0xffe6bb);
  // The fusion trees share a floor plan. Give each entrance its own
  // woven mat so the five routes are recognisable on the return trip.
  const dye={h36_21:0x51c4bf,h36_22:0xef7781,h36_23:0x818bfc,h36_24:0x9aca59,
   h36_26:0xeb994e,h36_27:0x74c9fc,westernHeart:0xe75d89,heartTree:0xea5d57,
   dojoTree:0x89bffa,scrubTree:0x80bb55}[interior];
  oval('paving',7.5,4.8,3.54,3.17,.01,0xffca62);
  oval('paving',7.5,4.8,3.32,2.95,.016,lab?0xdb6de7:dye||0xd77932);
  if(dye)for(let i=0;i<16;i++){
   const a=pi*(i+.5)/8;
   const pt=(t,r)=>[7.5+3.32*cos(t)*r,.021,4.8+2.95*sin(t)*r];
   quad('paving',pt(a-.074,.89),pt(a,.82),pt(a+.074,.89),pt(a,.96),
    [0,0,0,1,1,1,1,0],i%2?0xffdb77:0xfff1bc)
  }
  if(lab){
   for(let i=0;i<8;i++){
    const a=pi*.25*i;
    oval('paving',7.5+cos(a)*2.87,4.8+sin(a)*2.53,.145,.145,.021,0xffe994)
   }
  }else top('ceramic',7,4,8,5,.026,0xf5c38b);
  return true
 }
 if(id==='dojo'){
  // The door occupies column 7 only. Start its boards at the end of the
  // room floor so the sill never has two faces at the same depth.
  block('wood',1.25,1.1,13.75,10.58,0,-.52,0xe9bf9f);
  top('wood',7,10.58,8,H,0,0xebb88c);
  top('ceramic',6,9,9,10,.027,0xffefd8);
  top('paving',3.5,1.9,11.5,8,.012,0xf2cc84);
  top('wood',3.93,1.94,11.07,7.57,.02,0x674832);
  const mat=(x,z,w,d)=>top('paving',x+.014,z+.014,x+w-.014,z+d-.014,.035,
   w>d?0xbdd96c:0xa8ce65,3,null,[1.36,1.48,1.38,1.47]);
  for(const z of [2,5.5]){
   for(const x of [4,7,10])mat(x,z,1,2);
   for(const x of [5,8]){mat(x,z,2,1);mat(x,z+1,2,1)}
  }
  for(let x=4;x<11;x++)mat(x,4,1,1.5);
  return true
 }
 if(id==='crenel'){
  // Column 29 is a solid bank between two grades. Its eastern rim
  // must use the height of the trail immediately to its right, or
  // interpolating across column 30 buries Link and the gravel there.
  const surface=(x,z)=>mountainHeight(x===30&&z>=16&&z<=26?30.5:x,z);
  const shelves=crenelBanks(quad,surface);
  const pt=(x,z)=>[x,surface(x,z),z];
  const gap=i=>groundCodes[i]===33;
  // 461 is the foot of a climbable vine. Keep its grounding visible.
  const poolAt=t=>t===56;
  const waterAt=(x,z)=>{
   const t=landTypes[z*W+x];
   return x>=0&&x<W&&z>=0&&z<H&&(poolAt(t,x)||crenelROM.waterTypes.includes(t))
  };
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
   const i=z*W+x,t=landTypes[i];
   // The narrow northern crossing continues into the ridge map.
   // Its two chasms have the same edges and depth on either side.
   if(gap(i)){
    top('earth',x,z,x+1,z+1,-1.7,0x211323);
    crenelScenery.drop(quad,x,z,gap,surface,-1.7,'crenelOchre',0xffcf9a);
    continue
   }
   const pool=poolAt(t,x);
   if(waterAt(x,z)){
    top('shallows',x,z,x+1,z+1,-.06,pool?0xc1ffff:0x73caff,3,null,[1.32,1.66,1.66,1.32]);
    top('caustic',x,z,x+1,z+1,-.044,0xffffff,2,null,[2,2,2,2]);
    for(let n=0;n<3;n++){
     const u=x+.46+.34*sin(i*1.35+11*n),v=z+.5+.39*cos(i*.77+9*n);
     oval('caustic',u,v,.09+.056*cos(n+i),.023,-.026,0xdfffff)
    }
    crenelScenery.shore(quad,x,z,waterAt,-.06,mountainHeight);
    continue
   }
   if(shelves[i])continue;
   if(t===413){
    timberStairs(quad,skirt,x,z,mountainHeight);
    continue
   }
   const p=[pt(x,z),pt(x,z+1),pt(x+1,z+1),pt(x+1,z)];
   const climbing=groundCodes[i]===43;
   crenelScenery.sand(quad,p,climbing||x>=51&&(z===21||z===22),shelves);
   if(x===0||x===W-1)skirt('earth',x+(x?1:0),z,x+(x?1:0),z+1,-.45,p[0][1],0xcf6430)
  }
  return true
 }
 // Cavern bank and floor. Leave both rooms' shared opening unobstructed.
 const glow=cavernLight(id);
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const t=landTypes[z*W+x];
  if(t===784)continue;
  top(t===789?'shrineTile':'earth',x,z,x+1,z+1,0,t===789?0x8dd3af:0xffe6aa,4,null,glow(x,z).map(v=>1.51*v))
 }
 return true
}
function roadModel(key,x,z,w,h,d,y=0,turn=0,tint=0){
 return shrineModel(key,active,x,z,w,h,d,y,turn,tint)
}
// Swiftblade and his brothers share lacquered woodwork. The short
// entry panels sit below the sword racks, including at the water gates.
function dojoPanel(x,z,w,h,angle=0,depth=.36,y=-.06){
 return finishHomeWall(roadModel('HomeWall',x,z,w,h,depth,y,angle,h<1?0xe6a45d:0xffd88f))
}
function dojoPost(x,z,h,d=.37){
 roadModel('WoodFenceSingle',x,z,d,h,d,-.048,0,0x995430);
 const cap=roadModel('ObjDungeonCollapseTileLv01',x,z,d+.045,.108,d+.045,h-.079);
 entranceStone(cap,3);stoneFinish(cap.children[0],'brass')
}
// Light only the fixed wall courses. Loose stones, cracked seals and
// outdoor boulders share these LA meshes, so leave their source untouched.
const cavernFacets=new WeakMap(),cavernFinishes=new WeakMap();
function cavernRidgeHeight(i,h){
 // The north side faces away from the camera. Leave a low sill where
 // there is a path directly behind this particular rock.
 const t=landTypes[i-W];
 return t&&t!==784&&t!==991&&groundCodes[i-W]!==15?Math.min(h,.62):h
}
function cavernWallRock(name,x,z,w,h,d,y=0,turn=0,tint=0){
 return shadeCavernWall(roadModel(name,x,z,w,h,d,y,turn,tint))
}
function shadeCavernWall(o){
 const name=o.name;
 for(const mesh of o.children){
  if(!mesh.isMesh)continue;
  const {geometry,material}=mesh;
  if(!cavernFacets.has(geometry)){
   const g=geometry.clone(),{position,normal}=g.attributes,colors=[];
   for(let j=0;j<position.count;j++){
    const height=position.getY(j)/cache[name].size.y;
    const up=Math.max(0,normal.getY(j));
    // Let the high facets catch the light while the joint at the foot
    // stays in shadow even in a brightly lit spring or torch chamber.
    const light=name==='WoodFenceSingle'?.46+height*.8+up*.48:.37+height*height*1.65+up*1.18;
    colors.push(light,light*(.91+.14*height),light*(.94+.17*height))
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   cavernFacets.set(geometry,g)
  }
  if(!cavernFinishes.has(material)){
   const m=material.clone();m.vertexColors=true;
   cavernFinishes.set(material,m)
  }
  mesh.geometry=cavernFacets.get(geometry);
  mesh.material=cavernFinishes.get(material)
 }
 return o
}
function cavernLamp(x,z){
 roadModel('StonePillar',x,z,.71,.75,.71,-.06);
 lightSconce(roadModel('WallSconce',x,z,.71,1,.65,.66),.48)
}
function ladder(x,z,width,h,d){
 const level=t=>groundBase(x,z-t*d)+h*t;
 for(const sign of [-1,1]){
  const cx=x+sign*width/2;
  // Follow the existing mountain grade. Each InstancedMesh also
  // receives the base height at its own anchor in packScenery.
  const breaks=room==='crenel'&&z>17&&z-d<17?[0,(z-17)/d,1]:[0,1];
  for(let n=1;n<breaks.length;n++){
   const a=breaks[n-1],b=breaks[n],v=z-a*d;
   const rise=level(b)-level(a),run=d*(b-a);
   const rail=roadModel('WoodFenceSingle',cx,v,.135,hypot(rise,run),.135,
    .048+level(a)-groundBase(cx,v));
   rail.rotation.x=Math.atan2(-run,rise)
  }
 }
 for(let i=0;i<5;i++){
  const u=(i+.55)/5,cx=x-width*.56,v=z-u*d;
  roadModel('WoodFenceSingle',cx,v,.122,width*1.12,.122,.083+level(u)-groundBase(cx,v)).rotation.z=-pi/2
 }
}
function buildRoadArt(id){
 if(heartRooms.here(id)&&!['westernHeart','fieldMinishHeart'].includes(id))return;
 if(id==='westernHeart')id='heartTree';
 if(fortRoute.here(id))return fortArt.build(id);
 if(id==='fieldMinishHeart'||windROM.rooms[id])return windArt.build(id);
 if(wildRoute.here(id))return wildArt.build(id);
 if(typeof sanctuary!=='undefined'&&sanctuary.here(id))return sanctuaryArt.build(id);
 if(typeof flames!=='undefined'&&flames.here(id))return flameArt.build(id);
 if(ascent.here(id))return ascentArt.art(id);
 if(typeof bombCaves!=='undefined'&&bombCaves.interior(id))return bombCaves.art();
 const put=roadModel;
 const post=(x,z,w,h)=>put('WoodFenceSingle',x,z,w,h,w,-.03);
 if(id==='trilby'){
  buildNature(id);buildArchitecture(id);
  for(const [x,z,d] of [[2.5,20,7.88],[22.5,16.9,7.86]]){
   for(let i=0;i<Math.round(d*2);i++)put('WoodFenceSingle',x-1.42,z-d/2+i*.5,.48,2.84,.49,.11).rotation.z=-pi/2;
   for(const side of [-1,1]){
    for(let i=-1;i<=1;i++)post(x+side*1.29,z+i*d/2,.27,.87);
    put('WoodFenceSingle',x+side*1.29,z-d/2,.11,d,.11,.65).rotation.x=pi/2
   }
  }
  return
 }
 if(id==='belari'||id==='heartTree'){
  const lab=id==='belari',rx=lab?4.26:5.65,rz=lab?3.8:4.03;
  for(let i=0;i<26;i++){
   const a=2*pi*i/26,x=7.5+rx*cos(a),z=5+rz*sin(a);
   if(z>7.5&&abs(x-7.5)<1.17)continue;
   const height=z>6?.65:z>4?1.33:2.06;
   if(lab)finishHomeWall(put('HomeWall',x,z,1.16,height,.58,-.06,Math.atan2(-rz*cos(a),-rx*sin(a)),0xffcf92));
   else{
    shadeCavernWall(put('WoodFenceSingle',x,z,1.46,height+.19*cos(i*13),1.46,-.03,0,0xf3cb9b));
    if(i%4===0)put('ShrineIvy',x,z,1.27,.53,.9,height-.14,i)
   }
  }
  if(!lab){
   // The transfer takes just the central tile. Set the jambs on the
   // two blocked halves, keeping the original floor under the logs.
   for(const side of [-1,1])shadeCavernWall(post(7.5+side*1.02,8.56,1.04,.51))
  }else{
   for(const sign of [-1,1]){
    // Close the rail at the two height changes and the doorway.
    for(const [joint,h] of [[-1.5,2.12],[1.5,1.4],[5.5,.75]]){
     const a=joint*pi/13;
     shadeCavernWall(post(7.5+sign*rx*cos(a),5+rz*sin(a),.44,h))
    }
    shadeCavernWall(post(7.5+sign*1.46,1.47,.38,2.17));
    put('WallSconce',7.5+sign*2.89,2.65,.65,.83,.56,1.16)
   }
   put('Drawer',7.5,1.67,2.79,1.13,.67);
   // Belari has a narrow recess in front of the cabinet. Leave the
   // southern half of row three open and seat the bench to his east.
   minishHomeArt.sill(6.51,3.25,1.98);
   minishHomeArt.sill(8.01,4.25,1.48);
   minishHomeArt.timberPost(5.25,6.25,.48);
   put('MarketTable',10.24,4.52,1.45,.78,2.88);
   put('ObjBook',10.15,5.35,.8,.21,.68,.78,.18);
   put('ItemBomb',10.08,4.36,.68,.78,.62,.78);
   put('ItemBottle',10.61,3.77,.4,.6,.4,.78);
   for(const z of [4.1,5.48]){
    put('ObjHousePot',4.72,z,.97,.85,.86);
    put(z<5?'ShrineIvy':'LivelyFlower_01',4.72,z,1,.63,.88,.73)
   }
  }
  return
 }
 if(id==='dojo'){
  // One inward-facing LA panel per span. The glass in adjacent HomeWall
  // copies is coplanar when panels overlap, even behind a timber post.
  const entities=crenelROM.entities.dojo,door=entities.find(e=>e.subtype===79);
  dojoPanel(7.5,1.38,11.98,2.46);
  put('ItemShield',7.5,1.75,1.18,1.32,.39,1.19);
  put('WoodFenceSingle',2,1.87,.24,11,.24,.1).rotation.z=-pi/2;
  for(const side of [-1,1]){
   const x=7.5+side*5.99,yaw=-side*pi/2,jamb=door.x/16+side*.75;
   dojoPanel(x,5.84,8.86,1.86,yaw);
   dojoPanel(7.5+side*3.36,10.23,5.31,.79,pi);
   dojoPanel(jamb,10.9,1.24,.58,yaw);
   dojoPost(x,1.38,2.52,.47);
   dojoPost(x,5.5,1.89,.47);
   dojoPost(x,10.23,1.83,.47);
   for(const z of [10.26,door.y/16])dojoPost(jamb,z,.86,.43);
   put('WoodFenceSingle',7.5+side*5.63,2,.24,8,.24,.1).rotation.x=pi/2;
   lightSconce(put('WallSconce',7.5+side*4.68,1.73,.79,.8,.5,1.38))
  }
  // Weapon rack variants use flag 0x20, skipping collision. Mount them on the
  // six wall anchors and leave the full training floor clear.
  for(const e of entities.filter(e=>e.subtype===77&&e.type===7)){
   const rack=group(active,e.x/16,0,e.y/16),north=e.y===24;
   rack.rotation.y=north?0:e.x<120?pi/2:-pi/2;
   const depth=north?.25:.84;
   for(const y of [.72,1.22])
    shrineModel('WoodFenceSingle',rack,-.93,depth-.14,.13,1.86,.13,y).rotation.z=-pi/2;
   for(const dx of [-.56,0,.56])
    shrineModel(dx?'ItemSwordLv1':'ItemSwordLv2',rack,dx,depth,.46,dx?1.16:1.43,.15,.37)
  }
  return
 }

 if(id==='crenel'){
  const {stone,spurs,hold,root,relief}=crenelScenery;
  spurs();
  for(const [i,t] of landTypes.entries()){
   const x=i%W+.5,z=Math.floor(i/W)+.5;
   if(crenelShelf(t,i)){
    if(entrances.omit(i))continue;
    const h=relief(x,z,t);
    if(t===1058){
     if(landTypes[i-1]===1058&&landTypes[i+1]===1058)put('LAGrassSingle',x,z,.48,.35,.47,h-.11,i,0xc3ff61);
     else put('FieldFlower1',x,z,.36,.25,.36,h-.04,i)
    }else if(t===1062||t===1063||t===1002){
     put('ShrineIvy',x,z,.89,.54,.88,h-.14,i)
    }
   }else if(t===983){
    if(!entrances.omit(i))root(x,z,i)
   }else if(groundCodes[i]===43){
    if(!entrances.omit(i))hold(x,z)
   }else if(t>=412&&t<=417){
    if(t!==413)continue;
    timberRails(x,z);
   }else if(t===1021){
    // The stone beneath the dust is placed dynamically by ascent.js.
    if(x!==17.5||z!==12.5)portalArt.stone(x,z)
   }else if(t>=1018&&t<=1025||t===387&&landTypes[i+W+1]===1021){
    continue
   }else if(groundCodes[i]>0&&groundCodes[i]<15){
    // Low nibbles encode NW, NE, SW and SE in descending order. These
    // half-tile footprints include stumps and root ends.
    for(let n=0;n<4;n++)if(groundCodes[i]&(8>>n)){
     const u=x+(n%2-.5)*.5,v=z+(Math.floor(n/2)-.5)*.5;
     if(!entrances.omit(i))stone('Lively_rock_02',u,v,.5,-.05,n*.52)
    }
   }else if(t===456){
    ladder(x,z+1.46,.74,.08,1.89)
   }else if(t===374)registerSign(put('ObjSignboard',x,z,.95,1.29,.43));
   else if(t===85||t===375){
    const rock=stone('ObjRock',x,z,.98,-.04,.23,0xffcb84);
    registerRock(i,rock)
   }
  }
  // Bombable mouths have separate, persistent wall actors.
  for(const x of [52.5,53.5,49.5]){
   const delta=x<50?4:0;
   for(let i=0;i<4;i++)vineSegment(i,x,delta,true)
  }
  return
 }
 const tunnel=id==='tunnel';
 for(const [i,t] of landTypes.entries()){
  const x=i%W+.5,z=Math.floor(i/W)+.5;
  if(t===784)continue;
  if(t===79){
   const foliage=put('LAGrassSingle',x,z,.94,.62,.89,-.04,i*.51);
   foliage.userData.cutIndex=i
  }else if(t===118)cavernLamp(x,z);
  else if(t===112)put('ObjRock',x,z,.84,.83,.8,-.03,i*.12);
  else if(tunnel&&t>=876&&t<=881)continue; // moving two-Link block
  else if(groundCodes[i]===15&&!(tunnel&&x>=24&&Math.floor(z)===5)){
   const h=cavernRidgeHeight(i,(z>6.9?.64:z>3?1.13:1.55)+.21*sin(i*7));
   const nearTorch=tunnel&&x>20&&abs(z-5.5)<3;
   cavernWallRock('ObjRock',x,z,1.42,h,1.34,-.06,i*.49,nearTorch?0xe7a56b:z<3?0x8e87b1:0x9a8897);
   if(i%4===0)put('ShrineIvy',x,z,1.01,.31,.8,h-.15,i,0xacefc7)
  }
 }
 if(tunnel)for(const e of crenelROM.entities.tunnel)if(e.subtype===65)ladder(e.x/16,3.54,1.02,1.16,1.48)
}
function crackedTunnel(){
 const wall=group(active,24.5,.01,5.5);
 wall.name='Fractured wall';
 shrineModel('ObjSplitCaveRock',wall,0,0,1.55,1.48,1.3,-.08,.04,0xffcb96);
 shrineModel('ObjDungeonCrackedWall',wall,-.63,0,.24,1.14,1.07,.04,-pi/2,0xecbb81);
 return wall
}
function greenBeanShelf(){
 return ascentROM.bean.grown.map(({x,y})=>{
  if(![465,466].includes(landTypes[y*W+x]))return null;
  const o=group(active,x+.5,mountainHeight(x+.5,y+.5),y+.5);
  o.name='Green bean ledge';
  crenelScenery.stone('Lively_rock_02',0,0,1.25,-.06,.31*y,0xffba70,0x542a11,o);
  crenelScenery.stone('Lively_rock_03',y?-.32:.32,.29,.71,.12,-.34,0xffb066,0x4d290e,o);
  return o
 })
}
function vineSegment(i,x=56.5,dz=0,packed=false){
 const z=23.5+dz-i,h=mountainHeight(x,z);
 const v=group(active,x,packed?0:h+.045,z);
 if(i===0){
  shrineModel('LotusLeaf',v,0,.12,.88,.18,.81,.04,.5,0xa9d868,0x114516);
  if(!packed)shrineModel('ObjCaveRock',v,0,0,.91,.26,.81,-.19,1,0xa97549)
 }
 const bend=.123*(i%2?-1:1);
 const stalk=shrineModel('WoodFenceSingle',v,bend,.62,.2,1.44,.2,-.19,0,0xa9ff6e,0x185400);
 stalk.rotation.x=-1.05;stalk.rotation.z=bend*1.53;
 for(const side of [-1,1]){
  const o=shrineModel('LotusLeaf',v,side*.28,-.04,.64,.18,.81,.24,side*.46,0xa8ff64,0x256410);
  o.rotation.x=.56+.2*sin(i+side);o.rotation.z=side*.28;o.position.z+=side*bend*1.73
 }
 return v
}
function belariHut(){
 // Mushroom cluster on the north bank of the tiny hollow log.
 for(const [x,z,w] of [[19.5,49.19,1.17],[18.54,49.44,.63],[20.41,49.42,.61]]){
  const cap=roadModel('ItemSleepyMushroom',x,z,w,.92*w,w);
  villageCap(cap,'.84,.12,.17')
 }
 for(const z of [50.94,52.07]){
  roadModel('WoodFenceSingle',21,z,.65,4.12,.65,-.08).rotation.z=-pi/2;
  for(let i=0;i<4;i++)roadModel('ShrineIvy',21.47+i,z,.88,.28,.52,.21,i)
 }
 roadModel('ObjClosedDoor',19.5,49.55,.47,.42,.17,.01);
 roadModel('PanelUpstairs',19.5,49.75,.65,.08,.28,.009)
}
