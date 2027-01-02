const cache={},loaderLA=new T.TextureLoader(),pending=[];
// Share the filled LA bottle geometry. Each liquid gets its own material
// and portrait cache key, even when two bottles are displayed together.
const bottleTints={
 YellowPicolyteBottle:0xffdc27,BluePicolyteBottle:0x398dff,OrangePicolyteBottle:0xff7822,
 DinCharmBottle:0xff417d,NayruCharmBottle:0x4adbff,FaroreCharmBottle:0x52ee93,
 MilkBottle:0xfff6df,DogFoodBottle:0xbe753e
};
const elementGlow={
 EarthElement:0x2aae0d,FireElement:0xff6606,WaterElement:0x18b9ff,WindElement:0x831aff
};
const raw64=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0)).buffer;
function albedoMap(encoded){
 let done;pending.push(new Promise(r=>done=r));
 const tex=loaderLA.load('data:image/webp;base64,'+encoded,done,undefined,done);
 tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 return tex
}
function asset(key,parent,x=0,z=0,height=1,y=0){
 if(!cache[key]){
 const animated=typeof animationData!=='undefined'&&!!animationData[key];
 let root=new T.Group(),[shapes,maps]=library[key],materials={};
 for(let [name,id,dat,idx] of shapes){
 let arr=new Float32Array(raw64(dat)),geo=new T.BufferGeometry(),pos=[],uv=[];
 for(let i=0;i<arr.length;i+=5){pos.push(arr[i],arr[i+1],arr[i+2]);uv.push(arr[i+3],arr[i+4])}
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(new T.BufferAttribute(new Uint16Array(raw64(idx)),1));geo.computeVertexNormals();
 if(animated)skinAttributes(key,name,geo);
 if(!materials[id]){
 if(id==='oraclePaint'){
  materials[id]=oraclePaint(geo)
 }else if(id==='MI_shieldBMirror_alb'){
  // LA supplies a sphere map for the mirror. Its albedo is black.
  materials[id]=new T.MeshMatcapMaterial({matcap:albedoMap(maps.MI_shieldB_sphere),side:T.DoubleSide})
 }else if(id==='trophyGold'){
  // Keep the engraved details under the same gold reflections in both views.
  materials[id]=new T.MeshMatcapMaterial({map:albedoMap(maps[id]),matcap:albedoMap(maps.goldReflection),side:T.DoubleSide})
 }else{
  materials[id]=new T.MeshStandardMaterial({map:albedoMap(maps[id]),alphaTest:.36,side:T.DoubleSide,roughness:.72})
 }
 if(typeof daylight!=='undefined')daylight.prop(materials[id],key,id)
 // Let the sculpted Elements keep their own colors in dark chambers.
 // The colored glaze and the cut crystal chips share the scene lights.
 if(id==='elementGlaze'){
  const m=materials[id];
  m.roughness=key==='WaterElement'?.23:.34;
  m.emissiveMap=m.map;m.emissive.setScalar(key==='FireElement'?.32:.13)
 }else if(elementGlow[key]&&id.startsWith('MI_rupee_')){
  const m=materials[id];
  m.roughness=.24;
  m.emissive.setHex(elementGlow[key])
 }
 // Din's native eye and mouth patches meet the warmer skin of her cheeks.
 if(key==='OracleDin'&&id.startsWith('MI_'))materials[id].color.setHex(0xf1c99f);
 // Vaati and the Wishing Cap share a palette. The matching linear
 // swatches give the cloth, circlet and jewel different highlights.
 if(id==='palette'&&maps.finish){
  const finish=albedoMap(maps.finish);
  finish.colorSpace=T.NoColorSpace;
  materials[id].roughnessMap=materials[id].metalnessMap=finish;
  materials[id].roughness=materials[id].metalness=1
 }
 if(id==='liquid'&&bottleTints[key])materials[id].color.setHex(bottleTints[key]);
 }
 let o=new T.Mesh(geo,materials[id]);o.name=name;o.userData.albedo=id;o.castShadow=o.receiveShadow=true;root.add(o);
 // The glass shares a texture with the opaque cork and bottom. Keep the
 // native normals on both, with a bright grazing reflection on the glass.
 if((key==='ItemBottle'||key==='ItemBottleFairy')&&name.startsWith('bottle_')){
  o.material=o.material.clone();
  Object.assign(o.material,{transparent:true,opacity:.85,alphaTest:.1,depthWrite:false,side:T.FrontSide,roughness:.27});
  o.material.emissive.setHex(key==='ItemBottleFairy'?0x743c67:0x366680);
  o.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
    'float rim = pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.0);',
    'outgoingLight += vec3(0.8, 0.94, 1.0) * rim;',
    'diffuseColor.a = mix(diffuseColor.a, 0.9, rim);',
    '#include <opaque_fragment>'
   ].join('\n'))
  }
 }
 }
 let bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new V()),center=bounds.getCenter(new V());
 if(!animated)for(let o of root.children)o.geometry.translate(-center.x,-bounds.min.y,-center.z);
 cache[key]={root,size,animated}
 }
 let {root,size,animated}=cache[key],obj=animated?riggedModel(key,root):root.clone();obj.name=key;parent.add(obj);obj.position.set(x,y,z);obj.scale.setScalar(height>0?height/size.y:-height/size.x);
 // ItemBottleFairy contains just the vessel. Its contents retain the
 // separate ItemFairy skeleton and the same hover pose as a loose Fairy.
 if(key==='ItemBottleFairy'){
  obj.fairy=asset('ItemFairy',obj,0,0,.345,.015);
  obj.fairy.traverse(p=>{if(p.isMesh)shrineTint(p,0xffd5ec,0xdf6781)})
 }
 return obj
}
// Instance only the scenery present before chapter actors enter the room.
// Partition high-volume props so the GPU can cull distant groves and fences.
const cutInstances=new Map();
// The depth buffer and the LA materials' alpha cutouts determine visibility.
// A canopy or building between the camera and Link stays opaque.
function packScenery(){
 const batches=new Map();
 const open=(land.userData.daylight||room==='crenel'||room==='h10_0')&&(W>24||H>24);
 for(const o of active.children)if(!o.userData.bridge)o.position.y+=groundBase(o.position.x,o.position.z);
 active.updateMatrixWorld(true);
 cutInstances.clear();
 for(const root of [...active.children]){
  if(root.userData.rockCell!==undefined||root.userData.animatedPanel)continue;
  const cell=Math.floor(root.position.x/10)+','+Math.floor(root.position.z/10);
  root.traverseVisible(o=>{
   if(!o.isMesh)return;
   const key=o.geometry.uuid+o.material.uuid;
   if(!batches.has(key))batches.set(key,[]);
   batches.get(key).push({o,cell,index:root.userData.cutIndex})
  });
  active.remove(root)
 }
 // Three expands an instanced sphere in insertion order. Rows of climbing
 // holds can pull its centre a full tile north of the cluster. Also try
 // the midpoint of the instance bounds and retain the tighter enclosure.
 const shape=new T.Sphere(),centre=new V(),matrix=new T.Matrix4();
 function enclose(inst){
  inst.computeBoundingSphere();inst.computeBoundingBox();
  inst.boundingBox.getCenter(centre);
  let radius=0;
  for(let i=0;i<inst.count;i++){
   inst.getMatrixAt(i,matrix);
   shape.copy(inst.geometry.boundingSphere).applyMatrix4(matrix);
   radius=Math.max(radius,centre.distanceTo(shape.center)+shape.radius)
  }
  if(radius<inst.boundingSphere.radius)inst.boundingSphere.set(centre,radius)
 }
 function add(entries){
  const first=entries[0].o;
  const inst=new T.InstancedMesh(first.geometry,first.material,entries.length);
  // The baked matrices already include the full room transform. Only
  // individual instances change when grass is cut or a barrier opens.
  inst.matrixAutoUpdate=false;
  inst.name=first.name;
  inst.castShadow=first.castShadow;inst.receiveShadow=first.receiveShadow;
  entries.forEach(({o,index},i)=>{
   inst.setMatrixAt(i,o.matrixWorld);
   if(index==null)return;
   if(!cutInstances.has(index))cutInstances.set(index,[]);
   cutInstances.get(index).push({inst,i})
  });
  if((room==='returnTown'||room==='town'||room==='h10_0')&&inst.count>2&&!inst.material.transparent)enclose(inst);
  active.add(inst)
 }
 // Keep dense, expensive groups local without turning a short run of
 // inexpensive fence posts into many draws. Split once at room load, then
 // let each camera (including the shadow camera) cull its own batches.
 function partition(entries,triangles){
  if(entries.length<2)return add(entries);
  let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity;
  for(const {o} of entries){
   const m=o.matrixWorld.elements;
   x=Math.min(x,m[12]);X=Math.max(X,m[12]);
   z=Math.min(z,m[14]);Z=Math.max(Z,m[14])
  }
  const span=Math.max(X-x,Z-z);
  // Keep tiny clusters intact. Between six tiles and one wide viewport,
  // only split when the extra draw can cull enough triangles to pay off.
  if(!Number.isFinite(span)||span<=6||span<=24&&span*triangles*entries.length<=44000)return add(entries);
  const across=X-x>Z-z,axis=across?12:14,mid=across?(x+X)/2:(z+Z)/2;
  const a=[],b=[];
  for(const entry of entries)(entry.o.matrixWorld.elements[axis]<mid?a:b).push(entry);
  partition(a,triangles);partition(b,triangles)
 }
 for(const entries of batches.values()){
  const first=entries[0].o;
  const split=open&&!first.material.transparent&&entries.length>1&&entries.every(({o})=>
   o.castShadow===first.castShadow&&o.receiveShadow===first.receiveShadow);
  if(!split&&entries.length<25){add(entries);continue}
  if(!split||entries.some(e=>e.index!=null)){
   const cells=new Map();
   for(const entry of entries){
    const key=entries.length<25?'':entry.cell;
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(entry)
   }
   // A swing can hit several plants. Preserve the old tile iteration
   // order for drops and replays even when render batches change.
   for(const cell of cells.values()){
    if(!split)add(cell);
    else for(const {index} of cell)if(index!=null&&!cutInstances.has(index))cutInstances.set(index,[])
   }
  }
  if(split){
   const g=first.geometry;
   partition(entries,(g.index?.count||g.attributes.position.count)/3)
  }
 }
}
function removeCuttable(index){
 for(const {inst,i} of cutInstances.get(index)||[]){
  inst.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));
  inst.instanceMatrix.needsUpdate=true
 }
 cutInstances.delete(index)
}
