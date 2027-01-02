'use strict';
// Dark Hyrule Castle. All placement is indexed by the two USA layers.
const darkArt=(()=>{
 const gold=0xffd57b,rim=0x94c4d2,slate=0x42416a,violet=0x643872;
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
 let tiles,types,masks;
 const lights=[],crystals=[],clouds=[];
 function sage(parent,x,z,y=0){
  const o=asset('MinishEzlo',parent,x,z,1.56,y),a=o.animation;
  const wing=o.getObjectByName('wing_R_b'),hand=o.getObjectByName('wing_R_c');
  const staff=o.userData.staff=group(o);
  // Lengthen just the LA rod shaft, preserving the facet proportions and
  // the socket. Keep the spell anchor inside the gem as Ezlo shrinks.
  const rod=asset('ItemMagicRod',staff,0,0,.9),extra=.96/rod.scale.y;
  for(const part of rod.children){
   part.geometry.computeBoundingBox();
   const bounds=part.geometry.boundingBox;
   if(part.name.startsWith('rod_'))part.scale.y+=extra/bounds.max.y;
   else part.position.y+=extra;
   if(part.name.startsWith('magicRodJem')){
    staff.userData.tip=group(part);
    bounds.getCenter(staff.userData.tip.position)
   }
  }
  const axes=new T.Quaternion(),turn=new T.Quaternion(),axis=new V();
  let sampled;
  staff.userData.pose=()=>{
   if(sampled===a.clock)return;
   sampled=a.clock;
   // The two spell cues use the same supplied wing track at different
   // rates. Lift the forewing in character space, then follow its grip.
   const t=a.name==='serious_talk'?a.frame/a.clip.frames:0;
   const lift=T.MathUtils.smoothstep(t,0,.26)*(1-T.MathUtils.smoothstep(t,.7,1));
   if(lift){
    axes.identity();
    for(let b=wing.parent;b!==o;b=b.parent)axes.premultiply(b.quaternion);
    axis.set(1,0,0).applyQuaternion(axes.invert());
    wing.quaternion.premultiply(turn.setFromAxisAngle(axis,-2.25*lift))
   }
   o.worldToLocal(hand.getWorldPosition(staff.position));
   staff.position.x-=.09;staff.position.z+=.08;
   staff.rotation.set(.06+.24*lift,0,.14+.08*lift);
   const floor=staff.position.y/(cos(staff.rotation.x)*cos(staff.rotation.z));
   rod.position.y=-Math.min(floor,.5-.08*lift)
  };
  staff.userData.pose();
  return o
 }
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
 // Use the same carved LA stone as the original keep. Keep the cold
 // finishes local so a castle visit never recolours the shrine or palace.
 const finishes={
  base:[.095,.079,.55],stone:[.46,.76,4.52],trim:[.14,1.27,2.77],
  cap:[.37,.83,4.85],brass:[1.86,1.13,.53]
 };
 const masonry=new Map();
 function darkSlab(x,z,w,h,d,y,angle=0,tone='cap'){
  const o=put('ObjDungeonCollapseTileLv01',x,z,w,h,d,y,angle);
  entranceStone(o,tone==='stone'?6:0);
  const tile=o.children[0];
  if(!masonry.has(tone)){
   const m=tile.material.clone();
   m.color.setRGB(...finishes[tone]);
   m.emissiveMap=m.map;
   m.emissive.copy(m.color).multiplyScalar(tone==='trim'?.57:.18);
   masonry.set(tone,m)
  }
  tile.material=masonry.get(tone);
  return o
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
  put('StonePillar',x,z,w,h-.04,w,y-.037,0,0x94a2dd,0x201c48);
  darkSlab(x,z,w*1.08,.14,w*1.08,y-.031,0,'base');
  darkSlab(x,z,w,.076,w,y+.094,0,'trim');
  darkSlab(x,z,w*1.1,.14,w*1.1,y+h-.119);
  darkSlab(x,z,w*.76,.062,w*.76,y+h+.004,0,'trim')
 }
 function lamp(x,z,y,size=1){
  put('ObjDungeonStandLamp',x,z,.77*size,.85*size,.77*size,y,0,rim,0x143647);
  palaceArt.lampRim(x,z,y,size,true);
  lights.push([x,z,y+.7*size,size])
 }
 function gate(x,z,y,angle=0,width=1.63){
  // The actual shutters are separate animated objects. Keep the wide
  // three-tile doorway clear of both jambs and its Big Key plate visible.
  const wide=width>2.5,span=wide?3.04:width,leg=wide?.41:.34;
  const outside=terrain.area===137&&terrain.no>1;
  const h=outside?1.62:1.5,reach=span/2+leg*.55;
  const dx=cos(angle),dz=-sin(angle);
  // The return from the bridge passes behind the south wall. Leave the
  // working shutter in view between low piers, like the front cutaway.
  if(z>H-3){
   for(const s of [-1,1]){
    const u=x+dx*reach*s,v=z+dz*reach*s;
    post(u,v,y,.81,.41);
    darkSlab(u,v,.17,.052,.17,y+.863,pi/4,'brass')
   }
   return
  }
  // Seat the jambs on the tower face, clear of the upper landing.
  if(outside)z-=.23;
  for(const s of [-1,1])post(x+dx*reach*s,z+dz*reach*s,y,h,leg);
  darkSlab(x,z,span+leg*2,.24,.49,y+h-.036,angle,'stone');
  darkSlab(x,z,span+leg*2.15,.064,.56,y+h+.183,angle,'trim');
  darkSlab(x,z,span+leg*2.23,.113,.62,y+h+.235,angle);
  darkSlab(x,z,.36,.404,.62,y+h-.044,angle,'brass');
  put('ObjBlueQuartz',x-.355*dz,z+.355*dx,.32,.37,.242,y+h-.06,angle,0x35fe9c,0x169c65)
 }
 function stairs(api,x,z,t,y){
  const i=x+W*z,u=x+.5,v=z+.5;
  // Follow the four native risers. A narrow bright nose distinguishes
  // each step from the adjoining floor without changing the walking grade.
  function flight(a,b,w,h,d,level,angle){
   put('PanelUpstairs',a,b,w,h,d,level,angle,rim,0x223151);
   for(let j=0;j<4;j++){
    const q=(.411-.221*j)*d;
    darkSlab(a+sin(angle)*q,b+cos(angle)*q,w*.915,.045,d*.061,
     level+(j+1)*h/4-.032,angle)
   }
  }
  if(steps(t)){
   const vert=t<=136,dx=vert?0:1,dz=vert?1:0;
   if(landTypes[index(x-dx,z-dz)]===t)return;
   const angle=[0,pi,pi/2,-pi/2][t-135];
   flight(u+.5*dx,v+.5*dz,1.036,shrineStep+.04,2.088,-.036,angle);
   const px=u+dx*(t%2?-.5:1.5),pz=v+dz*(t%2?-.5:1.5);
   api.skirt('darkFrieze',px-.52*dz,pz-.52*dx,px+.52*dz,pz+.52*dx,-.1,shrineStep,rim,2);
   return
  }
  const up=t===143||t===145,big=t<145,w=big?1.57:1.055,d=big?1.828:1.053;
  if(up)api.top('darkFloor',x,z,x+1,z+1,y-.032,rim,2);
  else api.top('darkSlab',u-w/2,v-d/2,u+w/2,v+d/2,y-.72,0x311a44);
  if(up)flight(u,v,w,.716,d,y-.022,t===143&&room==='h136_45'?pi:0);
  else{
   // Fit the seven descending treads into the actual one-cell opening.
   // A deeper flight hides behind the southern floor at the 47° camera.
   const depth=.416;
   put('PanelDownstairs',u,v,1.09,depth,1.01,y-depth-.005,0,rim,0x192138);
   for(let j=0;j<7;j++)
    darkSlab(u,v-.478+.14*j,.935,.025,.051,y-depth*(1-j/7)-.019,0,'trim')
  }
  if(!big){
   if(types[+(y>0)][i-W]===157||types[+(y>0)][i-W]===112)gate(u,z-.14,y,0,1.11)
  }else for(const side of [-1,1]){
   const a=u+side*(up?.907:.674);
   darkSlab(a,v,.252,.183,d+.07,y-.057,0,'base');
   darkSlab(a,v,.268,.086,d+.07,y+.112);
   darkSlab(a,v,.072,.036,d-.059,y+.188,0,'trim')
  }
 }
 const diagonalStones=new WeakMap();
 function border(x,z,c,y,net){
  if(c>=16&&c<=19){
   // Taper the carved slab itself into the solid triangle. The long
   // bevel faces the diagonal, leaving all four open half-tiles clear.
   const dx=c===16||c===18?1:-1,dz=c<18?1:-1,turn=Math.atan2(dx,dz);
   const h=c<18?.55:.35;
   for(const [tone,bottom,rise] of [['stone',-.033,h+.028],['cap',h-.021,.123]]){
    const tile=darkSlab(x+.5+.25*dx,z+.5+.25*dz,1.35,rise,.675,y+bottom,turn,tone).children[0];
    const source=tile.geometry;
    if(!diagonalStones.has(source)){
     const g=source.clone(),p=g.attributes.position,depth=cache.ObjDungeonCollapseTileLv01.size.z;
     for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*Math.max(.018,.5-p.getZ(i)/depth));
     g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
     diagonalStones.set(source,g)
    }
    tile.geometry=diagonalStones.get(source)
   }
   return
  }
  if(c===20){
   // The Minish mask leaves pixels 4–11 open all the way through.
   // Recess the near lip below tiny Link's feet in the camera view.
   for(const side of [-1,1]){
    const h=side<0?.36:.145,v=z+.5+.383*side;
    darkSlab(x+.5,v,1,h+.042,.21,y-.043,0,'stone');
    darkSlab(x+.5,v,1,.073,.226,y+h-.018,0,'trim')
   }
   return
  }
  if(!c||c>=15)return;
  let rest=c;
  const width=net?.17:.268,h=net?.162:.205;
  // Fit the lip wholly on the blocked side. Trim the upright back to
  // the cross piece on three-quarter turns rather than overlaying caps.
  for(const [bits,dx,dz] of [[12,0,-1],[5,1,0],[3,0,1],[10,-1,0]])if((c&bits)===bits){
   const offset=.5-width*.57,cut=dx&&((c&12)===12?1:(c&3)===3?-1:0);
   const u=x+.5+dx*offset,v=z+.5+dz*offset+cut*width*.5;
   const w=cut?1-width:1,angle=dx?pi/2:0;
   darkSlab(u,v,w,h+.025,width*.91,y-.031,angle,'base');
   darkSlab(u,v,w,.065,width,y+h-.015,angle,net?'trim':'cap');
   rest&=~bits
  }
  for(let j=0;j<4;j++)if(rest&(8>>j)){
   const u=x+.25+.5*(j%2),v=z+.25+.5*(j>>1),w=net?.268:.407;
   darkSlab(u,v,w,h+.091,w,y-.037,0,'stone');
   darkSlab(u,v,w*.86,.068,w*.86,y+h+.038,0,net?'brass':'trim')
  }
 }
 // A wall directly south of the player projects over the walkable tile
 // behind it at 47 degrees. Lower only its visible parapet, including the
 // B1 cross stairs and the tiny passage under the prison wall.
 function parapet(i,level){
  const n=i-W;
  if(n<0)return level;
  const t=landTypes[n],c=masks[0][n];
  if(c===20||t===125||t===126)return Math.min(level,36);
  // The next row can still cover the near edge of a half-tile tunnel.
  if(masks[0][n-W]===20)return Math.min(level,118);
  if(steps(t)||t>=143&&t<=146)return Math.min(level,46);
  const approach=(type,mask)=>type&&type!==784&&type!==8&&!gap(type)&&
   !isWall(type)&&mask!==15&&mask!==24&&mask!==38;
  if(approach(t,c))return Math.min(level,58);
  if(approach(types[1][n],masks[1][n]))return Math.min(level,Math.round((shrineStep+.58)*100));
  return level
 }
 function courses(walls,api,arm,outside){
  const spans=new Map();
  for(const [i,level] of walls)spans.set(i,arm?level:parapet(i,level));
  // Merge uninterrupted rows at one height. A recessed plinth fills the
  // joints, and the bevelled caps have their own pattern above the brick.
  for(const [i,level] of spans){
   const x=i%W,z=i/W|0;
   let a=1,b=1;
   while(a<5&&x+a<W&&spans.get(i+a)===level)a++;
   while(b<5&&spans.get(i+b*W)===level)b++;
   const vertical=b>a,len=Math.max(a,b);
   const hi=level*.01,lo=outside?-.98:-.16,h=hi-lo;
   if(arm){
    for(let j=0;j<len;j++){
     spans.delete(i+j*(vertical?W:1));
     const a=x+(vertical?.5:j+.5),b=z+(vertical?j+.5:.5);
     put('ObjCaveRock',a,b,1.33,hi+.09,1.33,-.1,j*1.8,violet,0x4a0b39)
    }
    continue
   }
   // Set the end of a return back by the same amount as the face of
   // a horizontal run. Otherwise the end brick cuts through the eyes.
   const strip=(offset,width,bottom,height,depth,tone)=>{
    if(vertical)darkSlab(x+.5,z+offset,depth,height,width-(1-depth),bottom,0,tone);
    else darkSlab(x+offset,z+.5,width,height,depth,bottom,0,tone)
   };
   const count=Math.ceil(len/1.76),step=len/count;
   strip(len/2,len,lo,h-.045,.9,'base');
   strip(len/2,len,lo,Math.min(h*.34,.27),.984,'base');
   strip(len/2,len,hi-.17,.108,.982,'trim');
   for(let j=0;j<count;j++){
    const v=(j+.5)*step;
    strip(v,step-.008,lo+.064,h-.18,.95,'stone');
    strip(v,step-.008,hi-.087,.15,1,'cap')
   }
   for(let j=0;j<len;j++){
    const a=x+(vertical?0:j),b=z+(vertical?j:0),k=a+W*b;
    spans.delete(k);
    if(terrain.area!==136)continue;
    // Keep the eye frieze on the exposed faces. The hidden inner faces
    // of adjoining rows need neither a frieze nor an extra wall skin.
    if(hi>=1.12&&!walls.has(k+W)){
     const front=b+.981;
     api.quad('darkFrieze',[a,hi-.17,front],[a,hi-.61,front],[a+1,hi-.61,front],
      [a+1,hi-.17,front],[0,.94,0,.54,1,.54,1,.94],new T.Color(3.21,2.81,3.54))
    }
    const tile=tiles[+(walls.get(k)>200)][k];
    if(tile===293||tile===309||tile===297){
     const dz=tile===293?.83:.44;
     darkSlab(a+1,b+dz,1.54,.18,.86,hi+.04,0,'base');
     put('ObjBlueQuartz',a+1,b+dz,.773,.45,.55,hi+.166,0,rim,tile===297?0x522974:0x19a96b);
     if(tile!==297)crystals.push([a+1,b+dz,hi+.17,1.14])
    }
    if(tile===442||tile===441||tile===456||tile===457||tile===290)
     put('ObjBlueQuartz',a+.5,b+.5,.63,.398,.79,hi+.079,.42,0xee59ab,0x9c185c)
   }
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
   gate(8.5,3.07,0,0,1.12);
   put('SanctuaryEagle',8.5,3.12,1.12,1.18,.79,1.71,0,rim,0x326875);
   for(const x of [7.77,9.23])post(x,4.01,0,1.51,.34);
   for(const z of [4,14,24])seal(api,8.5,z,1.92,.025,new T.Color(3.31,1.46,.79))
  }
  if(area===136&&n===23)api.top('darkGlass',6.5,5,10.5,9,.022,new T.Color(1.6,.41,.88),1,[0,0,1,1]);
  if(area===136&&n===0){
   for(const x of [24,27])put('PalaceHanging',x,9.45,.38,.84,1.74,1.48,-pi/2,0xde8cec,0x6a2967);
   put('WoodFenceSingle',25.5,9.21,6.37,.22,.21,2.21,0,rim,0x474065)
  }
  if(area===137&&n===0){
   // Extend the belfry feet over the two solid shoulders. The outer
   // half tiles and the approach behind the dais remain open.
   for(const side of [-1,1]){
    const x=7.5+side*2.25;
    post(7.5+side*2.1,3.49,0,2.76,.86);
    darkSlab(x,4.49,1.44,.44,1.04,-.06,0,'stone');
    darkSlab(x,4.49,1.49,.12,1.04,.36);
    darkSlab(7.5+side*2,5.5,.97,.32,1,-.04,0,'trim');
    darkSlab(7.5+side*2,5.5,.98,.12,1,.26)
   }
   darkSlab(7.5,3.45,4.87,.48,1.12,2.58,0,'stone');
   darkSlab(7.5,3.45,5.05,.11,1.19,3.04,0,'trim');
   darkSlab(7.5,3.45,5.2,.17,1.24,3.13);
   for(const x of [5.4,7.5,9.6])darkSlab(x,3.45,.24,.53,1.16,2.56,0,'brass');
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
     // The B1 bomb seal covers only the middle row of the arch.
     // Keep its shoulders solid before and after the wall is opened.
     if(c===35||t===271||t===272)surface(i,x,z,l,y);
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
       // The Eagle's Tower brickwork is naturally dark. Bounce the
       // moonlight off the same texture to keep the mortar visible.
       const tower=put('DarkTower',u,v-2.67,4.72,5.78,4.71,y-.63,0,0x9caaff);
       for(const {material} of tower.children){
        material.emissiveMap=material.map;
        material.emissive.setRGB(.63,.59,1.82)
       }
       darkSlab(u,v-2.67,4.82,1.67,4.81,-.98,0,'stone');
       darkSlab(u,v-2.67,4.97,.19,4.95,.676,0,'trim');
       for(const side of [-1,1]){
        const x=u+side*1.22;
        darkSlab(x,v-.54,.59,1.36,1.14,y-.089,0,'stone');
        darkSlab(x,v-.54,.67,.13,1.23,y+1.25,0,'trim');
        darkSlab(x,v-.54,.72,.15,1.28,y+1.36)
       }
       put('ObjPedestal',u,v-2.67,4.89,.53,4.91,y+5.046,0,0xb6b8ff,0x645790);
       put('ObjPedestal',u,v-2.67,3.92,.62,3.92,y+5.43,0,rim,0x8c86ab);
       put('ObjBlueQuartz',u,v-2.67,1.41,1.19,1.4,y+5.81,.44,0xcac1ff,0x8176b8)
      }
      // Bridge the missing scenery under the two jambs, without adding
      // a floor to the room layers or covering the threshold tile.
      darkSlab(u,v-.08,n===6?1:3.03,.22,1.21,y-.24,0,'base');
      // Recess the arch shadow against the tower, behind the landing.
      put('PalacePlate',u,v-.32,1.02,.035,1.62,y+.77,0,0x0b081c).rotation.x=pi/2;
      gate(u,v-.12,y,0,1.12)
     }
    }
   }
   if(!l&&outside&&n>1&&t===112)continue;
   if(!l&&interior&&t===991)continue;
   if(t===144&&room==='h136_31'){surface(i,x,z,l,y);continue}
   if(steps(t)||t>=143&&t<=146){stairs(api,x,z,t,y);continue}
   if(t===112&&area===137&&n===0&&z<=3)continue;
   // The north sanctuary transfer is walkable even though its USA tile
   // is type 916. Open just that square beneath the eagle.
   if(!l&&area===137&&n===1&&t===916&&darkROM.exits[room].some(e=>
    e.rx&&index(e.x>>4,e.y>>4)===i)){
    surface(i,x,z,l,y);continue
   }
   if(isWall(t)||t===112&&tile===22){
    if(c>=16&&c<=20){
     surface(i,x,z,l,y);
     border(x,z,c,y,false)
    }else if(!l&&outside&&n>1){
     // The tower rim stops walking. Show a low step above the deck on
     // its four sides and corners, leaving the two type-55 gaps flush.
     const edge=upper[i],lift=(edge>=936&&edge<=939||edge>=448&&edge<=451)?.29:0;
     darkSlab(u,v,1,.4,1,-.98,0,'base');
     darkSlab(u,v,1,1.18+lift,1,-.602,0,'stone');
     darkSlab(u,v,1,.126,1,.553+lift,0,'trim');
     darkSlab(u,v,.998,.244,.998,.66+lift)
    }else{
     if(l&&outside&&n>1&&landTypes[i]===784)continue;
     const low=t===949||t===925||t===927||z>=H-2;
     const h=!l&&grate(i)?.36:y+(low?.49:arm?1.08:outside?1.92:1.48);
     walls.set(i,Math.round(h*100))
    }
    continue
   }
   if(t>=897&&t<=915){
    const side=t<=899||t===909||t===911,turn=side?pi/2:0;
    surface(i,x,z,l,y);
    // At a bend or junction a square return joins both wall runs.
    const joint=t>=903&&t<=911,depth=joint?1:.73;
    darkSlab(u,v,1,.151,depth,y-.033,turn,'base');
    darkSlab(u,v,1,.219,depth*.9,y+.105,turn,'stone');
    darkSlab(u,v,1,.118,depth,y+.313,turn);
    if(joint)darkSlab(u,v,.49,.079,.49,y+.425,0,'trim');
    continue
   }
   surface(i,x,z,l,y);
   if(!l&&area===137&&n===0){
    // The bell tower's two outside returns stop at the abyss. The
    // centre exit triggers on the near half of the threshold.
    if(t===1174){
     darkSlab(u,v,.99,.33,1,y-.04,0,'stone');
     darkSlab(u,v,1,.11,1,y+.27)
    }else if(t===1312)darkSlab(u,z+.75,1,.14,.48,y-.04,0,'brass')
   }
   if(t===112){
    if(bridge||area===137&&n===0)lamp(u,v,y);
    else if(area===137&&n===1){if(types[l][i-1]!==112&&types[l][i-W]!==112)
     put('ObjPedestal',x+1,z+1,1.91,.51,1.91,-.071,0,rim,0x317679)}
    else if(n===57&&tile>=557&&tile<=590){
     if(tile===557)put('ObjBed',x+1,z+1.5,1.85,.891,2.82,y,0,0xffcbec)
    }else if(tile===97){
     put('ObjPedestal',x+1,v-.24,1.77,.951,1.51,y-.064,0,slate,0x343365);
     lamp(x+1,v-.24,y+.86,1.25)
    }else if(interior&&tile===1137){
     // Fixed single stones in the northeast tower, B1 and B2. These
     // have no movable-block entity to draw over their solid cells.
     // Keep the five blocks by the shrinking stone below the Minish
     // sightline, including when Link walks tight against the back.
     const h=n===49?.32:1;
     darkSlab(u,v,.966,.171*h,.966,y-.037*h,0,'base');
     darkSlab(u,v,.894,.33*h,.894,y+.097*h,0,'stone');
     darkSlab(u,v,.94,.13*h,.94,y+.388*h);
     darkSlab(u,v,.55,.055*h,.55,y+.498*h,pi/4,'trim')
    }else if(interior&&[79,111,495,511].includes(tile)){
     // The rotating flames start outside their fixed pivot. Place
     // the spindle on the correct plane even over a basement pit.
     darkSlab(u,v,.924,.155,.924,y-.039,0,'base');
     darkSlab(u,v,.814,.083,.814,y+.091,0,'brass');
     put('ObjPedestal',u,v,.752,.186,.752,y+.154,0,rim,0x297579);
     put('ObjBlueQuartz',u,v,.45,.185,.45,y+.31,pi/4,0x89ffca,0x2ccc90)
    }else if(tile===136||tile===137)put('SanctuaryGuard',u,v,1.04,1.55,1.04,y,0,rim,0x326373);
    else if(tile===244||tile===245)post(u,v,y,1.64);
    else if([1742,122].includes(tile)||tile===1758&&z===0){
     // In the loop hall only the south half of each base is in bounds.
     const centre=tile===1758?0:z+1;
     put('ObjPedestal',x+1,centre,1.945,.514,1.945,y-.023,0,rim,0x265a61);
     put('ObjSkullStone',x+1,centre,1.31,1.12,1.29,y+.461,0,rim,0x315e61)
    }else if(![123,138,139,1743,1758,1759,98].includes(tile))post(u,v,y,.791);
    continue
   }
   if(t===118)lamp(u,v,y);
   // The south tower exits have a one-tile lane between two solid
   // returns. Keep these low so the moving shutter stays in view.
   if(t===213||t===215){
    darkSlab(u,v,.98,.361,.97,y-.04,0,'stone');
    darkSlab(u,v,.997,.135,.99,y+.285);
    darkSlab(u,v,.75,.064,.75,y+.404,0,'trim')
   }
   if(t===788)put('ObjSpikeTile',u,v,.952,.29,.952,y-.041,0,0xede7ff,0x614769);
   if(t===786)top('darkGlass',x+.018,z+.018,x+.982,z+.982,y+.008,new T.Color(1.8,5.22,5.3),1,[0,0,1,1]);
   if(t===38)put('PalacePlate',u,v,.73,.081,.73,y-.065,0,rim,0x475479);
   if(t===125||t===126){
    border(x,z,c,y,false);
    // Set the guide crystal on the rear jamb, off the player's route.
    const a=u+(t===125?.336:-.336);
    darkSlab(a,v-.375,.313,.094,.242,y+.392,0,'brass');
    darkSlab(a,v+.375,.313,.063,.242,y+.18,0,'brass');
    put('ObjBlueQuartz',a,v-.375,.303,.535,.233,y+.457,0,gold,0xffbb42)
   }
   if(bridge&&t===988){
    darkSlab(u,v,.454,.287,1,y-.042,0,'stone');
    darkSlab(u,v,.511,.117,1,y+.227);
    darkSlab(u,v,.144,.034,1,y+.335,0,'trim')
   }
   if(t===980&&types[l][i-W]!==980&&z<=H-4)gate(u,v+.86,y,0,2.61);
   if(t===153||t===154||t===156)gate(u,v-.22,y,0,1.43);
   if(t===157&&z<=1&&!arm&&types[l][i+W]!==157&&types[l][i+W]!==145&&types[l][i+W]!==146)gate(u,v,y);
   if(t===789&&boss||area===140&&upper[i]===789){
    put('ObjHorseNeckPedestal',u,v,.982,.079,.982,y-.052,0,0x5bc0cf,0x175e79);
    put('ShrinePlate',u,v,.635,.066,.635,y+.025,0,0x73ecf2,0x05a4aa)
   }
   if(t>=965&&t<=977||t===983||t===1084||t===1091||t===1198||t===1322||t===1251||t===1252)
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
