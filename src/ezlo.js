'use strict';
// The Élan morph translates every vertex on a given neck ring together.
// Use that displacement to find the cross-sections, including the subdivided
// edge loops. Narrow each about its own centre without bending the spine or
// opening a gap at the brim or the animated head.
const bonnetBody='Exelo__•__Bonnet_et_col_de_cygne';
function taperBonnet(source,rings){
 const g=source.clone(),pos=g.attributes.position,point=new V();
 const lift=g.morphAttributes.position[0];
 // Account for float32 rounding so each ring stays continuous.
 const order=Array.from({length:pos.count},(_,i)=>i).sort((a,b)=>lift.getX(a)-lift.getX(b));
 for(const i of order){
  const offset=lift.getX(i);
  if(!rings.length||offset-rings.at(-1).offset>1e-6)rings.push({offset,indices:[]});
  rings.at(-1).indices.push(i)
 }
 const extent=rings.at(-1).offset;
 for(const {offset,indices} of rings){
  if(offset<=0||offset===extent)continue;
  const centre=new V(),amount=.23*Math.sin(Math.PI*Math.sqrt(offset/extent));
  for(const i of indices)centre.add(point.fromBufferAttribute(pos,i));
  centre.divideScalar(indices.length);
  for(const i of indices){
   point.fromBufferAttribute(pos,i).lerp(centre,amount);
   pos.setXYZ(i,point.x,point.y,point.z)
  }
 }
 // Displacements remain relative to each ring. Rebuild the normals of
 // every target against the new rest surface for smooth animated lighting.
 g.computeVertexNormals();
 const shape=new T.BufferGeometry().setIndex(g.index);
 g.morphAttributes.normal=g.morphAttributes.position.map(delta=>{
  const moved=pos.clone();
  for(let i=0;i<moved.array.length;i++)moved.array[i]+=delta.array[i];
  shape.setAttribute('position',moved);shape.computeVertexNormals();
  const normals=shape.attributes.normal.clone();
  for(let i=0;i<normals.array.length;i++)normals.array[i]-=g.attributes.normal.array[i];
  return normals
 });
 g.computeBoundingBox();g.computeBoundingSphere();
 return g
}
// Reuse the viewer's offline GLB. The animated bonnet is a self-contained
// subtree, so none of the viewer's second Link, weapons or scenery is drawn.
const ezloSource=new Viewer3D.GLTFLoader().parseAsync(raw64(window.EXELO_GLB),'').then(g=>{
 const hat=g.scene.getObjectByName('Exelo__|__Bonnet');
 const clip=g.animations[0];
 hat.removeFromParent();
 hat.position.set(-.010,-.014,.0235); // Cuff centre, after converting Z-up to Y-up.
 hat.rotation.x=-Math.PI/2;
 hat.traverse(o=>{
  if(o.isMesh){
   o.castShadow=o.receiveShadow=true;
   if(o.morphTargetInfluences)o.frustumCulled=false
  }
 });
 // Keep the neck, eyelids and crest moving even when the beak is closed.
 const jaw=t=>t.name.includes('Bec_');
 const part=(name,tracks)=>new T.AnimationClip(name,clip.duration,tracks);
 const rings=[],fitted=taperBonnet(hat.getObjectByName(bonnetBody).geometry,rings);
 return {hat,fitted,rings,body:part(clip.name,clip.tracks.filter(t=>!jaw(t))),beak:part('Bec',clip.tracks.filter(jaw))}
});
delete window.EXELO_GLB;
function makeBonnet(){
 const root=new T.Group();
 root.name='Ezlo';
 root.rotation.y=.398;
 root.ready=ezloSource.then(({hat,fitted,rings,body,beak})=>{
  root.rings=rings;
  const model=hat.clone();
  model.getObjectByName(bonnetBody).geometry=fitted;
  root.add(model);
  // A ground pose needs the face upright even though the cuff lies flat.
  // Counter-rotate below the animated pivot to keep the GLB tracks intact.
  const head=model.getObjectByName('Exelo__|__Tête');
  root.gaze=new T.Group();
  root.gaze.add(...head.children.slice());
  head.add(root.gaze);
  liftBeak(root,root.lift||0);
  const mixer=new T.AnimationMixer(model);
  const neck=mixer.clipAction(body).play(),mouth=mixer.clipAction(beak).play();
  mouth.paused=true;
  const anger=model.getObjectByName('Exelo__|__Signe_de_colère');
  root.performance={mixer,neck,mouth,anger,talking:false,speech:0,attention:0};
  playBonnet(root,0)
 });
 return root
}
function playBonnet(root,dt,talking=false,angry=false,rate=1,impact=false){
 const a=root.performance;
 if(!a)return;
 // Exelo's supplied clip has two short syllables at frames 21–42, a
 // held vowel at 68–94 and a clipped ending at 96–104. Sample the lid,
 // crest and neck continuously so a new phrase never restarts a blink.
 if(impact)a.neck.time=61/24;
 else if(angry&&!a.anger.visible)a.neck.time=42/24;
 a.anger.visible=angry;
 a.neck.timeScale=rate;
 const closed=16/24;
 if(angry)a.mouth.time=(a.neck.time+dt*rate)%a.neck.getClip().duration;
 else if(talking){
  // A fresh page starts another syllable even on rapid advances through
  // a multi-page message. Only the jaw resets, never the head motion.
  a.speech=((a.talking&&a.page===dialog?a.speech:0)+dt*24*rate)%72;
  a.page=dialog;
  const f=a.speech;
  a.mouth.time=(f<21?21+f:f<25?16:f<46?68+(f-25)*26/21:f<56?95+(f-46):16)/24
 }
 else{a.page=null;a.mouth.time=closed}
 a.talking=talking&&!angry;
 a.mixer.update(dt);
 // Bend at the base of the animated face. The cuff and the head joint
 // remain attached, even while the ground pose turns onto Link's hair.
 a.attention+=((a.talking?1:0)-a.attention)*(1-Math.exp(-dt*12));
 const emphasis=a.attention*(.045+.105*Math.sin(a.speech*pi/12));
 root.gaze.quaternion.setFromAxisAngle(beakAxis,-.88*(root.lift||0)+emphasis)
}

