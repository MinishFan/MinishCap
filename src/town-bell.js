'use strict';
// The two town maps share a belfry, shifted 19 tiles east after the fair.
// Everything except the later visit's swinging bell is packed with the street.
const townBelfry=(()=>{
 const pierX=2.65,spring=2.66,radius=1.48,crown=spring+radius;
 const finishes=new Map();
 const lights=[[7.5,18.5,0x38afff],[18.5,18.5,0xc96bff],[19.5,21.5,0xffd030],
  [8.5,24.5,0xff5937],[16.5,24.5,0x4ab3ff]];
 let arch,plinth,buttress;
 function finish(key,source,r,g,b,glow=0){
  if(!finishes.has(key)){
   const m=source.clone();
   m.color.setRGB(r,g,b);
   m.emissiveMap=m.map;
   m.emissive.copy(m.color).multiplyScalar(glow);
   m.roughness=.46;
   finishes.set(key,m)
  }
  return finishes.get(key)
 }
 // Sample the pale stone in the LA stair atlas, including its surface maps.
 function marble(key,shade){
  const source=cache.PanelUpstairs.root.children[0].material;
  const m=finish(key,source,2.53*shade,2.94*shade,4.14*shade,.28);
  m.normalScale.copy(source.normalScale).multiplyScalar(.35);
  m.roughness=.78;
  return m
 }
 function stoneGeometry(model){
  const g=model.children[0].geometry.clone(),{position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // Stay on the tread, away from the bright joint between stair stones.
   uv.setXY(i,.711+.124*x,.589+.026*z-.011*y);
   // Keep the socket in the LA square block. Bring its crown back under
   // the arch and slope the front down to the lip above the plaque.
   if(model.name==='ObjSquareBlock'&&y>.8){
    p.setX(i,x*1.45);
    p.setZ(i,z*.88-.33)
   }
  }
  g.computeVertexNormals();
  return g
 }
 function course(parent,x,y,z,w,h,d,shade=1){
  const o=asset('ObjDungeonCollapseTileLv01',parent,x,z,h,y);
  o.scale.set(w/cache[o.name].size.x,o.scale.y,d/cache[o.name].size.z);
  const m=o.children[0];
  m.geometry=plinth??=stoneGeometry(o);
  m.material=marble('course'+shade,shade);
  return o
 }
 // A single swept, bevelled section from socket to socket. The straight
 // central run carries the crest, with a darker reveal inside the arch.
 function span(){
  const path=[],flat=pierX-radius;
  for(const s of [-1,1]){
   const foot=[s*pierX,2.12,s,0];
   if(s<0)path.push(foot);
   for(let i=0;i<=12;i++){
    const a=(s<0?i:12-i)*pi/24;
    path.push([s*(flat+radius*cos(a)),spring+radius*sin(a),s*cos(a),sin(a)])
   }
   if(s>0)path.push(foot)
  }
  const section=[[-.34,-.36,.28],[-.34,.36,.25],[-.25,.45,.23],[.16,.45,.65],
   [.24,.45,1.45],[.34,.35,1.28],[.34,-.35,1.04],[.24,-.45,.64],[-.25,-.45,.42]];
  const pos=[],uv=[],color=[],idx=[];
  for(let k=0;k<section.length;k++){
   for(let i=0;i<path.length;i++){
    const [x,y,nx,ny]=path[i],a=pos.length/3;
    for(const [offset,z] of [section[k],section[(k+1)%section.length]]){
     pos.push(x+offset*nx,y+offset*ny,z);
     uv.push(.61+.19*i/path.length,.58+.045*z+.024*offset);
     const shade=section[k][2];
     color.push(shade,shade,shade)
    }
    if(i)idx.push(a-2,a,a-1,a,a+1,a-1)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g
 }
 function crest(root){
  const crest=group(root,0,crown+.26,.57);
  crest.rotation.x=-.67;
  const wings=asset('SkyFeather',crest,0,.075,-2.83,.065);
  wings.scale.y*=.7;
  const wing=wings.children[0];
  wing.material=finish('wings',wing.material,1.3,.77,.07,.28);
  // Extract the three raised gold inlays from Link's shield.
  const shield=asset('ItemShield',crest,0,-.32,1,-2.04);
  shield.scale.set(5.8,5.25,5);
  for(const m of shield.children){
   m.visible=m.name.startsWith('linkShieldA_tri');
   if(m.visible)m.material=finish('inlay',m.material,1.75,1.46,1,.43)
  }
 }
 function pier(root,side,festival){
  const p=group(root,side*pierX);
  course(p,0,-.71,1.55,3.28,1.46,4.87,.74);
  const body=asset('ObjSquareBlock',p,0,1.53,1.98,.17);
  body.scale.set(2.02,1.98,3);
  const m=body.children[0];
  m.geometry=buttress??=stoneGeometry(body);
  m.material=marble('buttress',.92);
  course(p,0,.66,1.55,3.16,.19,4.8,.53);
  course(p,0,.81,1.56,3.26,.24,4.86,1.12);
  course(p,0,2.06,.34,2.3,.21,2.25,1.19);
  course(p,side*.18,2.24,0,1.68,.16,1.29,.33);
  // Rolled outer end of the springing, backed by a dark circular recess.
  const scroll=group(p,side*.54,2.59,.05);
  scroll.rotation.x=pi/2;
  tube(scroll,0x7388a9,0,0,0,.36,1.09,.36);
  tube(scroll,0xb6c9e2,0,.56,0,.29,.06,.29);
  tube(scroll,0x3e4563,0,.6,0,.19,.04,.19);
  course(p,0,.15,3.99,1.51,.56,.11,.44);
  course(p,0,.22,4.06,1.31,.4,.06,.23);
  for(const y of [.35,.48])course(p,0,y,4.1,.94,.045,.03,.77);
  if(festival)decorate(p)
 }
 function decorate(p){
  const knot=group(p,0,1.05,4.04);
  knot.rotation.x=-.61;
  const bow=asset('TownRibbon',knot,0,.08,-1.73,-.42);
  const cloth=bow.children[0];
  cloth.material=finish('bow',cloth.material,1.72,1.4,.26,.35);
  for(const side of [-1,1]){
   const sash=course(knot,.91*side,-.06,-.07,1.15,.22,.11);
   sash.rotation.z=side*.19;
   const tail=course(knot,.2*side,-.74,.08,.23,.77,.12);
   tail.rotation.z=side*.21;
   for(const ribbon of [sash,tail])ribbon.children[0].material=cloth.material
  }
  for(const x of [-.61,0,.61]){
   const star=asset('TownStar',p,x,3.71,x?.41:.52,1.15);
   star.rotation.x=-.52;
   const face=star.children[0];
   face.material=finish('star',face.material,16,2.8,.05,.36);
   tube(p,0xaf6626,x,1.15,3.7,.06,.26,.06)
  }
 }
 // These five festival lights occupy the same marker as a flower pot.
 function lamp(x,z){
  const light=lights.find(([a,b])=>x===a&&z===b);
  if(!light)return false;
  const post=group(active,x,0,z);
  course(post,0,0,0,.82,.45,.82,.57);
  tube(post,0x655049,0,.57,0,.13,.48,.13);
  const lantern=asset('TownLamp',post,0,0,1.44,.76);
  const c=new T.Color(light[2]);
  const glass=lantern.getObjectByName('Glass');
  glass.material=finish(light[2],glass.material,c.r,c.g,c.b,.65);
  glass.material.alphaTest=0;
  return true
 }
 function hang(x,base){
  const pivot=group(active,x,base+crown-.29,20);
  // The LA Sea Lily bell has a long handle. Seat it through the beam and
  // swing from the pin, leaving the clapper free below the bronze skirt.
  const bell=asset('DarkBell',pivot,0,0,1.91,-1.31);
  bell.scale.x*=1.34;bell.scale.z*=1.34;
  const bronze=finish('bronze',bell.children[0].material,1.28,.39,.2);
  bronze.emissiveMap=null;
  bronze.emissive.setHex(0x571608);
  for(const m of bell.children)m.material=bronze;
  return pivot
 }
 function build(x,festival){
  const root=group(active,x,0,20);
  for(const side of [-1,1])pier(root,side,festival);
  const stone=marble('arch',1.05);
  stone.vertexColors=true;
  const beam=new T.Mesh(arch??=span(),stone);
  beam.castShadow=beam.receiveShadow=true;
  root.add(beam);
  crest(root);
  if(festival)hang(x,0)
 }
 return {build,hang,lamp}
})();
