'use strict';
// Dark Hyrule Castle. All placement is indexed by the two USA layers.
const darkArt=(()=>{
 const gold=0xffd57b,rim=0x94c4d2,slate=0x42416a,violet=0x643872;
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
 let tiles,types,masks;
 const lights=[],crystals=[],clouds=[];
 const sage=(parent,x,z,y=0)=>asset('MinishEzlo',parent,x,z,1.56,y);
 const cap=(parent,x,z,y=0)=>asset('WishingCap',parent,x,z,.88,y);
 function reset(){
  tiles=types=masks=null;
  for(const [map] of clouds)map.offset.set(0,0);
  lights.length=crystals.length=clouds.length=0
 }
 function prepare(id,codes,upper){
  types=[landTypes,upper];masks=[groundCodes,codes];
  tiles=[terrain.bottom,terrain.top].map(layer=>new Uint16Array(raw64(layer.tiles)))
 }
 function put(name,x,z,w,h,d,y,angle=0,tint=0,glow=0){
  const o=shrineModel(name,active,x,z,w,h,d,y,angle,tint,glow);
  o.userData.bridge=true;return o
 }
 function windowArt(parent,x=9.5,z=3.98,y=0){
  // The chamber's north wall is the viewing point for the four panels.
  const wall=group(parent,x,y,z-.32);wall.userData.bridge=true;
  const panel=(name,a,b,w,h,d,level,color,glow)=>
   shrineModel(name,wall,a,b,w,h,d,level,0,color,glow);
  panel('StoneWall',0,-.17,11.44,4.24,.76,-.07,0x4573ae,0x0a3252);
  for(const [i,name] of ['EarthElement','FireElement','WaterElement','WindElement'].entries()){
   const a=(i-1.5)*2.65;
   const glow=[0x0a975d,0xc83535,0x1366cf,0x7d36b1][i];
   panel('PalacePlate',a,.21,2.52,.19,3.8,2.18,gold,0x8e6128).rotation.x=pi/2;
   panel('PalaceGrate',a,.47,2.32,.08,3.57,2.18,slate,0x233663).rotation.x=pi/2;
   panel('ObjPedestal',a,.4,2.37,.12,3.61,2.18,0x75baff,glow).rotation.x=pi/2;
   panel(name,a,.68,1.35,1.63,.32,1.35,0xffffff,glow);
   for(const level of [.75,3.42])
    panel('ObjBlueQuartz',a,.61,.41,.42,.19,level,gold,0xffdb65)
  }
  for(const a of [-5.37,-2.65,0,2.65,5.37])panel('StonePillar',a,.37,.31,4.38,.54,-.06,rim,0x255e95);
  panel('StoneWall',0,.38,11.31,.24,.44,4.12,rim,0x386999);
  return wall
 }
 const index=(x,z)=>x<0||x>=W||z<0||z>=H?-1:x+W*z;
 const isWall=t=>t>=916&&t<=927||t===949||t>=953&&t<=960||t===433||t===435;
 const steps=t=>t>=135&&t<=138;
 const gap=t=>t>=803&&t<=831||t===1319;
 const grate=i=>{
  const t=types[1][i];
  return t===834||t>=835&&t<=838||t>=1284&&t<=1294||
   (t===19&&[1458,1472,1568,1571].includes(tiles[1][i]))
 };
 function post(x,z,y,h=1.45,w=.76){
  put('StonePillar',x,z,w,h,w,y-.037,0,slate,0x211c42);
  put('ObjPedestal',x,z,w*1.12,.16,w*1.12,y+h-.109,0,rim,0x246976)
 }
 function lamp(x,z,y,size=1){
  put('ObjDungeonStandLamp',x,z,.77*size,.85*size,.77*size,y,0,rim,0x143647);
  palaceArt.lampRim(x,z,y,size,true);
  lights.push([x,z,y+.7*size,size])
 }
 function gate(x,z,y,angle=0,width=1.63){
  const dx=cos(angle)*(width+.31)*.5,dz=sin(angle)*(width+.31)*.5;
  for(const s of [-1,1])post(x+dx*s,z+dz*s,y,1.56,.39);
  put('StoneWall',x,z,width+1,.32,.6,y+1.49,angle,slate,0x213160);
  put('PalacePlate',x,z,width+1.03,.114,.67,y+1.78,angle,rim,0x376a79);
  put('ObjBlueQuartz',x+.27*sin(angle),z+.27*cos(angle),.32,.42,.27,y+1.43,angle,0x35fe9c,0x169c65)
 }
 function stairs(api,x,z,t,y){
  const i=x+W*z,u=x+.5,v=z+.5;
  if(steps(t)){
   const vert=t<=136,dx=vert?0:1,dz=vert?1:0;
   if(landTypes[index(x-dx,z-dz)]===t)return;
   const angle=[0,pi,pi/2,-pi/2][t-135];
   put('PanelUpstairs',u+.5*dx,v+.5*dz,1.036,shrineStep+.04,2.088,-.036,angle,rim,0x325363);
   const px=u+dx*(t%2?-.5:1.5),pz=v+dz*(t%2?-.5:1.5);
   api.skirt('darkFrieze',px-.52*dz,pz-.52*dx,px+.52*dz,pz+.52*dx,-.1,shrineStep,rim,2);
   return
  }
  const up=t===143||t===145,big=t<145,w=big?1.57:1.055,d=big?1.828:1.053;
  if(up)api.top('darkFloor',x,z,x+1,z+1,y-.032,rim,2);
  else api.top('darkSlab',u-w/2,v-d/2,u+w/2,v+d/2,y-.72,0x311a44);
  put(up?'PanelUpstairs':'PanelDownstairs',u,v,w,.716,d,y-(up?.022:.721),
    t===143&&room==='h136_45'?pi:0,rim,0x32415a);
  if(!big){
   if(types[+(y>0)][i-W]===157||types[+(y>0)][i-W]===112)gate(u,z-.14,y,0,1.11)
  }else for(const side of [-1,1])
   put('StoneWall',u+side*.907,v,.27,.25,d+.07,y-.057,0,rim,0x334452)
 }
 function border(x,z,c,y,net){
  if(!c||c>=15)return;
  let rest=c;
  for(const [bits,dx,dz] of [[12,0,-1],[5,1,0],[3,0,1],[10,-1,0]])if((c&bits)===bits){
   put(net?'WoodFenceSingle':'StoneWall',x+.5+dx*.351,z+.5+dz*.351,1.012,net?.131:.265,
    net?.13:.278,y-.043,dx?pi/2:0,rim,net?0x607a82:0x295160);
   rest&=~bits
  }
  for(let j=0;j<4;j++)if(rest&(8>>j))
   put('ObjPedestal',x+.25+.5*(j%2),z+.25+.5*(j>>1),.406,.24,.406,y-.05,0,rim,0x295160)
 }
 function courses(walls,api,arm,outside){
  // Merge uninterrupted rows of masonry within one elevation. The south
  // parapet stays below the hero and diagonal corners follow collision.
  for(const [i,level] of walls){
   const x=i%W,z=i/W|0;
   let a=1,b=1;
   while(a<5&&x+a<W&&walls.get(i+a)===level)a++;
   while(b<5&&walls.get(i+b*W)===level)b++;
   const vertical=b>a,len=Math.max(a,b),turn=vertical?pi/2:0;
   for(let j=0;j<len;j++)walls.delete(i+j*(vertical?W:1));
   const u=x+(vertical?.5:len*.5),v=z+(vertical?len*.5:.5);
   const hi=level*.01,lo=outside?-.98:-.114;
   if(arm){
    for(let j=0;j<len;j++){
     const a=x+(vertical?.5:j+.5),b=z+(vertical?j+.5:.5);
     put('ObjCaveRock',a,b,1.33,hi+.09,1.33,-.1,j*1.8,violet,0x4a0b39)
    }
    continue
   }
   put('StoneWall',u,v,len+.04,hi-lo,1.046,lo,turn,outside?0x284959:slate,0x291e45);
   put('PalacePlate',u,v,len+.058,.18,1.053,hi-.114,turn,outside?0x48a99d:0x6da6b6,0x215978);
   // The narrow end of LA's wall is open. Recess a continuous return
   // behind its final moulding, especially at a change in parapet height.
   const right=x+(vertical?1:len),back=z+(vertical?len:1);
   const tone=outside?new T.Color(.43,1.39,1.42):new T.Color(.83,.74,1.62);
   api.skirt('castleWall',x,back-.012,right,back-.012,lo,hi-.064,tone,2.1);
   api.skirt('castleWall',x+.014,z,x+.014,back,lo,hi-.064,tone,2.1);
   api.skirt('castleWall',right-.014,back,right-.014,z,lo,hi-.064,tone,2.1);
   for(let j=0;j<len;j++){
    const a=x+(vertical?0:j),b=z+(vertical?j:0);
    api.top('darkFloor',a+.035,b+.04,a+.965,b+.96,hi+.07,
     outside?new T.Color(.55,4.64,3.87):new T.Color(.87,3.44,3.87),1,[.013,.013,.484,.484]);
    if(terrain.area!==136)continue;
    const tile=tiles[+(hi>2)][a+W*b];
    if(tile===293||tile===309||tile===297){
     const dz=tile===293?.83:.44;
     put('ObjPedestal',a+1,b+dz,1.54,.18,.86,hi+.04,0,slate,0x252044);
     put('ObjBlueQuartz',a+1,b+dz,.773,.45,.55,hi+.166,0,rim,tile===297?0x522974:0x19a96b)
     // Green crystals cast light on the adjacent stones. Keep the
     // unlit violet mounts separate from the real flame emitters.
     if(tile!==297)crystals.push([a+1,b+dz,hi+.17,1.14])
    }
    if(tile===442||tile===441||tile===456||tile===457||tile===290)
     put('ObjBlueQuartz',a+.5,b+.5,.63,.398,.79,hi+.079,.42,0xee59ab,0x9c185c)
   }
   if(!vertical&&hi>=1.12)
    api.quad('darkFrieze',[x,hi-.134,z+1.029],[x,hi-.74,z+1.029],[x+len,hi-.74,z+1.029],
     [x+len,hi-.134,z+1.029],[0,1,0,.411,len*.5,.411,len*.5,1],new T.Color(1.63,2.37,3.54));
   if(hi>1.18&&len>=3)put('ObjPedestal',x+.5,z+.5,1.025,.168,1.025,hi+.016,0,rim,0x396580)
  }
 }
 function canopy({top,quad},outside,boss){
  const l=-21,r=W+21,b=H+21;
  const purple=outside&&terrain.no!==0;
  top('path_darkSlab',l,l,r,b,-7.65,purple?new T.Color(2.94,.014,.72):0x1c0c2e,6);
  if(purple||boss)for(const [k,h,scale,strength] of [[2,-6.8,24,.54],[4,-5.7,15,.47]]){
   const a=boss?.142:strength;
   quad('palaceCloud'+k,[l,h,l],[l,h,b],[r,h,b],[r,h,l],
    [l/scale,l/scale,l/scale,b/scale,r/scale,b/scale,r/scale,l/scale],
    boss?new T.Color(.42,.01,.5):new T.Color(.19,.012,.37),[1,1,1,1],[a,a,a,a])
  }
 }
 function seal(api,x,z,r,y,color,key='altarSeal'){
  const coord=(a,d)=>[x+r*d*cos(a),y,z+r*d*sin(a)];
  const uv=(a,d)=>[.5+.5*d*cos(a),.5+.5*d*sin(a)];
  for(let i=0;i<48;i++){
   const a=i*pi/24,b=(i+1)*pi/24;
   api.quad(key,coord(b,1),coord(a,1),[x,y,z],[x,y,z],[...uv(b,1),...uv(a,1),.5,.5,.5,.5],color,
    key==='darkGlass'?[1.32,1.32,.68,.68]:[.53,.53,1.4,1.4])
  }
 }
 function details(api,area,n){
  if(area===136&&n===6)seal(api,10.5,7.5,2.42,.022,new T.Color(.55,2.21,1.27));
  if(area===136&&n===56){
   put('HomeTable',12.52,11.44,2.95,1.01,2.66,.018);
   for(const a of [-2,2])put('HomeSeat',12.52+a,11.45,.892,.66,.892,0)
  }
  if(area===136&&n===31){
   put('SanctuaryEagle',8.5,2.82,1.71,1.32,.831,1.26,0,rim,0x2d6877);
   for(const a of [-2,2])put('PalaceHanging',8.5+a,3.1,.23,1.5,1.14,.28,-pi/2,0xec6fab,0x680c42)
  }
  if(area===137&&n===1){
   gate(8.5,4.02,0,0,2.94);
   put('SanctuaryEagle',8.5,4.04,1.12,1.18,.79,1.38,0,rim,0x326875);
   for(const z of [4,14,24])seal(api,8.5,z,1.92,.025,new T.Color(3.31,1.46,.79))
  }
  if(area===136&&n===23)api.top('darkGlass',6.5,5,10.5,9,.022,new T.Color(1.6,.41,.88),1,[0,0,1,1]);
  if(area===136&&n===0){
   for(const x of [24,27])put('PalaceHanging',x,9.45,.38,.84,1.74,1.48,-pi/2,0xde8cec,0x6a2967);
   put('WoodFenceSingle',25.5,9.21,6.37,.22,.21,2.21,0,rim,0x474065)
  }
  if(area===137&&n===0){
   for(const x of [5.4,9.6])post(x,3.49,0,2.76,.86);
   put('StoneWall',7.5,3.45,4.87,.55,1.12,2.58,0,rim,0x465577);
   put('ObjPedestal',7.5,3.45,5.2,.26,1.24,3.04,0,rim,0x254557);
   put('DarkBell',7.5,3.7,1.13,1.32,1.14,1.37,0,gold,0x774517);
   put('ObjHorseNeckPedestal',7.5,6.74,4.82,.38,2.82,-.26,0,gold,0x866825);
   api.top('darkGlass',5.38,5.57,9.62,7.91,.127,new T.Color(3.76,3.16,1.13),1,[0,0,1,1]);
   for(const x of [3.5,11.5])seal(api,x,8,1.43,.017,new T.Color(.69,2.84,2.84))
  }
  if(area===138){
   seal(api,9.5,7,4.26,.014,new T.Color(1.76,.03,1.08),'darkGlass');
   seal(api,9.5,7,3.36,.018,new T.Color(1.15,.016,1.28));
   for(const dx of [-.87,.87])put('ObjPedestal',9.5+dx,12.88,.75,.22,1.22,-.065,0,gold,0x994b11);
   put('PanelDownstairs',9.5,12.87,1.06,.2,1.61,-.125,pi,gold,0xd78d29)
  }
  if(area===139){
   for(const x of [6,16])seal(api,x,6,3.44,.015,new T.Color(.11,1.65,4.09));
   for(let x=2;x<22;x+=2)put('ObjPedestal',x,12,1.89,.41,.83,-.443,0,slate,0x671270)
  }
  if(area===140)for(const x of [5,17]){
   seal(api,x,8,4.51,.012,new T.Color(2.75,.12,.43),'darkGlass');
   seal(api,x,8,3.68,.016,new T.Color(1.19,.015,.48));
   for(const [dx,dz] of dirs)put('ObjPedestal',x+dx*3.59,8+dz*3.59,1.43,.081,1.43,-.057,pi/4,0xf04c71,0x730d24)
  }
 }
 function build(api){
  const {top,skirt}=api,{area,no:n}=terrain;
  const outside=area===137&&n!==1,arm=area===138,bridge=area===141;
  const walls=new Map(),interior=area===136,upper=types[1],boss=area===139||area===140;
  land.userData.daylight=true;canopy(api,outside,boss);
  const plain=new T.Color(3.62,2.17,3.73),high=new T.Color(2.12,8.52,7.69);
  const coping=new T.Color(1.3,5.62,5.16);
  const rug=new T.Color(.72,.66,.85),ice=new T.Color(1.52,5.41,4.91),black=0x160d22;
  const carpet=(i,l)=>{
   const tile=tiles[l][i];
   return (interior&&((tile>=1400&&tile<=1439)||(n===6&&tile>=1461&&tile<=1529)||
     n===31&&i%W>=5&&i%W<=11&&i>=W*3&&i<W*9))||area===137&&n===1&&i%W>=7&&i%W<=9
  };
  function surface(i,x,z,l,y){
   if(carpet(i,l)){
    const color=interior?rug:new T.Color(3.6,1.42,.8);
    top(interior?'darkRug':'altarFloor',x,z,x+1,z+1,y,color,interior?7:2);
    for(const [dx,dz] of dirs)if(!carpet(index(x+dx,z+dz),l)){
     const a=x+.5+dx*.444,b=z+.5+dz*.444,w=dx?.056:.5,d=dz?.056:.5;
     top('darkGlass',a-w,b-d,a+w,b+d,y+.01,interior?new T.Color(3.98,3.52,1.28):gold,1)
    }
   }else if(arm||boss||outside||bridge){
    const color=bridge?new T.Color(1.2,1.08,4.05):arm?new T.Color(5.41,.006,1.82):area===140?
     black:area===139||n===0?ice:new T.Color(1.67,3.65,4.57);
    top('darkSlab',x,z,x+1,z+1,y,color,6)
   }else top('darkFloor',x,z,x+1,z+1,y,l?high:plain,4);
   // Follow the true abyss, leaving the raised grates and stair joints square.
   const pit=(a,b)=>gap(types[l][index(a,b)]);
   for(const [dx,dz] of dirs)if(pit(x+dx,z+dz))
    dungeonLip(api.quad,x,z,y,dx,dz,pit,'darkSlab',coping);
   if(l||outside||area===139||bridge)for(const [a,b] of dirs){
    const j=index(x+a,z+b),t=types[l][j];
    if(!gap(t)&&t!==0&&t!==undefined)continue;
    const u=x+.5+a*.5,v=z+.5+b*.5;
    skirt('darkFrieze',u+b*.5,v-a*.5,u-b*.5,v+a*.5,outside?-1.35:-.51,y,0x527f98,1.2)
   }
  }
  for(let l=0;l<=1;l++)for(let i=0;i<W*H;i++){
   const x=i%W,z=i/W|0,u=x+.5,v=z+.5,t=types[l][i],c=masks[l][i],tile=tiles[l][i],y=l*shrineStep;
   if(!t||t===784||t===8||gap(t)||t===54||t===55)continue;
   if(l){
    if(area===140||bridge&&t!==19||t===982||t===942||t>=161&&t<=170||t===1233||t===1235||
       t>=936&&t<=939||t>=448&&t<=451)continue;
    if(t>=219&&t<=247||t>=269&&t<=274){
     if(c===35||t>=269&&t<=274)surface(i,x,z,l,y);
     else walls.set(i,192);
     continue
    }
    if(grate(i)){
     if(t>=835&&t<=838)continue;
     put('PalaceGrate',u,v,1.012,.067,1.012,y-.069,0,rim,0x78949a);
     border(x,z,c,y,true);continue
    }
    // The B1 fire bar floor in 51 has no lower layer at all. Both zero
    // and 784 below a raised tile mean the upper walkway needs a surface.
    if(t===19&&landTypes[i]&&landTypes[i]!==784&&!outside||t===112&&[37,38].includes(tile))continue;
    if(outside&&n>1){
     if(t===112)continue;
     if(t===1148){
      if(n!==6){
       put('DarkTower',u,v-2.67,4.72,5.78,4.71,y-.63,0,0x729cbb,0x0d4c61);
       put('ObjPedestal',u,v-2.67,4.89,.53,4.91,y+5.046,0,0xb6b8ff,0x645790);
       put('ObjPedestal',u,v-2.67,3.92,.62,3.92,y+5.43,0,rim,0x8c86ab);
       put('ObjBlueQuartz',u,v-2.67,1.41,1.19,1.4,y+5.81,.44,0xcac1ff,0x8176b8)
      }
      gate(u,v-.12,y,0,1.12)
     }
    }
   }
   if(!l&&outside&&n>1&&t===112)continue;
   if(!l&&interior&&t===991)continue;
   if(t===144&&room==='h136_31'){surface(i,x,z,l,y);continue}
   if(steps(t)||t>=143&&t<=146){stairs(api,x,z,t,y);continue}
   if(t===112&&area===137&&n===0&&z<=3)continue;
   if(isWall(t)||t===112&&tile===22){
    if(c>=16&&c<=19){
     surface(i,x,z,l,y);
     put('StoneWall',u,v,1.45,c<18?.845:.41,.334,y-.035,c===16||c===19?pi/4:-pi/4,rim,0x273b63)
    }else if(c===20){
     surface(i,x,z,l,y);
     for(const side of [-1,1])put('StoneWall',u,v+side*.381,1.02,.58,.238,y-.06,0,slate,0x2d2447)
    }else if(!l&&outside&&n>1){
     put('StoneWall',u,v,1.031,1.81,1.035,-.98,0,0x224957,0x25163f);
     put('PalacePlate',u,v,1.019,.15,1.03,.754,0,0x57959c,0x265066)
    }else{
     if(l&&outside&&n>1&&landTypes[i]===784)continue;
     const low=t===949||t===925||t===927||z>=H-2;
     const h=!l&&grate(i)?.36:y+(low?.49:arm?1.08:outside?1.92:1.48);
     walls.set(i,Math.round(h*100))
    }
    continue
   }
   if(t>=897&&t<=915){
    const side=t<=899||t===909||t===911;
    surface(i,x,z,l,y);
    put('StoneWall',u,v,1.027,.371,.689,y-.04,side?pi/2:0,slate,0x242649);
    put('PalacePlate',u,v,1.023,.098,.592,y+.29,side?pi/2:0,rim,0x32616e);continue
   }
   surface(i,x,z,l,y);
   if(t===112){
    if(bridge||area===137&&n===0)lamp(u,v,y);
    else if(area===137&&n===1){if(types[l][i-1]!==112&&types[l][i-W]!==112)
     put('ObjPedestal',x+1,z+1,1.91,.51,1.91,-.071,0,rim,0x317679)}
    else if(n===57&&tile>=557&&tile<=590){
     if(tile===557)put('ObjBed',x+1,z+1.5,1.85,.891,2.82,y,0,0xffcbec)
    }else if(tile===97){
     put('ObjPedestal',x+1,v-.24,1.77,.951,1.51,y-.064,0,slate,0x343365);
     lamp(x+1,v-.24,y+.86,1.25)
    }else if(tile===136||tile===137)put('SanctuaryGuard',u,v,1.04,1.55,1.04,y,0,rim,0x326373);
    else if(tile===244||tile===245)post(u,v,y,1.64);
    else if([1742,122].includes(tile)){
     put('ObjPedestal',x+1,z+1,1.945,.514,1.945,y-.023,0,rim,0x265a61);
     put('ObjSkullStone',x+1,z+1,1.31,1.12,1.29,y+.461,0,rim,0x315e61)
    }else if(![123,138,139,1743,1758,1759,98,511,79,111,1137].includes(tile))post(u,v,y,.791);
    continue
   }
   if(t===118)lamp(u,v,y);
   if(t===788)put('ObjSpikeTile',u,v,.952,.29,.952,y-.041,0,0xede7ff,0x614769);
   if(t===786)top('darkGlass',x+.018,z+.018,x+.982,z+.982,y+.008,new T.Color(1.8,5.22,5.3),1,[0,0,1,1]);
   if(t===38)put('PalacePlate',u,v,.73,.081,.73,y-.065,0,rim,0x475479);
   if(t===125||t===126){
    for(const a of [-1,1])put('StoneWall',u,v+.414*a,.95,.584,.17,y-.045,0,rim,0x41586f);
    const side=t===125?1:-1;
    put('PalacePlate',u+.177*side,v,.987,.14,1.07,y+.48,0,rim,0x538491);
    put('ObjCaveRock',u+.471*side,v,.758,.527,.753,y-.066,0,0x211321);
    put('ObjBlueQuartz',u+.299*side,v,.483,.88,.448,y+.564,0,gold,0xffbb42)
   }
   if(bridge&&t===988)put('StoneWall',u,v,.29,.26,1.04,y-.048,0,rim,0x2a305b);
   if(t===980&&types[l][i-W]!==980&&z<=H-4)gate(u,v+.86,y,0,2.61);
   if(t===153||t===154||t===156)gate(u,v-.22,y,0,1.43);
   if(t===157&&z<=1&&!arm&&types[l][i+W]!==157&&types[l][i+W]!==145&&types[l][i+W]!==146)gate(u,v,y);
   if(t===789&&boss||area===140&&upper[i]===789){
    put('ObjHorseNeckPedestal',u,v,.982,.079,.982,y-.052,0,0x5bc0cf,0x175e79);
    put('ShrinePlate',u,v,.635,.066,.635,y+.025,0,0x73ecf2,0x05a4aa)
   }
   if(t>=965&&t<=977||t===983||t===1084||t===1091||t===1198||t===1322)
    border(x,z,c,y,false)
  }
  courses(walls,api,arm,outside);details(api,area,n)
 }
 function populate(){
  const spill=lights.concat(crystals);
  for(const o of land.children){
   const key=o.name.slice(8);
   if(key==='path_darkSlab'||key==='darkSlab'&&terrain.area===140){
    o.receiveShadow=false;
    const old=o.material;
    o.material=new T.MeshBasicMaterial({map:old.map,vertexColors:true,side:T.DoubleSide});
    old.dispose()
   }
   if(['darkFloor','darkRug','darkSlab','altarFloor'].includes(key))
    palaceArt.finishFloor(o,types[1],spill,true);
   if(key.startsWith('palaceCloud')){
    o.receiveShadow=false;
    const map=o.material.map;
    if(map.wrapT!==T.MirroredRepeatWrapping){map.wrapT=T.MirroredRepeatWrapping;map.needsUpdate=true}
    clouds.push([map,Number(key.slice(-1))])
   }
  }
  for(const [x,z,y,size] of lights){
   const light=group(active,x,y,z),flame=shrineEmber(light,0,0,0,size,true);
   for(const [i,f] of flame.children.entries())f.traverse(o=>{
    if(o.isMesh)shrineTint(o,i?0xfafff7:0x32ff94,i?0xbcffb8:0x14e889)
   })
  }
 }
 function animate(dt){
  for(const [map,k] of clouds)map.offset.x=(map.offset.x+dt*k*.0035)%1
 }
 return {reset,prepare,sage,cap,window:windowArt,build,populate,animate}
})();