// Playerlink's green cap and sleeves are disconnected components inside
// one shape. Keep the sleeve indices and leave the shared source untouched.
function removeGreenCap(geometry){
 const g=geometry.clone(),pos=g.attributes.position,indices=g.index.array;
 const keep=indices.filter(i=>pos.getY(i)<.67);
 if(keep.length!==3012||indices.length-keep.length!==469*3)throw Error('Unexpected Playerlink cap geometry');
 g.setIndex(new T.BufferAttribute(keep,1));
 return g
}
// The gift in the finale and the exposed hairline both use the same
// 469 triangles omitted from the capless skin. Never edit the original.
function linkCapSurface(link){
 const mesh=link.children.find(o=>o.name==='arm__low__MI_body');
 const g=mesh.geometry.clone(),p=g.attributes.position;
 const ids=g.index.array.filter(i=>p.getY(i)>=.67);
 g.setIndex(new T.BufferAttribute(ids,1));
 return {mesh,g,p,ids}
}
function linkCrown(link){
 const {g,p,ids}=linkCapSurface(link),uv=g.attributes.uv;
 // LA's hair ends at the sewn edge. Keep its vertices fixed, then
 // round out the band and taper the long cloth tip back to the head.
 // The seam slopes from the nape (y=.717) to the fringe (y=1.452).
 const normal=g.attributes.normal,v=new V();
 for(const i of new Set(ids)){
  const x=p.getX(i),y=p.getY(i)-1.085,z=p.getZ(i)+.092;
  const t=T.MathUtils.smoothstep(.43*y-z,.03,.16);
  const fit=1+t*(1/hypot(x/.376,y/.397,z/.39)-1);
  p.setXYZ(i,x*fit,1.085+y*fit,-.092+z*fit);
  // Smooth across the cap's original UV splits and use the golden
  // streak in the centre of MI_hair, shading down to the neckline.
  v.set(x/.376**2,y/.397**2,z/.39**2).normalize();
  normal.setXYZ(i,v.x,v.y,v.z);
  uv.setXY(i,.48+.40*x*fit,.46-.98*y*fit)
 }
 const hair=new T.Mesh(g,link.children.find(o=>o.name==='hair_low__MI_hair').material);
 hair.name='UncoveredCrown';hair.castShadow=hair.receiveShadow=true;
 return hair
}
function makeLink(parent){
 const link=asset('Playerlink',parent,0,0,1.67);
 const variant=link.variant=new T.Group();
 variant.name='PlayerlinkEzlo';
 const a=link.animation;
 // Duplicate the skinned meshes, retaining the same live skeleton and clock
 // for a seamless change of costume. The inventory builds its own skeleton.
 for(const mesh of link.children.filter(o=>o.isSkinnedMesh)){
  // The skin shares its animated skeleton with the second costume. A
  // bounding sphere cached before a room transfer can cull the body while
  // the head and item sockets are already visible in the new room.
  mesh.frustumCulled=false;
  const twin=mesh.clone();
  if(mesh.name==='arm__low__MI_body')twin.geometry=removeGreenCap(mesh.geometry);
  variant.add(twin);
  const slot=a.faces.find(f=>f.skin===mesh);
  if(slot)a.faces.push({...slot,skin:twin})
 }
 link.add(variant);
 const mount=link.ezloMount=new T.Group();
 mount.name='EzloMount';
 mount.position.set(0,1.085,-.092);
 mount.rotation.x=-.084;
 mount.scale.setScalar(.875);
 link.headSocket.add(mount);
 link.ezlo=makeBonnet();mount.add(link.ezlo);
 dressLink(link,false,false,false);
 return link
}
// The cap, gauntlets and boots share the body atlas. Swap only the torso
// material on both costumes, leaving the shared source and sword copies alone.
const tunics=new Map();
function wearTunic(link,charm){
 if((link.tunic||0)===charm)return;
 if(link===original)flippers.restoreTint();
 link.torsos??=[link,link.variant].map(rig=>rig.children.find(o=>o.name==='body_low__MI_body'));
 if(!tunics.size)tunics.set(0,link.torsos[0].material);
 if(!tunics.has(charm)){
  const cloth=tunics.get(0).clone();
  cloth.map=albedoMap(tunicAlbedo[charm]);
  tunics.set(charm,cloth)
 }
 for(const mesh of link.torsos)mesh.material=tunics.get(charm);
 link.tunic=charm
}
function dressLink(link,worn,sword,guard,bare=false,charm=0){
 wearTunic(link,charm);
 // LA's level-two blade uses the same item socket as the original skinned sword.
 const white=typeof dungeon!=='undefined'&&dungeon.road.whiteSword;
 if(white&&!link.whiteBlade){
  const bone=link.getObjectByName('itemA_L');
  const weapon=link.whiteBlade=asset('ItemSwordLv2',bone,0,-.139,.82);
  weapon.rotation.x=pi/2
 }
 const four=white&&dungeon.sanctuary?.four;
 if(four&&!link.fourBlade){
  const bone=link.getObjectByName('itemA_L');
  link.fourBlade=asset('FourSword',bone,0,-.139,.82);link.fourBlade.rotation.x=pi/2
 }
 if(link.whiteBlade)link.whiteBlade.visible=!!(white&&sword&&!four);
 if(link.fourBlade)link.fourBlade.visible=!!(four&&sword);
 const mirror=typeof dungeon!=='undefined'&&!!dungeon.road.mirrorShield;
 const visible=o=>o.name.startsWith('linkSwordA')?sword&&!white:
  o.name.startsWith('linkShieldA')?guard&&!mirror:o.name.startsWith('linkShieldB')?guard&&mirror:true;
 link.variant.visible=worn||bare;
 link.ezloMount.visible=worn;
 // A rigid attachment in bind space follows the animated head without
 // inheriting the floppy hat bones. Reuse it if the scene is replayed.
 if(bare){
  link.crown??=linkCrown(link);
  if(!link.crown.parent)link.headSocket.add(link.crown)
 }else if(link.crown?.parent)link.crown.removeFromParent();
 if(worn&&link.ezlo.parent!==link.ezloMount){
  liftBeak(link.ezlo,0);
  link.ezloMount.add(link.ezlo)
 }
 for(const o of link.children)if(o.isSkinnedMesh)o.visible=!link.variant.visible&&visible(o);
 for(const o of link.variant.children)o.visible=visible(o)
}
const beakAxis=new V(Math.cos(.398),-Math.sin(.398),0);
function liftBeak(bonnet,amount){
 bonnet.lift=amount;
 if(bonnet.gaze)bonnet.gaze.quaternion.setFromAxisAngle(beakAxis,-.88*amount)
}
function groundBonnet(actor,bonnet){
 liftBeak(bonnet,1);
 actor.socket=new T.Group();
 actor.socket.position.y=.12;
 actor.socket.rotation.x=1.02;
 actor.socket.scale.setScalar(.98);
 actor.add(actor.socket);
 actor.socket.add(bonnet)
}
function animateEzlo(dt){
 const grounded=!cap&&capGround?.parent===active&&capGround.visible;
 if(!grounded&&!cap&&!windCap.active)return;
 const chanting=typeof portalFilm!=='undefined'&&portalFilm.state?.chant;
 const talking=dialog?.speaker===E||chanting;
 const run=/^(run|jump|slash|dmg)/.test(hero.animation.name);
 let hit=false,flinch=false;
 if(grounded&&!capGround.joining){
  const u=capGround.userData,elapsed=time-u.hitAt;
  hit=elapsed>=0&&elapsed<.42;
  flinch=hit&&u.lastHit!==u.hitAt;
  if(flinch)u.lastHit=u.hitAt;
  const jolt=hit?Math.sin(Math.PI*elapsed/.42):0;
  capGround.socket.position.y=.12+.34*jolt;
  capGround.socket.rotation.z=.38*jolt
 }
 const angry=hit||(dialog?.speaker===E&&/^17:(?:[2-9]|1[5-7]|20|21)$/.test(dialog.id));
 playBonnet(companion,dt,talking,angry,chanting?1.38:talking?1:run?1.12:.64,flinch);
 if(windCap.active)windCap.pose()
}

