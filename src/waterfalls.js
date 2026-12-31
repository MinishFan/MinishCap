'use strict';
// A whole cascade shares one bent Angler's Waterfall surface. Only the
// artwork reads these rectangles. Swimming, drift and exits use the room.
const waterfalls=(()=>{
 const clock={value:0},shapes=new Map();
 let sheet,drops,source,foam;
 // Let pools use the same Field texture and clock without building a fall.
 function foamMap(){
  if(!foam){
   foam=albedoMap(waterfallBitmaps.foam);
   foam.colorSpace=T.NoColorSpace
  }
  return foam
 }
 function materials(){
  if(sheet)return;
  source=asset('ObjAnglersWaterfall',new T.Group()).children[0];
  const wave=albedoMap(waterfallBitmaps.wave),foam=foamMap();
  const relief=albedoMap(waterfallBitmaps.normal);
  relief.colorSpace=T.NoColorSpace;
  sheet=new T.MeshBasicMaterial({map:wave,transparent:true,depthWrite:false,side:T.DoubleSide});
  sheet.forceSinglePass=true;
  sheet.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{fallTime:clock,froth:{value:foam},relief:{value:relief}});
   const common='uniform float fallTime; varying vec4 vFall;\n';
   shader.vertexShader=common+'attribute vec4 flow;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vFall=flow;
    vec3 transformed=position;
    float swell=sin(uv.x*13.+fallTime*6.283185)*cos(uv.x*21.-fallTime*9.424778);
    transformed.y+=swell*.08*flow.w;
    transformed.z+=swell*.065*flow.w;
   `);
   shader.fragmentShader=common+'uniform sampler2D froth,relief;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    // The Field maps scroll downstream at different rates. Stretch the
    // normal detail along the fall, then let it fan out in the pool.
    float edge=vFall.x, lip=vFall.y, foot=vFall.z;
    vec2 p=vMapUv;
    vec2 current=vec2(p.x*.52,p.y*.14-fallTime*.5);
    vec3 n=texture2D(relief,current*vec2(1.27,1.25)+vec2(.1,-fallTime*.125)).rgb*2.-1.;
    vec3 water=texture2D(map,current+n.xy*.032).rgb;
    float stream=texture2D(froth,vec2(p.x*.72,p.y*.118-fallTime*.375)+n.xy*.013).r;
    float spray=texture2D(froth,p*vec2(.79,.83)+vec2(0.,-fallTime*.625)+n.xy*.029).r;
    float crest=1.-smoothstep(.0,.32,abs(lip-.21-.21*spray));
    float gloss=smoothstep(.72,.99,dot(normalize(n),normalize(vec3(-.6,.38,.84))));
    vec3 body=mix(vec3(.002,.11,.32),vec3(.055,.54,.67),stream);
    body=mix(body,water*vec3(.42,.89,1.),.28);
    body+=vec3(.44,.67,.67)*(gloss*.31+crest*.5+smoothstep(.68,.97,stream)*.86);
    body*=.55+.45*smoothstep(.0,.27,edge);
    float shore=foot+.42*(spray-.46);
    float frothLine=1.-smoothstep(.02,.37,abs(shore));
    float ripple=sin(foot*14.-fallTime*9.424778+spray*2.7+sin(p.x*7.)*.6);
    float arc=smoothstep(.62,.95,ripple)*smoothstep(.13,.41,foot);
    float bubbles=clamp(frothLine*.62+.68*arc+vFall.w*spray*.68,0.,1.);
    diffuseColor.rgb=mix(body,vec3(.83,1.,1.),bubbles);
    float fade=1.-smoothstep(.04,1.,shore);
    fade*=.73+.27*smoothstep(.0,.31,lip);
    float width=smoothstep(.0,.088,edge+.043*n.x);
    diffuseColor.a*=width*fade*mix(.36+.61*arc,.96,1.-smoothstep(.0,.53,foot));
   `)
  };
  // Each chip of the same LA quartz used for rain follows a short arc.
  // Its phase comes from placement, leaving the game RNG untouched.
  drops=new T.MeshBasicMaterial({color:0xe6ffff});
  drops.onBeforeCompile=shader=>{
   shader.uniforms.fallTime=clock;
   shader.vertexShader='uniform float fallTime;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #ifdef USE_INSTANCING
     vec3 origin=instanceMatrix[3].xyz;
     float seed=fract(dot(origin.xz,vec2(9.713,5.173)));
     float age=fract(fallTime*1.5+seed);
     transformed*=sin(age*3.14159);
    #endif
    #include <project_vertex>
    #ifdef USE_INSTANCING
     vec3 offset=vec3((seed-.5)*age*.97,age*(1.-age)*(1.13+1.4*seed),age*.63);
     gl_Position+=projectionMatrix*viewMatrix*vec4(offset,0.);
    #endif
   `)
  }
 }
 // The positive Y face of the native model runs from UV (1,0) at its
 // northwest corner to (0,1) at the southeast. Subdivide that face once
 // per profile so the lip curves over and the foot flattens into a pool.
 function surface({key,x,z,width,length,level,rise,split,spill,step},side){
  const k=key+':'+side;
  if(shapes.has(k))return shapes.get(k);
  const {position,uv}=source.geometry.attributes;
  const pos=[],coords=[],flow=[],index=[];
  const across=side?12:20,along=Math.max(16,Math.ceil(length*2.5));
  const size=cache.ObjAnglersWaterfall.size;
  const len=Math.hypot(length,rise),end=z+length;
  const offset=Math.min(rise*.79,length*.75);
  for(let j=step?-1:0;j<=along+(spill?8:0);j++){
   const v=Math.min(1,Math.max(0,j/along)),wash=Math.max(0,(j-along)/8);
   const t=.5+((1-v)*position.getZ(6)+v*position.getZ(4))/size.z;
   const v0=(1-v)*uv.getY(6)+v*uv.getY(4);
   const fork=Math.min(1,Math.max(0,(t-.18)*2.5)),gap=split*fork*fork*(3-2*fork);
   const depth=rise?end-(length-offset)*(1-t)**2:z+length*t;
   const y=level(depth)+rise*(1-t*t)+(j<0?step:0);
   const foot=(t-1)*len+wash*1.08;
   const impact=spill?Math.max(0,1-Math.abs(foot)*2.65):0;
   for(let i=0;i<=across;i++){
    const u=i/across;
    const s=.5+((1-u)*position.getX(4)+u*position.getX(5))/size.x;
    const u0=(1-u)*uv.getX(4)+u*uv.getX(5);
    const f=side?side*(gap+(width/2-gap)*s):width*(s-.5);
    const dist=Math.min(width/2-Math.abs(f),side?Math.abs(f)-gap+Math.max(0,.15-gap):width);
    const streak=Math.sin(11*f+x)*.54+Math.sin(17*f+z)*.46;
    const swell=impact*(.14+.089*streak);
    const round=1-(2*s-1)**2;
    const near=rise?.13*t+.075*streak+.2*round*(.65+t*.35):0;
    const flare=side?side*(2*s-1)*.32:f*.14;
    pos.push(f+flare*wash,y+swell,depth+near+wash*(.64+.47*round)-z);
    coords.push(x+width*(side?side*(1-u0)*.5:.5-u0),z+v0*len+wash-(j<0?step:0));
    flow.push(dist,len*t+(j<0?0:step),spill?foot:-1,impact);
    const q=pos.length/3-1;
    if(i&&q>across)index.push(q-across-2,q-1,q,q-across-2,q,q-across-1)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  geo.setAttribute('flow',new T.Float32BufferAttribute(flow,4));
  geo.setIndex(index);geo.computeVertexNormals();
  shapes.set(k,geo);return geo
 }
 function entrance(id,x,z){
  const here=e=>e.x===x*16&&e.y===z*16;
  if(id==='returnTown'&&townFusion.done(66))
   return townRoomsData.exits[id].find(e=>e.to==='h50_11'&&here(e));
  if(id==='h10_0'&&townFusion.done(19)){
   const gate=skyROM.exits[id].find(e=>e.to==='h51_9'&&here(e));
   if(gate)return gate
  }
  return dojoROM.exits[id]?.find(e=>e.fusion&&here(e)&&townFusion.done(e.fusion))
 }
 function draw(id,x,z,width,length){
  const end=z+length,gate=entrance(id,x,end-.5);
  const skyRoom=id==='h10_0'||id==='h26_0',templeRoom=terrain.area===96;
  const spring=id==='trilbySpring',town=id==='returnTown';
  const cave=id==='h50_11'||terrain.area===98||spring;
  const drop=skyRoom&&(length>4||end===H)||id==='d20'||templeRoom;
  // Follow the existing grade through the long gorge and Deepwood. In
  // Droplets the leaf and its rider travel on top of the current.
  const level=v=>{
   if(skyRoom)return skyVeil.ground(x,v)+.031;
   if(id==='d20')return shrineGroundHeight(x,v)-.143;
   if(templeRoom)return -.095;
   if(cave)return spring?.011:-.095;
   return -.19
  };
  const rise=drop?0:town?1.32:cave?1.53:1.78;
  const pool=level(end),size=town?.79:.87,split=gate?size*(town?.69:.89):0;
  const spill=end<H&&id!=='h96_13';
  // The upper channel ends exactly above the first lower water tile.
  // Carry the current over the riser without raising the swimming plane.
  const step=id==='h96_13'?shrineStep:id==='h26_0'?skyVeil.ground(x,z-.5)-skyVeil.ground(x,z):0;
  const key=[id,x,z].join(':');
  const root=group(active,x,0,z);root.userData.bridge=true;
  for(const side of gate?[-1,1]:[0]){
   const mesh=new T.Mesh(surface({key,x,z,width,length,level,rise,split,spill,step},side),sheet);
   mesh.name='LA waterfall';root.add(mesh)
  }
  if(gate){
   const frame=entrances.stone(active,gate.x/16,pool-.04,gate.y/16,size,'flooded');
   frame.userData.bridge=true;
   // A mossy shoulder behind the keystone parts the stream above the
   // tunnel. Recess the arch itself to leave a strip of dark, swimmable water.
   const crown=town?1.63:1.88;
   shrineModel('ObjCaveRock',frame,0,-.78,2.1,crown,1.38,.03,.19,0xa0c9d1,0x1d3439);
   shrineModel('ShrineIvy',frame,.12,-.55,.97,.36,.83,crown-.24,2.91,0xade674)
  }
  if(spill)for(let j=0;j<width*5;j++){
   const u=(j+.45)/5-width/2;
   if(Math.abs(u)<split+.04)continue;
   const d=.039+.018*(1+Math.sin(j*4.3));
   const spray=shrineModel('ObjBlueQuartz',root,u,length+.15+.09*Math.sin(j),d,d*1.6,d,pool+.064,j);
   spray.traverse(m=>{if(m.isMesh){m.material=drops;m.castShadow=m.receiveShadow=false}})
  }
  // Keep the outer stones inside the bank, with their tips projecting
  // into the falling water. Leave the narrow town sluice in its masonry.
  if(!drop&&!town&&!cave)for(const d of [-1,1]){
   const a=d*(width*.5-.04),tint=skyRoom?0xe5b78b:0x9fc3b2;
   const h=.83+.19*Math.sin(x+z+1.62*d),lip=length-.44;
   shrineModel('ObjCaveRock',root,a,lip,.72,h,.81,pool-.15,d*2.6,tint,0x243b39);
   shrineModel('ObjRock',root,a-.08*d,length-.26,.53,.45,.56,pool-.19,d,0xcbddc4,0x29413f);
   shrineModel('ShrineIvy',root,a,lip,.63,.36,.67,pool+h-.27,d*1.47,0x9ddb72)
  }
 }
 function build(id){
  if(!landTypes.includes(60))return;
  materials();
  // Read the original bottom layer. A fusion replaces the last centre
  // tile(s) and the upper layer can repeat the crest of a drop.
  const tiles=new Uint16Array(raw64(terrain.bottom.types));
  for(let i=0;i<tiles.length;i++){
   if(tiles[i]!==60||i%W&&tiles[i-1]===60||tiles[i-W]===60)continue;
   let width=1,length=1;
   while(i%W+width<W&&tiles[i+width]===60)width++;
   while(tiles[i+length*W]===60)length++;
   draw(id,i%W+width/2,i/W|0,width,length)
  }
 }
 return {build,clock,foamMap,advance(dt){clock.value=(clock.value+dt)%128}}
})();
