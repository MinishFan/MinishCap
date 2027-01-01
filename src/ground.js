'use strict';
// The woods reuse type 427 for the earth under the trees, houses and the
// hidden tunnel. Keep the two buildings and the tunnel on their own footing.
function forestBankMask(types,tiles){
 return Uint8Array.from(types,(t,i)=>{
  if(groundCodes[i]!==15)return 0;
  // The ledges above the ford and along the high eastern path use
  // separate cliff faces and corners rather than the forest soil.
  if(t>=428&&t<=431||t>=920&&t<=927)return 1;
  if(t!==427||tiles[i]===794)return 0;
  const x=i%W,z=Math.floor(i/W);
  if(x>=25&&x<=31&&z>=34&&z<=37||x>=42&&x<=45&&z>=1&&z<=4)return 0;
  return 1
 })
}
function forestBankRise(x,z){
 return .77+.12*Math.sin(1.72*x+.64*z)+.073*Math.cos(z*2.85-x*.87)+.04*Math.sin(z*5.2+x*4.05)
}

function shallowWaterY(id,types,i){
 // In Minish Woods the two pool tiles at (54–55,12) sit inside the ford.
 // Use its waterline for the surface, reflections and swimming effects.
 const inFord=id==='woods'&&types[i-W]===58&&types[i+W]===58;
 return types[i]===56&&!inFord?-.035:-.23
}

