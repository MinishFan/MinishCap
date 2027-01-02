'use strict';
// Accessory roots stay in the Marin bind space. Share meshes and materials,
// but leave each reader or musician in control of her own morph weights.
const oracleProps=(()=>{
 let instrument,volume;
 function buildHarp(){
  const root=new T.Group();
  root.name='NayruHarp';
  const body=asset('NayruHarp',root,0,0,.43,-.215);
  const frame=body.getObjectByName('frame'),wire=body.getObjectByName('strings');
  const gold=frame.material;
  // Tint only the silver grip of the native pole, leaving its gold bands intact.
  const tint=new T.BufferAttribute(new Float32Array(frame.geometry.attributes.position.count*3).fill(1),3);
  for(let i=0;i<oracleHarpData.inlay;i++)tint.setXYZ(i,.045,.36,1.5);
  frame.geometry.setAttribute('color',tint);
  gold.vertexColors=true;
  gold.metalnessMap=gold.roughnessMap;
  gold.metalness=.53;
  // A turquoise stone matching Nayru's diadem sits in the upper gold scroll.
  const gem=new T.Mesh(new T.SphereGeometry(.024,9,5),
   new T.MeshStandardMaterial({color:0x0ae7c7,metalness:.18,roughness:.2}));
  gem.position.set(.13,.165,.025);
  gem.scale.z=.66;
  root.add(gem);

  // The export keeps the seven native wire cross sections ordered left
  // to right. Flex just the middle ring of each, keeping both pins fixed.
  const geo=wire.geometry,count=geo.attributes.position.count;
  const shine=new T.BufferAttribute(new Float32Array(count*3),3);
  for(let i=0;i<count;i++)shine.setXYZ(i,1.9,1.61,.92);
  geo.setAttribute('color',shine);
  const ring=count/(7*3);
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=Array.from({length:7},(_,i)=>{
   const delta=new T.BufferAttribute(new Float32Array(count*3),3);
   for(let j=0;j<ring;j++)delta.setX((3*i+1)*ring+j,.01);
   return delta
  });
  wire.updateMorphTargets();
  return root
 }
 function harp(){
  instrument??=buildHarp();
  const root=instrument.clone(),wire=root.getObjectByName('strings');
  root.userData.x=oracleHarpData.x;
  root.userData.pluck=(i,offset)=>{wire.morphTargetInfluences[i]=offset/.01};
  return root
 }
 function buildBook(){
  const root=new T.Group();
  root.name='FaroreBook';
  const cover=asset('FaroreBook',root,0,0,.07975,-.04049);
  const material=cover.children[0].material;
  material.color.setScalar(1.6);
  // Lift a sheet from the printed half of the same book atlas. Its spine
  // stays put as the outer edge sweeps across and the corners curl behind.
  const geo=new T.PlaneGeometry(1,1,12,4),{position,uv}=geo.attributes;
  const flip=position.clone(),curl=position.clone();
  for(let i=0;i<position.count;i++){
   const u=uv.getX(i),v=uv.getY(i),bow=Math.sin(Math.PI*u);
   position.setXYZ(i,-.176*u,.002+.034*u+.021*Math.sqrt(bow),.247*(v-.5));
   flip.setXYZ(i,.352*u,0,0);
   curl.setXYZ(i,-.032*bow-.019*u*(v-.5),.15*u+.018*bow,.006*bow);
   uv.setXY(i,.276-.268*u,.534-.406*v)
  }
  geo.computeVertexNormals();
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[flip,curl];
  // Rotate the paper normal with its arc. Without this a page passing
  // through vertical would inherit the flat page's lighting on both faces.
  const normal=geo.attributes.normal,across=normal.clone(),up=normal.clone();
  for(let i=0;i<normal.count;i++){
   across.setXYZ(i,0,-2*normal.getY(i),0);
   up.setXYZ(i,normal.getY(i),0,0)
  }
  geo.morphAttributes.normal=[across,up];
  const page=new T.Mesh(geo,material);
  page.name='page';page.visible=false;
  root.add(page);
  return root
 }
 function book(){
  volume??=buildBook();
  const root=volume.clone(),page=root.getObjectByName('page');
  root.userData.turn=t=>{
   page.visible=t>0&&t<1;
   page.morphTargetInfluences[0]=(1-Math.cos(t*Math.PI))*.5;
   page.morphTargetInfluences[1]=Math.sin(t*Math.PI)
  };
  return root
 }
 return {harp,book}
})();
