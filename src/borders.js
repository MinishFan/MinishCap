'use strict';
// Visual layer only. Read the active collision layer *after* saved tile
// changes, including the work sites, the hollow tree and the town fence.
const outdoorBorders=(()=>{
 const areas=new Set(['woods','south','center','east','field','north','town','returnTown','trilby','ranch','wilds','westernWood','woodSouth','woodCenter','lake']);
 const inTown=id=>id==='town'||id==='returnTown';
 const cliff=t=>t>=428&&t<=431||t>=920&&t<=927||t>=171&&t<=176||
    t>=251&&t<=256||t>=614&&t<=619;
 const rampart=m=>m>=1297&&m<=1527&&m!==1434&&m!==1439;
 // The five-by-four Minish entrance replaces the tree's blocked cells.
 // Permanent masonry and rocks here would cover the newly exposed stump.
 function treeCell(tree,x,z){
  return tree&&abs(Math.floor(x)-(tree.x>>4))<=2&&abs(Math.floor(z)-(tree.y>>4))<=1
 }
 function layout(id,types,tiles,spans){
  if(!areas.has(id))return;
  const town=inTown(id),tree=portalArt.treeRecord(id),banks=new Uint8Array(types.length);
  const ledges=new Uint8Array(4*types.length),pitch=W*2;
  const carlov=id==='returnTown'&&townRoute.active()&&townRoute.carlovDoor;
  for(let i=0;i<types.length;i++){
   const x=i%W,z=Math.floor(i/W),t=types[i],m=tiles[i],c=groundCodes[i];
   if(!c)continue;
   // The Woods use their own forest banks and log bridges. Only the
   // shrine's two low planter bases need this half-tile stonework.
   if(id==='woods'&&(t<999||t>1001))continue;
   // Both visits use the same North Field artwork. Only raise the solid
   // banks and forest floor here. Follow the solid southern lip around
   // the town exit and the river. Leave the hollow trees to their models.
   if(id==='north'){
    if(c===15&&(cliff(t)||t===427&&(m<180||z>=H-2)))banks[i]=1;
    continue
   }
   // The LA portal roots and the unrevealed Pegasus tree already span
   // these corner cells. Extra masonry would seal the Minish opening.
   if(!town&&t>=395&&t<=402||treeCell(tree,x,z))continue;
   // The Goron workers open a path through the original blocked tile.
   // Leave the scripted collision override in charge of the threshold.
   if(id==='ranch'&&t===175&&x===8&&z===53&&townFusion.done(41))continue;
   // The fitted soil panel and the continuous waterfall surface already
   // show their boundaries. Keep the banks either side of the water.
   if(t===618&&(['trilby','lake','east'].includes(id)||id==='returnTown'&&townRoute.active()))continue;
   if(t===60)continue;
   // Canopy soil and bluffs have a curved, shared crest. Foundations,
   // parapets and clipped corners instead use exact half-tile footprints.
   // The marsh diagonals are the foot of the raised walks. The layer
   // above them has its own rail masks. Only raise the solid lower bank.
   const bluff=id==='wilds'&&(t===951||t===952||t>=177&&t<=183||t>=193&&t<=199)||
    id==='ranch'&&t>=620&&t<=626||id==='lake'&&t===991;
   if(c===15&&(bluff||t===427&&m<180||!town&&cliff(t))){
    banks[i]=1;continue
   }
   // The hollow trees model the blocked roots on either side of the door.
   if(carlov&&z===(carlov.y>>4)&&Math.abs(x+.5-carlov.x/16)<1)continue;
   if(id==='field'&&z===34&&(x===57||x===58))continue;
   if(!town&&c<15){
    // Already modelled rails. Some isolated 968/969 cells are bank
    // corners, identified by the absence of a matching bridge span.
    if(t===992||t===993||spans.some(s=>x>=s.x&&x<s.r&&z>=s.z&&z<s.b))continue;
    if(id==='trilby'&&(t===976||t===977)&&
      ((x===1||x===3)&&z>=16&&z<24||(x===21||x===23)&&z>=13&&z<21))continue
   }
   let level=0;
   if(c<15)level=town?.26:t>=412&&t<=417?.12:.3;
   else if(t===427&&rampart(m))level=1.28;
   else if(town&&t===427&&m>=793&&m<=911)level=.63;
   else if(t===427||t===160||t===1105)level=.28;
   else if(town&&(t===428||cliff(t)||t===991||t===370||t===454||t===1123))level=.62;
   else if(town&&(c===15||c>=66&&c<=69||c===96||c===97)&&t!==374)level=t===112?.15:.34;
   if(!level)continue;
   // In town's type 454 alleys only the west half is masonry. Code
   // 97 leaves the eastern eight pixels open at Minish size.
   const mask=c<16?c:town&&t===454&&c===97?10:c===36&&typeof stage!=='undefined'&&stage>=28?3:15;
   for(let q=0;q<4;q++)if(mask&(8>>q)){
    ledges[(z*2+(q>>1))*pitch+2*x+(q&1)]=Math.round(level*100)
   }
  }
  return {banks,ledges,pitch,town}
 }
 function stonework({ledges,pitch,town},quad,base){
  // The classification is still one value per blocked quadrant. Round
  // the exposed ends of a connected run, never the joins between cells.
  const at=(x,z)=>x<0||x>=pitch||z<0||z>=H*2?0:ledges[z*pitch+x];
  const sample=(x,z)=>base(Math.max(0,Math.min(W-.0001,x)),Math.max(0,Math.min(H-.0001,z)));
  const normal=[[-1,0],[0,1],[1,0],[0,-1]];
  const arc=Array.from({length:5},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
  for(let i=0;i<ledges.length;i++){
   const level=ledges[i];if(!level)continue;
   const u=i%pitch,v=Math.floor(i/pitch),x=u*.5,z=v*.5,h=level/100;
   const exposed=normal.map(([a,b])=>at(u+a,v+b)<level);
   const tall=h>.5,stone=town||tall,R=tall?.189:.174;
   const tone=stone?0xa9beed:0xd9d49b,cap=stone?0xfff7e9:0xbed486;
   const corners=normal.map(([a,b],k)=>{
    const prev=(k+3)%4,[c,d]=normal[prev];
    const X=x+(a+c+1)*.25,Z=z+(b+d+1)*.25;
    if(exposed[prev]&&exposed[k]){
     // All vertical courses use concentric radii. Contacts with a
     // straight wall are tangent at both ends of the quarter-circle.
     return arc.map(([s,t])=>[X-R*(a+c),Z-R*(b+d),a*t+c*s,b*t+d*s,R])
    }
    const cut=at(u+a+c,v+b+d)<level;
    let dx=exposed[k]?a:0,dz=exposed[k]?b:0;
    if(exposed[prev]){dx=c;dz=d}
    if(Number(cut)+Number(exposed[k])+Number(exposed[prev])===1){
     // Three filled quadrants share a single inset intersection.
     dx=a*(exposed[prev]?-1:1)+c*(exposed[k]?-1:1);
     dz=b*(exposed[prev]?-1:1)+d*(exposed[k]?-1:1)
    }
    return [[X,Z,dx,dz,0]]
   });
   const ring=(y,inset)=>corners.map(points=>points.map(([X,Z,a,b,r])=>{
    const U=X+a*(r-inset),V=Z+b*(r-inset);
    return [U,sample(U,V)+y,V]
   }));
   const shift=(u+v*2)%4,tint=(stone?(tall?1.82:1.55):1.24)+.09*Math.sin(((u+v*2)>>2)*27+v*18);
   function cover(points){
    const uv=points.flatMap(([X,,Z])=>stone?
     [.15+(shift+(X-x)*2)*.174,.006+(Z-z)*.232]:[X/3,Z/3]);
    quad(stone?'masonry':'grass',...points,uv,cap,[tint,tint,tint,tint])
   }
   const head=ring(h,tall?.082:.057);
   cover(head.map(p=>p[p.length>>1]));
   if(!exposed.some(Boolean))continue;
   for(let k=0;k<4;k++){
    if(!exposed[k])continue;
    const a=head[k],b=head[(k+1)%4];
    if(a.length+b.length===2)continue;
    if(a.length===1)cover([a[0],b[0],b[1],b[2]]);
    else if(b.length===1)cover([b[0],a[2],a[3],a[4]]);
    else for(let j=0;j<2;j++)cover([a[2+j],a[3+j],b[1-j],b[2-j]])
   }
   let last=ring(-.12,.012);
   for(const [next,lo,hi,key] of [
    [ring(h*.68,.04),.62,1.08,'rock'],
    [ring(h*.74,.012),.58,.82,'rock'],
    [ring(h*.87,.012),1.25,1.36,'paving'],
    [ring(h*.956,.028),1.36,1.83,'paving'],[head,1.83,2.18,'paving']
   ]){
    for(let k=0;k<4;k++){
     if(!exposed[k])continue;
     const j=(k+1)%4;
     const side=o=>o[k].slice(o[k].length>>1).concat(o[j].slice(0,1+(o[j].length>>1)));
     const top=side(next),bottom=side(last);
     const face=key==='rock',u0=.15+.174*((k%2?u:v)%4);
     for(let q=1;q<top.length;q++){
      const points=[top[q-1],bottom[q-1],bottom[q],top[q]];
      const map=points.flatMap(([X,Y,Z],n)=>{
       if(!stone)return [(k%2?X:Z)/2,.79-Y*.32];
       const s=k%2?(X-x)*2:(Z-z)*2,up=n===0||n===3;
       return [u0+.174*(k<2?s:1-s),face?(up?.24:.005):(up?.987:.888)]
      });
      quad(stone?'masonry':key,...points,map,face?tone:cap,[hi,lo,lo,hi])
     }
    }
    last=next
   }
  }
 }
 function decorate(id,types,tiles,{put,timber,flower,planters}){
  if(!areas.has(id))return;
  const town=inTown(id),tree=portalArt.treeRecord(id);
  // The breakable statue seal covers open ground. Dress the exposed
  // cliff edge once, so the ivy survives the third fusion and reload.
  const openEdge=i=>groundCodes[i]!==15||id==='wilds'&&types[i]===16418;
  function fit(key,x,z,w,d,h,y,turn=0){
   const o=put(key,x,z,w,y,turn,h);
   o.scale.z=d/cache[key].size.z;
   return o
  }
  function rail(x,z){
   put('WoodFence',x,z,.98,-.055,0,.88);
   timber(x-.51,z+.09,.48,.13,1.02,true)
  }
  function boxFlowers(x,z,y,i){
   fit('ObjHousePot',x,z,.57,.53,.53,y,i);
   put('LAGrassSingle',x,z,.75,y+.37,i,.35);
   flower(x,z,.72,i+1,y+.59)
  }
  if(town){
   // The half-width blockers run beside the sunken entrance road.
   // Follow its grade without extending rails across the deck above.
   const mid=id==='town'?12.5:31.5;
   for(const side of [-1,1]){
    const x=mid+side*2.15;
    const levels=[51.15,52,53.5,56,57.5,59.86];
    for(let i=1;i<levels.length;i++){
     const z=levels[i-1],run=levels[i]-z,rise=groundBase(x,levels[i])-groundBase(x,z);
     for(const [w,h] of [[.155,.72],[.093,.46]]){
      const beam=put('WoodFenceSingle',x,z,w,h,0,Math.hypot(run,rise));
      beam.rotation.x=Math.atan2(run,rise)
     }
    }
    for(const z of [51.19,53.35,55.5,57.65,59.81]){
     put('WoodFenceSingle',x,z,.32,.19,0,.79);
     if(z===51.19||z===59.81)boxFlowers(x,z,.9,Math.floor(x))
    }
   }
  }
  // A clipped edge can end in an open floor tile. Put its rail in
  // the outer .15 margin tested by valid(), clear of all map transfers.
  const road=typeof onCrenelRoad==='function'&&onCrenelRoad(id);
  const sibling=road&&typeof fuserRooms!=='undefined'&&fuserRooms.siblingRecord(id);
  function boundary(side,from=0,to=side==='W'||side==='E'?H:W){
   const along=side==='N'||side==='S';
   const index=n=>along?(side==='N'?0:H-1)*W+n:n*W+(side==='W'?0:W-1);
   const p=n=>along?[n,side==='N'?.056:H-.056]:[side==='W'?.056:W-.056,n];
   const floor=n=>n>=from&&n<to&&([0,34].includes(groundCodes[index(n)])||
    town&&!along&&[83,85,90,95].includes(groundCodes[index(n)])||
    id==='lake'&&side==='E'&&types[index(n)]===1070);
   for(let n=from;n<to;n++){
    if(!floor(n))continue;
    const [x,z]=p(n);
    const post=k=>put('WoodFenceSingle',...p(k),.18,-.045,0,.78);
    timber(x,z,.49,.108,1,along);
    if(!floor(n-1)||n%2===0)post(n+.08);
    if(!floor(n+1))post(n+.92)
   }
  }
  switch(id){
   // The ranch's eastern roads and both western paths have transfers.
   // Its two north roads and the outer east shore at the lake do not.
   case 'ranch':
    boundary('N');
    if(!road){boundary('E');boundary('W',H/2)}
    break;
   case 'lake':boundary('E');break;
   case 'town':boundary('E');boundary('W');break;
   case 'returnTown':
    // The reunion opens the eastern road to Lon Lon Ranch. The west
    // guard and his gate already own the route to Trilby on the return.
    if(!dungeon.wild?.reunion)boundary('E');
    if(!road)boundary('W');else boundary('N');break;
   case 'field':boundary('W');break;
   case 'east':if(!road)boundary('W');break;
   case 'center':boundary('E');break;
   case 'trilby':boundary('N');boundary('S');boundary('E',0,H/2);break
  }
  for(let i=0;i<types.length;i++){
   const t=types[i],m=tiles[i],c=groundCodes[i],x=i%W+.5,z=Math.floor(i/W)+.5;
   if(id==='woods'&&c!==41)continue;
   const moatCorner=id==='north'&&t>=1069&&t<=1076;
   if(id==='north'){
    if(room==='north'&&t===113){ranchCane.rim(x,z);continue}
    // The tiny passage between the two east terraces occupies local
    // pixels 8–12. Mark the shoulders and keep the opening clear.
    if(t===1063){
     for(const [dx,w] of [[-.29,.54],[.46,.27]]){
      fit('ObjCaveRock',x+dx,z,w,1.04,.69,-.046);
      fit('LACanopy',x+dx,z,w,.98,.28,.49)
     }
     continue
    }
    // Swimmers can see these obstacles above the moat. Anchor them to
    // the waterline even below the sloped shoulders of the upper field.
    if(t===112&&m>=474&&m<=491){
     fit('ObjCaveRock',x,z,.98,.91,.76+.12*Math.sin(i),-.38-groundBase(x,z),i*2.4);
     continue
    }
    if(!(c>=16&&c<=19||t===427&&m<180||cliff(t)||t===965||t===973||t===1009||t===1010||moatCorner||
     t===135&&c===41&&room==='north'))continue
   }
   // Leave the festival bell stairs, Eastern Hills stairs and ranch
   // approach open. The remaining early maps still block collision 41.
   if(c===41&&!['center','east','ranch','town'].includes(id)&&typeof stage!=='undefined'&&stage<28){
    for(const dir of [-1,1])if(groundCodes[i+dir*W]!==41){
     const edge=z+dir*.39;
     for(const dx of [-.38,.38])put('WoodFenceSingle',x+dx,edge,.17,-.05,0,.66);
     timber(x-.43,edge,.41,.13,.86,true)
    }
   }
   const turn=(i*2.4)%6.28;
   if(c>=16&&c<=19){
    // SE, SW, NE, NW. Keep the centre of the trail-side triangle free.
    const dx=c%2?-.23:.23,dz=c<18?.23:-.23;
    fit('LACanopy',x+dx,z+dz,.76,.76,.54,-.055,turn);
    if(i%3===0&&(town||wildflowerAt(i)))flower(x+dx,z+dz,.48,i,.43)
   }
   if(town){
    if(t===358){
     put('LATrunk',x,z,.99,-.06,turn,.67);
     put('LAGrassSingle',x,z,.93,.42,turn,.51)
    }
    if(t===427&&[793,798,857,862].includes(m)){
     fit('LACanopy',x+.5,z+.49,1.77,1.71,.59,.56);
     for(const dx of [-.42,.12,.58])flower(x+.5+dx,z+.53,.65,i+Math.round(dx*4),1.06)
    }
    if(t===112&&!planters.has(m)){
     if(m>=714&&m<=719||m===731||m===733||m===734){
      fit('MarketTable',x,z,.99,.87,.61,.12);
      if(i%3!==0)fit(i%2?'ObjAppleRed':'ObjAppleGreen',x,z,.32,.31,.33,.72,turn)
     }else if([116,1037,1053,1069].includes(m))rail(x,z);
     else boxFlowers(x,z,.12,i)
    }else if(t===1067&&[1629,1630,1597,1598].includes(m)){
     const cz=types[i+W]===983?z+.5:z+.25;
     put('WoodFenceSingle',x,cz,.22,.21,0,.76);
     fit('ObjBlueQuartz',x,cz,.45,.45,.5,.88,turn);
     flower(x,cz,.64,i,.26)
    }else if(t===1108||t===609||t===613)rail(x,z);
    else if(t===608||t===612)put('WoodFenceSingle',x+.25,z,.33,.21,0,.68);
    else if(t===992||t===993){
     const px=x+(t===992?.25:-.25);
     put('WoodFenceSingle',px,z,.31,.2,0,.74);
     timber(px,z-.5,.65,.13,1,false)
    }
    continue
   }
   if(t===16498){
    // At the ranch this special tile reserves the worker's place at
    // Goron Cave, rather than a two-tile section of wooden fence.
    if(id==='ranch'&&road&&x===8.5&&z===54.5)continue;
    if(types[i-W]===t)continue;
    for(const dx of [-.29,.29]){
     for(const dz of [-.28,1.28])put('WoodFenceSingle',x+dx,z+dz,.29,-.05,0,.95);
     timber(x+dx,z-.43,.56,.18,1.86,false)
    }
    for(let k=0;k<4;k++)timber(x-.43,z+.04+k*.31,.73,.265,.86,true)
   }else if(t===376){
    for(const dx of [-.39,.39])put('WoodFenceSingle',x+dx,z,.25,-.06,0,.97);
    for(const y of [.28,.61])timber(x-.42,z,y,.14,.84,true)
   }else if(t===112){
    if(m===98||m===1152||m===1154)rail(x,z);
    // Keep the ranch stump, and use the same low cut surface under
    // Tingle and Knuckle while they occupy a solid rock tile.
    else if(m===82&&(id==='ranch'&&x===11.5&&z===16.5||sibling&&sibling.x===x*16&&sibling.y===z*16))
     fit('WoodFenceSingle',x,z,.95,.95,.17,-.13);
    else if(m===82&&id!=='wilds'||m===128||m===911||m>=474&&m<=491){
     fit('ObjCaveRock',x,z,.98,.89,.73+.14*Math.sin(i),m>=474&&m<=491?-.37:-.07,turn);
     if(m===128&&i%2)put('ShrineIvy',x,z,.69,.49,turn,.28)
    }
   }else if(t===357||t===358||t===359||t===1063||t===1002){
    if(id==='field'&&road&&t===1002&&entrances.omit(i))continue;
    // The stone frame already surrounds the Minish opening by the pond.
    if(id==='wilds'&&t===1002&&windROM.exits.wilds.some(e=>e.to==='castorMinish'&&e.x===x*16&&e.y===z*16))continue;
    // The tiny house owns this opening and its approach on the east shelf.
    if(id==='lake'&&t===358&&tunnelROM.exits.lake.some(e=>e.to==='h32_35'&&e.x===x*16&&e.y===z*16))continue;
    put('LATrunk',x,z,.99,-.06,turn,.67);
    if(t===358)put('ItemSleepyMushroom',x,z,.8,.54,turn,.74);
    else put('LAGrassSingle',x,z,.9,.42,turn,.45)
   }else if(t===113&&(id==='east'||id==='field'||id==='ranch')){
    // On the return trip the puzzle managers own the pits and remove
    // filled boulder sockets. Only draw them here on the first visit.
    if(!road){
     if(id==='ranch'&&types[i-W]!==428)put('RanchFieldHole',x,z,1.23,.016);
     else ranchCane.rim(x,z)
    }
   }else if(t===113&&!['lake','westernWood','wilds','trilby'].includes(id)){
    // On the Wilds route these cells have their own Pacci pits or boulder sockets.
    fit('PanelDownstairs',x,z,.95,.89,.085,.014)
   }else if(id==='field'&&z===34.5&&(t===1011||t===1012)){
    // On the return visit the fusion scene supplies its own arch and thorns.
    if(!road)put('LATrunk',x+(c===5?.25:-.25),z,.54,-.05,turn,.85)
   }else if(t===1009||t===1010){
    put('WoodFenceSingle',x+(c===1?.25:-.25),z+.25,.38,-.1,turn,.76)
   }else if(c&&c<15&&(moatCorner||[929,965,968,969,972,973,1069,1070,1075,1076].includes(t))&&
     !(m>=368&&m<=452)){
    // Pebbles soften isolated shoreline corners without extending a
    // raised ledge over the walkable portions of the same metatile.
    for(let n=0;n<4;n++)if(c&(8>>n)){
     const px=x+(n%2-.5)*.5,pz=z+((n>>1)-.5)*.5;
     const rise=moatCorner ? -.38-groundBase(px,pz) : id==='north' ? -.046 : .18;
     fit('ObjCaveRock',px,pz,.51,.51,.39,rise,i)
    }
   }else if(t===1014&&treeCell(tree,x,z)){
    // Part of the standing portal tree.
    continue
   }else if(t===1014||t===1068||t===1011||t===1012){
    const partial=c<15;
    fit('ObjCaveRock',x+(partial?c===5?.25:-.25:0),z,partial?.51:1.04,.92,.79,-.08)
   }else if(t===427&&m<180||cliff(t)){
    const verge=openEdge(i+W)||openEdge(i-W)||openEdge(i-1)||openEdge(i+1);
    if(!verge||i%4===0||t!==427&&openEdge(i+W))continue;
    const h=forestBankRise(x,z)*.85;
    if((i*17)%11<4)put('ShrineIvy',x,z,.78,h-.135,turn,.26);
    else put('LAGrassSingle',x,z,.35+.21*Math.sin(turn)**2,h-.055,turn,.23);
    if(i%7===1&&wildflowerAt(i))flower(x,z,.46,i,h+.08)
   }
  }
 }
 return {layout,stonework,decorate}
})();