// A single indexed mesh per surface family. The cartridge defines every cell.
// Walking height follows the rendered faces while collision stays in ROM space.
const {buildGround,disposeGround,updateGround,groundBase,groundHeight}=(()=>{
 const textures={}, meshes=[], batches=new Map(),stepMaterials=new Map(),pools=new Map();
 const relief=new Set(['rock','forest','earth','grass','dirt','meadow','masonry','shrineStone','crenelCliff']);
 let water,magma,windCrest;
 // Heights are in tile units. Separate placement from walkable overlays,
 // so a bridge never samples its own deck when being placed.
 let heights,overlays,interior,grid;
 const flat=()=>0;
 let base=flat;
 function groundBase(x,z){return base(x,z)}
 function groundHeight(x,z,bridgeLayer){
  if(x<0||x>=W||z<0||z>=H)return 0;
  let y=base(x,z);
  if(overlays)for(const o of overlays){
   if(x<o.x||x>o.r||z<o.z||z>o.b)continue;
   if(o.bridge)y=.04;
   else if(o.log){
    const t=Math.abs(z-o.z-.5);
    y+=.32*Math.sqrt(Math.max(0,1-(t/.27)**2))
   }else y=Math.max(y,o.y)
  }
  if(typeof townRoute!=='undefined'&&room==='returnTown')y=townRoute.height(x,z,y);
  return townBridge.height(x,z,y,bridgeLayer)
 }
 // The artwork and tile IDs identify whole terraces. A cliff edge in the
 // ROM represents a boundary between levels, not a row of freestanding blocks.
 function upper(id,x,z){
  switch(id){
   case 'field':
    if(x>=34&&x<48&&z>=20&&z<31)return .94;
    if(x>=57&&z>=13&&z<23)return .81;
    if(x<11&&z<13||x>=14&&x<22&&z<10||x>=22&&x<24&&z<13)return .84;
    break;
   case 'ruins0':case 'ruins1':case 'ruins4':return windArt.height(id,x,z);
   case 'wilds':case 'ranch':case 'lake':return wildArt.height(id,x,z);
   case 'trilby':return z<6&&x<19?.9:z>=43?-.63*clamp((x-11)/4):0;
   case 'center':return z<9?1.06:0;
   case 'east':return z<(x>=20&&x<29?12:11)?1.06:0;
   case 'north':
    if(x<10&&z<11)return .82;
    if(x<10&&z>=11&&z<26)return .41;
    if(x>=43&&z>=12&&z<28)return .64;
    break;
   case 'town':return z<24?.74:0;
   case 'returnTown':return z<(x<13||x>=47&&x<56?32:24)?.74:0;
   case 'woods':
    if(x<9&&z<11)return .83;
    if(x>=24&&x<47&&z<(x<28?13:x<33||x>=42?15:19)&&(x>=32||z>=6))return .93
  }
  return 0
 }
 const clamp=n=>Math.min(1,Math.max(0,n));
 function profile(id,types){
  overlays=[];
  if(!['town','returnTown'].includes(id)){
   for(let z=0;z<H;z++)for(let x=0;x<W;x++){
    const i=z*W+x;
    if(id==='woods'&&types[i]===365){
     let r=x+1;
     while(r<W&&types[z*W+r]===365)r++;
     overlays.push({x,z,r,b:z+1,log:true});x=r-1;continue
    }
    if(types[i]!==968)continue;
    const depth=types[i+W]===969?2:types[i+2*W]===969?3:0;
    if(!depth)continue;
    let r=x+1;
    while(r<W&&types[z*W+r]===968)r++;
    if(r-x>=2)overlays.push({x,z,r,b:z+depth,bridge:true});
    x=r-1
   }
  }
  const spans=overlays.filter(o=>o.bridge);
  grid=2*W+1;
  heights=new Float32Array(grid*(2*H+1));
  // Each half-tile vertex averages the incident terrace heights. Sloped
  // shoulders meet continuously at corners, including around ladder mouths.
  for(let j=0;j<=2*H;j++)for(let i=0;i<=2*W;i++){
   const x=i*.5,z=j*.5;
   let h=0;
   for(const dz of [-.25,.25])for(const dx of [-.25,.25]){
    const a=Math.max(0,Math.min(W-1,Math.floor(x+dx)));
    const b=Math.max(0,Math.min(H-1,Math.floor(z+dz)));
    h+=upper(id,a,b)*.25
   }
   if(id==='field'&&x<=24)h*=clamp((z-8)/1.5)*clamp((24-x)*.5);
   if(id==='field'&&x>=40&&x<=42&&z>=29&&z<=32)h=.94*(32-z)/3;
   if((id==='town'||id==='returnTown')&&Math.abs(x-(id==='town'?12.5:31.5))<=1.5&&z>=21&&z<=25)h=.74*(25-z)/4;
   if((id==='town'||id==='returnTown')&&z>=52)h+=townBridge.road(x,z);
   if(id==='north'&&x>=42)h*=clamp((x-42)*.25)*clamp((z-12)*.25);
   if(id==='north'&&x<10)h*=clamp((10-x)*.25);
   if(id==='court')h=.32*clamp((33-z)/3)+.44*clamp((18-z)/2)+.34*clamp(5-z);
   heights[j*grid+i]=h
  }
  base=(x,z)=>{
   if(x<0||x>=W||z<0||z>=H)return 0;
   const a=Math.floor(x*2),b=Math.floor(z*2),i=b*grid+a;
   const u=x*2-a,v=z*2-b;
   // Same NW–SE diagonal as quad(), so stepping onto a slope matches
   // the triangles exactly without CPU raycasting all scenery meshes.
   return (1-Math.max(u,v))*heights[i]+Math.min(u,v)*heights[i+grid+1]+
    (u>v?(u-v)*heights[i+1]:(v-u)*heights[i+grid])
  };
  return spans
 }
 function tex(name){
  if(textures[name])return textures[name];
  let done;pending.push(new Promise(r=>done=r));
  const t=new T.TextureLoader().load('data:image/webp;base64,'+groundBitmaps[name],done,undefined,done);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
  return textures[name]=t
 }
 // The outdoor grid carries distance to the dry bank in its reflection
 // vertices. Sandstone pools use the narrow ribbon around the rock toe.
 // Sample the same Field foam in world space so the wash turns the
 // corners without stretching or restarting at each tile.
 function shoreLight(shader){
  const ribbon=this.isMeshBasicMaterial;
  const vary='varying vec3 vShore;\n';
  shader.uniforms.shoreClock=waterfalls.clock;
  shader.uniforms.froth={value:waterfalls.foamMap()};
  shader.vertexShader=vary+'attribute float shore;\n'+shader.vertexShader.replace(
   '#include <uv_vertex>',`#include <uv_vertex>
    vShore=vec3(position.xz,shore);`);
  const wash=`
   float edge=1.-vShore.z;
   vec2 p=vShore.xy;
   float surge=texture2D(froth,p*.36+vec2(2.,-3.)*shoreClock/128.).r;
   float spray=texture2D(froth,p*1.04+vec2(-7.,5.)*shoreClock/128.).r;
   float lip=1.-smoothstep(.03,.37,edge);
   // The foreground lip hides the first part of the wash at 47 degrees.
   // Let the wave break a little farther out only on this side.
   vec2 slope=vec2(dFdx(edge),dFdy(edge));
   float reach=max(0.,slope.y)/max(.0001,length(slope));
   float crest=abs(edge-.05-.36*surge-.12*spray-.28*reach);
   float line=(1.-smoothstep(.018,.17,crest))*smoothstep(.31,.82,spray+surge*.18);
   float flecks=smoothstep(.68,.92,spray)*(1.-smoothstep(.24,.81,edge));
   float bubbles=clamp(.15*lip+.61*line+.36*flecks,0.,1.);`;
  shader.fragmentShader=vary+'uniform float shoreClock; uniform sampler2D froth;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',ribbon?'':`
    vec3 wave=texture2D(map,vMapUv).rgb;
    vec3 ripple=texture2D(map,vUv*vec2(1.37,2.48)-(vMapUv-vUv)*.72).rgb;
    diffuseColor.rgb*=wave*.57+ripple*.35+wave*ripple*2.;`)
   .replace('#include <color_fragment>',ribbon?wash+`
    float fringe=1.-smoothstep(.04,.94,edge);
    diffuseColor=vec4(mix(vec3(.013,.35,.47),vec3(.86,1.,1.),bubbles),
     min(.87,.41*fringe+bubbles));`:'#include <color_fragment>'+wash+`
    diffuseColor.rgb+=vec3(.72,1.14,1.23)*(.24*lip+1.42*bubbles)*vColor.g;`)
 }
 // Fit the nine-tile Wind Crest clearing to the same half-tile triangles
 // as the ground, including the slopes at Smith's house and Mt. Crenel.
 function crestBed({tx,ty,to}){
  const [surface,tint]=to==='h8_0'?['shrineStone',0x91c5ff]:
   to==='h10_0'||to==='flameGate'?['crenelOchre',0xe8a374]:
   to==='wilds'?['paving',0xffe6b9]:['earth',0xe6b695];
  const point=(u,v)=>{
   const x=tx/16+u*.5-1.5,z=ty/16+v*.5-1.5;
   return [x,base(x,z)+.004,z]
  };
  // Use the central three tiles of the six-tile textures. The outside
  // of the Castor Wilds plank atlas contains a perpendicular end board.
  for(let v=0;v<6;v++)for(let u=0;u<6;u++){
   const a=.25+u/12,b=.25+v/12,c=a+1/12,d=b+1/12;
   quad('crest_'+surface,point(u,v),point(u,v+1),point(u+1,v+1),point(u+1,v),
    [a,b,a,d,c,d,c,b],tint)
  }
 }
 function crestEdge(shader){
  // Measure distance to a rounded rectangle in the clearing's own UVs.
  // Feather the outer lip into the local turf, sandstone or cloud deck.
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 corner=max(2.*abs(vMapUv-.5)-.225,vec2(0.));
   float inset=.275-length(corner);
   diffuseColor.a*=smoothstep(.002,.063,inset);
   diffuseColor.rgb*=mix(.62,1.,smoothstep(.036,.103,inset));`)
 }
 function poolBank(){
  if(isShrineRoom(room))return {style:'shrineStone',tint:0x6a8fa2};
  if(terrain.area===96)return {style:'shrineMarble',tint:0x96cffa};
  if(terrain.area===104)return {style:'shrineStone',tint:0x9dacce};
  if(room==='village'||room==='side')return {style:'meadow',wall:'earth',tint:0x9bdc91};
  if(terrain.area===9)return {style:'forest',wall:'rock',tint:0x9888bf};
  return {style:'earth',wall:'rock',tint:0xc2b892}
 }
 // A shallow margin and the deeper channel can share a pool even if
 // their beds are at slightly different heights. Keep upper floors apart.
 function finishPools(){
  const sandstone=room==='crenel'||room==='h10_0'||room==='h26_0';
  const bank=poolBank();
  const outside=(x,z)=>x<0||x>=W||z<0||z>=H;
  for(const stack of pools.values())for(const {x,z,y,col,scale,shade,reflection} of stack){
   const nearby=(u,v)=>outside(u,v)?null:pools.get(v*W+u)?.find(p=>Math.abs(p.y-y)<.25);
   if(!sandstone&&reflection!==undefined&&landTypes[z*W+x]!==60){
    const wet=(u,v)=>outside(u,v)||landTypes[u+v*W]===60||!!nearby(u,v);
    const surface=reflection-.016;
    const level=terrain.area===96?Math.round(y/shrineStep)*shrineStep:surface+.078;
    crenelScenery.shore(quad,x,z,wet,surface,()=>level,bank)
   }
   // Only split tiles touching another tint. Shared edge colours hide
   // the square seam while the middle of a narrow ford keeps its colour.
   let mixed=false;
   for(let v=z-1;v<=z+1;v++)for(let u=x-1;u<=x+1;u++){
    const p=nearby(u,v);
    if(p&&p.col!==col)mixed=true
   }
   if(!mixed){
    quad('shallows',[x,y,z],[x,y,z+1],[x+1,y,z+1],[x+1,y,z],
     [x,z,x,z+1,x+1,z+1,x+1,z].map(n=>n/scale),col,shade);
    continue
   }
   const grid=Array.from({length:9},(_,i)=>{
    const a=i%3*.5,b=Math.floor(i/3)*.5,u=x+a,v=z+b;
    const tint=new T.Color(0);
    let count=0;
    for(let j=Math.ceil(v)-1;j<=v;j++)for(let k=Math.ceil(u)-1;k<=u;k++){
     const p=nearby(k,j);
     if(p){tint.add(new T.Color(p.col));count++}
    }
    const l=shade?(1-a)*((1-b)*shade[0]+b*shade[1])+a*((1-b)*shade[3]+b*shade[2]):1;
    return {p:[u,y,v],uv:[u/scale,v/scale],color:tint.multiplyScalar(l/count)}
   });
   for(const i of [0,1,3,4]){
    const points=[grid[i],grid[i+3],grid[i+4],grid[i+1]];
    quad('shallows',...points.map(q=>q.p),points.flatMap(q=>q.uv),0xffffff,points.map(q=>q.color))
   }
  }
  pools.clear()
 }
 // Large fields emit contiguous rows of triangles per material. Clip only
 // the leading and trailing blocks, retaining one draw per pass and the
 // original ordering of blended surfaces. Bounds include the full relief.
 const clipMatrix=new T.Matrix4(),frustum=new T.Frustum();
 function clipRows(mesh){
  const geo=mesh.geometry,indices=geo.index.array,position=geo.attributes.position;
  const stride=128*3,blocks=[],point=new V();
  for(let i=0;i<indices.length;i+=stride){
   const box=new T.Box3(),end=Math.min(i+stride,indices.length);
   for(let j=i;j<end;j++)box.expandByPoint(point.fromBufferAttribute(position,indices[j]));
   blocks.push(box.expandByScalar(.01))
  }
  function clip(view){
   clipMatrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).multiply(mesh.matrixWorld);
   frustum.setFromProjectionMatrix(clipMatrix);
   let first=0,end=blocks.length;
   while(first<end&&!frustum.intersectsBox(blocks[first]))first++;
   while(end>first&&!frustum.intersectsBox(blocks[end-1]))end--;
   const start=Math.min(first*stride,indices.length);
   geo.setDrawRange(start,Math.min(end*stride,indices.length)-start)
  }
  // The sun sees a different part of the map, including off-screen casters.
  // Restore the entire mesh after each pass for hit tests and later views.
  mesh.onBeforeRender=(_,scene,view)=>clip(view);
  mesh.onBeforeShadow=(_,object,view,shadowView)=>clip(shadowView);
  mesh.onAfterRender=mesh.onAfterShadow=()=>geo.setDrawRange(0,Infinity)
 }
 // Veil Falls covers most of the view with broad, lit terraces. Three
 // already flags a point light as invisible where its contribution is
 // exactly zero. Skip the remaining material calculation there.
 function terraceLighting(shader){
  const lights=T.ShaderChunk.lights_fragment_begin.replace(
   /(getPointLightInfo\([\s\S]*?)(RE_Direct\s*\()/,'$1if ( directLight.visible ) $2');
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',lights)
 }
 function finish(){
  if(windCrest)crestBed(windCrest);
  if(pools.size)finishPools();
  for(const [style,b] of batches){
   const geo=new T.BufferGeometry();
   for(const [attr,array,size] of [['position',b.p,3],['uv',b.uv,2],['color',b.c,3]])geo.setAttribute(attr,new T.Float32BufferAttribute(array,size));
   geo.setIndex(b.i);geo.computeVertexNormals();
   if(style==='crenelStrata'||style==='crenelOchre')crenelScenery.smooth(geo);
   const surface=style.replace(/^(path|crest)_/,'');
   if(relief.has(surface))crenelScenery.smooth(geo,.82);
   const ribbon=style==='surf';
   const map=ribbon?null:style==='shrinePaving'?shrineStoneMaterial().map:tex(surface);
   const mat=ribbon?new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}):
    new T.MeshStandardMaterial({map,vertexColors:true,roughness:.89,side:T.DoubleSide});
   if(ribbon){
    // Room lighting may tint vertex colours after the terrain is built.
    // Keep the distance to the waterline independent of those changes.
    geo.setAttribute('shore',new T.Float32BufferAttribute(b.c.filter((_,i)=>i%3===0),1));
    mat.onBeforeCompile=shoreLight;mat.forceSinglePass=true
   }
   else if(land.userData.daylight&&typeof daylight!=='undefined')daylight.terrain(mat,surface);
   if(style.startsWith('crest_')){
    mat.transparent=true;mat.depthWrite=false;mat.onBeforeCompile=crestEdge
   }
   if(b.a.length){
    mat.transparent=true;mat.depthWrite=false;
    const rgba=[];for(let i=0;i<b.a.length;i++)rgba.push(...b.c.slice(i*3,i*3+3),b.a[i]);
    geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
    if(b.wear){
     // Field's tufted edge occupies rows 40–61 in a 256×64 strip.
     // Follow the existing path fade, including corners, on the same mesh.
     const edge=tex('edge'),gravel=tex('gravel');
     geo.setAttribute('wear',new T.Float32BufferAttribute(b.wear,1));
     mat.onBeforeCompile=shader=>{
      shader.uniforms.pathEdge={value:edge};
      shader.uniforms.gravel={value:gravel};
      shader.vertexShader='attribute float wear; varying float vWear;\n'+shader.vertexShader.replace(
       '#include <uv_vertex>','#include <uv_vertex>\n vWear=wear;');
      shader.fragmentShader='uniform sampler2D pathEdge,gravel; varying float vWear;\n'+shader.fragmentShader.replace(
       '#include <color_fragment>',`#include <color_fragment>
        float fade=diffuseColor.a;
        vec3 chips=texture2D(gravel,vMapUv*1.83).rgb;
        float grit=smoothstep(.03,.165,chips.r);
        float worn=smoothstep(.37,.99,vWear);
        // Pale, compacted centres. Expose pebbles along the shoulders,
        // where the native grass fringe grows back over the earth.
        vec3 stones=vec3(.53,.48,.39)+chips*vec3(3.85,7.,12.);
        stones+=vec3(.24,.33,.41)*smoothstep(.15,.23,chips.r);
        diffuseColor.rgb*=mix(stones,vec3(1.16,1.13,1.04),.12+.76*worn);
        fade=clamp(fade+(grit-.5)*fade*(1.-fade),0.,1.);
        vec2 edgeUV=vec2(1.15*(vMapUv.x+vMapUv.y),.377-.336*fade);
        float fringe=texture2D(pathEdge,edgeUV).r;
        diffuseColor.a=mix(fade,smoothstep(.018,.23,fringe),.67);`)
     }
    }else if(b.roadOrder){
     // Keep the flagstones clear along the centre, with small breaks in
     // the grass at the verge. The same texels meet on adjoining faces.
     const gravel=tex('gravel');
     mat.onBeforeCompile=shader=>{
      shader.uniforms.gravel={value:gravel};
      shader.fragmentShader='uniform sampler2D gravel;\n'+shader.fragmentShader.replace(
       '#include <color_fragment>',`#include <color_fragment>
        float fade=diffuseColor.a;
        float grit=smoothstep(.03,.165,texture2D(gravel,vMapUv*2.7).r);
        diffuseColor.a=clamp(fade+(grit-.5)*fade*(1.-fade)*.79,0.,1.);`)
     }
    }
   }
   if(style==='caustic'){
    water=map;mat.transparent=true;mat.opacity=.34;mat.blending=T.AdditiveBlending;mat.depthWrite=false;
    // Additive ripples do not need a separate back-face pass.
    mat.forceSinglePass=true;
    if(b.shore){
     mat.defines.USE_UV='';
     geo.setAttribute('shore',new T.Float32BufferAttribute(b.shore,1));
     mat.onBeforeCompile=shoreLight
    }
   }
   if(style==='shallows')mat.roughness=.29;
   if(style==='dropletsIce'){mat.roughness=.36;mat.emissive.setHex(0x244580);mat.color.setScalar(.52)}
   const o=new T.Mesh(geo,mat);o.name='Terrain '+style;o.receiveShadow=true;
   if(room==='h10_0'&&!mat.transparent){
    // Let solid banks reject hidden fragments before drawing the rocks
    // and grass. Keep the water highlights and foam in their usual order.
    o.renderOrder=-1;
    mat.onBeforeCompile=terraceLighting
   }
   if(b.roadOrder)o.renderOrder=b.roadOrder;
   if(style==='flameMagma'){magma=map;flameArt.lavaMesh(o)}
   o.castShadow=style==='rock'||style==='masonry';
   if(b.i.length>=2048*3&&(land.userData.daylight||room==='crenel'||room==='h10_0'))clipRows(o);
   land.add(o);meshes.push(o)
  }
  batches.clear()
 }
 function quad(k,a,b,c,d,uv,col,shade=[1,1,1,1],alpha){
  if(!batches.has(k))batches.set(k,{p:[],i:[],c:[],uv:[],a:[]});
  const m=batches.get(k),i=m.p.length/3;
  m.p.push(...a,...b,...c,...d);m.i.push(i,i+1,i+2);
  if(a!==d)m.i.push(i,i+2,i+3);
  m.uv.push(...uv);
  if(alpha)m.a.push(...alpha);
  const color=new T.Color(col);
  for(const value of shade){
   if(value.isColor)m.c.push(value.r,value.g,value.b);
   else m.c.push(color.r*value,color.g*value,color.b*value)
  }
 }
 function top(k,x,z,r,b,y,col,scale=4,uv=null,shade){
  if(interior&&y>0&&y<.45)overlays.push({x,z,r,b,y});
  // Defer regular pool beds until adjacent tiles have been drawn. Custom
  // basins, waterfall channels and the outdoor grid keep their own meshes.
  if((k==='shallows'||k==='caustic')&&!uv&&x>=0&&z>=0&&r<=W&&b<=H&&
     [x,z,r,b].every(Number.isInteger)&&(!shade||r===x+1&&b===z+1)){
   for(let v=z;v<b;v++)for(let u=x;u<r;u++){
    const i=v*W+u;
    if(k==='shallows'){
     if(!pools.has(i))pools.set(i,[]);
     pools.get(i).push({x:u,z:v,y,col,scale,shade})
    }else{
     const bed=pools.get(i)?.at(-1);
     if(bed&&Math.abs(bed.y-y)<.05)bed.reflection=y
    }
   }
   if(k==='shallows')return
  }
  const [u,v,s,t]=uv||[x/scale,z/scale,r/scale,b/scale];
  // Keep the entire woven pattern on floor rugs. Round just the four
  // loose corners. The rectangular walking overlay above stays intact.
  if(k==='rug'&&y<.1&&uv){
   const w=r-x,d=b-z,h=shade?.[0]??1;
   const ring=crenelScenery.contour(0,0,()=>false,(a,b)=>[x+w*a,y,z+d*b],.064);
   const center=[x+w*.5,y,z+d*.5];
   const coords=([a,,b])=>[u+(s-u)*(a-x)/w,v+(t-v)*(b-z)/d];
   let last=ring.at(-1).vertex([0]);
   for(const p of ring){
    const end=p.vertex([0]),fan=[center,end,last,center];
    quad(k,...fan,fan.flatMap(coords),col,[h,h,h,h]);
    skirt(k,end[0],end[2],last[0],last[2],y-.016,y,col);
    last=end
   }
   return
  }
  quad(k,[x,y,z],[x,y,b],[r,y,b],[r,y,z],[u,v,u,t,s,t,s,v],col,shade)
 }
 function skirt(k,x,z,r,b,lo,hi,color,scale=3){
  const len=Math.hypot(r-x,b-z)/scale;
  quad(k,[x,hi,z],[x,lo,z],[r,lo,b],[r,hi,b],[0,0,0,(hi-lo)/scale,len,(hi-lo)/scale,len,0],color,[1,.65,.65,1])
 }
 function block(k,x,z,r,b,y,lo,col,scale=4,uv=null){
  top(k,x,z,r,b,y,col,scale,uv);
  skirt(k,x,b,r,b,lo,y,col);skirt(k,r,z,x,z,lo,y,col);
  skirt(k,x,z,x,b,lo,y,col);skirt(k,r,b,r,z,lo,y,col)
 }
 function indoor(id){
  const castle=id==='guest'||id==='council',stone=castle?'ceramic':'wood';
  const floor=(x,z,r,b)=>block(stone,x,z,r,b,0,-.55,0xfff9f0,castle?3.5:5);
  const rug=(x,z,r,b)=>top('rug',x,z,r,b,.018,0xffffff,3,[0,0,1,1]);
  const velvet=(x,z,r,b)=>{
   block('paving',x,z,r,b,.012,.001,0xffdd85);
   top('carpet',x+.08,z+.08,r-.08,b-.08,.018,0xb8edff,3,null,[2.1,1.7,1.7,2.1])
  };
  if(!castle){
   if(id==='bed'||id==='hall'){
    // The north stair occupies one column. Leave a real opening for the
    // descending treads, with the walking grade meeting the boards at z=2.
    floor(1.4,2,13.6,8.6);floor(1.4,1.4,5,2);floor(6,1.4,13.6,2);
    const grade=id==='bed'?-.51:.51;
    base=(x,z)=>x>=5&&x<6&&z>=0&&z<2?(2-z)*grade:0;
    if(id==='bed')rug(7,2,13,5);
    else{
     rug(6.5,2,11,6);rug(6,7,9,8);
     floor(7,8.6,8,9.95);floor(13.6,5,15,6)
    }
   }else{
    floor(1.4,1.4,13.6,8.6);floor(0,5,1.4,6)
   }
  }else if(id==='guest'){
   floor(1.4,1.4,14.6,10.6);floor(0,7.5,1.4,9.5);rug(3,2,13,10);
  }else{
   floor(1.4,2.4,15.6,11.6);floor(3.4,11.6,13.6,19.6);floor(15.6,8.5,17,10.5);floor(7,19.6,10,22);
   velvet(3,3,14,10);velvet(7,10,10,19);
  }
 }
 function decode(value){return new Uint16Array(Uint8Array.from(atob(value),c=>c.charCodeAt(0)).buffer)}
 // One native four-step mesh spans a complete stair, including adjacent
 // columns of the same climb. Link still samples the original grid.
 function outdoorSteps(id,types,tiles){
  const inset=new Map();
  if(typeof asset!=='function'||typeof library==='undefined'||!library.PanelUpstairs)return inset;
  const bed=(x,z,w,d,drop)=>{
   for(let j=z*2;j<(z+d)*2;j++)for(let i=x*2;i<(x+w)*2;i++)inset.set(j*grid+i,drop)
  };
  function fit(key,x,z,w,d,h,y,turn=0){
   const o=asset(key,active,x,z,-w,y-base(x,z)),s=cache[key].size;
   o.scale.set(w/s.x,h/s.y,d/s.z);
   o.rotation.y=turn;
   return o
  }
  function paint(o,finish){
   const p=o.children[0];
   if(!stepMaterials.has(finish)){
    const m=p.material.clone();
    if(finish==='wood'){
     m.map=tex('step');m.color.setRGB(1.11,.87,.64)
    }else if(finish==='castle')m.color.setRGB(2.48,2.81,3.54);
    else if(finish==='town')m.color.setRGB(2.72,2.66,2.29);
    else if(finish==='well')m.color.setRGB(1.24,.78,.45);
    else m.color.setRGB(3.2,2.24,1.3);
    stepMaterials.set(finish,m)
   }
   p.material=stepMaterials.get(finish)
  }
  function flight(x,z,w,d,finish){
   const cx=x+w/2,cz=z+d/2,upper=base(cx,z),lower=base(cx,Math.min(z+d,H-.001));
   // PanelUpstairs' beveled faces span 1.326 of its 1.5 units. Its apron
   // sits below the floor at both ends. Centres line up with the ramp.
   const rise=Math.max(.086,upper-lower),drop=rise/8;
   const o=fit('PanelUpstairs',cx,cz,w*1.126,d*1.136,rise,lower-drop+.009);
   paint(o,finish);
   bed(x,z,w,d,drop+.028)
  }
  function well(x,z){
   const y=base(x+.5,z+.5);
   paint(fit('PanelDownstairs',x+.5,z+.5,1.16,1.1,.72,y-.687,Math.PI),'well');
   bed(x,z,1,1,.76);
   for(const dx of [-.203,1.203]){
    fit('WoodFenceSingle',x+dx,z+.13,.237,.237,.68,y-.045);
    const rail=fit('WoodFenceSingle',x+dx,z+.03,.15,.15,1.11,y+.33);
    rail.rotation.x=Math.PI/2
   }
  }
  if(id==='field'){
   flight(40,29,2,1.5,'wood');
   flight(40,30.5,2,1.5,'wood')
  }
  const town=id==='town'||id==='returnTown';
  if(town){
   // The two flanking masks each leave half a metatile for this width.
   const x=id==='town'?11.5:30.5;
   flight(x,21,2,2,'castle');flight(x,23,2,2,'castle')
  }
  if(id==='court'){
   flight(28,4,7,1,'castle');
   flight(29,16,5,2,'castle');
   flight(29,30,5,1,'castle');flight(30,31,3,2,'castle')
  }
  for(let i=0;i<types.length;i++){
   const x=i%W,z=Math.floor(i/W);
   if(types[i]===413&&(tiles[i]===121||id==='lake'&&x===20&&z===54))well(x,z);
   if(types[i]!==135||types[i-W]===135||x&&types[i-1]===135||town&&z===21)continue;
   let w=1;
   while(x+w<W&&types[i+w]===135)w++;
   flight(x,z+.5,w,1,town?'town':'field')
  }
  return inset
 }
 function outdoor(id){
  land.userData.daylight=true;
  const types=decode(terrain.bottom.types),tiles=decode(terrain.bottom.tiles);
  // The original west lot contains a grassy bank. Use the same house
  // tiles as the street manager so it cannot rise through the floor.
  if(id==='returnTown'&&typeof townRent!=='undefined'){
   for(const t of townRent.lotTiles())if(t.layer===1){
    const i=t.x+t.y*W;
    tiles[i]=t.tile;types[i]=t.type
   }
  }
  const dark=id==='woods',town=id==='town'||id==='returnTown';
  const spans=profile(id,types),beds=outdoorSteps(id,types,tiles);
  const cells=Array.from(types,(tp,i)=>{
   const tile=tiles[i],x=i%W,z=Math.floor(i/W);
   if(windRoute.outdoor(id))return tp===11?{k:'paving',col:0xdbc294,y:0}:{k:'grass',col:0xcddd76,y:0};
   // Read the live fusion tiles for the drained ponds (30, 63, 88)
   // and the flooded digging cave entrances (34, 52).
   const active=landTypes[i];
   if(tp===56&&active>=518&&active<=530)return {k:'dirt',col:0xfff3cf,y:0};
   if((id==='trilby'||id==='lake')&&active>=562&&active<=589)
    return {k:'shallows',col:0x7dc7fc,y:-.23};
   // The town canal feeds the crest from the upper terrace. Keep its
   // last row at pool height so it cannot rise through the open tunnel.
   if(tp===60)return {k:'shallows',col:0x7dc7fc,y:town&&types[i+W]===60?base(x+.5,z+.5)-.08:-.23};
   if(id==='lake'&&tp===112&&[115,973,974,989,990].includes(tile))
    return {k:'shallows',col:0x7dc7fc,y:-.18};
   if(id==='wilds'&&tp===62)return {k:'shallows',col:0x61bb62,y:-.09};
   if(id==='wilds'&&tp===9)return {k:'grass',col:0xbcda81,y:0};
   // Continue the local turf through the rounded corners. Type 11 also
   // occurs on unrelated paths and foundations, so use the travel record.
   if(tp===11&&windCrest&&Math.abs(x+.5-windCrest.tx/16)<=1&&Math.abs(z+.5-windCrest.ty/16)<=1)
    return {k:dark?'forest':'grass',col:dark?0xc1fffd:id==='wilds'?0xbcda81:0xffffff,y:0};
   if(id==='court'){
    if(room==='castleGarden'&&z>=2&&z<=6&&Math.abs(x-(x>31?48:14))<=2&&townFusion.done(x>31?24:53))
     return {k:'paving',col:0xe9e1d3,y:0};
    if(tp===56||tp===57||tp===58)return {k:'shallows',col:tp===57?0x7dc7fc:0x9fffe4,y:base(x+.5,z+.5)-.12};
    if(tp===11||tp===1081||tp===1153||tp===1091||tp===1089){
     const path=x>=27&&x<=35;
     return {k:path?'stone':'paving',col:path?0xffefcf:0xe9e1d3,y:0}
    }
    return {k:'grass',col:0xd9f4b4,y:0}
   }
   if(tp===11&&tile>=160&&tile<=194)return {k:'earth',col:0xe6b695,y:0};
   if(id==='field'&&tile>=840&&tile<=843)return {k:'grass',col:0xffffff,y:0};
   if(id==='field'&&(tile===838||tile===839))return {k:'paving',col:0xc2c4cd,y:0};
   // Moat pilings, turret bases and rocks carry obstacle types. Their
   // footprints sit in water even though their collision is fully solid.
   if((!town&&!dark&&(tile>=474&&tile<=475||tile>=488&&tile<=491||tile===504||tile===505))||
      (id==='north'&&z<11&&x>=13&&x<50&&(
       tile>=977&&tile<=984||tile>=993&&tile<=996||
       tile>=1009&&tile<=1012||tile>=1025&&tile<=1028||
       z>=5&&z<=7&&x>=21&&x<42||
       z>=3&&z<=4&&x>=29&&x<=33)))
    return {k:'shallows',col:0x7dc7fc,y:-.23};
   if(id==='north'&&tile===1023)return {k:'paving',col:0xb6b8bf,y:0};
   if(dark&&((tile>=728&&tile<=735)||(tile>=744&&tile<=750)||tile===810||tile===811||tile===794))
    return {k:'paving',col:0xb7d8ff,y:0};
   // The shrine paving uses grass as the native collision material.
   if(dark&&[683,715,762,763,764,778,779,780].includes(tile))
    return {k:'forest',col:0xc1fffd,y:0,paved:true};
   // The bridge deck is a separate LA mesh. Continue water or ravine underneath.
   if(spans.some(s=>x>=s.x&&x<s.r&&z>=s.z&&z<s.b))
    return {k:'shallows',col:id==='east'?0x302b38:dark?0x63586b:0x7dc7fc,y:dark?-.23:-.39,ravine:dark};
   // The pale green pools and shallow river margins can be crossed on foot.
   if(tp===56||tp===58)return {k:'shallows',col:0x9fffe4,y:shallowWaterY(id,types,i)};
   if(tp===57||tp>=1068&&tp<=1076&&!town||tp===803)
    return {k:'shallows',col:tp===803?0x63586b:0x7dc7fc,y:-.23};
   if(tp===10)return {k:'dirt',col:0xfff3cf,y:0};
   if(tp===11||tp===1081||tp===59||tp===1067||tp===983||town&&(tp===784||tp===365&&z>=52)){
    const road=tp===1081;
    return {k:road?'paving':id==='north'?'stone':'paving',col:road?0xffdebe:0xfffcf0,y:0}
   }
   if(!town&&tp===427&&tile>1290&&tile<1500&&!(id==='north'&&z>=9))return {k:'paving',col:0xb6b8bf,y:0};
   return {k:dark?'forest':'grass',col:dark?0xc1fffd:tp===353?0xbfde91:0xffffff,y:0}
  });
  const cell=(x,z)=>x<0||x>=W||z<0||z>=H?null:cells[z*W+x];
  const wet=(x,z)=>cell(x,z)?.k==='shallows';
  const ford=(x,z)=>cell(x,z)?.col===0x9fffe4;
  const wading=new T.Color(0xcfffd4).multiplyScalar(1.63),deep=new T.Color(0x7dc7fc);
  const borders=typeof outdoorBorders!=='undefined'&&outdoorBorders.layout(id,
   typeof landTypes==='undefined'?types:landTypes,tiles,spans);
  const banks=dark?forestBankMask(types,tiles):borders?.banks;
  if(borders)outdoorBorders.stonework(borders,quad,base);
  const hill=(x,z)=>x>=0&&x<W&&z>=0&&z<H&&!!banks?.[z*W+x];
  const roads=new Set(['dirt','earth','paving','stone']);
  const terrace=(x,z)=>upper(id,x,z)>.16;
  const path=(x,z)=>roads.has(cell(x,z)?.k);
  // Split only the four quarter tiles meeting a bend. At a three-wet
  // corner the dry point needs to retreat toward land. Moving every
  // corner into the water used to leave a spike at the end of each run.
  const curves=new Map();
  function bend(x,z,key,radius,steps=4,inside=true){
   const nw=key(x-1,z-1),ne=key(x,z-1),sw=key(x-1,z),se=key(x,z);
   const count=nw+ne+sw+se;
   if(count!==1&&!(inside&&count===3))return;
   const sign=count===1?1:-1;
   return {x,z,dx:(ne+se-nw-sw)*sign,dz:(sw+se-nw-ne)*sign,radius,steps}
  }
  for(let z=1;z<H;z++)for(let x=1;x<W;x++){
   const q=(z*grid+x)*2;
   if(beds.has(q)||beds.has(q-1)||beds.has(q-grid)||beds.has(q-grid-1))continue;
   const waterEdge=wet(x,z)||wet(x-1,z)||wet(x,z-1)||wet(x-1,z-1);
   // Keep the existing bank profile where a straight shore meets a hill.
   const arc=waterEdge?bend(x,z,wet,.47)||(banks&&bend(x,z,hill,.43,4,false)):
    (banks&&bend(x,z,hill,.47))||(!town&&bend(x,z,terrace,.47))||bend(x,z,path,.48,2);
   if(arc)for(const d of [0,-1,-grid,-grid-1])curves.set(q+d,arc)
  }
  // An edge at distance u from the corner follows the circle of radius
  // r centred at (r,r). Each quadrant converges on the same 45-degree
  // midpoint and joins the straight edge tangentially. Fade the offset
  // radially inside the patch to keep every triangle facing upwards.
  function point(p,a,b,arc){
   const get=k=>(1-a)*((1-b)*p[0][k]+b*p[1][k])+a*((1-b)*p[3][k]+b*p[2][k]);
   let x=get(0),z=get(1);
   if(arc){
    const r=arc.radius,u=Math.hypot(x-arc.x,z-arc.z);
    if(u<r){
     const d=r-.5*(u+Math.sqrt(2*r*r-u*u));
     x+=d*arc.dx;z+=d*arc.dz
    }
   }
   // Preserve the continuous bank weight for the curved wet edge.
   const shore=get(4);
   return [x,z,get(2),get(3),shore>.5,shore,get(6)]
  }
  const dirs=[[0,0],[0,1],[1,1],[1,0]];
  function curveSide(p,arc,side){
   if(!arc)return [p[side],p[(side+1)%4]];
   const [u,v]=dirs[side],[x,z]=dirs[(side+1)%4];
   const n=arc.steps;
   return Array.from({length:n+1},(_,i)=>point(p,u+(x-u)*i/n,v+(z-v)*i/n,arc))
  }
  function fan(p,arc,side){
   // The edge is curved only on the two sides incident to the bend.
   // Keep the centre fixed. Painted paths need half as many segments
   // as the silhouette of a three-dimensional bank.
   const center=p[(side+2)%4],edge=curveSide(p,arc,(side+3)%4);
   edge.pop();edge.push(...curveSide(p,arc,side));
   return (arc.steps===2?[0,2]:[0,2,4,6]).map(k=>[center,edge[k],edge[k+1],edge[k+2]])
  }
  // Relieve the tile outline at the water's edge. Land, bank, water and
  // caustics all share the same points, so the contour never opens up.
  const vertices=[],terraced=heights.some(h=>h!==0);
  // Keep the shadows at the foot of a terrace on dry ground. Sample
  // the existing height grid so stairs blend into both landings.
  function terraceLight(q,i,j){
   const h=heights[q];
   if(id==='north')return .91+.29*clamp(h/.64);
   const high=Math.max(h,i>=2?heights[q-2]:h,i+2<grid?heights[q+2]:h,
    j>=2?heights[q-2*grid]:h,j+2<=2*H?heights[q+2*grid]:h);
   const light=.92+.24*clamp(h/.75)+.09*clamp(h-.75)-.1*clamp(-h/.63);
   return light*(1-.18*clamp(high-h))
  }
  for(let j=0;j<=H*2;j++)for(let i=0;i<=W*2;i++){
   const x=i*.5,z=j*.5,u=Math.floor(x-.1),v=Math.floor(z-.1),r=Math.floor(x+.1),b=Math.floor(z+.1);
   const nw=wet(u,v),ne=wet(r,v),sw=wet(u,b),se=wet(r,b),n=nw+ne+sw+se;
   const shade=1-.044*([v*W+u,b*W+u,v*W+r,b*W+r].filter(k=>groundCodes[k]===15).length);
   // Light pools span multiple tiles. The same world-space sample shades
   // both sides of each shared edge, even where the bank curves.
   const pool=Math.sin(x*.94+z*.44+Math.sin(z*1.27))+Math.cos(z*.69-x*.31+Math.sin(x*.84));
   const q=vertices.length;
   const elevation=terraced&&!n ? terraceLight(q,i,j) : 1;
   const light=shade*elevation*(dark ? .84+.50*clamp((pool+.32)*.87) : 1+.079*pool);
   // A river continuing into the next room has no dry edge at the seam.
   const bank=n>0&&n<(u<0||r>=W?1:2)*(v<0||b>=H?1:2);
   let px=x,pz=z;
   // Break up straight silhouettes across unwalkable cliff faces only.
   if(!bank&&!town&&j&&i&&i<2*W&&j<2*H&&
      !curves.has(q)&&!curves.has(q-1)&&!curves.has(q-grid)&&!curves.has(q-grid-1)&&
      !beds.has(q)&&!beds.has(q-1)&&!beds.has(q-grid)&&!beds.has(q-grid-1)){
    const gx=heights[q+1]-heights[q-1],gz=heights[q+grid]-heights[q-grid];
    const rough=.061*Math.sin(1.46*x+.73*z)+.034*Math.cos(1.6*z-1.42*x);
    px+=gx*rough;pz+=gz*rough
   }
   // Blend at a shared water vertex only. A narrow wading lane keeps
   // its full colour down the centre, even beside a deep channel.
   const depth=n?(ford(u,v)+ford(r,v)+ford(u,b)+ford(r,b))/n:0;
   vertices.push([px,pz,heights[q],light,bank,+bank,depth])
  }
  // Reuse the shoreline vertices so the lip ends exactly at the original
  // edge. Only the blocked side rises. Walkable height samples stay intact.
  const bankCorner=(x,z)=>{
   for(const v of [z-.1,z+.1])for(const u of [x-.1,x+.1]){
    if(u<0||u>=W||v<0||v>=H)continue;
    if(!banks[Math.floor(v)*W+Math.floor(u)])return 0
   }
   return 1
  };
  function forestSlope(p,u,v,arc){
   // The south lip of a bluff exposes rock, even where both sides of
   // the slope are solid. Leave the low rolling banks under trees green.
   const cell=Math.floor(u)+Math.floor(v)*W;
   const face=types[cell]!==427&&(cell+W>=banks.length||!banks[cell+W]);
   const crest=Math.floor(v);
   const f=[bankCorner(u,v),bankCorner(u,v+.5),bankCorner(u+.5,v+.5),bankCorner(u+.5,v)];
   const neighbors=f[0]+f[1]+f[2]+f[3];
   const n=arc?arc.steps:!face&&f.every(Boolean)?1:3;
   const heights=p.map(([x,z])=>forestBankRise(x,z)*(dark?1:.85)),cols=[];
   for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const a=i/n,b=j/n;
    const blend=(a0,b0,c0,d0)=>(1-a)*((1-b)*a0+b*b0)+a*((1-b)*d0+b*c0);
    const [x,z,y,l]=point(p,a,b,arc);
    // At an isolated end, measure the rise along the rounded diagonal.
    // At a re-entrant corner use distance from the open quadrant. Both
    // meet the normal straight slope on the boundary of the half-cell.
    let r=blend(...f);
    const dx=u%1?1-a:a,dz=v%1?1-b:b;
    if(neighbors===1){
     const d=Math.hypot(dx,dz*Math.sqrt(1-dx*dx));
     r=d?dx*dz/d:0
    }else if(neighbors===3){
     r=clamp(Math.hypot(dx,dz))
    }
    const rise=1-(1-r)**2.12;
    cols.push([x,y+rise*blend(...heights),z,rise,l])
   }
   // At the map limit there is no neighbouring tile to bring the
   // raised turf back down. Close the exposed side from the curved lip.
   const edge=(start,stride)=>{
    const vertex=k=>{
     const [x,y,z]=cols[start+k*stride];
     return [x,z,y]
    };
    for(let k=0;k<n;k++)bank(vertex(k),vertex(k+1),-1.6,natural,true)
   };
   if(u===0)edge(0,1);
   if(v+.5===H)edge(n,n+1);
   if(u+.5===W)edge(cols.length-1,-1);
   if(v===0)edge(n*(n+1),-n-1);
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const at=i*(n+1)+j,s=[cols[at],cols[at+1],cols[at+n+2],cols[at+n+1]];
    const [a,b,c,d]=s.map(q=>q[3]);
    const side=face||Math.min(a,b,c,d)<.84,alongX=face||Math.abs(a+d-b-c)>Math.abs(a+b-c-d);
    const pts=s.map(q=>q.slice(0,3)),uv=[],shade=[],grass=[],light=[],alpha=[];
    for(const [x,,z,h,l] of s){
     const fleck=Math.sin(9.4*x+z*2.7)*Math.sin(10.3*z-x);
     const lip=1-Math.abs(2*h-1);
     grass.push(x/4,z/4);
     light.push(l*(dark?1.9+.49*Math.sin(x*3.1+z*.92)+.17*Math.cos(z*5.6-x)+lip*1.05:
       1.16+.2*Math.sin(x*3.1+z*.92)+.09*Math.cos(z*5.6-x)+lip*.65));
     if(side){
      const height=face?clamp(1-z+crest):h;
      uv.push((alongX?x:z)*.32,.42+height*.52);
      shade.push(l*(face?.72+height*.92:.53+h*1.47));
      alpha.push(face?clamp((height-.58)*3.1+.36*fleck):clamp((h-.32)*2.5+.23*fleck))
     }
    }
    if(!side)quad(natural,...pts,grass,dark?0xc2ffe1:0xe4ffbf,light);
    else{
     quad('rock',...pts,uv,dark?0x9ecaad:0xe9daac,shade);
     // A broken moss line follows the slope instead of a sawtooth seam
     // at the quad boundaries. Reuse the path blend and Field albedo.
     if(alpha.some(Boolean)){
      const key='path_'+natural;
      quad(key,...pts.map(([x,y,z])=>[x,y+.006,z]),grass,dark?0xcbffce:0xe4ffbf,light);
      batches.get(key).a.push(...alpha)
     }
    }
   }
  }
  function patch(k,p,y,col,scale,brightness=1){
   const pts=[],uv=[],light=[];
   for(const [x,z,h,l,bank] of p){
    pts.push([x,h+y,z]);uv.push(x/scale,z/scale);light.push(l*brightness*(bank ? .88 : 1))
   }
   quad(k,...pts,uv,col,light)
  }
  function bank(a,b,low,dry,outer){
   const [x,z,y]=a,[X,Z,Y]=b;
   const d=Math.min(.09,Math.max(0,Math.min(y,Y)-low)*.4);
   const u=(x+z)*.4,v=(X+Z)*.4;
   if(d>0)quad(dry,[x,y,z],[x,y-d,z],[X,Y-d,Z],[X,Y,Z],[u,0,u,.1,v,.1,v,0],0xb8cd95,[1,.65,.65,1]);
   quad(outer?'rock':'earth',[x,y-d,z],[x,low,z],[X,low,Z],[X,Y-d,Z],
     [u,0,u,(y-low)*.44,v,(Y-low)*.44,v,0],dark?0xa9d2cd:0xffe6be,[.9,.45,.45,1])
  }
  const natural=dark?'forest':'grass';
  // Filter the road materials together. Grass grows at the outside of a
  // path, while a junction between stone and dirt remains fully surfaced.
  const layers=new Map(),coverage=new Float32Array(vertices.length);
  const weights=[.155,.5,.69,.5,.155];
  for(let z=-1;z<=H;z++)for(let x=-1;x<=W;x++){
   const {k,col}=cell(Math.max(0,Math.min(W-1,x)),Math.max(0,Math.min(H-1,z)));
   if(!roads.has(k))continue;
   if(!layers.has(k))layers.set(k,{k,col,mask:new Float32Array(vertices.length)});
   const {mask}=layers.get(k);
   for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const u=x*2+i-1,v=z*2+j-1;
    if(u<0||u>=grid||v<0||v>2*H)continue;
    const n=v*grid+u,w=weights[i]*weights[j];
    mask[n]+=w;coverage[n]+=w
   }
  }
  const materials=[...roads].map(k=>layers.get(k)).filter(Boolean);
  const trail=layers.get('dirt')?.mask;
  // Preserve the feather across curved fans. Rounding each sample to a
  // grid vertex leaves little steps and diagonal cuts on narrow lanes.
  function sample(mask,x,z){
   x=Math.min(grid-1,Math.max(0,x*2));z=Math.min(H*2,Math.max(0,z*2));
   const i=Math.min(grid-2,x|0),j=Math.min(H*2-1,z|0),n=j*grid+i;
   const a=x-i,b=z-j;
   return (1-b)*((1-a)*mask[n]+a*mask[n+1])+b*((1-a)*mask[n+grid]+a*mask[n+grid+1])
  }
  // Measure turf on either side of the road, including the inside of a
  // bend. Clamp samples at map exits to carry the worn strip to the edge.
  function wear([x,z]){
   return Math.min(sample(trail,x-1,z)+sample(trail,x+1,z),sample(trail,x,z-1)+sample(trail,x,z+1))*.5
  }
  function pave(p,k,col){
   const fade=[];
   const under=p.map(([x,z])=>{
    const w=sample(coverage,x,z);
    const amount=clamp((w-.18)*1.91+.045*Math.sin(x*5.7+z*2.7)*Math.sin(z*8.6-.81*x));
    fade.push(amount);
    return w*(1-amount)
   });
   for(const [index,layer] of materials.entries()){
    const alpha=p.map(([x,z],i)=>{
     const w=sample(layer.mask,x,z)*fade[i];
     under[i]+=w;
     return w?w/under[i]:0
    });
    if(!alpha.some(Boolean))continue;
    const key='path_'+layer.k,stone=layer.k==='stone',dirt=layer.k==='dirt';
    patch(key,p,.006,layer.k===k?col:layer.col,stone?4:6,stone?2.4:dirt?1:1.65);
    const b=batches.get(key);
    // Composite over the turf in the same order used for coverage.
    b.roadOrder=index-materials.length;
    b.a.push(...alpha);
    if(dirt)(b.wear??=[]).push(...p.map(wear))
   }
  }
  const turf=dark?0xb7fff6:0xffffff;
  function cliff(p,level){
   const [a,b,c,d]=p;
   const across=Math.abs(a[2]+d[2]-b[2]-c[2])>=Math.abs(a[2]+b[2]-c[2]-d[2]);
   const uv=[],points=[],light=[],alpha=[];
   for(const [x,z,h] of p){
    const fraction=clamp(h/level);
    const variation=Math.sin(x*5.7+z*2.7)*Math.sin(z*8.6-.81*x);
    // The upper two strata of Field's wall atlas include the rim.
    uv.push((across?x:z)*.29+.022*variation,.44+.54*fraction);
    points.push([x,h,z]);
    light.push((.6+.7*fraction)*(1+.12*variation));
    alpha.push(clamp((fraction-.54)*2+.42*variation))
   }
   quad('rock',...points,uv,town?0xb6c1d9:dark?0xdbecd0:0xffe6c6,light);
   if(!town){
    const key='path_'+natural;
    patch(key,p,.006,turf,6,dark?1.55:1);
    batches.get(key).a.push(...alpha)
   }
  }
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
   const i=z*W+x,{k,y,col,paved}=cells[i],tp=types[i],tile=tiles[i];
   const wetTile=k==='shallows',index=2*(z*grid+x);
   const stair=id==='field'&&tp===365||id==='court'&&(tp===1153||tp===1081);
   const stairsInTown=town&&Math.abs(x-(id==='town'?12:31))<=1&&z>=21&&z<25;
   const landing=tp===135&&!stairsInTown;
   for(let j=0;j<2;j++)for(let m=0;m<2;m++){
    const q=index+j*grid+m;
    const orig=[vertices[q],vertices[q+grid],vertices[q+grid+1],vertices[q+1]],arc=curves.get(q);
    const [a,b,c,d]=orig;
    const slope=Math.max(a[2],b[2],c[2],d[2])-Math.min(a[2],b[2],c[2],d[2]);
    // At a diagonal foot only the shared corner rises. Painting that
    // entire quarter as a cliff leaves a square of rock in the grass.
    const corner=m?3-j:j,level=orig[(corner+2)%4][2];
    const foot=orig[corner][2]>level&&orig[(corner+1)%4][2]===level&&orig[(corner+3)%4][2]===level;
    if(beds.has(q)){
     // Sink only the backing, with a closed skirt at the exposed seams.
     const drop=beds.get(q);
     patch('earth',orig,-drop,0x483123,3);
     for(const [u,v,offset] of [[a,b,-1],[b,c,grid],[c,d,1],[d,a,-grid]]){
      const other=beds.get(q+offset)||0;
      if(other>=drop)continue;
      quad('rock',[u[0],u[2]-other,u[1]],[u[0],u[2]-drop,u[1]],
       [v[0],v[2]-drop,v[1]],[v[0],v[2]-other,v[1]],[0,0,0,.4,.25,.4,.25,0],0x835c36)
     }
    }else if(banks?.[i])forestSlope(orig,x+m*.5,z+j*.5,arc);
    // Across a diagonal water contact split toward the wet centre so
    // no triangle interpolates a full foam weight on all three corners.
    else for(const p of arc?fan(orig,arc,corner):[wetTile&&a[4]&&c[4]?[b,c,d,a]:orig]){
    if(wetTile){
     const pool=ford(x,z),marsh=id==='wilds'&&tp===62;
     const surface=p.map(([x,z,,l,,shore])=>[x,z,y,l*(1+shore*.54),false]);
     // Keep the stony bed visible in fordable pools. Deep water remains
     // blue, and the sinking ground in Castor has a still, olive surface.
     if(pool||col===0x7dc7fc){
      patch(k,surface,0,0xffffff,4.7);
      const colors=batches.get(k).c;
      for(let j=0,t=colors.length-12;j<4;j++){
       const amount=p[j][6],l=surface[j][3];
       colors[t++]=l*(deep.r+(wading.r-deep.r)*amount);
       colors[t++]=l*(deep.g+(wading.g-deep.g)*amount);
       colors[t++]=l*(deep.b+(wading.b-deep.b)*amount)
      }
     }else patch(k,surface,0,marsh?0xc9ae6a:col,5.4,marsh?1.24:1);
     // The fall has its own moving highlights. An additive reflection
     // from the canal underneath would show the edge of each tile.
     if(tp!==60&&tp!==803&&!cells[i].ravine&&id!=='east'){
      patch('caustic',surface,.008,marsh?0xf9df7e:0xc2ffff,3.8,marsh?.32:1);
      const weights=batches.get('caustic').shore??=[];
      for(const v of p)weights.push(marsh?0:v[5])
     }
    }else if(stair||stairsInTown||landing){
     if(landing&&!town)patch(natural,p,0,turf,5,dark?1.55:1);
     else patch('paving',p,0,0xacc9ff,3,1.58)
    }else if(town&&z>=51&&z<59&&Math.abs(x+.5-townBridge.center())<=2){
     const shade=1-Math.max(0,Math.min(1,z-52,56-z))*.52;
     patch('paving',p,0,0xffddb5,5,1.58*shade)
    }else if(slope>.16&&!foot){
     // Inclined faces use the actual Field wall albedo with a mossy lip.
     const level=Math.max(upper(id,x,z),upper(id,x-1,z),upper(id,x+1,z),
       upper(id,x,z-1),upper(id,x,z+1),.01);
     cliff(p,level)
    }else if(roads.has(k)||k===natural&&
       (coverage[q]>.13||coverage[q+1]>.13||coverage[q+grid]>.13||coverage[q+grid+1]>.13)){
     patch(natural,p,0,k===natural?col:turf,6,dark?1.55:1);
     pave(p,k,col)
    }else patch(k,p,0,col,6,k==='forest'?1.55:1);
    }
    // Sample exactly the same polyline for the dry lip and its skirt.
    function rim(side,other){
     if(other?other.k!=='shallows':banks?.[i])return;
     const low=other?other.y:-1.6,line=curveSide(orig,arc,side);
     for(let k=1;k<line.length;k++){
      const A=line[k-1],B=line[k];
      if(other&&low>=(wetTile?y:Math.min(A[2],B[2])))continue;
      // Join shallow pools to the lower river at the waterline. An
      // earthen strip here can look like a solid bank across a ford.
      if(wetTile)skirt(other?'shallows':'earth',A[0],A[1],B[0],B[1],low,y,other?col:0xb7cfbf);
      else bank(A,B,low,natural,!other)
     }
    }
    if(!m)rim(0,cell(x-1,z));
    if(!j)rim(3,cell(x,z-1));
    if(m)rim(2,cell(x+1,z));
    if(j)rim(1,cell(x,z+1))
   }
   // Tufts from the actual Field grass cluster, cropped short along
   // impassable cliff rims, visually distinct from sword-cut shrubs.
   if(!banks?.[i]&&!town&&tp===428&&groundCodes[i]===15&&types[i+W]===428&&types[i-W]!==428&&
      typeof asset==='function'&&typeof library!=='undefined'&&library.LAGrassSingle&&
      base(x+.5,z+.37)>.55&&(x+z)%4!==2){
    const n=(x*113+z*163)%13;
    const tuft=asset('LAGrassSingle',active,x+.23+n*.045,z+.41,-(.41+n*.02),-.042);
    tuft.scale.y*=.63;tuft.rotation.y=n*.48
   }
   if(paved){
    // Offset flagstones stay within the metatile edges. The outer two
    // columns of the three-tile path intentionally leave some moss.
    const left=[762,778].includes(tile),right=[764,780].includes(tile);
    for(let row=0;row<2;row++)for(let colNo=0;colNo<2;colNo++){
     if(row===0&&((left&&!colNo)||(right&&colNo)))continue;
     const X=x+colNo*.5+.022,Z=z+row*.5+.025;
     top('paving',X,Z,X+.465,Z+.455,.014,0x82cfff,2,null,[2.3,1.9,1.8,2.4])
    }
   }
  }
  if((town||id==='court')&&typeof fountainShore==='function'){
   fountainShore(quad,id,base);
   const light=batches.get('caustic');
   if(light?.shore)while(light.shore.length<light.p.length/3)light.shore.push(0)
  }
 }
 return {
  groundBase,groundHeight,
  buildGround(id){
   base=flat;overlays=[];interior=true;
   windCrest=fortROM.travel.find(e=>e.to===id);
   if(typeof sky!=='undefined'&&sky.here(id)){
    interior=false;base=sky.ground;
    if(darkCastle.here(id))darkArt.build?.({top,put:block,skirt,block,quad});
    else if(palace.here(id))palaceArt.build?.({top,put:block,skirt,block,quad});
    else skyArt.floor(id,{top,skirt,block,quad});
    finish();return
   }
   if(typeof townRoute!=='undefined'&&townRoute.here(id)){
    base=townArt.height;townArt.build(id,{top,skirt,block,quad});finish();return
   }
   if(typeof sanctuary!=='undefined'&&sanctuary.here(id)){
    const shared=sanctuaryArt.shared[id];
    if(shared)id=shared;
    else{
     interior=false;sanctuaryArt.surfaces(id,{top,skirt,quad});base=sanctuaryArt.height;finish();return
    }
   }
   if(typeof flames!=='undefined'&&flames.here(id)){
    interior=false;flameArt.surfaces(id,{top,skirt,block,quad});base=flames.height;finish();return
   }
   if(typeof isShrineRoom==='function'&&isShrineRoom(id)){shrineSurfaces(id,{top,skirt,block,quad});base=shrineGroundHeight;finish();return}
   if(typeof fortRoute!=='undefined'&&fortRoute.here(id)){
    interior=false;base=fortRoute.ground;fortArt.floor(id,{top,skirt,block,quad});finish();return
   }
   if(typeof roadSurfaces==='function'&&roadSurfaces(id,{top,skirt,block,quad})){
    if(id==='crenel')base=mountainHeight;
    if(ascent.here(id))base=ascentArt.height;
    finish();return
   }
   if(typeof villageSurfaces==='function'&&villageSurfaces(id,{top,skirt,block,quad})){finish();return}
   if(['bed','hall','smith','guest','council'].includes(id))indoor(id);else{interior=false;outdoor(id)}
   finish()
  },
  disposeGround(){for(const o of meshes){o.removeFromParent();o.geometry.dispose();o.material.dispose()}meshes.length=0;water=magma=null;base=flat;heights=overlays=null},
  updateGround(dt){
   torchClock.value+=dt;
   waterfalls.advance(dt);
   if(water){water.offset.x+=dt*.034;water.offset.y+=dt*.053}
   if(magma){magma.offset.x-=dt*.045;magma.offset.y+=dt*.022}
  }
 }
})();
