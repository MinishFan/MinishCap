'use strict';
// Share one leaf material per tint, so trunks, normals, occlusion and the
// original palette are untouched when another room uses the same tree.
const groveLeaves=new WeakMap();
function shadeCrown(tree,palette){
 const leaf=tree.children.find(m=>m.userData.albedo==='MI_Tree_01_alb'||m.userData.albedo==='MI_RiverTree_02_alb');
 if(!leaf)return;
 const source=leaf.material;
 let shades=groveLeaves.get(source);
 if(!shades)groveLeaves.set(source,shades=new Map());
 if(!shades.has(palette)){
  const [r,g,b]=palette;
  const mat=source.clone();
  mat.color.setRGB(r*source.color.r,g*source.color.g,b*source.color.b);
  shades.set(palette,mat)
 }
 leaf.material=shades.get(palette)
}
const groveTints={
 jade:[1,1.18,3.05], spring:[2,1.53,.61],
 fern:[.31,.84,1.7], honey:[1.68,.94,.62], moss:[.68,.78,1]
};
const natureVariation=i=>{const f=Math.sin(14.98*i+83.72)*2519;return f-Math.floor(f)};
// Thin wildflowers at their existing tiles. Offset the seed so the
// selection stays independent of the flower's size and colour.
const wildflowerAt=i=>natureVariation(i+1)<.45;
// Reference coordinates are in 16px metatiles. Index by both layer and area:
// the house, town, hills and woods banks reuse numbers for different art.
function buildNature(id){
 const town=id==='town'||id==='returnTown',woods=id==='woods';
 if(!town&&!woods&&!['field','north','east','center','south','trilby','ranch','wilds','westernWood','woodSouth','woodCenter','lake'].includes(id))return;
 const shady=woods||id==='westernWood'||id==='woodSouth'||id==='woodCenter'||id==='lake';
 const tint=woods?groveTints.jade:shady?groveTints.fern:id==='ranch'?groveTints.honey:
  id==='field'||id==='north'?groveTints.spring:groveTints.moss;
 // Neighbouring crowns and blooms share the same broad patches on every
 // visit. Use the tile index for finer variation without consuming game RNG.
 const grove=(x,z)=>Math.sin(x*.48+z*.22)+Math.sin(z*.61-x*.16);
 const words=s=>new Uint16Array(raw64(s));
 const b=words(terrain.bottom.tiles),top=words(terrain.top.tiles),types=typeof landTypes==='undefined'?words(terrain.bottom.types):landTypes;
 const bases=[];
 const carlov=id==='returnTown'&&townRoute.active()&&townRoute.carlovDoor;
 const flowers=new Set([265,280,281,282,313,314,315]);
 const planters=new Set([1694,1709,1710,1940,1941,1956,1957,1972,1973,1988,1989,708,709,710,724,725,726]);
 const rails=new Set([132,148,149,150]);
 const posts=new Set([117,118,165,166,853,869,885,832,836]);
 const castleRails=new Set([949,963,964,965,968,969,972,973,974,975]);
 const castlePosts=new Set([970,971,967,951,962]);
 // A few cuttable ranch tiles share their centres with actors. The grass
 // remains part of the same metatile when the guard leaves or the cows turn.
 const offsets=new Map();
 if(id==='ranch'){
  for(const e of wildROM.entities.ranch)if(e.kind==='npc'&&e.subtype===49)
   offsets.set((e.y>>4)*W+(e.x>>4),[.31,0]);
  if(stage===20&&!dungeon.jar)for(const e of sanctuaryROM.repairs.ranch)if(e.subtype===8)
   offsets.set((e.y>>4)*W+(e.x>>4),[.31,-.29])
 }
 function put(key,x,z,width,y=0,turn=0,height){
  const obj=asset(key,active,x,z,-width,y);
  obj.rotation.y=turn;
  if(height)obj.scale.y=height/cache[key].size.y;
  return obj
 }
 // The single-post mesh includes its round wood-grain end. Rotate that
 // same model around its base for the rails and firewood.
 function timber(x,z,y,width,length,across){
  const o=put('WoodFenceSingle',x,z,width,y,0,length);
  if(across)o.rotation.z=-Math.PI/2;
  else o.rotation.x=Math.PI/2
 }
 function flower(x,z,size,n,y=.048){
  put(n%3?'FieldFlower1':'FieldFlower3',x,z,size,y,(n%11)*.69)
 }
 // Only existing ground-level flower plots. Keep the low walkable flowers
 // distinct from tall grass, loose loot and town planters.
 function meadow(x,z,size,n){
  if(!wildflowerAt(n))return;
  const patch=grove(x,z),s=natureVariation(n),angle=n*2.39996;
  const orange=!shady&&patch>(id==='ranch'?0:.59)&&s>.22&&library.LivelyFlowersFl17_01;
  const key=orange?'LivelyFlowersFl17_01':patch+s*.68<(shady?.55:-.32)?'FieldFlower3':'FieldFlower1';
  put(key,x,z,size*(.82+.25*s),orange?.012:.035,angle,orange?.18+.08*s:.09+.05*s)
 }
 // Metatiles 145 and 801 sit in the second row, second column of
 // their 4 by 4 canopy. Cropped trees share neighboring corner tiles.
 function tree(x,z,seed){
  if(id==='wilds')return; // This bank uses 145 and 161 for the high walkways.
  // The canopy anchor sits one row behind the hollow tree entrance.
  if(carlov&&x===carlov.x/16&&Math.floor(z)+1===(carlov.y>>4))return;
  // The Kinstone landmark gets its split trunk from populateCrenelTree.
  if(typeof fusionRewards!=='undefined'&&fusionRewards.tree(room,x,z))return;
  if(id==='field'&&typeof onCrenelRoad==='function'&&onCrenelRoad(id)&&
     x===crenelROM.fusionTree.x/16&&Math.floor(z)+1===Math.floor(crenelROM.fusionTree.y/16))return;
  if(bases.some(a=>Math.abs(a[0]-x)<1.9&&Math.abs(a[1]-z)<1.9))return;
  bases.push([x,z]);
  // The field's tiered canopy shares Tree2's leaf and bark textures.
  const key=woods||id==='field'||id==='north'?'Tree2':'RiverTree';
  const w=(town?3.77:woods?3.68:3.58)+.06*(seed%4);
  const patch=grove(x,z);
  const h=town?2.72:(woods?2.91:2.72)+.16*patch+.35*(natureVariation(seed)-.5);
  const crown=put(key,x,z,w,-.05,(seed%13)*.483,h);
  if(!town&&patch>.1)shadeCrown(crown,tint)
 }
 for(let i=0;i<b.length;i++){
  const x=i%W,z=Math.floor(i/W),t=top[i];
  if(town?t===801:t===145||woods&&t===157)tree(x+1,z+1.53,i)
 }
 for(let i=0;i<b.length;i++){
  const x=i%W,z=Math.floor(i/W),t=top[i];
  if(!town){
   // Several crowns are cut by the top or side edge, or interlocked with another tree.
   if(t===146&&(!x||top[i-1]!==145))tree(x,z+1.53,i);
   if(t===161&&z===0)tree(x+1,z+.53,i);
   if(woods){
    if(t===158&&x===0)tree(0,z+1.53,i);
    if(t===228)tree(x+1,z+.53,i);
    if(t===173&&z===0)tree(x+1,z+.53,i)
   }
  }
 }
 for(let i=0;i<b.length;i++){
  const x=i%W+.5,z=Math.floor(i/W)+.5,m=b[i],kind=types[i],rot=i%9*.698;
  if(woods&&kind===365){
   if(x<1||types[i-1]!==365){
    let n=1;
    while(x+n<W&&types[i+n]===365)n++;
    timber(x-.48,z,.135,.38,n-.04,true);
    for(const dx of [.09,n-.48])timber(x-.5+dx,z,.135,.43,.21,true);
    if(n>=2)put('LAGrassSingle',x+n*.46,z-.16,.44,.21,rot,.16)
   }
   continue
  }
  if(kind===63||kind===78||kind===372){
   // One source collision cell per plant. The batcher removes only
   // these instance matrices when cutNearby clears that grid index.
   const obj=kind===372?put('LATrunk',x,z,.88,-.04,rot,.91)
                        :put('LAGrassSingle',x,z,kind===78?.94:1.04,-.033,rot,kind===78?.58:.73);
   if(kind===372)put('LAGrassSingle',x,z,.71,.58,rot,.4).userData.cutIndex=i;
   if(groundCodes[i]===29)obj.userData.cutIndex=i;
   continue
  }
  // The two loose rocks in front of the Fairy Fountain share the
  // type-85 collision with the cuttable posts north of the bridge.
  if(id==='trilby'&&kind===85&&(z!==44.5||x!==24.5&&x!==26.5)){
   put('WoodFenceSingle',x,z,.88,-.04,rot,.91).userData.cutIndex=i;
   continue
  }
  if(kind===375||kind===90||id==='trilby'&&kind===85){
   // A saved detonation has already replaced this rock's collision tile.
   if(kind===375&&typeof landTypes!=='undefined'&&landTypes[i]!==375)continue;
   const obj=put('ObjRock',x,z,.96,-.065,rot,.8);
   registerRock(i,obj);
   continue
  }
  if(kind===396){
   portalArt.stump(x,z+.5);
   continue
  }
  if((id==='field'||id==='north'||id==='ranch')&&m===1421&&kind===427){
   // TreeHidingPortal, before a Pegasus Boots impact changes the grid.
   const tree=put('Tree2',x,z,4.35,-.06,.02,3.54);
   if(id!=='north'||room==='castleNorth')portalArt.hidePortal(tree)
   continue
  }
  if(id==='north'&&kind===888){
   // The socket is solid even on the first trip, before the lever works.
   const lever=things.fieldLever=shrineProp('lever',x,z,{w:.91,d:.73,h:.87,turn:pi/2});
   lever.userData.animatedPanel=lever.userData.bridge=true;
   continue
  }
  if(kind===374){registerSign(put('ObjSignboard',x,z,1.02,-.05));continue}
  if(kind===353){
   const offset=offsets.get(i);
   const blade=offset?put('LAGrassSingle',x+offset[0],z+offset[1],.36,-.024,0,.18):
    put('LAGrassSingle',x,z,.93,-.024,rot,.31);
   if(groundCodes[i]===95)blade.userData.cutIndex=i;
   continue
  }
  if(town){
   if(m===222){
    put('LACanopy',x+.5,z+.5,1.97,-.08,rot,1.18);
    flower(x+.54,z+.43,1.04,i,1.09)
   }else if(planters.has(m)&&kind===112){
    if(id==='town'&&m===1709&&townBelfry.lamp(x,z))continue;
    put('ObjHousePot',x,z,.72,-.03,rot,.63);
    put('LAGrassSingle',x,z,.9,.42,rot,.38);
    flower(x,z,.92,i,.736)
   }else if(kind===1067&&m===2004){
    flower(x,z,.86,i)
   }
   continue
  }
  // Keep the entire paddock and lakeside rail runs together, including
  // half-width posts on the same row as a building or a stair.
  if((id==='ranch'||id==='lake')&&wildArt.fenceCell(id,kind,m))continue;
  if(kind===112&&m>=129&&m<=131){
   registerRock(i,put('ObjRock',x,z,.92,-.055,rot,.65))
  }else if(kind===112&&rails.has(m)){
   put('WoodFence',x,z,.98,-.055,0,.88);
   timber(x-.51,z+.09,.48,.13,1.02,true)
  }else if((kind===992||kind===993)&&posts.has(m)||woods&&(kind===1005||kind===1006)){
   // The posts beside Syrup's garden continue along the cliff face.
   const px=x+(kind===993?-.22:.22);
   put('WoodFenceSingle',px,z,.46,-.05,0,.91);
   timber(px,z-.5,.44,.13,1,false)
  }else if(woods&&(kind>=1007&&kind<=1010||kind===972||kind===929)){
   // The landing posts and west bridge ends fill just one quadrant.
   // The two isolated corners farther north belong to the rocky bank.
   const c=groundCodes[i],px=x+(c===1||c===4?.25:-.25),pz=z+(c<=2?.25:-.25);
   if(m===210||m===226)put('ObjCaveRock',px,pz,.47,-.07,rot,.46);
   else{
    const bridge=m===885||m===917;
    put('WoodFenceSingle',px,pz,bridge?.25:.38,-.1,0,.76);
    if(bridge)timber(px,pz,.43,.14,.42,true)
   }
  }else if(woods&&kind===371){
   // Low foliage covers Minish Village. Leave the west log opening
   // and the north and south trail entrances outside the leaves.
   if(entrances.cut(x,z)>.5)continue;
   const bush=put('LACanopy',x,z,1.09,-.06,0,.59+.18*natureVariation(i));
   bush.scale.z=1/cache.LACanopy.size.z
  }else if(woods&&(kind===123||kind===124)){
   // Only the middle eight pixels are open to Minish Link under the
   // trees. Mark both mouths with low timbers on the outer strips.
   const pz=z+(kind===123?-.24:.24);
   for(const dx of [-.38,.38])put('WoodFenceSingle',x+dx,pz,.22,-.03,0,.58);
   timber(x-.47,pz,.56,.19,.94,true)
  }else if(id==='north'&&kind===112&&castleRails.has(m)){
   // Two rails are replaced by registered bombable rocks on return.
   // Keep the fence only for visits with no ordinary field roster.
   if(room==='castleNorth'&&dungeon.jar&&(!dungeon.sanctuary?.door||dungeon.wild?.reunion)&&
      z===17.5&&(x===16.5||x===17.5))continue;
   put('WoodFence',x,z,.97,-.04,0,.97);
   timber(x-.49,z,.55,.13,.98,true)
  }else if(id==='north'&&castlePosts.has(m)&&(kind===992||kind===993)){
   const px=x+(kind===992?.22:-.22);
   put('WoodFenceSingle',px,z,.46,-.04,0,.97);
   timber(px,z-.5,.55,.13,1,false)
  }else if(!woods&&kind===9&&flowers.has(m)){
   meadow(x,z,.81,i)
  }else if(id==='field'&&kind===9&&[740,755,756,854,855,856,870,871,872,886,887,888].includes(m)){
   meadow(x,z,.63,i)
  }else if(woods&&kind===9&&[307,308,321,322,323,324,338,339].includes(m)){
   meadow(x,z,.6,i)
  }
 }
 if(typeof outdoorBorders!=='undefined')outdoorBorders.decorate(id,types,b,{put,timber,flower,planters});
 if(woods){
  // Low-growing vegetation belongs to the bank, not the sword-cut batch.
  // Leave the entire bridge mouth and both sides of each hollow log clear.
  if(typeof forestBankMask==='function'){
   const banks=forestBankMask(types,b);
   const accent=(key,x,z,w,h,ang,y)=>{
    if(!library[key])return;
    const o=put(key,x,z,w,y,ang,h);
    o.scale.z=w/cache[key].size.z
   };
   for(let i=0;i<banks.length;i++){
    if(!banks[i])continue;
    const x=i%W,z=Math.floor(i/W);
    const open=(dx,dz)=>x+dx>=0&&x+dx<W&&z+dz>=0&&z+dz<H&&!banks[i+dx+dz*W];
    const dx=Number(open(1,0))-Number(open(-1,0)),dz=Number(open(0,1))-Number(open(0,-1));
    if(!dx&&!dz)continue;
    const seed=Math.sin(14.98*x+83.72*z)*2519,s=seed-Math.floor(seed);
    if((x===1||x===2)&&z===58)continue;
    const u=x+.5+.14*dx-.2*(s-.5)*dz,v=z+.5+.14*dz+.2*(s-.5)*dx;
    const h=forestBankRise(u,v);
    if(s<.18){
     accent('ObjCaveRock',u,v,.56+.97*s,.38+.6*s,seed,h-.21);
     accent('ObjCaveRock',u+.25*dz-.11*dx,v-.23*dx-.1*dz,.32,.26,seed+.8,h-.13)
    }else if(s<.42){
     accent('LACanopy',u-.13*dx,v-.13*dz,.85+1.12*s,.45+.6*s,seed,h-.23)
    }else if(s<.63){
     // Keep the taller blue blooms back from the lip of the high bank.
     if(s>.58&&grove(x,z)>.25&&library.LivelyFlowersFl17_03)
      put('LivelyFlowersFl17_03',u-.1*dx,v-.1*dz,.42,h-.04,seed,.71);
     else{
      accent('LAGrassSingle',u,v,.5,.31,seed,h-.09);
      if(wildflowerAt(i))flower(u-.25*dz,v+.24*dx,.39,i,h+.03)
     }
    }else if(s<.88){
     accent('ShrineIvy',u,v,.73,.32,seed,h-.12)
    }
   }
   // A small group of mushrooms marks the turn from the ford to the bridge.
   for(const [x,z,w] of [[1.72,57.98,.59],[1.99,58.23,.38],[1.55,58.31,.29]]){
    accent('ItemSleepyMushroom',x,z,w,w*.86,z,forestBankRise(x,z)-.06)
   }
  }
  // The Forest Minish route runs under a fallen trunk through tiles
  // 824..828. Keep the centre line clear for the ROM's hidden travel.
  for(const [i,tile] of b.entries()){
   if(tile!==824)continue;
   const length=b.indexOf(828,i)-i+1;
   if(length<2||length>6)continue;
   const x=i%W,z=Math.floor(i/W)+.5;
   timber(x+.22,z,.42,1.08,length-.44,true);
   for(const dx of [.19,length-.47])timber(x+dx,z,.42,1.17,.29,true);
   for(const dx of [1.12,length*.61,length*.71])put('LAGrassSingle',x+dx,z,.46,.88,dx,.25)
  }
  // The short log at the landing and the canopy surrounding the path.
  timber(34.03,60.5,.34,.92,1.94,true);
  for(const x of [27.5,28.5,30.5,31.5]){
   put('LACanopy',x,55.8,1.82,.38,x,1.36);
   put('LAGrassSingle',x,56.9,1.36,.06,x,1.13)
  }
  for(const x of [28.85,30.15])put('LATrunk',x,56.2,.41,0,0,1.05);
  timber(28.7,56.2,1.14,.47,1.6,true);
  for(const x of [24,26,28,30,32])put('LACanopy',x,48.5,3.12,.06,x,2.52);
  for(const x of [27.82,29.18])put('ObjRock',x,41.99,1.27,0,x,1.59);
  // Three weathered stones bridge the narrow passage, with a clear tunnel below.
  for(const [x,y,z,angle] of [[27.91,1.18,42,.35],[29.02,1.14,41.98,-.21],[28.48,1.36,41.92,.1]]){
   const cap=put('ObjRock',x,z,1.31,y,angle,.72);
   cap.rotation.z=angle*.48;
   put('LAGrassSingle',x,z-.05,.62,y+.54,angle,.28)
  }
 }
 if(id==='field'){
  const logs=b.indexOf(798);
  if(logs!==-1){
   const x=logs%W+.5,z=Math.floor(logs/W)-.2;
   for(let j=0;j<3;j++)timber(x+(j-1)*.52,z,.23,.55,1.7-j*.08,false);
   for(let j=0;j<2;j++)timber(x+(j-.5)*.52,z-.05,.65,.56,1.65-j*.1,false);
   put('WoodFenceSingle',x+2,z+.32,.64,-.03,.22,.52)
  }
 }
}
