'use strict';
// Preserve the post-Fire-Element maps separately from the prologue. Only
// scenes which share an identical floor plan reuse the old room builders.
const sanctuaryArt=(()=>{
 const shared={castleNorth:'north',castleGarden:'court',castleThrone:'council',castleGuest:'guest'};
 const deck=.92,clamp=x=>Math.max(0,Math.min(1,x));
 const wallTypes=new Set([916,920,921,922,923,924,925,926,927,949,953,956]);
 const stairTypes=new Set([135,136,1118,1119,1297,1298]);
 const linear=(r,g,b)=>new T.Color().setRGB(r,g,b);
 const hues=new Map();
 let layout,open,raised,stone,court,hall,altar,castle,stageArt;
 let anim=[],wallSpans=[],pulse=0;
 function height(x,z){
  if(x<0||x>=W||z<0||z>=H)return 0;
  const i=(z|0)*W+(x|0);
  if(stairTypes.has(landTypes[i])){
   if(layout==='stainedGlass')return deck*clamp((z-12)/2);
   const foot=altar?28:z>=19?21:13;
   return deck*clamp((foot-z)/2)
  }
  return raised?.[i]?deck:0
 }
 function prepare(id){
  layout=id;
  court=id==='sanctuaryGate';hall=id==='sanctuaryHall';
  altar=id==='sanctuary'||id==='stainedGlass';castle=!court&&!hall&&!altar;
  const upper=sanctuary.layers[2].types;
  open=Uint8Array.from(landTypes,(t,i)=>{
   const z=i/W|0,x=i%W;
   if(court&&x===8&&z===3||hall&&z>30&&z<=33&&x>=11&&x<=13)return 1;
   // The south transfer crosses the centre of the type 949 wall.
   // Match sanctuary.valid without raising the lower landing.
   if(id==='stainedGlass'&&x===9&&z>=19)return 1;
   if(id==='castleCellar'&&z===28&&x===17)return 1;
   if(wallTypes.has(t)||t===991)return 0;
   if(t===784)return +(altar&&upper[i]!==0);
   if(id==='castleEntry'&&z>=33&&(x<12||x>14))return 0;
   return 1
  });
  raised=Uint8Array.from(landTypes,(t,i)=>{
   if(!open[i])return 0;
   const z=i/W|0,x=i%W;
   if(id==='castleEntry')return +(z<11||z<19&&(x<9||x>=18));
   return +(altar&&t===784)
  });
  if(castle&&id!=='ezloMemory'){
   // The map also has isolated floor fragments behind the castle walls.
   // Building a parapet around each makes detached towers in the void.
   // Trace the connected floor from the north aisle for scenery only,
   // after taking the original height sample for every tile.
   const seen=new Uint8Array(open.length),stack=[5*W+(W>>1)];
   while(stack.length){
    const i=stack.pop();
    if(!open[i]||seen[i])continue;
    seen[i]=1;
    if(i%W)stack.push(i-1);
    if(i%W<W-1)stack.push(i+1);
    stack.push(i-W,i+W)
   }
   open=seen
  }
 }
 function carpet(x,z){
  if(layout==='castleEntry')return x>=12&&x<15&&(z>=4&&z<10||z>=14&&z<27)||x>=5&&x<22&&z>=21&&z<23;
  if(layout==='castleCellar')return x>=3&&x<32&&z>=3&&z<33&&(x<6||x>=29||z<6||z>=31)||
   x>=14&&x<21&&z>=31&&z<42;
  if(layout==='castleHall')return x>=4&&x<27&&z>=3&&z<30&&(x<6||x>=25||z>=4&&z<7||z>=26&&z<29||x>=14&&x<17);
  return false
 }
 // The window and the four pedestal positions stay fixed through all
 // three visits. Bake their reflected colours into the LA stone at room
 // load so the glow never adds lights or masks the active panel lamps.
 function reflections(){
  const glass=layout==='stainedGlass',light=new T.Color();
  const colours=[linear(.64,4.7,2.65),linear(5.3,1.58,1.72),linear(.58,3.8,11),linear(3.1,1.77,9.3)];
  const crystal=linear(.61,2.38,6.1);
  const {color,position}=land.getObjectByName('Terrain altarStone').geometry.attributes;
  for(let j=0;j<position.count;j++){
   const y=position.getY(j);
   if(y!==0&&abs(y-deck)>.0001)continue;
   const x=position.getX(j),z=position.getZ(j);
   light.fromBufferAttribute(color,j);
   if(hall){
    const distance=Math.min(abs(z-8),abs(z-14),abs(z-21),abs(z-27));
    const pool=clamp(1-((abs(x-12.5)-3.5)**2+distance*distance)/10);
    light.lerp(crystal,pool*pool)
   }else{
    light.multiplyScalar(glass?.73:.91);
    for(let i=0;i<4;i++){
     const u=glass?9.5+2.65*(i-1.5)-.12*(z-4):i%2?18:11;
     const v=glass?6.55:i<2?15.5:23.5;
     const amount=glass?clamp(1-((x-u)**2/4.7+(z-v)**2/24)):
      clamp(1-((x-u)**2+(z-v)**2)/10);
     if(amount>0)light.lerp(colours[i],amount*amount)
    }
   }
   color.setXYZ(j,light.r,light.g,light.b)
  }
 }
 function surfaces(id,{top,skirt,quad}){
  prepare(id);
  if(id==='ezloMemory')return reunion.surfaces({top});
  const gold=linear(3.35,2.1,1.05),ice=linear(.55,3.14,9.3),jade=linear(.066,1.42,2.12);
  const navy=linear(.52,1.15,3.8),sand=linear(2.31,2.53,4.13);
  const walk=(x,z)=>x>=0&&x<W&&z>=0&&z<H&&open[z*W+x]&&![9,112].includes(landTypes[z*W+x]);
  const drop=(x,z)=>x>=0&&x<W&&z>=0&&z<H&&!raised[z*W+x]&&!stairTypes.has(landTypes[z*W+x]);
  // A continuous contour keeps the gold thread around the entire runner
  // and lets the garden paving curve around the three circular inlays.
  function trim(x,z,y,key,color,scale,q){
   const points=crenelScenery.contour(x,z,court?walk:carpet,(u,v,h)=>[x+u,y+h,z+v],court?.48:.31);
   const center=[x+.5,y+.005,z+.5],edge=[court?.135:.088,.005],outer=[.008,.005];
   const uv=([u,,v])=>[u/scale,v/scale];
   let last=points.at(-1);
   for(const p of points){
    const a=last.vertex(edge),b=p.vertex(edge);
    const fan=[center,b,a,center];
    quad(key,...fan,fan.flatMap(uv),color,[q,q,q,q]);
    if(p.face){
     const band=[a,b,p.vertex(outer),last.vertex(outer)];
     if(court)quad('path_ceramic',...band,band.flatMap(uv),color,[q,q,q,q],[1,1,0,0]);
     else quad('altarFloor',...band,band.flatMap(uv),gold)
    }
    last=p
   }
  }
  if(altar||hall)top('altarStone',0,0,W,H,-.72,linear(.012,.036,.16),13);
  for(let i=0;i<open.length;i++){
   if(!open[i])continue;
   const x=i%W,z=i/W|0,t=landTypes[i],high=raised[i];
   const cut=stairTypes.has(t);
   const lower=id==='castleCellar'||id==='castleEntry'&&!high;
   let y=cut?-.056:high?deck:0;
   let key='altarStone',color=high?ice:linear(.084,1.21,4.45),scale=4;
   if(court){
    if(t===9||t===112){key='grass';color=0xecffb9}
    else{key='ceramic';color=linear(3.27,3.15,2.35)}
   }else if(castle){
    color=lower?navy:sand;
    if(carpet(x,z)){key='carpet';color=linear(23.8,.12,.43);scale=2.2}
   }else if(hall){
    const carpet=x>=11&&x<14&&z>=5&&z<28;
    key=carpet?'altarFloor':'altarStone';color=carpet?linear(.05,1.32,1.28):jade;
    if(carpet)scale=3
   }
   const q=.91+(((x*71+z*131)%17)/170);
   if(key==='ceramic'||key==='carpet'){
    top(court?'grass':'altarStone',x,z,x+1,z+1,y,court?0xecffb9:lower?navy:sand,4,null,[q,q,q,q]);
    trim(x,z,y,key,color,scale,q)
   }else top(key,x,z,x+1,z+1,y,color,scale,null,[q,q,q,q]);
   if(hall&&z>=5&&z<28&&(x===11||x===13)){
    const side=x===11?11:13.9;
    top('altarFloor',side,z,side+.1,z+1,.008,gold,1.25)
   }
   if(cut||!high)continue;
   for(const [d,a,b,c,e] of [[-W,1,0,0,0],[1,1,1,1,0],[W,0,1,1,1],[-1,0,0,0,1]]){
    const n=i+d;
    if(raised[n]||stairTypes.has(landTypes[n]))continue;
    skirt('altarWall',x+a,z+b,x+c,z+e,-.06,y,castle?sand:ice,1.4)
    if(altar){
     dungeonLip(quad,x,z,y,a+c-1,b+e-1,drop,'altarStone',linear(.76,3.13,8.85))
    }
   }
  }
  function inlay(k,x,z,w,d,y,col){
   top(k,x-w/2,z-d/2,x+w/2,z+d/2,y,col,1,[0,0,1,1])
  }
  function seal(x,z,radius,y,col){
   for(let i=0;i<32;i++){
    const a=pi*i/16,b=pi*(i+1)/16;
    const edge=t=>[x+radius*cos(t),y,z+radius*sin(t)];
    const uv=t=>[.5+.49*cos(t),.5+.49*sin(t)];
    quad('altarSeal',edge(a),[x,y,z],[x,y,z],edge(b),[...uv(a),.5,.5,.5,.5,...uv(b)],col)
   }
  }
  if(id==='sanctuary'){
   seal(14.5,19.5,2.5,deck+.012,linear(.64,2.18,7.9));
   const gilt=linear(2.82,2.42,2.17);
   for(const x of [10.5,18.5])top('altarFloor',x-.21,16,x+.21,23,deck+.009,gilt,1.5);
   for(const z of [15.76,23.24])top('altarFloor',11,z-.21,18,z+.21,deck+.01,gilt,1.5);
   for(const x of [11,18])for(const z of [15.5,23.5])
    seal(x,z,1.31,deck+.018,linear(.47,2.8,7.8));
   seal(14.5,34.8,1.33,.011,linear(.16,.94,2.3))
  }else if(hall){
   seal(12.5,17.5,.89,.011,linear(.9,.057,2.46));
   inlay('altarFloor',12.5,29.65,2.75,2.75,.012,ice)
  }else if(court){
   for(const z of [4,14,24])seal(8.5,z,1.83,.01,linear(2.12,1.33,.73))
  }else if(id==='castleCellar'){
   for(const z of [35.5,38.5])inlay('altarFloor',17.5,z,2.65,2.65,.014,linear(1.07,.035,.23))
  }
  ramparts(top,skirt)
 }

 // All prop geometry and albedos come from the supplied LA art. Give the
 // limestone a cooler glaze in the sanctuary, keeping its relief and UVs.
 const finishes={
  stone:[1.9,2.17,3.04],gold:[4.45,2.4,.74],ivory:[4.68,5.34,6.12],
  cool:[.97,4.0,6.6],blue:[.26,1.56,3.7],shadow:[.22,.47,.82],
  green:[.16,1.27,1.8],light:[2.5,5.8,8.5],bronze:[2.19,1.35,.76],
  stairs:[.4,2.26,5.2],limestone:[1.5,1.56,1.82],silk:[.91,.54,.96],
  red:[2.48,.67,.5],glass:[1.14,3.15,3.42],
  marble:[.73,1.8,4.91],lapis:[.14,.86,3.82],gilt:[1.95,1.46,.83]
 };
 function finish(o,tone,glow=0){
  if(!tone)return o;
  o.traverse(m=>{
   if(!m.isMesh)return;
   const key=m.material.uuid+'/'+tone+'/'+glow;
   if(!hues.has(key)){
    const mat=m.material.clone();
    mat.color.setRGB(...finishes[tone]);mat.emissive.setHex(glow);
    hues.set(key,mat)
   }
   m.material=hues.get(key)
  });
  return o
 }
 function fit(name,x,z,w,h,d,y=0,tone,angle=0,glow=0,parent=stageArt){
  return finish(shrineModel(name,parent,x,z,w,h,d,y,angle),tone,glow)
 }
 function pillar(x,z,y,h=1.1,w=.74,tone=stone){
  return fit('StonePillar',x,z,w,h,w,y,tone)
 }
 function flight(x,z,w,d,reverse=false){
  if(altar)fit('SanctuarySteps',x,z,w,deck,d,.004,'stairs',reverse?pi:0);
  else fit('PanelUpstairs',x,z,w*1.126,deck,d*1.136,-deck/8+.009,'limestone')
 }
 function well(x,z,y,down=true){
  // The door script remains anchored to the last walkable tile.
  const key=down?'PanelDownstairs':'PanelUpstairs';
  fit(key,x,z,1.37,.68,1.52,y-(down?.49:.05),'stone',down?pi:0);
  for(const s of [-1,1])pillar(x+.78*s,z,y,.88,.34)
 }
 function ramparts(top,skirt){
  // Emit each continuous inside edge once. Door apertures stay open and
  // the south-facing lip stays low enough for a clear view of the player.
  const runs=new Map();wallSpans=[];
  for(let i=0;i<open.length;i++){
   if(!open[i])continue;
   const z=i/W|0,x=i%W;
   for(const [d,dx,dz] of [[-W,0,-1],[1,1,0],[W,0,1],[-1,-1,0]]){
    const j=i+d;
    if(x+dx<0||x+dx>=W||z+dz<0||z+dz>=H||open[j])continue;
    if(!wallTypes.has(landTypes[j])&&landTypes[j]!==991)continue;
    if(idDoor(x,z,dx,dz))continue;
    const axis=dx?1:0,c=axis?x+.5+dx:z+.5+dz;
    const y=raised[i]?deck:0,key=[axis,c,dx,dz,y].join(',');
    if(!runs.has(key))runs.set(key,[]);
    runs.get(key).push(axis?z:x)
   }
  }
  for(const [type,span] of runs){
   const [axis,c,dx,dz,y]=type.split(',').map(Number);
   const h=dz>0?.69:axis?(castle?1.27:.98):1.88;
   for(let p=0;p<span.length;){
    const a=span[p++];
    while(p<span.length&&span[p]===span[p-1]+1)p++;
    const b=span[p-1]+1;
    wallSpans.push({axis,c,y,h,a,b,dx,dz});
    if(castle)continue;
    const l=axis?c-.39:a-.11,n=axis?a-.11:c-.39,r=axis?c+.39:b+.11,s=axis?b+.11:c+.39;
    const tone=court?linear(1.02,1.86,3.37):linear(.2,.87,3.21);
    const head=y+h,foot=y-.09;
    top('altarStone',l-.18,n-.18,r+.18,s+.18,foot,tone);
    top('altarStone',l,n,r,s,head,tone,3.8);
    for(const [x,z,u,v] of [[l,n,r,n],[r,n,r,s],[r,s,l,s],[l,s,l,n]]){
     skirt('altarWall',x,z,u,v,foot,head,tone,1.87)
    }
   }
  }
 }
 // Keep the entire footprint inside the blocked side of the room edge.
 // The casing is continuous beneath the separate, bevelled capstones.
 function castleWall({axis,c,y,h,a,b,dx,dz}){
  const turn=v=>{
   const i=axis?v*W+Math.floor(c-dx):Math.floor(c-dz)*W+v;
   return v>=0&&v<(axis?H:W)&&wallTypes.has(landTypes[i])
  };
  // Carry the cross wall through the corner. Ending both runs halfway
  // into it would leave the side trim sticking out through the facade.
  const start=!axis&&turn(a-1)?a-1:a,end=!axis&&turn(b)?b+1:b,head=y+h;
  if(axis)royalWall(stageArt,c,start,c,end,h,1,y);
  else royalWall(stageArt,start,c,end,c,h,1,y);
  // Match the brass lamps above the long runs. Leave the low foreground
  // sill and the jambs beside the stairwells clear of tall columns.
  const n=Math.ceil((b-a)/5.5);
  for(let i=1;i<n;i++){
   const v=a+.19+(b-a-.38)*i/n;
   const x=axis?c:v,z=axis?v:c;
   royalSlab(stageArt,x,z,.98,.16,.98,head-.015);
   royalSlab(stageArt,x,z,.74,.12,.74,head+.13,0,'base');
   const lamp=dz<0&&i%2;
   const size=lamp?.66:.38;
   royalSlab(stageArt,x,z,size,.08,size,head+.23,lamp?0:pi/4,'gold')
  }
  if(dz<0&&b-a>=7){
   // The two standards formerly crossed the path above the patrols.
   // Hang them on the lit face of the masonry, clear of the runner.
   for(const x of [a+1.53,b-1.53]){
    royalSlab(stageArt,x,c+.5,1.26,.084,.114,head-.25,0,'gold');
    fit('SanctuaryBanner',x,c+.52,1.04,1.24,.08,head-1.46,'silk')
   }
  }
 }
 // Match the ivory and gold of the altar, with blue stone underneath.
 // Use the Armos Shrine bevels on the blocked side of the floor edge.
 function coping(x,z,w,d,y,h,tone,turn=0,pattern=0){
  const o=fit('ObjDungeonCollapseTileLv01',x,z,w,h,d,y,null,turn);
  entranceStone(o,pattern);finish(o,tone)
 }
 function walls(){
  if(castle){wallSpans.forEach(castleWall);return}
  for(const {axis,c,y,h,a,b,dz} of wallSpans){
    const turn=axis?pi/2:0,len=b-a,n=Math.ceil(len/1.53);
    const v=(a+b)/2,x=axis?c:v,z=axis?v:c;
    coping(x,z,len,.93,y+h-.23,.27,'lapis',turn);
    coping(x,z,len,.97,y+h-.044,.09,'gilt',turn);
    for(let k=0;k<n;k++){
     const v=a+(k+.5)*len/n;
     coping(axis?c:v,axis?v:c,len/n-.009,.94,y+h+.031,.147,'marble',turn)
    }
    const marks=Math.ceil(len/5.5);
    if(len<2.1)continue;
    for(let k=0;k<=marks;k++){
     const v=a+.48+(len-.96)*k/marks;
     const x=axis?c:v,z=axis?v:c;
     if(court&&abs(x-8.5)<2.08&&(z<5||z>23))continue;
     const head=y+h+(dz>0||axis&&k===0?.19:.36);
     pillar(x,z,y-.08,head-y+.058,.95,'cool');
     coping(x,z,.99,.99,head-.063,.098,'lapis');
     coping(x,z,.63,.63,head+.019,.084,'gilt',0,3)
    }
  }
 }
 function idDoor(x,z,dx,dz){
  if(layout==='castleCellar'&&z>=28&&z<=29&&x===17)return true;
  if(layout==='castleEntry'&&(x===6||x===20)&&z>=19&&z<=20)return true;
  if(court&&x===8&&z===3)return true;
  if(hall&&x>=11&&x<=13&&z===33&&dz>0)return true;
  return false
 }
 function frame(x,z,w,y=0,turn=0,low=false){
  for(const s of [-1,1]){
   const u=x+cos(turn)*s*w/2,v=z-sin(turn)*s*w/2;
   const h=low?1.12:2.08;
   pillar(u,v,y-.065,h,.64,castle?'ivory':stone);
   fit('ObjBlueQuartz',u,v,.42,low?.32:.55,.42,y+h-.15,castle?'gold':'glass',.31,castle?0x5c2607:0x038dba)
  }
 }
 function castleInterior(){
  const lights=[];
  function brass(x,z,y){
   // The LA stand lamp and EOW carry loop sit on an existing stone
   // capital. Fixed flames are packed with the other scenery.
   fit('FlameLantern',x,z,.56,.81,.56,y,'gold',0,0x472108);
   const fire=shrineFire(active,x,y+.51,z,.64);
   fire.userData.bridge=true;
   lights.push([x,z])
  }
  function column(x,z,h,w){
   // The cellar and main aisle share half a tile of blocked floor
   // immediately north of each of these columns.
   const i=(z|0)*W+(x|0)-W;
   if(landTypes[i]===1084&&groundCodes[i]===3){
    coping(x,z-.25,.99,1.49,-.045,.18,'shadow');
    coping(x,z-.25,.97,1.47,.12,.064,'gold')
   }
   pillar(x,z,-.05,h,w,'ivory')
  }
  // Follow the blocked halves of the paired 107/106 doorway tiles.
  // Keep the entire two-tile lane free on both sides of the transfer.
  for(let i=0;i<open.length;i++){
   const c=groundCodes[i];
   if(!open[i]||c!==107&&c!==106||open[i-W]&&groundCodes[i-W]===c)continue;
   const x=i%W+(c===107?.25:.75),z=i/W|0;
   let j=i+W;
   while(open[j]&&groundCodes[j]===c)j+=W;
   royalWall(stageArt,x,z,x,j/W|0,.42,.48,raised[i]?deck:0)
  }
  if(layout==='castleEntry'){
   flight(13.5,12,3,2);
   for(const x of [6.5,20.5])flight(x,20,1.02,2);
   // The two galleries have a half-tile rail, with a quarter-tile
   // return at each corner. Leave both stair mouths open to the deck.
   for(const x of [6.5,20.5]){
    const side=x<13.5?1:-1,u=x+side*2.25;
    royalWall(stageArt,u,14,u,18.5,.38,.48,deck);
    royalWall(stageArt,x-side*4.5,18.75,x-side,18.75,.38,.48,deck);
    royalWall(stageArt,x+side,18.75,x+side*2.5,18.75,.38,.48,deck)
   }
   for(const x of [11.5,15.5]){
    for(const z of [17.5,20.5,23.5,26.5])column(x,z,1.57,.97);
    for(const z of [17.5,26.5])brass(x,z,1.49)
   }
   well(4.5,13.43,deck);well(22.5,13.43,deck);
   if(stage===18)fit('ObjClosedDoor',4.5,13.38,1.42,1.26,.41,deck,'bronze');
   fit('ObjClosedDoor',22.5,13.38,1.42,1.26,.41,deck,'bronze');
   frame(13.5,31.42,3.19,0,0,true);frame(13.5,2.11,3.15,deck);
  }else if(layout==='castleCellar'){
   for(let i=0;i<open.length;i++){
    const x=i%W+.5,z=(i/W|0)+.5;
    if(landTypes[i]===112){
     column(x,z,1.91,.94)
    }else if(landTypes[i]===869&&groundCodes[i]===15){
     // Close the back of the stair recess, north of the transfer.
     coping(x,z,.999,.98,-.04,.36,'shadow');
     coping(x,z,.998,.96,.29,.098,'limestone')
    }
   }
   for(const x of [6.5,28.5])well(x,1.7,0,false);
   well(8.5,39.7,0,false);
   frame(17.5,29.3,1.82);
   fit('PanelDownstairs',17.5,29.66,1.36,.62,1.5,-.4,'ivory',pi);
   frame(4.33,41.5,1.84,0,pi/2,true);
   for(const x of [14.3,20.7])brass(x,43.5,.69)
  }else{
   frame(15.5,2,3.2);frame(15.5,30.5,3.18,0,0,true);
   for(const x of [5.5,25.5]){
    well(x,2.68,0,false);
    if(stage===18)fit('ObjClosedDoor',x,2.62,1.42,1.26,.41,0,'bronze');
   }
  }
  for(const {axis,c,y,h,a,b} of wallSpans){
   if(axis||h<1.8||b-a<6)continue;
   const n=Math.ceil((b-a)/5.5);
   for(let j=1;j<n;j+=2){
    const x=a+.19+(b-a-.38)*j/n;
    if(layout==='castleCellar'&&abs(x-17.5)<1.4&&abs(c-29)<1.5)continue;
    if(layout==='castleEntry'&&abs(c-20)<1.72&&abs(abs(x-13.5)-7)<1.06)continue;
    brass(x,c,y+h+.305)
   }
  }
  // Keep the carpet and gold hem at their existing heights and use
  // identical falloff on both sides of each material boundary.
  const cellar=layout==='castleCellar';
  for(const o of land.children){
   if(!o.name.startsWith('Terrain '))continue;
   const {position:p,color:c}=o.geometry.attributes;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    let glow=0;
    for(const [u,v] of lights)glow=Math.max(glow,1-((u-x)**2+(v-z)**2)/14);
    glow*=glow;
    const aisle=layout==='castleEntry'?13.5:cellar?17.5:15.5;
    let base=(cellar?.56:.78)+.38*clamp(1-abs(x-aisle)/5);
    if(layout==='castleEntry'){
     // Carry the same light across adjacent vertices, including both
     // sides of the runner. Shade the feet of all three flights.
     const edge=Math.min(Math.max(abs(x-13.5)-1.5,abs(z-13)),
                         Math.max(abs(abs(x-13.5)-7)-.5,abs(z-21)));
     base+=.22*clamp(p.getY(i)/deck)-.28*clamp(1-edge/1.5)
    }
    c.setXYZ(i,c.getX(i)*(base+glow*2.52),c.getY(i)*(base+glow*1.41),c.getZ(i)*(base*1.24+glow*.42))
   }
  }
 }

 function gem(x,z,y,h=.65,w=.76){
  pillar(x,z,y-.08,.37,w*1.14,'blue');
  return fit('ObjBlueQuartz',x,z,w,h,w,y+.22,'glass',.39,0x066a94)
 }
 function outside(){
  frame(8.5,3.54,3.62);frame(8.5,24.67,1.77);
  for(const s of [-1,1]){
   const x=8.5+4.5*s;
   for(const z of [8,21]){
    pillar(x,z,-.11,1.06,2.1,'stone');
    fit('LACanopy',x,z,2.04,.73,1.96,.79,null,z);
    for(const k of [-1,1]){
     fit('FieldFlower1',x+.37*k,z-.34,.89,.45,.85,1.36,null,z);
     fit('FieldFlower3',x+.39*k,z+.34,.93,.52,.86,1.32,null,-z)
    }
   }
   for(const z of [11,14,17])fit('LACanopy',x+(z===14?s:0),z,2.14,1.16,2.11,-.045,null,z)
  }
 }
 // The altar's outline occupies the lower aisle as well as part of the
 // upper walk. Build the plinth below the crystals, then follow the
 // narrower collision on the balcony with a low, pale cap.
 function altarEdges(){
  const upper=sanctuary.layers[2].types;
  for(let i=0;i<open.length;i++){
   const t=landTypes[i],u=upper[i],x=i%W+.5,z=(i/W|0)+.5;
   if(t===112){
    // The guard statues already fill their pedestals.
    if(u===1235||upper[i-W]===1235)continue;
    coping(x,z,.985,.985,-.056,deck-.055,'lapis');
    coping(x,z,.998,.998,deck-.128,.13,'marble')
   }else if(t===1067||t===983){
    coping(x,z+(t===1067?.25:-.25),.99,.48,-.035,.34,'blue')
   }else if(raised[i]){
    // The sword stand and the four Element pedestals have their own
    // bases. Only trim the remaining edges, including the stair elbows.
    if(layout==='sanctuary'&&(z>=18&&z<21&&abs(x-14.5)<2||u===112||u===1273||u===1274))continue;
    const mask=sanctuary.layers[2].collision[i];
    if(mask>15||!mask)continue;
    const cap=(u,v,w,d)=>coping(u,v,w-.012,d-.012,deck-.023,.205,'marble');
    if(mask===15)cap(x,z,1,1);
    else if(mask===10||mask===5)cap(x+(mask===10?-.25:.25),z,.5,1);
    else for(const row of [0,1]){
     const pair=(mask>>(row?0:2))&3;
     if(pair)cap(x+(pair===3?0:pair===2?-.25:.25),z+(row?.25:-.25),pair===3?1:.5,.5)
    }
   }
  }
 }
 function altarRoom(){
  altarEdges();
  const main=layout==='sanctuary';
  if(!main){
   flight(9.5,13,3,2,true);
   darkArt.window?.(stageArt,9.5,3.98,0);
   for(const x of [6.45,12.55])for(const z of [13.5,15.5])gem(x,z,deck,.62,.91);
   frame(9.5,18.56,3.04,deck)
  }else{
   flight(14.5,27,3,2);
   for(const [x,z] of [[11.3,9.36],[17.7,9.36],[8.35,13.4],[20.65,13.4],
                       [8.35,25.39],[20.65,25.39],[10.23,27.38],[18.77,27.38]])gem(x,z,deck);
   // The sword rests at (232,312). Separate base and inset square leave
   // the blade itself available to the ritual's item animation.
   fit('ObjHorseNeckPedestal',14.5,19.5,2.74,.33,2.74,deck,'gold',0,0x49320f);
   fit('ObjHorseNeckPedestal',14.5,19.5,2.21,.23,2.21,deck+.32,'light');
   fit('ShrinePlate',14.5,19.53,.81,.04,.32,deck+.523,'shadow');
   for(const x of [11,18])for(const z of [15.5,23.5]){
    fit('ObjPedestal',x,z,1.91,.37,1.91,deck,'gold',0,0x403215);
    fit('ObjPedestal',x,z,1.51,.59,1.51,deck+.3,'cool');
    fit('ObjPedestal',x,z,1.39,.16,1.39,deck+.82,'light',0,0x378899)
   }
   frame(14.5,36.64,3.08);
   frame(14.5,2.85,3.24,deck);


  }
  for(const s of [-1,1]){
   const x=(main?14.5:9.5)+s*(main?3:6);
   const guard=(a,z)=>fit('SanctuaryGuard',a,z,1.49,1.99,1.53,-.043,'cool',-s*1.17);
   if(main)guard(14.5+s*7,8.5);
   for(const z of main?[29.5,30.77]:[8.5,10.5])guard(x,z)
  }
 }
 function build(id){
  if(id==='ezloMemory')return reunion.build();
  if(id==='castleNorth'){buildArchitecture('north');buildNature('north');return}
  if(id==='castleGarden')return buildCourtScenery();
  if(shared[id])return buildInterior(shared[id]);
  // Coordinates above include floor height, so packScenery should not
  // offset this group a second time.
  stageArt=group(active);stageArt.userData.bridge=true;
  stone=castle||court?'stone':hall?'green':'blue';
  walls();
  if(castle)castleInterior();
  else if(court)outside();
  else if(altar)altarRoom();
  else if(hall){
   frame(12.5,2.85,3.24);frame(12.5,31.42,3.24);
   for(const x of [9,16])for(const z of [8,14,21,27]){
    fit('ObjPedestal',x,z,2.07,.42,2.07,0,'gold',0,0x403215);
    fit('ObjBlueQuartz',x,z,1.61,2.61,1.69,.29,'glass',z*.2,0x034e6a)
   }
  }
  if(altar||hall){
   reflections();
   // The blue points in the off-map void are part of the sanctuary.
   for(let i=0;i<open.length;i++)if(landTypes[i]===991&&sin(i*4.68)>-.18){
    const w=.063+.076*(1+sin(i*7.9));
    fit('ObjBlueQuartz',i%W+.5+.34*cos(i*3),Math.floor(i/W)+.5,w,w*1.6,w,-.67,'glass',i,0x00415d)
   }
  }
  stageArt=null
 }
 function dynamic(key,x,z,w,h,d,y,tone,glow=0,turn=0){
  return fit(key,x,z,w,h,d,y,tone,turn,glow,active)
 }
 function sliding(x,z,w,h,tone,opening){
  const door=dynamic('ObjClosedDoor',x,z,w,h,.58,0,tone);
  let progress;
  anim.push((s,dt)=>{
   const target=opening(s)?1:0;
   progress=progress===undefined?target:progress+Math.sign(target-progress)*Math.min(abs(target-progress),dt*5);
   door.visible=progress<.999;
   if(room==='sanctuary')door.position.z=z+1.5*progress;
   else door.position.y=-h*progress
  })
 }
 let aura;
 function auraSprite(x,y,z){
  if(!aura){
   const models=impactModels??=buildImpactModels();
   aura=['#5bfdff','#ffbf42'].map(color=>new T.SpriteMaterial({
    color,map:models.puffs[2].map,transparent:true,opacity:.57,
    depthWrite:false,blending:T.AdditiveBlending
   }))
  }
  const o=new T.Sprite(aura[0]);active.add(o);
  o.position.set(x,y+.13,z);
  return o
 }
 function panels(){
  const tablet=dynamic('SanctuaryTablet',14.5,9,1.67,1.34,.83,deck,'light',0x031820);
  let shown;
  anim.push((s,dt)=>{
   const target=s.tablet?1:0;
   shown=shown===undefined?target:clamp(shown+(target?1:-1)*dt*1.84);
   tablet.visible=!!shown;tablet.position.y=deck-(1-shown)*1.34
  });
  const a=sanctuary.layers[1].types,b=sanctuary.layers[2].types;
  for(let i=0;i<open.length;i++){
   if(a[i]!==789&&b[i]!==789)continue;
   const x=i%W+.5,z=(i/W|0)+.5,y=height(x,z);
   dynamic('ObjHorseNeckPedestal',x,z,.97,.061,.97,y,'cool');
   const lamp=dynamic('ShrinePlate',x,z,.52,.075,.52,y+.018,'gold',0xe8c120);
   const glow=auraSprite(x,y,z);
   anim.push(s=>{
    const active=!!s.lit?.includes(i);
    lamp.visible=active;
    glow.material=aura[+active];
    glow.visible=!!s.infused;
    glow.scale.setScalar(active?1.31:.72+.25*sin(pulse*4))
   })
  }
  for(const [j,x] of [12.5,16.5].entries()){
   const p=shrineProp('switch',x,34.5,{w:.92,d:.92});
   const down=p.setOpen;
   if(down)anim.push(s=>down(s.pressed?.[j]?1:0))
  }
 }
 function bridge(){
  const lever=things.fieldLever;
  for(let i=0;i<3;i++){
   const board=dynamic('ObjHookBridge',10.5+i,38,2.02,.3,1.043,-.21,null,0,pi/2);
   anim.push(s=>{board.visible=!!s.bridge||s.bridgeProgress>i})
  }
  anim.push(s=>lever.setOpen?.(s.bridge||s.bridgeProgress?1:0))
 }
 function populate(){
  anim=[];
  if(room==='castleNorth')bridge();
  if(room==='sanctuaryGate'){
   sliding(8.5,3.55,3.31,2.12,'stone',s=>s.gate);
   const glow=auraSprite(8.5,.87,3.96);
   anim.push(s=>{glow.visible=!s.gate&&!darkEnding.filming;glow.scale.setScalar(1.86+.44*sin(3*pulse))})
  }
  if(room==='sanctuaryHall')sliding(12.5,32,2.95,1.64,'green',s=>s.gate);
  if(room==='sanctuary'){
   const gate=dynamic('ObjClosedDoor',14.5,2.86,2.78,1.88,.59,deck,'cool');
   const eagle=dynamic('SanctuaryEagle',14.5,3.15,.84,1.05,.74,deck+1.09,'blue');
   let lift;
   anim.push((s,dt)=>{
    lift=lift===undefined?+!!s.backDoor:Math.min(+!!s.backDoor,lift+dt*.75);
    gate.visible=eagle.visible=lift<1;
    gate.position.y=deck-2.6*lift;eagle.position.y=deck+1.09-2.6*lift
   });
   sliding(14.5,36.5,2.92,1.91,'blue',s=>!s.closed||s.pressed?.length===2&&s.pressed.every(Boolean));
   panels()
  }
  update(0)
 }
 function update(dt){
  pulse+=dt;
  const s=sanctuary.state();
  for(const f of anim)f(s,dt)
 }
 return {shared,build,surfaces,height,populate,update}
})();
