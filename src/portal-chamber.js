'use strict';
// A separate 3D set for enterPortalSubtask. All of the moving parts use the
// live camera, skeleton and depth buffer. The room underneath stays intact.
const portalChamber=(()=>{
 const halls=[],HALL=38,vertical=.88,lift=Math.sqrt(1-vertical**2);
 const clamp=T.MathUtils.clamp;
 // Convert the 240 x 320 stage to a tilted overhead view. At each contact
 // the top of the mushroom projects to the player anchor in macroPlayer.c.
 function position(x,y,h){return new V((x-120)/16,h,((y-196)/16+h*lift)/vertical)}
 function colorMap(w,h,sample){
  const pixels=new Uint8Array(4*w*h);
  for(let i=0;i<w*h;i++)pixels.set(sample((i%w+.5)/w,((i/w|0)+.5)/h),i*4);
  const tex=new T.DataTexture(pixels,w,h);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.colorSpace=T.SRGBColorSpace;
  tex.needsUpdate=true;return tex
 }
 let halo;
 function glow(root,tint,size){
  halo??=colorMap(128,128,(u,v)=>[255,255,255,255*Math.max(0,1-2*hypot(u-.5,v-.5))**2.6]);
  const o=new T.Sprite(new T.SpriteMaterial({map:halo,color:tint,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  o.scale.set(size,size,1);root.add(o);return o
 }
 // The crescent inlays encircle a pearly centre at (120,196).
 function floor(root,rock){
  const radius=7.6,texture=colorMap(512,512,(u,v)=>{
   const x=2*u-1,z=2*v-1,r=hypot(x,z)*radius;
   const a=Math.atan2(x,z)*12/pi,da=(a-Math.round(a))*1.18,b=r-4.58;
   const d=hypot(da,b),arc=d<.36&&hypot(da-.04,b+.14)>.34;
   const rim=Math.min(abs(r-5.06),abs(r-4.1));
   const etched=arc||d<.085||rim<.045||hypot(abs(da)-.55,b)<.108;
   const glow=Math.exp(-rim*6),core=Math.max(0,1-(r/6)**4);
   const v1=clamp(core*.86+glow*.42+.11*Math.exp(-abs(r-5)*2),0,1);
   const rgb=rock?[99,217,255]:[255,150,197];
   return etched?[255,255,243,255]:[...rgb.map(t=>t+(255-t)*(glow*.24+core*.48)),230*v1]
  });
  const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
  const disc=new T.Mesh(plane,mat);root.add(disc);disc.rotation.x=-pi/2;
  disc.scale.set(radius*2,radius*2/vertical,1);disc.position.set(rock?0:.5,.008,0);
  return disc
 }
 // The LA mushroom has a solid red cap. Add the USA spots on its upper
 // surface in local coordinates so they deform with the cap on impact.
 function flecks(cap){
  const m=cap.children[0],mat=m.material=m.material.clone();
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 capPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ncapPos=position;');
   shader.fragmentShader='varying vec3 capPos;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 p=capPos.xz/.273;
    float a=atan(p.y,p.x);
    vec2 spot=vec2(length(p)-.68,mod(a+.392699,.785398)-.392699);
    float edge=min(length(p)-.175, length(spot*vec2(1.,.57))-.118);
    float mask=(1.-smoothstep(-.012,.013,edge))*smoothstep(.15,.23,capPos.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.85,.61),mask);
   `)
  }
 }
 function make(rock){
  const root=new T.Group();root.name=rock?'Crystal cavern':'Inside the stump';
  root.position.y=HALL;
  const tint=rock?0x8deaff:0xffced7,basalt=rock?0x4768a1:0x8d598a;
  const wall=rock?'PortalCaveWall':'PortalBark';
  const prop=(...a)=>shrineModel(a[0],root,...a.slice(1));
  // Continuous interior with a flared lip. Split the near wall below
  // eye level so the falling actor is visible through the shaft.
  const sides=24,radius=7.34,span=2*radius*Math.tan(pi/sides)*1.025;
  const shell=group(root);shell.scale.z=1/vertical;
  for(let j=0;j<sides;j++){
   const a=j*2*pi/sides,near=cos(a),depth=span*(rock?.071:.117),r=radius+depth/2;
   const h=near>.4?.34+1.12*(1-near):near>-.15?1.64:13;
   const panel=shrineModel(wall,shell,r*sin(a),r*near,span,h+.25,depth,-.24,a+pi,basalt,rock?0x0d173f:0x250f26);
   if(near>.4)panel.traverse(o=>o.castShadow=false);
   prop(rock?'ObjCaveRock':'LATrunk',7.05*sin(a),7.05*near/vertical,rock?2.1:1.55,1+.32*sin(j*6),2.02,-.64,a,basalt,rock?0x071736:0x1f0a27);
  }
  const base=prop('ShrinePool',0,0,29,.26,30,-.26,0,basalt,rock?0x122556:0x381c41);
  base.traverse(o=>o.castShadow=false);
  for(const [x,y,w] of [[40,44,2.8],[29,71,1.56],[102,7,3.8],[198,44,2.84],[192,78,4.6],[215,96,2.55],[39,271,4],[207,310,2.81]]){
   const h=Math.max(.31,(124-y)/9.6),v=position(x,y,h);
   const o=prop(rock?'ObjBlueQuartz':'PortalCap',v.x,v.z,w,rock?w*.76:w*.29,w*.7,h-.23*w,x*.019,rock?0x69edff:0xffdb94,rock?0x09477a:0x652e16);
   o.rotation.z=(x<120?1:-1)*.34
  }
  const disc=floor(root,rock),platforms=[];
  for(const e of portalROM.types[+rock].objects.slice(2,5)){
   const index=e.type-1,landing=portalROM.motion[portalROM.hits[index]];
   const width=[4.25,2.91,2.01][index],h=[2.92,1.95,1.36][index];
   const p=position(landing.x,landing.y,h);
   // Keep the platform centres at the stage coordinates. Their bevels
   // and the arc of the cap sit just below the point of impact.
   const node=group(root,(e.x-120)/16,0,p.z+(e.y-landing.y)*.027);
   node.name=(rock?'Crystal ':'Mushroom ')+e.type;
   if(rock){
    const body=shrineModel('PortalQuartz',node,0,0,width*.91,h,width,0,pi/2,0x71ff67,0x038639);
    // Keep the original facets and albedo, with a lighter top plane and
    // dark sides so the three separate bounce surfaces remain readable.
    const material=body.children[0].material;
    material.color.setRGB(.28,3.54,.12);
    material.onBeforeCompile=shader=>{
     shader.vertexShader='varying float facet;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfacet=normal.y;');
     shader.fragmentShader='varying float facet;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float top=smoothstep(.8,.96,facet);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.68,.097),.56)*(.35+top*.87);
      totalEmissiveRadiance*=.32+top*.48;
     `)
    };
   }else{
    shrineModel('PortalStem',node,0,0,width*.46,h*.76,width*.46,0,.3,0xffddb5,0x381223);
    flecks(shrineModel('PortalCap',node,0,0,width,h*.48,width,h*.52,index*.8,0xffeee3,0x5c1211))
   }
   const shade=shadow(root,node.position.x,node.position.z,width*.62);
   shade.position.y=.03;shade.renderOrder=1;
   platforms.push({node,h})
  }
  // An open arch cut into the side of the chamber for the exit path.
  const door=group(root);
  for(const d of [-1,1])shrineModel(rock?'ObjCaveRock':'WoodFenceSingle',door,1.06*d,0,.77,1.74,1.03,-.08,.25*d,basalt,0x241733);
  shrineModel(rock?'ObjCaveRock':'WoodFenceSingle',door,1.35,0,.96,2.69,1.15,1.46,.09,basalt,0x190a21).rotation.z=pi/2;
  const mouth=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0xfffefa,side:T.DoubleSide}));
  door.add(mouth);mouth.position.set(0,.46,.095);mouth.scale.set(.89,1.33,1);
  mouth.rotation.x=-.64;
  const glint=glow(door,tint,4.2);glint.position.set(0,.82,.47);
  const motes=[];
  for(let j=0;j<52;j++){
   const o=glow(root,j%2?tint:0xfff6ac,.12+.07*(j%4));
   motes.push(o)
  }
  const beam=new T.Mesh(new T.CylinderGeometry(1.64,4.24,17,28,1,true),new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
   uniforms:{tint:{value:new T.Color(rock?0x78baff:0xffbbe8)}},
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v; uniform vec3 tint; void main(){float a=sin(v.x*119.+v.y*.3)*.016+sin(v.x*201.)*.009; gl_FragColor=vec4(tint,(.052+a)*smoothstep(0.,.57,v.y));}'
  }));beam.position.set(0,8.5,-1.7);beam.rotation.x=-.19;root.add(beam);
  const pool=new T.PointLight(tint,21,11);root.add(pool);pool.position.set(-1.3,5.4,1.1);
  const shade=shadow(root,0,0,.5);shade.renderOrder=2;
  return {root,rock,disc,shade,pool,platforms,motes,door}
 }
 function enter(s){
  const hall=s.hall=halls[s.type]??=make(s.type===1);
  scene.add(hall.root);
  const e=portalROM.types[s.type].objects.find(e=>e.type===5+s.dir);
  const door=hall.door;door.position.copy(position(e.x,e.y,0));
  door.rotation.y=[0,-pi/2,pi,pi/2][s.dir];
  s.back=scene.background;scene.background=new T.Color(s.type?0x091028:0x201222);
  land.visible=active.visible=false;
  hero.visible=true;hero.rotation.set(0,0,0);cue(hero,'fall_batabata',null,0,0);
  s.hit=0;s.phase='fall'
 }
 function update(s,frame){
  const {platforms,rock,motes,shade,pool,disc}=s.hall;
  const {motion,hits}=portalROM,walk=portalROM.exit[s.dir].walk;
  const n=Math.floor(frame),after=n>=motion.length,pose=after?walk[Math.min(n-motion.length,walk.length-1)]:motion[n];
  const frac=frame-n,next=after?walk[n-motion.length+1]:motion[n+1];
  const blend=k=>T.MathUtils.lerp(pose[k]||0,(next||pose)[k]||0,frac);
  const air=-blend('z'),x=blend('x'),y=blend('y');
  const heights=platforms.map(p=>p.h).concat(0);
  while(s.hit<4&&frame>=hits[s.hit]){
   s.hit++;
   if(s.hit<4){sound('portalBounce');s.phase='bounce'}
   else{cue(hero,'h_land','idle_bare',.4);s.phase='landing'}
  }
  if(after&&s.phase!=='exit'){
   cue(hero,'walk_bare');s.phase='exit'
  }
  let h=heights[0];
  if(s.hit>0)h=s.hit===4?0:T.MathUtils.lerp(heights[s.hit-1],heights[s.hit],(frame-hits[s.hit-1])/(hits[s.hit]-hits[s.hit-1]));
  for(const [i,p] of platforms.entries()){
   const t=n-hits[i];
   if(rock||t<0||t>=31)p.node.scale.setScalar(1);
   else{
    const [sx,sy]=portalROM.wobble[((t+1)&14)>>1],b=i===0?32:0;
    p.node.scale.set((256-b)/(sx-b),(256-b)/(sy-b),(256-b)/(sx-b))
   }
  }
  const feetAt=position(x,y,h);
  const size=clamp((after?motion.at(-1).scale:blend('scale'))*1.38,.6,2.15);
  hero.position.copy(feetAt);hero.position.y+=HALL+air/(16*lift)+.012;hero.scale.setScalar(size);
  const angle=after?pi-pose.dir*pi/16:s.hit===1?-.61:s.hit===2?.71:0;
  hero.rotation.y+=T.MathUtils.euclideanModulo(angle-hero.rotation.y+pi,2*pi)*.35-pi*.35;
  shade.visible=s.hit>=3&&air<24;shade.position.set(feetAt.x,.037,feetAt.z);
  shade.scale.set(size*1.93,size*1.51,1);
  const scroll=clamp(y-air-80,0,159);
  s.look.set(0,HALL,(scroll+80-196)/(16*vertical));
  s.view.set(0,30*vertical,30*lift);s.span=10;s.width=15;
  for(const [i,o] of motes.entries()){
   const t=frame*.0064+i*.391,r=2.8+3.45*(.5+.5*cos(i*63.1));
   o.position.set(sin(t)*r,(i*2.7+frame*.023)%8,cos(t)*r);
   o.material.opacity=.53+.42*sin(t*7.7)
  }
  const hit=s.hit?Math.exp(-(frame-hits[s.hit-1])/7):0;
  disc.material.opacity=.81+.12*hit+.055*sin(frame*.067);pool.intensity=19+9*hit+2*sin(frame*.067)
 }
 function leave(s){
  if(!s.hall)return;
  s.hall.root.removeFromParent();s.hall=null;
  land.visible=active.visible=true;scene.background=s.back
 }
 return {enter,update,leave,glow,colorMap}
})();
