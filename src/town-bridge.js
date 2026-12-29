'use strict';
// The ROM stores the north/south road in layer 1 and the east/west
// walkway in layer 2. A point at the crossing can occupy either layer.
const townBridge=(()=>{
 let mid=0,row=0,top=null,layer=1,marsh=false,types;
 const center=()=>mid;
 const current=()=>layer;
 const present=()=>!!top;
 function load(id){
  top=null;layer=1;marsh=id==='wilds';
  if(marsh){
   top=new Uint8Array(raw64(terrain.top.collision));types=new Uint16Array(raw64(terrain.top.types));return
  }
  if(id!=='town'&&id!=='returnTown')return;
  // The paired horizontal slope tiles bracket the entire crossing.
  const left=landTypes.indexOf(1112),right=landTypes.indexOf(1113);
  mid=(left%W+right%W+1)/2;row=Math.floor(left/W);
  top=new Uint8Array(raw64(terrain.top.collision))
 }
 const onSpan=(x,z)=>Math.abs(x-mid)<5.5&&z>=row-.5&&z<row+1;
 const overlaps=(x,z)=>x>=mid-2&&x<mid+2&&z>=row-.5&&z<row+1;
 const beyondRamp=x=>x<mid-4.5||x>=mid+4.5;
 // Castor Wilds also uses the top layer for cave lintels and overhangs.
 // Only planks and the open part of each diagonal edge belong to a deck.
 function plank(x,z,i){
  if(types[i]===19)return true;
  if(!(types[i]>=1097&&types[i]<=1100))return false;
  const mask=cartridge.playerMasks[(tiny?cartridge.tinyLookup:cartridge.playerLookup)[top[i]-16]];
  return !(mask[z*16&15]&(0x8000>>(x*16&15)))
 }
 function next(x,z,from=layer){
  if(marsh){
   const i=Math.floor(z)*W+Math.floor(x);
   if(landTypes[i]===784)return 2;
   return from===2&&plank(x,z,i)?2:1
  }
  if(!top||!onSpan(x,z)||beyondRamp(x))return 1;
  return overlaps(x,z)?from:2
 }
 function sync(saved){
  const {x,z}=hero.position;
  layer=next(x,z,saved??layer);
  if(!marsh||saved==null)return;
  const i=Math.floor(z)*W+Math.floor(x),t=landTypes[i];
  // The half-planks on either side of an end sit over pockets surrounded
  // by solid banks. Old Minish saves in those pockets have no ground exit.
  if(t===1085||t===1086||t===1095||t===1096){
   const end=[i-1,i+1,i-W,i+W].find(j=>landTypes[j]===784);
   if(end!=null){
    layer=2;
    if(!plank(x,z,i))placeAt(hero,(end%W)*16+8,Math.floor(end/W)*16+8);
    return
   }
  }
  // A pre-layer save can be over a solid bridge support. A legitimate
  // underpass stays below the boards even at the exact same x/z.
  if(layer===1&&plank(x,z,i)&&!valid(x,z,1))layer=2
 }
 function canStep(x,z,u,v,from=layer){
  if(!marsh){
   // A slow frame at running speed can skip the half-tile parapet.
   // Both changes of layer require the road end of an actual ramp.
   if(!top||next(u,v,from)===from)return true;
   return beyondRamp(from===1?x:u)
  }
  const i=Math.floor(z)*W+Math.floor(x),j=Math.floor(v)*W+Math.floor(u);
  if(i===j)return true;
  const a=landTypes[i],b=landTypes[j];
  // 784 is the layer switch and 942 the approach on the high terrace.
  // Minish Link can walk under a support but cannot scale it from below.
  if(from===2)return b===942||plank(u,v,j);
  if(b===784)return a===942;
  if(a===458&&b===460||a===460&&b===458)return Math.abs(i-j)===W;
  // Compare whole terraces. Interpolated cliff faces have small local
  // slopes at each individual pixel, even across a full storey.
  return high(i)===high(j)
 }
 const high=k=>wildArt.height('wilds',k%W,Math.floor(k/W))>wildArt.deckHeight*.5;
 function code(x,z,i,from){
  // Include the blocked rows bordering the parapets when testing a
  // step off the deck. Change maps only after an accepted movement.
  if(marsh){
   // Layer transitions are at the ends. Stay on layer one when crossing
   // below a diagonal span. The top has its own diagonal edge masks.
   if(from===2)return types[i]?top[i]:15;
   return groundCodes[i]
  }
  if(top&&from===2&&!beyondRamp(x)&&z>=row-2&&z<row+2)return top[i];
  return groundCodes[i]
 }
 // Keep the viaduct tall enough for Link and Zelda to pass underneath.
 // The road dips at the two light-grade strips (365, 1120, 1121).
 function road(x,z){
  return -1.05*Math.max(0,Math.min(1,(z-row+2)/1.5,(row+3.5-z)/1.5,5-2*Math.abs(x-mid)))
 }
 function rise(dx){
  return 1.53*Math.max(0,Math.min(1,(5.5-Math.abs(dx))/3.3))
 }
 // The layer-2 cat sits on the north parapet just beyond the playable boards.
 function perch(x){return rise(x-mid)+.47}
 function height(x,z,y,from=layer){
  if(marsh)return from===2&&plank(x,z,Math.floor(z)*W+Math.floor(x))?wildArt.deckHeight:y;
  return top&&onSpan(x,z)&&(!overlaps(x,z)||from===2)?rise(x-mid):y
 }
 // A tap on the visible planks should choose the upper route even if
 // Link is currently in the tunnel. Both paths remain in the BFS.
 function pick(ray){
  if(!top)return;
  const p=new V(),plane=new T.Plane(new V(0,1,0),0);
  if(marsh){
   plane.constant=-wildArt.deckHeight;
   if(!ray.intersectPlane(plane,p)||p.x<0||p.z<0||p.x>=W||p.z>=H)return;
   const i=Math.floor(p.z)*W+Math.floor(p.x);
   if(plank(p.x,p.z,i)){p.bridgeLayer=2;return p}
   return
  }
  ray.intersectPlane(plane,p);
  plane.constant=-rise(p.x-mid);
  ray.intersectPlane(plane,p);
  if(onSpan(p.x,p.z)){
   p.bridgeLayer=next(p.x,p.z,2);
   return p
  }
 }
 const shapes=new Map();
 function profile(o,name,adjust){
  if(!shapes.has(name)){
   const g=o.geometry.clone(),p=g.attributes.position;
   for(let i=0;i<p.count;i++)p.setXYZ(i,...adjust(p.getX(i),p.getY(i),p.getZ(i)));
   g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();shapes.set(name,g)
  }
  o.geometry=shapes.get(name);o.name='Town bridge '+name
 }
 function art(){
  const bridge=group(active,mid,0,row+.25);bridge.userData.bridge=true;
  const deck=asset('ObjHookBridge',bridge);deck.scale.setScalar(1);
  // Tilt each complete LA plank along its original long axis. Leave
  // off the hookshot mechanism and its remote anchor at the far end.
  for(const plank of deck.children){
   if(!plank.name.startsWith('bridge_')){plank.visible=false;continue}
   profile(plank,plank.name,(x,y,z)=>{
    const u=(z-.17)*11/6.84;
    return [u,rise(u)+(y-.25)*1.6+.012,-x*1.67]
   });
   shrineTint(plank,0xffefd2,0x79501e)
  }
  const put=(key,x,z,w,h,d,y,tint,glow=0)=>shrineModel(key,bridge,x,z,w,h,d,y,0,tint,glow);
  const timber=(x,z,u,v,width,col,light)=>{
   const h=rise(x)+v,k=rise(u)+v;
   const bar=put('WoodFenceSingle',x,z,width,Math.hypot(u-x,k-h),width,h,col,light);
   bar.rotation.z=Math.atan2(k-h,u-x)-pi/2
  };
  for(const side of [-1,1]){
   const wing=asset('StoneWall',bridge);
   wing.scale.setScalar(1);
   const size=cache.StoneWall.size;
   profile(wing.children[0],'wing '+side,(x,y,z)=>{
    const u=side*3.35+x*2.59/size.x;
    return [u,-1.18+(rise(u)+1.08)*y/size.y,z*2.06/size.z]
   });
   shrineTint(wing.children[0],0xffedc4,0x63442c);
   for(const z of [-.923,.923]){
    const pier=put('StonePillar',side*2.43,z,.81,2.29,.79,-1.16,0xfff3da,0x503320);
    pier.rotation.y=side*pi/2
   }
  }
  // Paired girders close the gaps beneath the boards. The straight
  // approach segments and crown share their endpoints with the deck.
  for(const side of [-1,1]){
   const z=side*.943;
   for(const [x,u] of [[-5.49,-2.2],[-2.2,2.2],[2.2,5.49]]){
    timber(x,z,u,-.14,.28,0xeeae7a,0x301005);
    timber(x,z,u,.16,.128,0xffedaf,0x5c300e);
    timber(x,z,u,.4,.177,0xffe6ba,0x653913)
   }
   for(const x of [-5.37,-3.78,-2.2,0,2.2,3.78,5.37]){
    const h=rise(x);
    put('WoodFenceSingle',x,z,.257,.784,.257,h-.2,0xe39c71,0x26130a);
    put('WoodFenceSingle',x,z,.267,.096,.267,h+.477,0xffde81,0x9b5715)
   }
  }
  if(room==='returnTown'){
   const cat=townRoomsData.street.residents.find(e=>e.subtype===44&&e.type===5&&e.layer===2);
   const x=cat.x/16,z=cat.y/16,h=perch(x);
   // Extend the LA bridge support into the blocked planter beside the
   // north rail. Its front stays short of the half-tile walking lane.
   put('StonePillar',x-mid,z-row-.25,.90,h+.16,.90,-.16,0xfff3da,0x503320)
  }
  // The festival layer adds a garland along the southern fascia.
  const badge=put('WoodFenceSingle',0,1.005,.85,.155,.52,1.385,0xffdf8d,0x844216);
  badge.rotation.x=pi/2;
  if(room==='town'){
   const colors=[0xee442f,0x358cdf,0x57b256,0xffc749];
   for(let i=-13;i<=13;i++){
    if(Math.abs(i)<2)continue;
    const x=i*.346,h=rise(x)-.27-.057*cos(x*3.1),color=colors[(i+13)%4];
    put('ObjBlueQuartz',x,1.034,.163,.238,.163,h,i,color,color)
   }
  }
 }
 return {load,current,present,center,next,code,sync,canStep,road,height,perch,pick,art}
})();
