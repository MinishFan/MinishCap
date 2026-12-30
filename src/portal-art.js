'use strict';
// The manager position is the centre of the shaft. All dimensions below
// are relative to the terrain at that position, in 16-pixel tile units.
const portalArt=(()=>{
 const height=id=>['crenel','summit','flameGate'].includes(id)?1:1.12;
 const models=new Map();
 const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
 // Use private copies of the LA geometry and albedo. Only these variants
 // should have a hollow crown or a passage through one side.
 function carve(key){
  if(models.has(key))return models.get(key).clone();
  const source=asset(key,new T.Group()).children[0],src=source.geometry;
  const {position:p,uv}=src.attributes,roots=key==='LATrunk',stone=key==='ObjHeavyRock';
  const lip=height(stone?'crenel':'woods'),pos=[],coords=[],colors=[],rim=new Map();
  function tri(a,b,c){
   for(const v of [a,b,c]){
    pos.push(v[0],v[1],v[2]);coords.push(v[3],v[4]);colors.push(v[5],v[6],v[7])
   }
  }
  function quad(a,b,c,d){tri(a,b,c);tri(c,d,a)}
  function fan(q){for(let i=2;i<q.length;i++)tri(q[0],q[i-1],q[i])}
  // Clip the original side triangles against the tiny exit arch. Each cut
  // ends inside the trunk or rock, so a walk out is hidden by the lintel.
  const arch=[v=>.36-v[2],v=>v[1]-.48,v=>v[0]-.21,v=>-v[0]-.21,
   v=>v[0]*.65+v[1]-.52,v=>-v[0]*.65+v[1]-.52];
  const back=v=>[v[0],v[1],.36,v[3],v[4],.006,.006,.014];
  function shell(q){
   if(arch.some(test=>q.every(v=>test(v)>=0))){tri(...q);return}
   for(const test of arch){
    const keep=[],cut=[];
    for(let i=0;i<q.length;i++){
     const a=q[i],b=q[(i+1)%q.length],da=test(a),db=test(b);
     (da>0?keep:cut).push(a);
     if((da>0)!==(db>0)){
      const v=mix(a,b,da/(da-db));keep.push(v);cut.push(v)
     }
    }
    fan(keep);q=cut;
    if(q.length<3)return
   }
   if(roots)return; // Only the inner bark lines the passage.
   fan(q.map(back));
   for(let i=0;i<q.length;i++){
    const a=q[i],b=q[(i+1)%q.length];
    if(arch.some(test=>Math.abs(test(a))+Math.abs(test(b))<1e-5))quad(a,b,back(b),back(a))
   }
  }
  const yCut=roots?.53:stone?1.276:cache[key].size.y;
  const vertices=Array.from({length:p.count},(_,i)=>{
   let x=p.getX(i),z=p.getZ(i),h=p.getY(i),f=h/yCut,u=uv.getX(i),v=uv.getY(i);
   if(roots){
    // Pick up light on the exposed tips of the eight spreading roots.
    const r=Math.hypot(x,z),tip=Math.max(0,r-1.12)*Math.max(0,h-.096)*67;
    const light=.13+.61*Math.max(0,r-.63)+h*.53;
    return [x*.91,h*1.58-.036,z*.91,u,v,light+tip,light*.87+tip*1.35,light*1.28+tip*2.08]
   }
   if(stone){
    // Broaden the original upper facets. Sample the weathered centre of
    // the LA cave rock atlas instead of HeavyRock's single-colour swatch.
    const s=(1.35+.47*f**5)*(1+.024*sin(15*x+6*z));
    const light=1+.14*sin(42*x+11*z+5*h);
    return [x*s,.975*f-.038,z*s,.49+x*.31,.51+z*.29+h*.04,
     (.28+1.17*f)*light,(.43+1.83*f)*light,(.48+2.15*f)*light]
   }
   const s=4.28+.76*(1-f),shade=.25+.68*f+.14*sin(x*40+z*13);
   return [x*s,(lip-.034)*f-.035,z*s,u,v,shade,shade*.79,shade*1.26]
  });
  for(let i=0;i<src.index.count;i+=3){
   const face=[0,1,2].map(j=>src.index.getX(i+j));
   if(face.every(n=>p.getY(n)>yCut-.002)){
    if(!roots)for(const n of face){
     const v=vertices[n];
     if(Math.abs(p.getY(n)-yCut)<.002&&Math.hypot(v[0],v[2])>.3)rim.set(v[0]+','+v[2],v)
    }
    continue
   }
   shell(face.map(n=>vertices[n]))
  }
  if(!roots){
   // Follow the actual ring of cut vertices. Retain the fence post's
   // end-grain UV island, with a bright chamfer and five tapering splits.
   const theta=v=>Math.atan2(v[2],v[0]);
   const ring=[...rim.values()].sort((a,b)=>theta(a)-theta(b)),sub=48/ring.length;
   const crown=stone?[2.83,4.41,3.92]:[1.41,1.68,1.97];
   const rows=[];
   for(let i=0;i<48;i++){
    const k=Math.floor(i/sub),v=mix(ring[k],ring[(k+1)%ring.length],i%sub/sub);
    const a=theta(v),r=Math.hypot(v[0],v[2]);
    const fissure=[3,14,24,33,43].includes(i);
    const radius=fissure?.38+.13*sin(i*3)**2:.208+.023*sin(i*.45)+.019*cos(i*1.12);
    function point(d,y,shade){
     const scale=d/r;
     const u=stone?.49:.483,w=stone?.56:.145;
     return [v[0]*scale,y,v[2]*scale,u+(v[3]-u)*scale,w+(v[4]-w)*scale,
      ...crown.map(c=>c*shade)]
    }
    rows.push([v,point(r-.044,lip-.012,stone?.85:.35),
     point(r-.071,lip,1),point(radius+.037,lip,1.27+.11*sin(a*7)),
     point(radius,lip-.031,.36),point(radius*.94,lip-.092,.071),
     point(.192,.49,.004),point(.192,.065,.003),point(0,.065,.003)])
   }
   rows.forEach((row,i)=>{
    const next=rows[(i+1)%rows.length];
    for(let j=1;j<row.length-1;j++)quad(row[j-1],row[j],next[j],next[j-1]);
    tri(row.at(-2),row.at(-1),next.at(-2))
   })
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const m=source.clone();m.geometry=g;m.material=source.material.clone();m.material.vertexColors=true;
  if(stone)m.material.map=asset('ObjCaveRock',new T.Group()).children[0].material.map;
  m.name='Portal '+key;models.set(key,m);return m.clone()
 }
 // The lighter clearing on the source tiles follows the native post's
 // polygon. Fade its edge into the matching LA turf or sand underfoot.
 function clearing(stone){
  const key=stone?'crenelSand':room==='woods'?'forest':'grass';
  if(models.has(key))return models.get(key).clone();
  const p=asset('WoodFenceSingle',new T.Group()).children[0].geometry.attributes.position;
  const rim=new Map();
  for(let i=0;i<p.count;i++)if(p.getY(i)>1.11&&Math.hypot(p.getX(i),p.getZ(i))>.1)
   rim.set(p.getX(i)+','+p.getZ(i),Math.atan2(p.getZ(i),p.getX(i)));
  const angles=[...rim.values()].sort((a,b)=>a-b),n=angles.length,pos=[],uv=[],rgba=[],idx=[];
  const radius=stone?1.54:1.75,light=stone?1.71:key==='forest'?3.76:1.81;
  for(const [r,shade,opacity] of [[.28,.045,1],[.89,.12,.95],[1.08,.24,.39],[radius-.26,light,.7],[radius,light,0]]){
   for(const [j,a] of angles.entries()){
    const i=pos.length/3,h=i-j+(j+1)%n,x=r*cos(a)*(1+.036*sin(5*a)),z=r*sin(a)*.95;
    pos.push(x,.011,z);uv.push(x/5+.5,z/5+.5);
    rgba.push(shade,shade,shade*(stone?1.41:1.03),opacity);
    if(i>=n)idx.push(i-n,h,i,h-n,h,i-n)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({map:albedoMap(groundBitmaps[key]),vertexColors:true,
   transparent:true,depthWrite:false,roughness:.9}));
  m.name='Portal clearing';m.receiveShadow=true;models.set(key,m);return m.clone()
 }
 // TreeHidingPortal uses the tree's USA position, 16 pixels north of the
 // portal it conceals. Each of the five rooms has just one such tree.
 function treeRecord(id){
  if(id==='field')return heartRoomsROM.tree;
  if(id==='ranch')return heartRoomsROM.ranchTree;
  if(id==='lake')return townRoomsData.entities.lake.find(e=>e.kind==='object'&&e.subtype===156);
  return fuserMinishROM.stumps[id]?.tree
 }
 function hidePortal(model){
  const record=treeRecord(room);
  model.name='TreeHidingPortal';model.userData.animatedPanel=true;
  things.portalTree={model,record,shaking:false}
 }
 function* shakeTree(tilt=.1,turns=4){
  const tree=things.portalTree;
  if(tree)tree.shaking=true;
  yield {...wait(15),step(t){if(tree)tree.model.rotation.z=tilt*sin(pi*t*turns)}};
  tree?.sparkles?.removeFromParent();
  tree?.model.removeFromParent();
  delete things.portalTree
 }
 // FX_SPARKLE4 frames DD–E0. End tick, width and centre offsets in pixels.
 const portalSparkFrames=[[4,8,0,0],[10,7,-1.5,.5],[16,5,.5,-.5],[20,3,-.5,-.5]];
 let glint;
 function treeSpark(root){
  if(!glint){
   // Tint a private copy of the LA rays so combat and bomb effects keep
   // their own colours. All five concurrent glints share these materials.
   glint=roadItems.spark(new T.Group());
   glint.removeFromParent();
   for(const [i,ray] of glint.children.entries()){
    ray.material=ray.material.clone();
    if(ray.isMesh){
     ray.material.color.setHex(i%2?0xffef29:0xffff94);
     ray.scale.set(.11,.354,.05);ray.translateY(.125)
    }else{
     ray.material.color.setHex(0xffffff);ray.material.opacity=1;
     ray.scale.setScalar(.23);ray.position.z=.06
    }
   }
  }
  const o=glint.clone();root.add(o);return o
 }
 function updateTree(tree,dt){
  const {model,record}=tree,p=hero.position;
  const frame=Math.floor(time*60+1e-6),beat=frame-frame%4;
  // EZERO_1ST and sub_0800419C. Check both axes in whole pixels, including
  // the edges, regardless of Link's size or whether he owns the Boots.
  if(!tree.shaking&&cap&&beat>Math.floor((time-dt)*60+1e-6)&&
     abs(Math.floor(p.x*16)-record.x)<=48&&abs(Math.floor(p.z*16)-record.y)<=48){
   if(!tree.sparkles){
    const root=tree.sparkles=group(active);
    root.name='Portal tree sparkles';
    // Face the play camera and clear the deepest LA canopy, retaining depth testing.
    root.rotation.x=-cameraPitch;
    root.position.copy(model.position).addScaledVector(viewAxis,3.55)
   }
   const root=tree.sparkles;
   const o=root.children.find(s=>beat-s.userData.start>=20)??treeSpark(root);
   // Keep the cartridge's offset distribution without advancing combat RNG.
   const r=Math.floor(natureVariation(record.addr+beat)*4096),y=r>>8;
   o.userData.start=beat;
   o.userData.x=(r&15)*(r&128?-1:1);
   o.userData.y=y>4?-y:y;
   o.visible=true
  }
  if(!tree.sparkles)return;
  for(const o of tree.sparkles.children){
   const {start,x,y}=o.userData,age=frame-start;
   if(age>=20){o.visible=false;continue}
   const [,width,dx,dy]=portalSparkFrames.find(f=>age<f[0]);
   o.position.set((x+dx)/16,.8+(age*.25-y-dy)/16,0);
   o.scale.setScalar(width/8)
  }
 }
 function stump(x,z){
  const root=group(active,x,0,z);root.name='Minish stump';
  if(room==='woods')root.rotation.y=-Math.PI/2;
  root.add(carve('LATrunk'),carve('WoodFenceSingle'),clearing(false));
  return root
 }
 function stone(x,z){
  const root=group(active,x,0,z);root.name='Minish stone';
  root.add(carve('ObjHeavyRock'),clearing(true));
  return root
 }
 // Use the stone's carved opening with the ice-block atlas. Only the
 // lake variant samples the frost and carries the pale crystal highlights.
 function ice(x,z,y){
  const key='Frozen lake portal';
  if(!models.has(key)){
   const m=carve('ObjHeavyRock');
   m.geometry=m.geometry.clone();
   const uv=m.geometry.attributes.uv,v=m.geometry.attributes.position;
   for(let i=0;i<uv.count;i++)uv.setXY(i,.132+.082*v.getX(i),.87+.078*v.getZ(i));
   m.material=m.material.clone();
   m.material.map=asset('ObjIceBlock',new T.Group()).children[0].material.map;
   m.material.color.setRGB(1.3,1.42,1.8);m.material.roughness=.29;
   m.name=key;models.set(key,m)
  }
  const m=models.get(key).clone();
  m.position.set(x,y,z);m.scale.set(1.38,1,1.24);active.add(m);
  return m
 }
 return {height,stump,stone,ice,treeRecord,hidePortal,shakeTree,updateTree}
})();