// The final hop travels all the way to the animated head, with the rim
// rotating from its resting angle on the ground into the hairline.
function* joinEzlo(){
 const socket=ezlo.socket,target=original.ezloMount;
 ezlo.joining=true;
 active.attach(socket);
 const start=socket.position.clone(),q=socket.quaternion.clone(),s=socket.scale.clone();
 const end=new V(),rotation=new T.Quaternion(),scale=new V();
 yield {duration:Math.max(.5,distance(ezlo.position)*16/(1.4*60)),step(t){
  target.updateWorldMatrix(true,false);
  target.matrixWorld.decompose(end,rotation,scale);
  socket.position.lerpVectors(start,end,t);
  socket.position.y+=1.24*Math.sin(Math.PI*t);
  socket.quaternion.slerpQuaternions(q,rotation,t);
  socket.scale.lerpVectors(s,scale,t);
  liftBeak(companion,1-t)
 }};
 ezlo.visible=false;cap=true;equip();
 socket.removeFromParent();capGround=ezlo=null
}

// Reuse the Exelo cloth, painted vertex colours and loops. Leave the cuff
// on Link's head and open the next 22 cross-sections into a rounded canopy.
// Ring centres live in the GLB's Z-up coordinate system.
function airBonnet(mesh,rings){
 const g=mesh.geometry.clone(),p=g.attributes.position,target=p.clone();
 const point=new V(),a=new V(),b=new V(),axis=new V(),up=new V(0,0,1);
 const turn=new T.Quaternion(),origin=mesh.position;
 const profile=[
  [.435,.14],[.46,.32],[.55,.47],[.70,.57],[.86,.68],
  [1,.82],[1.10,.99],[1.16,1.18],[1.18,1.38],[1.16,1.58],
  [1.10,1.76],[1,1.94],[.86,2.09],[.7,2.20],[.52,2.28],
  [.36,2.32],[.23,2.34],[.155,2.38],[.13,2.43],[.123,2.49],
  [.116,2.55],[.11,2.60]
 ];
 const centres=rings.map(({indices})=>{
  const c=new V();
  for(const i of indices)c.add(point.fromBufferAttribute(p,i));
  return c.divideScalar(indices.length)
 });
 for(let n=1;n<rings.length;n++){
  const {indices}=rings[n],centre=centres[n],[radius,z]=profile[n-1];
  // Each ring is tilted with the original neck. Rotate its own plane
  // level before widening it so the cloth doesn't pinch on the back.
  a.fromBufferAttribute(p,indices[0]).sub(centre);
  axis.set(0,0,0);
  for(const i of indices){
   b.fromBufferAttribute(p,i).sub(centre).cross(a);
   if(b.lengthSq()>axis.lengthSq())axis.copy(b)
  }
  if(axis.dot(point.subVectors(centre,centres[n-1]))<0)axis.negate();
  turn.setFromUnitVectors(axis.normalize(),up);
  for(const i of indices){
   point.fromBufferAttribute(p,i).sub(centre).applyQuaternion(turn);
   const angle=Math.atan2(point.y,point.x),u=z/2.6;
   const r=radius*(1+.046*Math.sin(pi*u)*Math.cos(8*angle));
   const x=.01+.29*u*u+r*cos(angle),y=.023+.12*u+r*sin(angle);
   const blend=T.MathUtils.smoothstep(n,0,4);
   point.set(x,y,z).sub(origin).lerp(b.fromBufferAttribute(p,i),1-blend);
   target.setXYZ(i,point.x,point.y,point.z)
  }
 }
 const inflated=new T.BufferGeometry().setIndex(g.index).setAttribute('position',target);
 inflated.computeVertexNormals();
 for(const key of ['position','normal']){
  const delta=inflated.attributes[key],rest=g.attributes[key];
  for(let i=0;i<delta.array.length;i++)delta.array[i]-=rest.array[i];
  delta.name='Air';g.morphAttributes[key].push(delta)
 }
 return g
}

