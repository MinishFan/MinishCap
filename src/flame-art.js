'use strict';
// Turtle Rock materials and the two USA collision layers. Destructible
// entrances, switches, crates, carts and movable puzzle pieces are actors.
const flameArt=(()=>{
 const deck=1.12,ceil=1.28;
 const stops=new Set([851,853,854,855,856,857,858,862,863]);
 const walls=new Set([161,916,920,921,922,923,924,925,926,927,949,953,956,982,988]);
 const fenceTypes=new Set([929,965,966,967,968,969,972,973,975,976,977]);
 const deckTypes=new Set([19,...fenceTypes]);
 const clamp=x=>Math.min(1,Math.max(0,x));
 let bottom,upper,tiles1,tiles2,plate,wall,gaps,cartJoints,molten,rails,caps;
 const cell=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const inside=(x,z)=>x>=0&&z>=0&&x<W&&z<H;
 const lava=(x,z)=>inside(x,z)&&!!molten?.[cell(x,z)];
 const topAt=i=>plate[i]?upper[i]:bottom[i];
 function height(x,z){
  if(room==='gleerok'||!inside(x,z)||!plate)return 0;
  const i=cell(x,z),t=bottom[i];
  if(t===135)return deck*clamp((Math.floor(z)+(bottom[i-W]===135?1:2)-z)/2);
  if(t===137)return deck*clamp((Math.floor(x)+(bottom[i-1]===137?1:2)-x)/2);
  if(t===145)return .61*clamp((Math.floor(z)+1-z));
  if(upper[i]===146)return deck-.57*clamp((Math.floor(z)+1-z));
  if(upper[i]===990)return deck-.72*clamp((z-9)/2);
  if(room==='flames'&&z>=11&&x>=7&&x<=10)return deck-.72;
  return plate[i]?deck:0
 }
 // Keep foreground masonry below the line of sight to the floor
 // immediately north of it. Slot mouths need the extra Minish clearance.
 // This height is visual only, separate from the minecart deck.
 function crown(i){
  const hi=(plate[i]?deck:0)+ceil,n=i-W;
  if(n<0||wall[n])return hi;
  const t=topAt(n);
  if(!t||t===784||t===793||t>=803&&t<=811)return hi;
  const floor=height(i%W+.5,Math.floor(i/W)-.5);
  return Math.min(hi,floor+(gaps[n]?.23:.47))
 }
 function prepare(id){
  bottom=flames.layers[1].types;upper=flames.layers[2].types;
  tiles1=new Uint16Array(raw64(terrain.bottom.tiles));tiles2=new Uint16Array(raw64(terrain.top.tiles));
  const size=W*H;
  plate=new Uint8Array(size);wall=new Uint8Array(size);gaps=new Uint8Array(size);
  molten=new Uint8Array(size);rails=new Uint8Array(size);
  cartJoints=new Set();
  for(const e of flameROM.entities[id]){
   if(e.kind==='object'&&e.subtype===19){
    const i=cell(e.x/16,e.y/16);cartJoints.add(i);cartJoints.add(i-1);cartJoints.add(i+1);
    cartJoints.add(i-W);cartJoints.add(i+W)
   }
  }
  for(let i=0;i<size;i++){
   const x=i%W,z=i/W|0,b=bottom[i],t=upper[i];
   // A stop or straight rail can span the lower path (Main Cart) or
   // open lava (Cart to Spiny Chus). Retain the floor underneath it.
   plate[i]=id!=='gleerok'&&(b===784||stops.has(t)||deckTypes.has(t)&&
    (walls.has(b)||b===961||b===918||b===919)||[786,869].includes(t)&&b!==11||
    id==='f6'&&b===961&&t===961);
   const v=topAt(i),m=plate[i]?tiles2[i]:tiles1[i];
   gaps[i]=flames.passage(x+.5,z+.5)||v===157||v===961||
    (v>=123&&v<=126)||[917,918,919,950,984,985,979,980,981].includes(v);
   // Only the north side in f22 owns a breakable actor. Keep the
   // opposite face solid until that same seam has been blasted open.
   if(id==='f21'&&(v===210||v===214)&&!flames.state().walls[52])gaps[i]=0;
   // The flanks of a bombable doorway stay solid after its centre opens.
   wall[i]=!gaps[i]&&(walls.has(v)||v>=171&&v<=240)||
     id==='f18'&&t===982&&(b===979||b===981);
   molten[i]=b===793||id==='gleerok'&&t===793;
   rails[i]=stops.has(v)||m>=1381&&m<=1386||m>=1397&&m<=1402
  }
  caps=Float32Array.from(wall,(solid,i)=>solid?crown(i):0);
  // Step the next course up gradually. A full-height second row
  // otherwise hides the rail at the mouth of a narrow cart tunnel.
  for(let i=W;i<size;i++)if(wall[i]&&wall[i-W])caps[i]=Math.min(caps[i],caps[i-W]+.46)
 }
 // Area 81 has an 8 × 8 hazard over a continuous lower floor. Keep the
 // bright seam at the limit of that footprint and curl the cooled lip over
 // it. One mesh lets the surface, lip and embers surge and drain together.
 function basin(quad){
  // Half-width, corner radius, elevation and blend from magma to crust.
  const profile=[
   [3.26,1.86,.018,0],[3.60,1.79,.021,.18],[3.79,1.75,.044,.36],
   [3.92,1.63,.056,.50],[4.01,1.46,.097,.68],[4.12,1.24,.105,.82],[4.21,1.01,.004,1]
  ];
  const center=[12,.018,9],steps=144;
  function section(i){
   const a=2*pi*i/steps,dx=sin(a),dz=cos(a),u=abs(dx),v=abs(dz);
   const swell=.086*sin(7*a+.4)+.074*sin(13*a)+.045*sin(33*a-.5)+.024*cos(55*a);
   const ripple=.042*sin(21*a-.8)+.034*sin(39*a);
   return profile.map(([w,r,h,t])=>{
    // Intersect a ray from the centre with a straight or rounded side.
    const k=w-r,side=w/Math.max(u,v);
    const reach=side*Math.min(u,v)<=k?side:k*(u+v)+Math.sqrt(Math.max(0,r*r-k*k*(u-v)**2));
    const d=reach+swell*(1.55-t)+ripple*sin(pi*t);
    return [12+dx*d,h*(1+t*(.24*sin(19*a)+.28*cos(43*a))),9+dz*d]
   })
  }
  const first=section(0);
  let prev=first;
  for(let i=1;i<=steps;i++){
   const next=i===steps?first:section(i);
   for(let j=0;j<profile.length;j++){
    const a=prev[j-1]||center,b=prev[j],c=next[j],d=next[j-1]||center;
    const lo=profile[j-1]?.[3]||0,hi=profile[j][3];
    quad('flameMagma',a,b,c,d,[a,b,c,d].flatMap(p=>[p[0]/5.25,p[2]/5.25]),0xffffff,[lo,hi,hi,lo])
   }
   prev=next
  }
 }
 function lavaMesh(mesh){
  const mat=mesh.material,boss=room==='gleerok';
  // The bevel catches the directional light at a grazing angle. A matte
  // finish keeps the cracks dark and the emissive seam readable.
  mat.roughness=boss?.85:.4;mat.emissiveMap=mat.map;mat.emissive.setHex(0xfb6000);
  mat.emissiveIntensity=.18;
  // A slow current warps the actual lava albedo in world UVs. Both
  // layers of molten rock use one shared clock, including the flood.
  mat.customProgramCacheKey=()=>boss?'gleerok-basin':'cave-lava';
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     vec2 flow = vMapUv * vec2(3.2, 8.0);
     float ribbon = sin(flow.y * 6.28 + sin(flow.x*2.7)*1.3 + .7*sin(flow.y*3.1-flow.x*2.1));
     vec2 current=vec2(vMapUv.x+.045*ribbon,vMapUv.y+.026*cos(flow.x*3.2));
     vec3 stone=texture2D(map,current).rgb;
     float light=smoothstep(.03,.52,stone.g+.11*ribbon+.026*sin(flow.y*41.7));
     vec3 heat=mix(vec3(.44,.004,.001), vec3(1.,.34,.005),light);
     heat+=smoothstep(.63,1.,light)*vec3(.30,.34,.03);
     diffuseColor.rgb*=heat;
   `)
   if(boss){
    // Use the unscrolled Turtle Rock texture for solid crust. Only the
    // incandescent inner seam moves with the current. The terrain colour
    // attribute carries the interpolated distance across the bevel.
    shader.vertexShader='varying vec2 vBasinUv;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\n vBasinUv=uv;');
    shader.fragmentShader='varying vec2 vBasinUv;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`
      float crust=texture2D(map,vBasinUv.yx*3.4).g;
      float rim=vColor.r+(crust-.3)*.14+(.5-light)*.09;
      float hotBand=smoothstep(.23,.40,rim)*(1.-smoothstep(.42,.56,rim))*(.55+.45*light);
      float cooling=smoothstep(.50,.75,rim);
      vec3 basalt=mix(vec3(.061,.012,.008),vec3(.29,.089,.036),crust);
      diffuseColor.rgb=mix(heat*vec3(1.05,.69,.66),vec3(1.,.092,.006),smoothstep(.12,.33,rim));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.3,.66,.062),hotBand);
      diffuseColor.rgb=mix(diffuseColor.rgb,basalt,cooling);
     `).replace('#include <emissivemap_fragment>',`
      totalEmissiveRadiance=vec3(.12,.016,0.)*(1.-cooling)
        +hotBand*vec3(.50,.21,.01)+vec3(.48,.044,0.)*smoothstep(.81,.99,crust)*cooling;
     `)
   }
  };mesh.receiveShadow=false;
  if(boss){
   mesh.geometry.translate(-12,0,-9);
   mesh.position.set(12,0,9);mesh.name='Gleerok lava'
  }
 }
 function surfaces(id,{top,skirt,quad}){
  prepare(id);
  const boss=id==='gleerok';
  if(boss)basin(quad);
  for(let i=0;i<W*H;i++){
   const x=i%W,z=Math.floor(i/W),b=bottom[i],t=upper[i],v=topAt(i);
   if(molten[i]&&!boss){
    // Animate the actual Lv08TurtleRock lava albedo over the USA cells.
    const corners=[[0,0],[0,1],[1,1],[1,0]];
    const shades=corners.map(([dx,dz])=>1.22+.29*cos((x+dx)*1.8+(z+dz)*2.8));
    top('flameMagma',x,z,x+1,z+1,-.2,0xffdae4,5.25,null,shades);
    if(!plate[i])continue
   }
   if(v>=803&&v<=811){
    top('flameFloor',x,z,x+1,z+1,-2,0x150d19);
    continue
   }
   if(b===784&&t===0)continue;
   if(rails[i]&&stops.has(t)&&b!==784){
    if(b===11)top('flameFloor',x,z,x+1,z+1,0,0xffad6a,7,null,[4,4,4,4]);
    continue
   }
   if(wall[i]){
    // The upper layer's west drop spans the retaining wall on the
    // lower layer. Leave its face exposed between the two fence ends.
    if(caneWall(x,z)){
     const {edge,from:north,to:south}=flames.caneDrop;
     if(x===edge-2&&z===Math.floor(north)){
      const west=edge-2;
      top('flameFloor',west,z,edge,north,ceil,0x966d9c,5,null,[1.67,1.41,1.41,1.67]);
      skirt('flameBlocks',west,z,west,north,-.35,ceil,0xf5c8b1,2.1);
      skirt('flameBlocks',west,north,edge,north,-.35,ceil,0xf5c8b1,2.1);
      skirt('flameBlocks',edge,south,west,south,-.35,ceil,0xf5c8b1,2.1);
      skirt('flameBlocks',west,north,west,south,-.35,.27,0xd19374,2.1);
      quad('flameBlocks',[west,.27,north],[west,.27,south],[edge,deck,south],[edge,deck,north],
       [0,0,0,1,1,1,1,0],0xf5c8b1,[.65,.65,1.22,1.22])
     }
     continue
    }
    const cap=caps[i];
    top('flameFloor',x,z,x+1,z+1,cap,0xb78d9e,5,null,[1.67,1.41,1.41,1.67]);
    for(const [j,a,c,r,d] of [[i-W,1,0,0,0],[i+1,1,1,1,0],[i+W,0,1,1,1],[i-1,0,0,0,1]]){
     const joint=wall[j]&&Math.abs(j%W-x)<=1;
     if(joint&&caps[j]>=cap)continue;
     const floor=joint?caps[j]:-.35;
     skirt('flameBlocks',x+a,z+c,x+r,z+d,floor,cap,stoneFace,2.1)
    }
    continue
   }
   if([135,137,145].includes(b)||t===146||t===990)continue;
   const bed=height(x+.5,z+.5),pattern=v===786&&(plate[i]?tiles2[i]:tiles1[i])===23;
   const outer=plate[i]||v===19;
   const shade=(u,r)=>{
    const j=r*W+u,corner=wall[j]||wall[j-1]||wall[j-W]||wall[j-W-1];
    // Let the top of a ledge catch the light while the lower route
    // beside it stays in shadow. Preserve the inlaid plates and arena.
    const terrace=plate[j]||plate[j-1]||plate[j-W]||plate[j-W-1];
    const light=boss||pattern?1:plate[i]?1.19:terrace?.74:1;
    return light*(corner?.52:1)*(.99+.12*cos(u*1.6+r)+.125*sin(r*.93+u*.53))*
       (pattern?4.3:outer?1.55:4.7)
   };
   const tone=pattern?0xffde99:outer?0xffefbb:0xffb981;
   top(pattern?'flameMark':outer?'flameSand':'flameFloor',x,z,x+1,z+1,bed,tone,pattern?1:7,null,
       [shade(x,z),shade(x,z+1),shade(x+1,z+1),shade(x+1,z)]);
   // The narrow trenches in the pillar and rail rooms have opaque masks.
   // Join the two runs at tile 911, the elbow beside the red warp.
   if(v>=897&&v<=902||v===911){
    if(v<=899||v===911)top('flameBlocks',x+.19,z,x+.81,z+(v===911?.81:1),bed+.016,0x390e09,1.3);
    if(v>=900)top('flameBlocks',x,z+.19,x+(v===911?.81:1),z+.81,bed+.018,0x390e09,1.3)
   }
   if(v===113||v===114){
    const c=[x+.5,bed+.018,z+.5];
    for(let n=0;n<16;n++){
     const point=k=>[x+.5+.45*cos(pi*k/8),bed+.019,z+.5+.44*sin(pi*k/8)];
     const a=point(n),b=point(n+1);
     quad('flameHole',a,c,c,b,[a[0]-x,a[2]-z,.5,.5,.5,.5,b[0]-x,b[2]-z],0x211321)
    }
   }
   if(plate[i]&&(b===961||b===918||b===919||b===11))top('flameFloor',x,z,x+1,z+1,0,0xffbc8a,7);
   for(const [j,a,c,r,d] of [[i-W,1,0,0,0],[i+1,1,1,1,0],[i+W,0,1,1,1],[i-1,0,0,0,1]]){
    if(j<0||j>=W*H||wall[j])continue;
    const pit=bottom[j]>=803&&bottom[j]<=811;
    if(pit||!boss&&molten[j]||plate[i]&&!plate[j]){
     const low=pit?-2:b===961||b===11||b===918||b===919?bed-.22:-.37;
     skirt('flameBlocks',x+a,z+c,x+r,z+d,low,bed,0xf7a875,2.5)
    }
   }
  }
  return true
 }

 // Static objects are lifted by packScenery. Resolve absolute height here
 // so that parts spanning two decks never inherit the other deck's height.
 function put(name,x,z,w,h,d,y,angle=0,tint=0,light=0){
  return shrineModel(name,active,x,z,w,h,d,y-groundBase(x,z),angle,tint,light)
 }
 function wood(x,z,y,length,turn=0,width=.12,color=0xd38c60,h=.09,light=0){
  return put('ShrineBoard',x,z,length,h,width,y,turn,color,light)
 }
 function post(x,z,y,size,h,cap=true){
  put('WoodFenceSingle',x,z,size,h,size,y,0,0xbe7854);
  if(cap)put('WoodFenceSingle',x,z,size*1.14,.135,size*1.14,y+h-.2,0,0xffdb94)
 }
 function stone(x,z,w,h,d,y,turn=0,shade=0xffc482){
  return put('ObjCaveRock',x,z,w,h,d,y,turn,shade)
 }
 function brace(x,z,turn,y){
  const u=Math.cos(turn),v=-Math.sin(turn);
  for(const s of [-1,1]){
   const o=wood(x+s*.205*u,z+s*.205*v,y+.3,.95,turn,.105,0xd18d59,.145);
   o.rotation.order='YXZ';o.rotation.z=s*.91
  }
  wood(x,z,y+.74,1.08,turn,.18,0xedbc83,.145)
 }
 // Use the chipped Turtle Rock slab with its own pebble pattern, lit
 // like cooled basalt rather than the glowing sand of the cart tracks.
 const stoneFace=new T.Color(2.62,1.58,1.42);
 const basalt=new WeakMap();
 function coping(x,z,cap,turn=0,d=1){
  const o=put('ObjDungeonCollapseTileLv08',x,z,.997,.25,d,cap-.177,turn);
  for(const part of o.children){
   const source=part.material;
   if(!basalt.has(source)){
    const m=source.clone();
    m.color.setRGB(3.95,2.52,1.67);
    m.emissiveMap=m.map;
    m.emissive.setRGB(1.71,.89,.41);
    basalt.set(source,m)
   }
   part.material=basalt.get(source)
  }
 }
 function edges(i,x,z){
  const cap=caps[i];
  const boss=room==='gleerok';
  // Only the room-facing ends of the lintel carry lamps. Leave bomb
  // seams, cart tunnels, Minish slots and all arrow tips unobstructed.
  const lamp=!boss&&i+W<wall.length&&!wall[i+W]&&!gaps[i+W]&&
   (i%W>0&&[157,981].includes(topAt(i-1))||i%W<W-1&&[157,979].includes(topAt(i+1)));
  let edge=false;
  for(const [j,dx,dz,turn] of [[i-W,0,-1,0],[i+W,0,1,0],[i+1,1,0,pi/2],[i-1,-1,0,pi/2]]){
   if(j<0||j>=W*H||wall[j]||Math.abs((j%W)-(i%W))>1)continue;
   edge=true;
   if(gaps[j])continue;
   const level=plate[j]?deck:0;
   const u=x+dx*.425,v=z+dz*.425;
   if(!boss){
    // Keep the near edge of a marked drop clear of tall wall braces.
    // Their tops otherwise cover the tips of the arrows from above.
    if(plate[j]&&flames.drops.some(d=>d.size&&Math.abs(d.x-x-dx)<.8&&Math.abs(d.z-z-dz)<.8)){
     wood(u,v,level-.035,1.005,turn,.14,0xffdb94,.095);
     continue
    }
    // Timber rim along the blocked side. Stop its braces at
    // the deck and leave the sightline across short returns open.
    const stamp=dx?Math.floor(z):Math.floor(x),rise=cap-level;
    wood(u,v,cap+.023,1.001,turn,.166,0xffc880,.118,0x734311);
    if(rise>.97&&stamp%3===0)brace(x+dx*.479,z+dz*.479,turn,level);
    if(rise>.4&&stamp%3===1)post(u-dz*.37,v+dx*.37,level,.236,rise+.208);
    if(rise>.35)wood(u,v,cap-.252,1.005,turn,.196,0xb27351,.122)
   }else{
    const reach=.26+.031*cos(i*1.73);
    stone(x+dx*reach,z+dz*reach,.839,cap+.127+.105*sin(i*1.52),.806,-.13,i*.33,0xea7840)
   }
  }
  // Close the square left between two chipped courses at an inside turn.
  if(!edge&&![-1,1].some(dx=>[-1,1].some(dz=>
    inside(x+dx,z+dz)&&!wall[i+dx+dz*W])))return;
  coping(x,z,cap,(i%4)*pi/2);
  if(lamp){
   // The wall cap already includes any upper-deck height.
   put('FlameLantern',x,z,.56,.83,.56,cap+.08,0,0xffca71,0x43170b);
   shrineFire(active,x,cap+.54,z+.04,.7).userData.bridge=true
  }
 }
 function pit(x,z,y){

  for(let n=0;n<8;n++){
   const a=pi*n*.25;
   stone(x+.43*cos(a),z+.404*sin(a),.31,.10+.04*sin(n*4),.23,y-.025,a,0xb57b58)
  }
 }
 function stairs(x,z,turn,w,len,lo,hi){
  const steps=Math.round(len*4),dist=len/steps;
  const u=sin(turn),v=cos(turn);
  for(let k=0;k<steps;k++){
   const shift=len*.5-dist*(k+.5),rise=lo+(hi-lo)*(k+.5)/steps;
   const px=x+u*shift,pz=z+v*shift;
   put('ObjDungeonCollapseTileLv08',px,pz,w*1.085,.24,dist*1.11,rise-.24,turn,0xffdbad,0x301b10);
   wood(px+u*dist*.39,pz+v*dist*.39,rise-.075,w,turn,.065,0xe7b384,.095)
  }
  for(const s of [-1,1]){
   const x0=x+s*(w*.5+.061)*v,z0=z-s*(w*.5+.061)*u;
   for(const a of [-1,1]){
    post(x0+a*(len*.5-.105)*u,z0+a*(len*.5-.105)*v,(a>0?lo:hi)-.07,.23,.46)
   }
   const side=wood(x0,z0,(hi+lo)/2+.13,Math.hypot(len,hi-lo),turn-pi/2,.14,0xe7ba7b,.12);
   side.rotation.order='YXZ';side.rotation.z=-Math.atan2(hi-lo,len)
  }
 }
 // The route joins each pair of edges with two rails. Corners are quarter
 // circles of equal gauge. A short timber sleeper crosses every 1/3 tile.
 function track(i,x,z,y,v,m){
  const end=v===851;
  const axis=v===853||v===157||end&&(rails[i-W]||rails[i+W]);
  const corner=v>=855&&v<=858;
  const tie=(u,r,a)=>wood(u,r,y+.014,.94,a,.155,0xcc9468,.083);
  const strip=(u,r,a,len)=>{
   wood(u,r,y+.094,len,a,.098,0x85878a,.089,0x281f18);
   wood(u,r,y+.176,len,a,.099,0xd3c99e,.018,0xa9906d)
  };
  if(corner){
   const dx=v===855||v===858?1:-1,dz=v===855||v===857?-1:1;
   const cx=x+.5*dx,cz=z+.5*dz;
   for(let j=0;j<4;j++){
    const a=pi*(j+.5)/8,c=cos(a)*dx,s=sin(a)*dz;
    const turn=Math.atan2(c,s);
    if(j===0||j===3)tie(cx-.5*c,cz-.5*s,turn+pi/2);
    for(const radius of [.235,.765])strip(cx-radius*.98*c,cz-radius*.98*s,turn,radius*.408)
   }
   return
  }
  const theta=axis?pi/2:0,dx=axis?0:1,dz=axis?1:0;
  if(end)put('ObjDungeonCollapseTileLv08',x,z,1.02,.16,1.02,y-.09,0,0xffdfb9,0x321f10);
  if((bypass(i)||v===862||v===863)&&i%2===0)for(const s of [-1,1])
    post(x+s*.33*dz,z+s*.33*dx,-.31,.27,y+.34);
  // The long lava crossing has a solid upper edge on each side of
  // the track. Fit low timbers outside the sleepers, clear of the cart.
  if(bypass(i))for(const s of [-1,1]){
   if(upper[i+s*W]!==(s<0?936:937))continue;
   wood(x,z+s*.57,y+.018,1.005,0,.146,0xdf9a5c,.136)
  }
  for(const h of [-.333,0,.333])tie(x+h*dx,z+h*dz,theta+pi/2);
  for(const s of [-1,1])strip(x+s*.265*dz,z+s*.265*dx,theta,1.003)
 }
 const bypass=i=>bottom[i]===793&&upper[i]===854;
 function caneWall(x,z){
  if(room!=='f1')return false;
  const {edge,from:north,to:south}=flames.caneDrop;
  return x>=edge-2&&x<edge&&z>=Math.floor(north)&&z<south
 }
 function dropTrim(){
  const {edge,from:north,to:south}=flames.caneDrop;
  const mid=(north+south)/2,len=south-north;
  for(const dx of [.5,1.5])
   coping(edge-dx,north-.25,ceil,0,.5);
  for(const z of [north,south]){
   wood(edge-1,z,ceil-.04,2.06,0,.15,0xe7b384,.11);
   post(edge-1.92,z,.03,.24,ceil+.08)
  }
  wood(edge-1.92,mid,.22,len,pi/2,.16,0xbe7854,.14);
  wood(edge-.08,mid,deck-.06,len,pi/2,.19,0xffdb94,.1);
 }
 // The arrow and its tap target share the same centre and direction.
 function dropArrow({x,z,dx,dz,size},level){
  const y=level??height(x,z),angle=Math.atan2(dz,-dx);
  for(const u of [-.195,.195])for(const s of [-1,1]){
   const a=x+size*(-dx*u-dz*s*.19),b=z+size*(-dz*u+dx*s*.19);
   wood(a,b,y+.005,.61*size,angle+s*pi/4,.16*size,0x704128,.024);
   wood(a,b,y+.03,.54*size,angle+s*pi/4,.09*size,0xffedb0,.025,0xbe8747)
  }
 }
 // The four collision bits are NW, NE, SW, SE. Place one timber per
 // occupied quadrant and join neighbours, including across tile seams.
 function fencePosts(){
  const posts=new Map();
  for(let i=0;i<bottom.length;i++){
   const high=fenceTypes.has(upper[i]);
   if(!high&&!fenceTypes.has(bottom[i]))continue;
   const mask=flames.layers[high?2:1].collision[i];
   // Continue the upper rail above the lower cart tunnel in B2.
   if(high&&bottom[i]===157)wood(i%W+.5,Math.floor(i/W)+.75,deck-.17,1.04,0,.49,0xbe7854,.17);
   for(let q=0;q<4;q++)if(mask&(8>>q)){
    const u=2*(i%W)+(q&1),v=2*Math.floor(i/W)+(q>>1);
    posts.set(v*2*W+u,high?deck:0)
   }
  }
  for(const [k,y] of posts){
   const x=(k%(2*W)+.5)/2,z=(Math.floor(k/(2*W))+.5)/2;
   post(x,z,y-.025,.35,.47);
   if(x+.5<W&&posts.get(k+1)===y)wood(x+.25,z,y+.12,.51,0,.19,0xe3aa70,.14);
   if(posts.get(k+2*W)===y)wood(x,z+.25,y+.12,.51,pi/2,.19,0xe3aa70,.14)
  }
 }

 // Bake orange light onto the existing rock vertices. One weight per
 // shared corner avoids seams, including at the base of a retaining wall.
 function lavaLight(){
  const stride=W+1,heat=new Float32Array(stride*(H+1));
  for(let i=0;i<molten.length;i++)if(molten[i]){
   const x=i%W,z=i/W|0;
   for(let v=Math.max(0,z-1);v<=Math.min(H,z+2);v++)
    for(let u=Math.max(0,x-1);u<=Math.min(W,x+2);u++){
     const k=u+stride*v;
     const d=(u-x-.5)**2+(v-z-.5)**2;
     heat[k]=Math.max(heat[k],d===.5?1:d===2.5?.22:.06)
    }
  }
  for(const name of ['flameFloor','flameSand','flameBlocks']){
   const mesh=land.getObjectByName('Terrain '+name);
   if(!mesh)continue;
   const {position:p,color:c}=mesh.geometry.attributes;
   for(let i=0;i<p.count;i++){
    const h=p.getY(i);
    if(h<-.45||h>deck)continue;
    const w=heat[Math.round(p.getZ(i))*stride+Math.round(p.getX(i))]*clamp(1-h*.66);
    if(w)c.setXYZ(i,c.getX(i)*(1+1.6*w),c.getY(i)*(1+.31*w),c.getZ(i)*(1-.55*w))
   }
  }
 }
 // Gleerok's flood changes every frame. Drive its reflection directly
 // from the animated basin scale, including the final drain and reload.
 function basinLight(){
  const basin=land.getObjectByName('Gleerok lava'),ground=land.getObjectByName('Terrain flameFloor');
  const size={value:0};
  ground.onBeforeRender=()=>{size.value=basin.visible?basin.scale.x:0};
  ground.material.onBeforeCompile=shader=>{
   shader.uniforms.basinSize=size;
   shader.vertexShader='varying vec2 basinOffset;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\n basinOffset=position.xz-vec2(12.,9.);');
   shader.fragmentShader='varying vec2 basinOffset; uniform float basinSize;\n'+shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     vec2 q=abs(basinOffset)-2.5*basinSize;
     float d=max(0.,length(max(q,0.))-1.5*basinSize);
     totalEmissiveRadiance+=vec3(.39,.066,.007)*exp(-1.78*d)*min(1.,basinSize);`)
  }
 }
 function build(id){
  if(id==='gleerok')basinLight();
  else if(molten.some(Boolean))lavaLight();
  if(id==='f1')dropTrim();
  for(const drop of flames.drops)if(drop.size)dropArrow(drop);
  fencePosts();
  for(let i=0;i<bottom.length;i++){
   const x=i%W+.5,z=Math.floor(i/W)+.5,b=bottom[i],t=upper[i],v=topAt(i);
   const y=plate[i]?deck:0,m=plate[i]?tiles2[i]:tiles1[i];
   if(wall[i]){if(!caneWall(x,z))edges(i,x,z);continue}
   if(id==='gleerok')continue;
   if(b===135&&bottom[i-W]!==135)stairs(x,z+.5,0,.98,2,0,deck);
   if(b===137&&bottom[i-1]!==137)stairs(x+.5,z,pi/2,.98,2,0,deck);
   if(b===145)stairs(x,z,0,1.05,1,0,.61);
   if(t===146)stairs(x,z,pi,1.06,1,deck-.57,deck);
   if(t===990&&i===9*W+8)stairs(8.5,10,0,2.63,2,deck-.72,deck);
   if(rails[i]&&!cartJoints.has(i))track(i,x,z,y,v,m);
   if(v===113||v===114)pit(x,z,y);
   if(v>=897&&v<=902||v===911){
    for(const s of [-1,1]){
     if(v<=899||v===911){
      const length=v===911?.5+s*.31:1;
      stone(x+s*.311,z-.5+length/2,.22,.21,length+.02,y-.093,0,0xff9053)
     }
     if(v>=900){
      const length=v===911?.5+s*.31:1;
      stone(x-.5+length/2,z+s*.311,length+.02,.21,.22,y-.093,0,0xff9053)
     }
    }
   }
   if(v===118)cavernLamp(x,z);
   if(v===843){
    // Only the charred stones remain after clearing the fire.
    for(let j=0;j<3;j++)put('ObjCaveRock',x+.19*sin(2*pi*j/3),z+.19*cos(2*pi*j/3),.45,.18,.42,y-.04,j,0x854333);
   }
   if(!plate[i]&&b>=803&&b<=811){
    for(const [j,dx,dz] of [[i-W,0,-1],[i+W,0,1],[i-1,-1,0],[i+1,1,0]]){
     if(bottom[j]>=803&&bottom[j]<=811)continue;
     stone(x+dx*.44,z+dz*.44,dx?.27:1.04,.253,dz?.27:1.04,-.11,0,0x964f2d)
    }
   }
   // A molten spire can have a narrow base on layer 1 (978) while
   // the actual rock and its full obstruction live on layer 2 (112).
   if(t===112&&tiles2[i]>=252&&tiles2[i]<=255){
    stone(x,z,1.03,1.21,.95,-.1,i*.58,0xb34728);
    stone(x-.08,z+.018,.68,.5,.61,.91,.63,0xe27530)
   }else if(v===112){
    if(m===188)stone(x+.5,z+.5,2.04,1.27,2.05,y-.08,.15,0xffb770);
    else if(m===676){
     for(const side of [-1,1])post(x+side*.4,z+.29,y,.2,1.35);
     wood(x,z+.29,y+1.15,1.25,0,.26,0xe7b384,.22)
    }else if(![189,204,205].includes(m))stone(x,z,1.01,.71+.14*cos(i),.99,y-.045,i*.66,0xe6924d)
   }
   if(v===983)stone(x,z-.25,.92,.44,.47,y-.035,i%2*pi,0xe6924d);
   // Narrow boss passage. Keep the centre open and stop at the boss gate.
   if((v===979||v===981)&&(id==='f18'||id==='f23'&&z<2)){
    const side=v===979?-1:1,depth=id==='f23'&&z>1?.46:1;
    const px=x+side*.25,pz=z-.5+depth/2;
    put('ObjDungeonCollapseTileLv08',px,pz,.5,1.21,depth,y-.065,0,0xec9775);
    wood(px,pz,y+1.12,depth,pi/2,.32,0xda965c,.11)
   }
   if([125,126,123,124].includes(v)){
    const turn=v===125?pi/2:v===126?-pi/2:v===123?0:pi;
    const o=entrances.mouth(active,'cave',turn,.52);
    o.position.set(x,0,z);shrineTint(o,0xa8967d)
   }
   // Crumbling edges and burnished mineral seams border the paths above lava.
   if(!molten[i]&&!plate[i])for(const [j,dx,dz] of [[i-W,0,-1],[i+W,0,1],[i+1,1,0],[i-1,-1,0]]){
    if(!molten[j])continue;
    for(const s of [-1,1]){
     put('ObjCaveRock',x+dx*.47+dz*s*.241,z+dz*.47+dx*s*.241,.56,.27,.39,-.164,i*.19,0xe88739,0x732007)
    }
   }
  }
 }
 // Keep the LA quartz mesh and use its facets to break up the hot core.
 // Bend the tips independently while the bases stay planted in the coals.
 let fireMaterial,fireGlow;
 function floorFire(x,y,z,i){
  const f=group(active,x,y,z);
  f.name='Floor fire';f.userData.vent=i;
  const main=shrineModel('ObjBlueQuartz',f,-.04,0,.65,.95,.61);
  const tongue=shrineModel('ObjBlueQuartz',f,.09,.13,.43,.6,.42,0,1.9);
  if(!fireMaterial){
   fireMaterial=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{clock:{value:0},facets:{value:main.children[0].material.map},height:{value:cache.ObjBlueQuartz.size.y}},
    vertexShader:`
     uniform float clock,height;
     varying vec2 tex;
     varying float heat;
     void main(){
      vec3 p=position;
      float h=p.y/height;
      float phase=clock*9.0+dot(modelMatrix[3].xz,vec2(4.2,6.1))-h*4.0;
      p.xz*=1.08-.72*h*h;
      p.xz+=h*h*vec2(.24*sin(phase),.15*cos(1.31*phase));
      heat=h+.09*sin(phase);
      tex=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader:`
     uniform sampler2D facets;
     varying vec2 tex;
     varying float heat;
     void main(){
      float h=heat+.13*texture2D(facets,tex).b;
      vec3 hot=mix(vec3(1.,.98,.49),vec3(1.,.39,.012),smoothstep(.03,.46,h));
      gl_FragColor=vec4(mix(hot,vec3(1.,.038,.003),smoothstep(.42,.93,h)),1.);
      #include <colorspace_fragment>
     }`
   });
   fireGlow=new T.MeshBasicMaterial({map:shadeMat.map,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
   fireGlow.color.setRGB(32,12,1)
  }
  const sparks=[0,1,2].map(()=>shrineModel('PortalQuartz',f,0,0,.06,.1,.06));
  f.traverse(m=>{if(m.isMesh){m.material=fireMaterial;m.castShadow=m.receiveShadow=false}});
  const glow=shadow(f,0,0,1);glow.material=fireGlow;glow.position.y=-.045;
  function flicker(time){
   if(!f.visible)return;
   fireMaterial.uniforms.clock.value=time;
   const t=time+i*1.93;
   f.scale.y=1+.14*sin(t*11)+.09*sin(t*18.3);
   main.rotation.y=.54*sin(t*4);
   tongue.rotation.z=.36*sin(t*8.1);
   tongue.scale.y=(.6+.21*cos(t*13))/cache.ObjBlueQuartz.size.y;
   glow.scale.setScalar(1.7+.23*sin(t*11));
   for(const [j,spark] of sparks.entries()){
    const u=(t*1.45+j/3)%1;
    spark.position.set(.22*sin(t*5+j*4),.28+u*.96,.21*cos(t*4+j*5));
    spark.scale.set(.04,.11,.04).multiplyScalar(sin(u*pi))
   }
  }
  flicker(shrineArtClock);shrineEffects.push(flicker);
  return f
 }
 function rail(parent){
  for(let j=-4;j<=4;j++)shrineModel('ShrineBoard',parent,0,j/3,.94,.083,.155,.014,0,0xcc9468);
  for(const s of [-1,1]){
   shrineModel('ShrineBoard',parent,s*.265,0,.098,.089,3,.094,0,0x85878a,0x281f18);
   shrineModel('ShrineBoard',parent,s*.265,0,.099,.018,3,.176,0,0xd3c99e,0xa9906d)
  }
  return parent
 }
 return {height,lava,surfaces,build,lavaMesh,rail,floorFire,dropArrow}
})();

