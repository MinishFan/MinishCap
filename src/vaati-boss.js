'use strict';
// Combat state uses pixels and 60 Hz ticks. Only the serializable state s is
// saved. b owns all room-local actors, effects, and cloned materials.
const vaatiBoss=(()=>{
 const R=vaatiBossROM,V1=R.reborn,V2=R.transfigured,V3=R.wrath;
 const PLAZA='h137_0',FIRST=R.drop.to,SECOND='h140_0',LAST='h139_0';
 // Move the stone eight tiles west for this arena's 3D camera. Keep the
 // source manager's height on the map and its south-facing exit.
 const portalStone={...darkROM.entities[LAST].find(e=>e.kind==='manager'&&e.subtype===3),x:48,type:1};
 const palmY=a=>a.y+2,palmHeight=.89;
 const D=()=>darkCastle.state(),X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const inside=id=>id==='h138_0'||id==='h138_1';
 const near=(x,y)=>hypot(X()-x,Y()-y),pick=a=>a[Math.floor(gameRandom()*a.length)];
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const entity=(script,id=room)=>darkROM.entities[id].find(e=>e.script===script);
 const frames=(n,fn)=>({duration:n/60,step:t=>fn(t*n,t)});
 const op=(id,cmd,n=0)=>darkEndingData.commands[id].filter(c=>c[0]===cmd)[n].slice(1);
 const delay=(id,n=0)=>op(id,'Wait',n)[0];
 const msg=(person,id,n=0)=>sky.say(person,darkEndingData.messages[id][n]);
 const moveTo=(actor,id)=>motion(actor,op(id,'MoveTo'),op(id,'SetEntitySpeed')[0]/256);
 const where=(x,y)=>({position:new V(x/16,groundHeight(x/16,y/16),y/16)});
 const transfer=e=>sky.go(e.to,e.tx,e.ty,e.layer,e.direction);
 const warp=addr=>transfer(darkROM.transitions[addr]);
 const set=(k,v=true)=>darkCastle.set(k,v);
 const save=()=>darkCastle.save();
 const pause=(k,id)=>{set(k);darkCastle.milestone(id);save()};
 const effect=(x,y,scale=.65)=>burst('enemy',x/16,.53,y/16,scale);
 const grounded=()=>!palaceMotion.airborne?.();
 const light=()=>room!=='h138_1'||!!dungeon.temple?.lit;
 let b,s,frac=0;
 function here(id=room){
  const d=typeof dungeon==='undefined'?null:dungeon?.dark;
  if(d?.ended)return false;
  return id===PLAZA?!d?.escape:id===FIRST?!!(d?.flags?.[119]||d?.vaati?.intro)&&!d?.escape:
   id===SECOND||id===LAST||inside(id)
 }
 function reset(){
  if(b){
   for(const m of b.materials)m.dispose();
   for(const g of b.geometry||[])g.dispose();
   b.robes?.animation.skeleton.dispose()
  }
  b=s=null;frac=0
 }
 const newBody=(form,x,y)=>({form,x,y,age:0,phase:0,clock:0,shots:[],hit:0,damage:0,seq:0});
 function prepare(id,codes,types){
  reset();
  if(!here(id))return;
  const d=D();s=d.vaati??={};b={materials:[],geometry:[],metals:new Map(),shots:new Map(),rays:[],age:0};
  if(id===PLAZA){
   b.expired=!!d.enemies?.timeout;
   if(!b.expired){darkEnemies.stopTimer?.();set(0x7c,false)}
   if(s.returned||darkCastle.flag(0x7b))s.returned=true;
   return
  }
  if(id===FIRST){
   s.intro=true;set(0x77);
   if(s.returned||darkCastle.flag(0x7b)){s.returned=true;set(0x76);return}
   set(0x75);
   const p=entity('Vaati1Intro',id);
   if(s.body?.form!==1){s.body=newBody(1,p.x,p.y);renewGuard(s.body)}
   b.binding=s.body.shots.find(p=>p.type==='magic'&&p.bound);
  }
  if(id===SECOND&&s.body?.form!==2){
   const p=darkROM.entities[id].find(e=>e.kind==='enemy');
   s.body=newBody(2,p.x,p.y);renewEyes(s.body);
   s.body.motion='intro';s.body.motionTicks=48;
   s.body.heading=(Math.floor(gameRandom()*32)&23)+4
  }
  if(id===SECOND){
   b.top=types;
   for(const p of s.body.patches??=[])b.top[p.index]=p.to
  }
  if(id===LAST||inside(id)){
   if(s.body?.form!==3){
    s.body={...newBody(3,176,72),arms:3,eyes:0,wait:60,hint:0x1194,
     armHealth:[32,32],flipped:[0,0],hands:[0,1].map(i=>({x:176+V3.arm[i],y:96,mode:'circle',time:0}))}
   }
   // Older chapter saves begin at the same 30 + 60 tick pause. A
   // mid-fight save without a walk resumes as it would after an arm.
   if(id===LAST&&s.body.arms)s.body.walk??={pause:s.body.age?60:90};
   if(inside(id)){
    tiny=true;
    const a=Number(id.at(-1)),m=s.body;
    m.started=true;
    if(!m.inner||m.inner.room!==a){
     if(a)m.arms&=2;
     enterArm(m,a,a)
    }
   }
  }
 }
 function recover(){
  let safe;
  if(room===FIRST)safe=s.returned?[168,120]:[R.drop.tx,R.drop.ty];
  else if(room===SECOND)safe=[176,216];
  else if(room===LAST){
   safe=[176,136];
   // Older saves can have Link or an open palm on the new stone.
   if(near(portalStone.x,portalStone.y)<10)placeAt(hero,portalStone.x,portalStone.y+19);
   for(const [i,a] of s.body.hands.entries())if(s.body.flipped[i])clearPalm(a)
  }
  else if(inside(room))safe=[R.enter.tx,R.enter.ty];
  else if(room===PLAZA)safe=s.rescue?[120,152]:[120,360];
  if(!safe)return;
  roadStart=safe;
  if(!darkCastle.open(X()/16,Y()/16)||room===FIRST&&!s.returned&&(Y()<49||Y()>207)||
    room===PLAZA&&s.rescue&&Y()>=208)placeAt(hero,...safe)
 }
 function stone(entry){
  const a=princess(entry.x,entry.y);a.userData.rom=entry.addr;
  b.live=a.children.map(o=>o.material);frozen(a);return a
 }
 function wizard(e){
  const a=actor(Vt,'Vaati',e.x,e.y,1.76);a.userData.rom=e.addr;return a
 }
 function failScene(){
  if(!b)b={materials:[],shots:new Map(),age:0};
  b.zelda??=stone(entity('ZeldaStoneInDHC',PLAZA));
  b.vaati??=wizard({...entity('VaatiWithZelda',PLAZA),y:152});
  b.vaati.rotation.y=pi;aim=b.vaati;
  return {zelda:b.zelda,vaati:b.vaati}
 }
 function fightCamera(){
  // Leave the rear guards clear of the area title and the south
  // formation lane above the Easy objective at the gameplay angle.
  aim={position:hero.position,viewHeight:room===SECOND?19:16.5,hideLocation:true}
 }
 function populate(){
  if(!s||b.expired)return;
  if(room===PLAZA){
   b.zelda=stone(entity(s.returned?'ZeldaAfterDefeatingV2':'ZeldaStoneInDHC'));
   if(!s.returned){
    b.vaati=wizard(entity('VaatiWithZelda'));b.vaati.rotation.y=pi;
    const e=darkROM.entities[room].find(e=>e.subtype===0xab);
    b.trap=shrineModel('ShrinePool',active,e.x/16,e.y/16,1.95,.05,1.95,.018,0,0x39166a,0x180635);
    b.trap.visible=false
   }
  }else if(room===FIRST){
   b.doors=darkROM.entities[room].filter(e=>e.list===(s.returned?0xebaf4:0xebaa4)&&e.kind==='object'&&e.y).map(e=>{
    const gate=shrineProp('door',e.x/16,e.y/16,{w:1.55,turn:e.y>150?pi:0});
    gate.userData.rom=e.addr;gate.visible=!s.door;return gate
   });
   if(!s.returned){
    b.vaati=wizard(entity('Vaati1Intro'));b.vaati.visible=false;
    build(1)
   }
  }else if(room===SECOND){
   build(2)
  }
  else if(room===LAST){
   build(3);
   const e=portalStone,o=portalArt.stone(e.x/16,e.y/16);
   o.rotation.y=pi-(e.type2&3)*pi/2;o.scale.y=portalArt.height(room);
   b.stoneLight=openingLight(active,1.23);
   b.stoneLight.position.set(e.x/16,.08,e.y/16);
   aim={position:hero.position,viewHeight:16.5}
  }else if(inside(room)){
   b.orbs=s.body.inner.eyes.map(()=>eye(active,1.08));
   if(room==='h138_1')templeArt.darkness();
  }
  recover();
  if(b.body&&s.body.started&&s.body.form<3)fightCamera();
  if(b.body){b.body.visible=!!s.body.started;render(s.body)}
 }
 function* intro(){
  const id='CutsceneOrchestratorVaatiWithZelda',v='VaatiWithZelda',a=b.vaati;
  hero.rotation.y=pi;yield {...wait(delay(id)),exclamation:true};
  yield* pan(...op(id,'SetEntityPositionRelative'),.74);
  yield wait(delay(v));cue(a,'shot');yield wait(delay(v,1));
  a.rotation.y=0;cue(a,'popup');yield wait(delay(v,2));release(a);
  yield* msg(Vt,id);cue(a,'shot');yield wait(delay(id,1));yield* msg(Vt,id,1);
  const pos=op(id,'CallWithArg')[1];
  placeAt(hero,pos>>>16,pos&65535);
  yield* pan(X(),Y(),.74);aim=null;set(0x8000);
  b.trap.visible=true;
  yield {...frames(delay(id,2),(_,t)=>{b.trap.scale.x=b.trap.scale.z=1.95*t/cache.ShrinePool.size.x}),question:true};
  hero.rotation.y=pi/2;yield wait(delay(id,3));
  hero.rotation.y=-pi/2;yield wait(delay(id,4));
  hero.rotation.y=0;yield {...wait(delay(id,5)),exclamation:true};
  set(0x8001);set(0x77);s.intro=true;
  const h=hero.position.y;
  yield frames(30,(_,t)=>{hero.position.y=h+sin(pi*t)*.47-3*t*t});
  yield* transfer(R.drop);
  yield* reborn()
 }
 function* reborn(){
  const id='Vaati1Intro',a=b.vaati;
  soundtrack.cue(null);hero.rotation.y=0;yield wait(delay(id));
  yield {...wait(delay(id,1)),exclamation:true};hero.rotation.y=pi;
  yield* pan(entity(id).x,entity(id).y,.7);
  sound('vaatiVanish');a.visible=true;cue(a,'popup');flash=.3;
  yield wait(delay(id,2));release(a);yield* msg(Vt,id);
  soundtrack.cue(soundtrack.track(room));cue(a,'shot');yield wait(40);
  a.visible=false;flash=.4;set(0x8000);
  b.body.visible=true;
  yield frames(delay(id,3),(_,t)=>{b.body.scale.setScalar(.2+.8*t);b.body.rotation.y=pi*4*t});
  yield* pan(X(),Y(),.4);fightCamera();s.body.started=true;pause(0x78,181)
 }
 function* transfigured(){
  const id='CutsceneOrchestratorV2Intro';
  soundtrack.cue(null);b.body.visible=true;b.body.scale.setScalar(.08);
  yield* msg(Vt,id);set(0x8003);
  yield frames(160,(n,t)=>{
   if(!(Math.floor(n)%32))sound('block');
   b.body.scale.setScalar(.08+.77*t);b.body.rotation.y=4*pi*t
  });
  yield* sky.say(Vt,0x1634);
  yield frames(64,(_,t)=>b.body.scale.setScalar(.85+.15*t));
  flash=.45;fightCamera();s.body.started=true;set(0x8000);soundtrack.cue(soundtrack.track(room));darkCastle.milestone(182);save()
 }
 function* implode(m,n){
  sanctuary.dispel();m.shots=[];m.exploding=true;aim=b.body;
  soundtrack.cue(null);
  yield frames(n,(f,t)=>{
   if(!(Math.floor(f)%8)){effect(m.x+gameRandom()*48-24,m.y+gameRandom()*32-16);sound('octoDead')}
   b.body.scale.setScalar(1-.8*t*t)
  });
  b.body.visible=false;effect(m.x,m.y,1.45);flash=.52;aim=null
 }
 function* victory(m){
  if(m.form===1){
   yield* implode(m,128);set(0x8001);
   yield* warp(0x13ac0c);yield* transfigured();return
  }
  if(m.form===2){
   const id='CutsceneOrchestratorV2Intro';
   yield* implode(m,224);set(0x8002);set(0x7b);
   yield* msg(Vt,id,1);yield wait(delay(id));s.returned=true;
   yield* warp(0x13ac20);yield* afterSecond();return
  }
  yield* defeat(m)
 }
 function* afterSecond(){
  const id='CutsceneOrchestratorV2Defeated';
  soundtrack.cue(null);yield wait(delay(id));yield* msg(E,id);set(0x8000);
  yield frames(delay(id,1),(_,t)=>b.doors.forEach(o=>o.setOpen(t)));
  s.door=true;for(const o of b.doors)o.visible=false;
  yield moveTo(hero,'PlayerV2Defeated');hero.rotation.y=pi;
  darkCastle.milestone(183);save()
 }
 function* rescueHint(){
  const id='Npc4EAfterDefeatingV2';
  yield* pan(...op(id,'SetEntityPositionRelative'),.58);yield* msg(E,id);aim=null;
  s.rescue=true;roadStart=[120,152];save()
 }
 function* rescue(){
  const id='Npc4EAfterDefeatingV2',z='ZeldaAfterDefeatingV2',a=b.zelda;
  set(0x8000);s.rescue=false;
  effect(a.position.x*16,a.position.z*16);flash=.45;
  yield {...wait(delay(id)),exclamation:true};
  yield moveTo(hero,'PlayerRescuedZelda');hero.rotation.y=pi;aim=a;
  soundtrack.cue(null);a.animation.frozen=false;
  a.children.forEach((p,i)=>{if(b.live[i])p.material=b.live[i]});
  cue(a,'surprise_st','surprise_lp');sound(3);flash=.46;
  yield wait(delay(z,1));soundtrack.cue(soundtrack.rescue);
  yield wait(delay(z,2));release(a);
  for(let i=0;i<4;i++){a.rotation.y=i%2?-pi/2:pi/2;yield wait(delay(z,i+3))}
  a.rotation.y=0;yield wait(delay(z,7));
  const move=op(z,'MoveToOffset')[1],back=op('PlayerAfterDefeatingV2','WalkSouth')[0];
  const start=op(z,'SetEntityPositionRelative');
  yield frames(back,n=>{
   placeAt(hero,120,160+n);placeAt(a,start[0],start[1]+Math.min(n,move))
  });
  yield wait(delay(z,8));yield* msg(Z,id,1);yield* msg(E,id,2);
  aim=null;s.restored=true;soundtrack.cue(null);
  yield* darkEnding.escape(a)
 }
 function* wrath(){
  const m=s.body;
  flash=.72;b.body.visible=true;aim=b.body;
  yield frames(192,(_,t)=>b.body.position.y=6*(1-t));
  yield wait(120);armArt(m,0);yield wait(60);armArt(m,1);
  yield wait(120);m.started=true;aim={position:hero.position,viewHeight:16.5};
  soundtrack.cue(soundtrack.track(room));darkCastle.milestone(185);save()
 }
 function* defeat(m){
  const id='Npc4EV3Defeated',hat='CutsceneMiscObjectV3DefeatedMinishCap';
  sanctuary.dispel();m.shots=[];m.exploding=true;aim=b.body;
  yield wait(60);yield* sky.say(Vt,0x1651);yield wait(60);
  yield frames(390,n=>{
   if(!(Math.floor(n)%16)){
    const [x,y]=V3.death[(Math.floor(n)>>4)&7];effect(m.x+x,m.y+y,.78)
   }
   b.body.rotation.z=sin(n*.64)*.055
  });
  yield* implode(m,90);D().boss=true;
  const pos=op(id,'CallWithArg')[1];placeAt(hero,pos>>>16,pos&65535);hero.rotation.y=-pi/2;
  const [x,y]=op(hat,'SetEntityPositionRelative');
  const cap=asset('Vaati',active,x/16,y/16,1.65,7);
  for(const p of cap.children)if(p.isSkinnedMesh)p.visible=p.name==='sorcerer_cap';
  aim=where(...op(id,'SetEntityPositionRelative'));flash=.7;
  sound(3);yield frames(64,(_,t)=>{cap.position.y=8*(1-t*t)-1.04;cap.rotation.y=t*4*pi});
  yield wait(delay(hat));aim=null;
  D().ending={page:6};darkCastle.milestone(186);
  yield* warp(0x13ac5c);yield* darkEnding.ending()
 }

 // LA Shadow DethI's main material uses a BC5 normal map. Leave that
 // channel on the original UVs and vary its purple finish by attack.
 function model(key,parent,x,y,z,w,h,d){
  const o=shrineModel(key,parent,x,z,w,h,d,y);
  for(const p of o.children)if(p.isMesh){
   const mat=p.material=p.material.clone();b.materials.push(mat);
   if(/^Vaati(Shadow|Arm)/.test(key)){
    mat.normalMap=mat.map;mat.map=null;mat.normalMap.colorSpace=T.NoColorSpace;
    // The luminous skin casts a shadow but doesn't pick up shadow
    // acne from the closely spaced backs of its own spikes.
    p.receiveShadow=false;
    mat.roughness=.62;mat.normalScale.set(.095,.095);
    // Keep Shadow DethI's BC5 relief. Give the shadow a cool edge
    // against the nearly black floor and some light under the spikes.
    mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       float rim=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
       totalEmissiveRadiance+=vec3(.054,.045,.22)*rim*rim;`)
    }
   }
  }
  return o
 }
 // The gold fittings share one finish per room. Build a tapered six-sided
 // strip in the local plane of the setting, with a rounded cross section.
 function trim(parent,points,radius,color=0xffbf32,glow=0x5a2402){
  const key=color+':'+glow;
  if(!b.metals.has(key)){
   const mat=new T.MeshStandardMaterial({color,emissive:glow,metalness:.28,roughness:.31,side:T.DoubleSide});
   b.metals.set(key,mat);b.materials.push(mat)
  }
  const pos=[],index=[],path=points.map(p=>new V(...p));
  const n=path.length,last=n-1,closed=path[0].distanceToSquared(path[last])<1e-8;
  const up=new V(0,0,1),tangent=new V(),a=new V(),v=new V(),p=new V();
  if(abs(path[1].z-path[0].z)>abs(path[1].y-path[0].y))up.set(0,1,0);
  for(let i=0;i<n;i++){
   tangent.subVectors(path[i<last?i+1:closed?1:last],path[i?i-1:closed?last-1:0]).normalize();
   a.crossVectors(tangent,up).normalize();v.crossVectors(tangent,a).normalize();
   const r=Array.isArray(radius)?radius[i]:radius;
   for(let j=0;j<6;j++){
    const angle=j*pi/3;
    p.copy(path[i]).addScaledVector(a,r*cos(angle)).addScaledVector(v,r*sin(angle));
    pos.push(p.x,p.y,p.z);
    const k=6*i+j,l=6*i+(j+1)%6;
    if(i)index.push(k-6,l-6,k,l-6,l,k)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setIndex(index);geo.computeVertexNormals();b.geometry.push(geo);
  const piece=new T.Mesh(geo,b.metals.get(key));piece.castShadow=true;
  parent.add(piece);return piece
 }
 function arc(parent,x,y,z,w,h,r,segments=12,start=0,end=2*pi){
  return trim(parent,Array.from({length:segments+1},(_,i)=>{
   const a=start+(end-start)*i/segments;
   return [x+w*cos(a),y+h*sin(a),z]
  }),r)
 }
 // Tilt the setting toward the gameplay camera. The native eye texture
 // supplies the pupil, and the rising rim distinguishes open from sealed.
 function eye(parent,size=.78){
  const o=group(parent);o.name='Eye guard';
  o.scale.setScalar(size);o.userData.openScale=o.scale.clone();
  const face=group(o);face.rotation.x=-.8;
  o.iris=group(face);
  o.lens=model('GyorgEye',o.iris,0,-.46,0,.94,.92,.89);
  o.shutter=arc(face,0,0,.32,.4,.335,.052,10);
  o.pupil=trim(face,[[0,-.157,.432],[0,.015,.452],[0,.144,.423]],
   [.015,.114,.011],0x1c1225,0x080107);
  o.spark=trim(face,[[-.185,.14,.405],[-.15,.195,.417],[-.112,.23,.391]],[.015,.063,.01],0xfff6d2,0xa48458);
  if(inside(room))for(const sign of [-1,1]){
   for(const y of [-.22,.11,.39])trim(face,[[sign*.26,y*.7,.21],[sign*.47,y,.08],[sign*.55,y+.12,.02]],[.073,.052,.006])
  }
  return o
 }
 function paint(a,base,glow=0){
  const m=a.children[0].material;m.color.setHex(base);m.emissive.setHex(glow)
 }
 function focusEye(o,color,glow,opened,dark=false){
  paint(o.lens,color,glow);
  o.spark.visible=o.shutter.visible=!dark;
  o.pupil.visible=opened;
  o.shutter.scale.set(opened?1:1.16,opened?1:1.36,1);
  o.shutter.position.set(0,opened?0:.226,opened?0:-.057);
  o.shutter.rotation.x=opened?0:1.4;
  o.iris.rotation.x=opened?1.32:-1.6
 }
 // The wing exporter splits Keese's single skinned pair so each half
 // can attach to its own USA pivot. Bake a cycle once onto the split
 // vertices using the original FSHP weights and compensated skeleton.
 // Removing the donor's chest motion leaves the boss in control of flight.
 function wingCycle(o){
  const mesh=o.children[0],g=mesh.geometry;
  if(!g.morphAttributes.position){
   const data=animationData.EnemyKeese,clip=data.animations.fly_wait;
   const [shape,,packed]=library.EnemyKeese[0].find(([name])=>name===mesh.name);
   const src=new Float32Array(raw64(packed)),part=new Float32Array(raw64(library[o.name][0][0][2]));
   const ids=new Map(),vertex=(a,i)=>a.subarray(i,i+5).join(',');
   for(let i=0;i<src.length;i+=5)ids.set(vertex(src,i),i/5);
   const weights=new Uint8Array(raw64(data.skin[shape])),offset=src.length/5*4;
   const source=Array.from({length:part.length/5},(_,i)=>ids.get(vertex(part,5*i))*4);
   if(source.some(i=>!Number.isInteger(i)))throw Error('Missing Keese wing weights');
   const bones=data.bones.map(b=>({
    position:new V().fromArray(b,9),scale:new V().fromArray(b,2),
    quaternion:new T.Quaternion().setFromEuler(new T.Euler(b[5],b[6],b[7],'ZYX')),
    matrix:new T.Matrix4(),skin:new T.Matrix4()
   }));
   const compose=()=>{
    for(const [i,j] of bones.entries()){
     j.parent=bones[data.bones[i][1]];
     if(data.compensate.includes(i))segmentMatrix.call(j);
     else j.matrix.compose(j.position,j.quaternion,j.scale);
     if(j.parent)j.matrix.premultiply(j.parent.matrix)
    }
   };
   compose();decodeMotion(clip);
   const inverse=bones.map(j=>j.matrix.clone().invert());
   const torso=bones.findIndex((_,i)=>data.bones[i][0]==='body');
   const rest=bones[torso].matrix.clone(),carry=new T.Matrix4(),p=new V(),v=new V(),d=new V();
   const {position,normal}=g.attributes,positions=[],normals=[];
   for(let frame=0;frame<clip.frames;frame+=4){
    sampleJoints(bones,clip,frame,1,0);compose();
    carry.copy(bones[torso].matrix).invert().premultiply(rest);
    bones.forEach((j,i)=>j.skin.multiplyMatrices(carry,j.matrix).multiply(inverse[i]));
    const target=position.clone(),surface=normal.clone();
    for(let i=0;i<source.length;i++){
     p.fromArray(part,5*i);d.set(0,0,0);
     for(let k=source[i];k<source[i]+4;k++)if(weights[offset+k]){
      v.copy(p).applyMatrix4(bones[weights[k]].skin).sub(p);
      d.addScaledVector(v,weights[offset+k]/255)
     }
     v.fromBufferAttribute(position,i).addScaledVector(d,.79);
     target.setXYZ(i,v.x,v.y,v.z)
    }
    g.setAttribute('position',target);g.setAttribute('normal',surface);g.computeVertexNormals();
    positions.push(target);normals.push(surface)
   }
   g.setAttribute('position',position);g.setAttribute('normal',normal);
   g.morphAttributes.position=positions;g.morphAttributes.normal=normals;g.computeBoundingSphere()
  }
  mesh.updateMorphTargets();
  return mesh.morphTargetInfluences
 }
 // All three faces share the eye from Shadow DethI, set into the robe
 // or shell. The setting stays still as the eye tracks Link and blinks.
 function regalia(form,o){
  const first=form===1,final=form===3;
  const setting=b.setting=group(o,0,first?1.12:final?2.16:1.75,first?.87:final?1.11:.93);
  setting.rotation.x=-.8;
  setting.translateZ(first?.065:final?.61:.39);
  const size=first?.7:final?1.23:.86;
  setting.scale.setScalar(size);
  const lens=b.lens=group(setting);
  b.core=model('VaatiCore',lens,0,-.416,0,1.52,.83,.5);
  b.core.rotation.x=.18;
  const lid=b.lid=group(setting);
  trim(lens,[[0,-.27,.241],[0,-.15,.248],[0,.09,.25],[0,.23,.25]],
   [.034,.176,.173,.027],final?0xffbe24:0xa40b31,final?0x9b4510:0x670316);
  trim(lens,[[0,-.14,.42],[0,-.02,.428],[0,.12,.42]],[.018,.102,.016],0x100826,0x020108);
  trim(lens,[[-.081,.13,.397],[-.059,.09,.419],[-.051,.053,.452]],[.007,.054,.009],0xfffce5,0xa48458);
  // Taper the corners of the bezel into two sets of swept lashes.
  for(const sign of [-1,1]){
   const half=points=>points.map(([x,y,z])=>[x*sign,y,z]);
   for(const top of [-1,1]){
    trim(lid,half([[0,top*.407,.14],[.32,top*.36,.16],[.58,top*.23,.14],[.79,0,.1]]),[.068,.068,.064,.043])
   }
   if(!first){
    trim(setting,half([[.48,.29,.12],[.67,.51,.08],[.68,.7,.04]]),[.087,.071,.003]);
    trim(setting,half([[.69,-.12,.1],[.89,.01,-.02],[1.06,.31,-.13],[1.09,.55,-.21]]),[.05,.112,.067,.002]);
    if(final)trim(setting,half([[.45,-.35,.13],[.76,-.48,.01],[.85,-.65,-.05]]),[.085,.071,.004])
   }
  }
  if(first)return;
  // A convex crescent, with the smaller tips curving back toward the
  // forehead. Leave space above the crest for the two rear armour eyes.
  const crown=b.crown=group(setting,0,final?1.35:1.08,-.14);
  for(const sign of [-1,1]){
   trim(crown,[[0,0,0],[.38*sign,.05,0],[.68*sign,.2,-.01],[.82*sign,.43,-.03],[.77*sign,.7,-.02]],
    [.165,.165,.118,.074,.005]);
   trim(crown,[[.25*sign,.01,0],[.41*sign,-.22,.04],[.35*sign,-.35,.08],[.17*sign,-.41,.12]],[.071,.06,.044,.005])
  }
  if(!final)crown.scale.set(.81,.76,.81);
  trim(setting,[[0,.41,.13],[0,.57,.11],[0,.82,.055]],[.11,.124,.004]);
  trim(crown,[[0,-.08,.12],[0,-.22,.14],[0,-.36,.1]],[.005,.124,.005],0xef3023,0x781209)
 }
 function regent(o){
  b.robes=asset('Vaati',o,0,-.23,2.38,.83);
  // The head and hands retain the wizard rig. Replace the short tunic
  // with the floating, gold-edged split mantle of the first transformation.
  b.robes.getObjectByName('royal_mantle').visible=false;
  const a=b.robes.animation;
  b.arms=a.bones.slice(0,a.bones.findIndex(j=>j.name==='head'));
  b.shoulder=b.arms.findIndex(j=>j.name==='clavicle_L');
  decodeMotion(a.clips.shot);
  b.shell=trim(o,[[0,.08,0],[0,.18,0],[0,.46,0],[0,1.26,0],[0,1.69,0],[0,1.94,0],[0,2.26,0]],
   [.84,1.02,1.03,.82,.73,.47,.02],0x241544,0x0b051e);
  b.shell.scale.z=.82;
  trim(o,[[-.76,.165,.49],[-.47,.135,.71],[0,.12,.82],[.47,.135,.71],[.76,.165,.49]],.046);
  b.seal=trim(o,[[0,.19,.845],[0,.39,.87],[0,1.12,1.02],[0,1.61,.71]],[.022,.076,.073,.024]);
  b.charge=spellArt('magic');o.add(b.charge);b.charge.visible=false;
  for(const sign of [-1,1]){
   const hem=points=>points.map(([x,y,z])=>[x*sign,y,z]);
   trim(o,hem([[.47,2.84,.06],[.77,3.04,.02],[.89,3.29,-.02],[.85,3.57,-.06],[.72,3.78,0]]),[.112,.163,.104,.067,.004]);
   const panel=trim(o,hem([[.38,1.82,.33],[.52,1.53,.5],[.58,1.15,.58],[.72,.42,.55],[.75,.15,.54]]),
    [.098,.155,.132,.18,.12],0xbf1731,0x3a0513);
   panel.scale.z=1.1;
   trim(o,hem([[.33,1.82,.52],[.42,1.45,.64],[.55,.56,.76],[.59,.18,.72]]),[.058,.048,.042,.063]);
   trim(o,hem([[.28,1.75,.47],[.64,1.63,.43],[.92,1.7,.3],[1.04,1.92,.22]]),[.081,.17,.086,.004]);
   trim(o,hem([[.45,.17,.71],[.86,.13,.51],[1.13,.28,.21],[1.23,.56,.09]]),[.05,.136,.075,.003])
  }
 }
 function build(form){
  const o=b.body=group(active);o.name=['','Vaati Reborn','Vaati Transfigured','Vaati’s Wrath'][form];
  const size=form===1?2.16:form===2?2.48:3.37;
  b.wings=[];b.hands=[];
  if(form===1)regent(o);
  else b.shell=model('VaatiShadow',o,0,0,0,size,size*.94,size*.89);
  regalia(form,o);
  if(form===3)for(let i=0;i<2;i++){
   const sign=i?1:-1,pivot=group(o,sign*1.26,1.63,-.26);
   const wing=model('VaatiWing'+i,pivot,sign*1.16,-.33,0,2.45,1.63,.8);
   wing.rotation.x=-1.24;paint(wing,0x7966bd,0x1e0f47);
   b.wings.push({pivot,wing,sign,targets:wingCycle(wing)});
   b.hands.push(buildArm(i))
  }
  b.orbs=Array.from({length:form===2?8:4},()=>eye(o,form===2?.88:.81));
  b.shade=shadow(o,0,0,size*1.09)
 }
 // Matching light on the Minish stone and the open ends of the arms.
 // Keep the rim level, independent of the claw's roll and the stone's scale.
 function openingLight(parent,r){
  const o=group(parent);
  o.rim=trim(o,Array.from({length:17},(_,i)=>[r*cos(i*pi/8),0,r*sin(i*pi/8)]),
   .059,0x88ffcd,0x45ffbc);
  o.rim.castShadow=false;
  o.sparks=Array.from({length:5},()=>{
   const spark=portalChamber.glow(o,0xafffe5,.78);
   b.materials.push(spark.material);return spark
  });
  o.pulse=t=>{
   o.rim.scale.setScalar(1+.055*sin(t*.09));
   o.sparks.forEach((p,i)=>{
    const a=2*pi*i/5+t*.037,f=(t/48+i/5)%1;
    p.position.set(r*cos(a),.04+f*(.65+r),r*sin(a));
    p.material.opacity=sin(pi*f)
   })
  };
  o.visible=false;return o
 }
 function buildArm(i){
  const root=group(active),claw=root.claw=group(root);
  root.name=i?'Wrath right arm':'Wrath left arm';
  root.joints=V3.size[i].slice(0,4).map((_,j)=>{
   const key='VaatiArm'+j,q=model(key,j===3?claw:root,0,0,0,j===3?1.57:1,.84-j*.045,1.12-j*.05);
   // The split Shadow DethI meshes have their origins at the floor.
   // Rotate about the centre of each segment instead.
   q.children[0].position.y=-cache[key].size.y*.46;
   return q
  });
  // The gold hooks roll with the palm. Its cuff frames the hollow under
  // the overturned hand, centred on the Minish transfer.
  // Keep the arm finish separate when the body fades over the portal.
  const gold=0xffc239,glow=0x743002;
  for(const s of [-1,0,1]){
   const reach=s?.87:1.04;
   trim(claw,[[s*.34,.07,.18],[s*.43,.20,reach*.60],
    [s*.45,.09,reach*.91],[s*.38,-.29,reach]],[.17,.155,.105,.009],gold,glow)
  }
  root.cuff=trim(claw,Array.from({length:10},(_,k)=>{
   const t=k*2*pi/9;return [.54*cos(t),.36*sin(t),0]
  }),.115,gold,glow);
  root.mark=model('ShrinePool',root,0,0,0,.87,.07,.87);
  root.mouth=openingLight(root,.41);
  warpPool(root.mouth,0,0,.92,.07,.92,-.085,0x110627,0x0a0015);
  root.visible=!!s.body.started;
  return root
 }
 function armArt(m,i){
  const a=m.hands[i],hand=b.hands[i],side=i?1:-1;
  hand.visible=!!(m.arms&(1<<i));
  if(!hand.visible)return;
  const turned=m.flipped[i]>0,hidden=buried(a),warn=!turned&&a.mode==='warn';
  const roll=turned?clamp((900-m.flipped[i])/16,0,1):0;
  const dive=!turned&&a.mode==='dive'?a.time/30:0,slam=a.mode==='strike'&&!turned;
  const lift=warn?sin(a.time*pi/72):slam?Math.max(0,1-(a.time/10)**2):0;
  const wave=sin(m.age*.075+i*pi),x=a.x/16,z=a.y/16,claw=hand.claw;
  const yaw=Math.atan2((a.x-m.x)*.006,1)*(1-roll);
  const h=.40+lift*1.36+(turned?.48*sin(pi*roll):slam?0:.075*(1+wave))-dive*1.52;
  claw.visible=turned||exposedHand(a);
  claw.position.set(x,h,z);
  claw.rotation.set(-lift*.56+dive*.86,yaw,side*pi*roll,'YXZ');
  const opening=turned&&roll>.72;
  hand.cuff.position.set(0,opening?-.42:0,opening?.125:-.43);
  hand.cuff.rotation.x=opening?pi/2:0;
  hand.cuff.scale.set(1,opening?1.5:1,1);
  hand.mouth.visible=opening;
  if(opening){
   hand.mouth.position.set(x,palmHeight,palmY(a)/16);
   hand.mouth.pulse(b.age)
  }
  hand.mark.visible=hidden&&a.time>30;
  if(hand.mark.visible){
   hand.mark.position.set(x,.09,z);
   hand.mark.rotation.y=m.age*.12;
   paint(hand.mark,0xffa718,0xa54407)
  }
  if(hidden){
   for(const q of hand.joints)q.visible=false;
   return
  }
  // The overturned arm stays planted while the body walks away. Fold
  // its joints into the floor behind the wrist as the palm turns over.
  const planted=a.mode==='strike'&&a.surfaced?1:roll;
  const wx=x-.44*sin(yaw),wz=z-.44*cos(yaw),wy=h-.23*lift;
  const sx=(m.x/16+side*1.12)*(1-planted)+(wx-side*1.2)*planted;
  const sy=(1.22+b.body.position.y)*(1-planted)-.42*planted;
  const sz=(m.y/16+.12)*(1-planted)+(wz-.8)*planted;
  const cx=(sx+wx)*.5+side*(1.12+.17*wave),cz=sz+(wz-sz)*.12-.46;
  const cy=1.13+.26*wave+lift*1.22-dive*2.7;
  let u=sx,v=sy,w=sz;
  for(let j=0;j<4;j++){
   const q=hand.joints[j];
   if(j<3){
    const t=(j+1)/3,l=1-t;
    const nx=l*l*sx+2*l*t*cx+t*t*wx,ny=l*l*sy+2*l*t*cy+t*t*wy,nz=l*l*sz+2*l*t*cz+t*t*wz;
    const dx=nx-u,dy=ny-v,dz=nz-w;
    q.visible=dive<1-j*.12;
    q.position.set((u+nx)/2,(v+ny)/2,(w+nz)/2);
    q.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(dy,hypot(dx,dz)),'YXZ');
    q.scale.x=(hypot(dx,dy,dz)+.49)/cache['VaatiArm'+j].size.x;
    u=nx;v=ny;w=nz
   }else q.visible=true;
   paint(q,turned?0x9871d2:0x302454,warn||dive?0xff4711:turned?0x45145a:0x0b0925);
   if(warn)q.children[0].material.emissive.multiplyScalar(.16+.84*Math.max(0,1-abs(a.time/9-j)/1.44))
  }
 }
 function render(m){
  if(inside(room)){
   const inner=m.inner;
   if(!inner)return;
   for(const [i,p] of inner.eyes.entries()){
    const o=b.orbs[i];o.visible=!inner.won;o.position.set(p.x/16,.51-V3.hover[(m.age>>3)&7]/16,p.y/16);
    const dir=(Math.round(Math.atan2(X()-p.x,p.y-Y())*8/pi)+16)%16;
    o.rotation.y=i?0:(9-V3.pupil[dir][0])*.13;
    o.rotation.z=.09*sin(m.age*.05+i);
    const real=!i&&light();
    focusEye(o,real?0xff3932:0x514167,real?m.hit?0xdc3000:0x6a0110:0x0d0620,true);
    if(real)o.scale.setScalar(1.13+.055*cos(m.age*.14))
   }
   return
  }
  const f=m.form,root=b.body;
  if(!root)return;
  if(f===2&&m.shock&&!m.exploding){
   const arc=b.shock??=spellArt('electric');
   arc.visible=true;arc.position.copy(hero.position);arc.position.y+=.73;
   arc.rotation.set(-.8,0,m.shock*.31);arc.scale.setScalar(1.33+.18*sin(m.shock))
  }else if(b.shock)b.shock.visible=false;
  if(m.started&&!m.exploding)root.visible=!m.hidden;
  if(f===3&&m.started){
   // Only fade Wrath when he covers Link or an open palm. Using the
   // upper-left stone leaves the boss and the attack lanes visible.
   const covered=(x,y)=>abs(x-m.x)<34&&y<=m.y&&y>m.y-68;
   const front=!m.dead&&!m.exploding&&(covered(X(),Y())||covered(portalStone.x,portalStone.y)||
    m.hands.some((a,i)=>m.flipped[i]&&covered(a.x,palmY(a))));
   b.stoneLight.visible=!m.dead&&!portalFilm.state&&(tiny||m.flipped.some(Boolean)||atStone());
   if(b.stoneLight.visible)b.stoneLight.pulse(b.age);
   if(b.front!==front){
    b.front=front;b.shade.visible=!front;
    root.traverse(p=>{
     if(p.isMesh&&b.materials.includes(p.material)){
      const wing=b.wings.some(w=>w.wing===p.parent);
      const opacity=wing ? .72 : p.parent===b.shell ? .32 : .13;
      p.castShadow=!front;
      p.material.transparent=front;p.material.opacity=front?opacity:1;p.material.needsUpdate=true
     }
    })
   }
  }
  const rise=m.recover?clamp((180-m.recover)/60,0,1):1;
  const h=f===3?-.0625*V3.bob[(m.age>>4)&7]:.27+sin(m.age*.05)*.08+(m.lift||0)/16;
  root.position.set(m.x/16,m.stun?.045:.045+(h-.045)*rise,m.y/16);
  b.shade.position.y=.036-root.position.y;
  const open=f===1?!m.guards.length&&!m.guardsLocked:!!m.stun;
  const charging=f===1?m.chargingMagic||m.chargingLaser:f===2?m.motion==='charge'||m.barrage>0:!!(m.volleyCharge||m.sparkCharge);
  if(f===1){
   if(m.started&&!m.exploding){
    if(open)root.position.x+=V1.shake[m.age&3]/16;
    const scale=m.warpScale??1;
    root.scale.set(Math.max(.02,scale),1+.1*(1-scale),Math.max(.02,scale))
   }
   // Keep the head seated in the high collar. Use the original upper
   // limb tracks for casting without lifting the wizard out of the robe.
   const a=b.robes.animation,cast=charging||m.castingFire||m.shots.some(p=>p.lane);
   a.frame=m.age%a.clip.frames;sampleBones(a,a.frame,1);
   if(cast){
    const time=m.move==='laser'?32:Math.min(32,(m.timer||0)*.95);
    sampleJoints(b.arms,a.clips.shot,time,Math.min(.9,time/10),b.shoulder)
   }
   b.charge.visible=!!m.chargingMagic;
   if(b.charge.visible){
    b.charge.position.set(0,1.37,1.21);
    b.charge.rotation.set(-.8,0,m.age*.1);
    b.charge.scale.setScalar(.32+1.23*m.timer/112+.055*sin(m.age*.5))
   }
   b.shell.material.emissive.setHex(m.hit?0xa82307:charging?0x410a48:0x0b051e)
  }else{
   paint(b.shell,f===2?0x312c79:0x211948,m.hit?0xb92905:charging?0x22124c:0x090521);
   b.crown.rotation.z=(m.hit?.086:.028)*sin(m.age*(m.hit?.94:.05));
   for(const w of b.wings){
    const t=(m.age*.145)%w.targets.length,i=Math.floor(t);
    w.targets.fill(0);w.targets[i]=1-(t-i);w.targets[(i+1)%w.targets.length]=t-i;
    w.pivot.rotation.z=w.sign*(open?-.32:.14+.12*cos(m.age*.13))
   }
  }
  const pulse=.5+.5*cos(m.age*.21);
  const flashHit=m.hit>0||m.exploding;
  paint(b.core,flashHit?0xffeed6:open?0xffdd97:0xff332b,flashHit?0xff490a:open?0x981504:0x500410);
  b.lens.rotation.y=clamp((X()-m.x)/190,-.28,.28);
  b.lens.scale.y=open?1+.08*pulse:.88;
  b.lid.scale.y=open?1.07:.95;
  if(f===1){
   b.seal.visible=!open;
   b.setting.visible=open
  }
  for(const [i,o] of b.orbs.entries()){
   const p=f===1?m.guards[i]:f===2?eyeOffset(i):(m.arms?V3.fold:V3.eyes)[i];
   const bit=1<<i;
   o.visible=!!p&&!m.stun&&!m.exploding&&!(f===3&&(m.eyes&bit||m.recover>120));
   if(f===1&&m.ring&&!m.ring.x&&!m.ring.y)o.visible=false;
   if(f===2&&eyesClosed(m))o.visible=false;
   if(!o.visible)continue;
   const [x,y]=f===1?[p.x-m.x,p.y-m.y]:p;
   // Raise the rear arc over the silhouette at the 47° camera. Keep
   // the scripted ground coordinates and the firing lanes untouched.
   const altitude=f===1?.72+clamp(-y*.059,0,1.56):f===2?1.32-y/43:.62-V3.float[i*8+((m.age>>4)&7)]/16;
   o.position.set(x/16,altitude,y/16+(f===3?1.11:0));
   let color=0xff4b2d,tint=0x840d04,show=true;
   if(f===1){
    if(p.dark){color=0x260d61;tint=0x0c0133;show=false}
    if(m.chargingLaser)tint=m.age&4?0xf34033:0xff9a22;
    if(m.chargingMagic)tint=0x7311b5;
    if(p.hit){color=0xffeed6;tint=0xff490a}
   }else if(f===2){
    if(m.eyeTimers?.[i]>44){color=0xffcf52;tint=0xc0780c;show=false}
    else if(!(bit&m.revealed)){color=0x3945ae;tint=0x0a124a;show=false}
    else if(!(bit&m.mask)){color=0x36c8ff;tint=0x07549a;show=false}
    else if(bit&m.touched)tint=0xffcf52
   }else if(m.arms){
    color=0x4a3da8;tint=0x170942;show=false
   }else if(m.volleyCharge){
    const t=clamp(1-m.volleyCharge/100,0,1);
    color=t>.55?0x9ffaff:0xff9f40;tint=t>.55?0x38beff:0xf4610a
   }
   const focus=f===1?charging:f===2?show:!!m.volleyCharge;
   o.scale.copy(o.userData.openScale);
   if(focus)o.scale.multiplyScalar(1.05+.096*cos(m.age*.19));
   if(f===3&&m.arms)o.scale.multiplyScalar(.82);
   o.rotation.z=.095*sin(.068*m.age+.74*i);
   focusEye(o,color,tint,show,f===1&&p.dark)
  }
  if(f===3&&m.started)for(let i=0;i<2;i++)armArt(m,i)
 }
 // Share the geometry and materials for each spell across repeated
 // volleys. The scene keeps a separate transform for each live shot.
 function spellArt(type){
  b.spells??=new Map();
  if(!b.spells.has(type)){
   const template=new T.Group();
   if(type==='laser'){
    trim(template,[[0,.11,0],[0,.11,1]],.255,0xe52343,0xb50123);
    trim(template,[[0,.32,0],[0,.32,1]],.116,0xffffbf,0xffcb55);
    trim(template,[[0,0,0],[0,1,0]],.152,0xff7048,0xf5451b)
   }else if(type==='patch'){
    shrineModel('ShrinePool',template,0,0,1.02,.08,1.02,.1,0,0x542169,0x300335);
    for(const side of [-1,1]){
     const shard=shrineModel('ObjBlueQuartz',template,side*.17,side*.08,.55,.7,.52,.16,side*.64,0x8932d6,0x420978);
     shard.rotation.z=-side*.44
    }
   }else{
    const magic=type==='magic',flame=type==='fire',back=type==='return',volley=type==='tennis'||back;
    const c=magic?0x7523b7:flame?0xff5809:back?0xffce36:volley?0x1497ff:0x754dff;
    const halo=magic?0x600088:flame?0xed2500:back?0xee8506:volley?0x168ef2:0x4227bb;
    const orb=model('GyorgEye',template,0,-.32,0,.64,.64,.64);
    orb.children[0].material.map=null;paint(orb,c,halo);
    const spark=model('GyorgEye',template,0,-.175,.185,.39,.39,.39);
    spark.children[0].material.map=null;
    paint(spark,magic?0x180629:0xfffbe3,magic?0x13001a:0xc2ecff);
    if(flame){
     trim(template,[[0,0,0],[.09,.36,0],[-.07,.63,0],[.08,.82,0]],[.32,.22,.11,.008],c,halo)
    }else if(volley){
     for(const side of [-1,1]){
      trim(template,[[.25*side,0,0],[.24*side,.31,-.04],[.08*side,.83,-.08]],[.062,.081,.002],c,halo)
     }
    }else{
     const path=Array.from({length:13},(_,i)=>{
      const r=magic?.44:i%2?.54:.38;
      return [cos(i*pi/6)*r,sin(i*pi/6)*r,.08*cos(i*pi/3)]
     });
     trim(template,path,.035,magic?0xd467fe:0x80e5ff,magic?0x7d126e:0x208ede)
    }
   }
   b.spells.set(type,template)
  }
  const o=b.spells.get(type).clone();
  active.add(o);return o
 }
 function projectiles(m){
  for(const [p,o] of b.shots)if(!m.shots.includes(p)&&!m.patches?.includes(p)){
   o.removeFromParent();b.shots.delete(p)
  }
  for(const p of m.patches||[])if(!b.shots.has(p)){
   const o=spellArt('patch');o.position.set(p.x/16,0,p.y/16);b.shots.set(p,o)
  }
  for(const p of m.shots){
   let o=b.shots.get(p);
   if(p.type==='laser'&&p.lane){
    if(!o){o=spellArt('laser');b.shots.set(p,o)}
    const warn=p.lead>0,emitter=b.orbs[m.guards.findIndex(e=>e.i===p.i)];
    const stem=o.children[2],height=warn?.36:1;
    o.position.set(p.x/16,.06,p.y/16);
    o.children[1].visible=!warn;
    o.scale.set(warn?.23+.14*sin(m.age*.55):1+.08*sin(m.age*.55),height,Math.max(.01,212-p.y)/16);
    stem.scale.set(1,((emitter?.position.y||0)+b.body.position.y)/height,o.scale.x/o.scale.z);
    continue
   }
   if(p.type==='rock'||p.type==='pool'){
    if(!o){
     o=group(active,p.x/16,0,p.y/16);b.shots.set(p,o);
     o.mark=shadow(o,0,0,.94);o.mark.position.y=.12;
     o.model=asset(p.type==='rock'?'ObjFallingRock':'ShrinePool',o,0,0,p.type==='rock'?1.02:-.74,.19);
     if(p.type==='pool')for(const q of o.model.children)if(q.isMesh)shrineTint(q,0x571378,0x4b0438)
    }
    o.position.set(p.x/16,0,p.y/16);
    o.model.position.y=(p.alt||0)/16+.11;o.model.rotation.y=b.age*.14;
    continue
   }
   const type=p.reflected?'return':p.type;
   if(!o||o.name!==type){
    o?.removeFromParent();o=spellArt(type);o.name=type;b.shots.set(p,o)
   }
   const spin=type==='magic'||type==='electric';
   o.position.set(p.x/16,.43+(p.alt||0)/16,p.y/16);
   o.rotation.set(-.8,0,spin?m.age*.145:p.reflected?pi:0);
   o.scale.setScalar((type==='magic'?1.54:1)+.07*sin(m.age*.32));
   if(p.bound){
    o.position.y=.79;o.scale.setScalar(2.4+.28*sin(m.age*.46))
   }
  }
 }
 function animate(dt){
  if(!s||b.expired)return;
  b.age+=60*dt;
  const m=s.body;
  if(!m||room===PLAZA||s.returned&&room===FIRST)return;
  if(m.started||room!==LAST)render(m);
  projectiles(m)
 }

 function injured(amount=1,duration=1.5,extra=0){
  if(grounded()&&!hurt&&!sequence&&!rolling&&!busy()){
   roadHurt(amount,duration,extra);if(hurt)sanctuary.dispel()
  }
 }
 function hit(m,amount,invulnerability=m.form===2?14:12){
  if(m.hit||m.dead)return;
  m.hit=invulnerability;m.damage+=amount;sound('block');effect(m.x,m.y,.42);
  if(m.form===2){secondHit(m);return}
  if(m.form===1&&!m.vulnerable)m.vulnerable=72;
  if(m.form===3){
   // VaatiWrath.unk_84 counts three separate eight-HP knockdowns.
   if(m.damage>=8){
    m.phase=(m.phase??0)+1;
    if(m.phase>=3)m.dead=true;
    else{m.stun=m.damage=0;m.recover=180;save()}
   }
   return
  }
  if(255-m.damage>=V1.limits[m.phase])return;
  m.phase++;
  if(m.phase===3){m.dead=true;return}
  m.damage=0;recoverGuard(m,true);flash=.21;save()
 }
 function recoverGuard(m,advanced){
  // The first core strike starts the damage window. The 192 ticks are
  // the closed-eye recovery AFTER that window, not a deadline to hit it.
  m.move='recover';m.guardsLocked=true;m.timer=m.vulnerable=0;
  m.castDelay=advanced?32:20;
  m.castingFire=m.chargingLaser=m.chargingMagic=false
 }
 // USA hit types 0x2B / 0x30. An unshielded eye breaks when its
 // health is below 0xFD. A second arrow can finish a wounded eye.
 function rebornStrike(m,within,kind){
  if(m.guardsLocked||m.dead||tiny)return false;
  const bomb=kind==='bomb',arrow=kind==='arrow'||kind==='light';
  const power=n=>bomb?n:townRent.attack(n);
  if(!m.guards.length){
   if(!within(m.x,m.y,6,8))return false;
   hit(m,power(kind==='spin'?8:kind==='arrow'?2:4),bomb?24:12);
   return true
  }
  let touched=false;
  m.guards=m.guards.filter(p=>{
   if(arrow&&touched||!within(p.x,p.y,0,p.i))return true;
   touched=true;
   if(p.dark||p.hit)return true;
   p.hit=12;p.damage=(p.damage||0)+power(bomb?1:arrow?2:kind==='spin'?8:4);
   effect(p.x,p.y);sound('block');
   return p.damage<3
  });
  return touched
 }
 function renewGuard(m,returning=false){
  m.guards=Array.from({length:m.phase?4:2},(_,i)=>({x:m.x,y:m.y,i,dark:m.phase===2,suction:0}));
  m.vulnerable=m.timer=0;m.guardsLocked=returning;
  m.move=returning?'renew':'drift';
  if(!returning){m.pattern=1;m.driftTicks=80;m.direction=pick([-1,1])}
  resetRing(m,returning?0:48);
  orbit(m)
 }
 // VaatiBall. Save one rotating spoke. The other eyes repeat its motion
 // with the direction offsets from 0xD1628, leaving gaps for slain eyes.
 const guardAngles=[[16],[8,24],[0,11,21],[16,24,0,8]];
 function resetRing(m,radius){
  m.ring={x:radius,y:0,dir:8,turn:1,speed:5};
  m.slots=m.guards.length
 }
 function moveRing(r,speed=r.speed){
  const a=r.dir*pi/16;
  r.x+=cos(a)*speed;r.y+=sin(a)*speed
 }
 function orbit(m){
  const r=m.ring;
  for(const a of m.guards){
   const t=(guardAngles[m.slots-1][a.i]-8)*pi/16;
   a.x=m.x+r.x*cos(t)-r.y*sin(t);a.y=m.y-16+r.x*sin(t)+r.y*cos(t)
  }
 }
 // sub_08044B04. The eyes are still vulnerable during the orbit, the
 // outward feint and the return rush. Only lock once they reach Vaati.
 function gatherRing(r,t){
  if(r.rush!=null){
   const n=++r.rush;
   if(n>16&&n<=32)moveRing(r,n<=20||n>28?2.5:5);
   if(n>48){
    r.dir=Math.round(Math.atan2(r.y,r.x)*16/pi);
    moveRing(r,n<=52?-2.5:-5);
    if(hypot(r.x,r.y)<=12)return true
   }
   return false
  }
  moveRing(r);
  if(--r.turn===0){
   r.dir=(r.dir+1)&31;
   r.turn=r.slow===3?6:r.slow?4:2;
   if(r.slow===3&&++r.arcs===48){
    r.rush=0;r.dir=Math.round(Math.atan2(r.y,r.x)*16/pi)
   }
  }
  if((r.slow||0)<3&&t-(r.last||0)>=32&&r.turn===2){
   r.last=t;r.slow=(r.slow||0)+1;r.speed=2.5;
   if(r.slow===3){r.turn=4;r.arcs=0}
  }
  return false
 }
 // The visible rim sits three pixels below its table position. Its
 // collision child sits one pixel higher (sub_08045A00 / sub_08045A28).
 function eyeOffset(i){
  const [x,y]=V2.eyes[i];
  return [x,y+3]
 }
 // The HUD runs after render(). Follow the visible rim through a jump
 // or a raised rear orbit without changing the combat coordinates.
 function guideHeight(x,y){
  if((room!==FIRST&&room!==SECOND)||!b?.body?.visible)return;
  const m=s.body,match=p=>p.x===x&&p.y===y;
  if(room===FIRST){
   const spell=b.shots.get(m.shots.find(p=>p.type==='magic'&&match(p)));
   if(spell)return spell.position.y+.48*spell.scale.y;
   if(m.guardsLocked)return
  }
  const i=room===FIRST?m.guards.findIndex(match):V2.eyes.findIndex((_,n)=>{
   const [u,v]=eyeOffset(n);
   return m.x+u===x&&m.y+v===y
  });
  const o=b.orbs[i];
  if(o?.visible)return b.body.position.y+o.position.y+.55*o.scale.y
 }
 function eyesClosed(m){
  return !!(m.stun||m.eyeDelay)||['intro','fall','recoil','rise','reset'].includes(m.motion)
 }
 function redReady(m){
  return (m.revealed&m.mask)===m.mask&&!m.eyeTimers?.some((t,i)=>t&&(m.mask&(1<<i)))
 }
 function renewEyes(m){
  m.mask=m.phase?pick(V2.masks.filter(n=>n!==m.mask)):0xf0;
  m.revealed=m.touched=m.window=m.stun=m.waypoint=0;
  m.eyeTimers=Array(8).fill(0);
  m.barrage=m.volley=m.lift=0;m.rocks=false;
  m.motion='reset';m.motionTicks=16
 }
 function fire(m,x,y,type,angle=0,speed=1.65,i=0){
  let a=type==='tennis'?0:Math.atan2(X()-x,Y()-y)+angle;
  if(type==='magic')a=Math.round(a*16/pi)*pi/16;
  m.shots.push({x,y,vx:sin(a)*speed,vy:cos(a)*speed,type,i,life:300})
 }
 function sucked(p){
  if(!gust.active)return false;
  const x=p.x-X(),y=p.y-Y(),a=hero.rotation.y;
  return hypot(x,y)<92&&x*sin(a)+y*cos(a)>hypot(x,y)*.62
 }
 // v1DarkMagicProjectile.c, action 2. Count at most one new press per
 // simulation frame. Raw repeats and held directions do not free Link.
 const busy=()=>!!b?.binding;
 const shocked=()=>room===SECOND&&!!s?.body?.shock;
 function struggle(k){
  if(shocked())return true;
  if(!busy())return false;
  if(!k||['a','s','w','d','arrowup','arrowdown','arrowleft','arrowright','e','enter','x',' '].includes(k))b.pressed=true;
  return true
 }
 function bind(p){
  p.bound=true;p.elapsed=p.effort=0;p.x=X();p.y=Y();
  b.binding=p;b.pressed=false;
  dest=null;keys={};holding=false;blocking=slash=0;
  cancelGust();roadItems.cancel();sanctuary.dispel();cue(hero,'dmg_b');
  sky.objective(false)
 }
 function held(p){
  p.x=X();p.y=Y();
  if(b.pressed){p.effort+=1+Math.floor(gameRandom()*2);b.pressed=false}
  if(++p.elapsed>=60&&p.elapsed%30===0)roadHurt(0,8/60,.5);
  if(--p.life>0&&p.effort<49&&hp>0)return;
  p.life=0;p.bound=false;b.binding=null;
  if(hp>0){hurt=16/60;effect(p.x,p.y,.65);release(hero);sky.objective(false)}
 }
 // V2Projectile_OnCollision charges a second, unguarded amount after
 // contact. Pulling electricity into the jar applies only the latter.
 function zap(m,p,jar){
  p.life=0;effect(p.x,p.y,.35);
  if(hurt||rolling||!grounded()||sequence)return;
  injured(jar?0:.5,(jar?124:90)/60,jar?.25:.5);
  if(!hurt||hp<=0)return;
  m.shock=60;dest=null;keys={};holding=false;blocking=slash=0;
  cancelGust()
 }
 function boomerang(pos){
  if(room!==FIRST&&room!==SECOND)return false;
  const p=s?.body?.shots.find(p=>p.life&&(p.type==='electric'||p.type==='fire')&&
   boomerangContact(pos,{x:p.x/16,z:p.y/16}));
  if(!p)return false;
  p.life=0;effect(p.x,p.y,.38);sound('block');return true
 }
 function shots(m){
  for(const p of m.shots){
   if(!p.life)continue;
   if(p.bound){held(p);continue}
   if(p.type==='laser'&&p.lane){
    const eye=m.guards.find(e=>e.i===p.i);
    if(!eye){p.life=0;continue}
    p.x=eye.x;p.y=eye.y+4;
    if(p.lead>0){p.lead--;p.life--;continue}
    if(abs(X()-p.x)<=5&&Y()>=p.y-4&&Y()<=212)injured(1,16/60);
    p.life--;continue
   }
   if(p.type==='fire'&&p.flight!==undefined){
    if(p.flight>0){
     p.x+=p.vx;p.y+=p.vy;
     p.alt=Math.max(0,p.alt-(p.fall??p.alt/p.flight));p.flight--
    }
    const d=near(p.x,p.y);
    if(d<16&&guardIncoming(p.x-X(),p.y-Y())){
     p.life=0;effect(p.x,p.y,.35)
    }else if(d<8&&grounded()&&!hurt&&!sequence&&!rolling&&!busy()){
     injured(.5,30/60,.5);p.life=0
    }else p.life--;
    continue
   }
   if(p.type==='rock'){
    p.alt-=p.velocity;p.velocity+=V2.projectile.gravity;
    if(p.alt<=0){
     if(abs(p.x-X())<=12&&abs(p.y-Y())<=12)injured(.25,12/60,.25);
     burst('chip',p.x/16,.27,p.y/16,.9);sound('crack');p.life=0
    }
    continue
   }
   if(p.type==='pool'){
    // V2Projectile moves on its last flight tick. The landing animation
    // writes the upper tile on frame 12 and finishes on frame 20.
    if(!p.landed){
     secondMove(p,p.vx,p.vy,-3,5,3);
     if(!--p.life){p.landed=true;p.life=20}
    }
    if(abs(p.x-X())<=12&&abs(p.y-Y())<=12&&grounded()&&!hurt&&!rolling){p.life=0;injured(.25,12/60,.25);continue}
    if(p.landed&&--p.life===8){
     const index=Math.floor(p.x/16)+W*Math.floor(p.y/16);
     const change=V2.projectile.tiles.find(([from])=>from===b.top[index]);
     if(change){
      const [from,to]=change;b.top[index]=to;
      m.patches.push({index,x:(index%W)*16+8,y:Math.floor(index/W)*16+8,from,to})
     }
    }
    continue
   }
   if(m.form===2&&p.type==='electric'){
    const d=near(p.x,p.y);
    if(sucked(p)){
     p.x+=(X()-p.x)*Math.min(1,4/d);
     p.y+=(Y()-p.y)*Math.min(1,4/d);
     if(d<=9)zap(m,p,true);
     continue
    }
    if(d<16&&dungeon.road.mirrorShield&&guardIncoming(p.x-X(),p.y-Y())){
     p.life=0;effect(p.x,p.y,.35);continue
    }
    p.x+=p.vx;p.y+=p.vy;
    if(p.x<0||p.y<0||p.x>=W*16||p.y>=H*16)p.life=0;
    else if(abs(p.x-X())<=12&&abs(p.y-Y())<=12&&grounded()&&!hurt&&!rolling)zap(m,p,false);
    continue
   }
   if(p.type==='magic'){
    if(sucked(p)){p.life=0;effect(p.x,p.y,.37);continue}
    if((p.life&3)===1){
     const a=Math.round(Math.atan2(p.vx,p.vy)*16/pi);
     const delta=(Math.round(Math.atan2(X()-p.x,Y()-p.y)*16/pi)-a)&31;
     const turn=(a+(delta>16?-1:delta?1:0))*pi/16;
     p.vx=sin(turn);p.vy=cos(turn)
    }
   }
   p.x+=p.vx;p.y+=p.vy;
   if(p.x<0||p.y<0||p.y>240||p.x>W*16||--p.life<=0){p.life=0;continue}
   if(p.reflected){
    const target=m.y+V3.eyes[p.i][1];
    if(p.y<=target){
     p.life=0;
     if(abs(p.x-(m.x+V3.eyes[p.i][0]))<10){
      m.eyes|=1<<p.i;effect(p.x,p.y,.37);sound('block');
      // The first missing eye reopens in 60 ticks unless all four fell.
      m.volleyTime=Math.min(m.volleyTime??120,60);
      if(m.eyes===15){
       m.volleyTime=0;m.stun=240;m.damage=0;sanctuary.dispel();flash=.31;save()
      }
     }
    }
    continue
   }
   if(near(p.x,p.y)<(p.type==='magic'?12:8)){
    if(p.type==='magic'&&!busy()&&!hurt&&!rolling&&grounded())bind(p);
    else{injured();p.life=0}
   }
  }
  m.shots=m.shots.filter(p=>p.life>0)
 }
 function firstTick(m){
  if(busy())return;
  function change(move){m.move=move;m.timer=0}
  // VaatiRebornEnemy uses independent counters for movement (six slots)
  // and attacks (four or five). Keep both in the saved encounter.
  function schedule(){
   const i=m.pattern;m.pattern=(i+1)%6;
   m.warps=0;m.driftTicks=1;
   if(!(i&1)){
    if(!m.phase)m.driftTicks=80;
    else if(!i)m.warps=1;
    else if(m.phase===1){
     if(gameRandom()<.5)m.driftTicks=80;
     else if(i===4)m.warps=1
    }else if(i===2)m.warps=gameRandom()<3/16?0:1;
    else if(gameRandom()>=10/32)m.warps=pick([2,3])
   }
   if(m.warps)m.driftTicks=16;
   else if(!m.phase&&!m.guards.length){m.driftTicks=80;m.direction=0}
   else m.direction=pick([-1,1]);
   change('drift')
  }
  // The h136_6 enemy record (0xEBB34) sets home=(80,56),
  // range=(18,16) in eight-pixel units. Turn inward beyond the home
  // rectangle and suppress further boundary checks for 16 ticks.
  function slide(){
   if(!m.direction)return;
   if(!m.turnDelay&&(m.x<80||m.x>=225||m.y<56||m.y>=185)){
    m.direction=m.x<152?1:-1;m.turnDelay=16
   }
   m.x+=m.direction*160/256
  }
  function attack(){
   const i=m.seq;m.seq=(i+1)%(m.phase?5:4);
   if(!m.phase)change(i&1?'gather':'fire');
   else if(m.phase===1)change(i&1?'gather':i===4&&gameRandom()<.5?'fire':'aim');
   else change(gameRandom()<[0,6/32,22/32,0,1][i]?'fire':'aim')
  }
  function lasers(lead){
   const life=64+Math.floor(gameRandom()*64);
   for(const e of m.guards)m.shots.push({x:e.x,y:e.y+4,type:'laser',lane:true,life,lead,i:e.i});
   sound('portalSpell')
  }
  // Adopt old checkpoints without replacing surviving eyes or live spells.
  if(!m.move){
   m.pattern=1;m.driftTicks=80;m.direction=1;m.seq=0;
   change(m.shots.some(p=>p.type==='magic')?'holding':m.shots.some(p=>p.lane)?'laser':m.chargingLaser?'aim':'drift')
  }
  if(!m.ring){
   resetRing(m,48);
   m.slots=m.phase?4:2;
   if(m.move==='open'&&!m.vulnerable)schedule()
  }
  if(m.guards.length>m.slots)m.slots=m.guards.length;
  const ring=m.ring;
  for(const a of m.guards)if(a.hit)a.hit--;
  if(m.turnDelay)m.turnDelay--;
  if(m.vulnerable&&!--m.vulnerable){recoverGuard(m,false);return}
  if(!m.guards.length&&['aim','laser','rest','gather','magic','holding'].includes(m.move))schedule();
  const t=++m.timer;
  switch(m.move){
   case 'open':
    // The core can still be hit while the last cast runs out. When it
    // finishes the parent waits for its child's damage timer to expire.
    if(!m.vulnerable)schedule();
    break;
   case 'recover':
    if(t>=192)renewGuard(m,true);
    break;
   case 'renew':{
    const cast=t-(m.castDelay??20);
    if(cast>16)ring.x=Math.min(48,(cast-16)*3);
    if(cast>=42)schedule();
    break
   }
   case 'release':
    ring.x=clamp((t-4)*3,0,48);
    if(t>=21)schedule();
    break;
   case 'idle':
    if(t>=32){if(m.vulnerable)change('open');else schedule()}
    break;
   case 'drift':
    if(!m.warps&&!m.vulnerable){
     m.bob=((m.bob??0x30)+1)&63;
     if(!(m.bob&3))m.y+=m.bob<16||m.bob>=48?1:-1;
     if(t<m.driftTicks)slide()
    }
    if(t>=m.driftTicks){
     if(m.warps){change('fade');sound('vaatiVanish');effect(m.x,m.y)}
     else if(!m.guards.length){
      change('idle');m.direction=m.phase?pick([-1,1]):0;
      if(!m.vulnerable)slide()
     }
     else attack()
    }
    break;
   case 'fade':
    if(t>=32){
     // sub_08044E74(2) places the eyes on a fresh spoke while hidden.
     const a=ring.dir*pi/16;
     ring.x=48*sin(a);ring.y=-48*cos(a);ring.speed=5;
     moveRing(ring);change('hidden')
    }
    break;
   case 'hidden':
    if(t>=16){
     // sub_0803E028 compares Link's world X against both origins. With
     // (864,128) it cannot be >=952 and <=376, so use the five pads.
     m.warpIndex=((m.warpIndex||0)+1+Math.floor(gameRandom()*4))%V1.teleport.length;
     const [x,y]=V1.teleport[m.warpIndex];
     m.x=x+16;m.y=y+16;
     change('return');effect(m.x,m.y);sound('portalSpell')
    }
    break;
   case 'return':
    if(t>=32){
     if(--m.warps)change('drift');
     else{
      if(ring.turn===2)moveRing(ring);
      ring.turn=1;schedule()
     }
    }
    break;
   case 'fire':
    // Lock the fan at the first cast marker. V1FireProjectile target
    // offsets are indexed by facing and shot number, not by player motion.
    if(t===34)m.facing=V1.flame[(Math.round(Math.atan2(X()-m.x,m.y-Y())*4/pi)+8)%8];
    if(t>=160){if(m.vulnerable)change('open');else schedule()}
    else if(t>=34&&(t-34)%16===0){
     const [dx,dy]=(m.facing===2?
      [[0,16],[-48,48],[-32,64],[32,64],[48,48],[80,80],[0,80],[-80,80]]:
      [[16,0],[64,-48],[80,-32],[80,0],[80,32],[64,48],[32,16],[48,0]])[(t-34)/16];
     // V1FireProjectile_Init. Vary range, never aim again at Link.
     // Vaati rises in eighths until his signed z high word first reads
     // -4 (-25/8 pixels). A zero vertical speed times out after 0xE0.
     const angle=Math.round(Math.atan2(dy,m.facing===4?-dx:dx)*16/pi)*pi/16;
     const distance=Math.floor(hypot(dx,dy)*16),spread=Math.floor(gameRandom()*512);
     const range=m.age&1?Math.min(distance+spread,1024):Math.max(distance-spread,32);
     const fall=Math.floor(800/range)/8,alt=25/8;
     const flight=fall?Math.ceil(alt/fall):225;
     m.shots.push({type:'fire',x:m.x,y:m.y-16,vx:2*cos(angle),vy:2*sin(angle),alt,fall,flight,life:flight+(fall?12:0)})
    }
    break;
   case 'gather':
    if(gatherRing(ring,t)){ring.x=ring.y=0;change('magic')}
    break;
   case 'magic':
    if(t===48)sound('portalSpell');
    if(t>=112){fire(m,m.x,m.y-16,'magic',0,1);change('holding');effect(m.x,m.y-16)}
    break;
   case 'holding':
    if(!m.shots.some(p=>p.type==='magic')){
     m.guards.forEach((a,i)=>{a.i=i});
     resetRing(m,0);change('release')
    }
    break;
   case 'aim':
    // 32 ticks of preparation plus 34 to the cast marker. Each eye
    // gives a separate, harmless warning before the beam goes live.
    if(t<=32){
     moveRing(ring);
     if(!--ring.turn){ring.turn=4;ring.speed=2.5;ring.dir=(ring.dir+1)&31}
     if(t===32)moveRing(ring,(ring.turn-2)*ring.speed)
    }
    if(t>=66){change('laser');m.sweeps=0;lasers(34)}
    break;
   case 'laser':
    if(!m.shots.some(p=>p.lane)){
     if(m.phase===2&&m.sweeps<4&&gameRandom()<.5){
      m.sweeps++;m.direction=X()<m.x?-1:1;lasers(0)
     }else change('rest')
    }
    if(m.sweeps&&m.move==='laser')slide();
    break;
   case 'rest':
    if(t>=48){ring.speed=5;ring.turn=1;schedule()}
    break
  }
  m.chargingLaser=m.move==='aim';m.chargingMagic=m.move==='magic';m.castingFire=m.move==='fire';
  m.hidden=m.move==='hidden';
  m.warpScale=m.hidden?0:m.move==='fade'?1-m.timer/32:m.move==='return'?m.timer/32:1;
  m.guardsLocked=m.warpScale<1||m.move==='fade'||m.move==='recover'||m.move==='renew'||m.move==='release'||
   m.move==='holding'||m.chargingMagic||m.move==='drift'&&!!m.warps;
  if(!m.guardsLocked&&m.guards.length&&m.timer&&(m.move==='drift'||m.move==='fire')){
   if(!--ring.turn){ring.turn=2;ring.dir=(ring.dir+1)&31}
   moveRing(ring)
  }
  orbit(m);
  if(m.guardsLocked)return;
  for(const a of m.guards){
   if(a.dark&&sucked(a)&&++a.suction>=12){a.dark=false;effect(a.x,a.y,.48);sound('block')}
   if(near(a.x,a.y)<9)injured(.25,30/60,m.move==='gather'?.25:0)
  }
 }
 // DoTileInteraction selects FX 0x53 for both floor patches. Resolve a
 // single selector 24 roll only when the tile actually changes back.
 function clearPatches(m,within,action){
  for(let i=m.patches.length-1;i>=0;i--){
   const p=m.patches[i],rule=dropROM.patches[b.top[p.index]];
   if(!rule||!(rule.mask&(1<<action))||!within(p.x,p.y))continue;
   b.top[p.index]=rule.restore;
   m.patches.splice(i,1);effect(p.x,p.y,.32);
   itemDrops.spawn(itemDrops.roll(rule.table),p.x/16,p.y/16,2)
  }
 }
 // SurfaceAction_16. Contact uses action 7, which the patch does not accept.
 function patchContact(m){
  if(!grounded()||hurt||sequence||rolling)return;
  const index=Math.floor(X()/16)+W*Math.floor(Y()/16);
  if(!dropROM.patches[b.top[index]])return;
  roadHurt(.25,24/60);sanctuary.dispel()
 }
 // VaatiTransfigured action 1. Each burst keeps its bearing through
 // acceleration and braking. Advance a waypoint only inside its 28 px disc.
 function nextBurst(m){
  const route=m.phase?V2.far:V2.near;
  const x=Math.floor(m.x),y=Math.floor(m.y),roll=Math.floor(gameRandom()*64);
  let i=m.waypoint;
  if(hypot(route[i][0]-x,route[i][1]-y)<=28){
   if(!m.phase)i=i?0:pick([1,2]);
   else if(m.phase===1){
    i=(i+(roll&8?1:3))&3;
    if(redReady(m)&&m.mask===[15,60,240,195][i])i^=2
   }else{
    if(m.laps)m.laps--;
    else{m.laps=4+Math.floor(gameRandom()*8);m.turn=pick([-1,1])}
    i=(i+m.turn)&3
   }
  }
  m.waypoint=i;
  const jitter=roll&32?roll&16?1:-1:0;
  m.heading=(heading(route[i][0]-x,route[i][1]-y)+jitter)&31;
  m.motion='burst';m.motionTicks=44
 }
 // Q8.8 velocity and the three leading-edge probes of ProcessMovement0.
 function secondMove(p,dx,dy,offset,w,h){
  const x=Math.floor(p.x),y=Math.floor(p.y)+offset;
  const open=(u,v)=>darkCastle.open(u/16,v/16);
  const u=x+w*Math.sign(dx),v=y+h*Math.sign(dy);
  if(dx&&open(u,y)&&open(u,y-h)&&open(u,y+h))p.x+=dx;
  if(dy&&open(x,v)&&open(x-w,v)&&open(x+w,v))p.y+=dy
 }
 function vector(dir,speed){
  return [Math.trunc(256*sin(dir*pi/16))*speed/256,-Math.trunc(256*cos(dir*pi/16))*speed/256]
 }
 function tremor(m,n){
  const t=(n&63)>>2;
  if(!(n&3)){m.x+=(t+4)&8?-1:1;m.y+=(t+2)&4?-1:1}
 }
 // sub_08040934. Slot zero opens with dark pools. A skipped attack
 // does not consume a slot, including the long circuits in round three.
 function chooseAttack(m){
  if(m.attackSlot==null){m.attackSlot=0;return 1}
  if((Math.floor(gameRandom()*64)&62)>=47||m.laps)return 0;
  m.attackSlot=(m.attackSlot+1)%5;
  const variation=pick(V2.attacks);
  if(m.attackSlot===1)return variation?3:1;
  return !variation&&m.attackSlot>=3?1:variation
 }
 function beginBarrage(m){
  m.motion='attack';
  m.rocks=m.phase===2||(!m.volley&&(m.attackSlot===4?gameRandom()<.5:!!(m.attackSlot&1)));
  m.barrage=!m.rocks&&m.volley===2?64:128;
  if(m.rocks||!m.volley){effect(m.x,m.y,.8);sound('crack')}
 }
 // Actions 4–6. On the final round, switch from rocks to the selected
 // attack with five ticks still on the clock.
 function barrage(m){
  const P=V2.projectile;
  if(!--m.barrage){
   m.volley=0;m.rocks=false;m.motion='rest';m.motionTicks=V2.wait[m.phase*2+1];return
  }
  if(!m.rocks&&m.volley){
   const aimed=m.volley===3;
   if(m.barrage%(aimed?32:16))return;
   const y=m.y-(aimed?32:0);
   const dir=aimed?heading(Math.floor(X())-Math.floor(m.x),Math.floor(Y())-Math.floor(y)):2*Math.floor(gameRandom()*16);
   const [vx,vy]=vector(dir,P.speed[2]*(redReady(m)?.5:1));
   m.shots.push({type:'electric',x:m.x,y,vx,vy,life:300});
   sound('portalSpell');return
  }
  if(!(m.barrage&7)){
   const roll=Math.floor(gameRandom()*256);
   if(m.rocks){
    const x=8+P.offsets[(roll>>4)&1]+((roll&P.xMask)>>1),y=8+16*(roll&P.yMask);
    m.shots.push({type:'rock',x,y,life:1,velocity:P.velocity,alt:P.height})
   }else{
    const [vx,vy]=vector(Math.floor(gameRandom()*32),P.speed[0]);
    m.shots.push({type:'pool',x:m.x,y:m.y,life:(roll&P.flight[0])+P.flight[1],vx,vy})
   }
  }
  if(m.rocks&&m.phase===2&&m.barrage<6){m.rocks=false;m.barrage=m.volley===2?64:128}
 }
 function leap(m,motion,speed){
  m.motion=motion;m.lift=0;m.velocity=speed
 }
 function landed(m){
  m.lift+=m.velocity;m.velocity-=40/256;
  if(m.lift>0)return false;
  m.lift=0;return true
 }
 function secondHit(m){
  if(255-m.damage>=V2.limits[m.phase])return;
  m.phase++;
  if(m.phase===3){m.dead=true;sanctuary.dispel();return}
  m.stun=m.damage=0;m.advanced=true;
  m.motion='recoil';m.motionTicks=64;
  flash=.21;save()
 }
 function secondTick(m){
  if(m.shock&&!--m.shock)release(hero);
  patchContact(m);
  if(sequence)return;
  // Adopt older saves in place, keeping the pending volley and eye mask.
  if(!m.motion){
   m.waypoint=m.lift=0;
   m.eyeTimers=Array(8).fill(0);
   if(m.stun)m.motion='stun';
   else if(m.barrage)m.motion='attack';
   else nextBurst(m);
   delete m.destination;delete m.chargeTime;delete m.rest
  }
  if(m.eyeDelay)m.eyeDelay--;
  for(let i=0;i<8;i++)if(m.eyeTimers[i])m.eyeTimers[i]--;
  if(m.window&&!--m.window){
   if(m.touched===m.mask){
    m.barrage=m.volley=m.touched=0;m.rocks=false;
    leap(m,'fall',1.5);sound('block')
   }else{m.touched=0;sound('block')}
  }
  switch(m.motion){
   case 'intro':
    if(--m.motionTicks)return;
    m.eyeDelay=12;m.motion='burst';m.motionTicks=43;
    break;
   case 'pause':{
    if(--m.motionTicks){tremor(m,m.motionTicks);return}
    const attack=chooseAttack(m);
    if(!attack){nextBurst(m);return}
    m.volley=attack===1?0:attack;m.motion='charge';m.motionTicks=V2.wait[m.phase*2];return
   }
   case 'charge':
    if(!--m.motionTicks){
     if(m.volley)beginBarrage(m);
     else leap(m,'jump',2.25)
    }
    return;
   case 'jump':
    if(landed(m))beginBarrage(m);
    return;
   case 'attack':barrage(m);return;
   case 'rest':
    if(!--m.motionTicks)nextBurst(m);
    else tremor(m,m.motionTicks);
    return;
   case 'fall':
    if(landed(m)){
     m.stun=192;m.motion='stun';flash=.31;sound('crack');save()
    }
    return;
   case 'stun':
    if(!--m.stun){m.advanced=false;m.motion='recoil';m.motionTicks=80}
    return;
   case 'recoil':
    if(!--m.motionTicks){
     if(!m.advanced)renewEyes(m);
     else leap(m,'rise',3.5)
    }
    return;
   case 'rise':
    if(landed(m)){renewEyes(m);sound('crack');effect(m.x,m.y)}
    return;
   case 'reset':
    if(!--m.motionTicks){m.eyeDelay=12;nextBurst(m)}
    return
  }
  const speed=m.motionTicks>32?1:m.motionTicks>12?1.5:.75;
  const [dx,dy]=vector(m.heading,speed);
  secondMove(m,dx,dy,9,10,8);
  if(!--m.motionTicks){m.motion='pause';m.motionTicks=m.phase===2?8:64+Math.floor(gameRandom()*128)}
 }
 function enterArm(m,index,num){
  const id='h138_'+num,e=darkROM.entities[id].find(a=>a.kind==='enemy');
  // sub_08043DB0 deducts whole seconds left on the overturned arm.
  m.inner={room:num,i:index,remaining:1800-60*Math.floor((m.flipped[index]||0)/60),
   eyes:Array.from({length:8},(_,i)=>({x:e.x,y:e.y,t:0,dir:i&3}))};
  m.shots=[];m.hit=0
 }
 function* leaveArm(){
  const m=s.body,inner=m.inner,a=m.hands[inner.i];
  if(inner.won)m.arms&=~(1<<inner.i);
  m.flipped[inner.i]=0;a.mode='circle';a.time=0;
  m.inner=null;m.wait=60;
  // The arm transfer stores whole pixels. Type0Action0 resumes with a
  // shorter pause, without replaying the entrance or a previous turn.
  m.x=Math.floor(m.x);m.y=Math.floor(m.y);
  if(m.arms)m.walk={pause:60};
  else{delete m.walk;m.returning=true}
  const e=darkROM.transitions[0x13ac48];
  yield* sky.go(e.to,a.x,a.y+8,e.layer,e.direction)
 }
 function armTick(m){
  const inner=m.inner;
  inner.remaining--;
  if(inner.remaining<=0){begin(leaveArm());return}
  if(inner.remaining<210&&inner.remaining%(inner.remaining<120?16:32)===0)sound('block');
  if(inner.won)return;
  for(const [i,p] of inner.eyes.entries()){
   if(p.t<=0){
    p.dir=Math.floor(gameRandom()*4);
    p.t=(1+Math.floor(gameRandom()*4))*16;
    p.speed=pick(V3.speed)/256
   }
   const speed=Math.min(p.t,p.speed),x=p.x+[0,1,0,-1][p.dir]*speed,y=p.y+[-1,0,1,0][p.dir]*speed;
   if(x<40||x>264||y<40||y>184||!darkCastle.floor(x/16,y/16)){p.t=0;continue}
   p.x=x;p.y=y;p.t-=speed;
   if(i&&near(x,y)<8)injured()
  }
 }
 const buried=a=>a.mode==='burrow';
 const exposedHand=a=>!buried(a)&&!(a.mode==='dive'&&a.time>=26);
 // USA arm_CalcCollisionDirection (0xB237C). The four boundaries in an
 // octant are slopes 1/8, 3/8, 5/8 and 7/8. North is heading zero.
 function heading(dx,dy){
  const x=abs(dx),y=abs(dy),lo=8*Math.min(x,y),hi=Math.max(x,y);
  const k=lo>=7*hi?4:lo>=5*hi?3:lo>=3*hi?2:lo>=hi?1:0;
  let d=x>=y?8-k:k;
  if(dy>0)d=16-d;
  return (dx<0?-d:d)&31
 }
 function walkHeading(m){
  const x=Math.floor(m.x),y=Math.floor(m.y);
  // sub_0804207C checks the left then the right arm, relative to a
  // point sixteen pixels above Wrath. Only detached arms repel him.
  for(let i=0;i<2;i++){
   const a=m.hands[i];
   if(!(m.arms&(1<<i))||!(m.flipped[i]||buried(a)||a.mode==='strike'&&a.surfaced))continue;
   const dx=x-Math.floor(a.x),dy=y-16-Math.floor(a.y);
   if(dx*dx+dy*dy<=48*48)return heading(dx,dy)
  }
  return heading(Math.floor(X())-x,Math.max(24,Math.floor(Y())-40)-y)
 }
 function startWalk(m,w){
  if(!w.legs)w.legs=1+Math.floor(gameRandom()*2);
  w.timer=pick(V3.walk);w.speed=64;w.dir=walkHeading(m)
 }
 // ProcessMovement0 probes the leading edge of hitbox 0xFD544.
 // Truncating the sine to Q8.8 yields the 32 samples of 0xC9160.
 function walkStep(m,w){
  const x=Math.floor(m.x),y=Math.floor(m.y)-20;
  // The player can step over the edge and fall. Enemy movement type 0
  // treats that same tile (collision 33) as solid.
  const open=(u,v)=>darkCastle.code(u/16,v/16,1)!==33&&darkCastle.open(u/16,v/16);
  const dx=Math.trunc(256*sin(w.dir*pi/16)),dy=-Math.trunc(256*cos(w.dir*pi/16));
  const u=x+36*Math.sign(dx),v=y+24*Math.sign(dy);
  if(dx&&open(u,y)&&open(u,y-24)&&open(u,y+24))m.x+=dx*w.speed/65536;
  if(dy&&open(x,v)&&open(x-36,v)&&open(x+36,v))m.y+=dy*w.speed/65536;
  // The high half of the 16.16 coordinate is clamped independently.
  const row=Math.floor(m.y);
  m.y+=clamp(row,64,144)-row;
  if(!--w.timer){w.rest=8;return}
  if(w.timer<30)w.speed-=8;
  else if(w.speed<256)w.speed+=6;
  if(!(w.timer&3)){
   const turn=(walkHeading(m)-w.dir)&31;
   if(turn)w.dir=(w.dir+(turn<16?1:-1))&31
  }
 }
 // sub_0804212C lets an idle hand swipe at Link on its own side.
 function closeStrike(m,w){
  if((w.swipe??=60)>0){w.swipe--;return}
  const dx=Math.floor(X())-Math.floor(m.x),dy=Math.floor(Y())-Math.floor(m.y);
  const i=dx<=0?0:1,a=m.hands[i];
  if(abs(dx)>56||dy< -68||dy>28||!(m.arms&(1<<i))){w.swipe=60;return}
  if(m.flipped[i]||a.mode!=='circle'||gameRandom()<.5)return;
  a.tx=clamp(X(),48,304);a.ty=clamp(Y(),64,166);
  a.mode='warn';a.surfaced=false;a.time=0;w.swipe=720
 }
 // VaatiWrathType0Action2–5. Keep the whole walk in the checkpoint,
 // including the next turn, remaining legs and the hand sent underground.
 function armWalk(m){
  const w=m.walk;
  if(w.pause){if(!--w.pause)startWalk(m,w);return}
  if(w.rest){
   if(!--w.rest){
    w.legs--;
    if(w.legs)startWalk(m,w)
   }
   return
  }
  if(w.timer)walkStep(m,w);
  closeStrike(m,w);
  if(w.timer||w.rest)return;
  if(w.dive!==undefined){
   const i=w.dive;
   if(m.flipped[i]||m.hands[i].mode==='circle'){
    delete w.dive;w.pause=60
   }
   return
  }
  // Action 5 makes the draw even when only one arm survives.
  const choice=gameRandom()<.5?1:0;
  const i=m.arms&(1<<choice)?choice:1-choice,a=m.hands[i];
  if(m.flipped[i]||a.mode!=='circle'){startWalk(m,w);return}
  w.dive=i;a.mode='dive';a.time=0
 }
 function clearPalm(a){
  if(hypot(a.x-portalStone.x,palmY(a)-portalStone.y)<16){
   a.x=portalStone.x;a.y=portalStone.y+24
  }
 }
 function handTick(m,i){
  if(!(m.arms&(1<<i)))return;
  const a=m.hands[i],sign=i?1:-1;
  if(m.flipped[i]){
   if(tiny&&abs(X()-a.x)<=3&&abs(Y()-palmY(a))<=3&&grounded()){
    const n=m.arms===3?0:1;enterArm(m,i,n);
    begin(transfer({...R.enter,to:'h138_'+n}));return
   }
   if(!--m.flipped[i]){a.mode='circle';a.time=0}
   return
  }
  a.time++;
  if(a.mode==='circle'){
   const t=a.time*.024;
   // Fold at the rim so both a Cane hit and the Minish exit stay on land.
   a.x=clamp(m.x+V3.arm[i]+sign*sin(t)*20,32,W*16-33);
   a.y=clamp(m.y+32+cos(t)*18,32,H*16-64);
   a.surfaced=false
  }else if(a.mode==='dive'){
   if(a.time>=30){effect(a.x,a.y,.66);a.mode='burrow';a.time=0}
   return
  }else if(buried(a)){
   // VaatiArm sub_08042C34 chooses a point one tile from Link. Keep
   // the USA south margin and the override by the shrinking portal.
   if(a.time===30){
    const [dx,dy]=pick(V3.burrow);
    a.x=clamp(X()+dx,32,W*16-32);a.y=clamp(Y()+dy,32,H*16-64);
    if(abs(a.x-portalStone.x)<=32&&abs(a.y-portalStone.y)<=32){
     a.x=portalStone.x;a.y=portalStone.y+24
    }
   }
   if(a.time<90)return;
   a.mode='strike';a.surfaced=true;a.time=0;
   a.tx=clamp(X(),32,W*16-33);a.ty=clamp(Y(),32,H*16-64);
   effect(a.x,a.y,.75);sound('crack')
  }else if(a.mode==='warn'){
   if(a.time>=36){a.mode='strike';a.time=0}
  }else{
   const dx=a.tx-a.x,dy=a.ty-a.y,d=hypot(dx,dy);
   if(d>2){a.x+=2*dx/d;a.y+=2*dy/d}
   else if(a.time>112){a.mode='circle';a.time=0}
  }
  if(!tiny&&near(a.x,a.y)<12)injured()
 }
 // V3ElectricProjectile actions 3–4. Aim once, then sweep in steps of
 // 1/32 turn. Finish the sweep before a new four-Link formation is due.
 function sparkSweep(m){
  const i=Math.floor(gameRandom()*8),offset=[6,9,9,12,6,9,9,9][i];
  m.sparkCount=[5,6,7,8,5,6,7,6][i];
  m.sparkAngle=Math.atan2(X()-m.x,Y()-m.y)+(m.phase===2?offset>>1:offset)*pi/16;
  m.sparkCharge=16
 }
 function lastTick(m){
  m.phase??=0;
  if(m.stun){
   if(!--m.stun){m.damage=0;m.recover=180}
   return
  }
  if(m.recover){
   // 60 ticks shaking off the hit, 120 rising back into position.
   if(--m.recover===120)m.eyes=0;
   if(!m.recover)sparkSweep(m);
   return
  }
  // The USA Cane hint is retired once the first arm has been flipped.
  if(m.arms!==3||m.flipped.some(Boolean))m.hinted=true;
  if(!m.hinted&&m.hint>0&&!--m.hint&&grounded()){
   m.hinted=true;begin(sky.say(E,0xb70));return
  }
  if(m.arms)armWalk(m);
  for(let i=0;i<2&&!sequence;i++)handTick(m,i);
  if(sequence)return;
  if(m.arms){
   if(m.clock%180===0&&!tiny)fire(m,m.x,m.y,'electric');
   return
  }
  // Action 7 returns to the volley row one pixel at a time. Continue
  // across that row to line up with the fixed four-Link panels.
  if(m.returning){
   if(m.y!==72){m.y+=clamp(72-m.y,-1,1);return}
   if(m.x!==176){m.x+=clamp(176-m.x,-1,1);return}
   delete m.returning
  }
  // An older save can have shots in flight without a volley timer or
  // source assignments. Replay that windup without losing arm progress.
  if(m.volleyTime==null){
   m.volleyTime=0;m.wait=120;
   if(m.eyes||m.shots.some(p=>p.type==='tennis')){
    m.eyes=0;m.shots=[]
   }
  }
  if(m.volleyTime){
   if(!--m.volleyTime){m.eyes=0;m.shots=[];sparkSweep(m)}
   return
  }
  if(tiny)return;
  if(m.sparkCharge){
   if(!--m.sparkCharge){
    const speed=(m.phase?480:352)/256;
    m.shots.push({x:m.x,y:m.y,type:'electric',life:180,vx:sin(m.sparkAngle)*speed,vy:cos(m.sparkAngle)*speed});
    m.sparkAngle-=(m.phase===2?2:3)*pi/16;
    if(--m.sparkCount)m.sparkCharge=16;
    else m.wait=120
   }
   return
  }
  if(m.volleyCharge){
   if(!--m.volleyCharge){
    m.eyes=m.blades=0;m.volleyTime=120;
    for(const [i,[x,y]] of V3.eyes.entries())fire(m,m.x+x,m.y+y+12,'tennis',0,1.1,i);
    sound('crack')
   }
   return
  }
  if(m.wait>0){m.wait--;return}
  // Ease back to the panel row before charging. Lock every lane until
  // the last reflection resolves, even if Link leaves the centre line.
  if(!m.strafe){
   m.strafe=pick(V3.strafe);m.travel=0;m.seq++
  }
  if(m.travel<m.strafe){
   m.x=176+(m.seq&1?24:-24)*sin(pi*++m.travel/m.strafe);
   if(m.travel===m.strafe){m.x=176;m.wait=60}
  }else if(abs(X()-m.x)<=64){
   m.strafe=0;m.volleyCharge=120;m.shots=[];sound('block')
  }
 }
 function step(m){
  if(m.dead){begin(victory(m));return}
  if(!busy())m.clock++;
  m.age++;if(m.hit)m.hit--;
  if(inside(room)){armTick(m);return}
  if(m.form===1)firstTick(m);
  else if(m.form===2)secondTick(m);
  else lastTick(m);
  if(sequence)return;
  shots(m);
  if(m.form===2){
   if(!m.stun&&m.motion!=='fall'&&m.motion!=='rise'&&m.lift<12&&
      abs(X()-m.x)<=18&&abs(Y()-m.y-12)<=18)injured(.25,30/60);
   return
  }
  if(m.form===1){
   if(m.guards.length&&!m.guardsLocked&&!tiny&&near(m.x,m.y)<12)injured(.25,30/60);
   return
  }
  if(!m.stun&&!tiny&&!m.hit&&!portal()&&near(m.x,m.y)<19)injured()
 }
 function arrow(x,z,dx,dz){
  const m=s?.body;
  if(!m||sequence||m.form===3||!m.started||s.returned&&room===FIRST)return;
  // PlayerItemBow_Action1 tests five pixels ahead of the live arrow.
  // Charged Light Arrows use action 1 and continue through cleared tiles.
  const light=windCombat.arrows.some(a=>a.light&&a.dx===dx&&a.dz===dz&&
      a.actor.position.x===x&&a.actor.position.z===z);
  if(m.form===1)return rebornStrike(m,(a,c,q)=>hypot(a-x*16,c-z*16)<=9+q,light?'light':'arrow');
  if(m.patches.length&&light){
   const col=Math.floor(x+dx*5/16),row=Math.floor(z+dz*5/16);
   clearPatches(m,(u,v)=>u===col*16+8&&v===row*16+8,1)
  }
  if(m.stun&&abs(x*16-m.x)<=15&&abs(z*16-m.y-9)<=15){hit(m,townRent.attack(light?2:1));return true}
  if(eyesClosed(m)||m.dead)return;
  const target=V2.eyes.map(([a,c],i)=>({i,d:hypot(x*16-m.x-a,z*16-m.y-c-2)}))
   .filter(e=>e.d<=9).sort((a,c)=>a.d-c.d)[0];
  if(!target)return false;
  const bit=1<<target.i;
  if(!(m.revealed&bit)){
   (m.eyeTimers??=Array(8).fill(0))[target.i]=68;m.revealed|=bit
  }
  sound(m.mask&bit?3:'block');return true
 }
 function cane(x,z){
  if(room!==LAST||sequence||!s.body?.started)return;
  const m=s.body;
  for(const [i,a] of m.hands.entries())if(m.arms&(1<<i)&&!m.flipped[i]&&exposedHand(a)&&hypot(x*16-a.x,z*16-a.y)<19){
   a.x=Math.round(a.x);a.y=Math.round(a.y);clearPalm(a);
   m.flipped[i]=900;effect(a.x,a.y);sound(3);save();return true
  }
 }
 // VaatiTransfiguredEye_OnCollision accumulates the red-eye mask. The
 // first contact starts the window. Later contacts never extend it.
 function touchEyes(m,within){
  if(eyesClosed(m)||!redReady(m))return;
  for(const [i,[x,y]] of V2.eyes.entries())if(m.mask&(1<<i)){
   if(within(m.x+x,m.y+y+2,i))m.touched|=1<<i
  }
  if(m.touched&&!m.window)m.window=16
 }
 function dash(contact,kind='dash'){
  const m=s?.body;
  if(!m?.started||m.dead||!b.body||m.form===3||sequence||busy()||tiny)return;
  // The boots remember each contact by identity. Test the ground
  // coordinates of the hitboxes, independent of the raised eye meshes.
  const targets=b.targets??=[];
  function reaches(i,x,y){
   const actor=targets[i]??={visible:true,position:new V()};
   actor.position.set(x/16,0,y/16);
   let touched=false;
   contact(actor,null,()=>{touched=true});
   return touched
  }
  if(m.form===1)return rebornStrike(m,(x,y,_,i)=>reaches(i,x,y),kind);
  if(!m.stun)return touchEyes(m,(x,y,i)=>reaches(i,x,y));
  if(reaches(8,m.x,m.y+9))hit(m,townRent.attack(kind==='beam'?1:4))
 }
 function strike(x,z,radius,kind){
  if(!s||sequence||b.expired||busy())return;
  const spin=kind==='spin',blade=kind==='sword'||spin;
  const u=x*16,v=z*16,dx=sin(hero.rotation.y),dy=cos(hero.rotation.y);
  if(room===PLAZA){
   if(s.rescue&&spin&&!tiny&&dungeon.sanctuary.four){
    for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
     const o=roadItems.spark(active);o.position.set(x,hero.position.y+.76,z);
     b.rays.push({o,dx,dy,d:0})
    }
   }
   return
  }
  const m=s.body;
  if(!m?.started||m.dead||s.returned&&room===FIRST)return;
  if(m.form===1&&kind==='bomb')return rebornStrike(m,(a,c,q)=>hypot(a-u,c-v)<=radius*16+q,kind);
  if(m.form===2&&kind==='bomb'){
   clearPatches(m,(x,y)=>hypot(x-u,y-v)<=radius*16,3);
   if(m.stun&&hypot(m.x-u,m.y+9-v)<=radius*16+12)hit(m,4,24);
   return
  }
  if(!blade)return;
  const sources=[[u,v],...sanctuary.clones.map(c=>[u+16*c.dx,v+16*c.dz])];
  const within=(a,c,q=radius*16)=>sources.some(([xx,yy])=>hypot(a-xx,c-yy)<=q&&(spin||(a-xx)*dx+(c-yy)*dy>=-8));
  if(m.form===2)clearPatches(m,within,0);
  if(inside(room)){
   const inner=m.inner,p=inner.eyes[0];
   if(!inner.won&&!m.hit&&light()&&within(p.x,p.y)){
    m.hit=12;effect(p.x,p.y);sound('block');
    m.armHealth[inner.room]=Math.max(0,m.armHealth[inner.room]-(spin?16:8));
    if(!m.armHealth[inner.room]){
     inner.won=true;inner.remaining=Math.min(301,inner.remaining);flash=.27;save()
    }
   }
   return
  }
  if(tiny)return;
  for(const p of m.shots)if(p.type==='tennis'&&!p.reflected){
   // sub_080ACB40: each ball needs a different blade for a direct
   // return. Keep the assignments even after a ball reaches its eye.
   const blade=sources.findIndex(([a,c],i)=>!(m.blades&(1<<i))&&
    abs(a-p.x)<=8&&abs(c-p.y)<=22&&(spin||dy<-.7));
   if(blade>=0){
    m.blades|=1<<blade;
    p.reflected=true;p.vy=-abs(p.vy)-1;sound('block')
   }
  }
  if(m.form===1)return rebornStrike(m,(a,c,q)=>within(a,c,radius*16+q),kind);
  if(m.form===2&&!m.stun){
   return touchEyes(m,(x,y)=>sources.some(([p,q])=>
    hypot(x-p,y-q)<=radius*16&&(spin||abs((x-p)*dy-(y-q)*dx)<11&&(x-p)*dx+(y-q)*dy>=-6)))
  }
  if(m.form===2){
   if(within(m.x,m.y+9,radius*16+6)){
    // A duplicated charged spin sets the core to 0xC0 HP. In round
    // three it still takes one further hit to go below that threshold.
    const linkedSpin=spin&&roadItems.spinning&&sources.length===4;
    hit(m,linkedSpin?0xff-0xc0-m.damage:townRent.attack(spin?8:4))
   }
   return
  }
  if(m.stun&&within(m.x,m.y,radius*16+6))hit(m,spin?16:8)
 }

 function update(dt){
  if(!s||sequence||b.expired)return;
  if(room===PLAZA){
   for(let i=b.rays.length-1;i>=0;i--){
    const r=b.rays[i],p=r.o.position,k=dt*7;
    p.x+=k*r.dx;p.z+=k*r.dy;r.d+=k;r.o.rotation.z+=dt*12;
    // The tablet sits above the altar's ground-level stone lip.
    if(hypot(p.x-b.zelda.position.x,p.z-b.zelda.position.z)<.74)b.hit=true;
    if(b.hit||r.d>=10){r.o.removeFromParent();b.rays.splice(i,1)}
   }
   if(b.hit&&!roadItems.spinning){
    for(const r of b.rays)r.o.removeFromParent();
    b.rays=[];b.hit=false;begin(rescue());return true
   }
   if(!s.returned){
    const [x,y,size]=op('CutsceneOrchestratorVaatiWithZelda','CheckPlayerInRegion');
    if(abs(X()-x)<(size&255)&&abs(Y()-y)<(size>>8)){begin(intro());return true}
   }else if(!s.rescue&&!s.restored&&Y()<=op('Npc4EAfterDefeatingV2','CallWithArg')[1]){
    begin(rescueHint());return true
   }
   return
  }
  if(room===FIRST&&s.returned){
   if(!s.door){begin(afterSecond());return true}
   return
  }
  const m=s.body;
  if(!m)return;
  if(!m.started){begin(m.form===1?reborn():m.form===2?transfigured():wrath());return true}
  frac+=60*dt;
  while(frac>=1&&!sequence){frac--;step(m)}
  if(sequence)return true
 }
 function atStone(){return room===LAST&&!!s&&near(portalStone.x,portalStone.y)<32}
 function portal(){if(atStone())return portalStone}
 function tap(p){
  if(struggle())return true;
  if(!s?.body?.started||sequence||p===dest)return false;
  const slope=viewAxis.z/viewAxis.y;
  const x=p.x*16,y=(p.z-(p.y||0)*slope)*16;
  if(inside(room)&&abs(x-152)<13&&y>=201){
   // The last route sample before the south lip is y=210. Aim through it.
   dest={x:152/16,z:216/16};return true
  }
  if(room!==LAST)return false;
  // pickFloor projects raised surfaces north. Match the top and the
  // footprint, then let normal walking reach the USA transfer rectangle.
  const on=(u,v,h,r)=>abs(x-u)<=r&&y>=v-h*16*slope-r&&y<=v+r;
  if(tiny)for(const [i,a] of s.body.hands.entries()){
   if(s.body.flipped[i]&&on(a.x,palmY(a),palmHeight,10)){
    dest={x:a.x/16,z:palmY(a)/16};return true
   }
  }
  const e=portalStone;
  if(on(e.x,e.y,portalArt.height(room),13)){
   dest={x:e.x/16,z:(e.y+19)/16,facing:pi};return true
  }
  return false
 }
 function layer(){return room===SECOND?2:1}
 function ground(x,z){
  if(room===PLAZA&&abs(x-7.5)<1.9&&z>=5.5&&z<8.5)return .15;
  // Lift tiny Link and his shadow over the fingers onto the open palm.
  if(room===LAST&&tiny&&s?.body){
   for(const [i,a] of s.body.hands.entries())if(s.body.flipped[i]){
    const d=hypot(x-a.x/16,z-palmY(a)/16);
    if(d<.76)return palmHeight*(1-T.MathUtils.smoothstep(d,.42,.76))
   }
  }
  return 0
 }
 function open(x,z){
  if(!s)return;
  if(room===FIRST){
   if(s.door&&z>=13&&x>=9&&x<12)return;
   if(x<2||x>=19||z<2||z>=13)return false;
   if(z<3&&s.door&&abs(x*16-168)<8)return true
  }
  if(room===PLAZA&&s.returned&&!s.restored){
   const tile=Math.floor(x)+64*Math.floor(z);
   if(tile===325||tile===329||s.rescue&&R.tiles.includes(tile))return false;
   if(nearActor(x,z,120,104,11))return false
  }
  if(inside(room)&&abs(x*16-152)<9&&z>=11.5)return true;
  if(room===LAST&&nearActor(x,z,portalStone.x,portalStone.y,10))return false
 }
 function nearActor(x,z,u,v,r){return hypot(x*16-u,z*16-v)<r}
 function rollBlocked(touches){
  const m=s?.body;
  if(!m?.started||m.dead||m.exploding||b.expired||room===PLAZA||room===FIRST&&s.returned)return false;
  // Use the fight's pixel contact radii. Flipped arms are entrances and
  // the passage behind the final form must stay open at Minish size.
  const hit=(p,r)=>touches({x:p.x/16,y:0,z:p.y/16},r/16);
  if(inside(room))return !!m.inner&&!m.inner.won&&m.inner.eyes.some(p=>hit(p,8));
  if(tiny||!b.body?.visible||m.form===1&&m.guardsLocked)return false;
  if(hit(m,m.form===1?12:19))return true;
  if(m.form===1)return m.guards.some(p=>hit(p,9));
  return m.form===3&&m.hands.some((a,i)=>m.arms&(1<<i)&&!m.flipped[i]&&exposedHand(a)&&hit(a,12))
 }
 function contact(x,y){
  if(inside(room)&&y>=211&&abs(x-152)<9)return darkROM.exits[room][0];
  if(room===FIRST&&!s.door||room===PLAZA&&!s.returned)return false
 }
 function pass(){if(inside(room))return leaveArm()}
 function splitRoom(){return room===SECOND||room===LAST}
 function panel(x,z){return splitRoom()&&darkCastle.type(x,z)===789}
 function* advice(){
  const hint=darkROM.entities[room]?.find(e=>e.kind==='ezlo_hint');
  if(hint)return yield* sky.say(E,hint.msg);
  if(room===PLAZA&&s?.returned)return yield* msg(E,'Npc4EAfterDefeatingV2')
 }
 function objective(){
  if(!s)return;
  if(room===PLAZA)return s.rescue?'Release a charged spin toward Zelda':'Reach Princess Zelda';
  if(room===FIRST&&s.returned)return 'Return to Zelda';
  const m=s.body;
  if(!m)return;
  if(inside(room))return m.inner.won?'Leave through the south passage':!light()?'Light the Flame Lantern • L':'Strike the moving red eye';
  if(busy())return 'Tap directions or attack repeatedly to break free';
  if(m.form===1){
   if(m.chargingMagic||m.shots.some(p=>p.type==='magic'))return 'Draw in the purple spell with the Gust Jar';
   if(m.guardsLocked)return 'Wait for Vaati’s eyes to reappear';
   if(m.guards.length&&(m.chargingLaser||m.shots.some(p=>p.lane)))return 'Step out of the laser lanes and attack from the side';
   return m.guards.some(a=>a.dark)?'Draw off the darkness with the Gust Jar':m.guards.length?'Strike the orbiting eyes':'Strike Vaati’s exposed eye'
  }
  if(m.stun)return 'Strike Vaati’s exposed eye';
  if(m.form===2)return (m.revealed&m.mask)===m.mask?'Match the red eyes with four Links':'Reveal the eyes with arrows';
  if(tiny)return m.flipped.some(Boolean)?'Walk into the glowing ring on the palm':'Grow at the top-left stone • R';
  if(m.arms)return m.flipped.some(Boolean)?'Shrink at the top-left stone • R':'Flip a hand with the Cane of Pacci • C';
  if(m.sparkCharge||m.shots.some(p=>p.type==='electric'))return 'Dodge the electric sweep';
  if(sanctuary.clones.length!==3)return 'Form four Links on the south panels';
  if(m.volleyTime)return 'Face north and swing as the four shots reach you';
  return 'Hold the line and watch for four blue shots'
 }
 return {here,reset,prepare,populate,update,animate,failScene,portal,portalStone,ground,layer,open,rollBlocked,contact,pass,
  splitRoom,panel,strike,cane,arrow,dash,objective,advice,busy,struggle,tap,exposedHand,eyeOffset,guideHeight,eyesClosed,redReady,boomerang,shocked}
})();