// Only the player's equipped cap uses the extra Air target. The original
// four animation channels keep playing on the source, including its face.
function rigWind(root){
 const source=root.getObjectByName(bonnetBody),mesh=source.clone();
 mesh.name='Ezlo inflated bonnet';mesh.geometry=airBonnet(source,root.rings);
 mesh.updateMorphTargets();mesh.frustumCulled=false;source.parent.add(mesh);
 const head=root.getObjectByName('Exelo__|__Tête'),pivot=new T.Group();
 head.parent.add(pivot);pivot.add(head);
 const tip=new V(.30,.14,2.55),offset=new V();
 const local=new T.Quaternion(),tilt=new T.Quaternion(),up=new V(0,1,0),axis=new V(1,0,0);
 return weight=>{
  if(!weight&&!mesh.visible)return;
  source.visible=!weight;mesh.visible=!!weight;
  for(let i=0;i<4;i++)mesh.morphTargetInfluences[i]=source.morphTargetInfluences[i]*(1-weight);
  mesh.morphTargetInfluences[4]=weight;
  // Rotate about the animated face, keeping its eyes, bill and crest on
  // the top loop as the fabric swells, settles and folds back down.
  // Keep the lift axis steady through turns. Otherwise the tilt of the
  // float pose swings the balloon in front of Link when flying north.
  root.rotation.set(0,.398,0);
  if(weight){
   local.setFromAxisAngle(up,hero.rotation.y+.398);
   tilt.setFromAxisAngle(axis,-.405+.025*sin(time*5));
   local.premultiply(tilt).premultiply(root.parent.getWorldQuaternion(tilt).invert());
   root.quaternion.slerp(local,T.MathUtils.smoothstep(weight,0,.82))
  }
  pivot.rotation.set(-.83*weight,.13*weight,.46*weight);
  pivot.scale.setScalar(1+.36*weight);
  offset.copy(head.position).multiplyScalar(pivot.scale.x).applyQuaternion(pivot.quaternion);
  pivot.position.copy(head.position).lerp(tip,weight).sub(offset)
 }
}

