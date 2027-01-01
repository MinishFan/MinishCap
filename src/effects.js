'use strict';
// Share geometry, albedos and materials across impacts. A room only owns
// the transforms of its live particles, never a timer or a renderer.
const effectBursts=[];
let impactModels,lastLeafCut=-Infinity;
// Split the native surface once, preserving its UVs, normals and finish.
function propShards(key){
 // Mayor Hagen’s masks can trigger the pot effect in a room with no jars.
 if(!cache[key])asset(key,new T.Group());
 const {root,size}=cache[key],mesh=root.children[0],g=mesh.geometry;
 const pos=g.attributes.position,parts=Array.from({length:6},()=>[]);
 const point=new V(),center=new V();
 for(let i=0;i<g.index.count;i+=3){
  const tri=g.index.array.subarray(i,i+3);
  center.set(0,0,0);
  for(const index of tri)center.add(point.fromBufferAttribute(pos,index));
  if(key==='ObjSignboard'){
   // Break the flat board across its width, with a separate lower post.
   center.multiplyScalar(1/3);
   const col=center.x<-size.x*.16?0:center.x>size.x*.16?2:1;
   parts[col+(center.y>size.y*.68?3:0)].push(...tri)
  }else{
   const a=Math.atan2(center.x,center.z)+.21*sin(center.y*2.7);
   parts[Math.floor(6+a*3/pi)%6].push(...tri)
  }
 }
 return parts.filter(indices=>indices.length).map(indices=>{
  const part=g.clone().setIndex(indices),bounds=new T.Box3();
  for(const index of indices)bounds.expandByPoint(point.fromBufferAttribute(pos,index));
  bounds.getCenter(center);part.translate(-center.x,-center.y,-center.z);
  return new T.Mesh(part,mesh.material)
 })
}
function buildImpactModels(){
 function geometry([vertices,indices]){
  const data=new T.InterleavedBuffer(new Float32Array(raw64(vertices)),5);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));
  g.setAttribute('uv',new T.InterleavedBufferAttribute(data,2,3));
  g.setIndex(new T.BufferAttribute(new Uint16Array(raw64(indices)),1));
  g.computeVertexNormals();
  return g
 }
 function fragments(key,parts){
  if(!cache[key])asset(key,new T.Group());
  return parts.map(part=>new T.Mesh(geometry(part),cache[key].root.children[0].material))
 }
 // The untextured LA CommonDamage triangles form the tapered rays.
 const ray=geometry(effectData.flash);
 const flashes=[0xffef88,0xfffcdd].map(color=>new T.Mesh(ray,new T.MeshBasicMaterial({color})));
 // A soft edge on each dust puff keeps the silhouette readable at tiny scale.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(29,23,1,32,32,31);
 g.addColorStop(0,'#ffffff');g.addColorStop(.64,'#fcf9ff');
 g.addColorStop(.86,'#dbc9ed');g.addColorStop(1,'rgba(200,160,230,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const puffs=[0xfadcb0,0xb693ee,0xf6eaff].map(color=>new T.SpriteMaterial({map,color,depthWrite:false,opacity:.88}));
 return {leaf:fragments('LAGrassSingle',effectData.leaf),stone:fragments('ObjRock',effectData.stone),flashes,puffs}
}
// Two tapered curls wrap a small white pressure front. Share the
// geometry and soft particle texture between successive releases.
let airModel;
function airBurst(root,radius){
 if(!airModel){
  const curl=new T.BufferGeometry(),v=[],indices=[];
  for(let i=0;i<=36;i++){
   const t=i/36,a=t*7.8,r=.22+.78*sin(t*2.25),w=.12*sin(t*pi);
   for(const side of [-1,1])v.push((r+side*w)*cos(a),(r+side*w)*sin(a),.58-2.2*t+side*w);
   if(i){const j=i*2;indices.push(j-2,j-1,j,j-1,j+1,j)}
  }
  curl.setAttribute('position',new T.Float32BufferAttribute(v,3));curl.setIndex(indices);curl.computeVertexNormals();
  const mesh=new T.Mesh(curl,new T.MeshBasicMaterial({color:0xe5ffff,side:T.DoubleSide,transparent:true,opacity:.91,depthWrite:false}));
  const map=(impactModels??=buildImpactModels()).puffs[0].map;
  const puff=new T.SpriteMaterial({map,color:0xbbfaff,transparent:true,opacity:.82,depthWrite:false});
  airModel={mesh,puff}
 }
 const wind=group(root);
 for(const sign of [-1,1]){
  const curl=airModel.mesh.clone();
  curl.rotation.z=sign*pi/2;wind.add(curl)
 }
 for(let i=0;i<9;i++){
  const o=new T.Sprite(airModel.puff),r=i<5?.45:.74,a=i*2.4;
  o.position.set(cos(a)*r,sin(a)*r,.38-i*.21);
  o.scale.setScalar(i<5?1.32:.55);wind.add(o)
 }
 return (t,life)=>{
  wind.rotation.z=t*19;
  wind.scale.setScalar(radius*1.14*Math.min(1,.38+t*12,(life-t)*19))
 }
}
// Curl the same grass fragments used by a sword cut into the moving
// nozzle. If suction stops, the last few leaves flutter down in place.
function drawLeaves(x,y,z){
 const root=group(active,x,y+.26,z),from=root.position.clone();
 const leaves=(impactModels??=buildImpactModels()).leaf.map(m=>m.clone());
 root.add(...leaves);
 const duration=.15+.024*distance(from),seed=x*17.57+z*13.39;
 const fx={kind:'leaf',root,age:0,duration,parts:[{step}]};
 function step(t,dt){
  if(!gust.active||gustShot.loaded()||fx.duration<duration){
   fx.duration=Math.min(fx.duration,t+.12);
   root.position.y-=dt*1.6;root.scale.setScalar((fx.duration-t)/.12);return
  }
  const u=t/duration,lip=gustShot.lip(),yaw=hero.rotation.y;
  root.position.lerpVectors(from,lip,u*u);
  root.position.y+=.46*sin(pi*u);
  root.rotation.y=yaw;
  const radius=(.32+.17*sin(pi*u))*(1-u*u);
  for(let i=0;i<leaves.length;i++){
   const leaf=leaves[i],a=seed+2*pi*i/leaves.length+u*7;
   leaf.position.set(radius*cos(a),radius*sin(a),.16*sin(2*a)*(1-u));
   leaf.rotation.set(a*1.3,a,2*a);
   leaf.scale.setScalar(.78*(1-u*u))
  }
 }
 step(0,0);effectBursts.push(fx)
}
function burst(kind,x,y,z,scale=1,actor=null){
 const models=impactModels??=buildImpactModels();
 const root=group(active,x,y,z),parts=[];
 root.name='Impact '+kind;root.scale.setScalar(scale);
 const leaf=kind==='leaf',enemy=kind==='enemy',chip=kind==='chip',jar=kind==='jar',sign=kind==='sign';
 const duration=leaf?.92:enemy?.96:chip?.47:.79;
 const fx={kind,root,age:0,duration,parts};
 const seed=x*17.57+z*13.39;
 function particle(obj,step){
  root.add(obj);parts.push({obj,step});step(0,0)
 }
 if(leaf&&time-lastLeafCut>.06){
  lastLeafCut=time;effects.leafCut='SE_MAPOBJ/008_0002_SE_MAP_CUT_GRASS';sound('leafCut')
 }
 if(kind==='stone'){
  effects.stoneBreak='SE_ENE_ANGLER/037_0013_SE_ENE_ANGLER_ROCK_CRASH';sound('stoneBreak')
 }
 if(!enemy){
  if(jar)models.jar??=propShards('ObjDungeonPot');
  if(sign)models.sign??=propShards('ObjSignboard');
  const fragments=sign?models.sign:jar?models.jar:leaf?models.leaf:models.stone;
  for(let i=0;i<fragments.length;i++){
   const mesh=fragments[i].clone(),p=mesh.position;
   const a=seed+i*pi/3,n=.5+.5*cos(seed+7.86*i);
   const size=(leaf?.66:sign?.53:.32)*(1+.31*n);
   let up=(leaf?3.7:3.1)+2.4*n,speed=1.15+1.54*(1-n),bounced=false,settled=false;
   p.set(.13*sin(a),chip?0:sign?.74:jar?.42:leaf?.28:.21,.13*cos(a));
   mesh.rotation.set(.36*n,a,.12);
   particle(mesh,(t,dt)=>{
    if(!settled){
     const drift=leaf?.36*sin(t*9+a):0;
     p.x+=dt*(speed*sin(a)+drift);p.z+=dt*(speed*cos(a)-drift);
     up-=dt*(leaf?13:24);p.y+=dt*up;
     mesh.rotation.x+=dt*(leaf?6:11);
     mesh.rotation.z+=dt*(i%2?7:-8);
     const floor=(groundHeight(x+p.x*scale,z+p.z*scale)-y)/scale;
     if(up<0&&p.y<=floor+.05){
      p.y=floor+(leaf?.035:.09);
      if(leaf||bounced){
       settled=true;
       if(leaf)mesh.rotation.set(0,a,0)
      }else{bounced=true;up=-up*.31;speed*=.48}
     }
    }
    mesh.scale.setScalar(size*Math.min(1,(duration-t)/.21))
   })
  }
 }
 if(enemy&&actor){
  // The LA dead clip ends midair, still full size. Pull the last six
  // frames into its centre of mass as the flash and smoke expand.
  const initial=actor.scale.clone(),height=actor.position.y;
  fx.collapse=t=>{
   const f=Math.min(1,Math.max(0,(t-.28)/.14)),s=f*f*(3-2*f);
   actor.scale.copy(initial).multiplyScalar(Math.max(.001,1-s));
   actor.position.y=height+1.16*s;
   // A lethal boots impact can still carry the enemy sideways.
   root.position.x=actor.position.x;root.position.z=actor.position.z
  }
 }
 if(!chip){
  const count=enemy?9:5;
  for(let i=0;i<count;i++){
   const angle=seed+2*pi*i/count,d=new V(sin(angle),.22+.25*sin(3*angle),cos(angle)).normalize();
   const ray=models.flashes[i%2].clone();
   ray.quaternion.setFromUnitVectors(new V(0,1,0),d);
   particle(ray,t=>{
    const u=(t-(enemy?.27:0))/(enemy?.42:.23);
    ray.visible=u>=0&&u<1;
    if(!ray.visible)return;
    const s=sin(pi*u)*(enemy?1:.63);
    ray.position.copy(d).multiplyScalar(.16+(enemy?1.57:1.04)*Math.sqrt(u));
    ray.position.y+=enemy?1.12:.45;
    ray.scale.set(.108*s,(i%2?.54:.89)*s,.108*s)
   })
  }
 }
 if(enemy||jar||sign||kind==='stone'){
  for(let i=0;i<7;i++){
   const a=seed+2*pi*i/7;
   const puff=new T.Sprite(models.puffs[enemy?1+i%2:0]);
   particle(puff,t=>{
    const u=(t-(enemy?.24:0)-i*.011)/(enemy?.64:.44);
    puff.visible=u>0&&u<1;
    if(!puff.visible)return;
    const r=(.18+.86*u)*(enemy?1:.82);
    puff.position.set(sin(a)*r,(enemy?.91:.16)+u*(.42+.59*(i%3)/2),cos(a)*r);
    puff.scale.setScalar((enemy?1.04:.56)*Math.sin(Math.PI*Math.sqrt(u)))
   })
  }
 }
 effectBursts.push(fx);
 return fx
}
function updateEffects(dt){
 if(things.portalTree)portalArt.updateTree(things.portalTree,dt);
 for(let i=effectBursts.length-1;i>=0;i--){
  const fx=effectBursts[i];
  fx.age+=dt;
  fx.collapse?.(fx.age);
  if(fx.age>=fx.duration){
   fx.root.removeFromParent();effectBursts.splice(i,1)
  }else for(const p of fx.parts)p.step(fx.age,dt)
 }
}
function resetEffects(){
 for(const fx of effectBursts)fx.root.removeFromParent();
 effectBursts.length=0;lastLeafCut=-Infinity
}
