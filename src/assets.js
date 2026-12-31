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
 // The mirror's albedo is black. LA supplies a separate sphere map
 // for the polished face, sampled in view space as the shield turns.
 materials[id]=id==='MI_shieldBMirror_alb'
  ?new T.MeshMatcapMaterial({matcap:albedoMap(maps.MI_shieldB_sphere),side:T.DoubleSide})
  :new T.MeshStandardMaterial({map:albedoMap(maps[id]),alphaTest:.36,side:T.DoubleSide,roughness:.72});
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
 function add(entries){
  const first=entries[0].o;
  const inst=new T.InstancedMesh(first.geometry,first.material,entries.length);
  inst.name=first.name;
  inst.castShadow=first.castShadow;inst.receiveShadow=first.receiveShadow;
  entries.forEach(({o,index},i)=>{
   inst.setMatrixAt(i,o.matrixWorld);
   if(index==null)return;
   if(!cutInstances.has(index))cutInstances.set(index,[]);
   cutInstances.get(index).push({inst,i})
  });
  active.add(inst)
 }
 for(const entries of batches.values()){
  if(entries.length<25){add(entries);continue}
  const cells=new Map();
  for(const entry of entries){
   if(!cells.has(entry.cell))cells.set(entry.cell,[]);
   cells.get(entry.cell).push(entry)
  }
  for(const cell of cells.values())add(cell)
 }
}
function removeCuttable(index){
 for(const {inst,i} of cutInstances.get(index)||[]){
  inst.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));
  inst.instanceMatrix.needsUpdate=true
 }
 cutInstances.delete(index)
}