const windCap=(()=>{
 // Keep the existing 6.6 tiles/s and just over 17 tiles of free flight.
 const fallTime=.24;
 let duration=2.58;
 let left=0,fall=0,age=0,inflate=0,refill=0,fromY=0,lastY=0;
 const smooth=T.MathUtils.smoothstep;
 function show(){
  const gauge=$('windGauge');
  if(!gauge)return;
  gauge.hidden=!inflate&&!left&&!fall;
  if(gauge.hidden)return;
  gauge.dataset.low=left<.75?'yes':'no';
  gauge.dataset.full=refill>0?'yes':'no';
  $('windBar').style.transform='scaleX('+(left/duration)+')';
  const label=(Math.ceil(left*10)/10).toFixed(1)+' s';
  if($('windTime').textContent!==label)$('windTime').textContent=label
 }
 function pose(){
  if(!companion?.performance)return;
  if(inflate&&!companion.airPose)companion.airPose=rigWind(companion);
  companion.airPose?.(inflate)
 }
 function reset(){
  left=fall=age=inflate=refill=0;
  companion?.airPose?.(0);
  const gauge=$('windGauge');if(gauge)gauge.hidden=true
 }
 function fill(seconds=2.58){
  duration=seconds;
  const fresh=!left&&!fall;
  fromY=fresh?hero.position.y:lastY;
  if(fresh)age=0;
  if(fresh||fall)cue(hero,'float',null,0,.13);
  left=duration;fall=0;refill=.24;sound(6);show()
 }
 function advance(dt,landingIn=Infinity){
  age+=dt;refill=Math.max(0,refill-dt);
  if(left>0){
   left=Math.max(0,left-dt);
   if(!left){fall=fallTime;cue(hero,'fall_batabata')}
  }else if(fall){
   fall=Math.max(0,fall-dt);
   if(!fall){reset();return}
  }
  const bob=.017*sin(age*7),pulse=.085*sin(pi*refill/.24);
  const fullness=.91+.09*left/duration+bob+pulse;
  // Air can run out partway through a requested landing. Keep folding
  // toward the earlier deadline instead of starting the descent again.
  const descent=fall?Math.min(fall,landingIn):landingIn;
  inflate=fullness*smooth(age,0,.23)*smooth(descent,0,fallTime);
  show()
 }
 function altitude(floor){
  const high=1.98+.26*2.58*(left/duration)+.045*sin(age*7);
  const rise=smooth(.24-refill,0,.20);
  return lastY=fall?T.MathUtils.lerp(high,floor,(1-fall/fallTime)**2):
   T.MathUtils.lerp(fromY,high,rise)
 }
 // A room transfer clears the flight clock. Finish the same glide on
 // the far side without a second refill sound or a new air gauge.
 function settle(landingIn){inflate=smooth(landingIn,0,fallTime)}
 return {fill,advance,altitude,settle,pose,reset,get remaining(){return left},get active(){return left>0||fall>0||inflate>0}}
})();

