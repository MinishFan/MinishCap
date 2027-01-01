'use strict';
// Palace of Winds. The two USA layers can be drawn together even where
// the upper mesh crosses a separate, walkable route below.
const palaceArt=(()=>{
 const gold=0xffdb91,cream=0xfff0d7,bronze=0xab6d3e;
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]],lamps=[],skyLayers=[];
 let tiles,upper,upperCodes,veil;
 function reset(){
  if(veil){veil.removeFromParent();veil.material.dispose();veil.geometry.dispose()}
  tiles=upper=upperCodes=veil=null;
  for(const [map] of skyLayers)map.offset.set(0,0);
  lamps.length=skyLayers.length=0
 }
 function prepare(id,codes,types){
  upper=types;upperCodes=codes;
  tiles=[terrain.bottom,terrain.top].map(layer=>new Uint16Array(raw64(layer.tiles)))
 }
 function put(name,x,z,w,h,d,y,angle=0,tint=0,glow=0){
  const o=shrineModel(name,active,x,z,w,h,d,y,angle,tint,glow);
  o.userData.bridge=true;return o
 }
 // The temple lantern already carries the EOW brass rim. Reuse just
 // that fitting behind the LA flame, preserving the stand and wick.
 function lampRim(x,z,y,size,castle=false,parent=active){
  if(!cache.FlameLantern)asset('FlameLantern',new T.Group());
  const loop=cache.FlameLantern.root.getObjectByName('Carry loop').clone();
  // Keep the brass visible but dark when a puzzle wick is out.
  shrineTint(loop,castle?0x9fe5df:0xe4b877,castle?0x287a61:0x502709);
  loop.scale.set(.55*size,.52*size,.38*size);
  loop.position.set(x,y+.21*size,z-.104*size);
  loop.userData.bridge=true;
  parent.add(loop)
 }
 // The palace and castle both use a tile-wide top quad for each US
 // floor. Distances live on those quads, so an inlay can never bridge
 // a hole, change the grate mesh or raise the walking surface.
 function finishFloor(mesh,high,lights,castle=false){
  const {geometry,material}=mesh;
  if(geometry.userData.finishedFloor)return;
  geometry.userData.finishedFloor=true;
  const {position:p,color:c}=geometry.attributes;
  const edge=new Uint8Array(4*p.count).fill(1);
  const tint=castle?[.36,2.25,1.51]:[1.42,.77,.21];
  const tile=(plane,x,z)=>x<0||x>=W||z<0||z>=H?0:plane[z*W+x];
  const masonry=t=>t>=916&&t<=929||t>=949&&t<=960||t>=432&&t<=435;
  const open=t=>t===8||t===784||t>=803&&t<=831||t===1319;
  const interior=terrain.area===112||terrain.area===136;
  let exposed=false;
  for(let i=0;i<p.count;i+=4){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
   if(x%1||z%1||p.getX(i+2)!==x+1||p.getZ(i+2)!==z+1)continue;
   // The Wind altar has a lifted lower plane as well as an upper deck.
   const altar=!castle&&terrain.no===0&&x>=26&&x<33&&z>=10&&z<17;
   const raised=y>(altar?1.4:.5),plane=raised?high:landTypes;
   const current=tile(plane,x,z);
   if(!current||masonry(current))continue;
   // N, E, S, W in the winding of the existing NW, SW, SE, NE quad.
   for(let j=0;j<4;j++){
    const [dx,dz]=dirs[j],t=tile(plane,x+dx,z+dz);
    const lip=interior&&raised&&t>=936&&t<=939;
    if(!open(t)&&!lip&&(!raised||t!==0&&t!==940))continue;
    const below=tile(landTypes,x+dx,z+dz);
    if(raised&&below>=135&&below<=138)continue;
    edge[4*(i+(4-j)%4)+j]=0;
    edge[4*(i+3-j)+j]=0;
    exposed=true
   }
   for(let k=i;k<i+4;k++){
    const u=p.getX(k),v=p.getZ(k);
    let walls=0,overhead=0,glow=0;
    for(let b=v-1;b<=v;b++)for(let a=u-1;a<=u;a++){
     if(masonry(tile(plane,a,b)))walls++;
     // Carry the shadow of a crossing across the lower path. Shared
     // vertices soften the transition at either end of the underpass.
     if(interior&&!raised){
      const t=tile(high,a,b);
      if(t===19||t>=834&&t<=838||t>=1284&&t<=1294)overhead++
     }
    }
    // Bake the local spill into the tint once, independent of clock
    // speed and light count. Keep the existing animated flame roots.
    for(const [a,b,h,s=1] of lights){
     const d=(u-a)**2+(v-b)**2+2*(y-h+.68*s)**2;
     glow=Math.max(glow,Math.max(0,1-d/(8*s*s))**3)
    }
    const shade=(1-Math.min(walls,2)*.24)*(interior&&raised?1.12:1-overhead*.085);
    c.setXYZ(k,c.getX(k)*(shade+tint[0]*glow),
     c.getY(k)*(shade+tint[1]*glow),c.getZ(k)*(shade+tint[2]*glow))
   }
  }
  if(!exposed)return;
  geometry.setAttribute('ledge',new T.BufferAttribute(edge,4));
  material.onBeforeCompile=shader=>{
   shader.uniforms.inlay={value:new T.Color(castle?0x64dacc:0xffbf55)};
   shader.vertexShader='attribute vec4 ledge; varying vec4 vLedge;\n'+shader.vertexShader.replace(
    '#include <uv_vertex>','#include <uv_vertex>\n vLedge=ledge;');
   shader.fragmentShader='uniform vec3 inlay; varying vec4 vLedge;\n'+shader.fragmentShader.replace(
    '#include <color_fragment>',`#include <color_fragment>
     float rim=min(min(vLedge.x,vLedge.y),min(vLedge.z,vLedge.w));
     float cut=1.-smoothstep(.105,.18,rim);
     float lip=1.-smoothstep(.033,.087,rim);
     diffuseColor.rgb*=1.-.52*cut;
     diffuseColor.rgb+=inlay*lip*.65;`)
  }
 }
 // The room script owns timing, rotor speed, gusts and platform travel.
 function fan(x,z,y,type){
  const o=group(active,x,y,z);
  o.rotation.y=-type*pi/2;
  const ring=group(o,0,.67,.475);ring.rotation.x=pi*.31;
  shrineModel('ObjPedestal',ring,0,0,1.08,.32,1.08,-.21,0,0x68b4f4,0x1e355e);
  shrineModel('ShrinePlate',ring,0,0,.91,.047,.91,.097,0,0x183363);
  const rotor=o.userData.rotor=group(ring,0,.21,0);
  rotor.rotation.x=pi/2;
  shrineModel('PalaceRotor',rotor,0,0,.82,.078,.82,-.006,0,0xa0e6ff,0x53779c).rotation.x=-pi/2;
  return o
 }
 function platform(x,z,y,type){
  const o=group(active,x,y,z),[w,d]=[[2,1],[1,2],[2,2],[3,3]][type];
  shrineModel('PalacePlate',o,0,0,w,.37,d,-.374,0,0xffd294,0x6a3711);
  shrineModel('ObjPedestal',o,0,0,w-.13,.094,d-.13,-.09,0,0x9fe5ff,0x295a7e);
  shrineModel('PalaceFloat',o,0,0,.65,.025,.65,.001,pi/4,0xffd596,0xbd7725);
  return o
 }
 function hatch(x,z,y=shrineStep){
  const o=group(active,x,y,z);
  for(const dx of [-.5,.5])for(const dz of [-.5,.5])
   shrineModel('PalaceGrate',o,dx,dz,1,.063,1,-.067,0,cream,0x83685e);
  for(const [dx,dz] of dirs)
   shrineModel('WoodFenceSingle',o,.929*dx,.929*dz,1.99,.13,.142,-.071,dx?pi/2:0,gold,0x9d5418);
  return o
 }
 function skyFloor({top,quad},boss){
  // The actual Eagle's Tower sky and cloud layers scroll at different
  // rates. A separate depth plane keeps their shadows off the walkways.
  const x=-32,z=-33,r=W+32,b=H+32;
  top('palaceSky',x,z,r,b,-10.65,new T.Color(.85,1.28,1.57),1,[x/19,z/25,r/19,b/25]);
  for(const [k,h,scale,strength] of [[2,-9.5,15,.55],[3,-8.7,18,.21],[4,-7.3,13,.4],[5,-6.8,19,.33]]){
   const a=strength*(boss?.91:.71);
   const span=scale*(k>3?.47:1.26);
   quad('palaceCloud'+k,[x,h,z],[x,h,b],[r,h,b],[r,h,z],
    [x/scale,z/span,x/scale,b/span,r/scale,b/span,r/scale,z/span],
    new T.Color(4.44,5.1,5.62),[.78,1.1,1.1,.78],[a,a,a,a])
  }
 }
 function post(x,z,y,h=1.1,w=.74){
  put('StonePillar',x,z,w,h,w,y-.037,0,gold,0x775326);
  put('ObjPedestal',x,z,w*1.14,.17,w*1.14,y+h-.112,0,cream,0xbb8231)
 }
 function lamp(x,z,y){
  put('ObjDungeonStandLamp',x,z,.76,.82,.76,y,0,gold,0x4c2810);
  lampRim(x,z,y,1,false);
  lamps.push([x,z,y+.7])
 }
 function arch(x,z,y){
  // The Big Key shutter occupies all three doorway tiles. Keep the
  // moving panels visible between the piers, including the south return.
  const wide=landTypes[(z|0)*W+(x|0)]===980,near=z>H-3;
  const overhead=upper[((z|0)-1)*W+(x|0)]===19;
  const piers=near||wide||overhead,span=wide?1.72:overhead?.81:1.04,h=near?.68:1.47;
  if(!piers)z-=.54;
  for(const a of [-1,1]){
   post(x+span*a,z,y,h,.37);
   if(piers)skyArt.slab(x+span*a,z,.24,.084,.24,y+h+.031,'glaze',pi/4)
  }
  if(piers)return;
  skyArt.slab(x,z,2*span+.42,.215,.49,y+h-.041,'indigo');
  skyArt.slab(x,z,2*span+.5,.094,.55,y+h+.152,'bronze');
  skyArt.slab(x,z,2*span+.56,.118,.63,y+h+.23,'glaze');
  put('ObjPedestal',x,z+.3,.46,.126,.41,y+h+.116,0,cream,0xc48311).rotation.x=pi/2
 }
 function vignette(){
  const points=Array.from({length:lamps.length+1},()=>new V());
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
   uniforms:{spots:{value:points},ratio:{value:1}},
   vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(p,0.,1.);}',
   fragmentShader:`varying vec2 p;uniform vec3 spots[${points.length}];uniform float ratio;
    void main(){float a=1.;for(int i=0;i<${points.length};i++){
     vec3 s=spots[i];a=min(a,smoothstep(.35*s.z,s.z,length((p-s.xy)*vec2(ratio,1.))));
    }gl_FragColor=vec4(.008,.015,.045,.925*a);}`});
  veil=new T.Mesh(new T.PlaneGeometry(2,2),mat);veil.frustumCulled=false;veil.renderOrder=900;active.add(veil);
  veil.onBeforeRender=(_,scene,camera)=>{
   mat.uniforms.ratio.value=(camera.right-camera.left)/(camera.top-camera.bottom);
   for(let j=0;j<points.length;j++){
    const p=points[j],pos=hero.position;
    const [x,z,y]=j?lamps[j-1]:[pos.x,pos.z,pos.y+.54];
    p.set(x,y,z).project(camera);
    p.z=(j?3:dungeon.temple?.lit?5.8:1.83)*camera.zoom/camera.top
   }
  }
 }
 function stair(x,z,t,top){
  const i=x+W*z,vertical=t<=136;
  if(vertical?z>0&&landTypes[i-W]===t:x>0&&landTypes[i-1]===t)return;
  const angle=[0,pi,pi/2,-pi/2][t-135];
  const y=terrain.no===0&&z===14?shrineStep:0;
  top('palaceStone',x,z,x+(vertical?1:2),z+(vertical?2:1),y-.045,0xffdb9f,2);
  const u=x+(vertical?.5:1),v=z+(vertical?1:.5);
  put('PanelUpstairs',u,v,1.07,shrineStep+.051,2.116,y-.043,angle,cream,0x86501c);
  for(let j=0;j<4;j++){
   const offset=.872-.468*j;
   skyArt.slab(u+sin(angle)*offset,v+cos(angle)*offset,.963,.046,.123,
    y+(shrineStep+.051)*(j+1)/4-.071,'bronze',angle)
  }
 }
 function border(x,z,c,y,grate){
  if(!c||c>=15)return;
  const edges=[[12,0,-1],[5,1,0],[3,0,1],[10,-1,0]];
  let rest=c;
  for(const [bits,dx,dz] of edges)if((c&bits)===bits){
   // Shorten the side rail at a three-quarter bend so the two
   // bevels meet without overlapping on the inside of a corner.
   const cut=dx&&((c&12)===12?1:(c&3)===3?-1:0),trim=cut?(grate?.25:.334):0;
   const span=(grate?1:.985)-trim,u=x+.5+dx*.33,v=z+.5+dz*.33+cut*trim*.5;
   // The lower path passes under the grating. Keep the rim low and
   // the uprights clear of the Minish lane under the western bend.
   if(grate)put('WoodFenceSingle',u,v,span,.17,dx?.148:.173,y-.049,dx?pi/2:0,gold,0x945636);
   else{
    skyArt.slab(u,v,span,.185,.294,y-.049,'indigo',dx?pi/2:0);
    skyArt.slab(u,v,span,.068,.327,y+.123,'bronze',dx?pi/2:0)
   }
   rest&=~bits
  }
  for(let j=0;j<4;j++)if(rest&(8>>j))
   put('ObjPedestal',x+.25+.5*(j%2),z+.25+.5*(j>>1),.406,.24,.406,y-.05,0,gold,0xa96c27)
 }
 const diagonals=new WeakMap();
 function corner(x,z,c){
  // Taper both bevels into the blocked triangle on diagonal stair runs.
  const dx=c===16||c===18?1:-1,dz=c<18?1:-1,turn=Math.atan2(dx,dz),h=c<18?.66:.36;
  for(const [tone,bottom,rise] of [['indigo',-.037,h+.032],['glaze',h-.025,.12]]){
   const mesh=skyArt.slab(x+.25*dx,z+.25*dz,1.35,rise,.675,bottom,tone,turn);
   const g=mesh.geometry;
   if(!diagonals.has(g)){
    const shape=g.clone(),p=shape.attributes.position,depth=cache.ObjDungeonCollapseTileLv01.size.z;
    for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*Math.max(.018,.5-p.getZ(i)/depth));
    shape.computeVertexNormals();shape.computeBoundingBox();shape.computeBoundingSphere();
    diagonals.set(g,shape)
   }
   mesh.geometry=diagonals.get(g)
  }
 }
 function courses(cells){
  // Group adjacent cells into sections. This keeps the coping continuous
  // without spanning gaps, doors or a different walking plane.
  for(const [i,level] of cells){
   const n=i-W,t=landTypes[n],c=groundCodes[n];
   // Lower the front row, except where its top is the walkable landing
   // between the two stair flights below the whirlwind.
   if(level===2||level===3){
    if(t&&t!==784&&t!==8&&!(t>=803&&t<=826)&&!cells.has(n)&&c!==15&&c!==24&&c!==38)
     cells.set(i,1)
   }
  }
  for(const [i,level] of cells){
   const x=i%W,z=i/W|0;
   let a=1,b=1;
   while(a<6&&x+a<W&&cells.get(i+a)===level)a++;
   while(b<6&&cells.get(i+b*W)===level)b++;
   const vertical=b>a,len=Math.max(a,b),turn=vertical?pi/2:0;
   for(let j=0;j<len;j++)cells.delete(i+j*(vertical?W:1));
   const u=x+(vertical?.5:len*.5),v=z+(vertical?len*.5:.5);
   const h=level===0?.34:level===1?.71:level===2?1.32:level===4?shrineStep*2+.21:
    level===5?shrineStep-.055:shrineStep+.35;
   skyArt.course(u,v,len,turn,0,h+.055,level===5?'bronze':'glaze')
  }
 }
 function scenery(n){
  for(const e of palaceROM.entities[room]){
   if(e.kind!=='object')continue;
   const x=e.x/16,z=e.y/16;
   if(e.subtype===161){
    arch(x,z,0);
    put('PanelUpstairs',x,z,1.03,.61,1.02,-.03,n===47?0:pi,cream,0x824815);
    if(n===47)for(const d of [-3.5,3.5])lamp(x+d,z+.54,.47)
   }
   if(e.subtype===174){
    // FloatingBlock is a background sprite. Its seven forms never
    // provide a landing surface or a collision tile beneath the ride.
    const [w,d]=[[1,1],[2,1],[1,2],[1,1],[1,1],[1,2],[2,1]][e.type];
    put('PalaceFloat',x,z,w*.86,.31,d*.86,-.61,0,0xc59b82,0x4e3a58)
   }
  }
  if(n===3){
   for(const x of [19,26])lamp(x,3.21,.29);
   for(const x of [16,29])put('PalaceHanging',x,3.22,.39,1.16,1.76,.12,-pi/2,0xb7d8ff,0x1e1b67)
  }
  if(n===0)for(const x of [26.5,32.5])
   put('PalaceHanging',x,16.04,.39,.99,1.57,.985,-pi/2,0xb7d8ff,0x1e1b67);
  if(n===0||n===3||n===8)for(let i=0;i<W*H;i++){
   if(landTypes[i]===980&&landTypes[i-W]!==980)arch(i%W+.5,(i/W|0)+1.2,0)
  }
 }
 function build(api){
  const {top,quad}=api;
  const n=terrain.no,boss=terrain.area===113;
  land.userData.daylight=n!==50;
  skyFloor(api,boss);
  if(boss)return;
  const walls=new Map(),types=[landTypes,upper],masks=[groundCodes,upperCodes];
  const index=(x,z)=>x<0||x>=W||z<0||z>=H?-1:x+z*W;
  const grate=i=>upper[i]===834||upper[i]>=835&&upper[i]<=838||upper[i]>=1284&&upper[i]<=1294||
   upper[i]===19&&[1458,1467,1470].includes(tiles[1][i]);
  const loose=t=>t>=803&&t<=826;
  const bridge=t=>t===54||t===55;
  const stairs=t=>t>=135&&t<=138;
  const wall=t=>t>=916&&t<=929||t>=949&&t<=960||t>=432&&t<=435;
  const carpet=(i,l=0)=>types[l][i]===787||!l&&types[l][i]===11&&tiles[l][i]>=1280&&tiles[l][i]<=1335;
  const plain=new T.Color(4.68,3.71,2.85),high=new T.Color(7.23,6.11,4.12);
  const coping=new T.Color(8.7,5.6,2.1);
  const pit=(a,b)=>loose(landTypes[index(a,b)]);
  const blue=new T.Color(.79,1.72,2.88);
  const openings=palaceROM.entities[room].filter(e=>e.kind==='object'&&(e.subtype===159||e.subtype===161));
  // Close the vertical face between the top tread and its landing. Each
  // flight remains independent on the double staircase to the whirlwind.
  for(let i=0;i<W*H;i++)if(stairs(landTypes[i])){
   const x=i%W,z=i/W|0,t=landTypes[i];
   const [dx,dz]=[[0,-1],[0,1],[-1,0],[1,0]][t-135];
   if(landTypes[index(x+dx,z+dz)]===t)continue;
   const a=x+.5+dx*.5,b=z+.5+dz*.5;
   const y=(n===0&&z===14?2:1)*shrineStep;
   api.skirt('palaceWall',a+dz*.535,b-dx*.535,a-dz*.535,b+dx*.535,y-shrineStep-.04,y,cream);
   put('PalacePlate',a,b,1.032,.094,.28,y-.093,dx?pi/2:0,cream,0x965627)
  }
  function gap(i,l){
   const t=types[l][i];
   return !t||!l&&(loose(t)||t===784&&upper[i]!==19)||l&&(t===940||grate(i))
  }
  function surface(i,x,z,y,l,color){
   const u=x+.5,v=z+.5;
   if(carpet(i,l)){
    top('palaceBlue',x,z,x+1,z+1,y,blue,4);
    for(const [dx,dz] of dirs)if(!carpet(index(x+dx,z+dz),l)){
     const a=u+dx*.445,b=v+dz*.445,w=dx?.055:.5,d=dz?.055:.5;
     top('palaceTile',a-w,b-d,a+w,b+d,y+.01,new T.Color(10.3,4.71,.96),1)
    }
   }else{
    // One light flagstone per square, with small variations in the
    // weathered faces. Sample the split texture instead of alternating
    // its dark and pale halves as a high-contrast chessboard.
    const a=sin(i*7.37)>0?.5:0,b=a;
    const f=.94+.055*cos(i*3.517);
    top('palaceStone',x,z,x+1,z+1,y,color,1,[a+.001,b+.001,a+.499,b+.499],[f,f,f,f])
   }
   for(const [dx,dz] of dirs)if(gap(index(x+dx,z+dz),l)){
    const a=u+dx*.5,b=v+dz*.5;
    if(!l&&pit(x+dx,z+dz))dungeonLip(quad,x,z,y,dx,dz,pit,'palaceWall',coping);
    const side=(lo,hi,tint)=>quad('palaceWall',
     [a+dz*.5,hi,b-dx*.5],[a+dz*.5,lo,b-dx*.5],[a-dz*.5,lo,b+dx*.5],[a-dz*.5,hi,b+dx*.5],
     [0,.9,0,.48,.5,.48,.5,.9],tint,[1,.71,.71,1]);
    side(y-.136,y,new T.Color(6.12,3.42,1.1));
    side(y-.78,y-.136,new T.Color(2.06,1.56,1.7));
    side(y-1.08,y-.78,new T.Color(.71,1.03,2.58))
   }
  }
  for(let l=0;l<=1;l++)for(let i=0;i<W*H;i++){
   const t=types[l][i],c=masks[l][i],tile=tiles[l][i];
   const x=i%W,z=i/W|0,u=x+.5,v=z+.5;
   const altar=n===0&&x>=26&&x<33&&z>=10&&z<17,y=(l+(altar?1:0))*shrineStep;
   if(!t||t===8||t===784||loose(t))continue;
   if(l){
    if(t===112&&landTypes[i]===784){surface(i,x,z,y,l,high);lamp(u,v,y);continue}
    if(t===112||t===940||t===942||t>=161&&t<=170||t>=232&&t<=234||t>=248&&t<=250)continue;
    if(grate(i)){
     if(t>=835&&t<=838)continue;
     put('PalaceGrate',u,v,1.021,.067,1.021,y-.069,0,cream,0x866e64);
     border(x,z,c,y,true);continue
    }
    // Upper plane collision curtains flank the raised walkways. Place
    // their coping on the wall beneath, leaving stair landings clear.
    if(t>=936&&t<=939)continue;
    // At the south ends of the Spiny and fire bar galleries the
    // entire parapet sits on the upper map, with void underneath.
    if(c===15&&wall(t)&&landTypes[i]===784){
     walls.set(i,3);continue
    }
    if(t===19&&landTypes[i]!==784)continue
   }
   if(bridge(t)){
    if(n===12||n===44||n===48)continue;
    put('PalacePlate',u,v,t===55?.999:.92,.18,t===55?.92:.999,-.182,0,cream,0x746e64);
    for(const a of [-.26,0,.26])put('WoodFenceSingle',u+(t===55?a:0),v+(t===55?0:a),
     .856,.086,.173,-.067,t===55?pi/2:0,cream,0x7d685f);
    continue
   }
   if(stairs(t)){stair(x,z,t,top);continue}
   if(t===145||t===146){
    put(t===145?'PanelUpstairs':'PanelDownstairs',u,v,1.04,.63,1.12,y-(t===145?.081:.63),0,gold,0x503011);
    if(landTypes[i-W]===157){
     api.skirt('palaceWall',x,z-1,x+1,z-1,-.06,shrineStep,gold);
     arch(u,z-.09,0)
    }
    continue
   }
   if(t===113){
    top('palaceStone',x,z,x+1,z+1,y-.09,0x64413b,1);
    put('ObjPedestal',u,v,.79,.07,.79,y-.072,0,0x211328);
    continue
   }
   if(t>=897&&t<=915){
    surface(i,x,z,y,l,l?high:plain);
    const side=t<=899||t===909||t===911;
    skyArt.course(u,v,1,side?pi/2:0,y,.392,'glaze',t>=903&&t<=911?1:.73);continue
   }
   const underGrate=!l&&grate(i);
   if(!l&&(wall(t)||t>=225&&t<=247&&c===15)){
    if(openings.some(e=>abs(u-e.x/16)<.84&&abs(v-e.y/16)<.84)){
     surface(i,x,z,0,0,plain);continue
    }
    if(c>=16&&c<=19){
     surface(i,x,z,y,l,plain);
     corner(u,v,c)
    }else if(c===15){
     if(upper[i]===19&&!underGrate)surface(i,x,z,shrineStep,1,high);
     else{
      surface(i,x,z,0,0,plain);
      const crown=n===0&&z>=7&&z<16&&x>=24&&x<35;
      // The lower staircase's stonework supports the intermediate
      // landing. Keep its top flush with the green warp and container.
      const landing=n===0&&t===916&&(z===17||z===18)&&x>=24&&x<35;
      walls.set(i,landing?(x>=26&&x<33?5:0):underGrate?0:crown?4:upper[i]>=936&&upper[i]<=939?3:t===949||z>=H-2?1:2)
     }
    }else{
     surface(i,x,z,y,l,plain);border(x,z,c,y,false)
    }
    continue
   }
   surface(i,x,z,y,l,l?high:n===12?new T.Color(2.76,3.35,5.51):plain);
   if(t===112){
    if(tile===22)put('ObjSquareBlock',u,v,.88,.62,.88,y-.02,0,bronze,0x602713);
    else if(tile===240)lamp(u,v-.27,y);
    else if(landTypes[i-W]!==112)post(u,v-.19,y,1.17);
    else skyArt.course(u,v,1,0,y,.404,'glaze');
    continue
   }
   if(t===118)lamp(u,v,y);
   if(t===788)put('ObjSpikeTile',u,v,.955,.267,.955,y-.023,0,0xc9c6eb,0x513551);
   if(t===786)top('palaceTile',x+.016,z+.016,x+.984,z+.984,y+.009,new T.Color(6.7,2.4,1.62),1,[0,0,1,1]);
   if(t===982||t===1141||t===1145||t===1213){
    if(t===982&&tile===1283)top('altarSeal',27,10,32,14,y+.026,new T.Color(2.32,2.56,1.64),1,[0,0,1,1])
   }
   if(t===38)put('PalacePlate',u,v,.76,.081,.76,y-.066,0,0xddb698,0x664522);
   if(tile===1408||n===12&&tile===1584)top('altarSeal',x,z-1,x+3,z+2,y+.016,
    n===12?new T.Color(.82,2.67,6.91):new T.Color(1.93,2.48,2.65),1,[0,0,1,1]);
   if(t>=123&&t<=126){
    const turn=[0,pi,-pi/2,pi/2][t-123];
    const a=v+(t===123?.28:t===124?-.24:0);
    put('ObjCaveRock',u,a,.79,.49,.58,y-.04,turn,0x1d192b);
    for(const d of [-1,1])put('PalacePlate',u+d*.43*cos(turn),a+d*.43*sin(turn),.183,.61,.42,y,turn,cream,0x998eaf);
    put('PalacePlate',u,a,.99,.155,.48,y+.55,turn,gold,0x8c7c97)
   }
   if(t!==1141&&t!==1145&&t!==1213)border(x,z,c,y,false)
  }
  courses(walls);scenery(n)
 }
 function populate(){
  for(const mesh of land.children){
   const key=mesh.name.slice(8);
   if(!key.startsWith('palace'))continue;
   if(!land.userData.daylight)daylight.terrain(mesh.material,key);
   if(key==='palaceStone'||key==='palaceBlue')finishFloor(mesh,upper,lamps);
   if(key==='palaceSky'||key.startsWith('palaceCloud')){
    mesh.receiveShadow=false;
    if(mesh.material.map.wrapT!==T.MirroredRepeatWrapping){
     mesh.material.map.wrapT=T.MirroredRepeatWrapping;
     mesh.material.map.needsUpdate=true
    }
    const k=key==='palaceSky'?0:Number(key.slice(-1));
    skyLayers.push([mesh.material.map,k])
   }
  }
  for(const [x,z,y] of lamps)shrineFire(group(active,x,y,z),0,0,0,.74);
  if(terrain.no===50)vignette()
 }
 function animate(dt){
  for(const [map,k] of skyLayers)
   map.offset.x=(map.offset.x+dt*(.0028+k*.004)*(terrain.area===113?3:1))%1
 }
 return {reset,prepare,build,populate,animate,fan,platform,hatch,lampRim,finishFloor}
})();
