'use strict';
// Door centres, orientation and scale come from the USA exit rectangles.
// The mask only carves scenery. It never writes to the collision layer.
const entrances=(()=>{
 const sites=[],nearby=new Map(),skip=new Set(),variants=new Map();
 function prepare(id){
  sites.length=0;nearby.clear();skip.clear();
  function add(e,size,kind,wall){
   const x=e.x/16,z=e.y/16,angle=-e.direction*Math.PI/4;
   const lane=e.to==='beanCave';
   const s={e,x,z,size,kind,wall,angle,dx:Math.sin(angle),dz:Math.cos(angle),lane};
   sites.push(s);
   const span=Math.max(size,.72),r=lane?4:Math.ceil(span*1.86+.51);
   for(let v=Math.floor(z)-r;v<=Math.floor(z)+r;v++)for(let u=Math.floor(x)-r;u<=Math.floor(x)+r;u++){
    const i=u+v*W;
    if(u<0||u>=W||v<0||v>=H)continue;
    if(!nearby.has(i))nearby.set(i,[]);
    nearby.get(i).push(s);
    // Both cells sharing an edge must subdivide it, even where only a
    // corner of the second cell intersects the cut. A centre-only mask
    // leaves a triangular gap between the two terrain meshes.
    const du=u+.5-x,dv=v+.5-z;
    const a=Math.max(0,Math.abs(du*s.dz-dv*s.dx)-.5);
    const b=Math.max(0,Math.abs(du*s.dx+dv*s.dz+.27*span)-.5);
    if(Math.hypot(a,b*.73)<1.15*span||lane&&landTypes[i]===1063)skip.add(i)
   }
  }
  if(id==='field'&&onCrenelRoad(id))add(heartRoomsROM.exits.field,.5,'tiny');
  if(id==='ranch')add(heartRoomsROM.exits.ranch,.52,'tiny');
  if(id==='woods')add(bootsBranchesROM.exits.woods[0],.9,'log');
  if(id==='cliffs'||id==='wilds'){
   const gate=heartRoomsROM.exits[id];
   add({...gate,y:gate.y+8},id==='cliffs'?.62:1,'cave')
  }
  if(id==='woods'&&onCrenelRoad(id))for(const e of heartRoomsROM.exits.woods)add(e,.48,'tiny');
  if(onCrenelRoad(id)&&id==='woods'){
   add(woodsIceROM.exits.woods[0],.48,'tiny');
   add({x:776,y:24,direction:0},.51,'log')
  }
  if(id==='lake')add({x:536,y:952,direction:4},.51,'log');
  if(id==='castleNorth'&&dungeon.temple?.water)for(const e of skyROM.exits[id]){
   if(e.rx&&landTypes[Math.floor(e.x/16)+Math.floor(e.y/16)*W]===962)add(e,1,'cave')
  }
  const walls=bombROM.walls[id]||[];
  for(const w of walls)add(w.door,1,'blast',w);
  for(const e of crenelROM.exits[id]||[]){
   if(!e.rx||walls.some(w=>w.door.addr===e.addr))continue;
   const t=landTypes[Math.floor(e.x/16)+Math.floor(e.y/16)*W];
   if(id==='mine')add(e,.92,'mine');
   else if(id==='woods'&&e.to==='village')add(e,.51,'log');
   else if(id==='crenel'&&e.to==='rockCrack')add(e,.51,'crack');
   else if(id==='crenel'&&e.to==='beanCave')add(e,.5,'tiny');
   else if(['crenel','summit','flameGate'].includes(id)&&e.shape==='SPECIAL')
    add(e,e.to==='mine'?.58:.48,'tiny');
   else if(id==='flameGate'&&e.to==='flames')add(e,1.08,'flames');
   else if(t===962)add(e,1,'cave')
  }
 }
 function cut(x,z){
  const nodes=nearby.get(Math.floor(x)+Math.floor(z)*W);
  if(!nodes)return 0;
  let amount=0;
  for(const s of nodes){
   const size=Math.max(s.size,.72);
   const u=((x-s.x)*s.dz-(z-s.z)*s.dx)/size;
   const v=((x-s.x)*s.dx+(z-s.z)*s.dz)/size;
   // The two t1063 cells in front of the bean cave carry a narrow
   // continuous approach through the cliff. Retain the banks either side.
   const groove=s.lane&&z>=s.z&&z<=Math.floor(s.z)+3;
   const depth=s.kind==='tiny'&&v<0?.85:.73;
   const d=Math.min(Math.hypot(u,(v+.27)*depth),groove?Math.abs(x-s.x)*2.87:Infinity);
   const a=Math.max(0,Math.min(1,(1.15-d)/.45));
   amount=Math.max(amount,a*a*(3-2*a))
  }
  return amount
 }
 // Hollow out a private copy of LA's ObjCaveRock, leaving its weathered
 // facets and original UVs. Recess each cut edge into the shaded reveal.
 // The crown leans back so the actual walking line is visible from above.
 function tunnel(key,profile){
  const variant=key+profile;
  if(variants.has(variant))return variants.get(variant).clone();
  const source=asset(key,new T.Group()).children[0],src=source.geometry;
  const {position:p,uv}=src.attributes,sz=cache[key].size;
  const flooded=profile==='flooded';
  const pos=[],coords=[],colors=[],wood=key==='WoodFenceSingle',framed=flooded||profile==='stone';
  // Side passages have a lower crown and a shorter reveal, so the
  // forward jamb does not hide the tunnel from the fixed game camera.
  const rise=profile==='rear'?.49:profile==='side'?.58:.72;
  const depth=profile==='side'?.67:.75;
  const vertices=Array.from({length:p.count},(_,i)=>{
   const y=p.getY(i)/sz.y,x=p.getX(i)/sz.x,z=p.getZ(i)/sz.z;
   const shade=.58+.98*y+.21*z;
   return [x*2.88,y*1.79-.09,z*2.05-.97*y+.18,uv.getX(i),uv.getY(i),
    ...(wood?[shade,shade*.82,shade*.68]:framed?[shade*1.4,shade*1.06,shade*.8]:[shade*2.94,shade*.89,shade*.29])]
  });
  // Cut farther into the stone shell where the trim overlaps the rim.
  const planes=framed?[q=>q[0]-.75,q=>-q[0]-.75,q=>q[1]-1.46,
   q=>q[0]+q[1]-1.77,q=>-q[0]+q[1]-1.77]:
   [q=>q[0]-.67,q=>-q[0]-.67,q=>q[1]-1.21,
    q=>.89*q[0]+q[1]-1.47,q=>-.89*q[0]+q[1]-1.47];
  const dim=(q,s)=>[...q.slice(0,5),s,s*.73,s*.65];
  const back=q=>[q[0]*.78,.53*q[1],-1.12,q[3],q[4],.002,.001,.004];
  function tri(...points){
   for(const v of points){
    pos.push(v[0],v[1]*rise,v[2]*depth);coords.push(v[3],v[4]);colors.push(v[5],v[6],v[7])
   }
  }
  function fan(q){for(let i=2;i<q.length;i++)tri(q[0],q[i-1],q[i])}
  function clip(face){
   if(planes.some(test=>face.every(q=>test(q)>=0))){tri(...face);return}
   // Exterior triangles wholly behind the aperture form the back wall.
   if(face.every(q=>q[2]<-.48)){fan(face);return}
   for(const test of planes){
    const keep=[],cut=[];
    for(let i=0;i<face.length;i++){
     const a=face[i],b=face[(i+1)%face.length],da=test(a),db=test(b);
     (da>0?keep:cut).push(a);
     if((da>0)!==(db>0)){
      const v=a.map((n,k)=>n+(b[k]-n)*da/(da-db));
      keep.push(v);cut.push(v)
     }
    }
    fan(keep);face=cut;
    if(face.length<3)return
   }
   fan(face.map(back));
   for(let i=0;i<face.length;i++){
    const a=face[i],b=face[(i+1)%face.length];
    if(!planes.some(test=>Math.abs(test(a))+Math.abs(test(b))<.00001))continue;
    tri(dim(a,.22),dim(b,.22),back(b));tri(back(b),back(a),dim(a,.22))
   }
  }
  for(let i=0;i<src.index.count;i+=3)clip([0,1,2].map(n=>vertices[src.index.getX(i+n)]));
  if(framed){
   // Close the recess behind the lip. The rising ground behind the
   // entrance in Eastern Hills otherwise shows through the tunnel.
   const jamb=d=>[.73*d,.065,.58,.5+d*.25,.5,.036,.018,.014];
   const arch=d=>[.73*d,1.35,.17,.5+d*.25,.18,.006,.003,.008];
   fan([jamb(-1),jamb(1),arch(1),arch(-1)])
  }
  // Shallow, dark incline behind the threshold. Taper and lighten it
  // towards the approach to expose the direction of each passage.
  const rows=framed?
   [[-1.16,.52,.52,.005],[-.44,.75,.29,.015],[.52,.76,.095,.04],[.82,.74,.064,.18],[1.08,.72,.04,.64],[1.38,.67,.018,1.85]]:
   [[-1.16,.52,.52,.005],[-.44,.72,.29,.004],[.62,.72,.095,.012],[.95,.71,.05,.043],[1.15,.66,.033,.28],[1.26,.62,.021,1.08]];
  let prev;
  for(const [z,r,y,l] of rows){
   const row=Array.from({length:9},(_,i)=>{
    const s=i/4-1;
    const tint=flooded?[l*.042,l*.28,l*.59]:[l,l*.59,l*.48];
    return [s*r,y,z-Math.max(0,z-.62)*.49*s*s,.51+s*.22,.44+z*.23,...tint]
   });
   if(prev)for(let i=1;i<row.length;i++){
    tri(prev[i-1],row[i-1],row[i]);tri(prev[i-1],row[i],prev[i])
   }
   prev=row
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const m=source.clone();m.geometry=geo;m.material=source.material.clone();m.material.vertexColors=true;
  m.name=wood?'LA hollow log':'LA cave entrance';variants.set(variant,m);return m.clone()
 }
 function mouth(parent,kind,angle,size){
  const side=Math.abs(Math.sin(angle))>.5,away=Math.cos(angle)<-.5;
  const m=tunnel(kind==='log'?'WoodFenceSingle':'ObjCaveRock',side?'side':away?'rear':'front');
  m.rotation.y=angle;m.scale.setScalar(size);
  if(kind==='flames')shrineTint(m,0xf3835b);
  if(kind==='log'&&away)m.scale.y*=.64;
  const inset=size*(side?.33:away?.14:kind==='flames'?.44:.07);
  m.position.set(-Math.sin(angle)*inset,0,-Math.cos(angle)*inset);
  parent.add(m);return m
 }
 // Fit the field rocks around the hollow shell in doorway coordinates.
 // The shoulders flare into the banks. The lintel retreats into the hill
 // so the high camera can see the dark floor beyond the threshold.
 const stonePaint=new Map(),palettes={
  field:[0xffdfa8,0x392716],mountain:[0xffb266,0x612408],
  marsh:[0xc3ca92,0x262b17],ruins:[0xffddab,0x3c2c19],
  falls:[0xc4e2eb,0x1e2a38],valley:[0xd6bddf,0x362741],flooded:[0x95c6d9,0x122435]
 };
 function stone(parent,x,y,z,size=1,style='field',angle=0){
  const frame=group(parent,x,y,z),[tint,glow]=palettes[style];
  frame.name='Stone cave mouth';frame.scale.setScalar(size);frame.rotation.y=angle;
  // Keep the walkable strip in view at 47 degrees. A rear-facing tunnel
  // needs its floor to extend beyond the silhouette of the lowered roof.
  const forward=Math.cos(angle),rear=forward<-.5;
  const inset=rear?.26:forward<.5?.18:style==='flooded'?.15:0;
  frame.scale.y*=rear?.32:forward<.5?.51:1;
  const m=tunnel('ObjCaveRock',style==='flooded'?'flooded':'stone');
  frame.add(m);m.scale.y=.94;m.position.z=rear?.05:-.07-inset;
  shrineTint(m,tint,0x100b10);
  // Use the exposed face of the native rock at a different angle on
  // each course. These static pieces share geometry and materials.
  function rock(x,y,z,w,h,d,turn,lean){
   const o=shrineModel('ObjRock',frame,x,z-inset,w,h,d,y,turn);
   const mesh=o.children[0];
   if(!stonePaint.has(style)){
    const paint=mesh.material.clone();
    paint.color.setHex(tint).multiplyScalar(3.2);
    paint.emissive.setHex(glow);
    stonePaint.set(style,paint)
   }
   mesh.material=stonePaint.get(style);
   o.rotation.z=lean;
  }
  for(const d of [-1,1]){
   rock(d*1.04,-.23,.29,1,.86,1.13,d*1.7,d*.045);
   rock(d*.925,.275,.225,.76,.71,1.08,d*2.5,-d*.13);
   rock(d*.59,.7,-.018,.86,.61,1.08,d*.49,-d*.49)
  }
  rock(0,.89,-.14,.86,.64,1.17,1.36,-.055);
  const side=Math.sin(x*3.1+z*2.3)<0?-1:1;
  if(style!=='valley')shrineModel('ShrineIvy',frame,.83*side,.06-inset,
   style==='mountain'?.63:.9,.36,.78,1.105,side*1.3,style==='mountain'?0xc9ce82:0xb8ed8c);
  return frame
 }
 // The soil is a separate LA panel. A cleared door keeps the same jambs.
 function digging(x,z,size,sealed,style='field',y=groundHeight(x,z+1)-groundBase(x,z)){
  const frame=stone(active,x,y,z,size,style);
  if(sealed)shrineModel('ObjFilledWall',frame,0,.51,1.58,1.39,.76,-.105,0,0xffdca1,0x401c09)
 }
 function wall(e,root,open){
  // Keep the explosion actor at the join between the two tile rows, but
  // seat the art at the actual threshold (including the offset at Trilby).
  const x=e.door.x/16,z=e.door.y/16;
  const lowland=['trilby','field','center'].includes(room);
  const frame=stone(root,x-root.position.x,groundBase(x,z)-root.position.y,z-root.position.z,1,lowland?'field':'mountain');
  // The fountain sits across the slope down to Trilby's southern path.
  if(room==='trilby')frame.rotation.x=Math.atan(groundBase(x,z)-groundBase(x,z+1));
  if(!open)shrineModel('ObjSplitCaveRock',frame,0,.48,1.56,1.44,1.01,-.12,.04,0xffeed9,0x422006)
 }
 function crack(){
  const s=sites.find(s=>s.kind==='crack');if(!s)return;
  const g=group(active,s.x,groundBase(s.x,s.z),s.z);g.name='Exposed rock crack';
  shrineModel('ShrinePool',g,0,0,.64,0,0,-.061,0,0x100811);
  for(let i=0;i<7;i++){
   const a=i*2*Math.PI/7;
   shrineModel('ObjRock',g,.33*Math.cos(a),.31*Math.sin(a),.26,0,0,-.011,a,0xffbc66,0x542a0d)
  }
 }
 function art(id){
  for(const s of sites){
   if(s.wall||s.kind==='crack')continue;
   if(s.kind!=='log'&&s.kind!=='flames'){
    const style=id==='wilds'?'marsh':['crenel','ridge','cliffs','summit','flameGate','mine'].includes(id)?'mountain':'field';
    if(s.e.shape==='DIG')digging(s.x,s.z,s.size,landTypes[Math.floor(s.x)+Math.floor(s.z)*W]===618,style,0);
    else stone(active,s.x,0,s.z,s.size,style,s.angle)
   }else{
    const frame=group(active,s.x,0,s.z);
    mouth(frame,s.kind,s.angle,s.size)
   }
   // The summit and mine passages each have two opposing openings
   // through the same low outcrop. Join the unwalkable space above them.
   if(s.kind==='tiny'&&s.e.direction===2){
    const other=sites.find(p=>p.e.to===s.e.to&&p.e.direction===6);
    if(other){
     const roof=asset('Lively_rock_01',active,(s.x+other.x)/2,s.z,-1.19,-.12);
     shrineTint(roof.children[0],0xffca8a,0x763108);
     roof.children[0].material.userData.entranceRoof=true
    }
   }
  }
 }
 return {prepare,art,sites,cut,omit:i=>skip.has(i),wall,crack,mouth,stone,digging}
})();
