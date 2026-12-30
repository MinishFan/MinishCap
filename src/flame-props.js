'use strict';
// Refit the extracted models to tile dimensions; keep all pivoting parts local.
const flameProps=(()=>{
 // No dedicated whirlwind model in the extracted actors. Flare the open
 // tube of LA's ObjLever into two nested skins. Field's caustic albedo
 // breaks up the wind. Both skins share one mesh and one material.
 let air;
 function windModel(){
  const [,,vertices,faces]=library.ShrineCord[0][0];
  const tube=new Float32Array(raw64(vertices)),indices=new Uint16Array(raw64(faces));
  const positions=[],uv=[],triangles=[],rows=20;
  for(const outer of [0,1])for(let row=0;row<rows;row++){
   const base=positions.length/3;
   for(let i=0;i<tube.length;i+=5){
    const h=(row+(tube[i+2]>tube[2]?1:0))/rows;
    const radius=.068+.21*h+.52*h*h+outer*(.048+.13*h);
    const x=tube[i],z=tube[i+1]-.5,scale=radius/Math.hypot(x,z);
    positions.push(x*scale,.035+h*(2.35+.14*outer),z*scale);
    uv.push(h,outer)
   }
   // Bisect the circular edge of each source triangle to smooth the
   // silhouette of the thin, bright ribbons (1,920 triangles in total).
   for(let i=0;i<indices.length;i+=3){
    let a=base+indices[i],b=base+indices[i+1],c=base+indices[i+2];
    if(uv[a*2]!==uv[b*2]){
     if(uv[b*2]===uv[c*2])[a,b,c]=[b,c,a];
     else [a,b,c]=[c,a,b]
    }
    const m=positions.length/3,px=positions[a*3],pz=positions[a*3+2];
    const x=px+positions[b*3],z=pz+positions[b*3+2];
    const k=Math.hypot(px,pz)/Math.hypot(x,z);
    positions.push(k*x,positions[a*3+1],k*z);uv.push(uv[2*a],outer);
    triangles.push(a,m,c,m,b,c)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(triangles);
  const mat=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,
   uniforms:{clock:{value:0},mist:{value:albedoMap(groundBitmaps.caustic)}},
   vertexShader:`
    uniform float clock;
    varying vec2 layer,radial;
    varying float age;
    void main(){
     layer=uv;radial=position.xz;
     age=clock+dot(modelMatrix[3].xz,vec2(.31,.17));
     vec3 p=position;
     float h=uv.x;
     float bend=age*2.7-h*6.2;
     p.xz+=h*vec2(.17*sin(bend),.105*cos(bend));
     p.y+=h*(.071*sin(age*3.)+.16*position.x+.08*position.z);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    uniform sampler2D mist;
    varying float age;
    varying vec2 layer,radial;
    void main(){
     float h=layer.x,outer=layer.y;
     float angle=atan(radial.y,radial.x);
     float spin=angle+age*(5.2-outer*1.65);
     float phase=spin-h*(22.7-2.8*h-outer*2.7)+outer*2.1;
     float cloud=texture2D(mist,vec2(spin*.159155,h*1.2-age*.23)).b;
     float width=.83+.17*sin(spin-h*6.)+.22*cloud;
     float edge=cos(phase);
     float curl=smoothstep(.31,1.,edge+.14*(width-1.));
     float thread=smoothstep(.90,1.,cos(phase+1.35));
     float veil=.22+.17*cloud;
     float band=veil+.59*curl+.51*thread;
     float wisp=(.45+.30*cloud)*smoothstep(.78,1.,edge);
     float fade=smoothstep(0.,.045,h)*(1.-smoothstep(.84,1.,h));
     float alpha=fade*mix(band,wisp,outer);
     vec3 wind=mix(vec3(.008,.44,1.),vec3(.26,.94,1.),curl);
     wind=mix(wind,vec3(.95,1.,1.),min(1.,thread+.7*outer+.6*smoothstep(.85,1.,curl)));
     gl_FragColor=vec4(wind,alpha);
     #include <colorspace_fragment>
    }`
  });
  return new T.Mesh(geo,mat)
 }
 function whirlwind(g){
  const wind=(air??=windModel()).clone();
  wind.name='Whirlwind';
  wind.onBeforeRender=()=>{wind.material.uniforms.clock.value=time};
  g.add(wind)
 }
 // Keep the native texture and bevels. Project the off/on mark directly onto
 // the moving LA cap, so even the curved orb needs no floating decal mesh.
 const switchPaints=new Map();
 function switchPaint(source,on){
  const key=source.uuid+':'+on;
  if(!switchPaints.has(key)){
   const paint=source.clone();
   paint.color.setHex(on?0x32baff:0xff4739);
   paint.emissive.setHex(on?0x006be2:0xc41c0e);
   paint.customProgramCacheKey=()=>'flame-switch-'+on;
   paint.onBeforeCompile=shader=>{
    const local='varying vec3 vSwitchPos;\n';
    shader.vertexShader=local+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nvSwitchPos = position;');
    shader.fragmentShader=local+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 pMark = vSwitchPos.xz;
     float markDist = ${on?'length(vec2(pMark.x, max(abs(pMark.y)-0.25, 0.0))) - 0.083':'abs(length(pMark) - 0.257) - 0.063'};
     float aaMark = max(fwidth(markDist) * 0.6, 0.001);
     float capTop = step(0.18, vSwitchPos.y);
     outgoingLight *= 1.0 - 0.52 * capTop * (1.0 - smoothstep(0.022-aaMark, 0.022+aaMark, markDist));
     outgoingLight = mix(outgoingLight, vec3(1.0,0.96,0.81), capTop * (1.0 - smoothstep(-aaMark, aaMark, markDist)));
     #include <opaque_fragment>`);
   };
   switchPaints.set(key,paint)
  }
  return switchPaints.get(key)
 }
 function switchCap(g,button,raised,pressed,base){
  const off=switchPaint(button.material,false),on=switchPaint(button.material,true);
  g.setOpen=t=>{
   const down=t>.5;
   if(g.userData.switchOn===down)return;
   g.userData.switchOn=down;
   button.material=down?on:off;
   button.scale.y=down?pressed:raised;
   button.position.y=base*(1-button.scale.y)
  };
  g.setOpen(0)
 }
 function floorSwitch(g){
  const button=g.children[0].children.find(o=>o.name.startsWith('switch_'));
  switchCap(g,button,1.44,.43,0)
 }
 function pillarSwitch(g,onPillar=true){
  const size=onPillar?.98:1.07;
  const orb=shrineModel('ObjColorBallSwitch',g,0,0,size,onPillar?.79:.88,size,onPillar?1.12:0);
  switchCap(g,orb.children.find(o=>o.name.startsWith('ball_')),1,.54,.153)
 }
 function railSwitch(g){
  flameArt.rail(g);
  // Only the two thin rail heads carry the color of the controlling orb.
  const heads=[];
  for(const part of g.children)if(part.position.y>.17)part.traverse(m=>{
   if(!m.isMesh)return;
   const original=m.material;
   shrineTint(m,0xff5842,0xe03018);
   const off=m.material;
   m.material=original;shrineTint(m,0x52ceff,0x058fff);
   heads.push({mesh:m,off,on:m.material})
  });
  g.setOpen=t=>{
   const on=t>.5;
   if(g.userData.switchOn===on)return;
   g.userData.switchOn=on;
   g.rotation.y=(!!(g.record.type2&2)!==on)?pi/2:0;
   for(const head of heads)head.mesh.material=on?head.on:head.off
  };
  g.setOpen(0)
 }
 function make(kind,x,z,e={}){
  const g=group(active,x,flames.height(x,z),z);
  g.kind=kind;g.name='Mine '+kind;g.record=e;
  const fit=(key,w,h,d,y=0,tint=0,glow=0,p=g)=>shrineModel(key,p,0,0,w,h,d,y,0,tint,glow);
  const pivot=()=>g.pivot=group(g);
  switch(kind){
   case 'cart':
    pivot();fit('OreCart',1.45,1.08,1.62,-.54,0xffcb98,0,g.pivot);
    g.pivot.position.y=.6;g.pivot.rotation.z=e.flipped?pi:0;
    g.rotation.y=pi*e.dir/2;shadow(g,0,0,.95);break;
   case 'platform':{
    pivot();fit('ObjHeavyRock',1.96,.29,1.96,-.17,0x927276,0x402121,g.pivot);
    fit('ObjFloorTipTurtle',1.81,.045,1.81,.111,0xffdb8b,0x502808,g.pivot);
    const spikes=fit('ObjBladeTrap',1.66,.47,1.66,-.56,0xff835e,0x9a280d,g.pivot);
    spikes.rotation.x=pi;spikes.position.y=-.12;
    g.pivot.rotation.x=e.type2?pi:0;break;
   }
   case 'pillar':
    fit('ObjHeavyRock',1.1,1.05,1.1,0,0xfcb975);
    fit('ShrinePool',1.08,.14,1.08,1,0xffab5b);break;
   case 'lever':pillarSwitch(g,false);break;
   case 'track':railSwitch(g);break;
   case 'wall':
    fit('ObjSplitCaveRock',1.36,1.45,1.07,0,0xf19c73);break;
   case 'portal':
    fit('ShrinePool',1.77,.27,1.77,.02,0xffb560);
    fit('ShrinePlate',1.43,.12,1.43,.27,0xffd875,0xad360e);
    for(let i=0;i<5;i++){
     const a=i*pi*.4;
     shrineModel('ObjBlueQuartz',g,.58*cos(a),.58*sin(a),.19,.25,.19,.3,a,0xffae5f,0xee5707)
    }break;
   case 'whirl':whirlwind(g);break;
   case 'roller':
    pivot();fit('ObjIronBall',.84,.85,.85,-.43,0xe78342,0x512210,g.pivot);
    g.pivot.position.y=.47;
    for(const s of [-1,1])shrineModel('ObjCaveRock',g.pivot,s*.15,.35,.15,.22,.11,.015,0,0xffff94,0xdaa220);
    shadow(g,0,0,.56);break;
   case 'trap':fit('ObjBladeTrap',1.39,.75,1.39,.06,0xffd998);break;
   case 'bolt':
    fit('ItemRupeeRed',.34,.4,.32,0,0xffbc41,0xfd4503);
    for(let i=1;i<=5;i++)shrineModel('ItemRupeeRed',g,0,-.16*i,.26-i*.04,.3-i*.04,.14,.08,0,0xffd14f,0xfa7e00);
    break
  }
  return g
 }
 // Bend the existing shot into a circle. Keep the entry position and
 // straight tail on the first frame, then wrap each segment behind the head.
 let pacciLight;
 function orbit(bolt,x,z){
  const g=group(active,x,flames.height(x,z),z);
  g.kind='charge';g.add(bolt);bolt.position.sub(g.position);
  const start=bolt.position.clone(),angle=Math.atan2(start.z,start.x);
  const trail=bolt.children.map(o=>o.position.clone().applyQuaternion(bolt.quaternion));
  bolt.rotation.y=0;
  if(!pacciLight){
   pacciLight=new T.MeshBasicMaterial({map:shadeMat.map,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
   pacciLight.color.setRGB(27,10,1)
  }
  const glow=shadow(g,0,0,.62);glow.material=pacciLight;
  let age=0;
  g.advance=(dt,lift=0)=>{
   age+=dt;
   const a=angle+age*2*pi*60/32+lift*lift*pi;
   const r=.39+.23*lift,blend=T.MathUtils.smoothstep(age,0,.115);
   const y=.28+.055*sin(a*2)+lift*.78;
   bolt.position.set(r*cos(a),y,r*sin(a)).lerp(start,1-blend);
   glow.position.set(bolt.position.x,.09,bolt.position.z);
   for(let j=0;j<trail.length;j++){
    const o=bolt.children[j],b=a-j*.49;
    o.position.set(r*(cos(b)-cos(a)),j*.028,r*(sin(b)-sin(a))).lerp(trail[j],1-blend);
    o.rotation.y=-b
   }
  };
  g.advance(0);return g
 }
 return {make,whirlwind,floorSwitch,pillarSwitch,orbit}
})();
