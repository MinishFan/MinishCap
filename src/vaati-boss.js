'use strict';
// Combat state uses pixels and 60 Hz ticks. Only the serializable state s is
// saved. b owns all room-local actors, effects, and cloned materials.
const vaatiBoss=(()=>{
 const R=vaatiBossROM,V1=R.reborn,V2=R.transfigured,V3=R.wrath;
 const PLAZA='h137_0',FIRST=R.drop.to,SECOND='h140_0',LAST='h139_0';
 const D=()=>darkCastle.state(),X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const inside=id=>id==='h138_0'||id==='h138_1';
 const near=(x,y)=>hypot(X()-x,Y()-y),pick=a=>a[Math.floor(Math.random()*a.length)];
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
   b.robes?.animation.skeleton.dispose()
  }
  b=s=null;frac=0
 }
 const newBody=(form,x,y)=>({form,x,y,age:0,phase:0,clock:0,shots:[],hit:0,damage:0,seq:0});
 function prepare(id,codes,types){
  reset();
  if(!here(id))return;
  const d=D();s=d.vaati??={};b={materials:[],shots:new Map(),rays:[],age:0};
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
   s.body=newBody(2,p.x,p.y);renewEyes(s.body)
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
  else if(room===LAST)safe=[176,136];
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
   b.manager=darkROM.entities[room].find(e=>e.kind==='manager'&&e.subtype===3);
   const e=b.manager,o=b.portal=portalArt.stone(e.x/16,e.y/16);
   o.rotation.y=pi-(e.type2&3)*pi/2;o.scale.y=portalArt.height(room);
   aim={position:hero.position,viewHeight:16.5}
  }else if(inside(room)){
   b.orbs=s.body.inner.eyes.map(()=>eye(active,1.08));
   if(room==='h138_1')templeArt.darkness();
  }
  recover();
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
  yield* pan(X(),Y(),.4);aim=null;s.body.started=true;pause(0x78,181)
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
  flash=.45;s.body.started=true;set(0x8000);soundtrack.cue(soundtrack.track(room));darkCastle.milestone(182);save()
 }
 function* implode(m,n){
  sanctuary.dispel();m.shots=[];m.exploding=true;aim=b.body;
  soundtrack.cue(null);
  yield frames(n,(f,t)=>{
   if(!(Math.floor(f)%8)){effect(m.x+Math.random()*48-24,m.y+Math.random()*32-16);sound('octoDead')}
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
  yield wait(delay(z,1));soundtrack.cue(soundtrack.track('sanctuary'));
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
  yield wait(120);b.hands[0].visible=true;yield wait(60);b.hands[1].visible=true;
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
    mat.roughness=.52;mat.normalScale.set(.17,.17);
    // Keep Shadow DethI's BC5 relief. Give the shadow a cool edge
    // against the nearly black floor and some light under the spikes.
    mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       float rim=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
       totalEmissiveRadiance+=vec3(.12,.038,.31)*rim*rim;`)
    }
   }
  }
  return o
 }
 function eye(parent,size=.78){
  const a=model('GyorgEye',parent,0,0,0,size,.72*size,.94*size);
  a.rotation.x=.52;a.userData.openScale=a.scale.clone();
  return a
 }
 function paint(a,base,glow=0){
  const m=a.children[0].material;m.color.setHex(base);m.emissive.setHex(glow)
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
 function build(form){
  const o=b.body=group(active);o.name=['','Vaati Reborn','Vaati Transfigured','Vaati’s Wrath'][form];
  const size=form===1?2.16:form===2?3.14:3.88;
  b.shell=model('VaatiShadow',o,0,0,0,size,size*.84,size*.86);
  b.core=model('VaatiCore',o,0,.49*size,.27*size,size*.58,size*.44,size*.36);
  b.core.rotation.x=-.58;
  b.wings=[];b.hands=[];
  if(form===1){
   b.robes=asset('Vaati',o,0,-.17,2.52,.68);
   for(const [x,y] of V1.horns){
    const horn=shrineModel('GyorgFang',o,x/16,-.23,.31,.9,.42,-y/16-.77,0,0xf5c1a8);
    horn.rotation.z=-Math.sign(x)*.44;horn.rotation.x=.53
   }
  }
  if(form!==2)for(let i=0;i<2;i++){
   const sign=i?1:-1,n=form===1?2:1;
   for(let j=0;j<n;j++){
    const [x,y]=form===1?V1.wings[2*j+1-i]:[V3.grip[i]*.75,-28];
    const pivot=group(o,x/16,-y/16,0),w=(form===1?1.54:2.34)/(j+1);
    const wing=model('VaatiWing'+i,pivot,sign*w*.46,-w*.22,0,w,w*.69,.51);
    wing.rotation.x=-.72;paint(wing,0xb586ff,0x27094d);
    b.wings.push({pivot,sign,j,targets:wingCycle(wing)})
   }
  }
  if(form===3)for(let i=0;i<2;i++){
   const root=group(active);
   root.joints=V3.size[i].slice(0,4).map((_,j)=>model('VaatiArm'+j,root,0,0,0,1.3,.76,1.02));
   root.mark=shrineModel('ShrinePool',root,0,0,.78,.08,.78,0,0,0xffa718,0xa54407);
   root.visible=!!s.body.started;b.hands.push(root)
  }
  b.orbs=Array.from({length:form===2?8:4},()=>eye(o,form===2?.78:.87));
  b.shade=shadow(o,0,0,size*.93)
 }
 function armArt(m,i){
  const a=m.hands[i],hand=b.hands[i];
  hand.visible=!!(m.arms&(1<<i));
  if(!hand.visible)return;
  const turned=m.flipped[i]>0,dx=a.x-m.x,dy=a.y-m.y;
  const lifted=turned?0:a.mode==='warn'?sin(a.time*pi/72):
   a.mode==='strike'?Math.max(0,1-a.time/10)**2:0;
  const hidden=buried(a),dive=!turned&&a.mode==='dive'?a.time/30:0;
  let x=m.x,y=m.y;
  for(let j=0;j<4;j++){
   const p=(j+1)/4,q=hand.joints[j],v=m.x+dx*p,w=m.y+dy*p+sin(pi*p)*7;
   q.visible=!hidden&&(!dive||dive<1-j*.2);
   if(!q.visible)continue;
   q.position.set((x+v)/32,.22+sin(pi*p)*.56,(y+w)/32);
   q.rotation.y=-Math.atan2(w-y,v-x);
   q.scale.x=(hypot(v-x,w-y)/16+.19)/cache['VaatiArm'+j].size.x;
   if(j===3){
    q.position.set(a.x/16,turned?.68:.16,a.y/16);q.scale.x=1.55/cache.VaatiArm3.size.x;
    q.rotation.z=turned?pi:0
   }
   q.position.y+=lifted*p*p*.92-dive*.68;
   q.rotation.x=turned?0:lifted*(i?1:-1)*.52*p;
   paint(q,turned?0xd4acfa:0x753aad,a.mode==='warn'||dive?0xff4711:turned?0x4e116a:0x17041c);
   if(!turned&&a.mode==='warn')q.children[0].material.emissive.multiplyScalar(.26+.74*Math.max(0,1-abs(a.time/9-j)/1.44));
   x=v;y=w
  }
  hand.mark.visible=turned||a.mode==='burrow'&&a.time>30;
  hand.mark.position.set(a.x/16,turned?.73:.09,(a.y+(turned?2:0))/16);
  hand.mark.rotation.y=turned?0:a.time*.15
 }
 function render(m){
  if(inside(room)){
   const inner=m.inner;
   if(!inner)return;
   for(const [i,p] of inner.eyes.entries()){
    const o=b.orbs[i];o.visible=!inner.won;o.position.set(p.x/16,-V3.hover[(m.age>>3)&7]/16,p.y/16);
    const dir=(Math.round(Math.atan2(X()-p.x,p.y-Y())*8/pi)+16)%16;
    o.rotation.y=i?0:(9-V3.pupil[dir][0])*.25;
    paint(o,i?0x9ca48b:0xf3938c,i?0x1e1d23:m.hit?0xdc3000:light()?0x53061c:0)
   }
   return
  }
  const f=m.form,root=b.body;
  if(!root)return;
  if(m.started&&!m.exploding)root.visible=true;
  if(f===3&&m.started&&!m.exploding){
   // Keep the portal and shrinking animation behind Vaati visible.
   const front=Y()<74&&abs(X()-m.x)<42;
   if(b.front!==front){
    b.front=front;
    root.traverse(p=>{
     if(p.isMesh&&b.materials.includes(p.material)){
      p.material.transparent=front;p.material.opacity=front?.28:1;p.material.needsUpdate=true
     }
    })
   }
  }
  const h=f===3?-V3.bob[(m.age>>3)&7]/16:.27+sin(m.age*.05)*.08;
  root.position.set(m.x/16,m.stun?.045:h,m.y/16);
  b.shade.position.y=.036-root.position.y;
  const open=f===1?!m.guards.length:!!m.stun;
  if(f===1){
   // The nested wizard is outside animateCast's top-level actor list.
   // Reuse the Wizzrobe spell pose during the eye charge and laser.
   const a=b.robes.animation,cast=m.chargingLaser||m.shots.some(p=>p.lane);
   const name=cast?'shot':'wait';
   if(a.name!==name)selectMotion(a,name,0);
   const phase=(m.clock-193)%352;
   a.frame=cast?clamp((phase-158)*.86,0,a.clip.frames):m.age%a.clip.frames;
   sampleBones(a,a.frame,1)
  }
  for(const w of b.wings){
   const t=(m.age*.145+w.j*1.36)%w.targets.length,i=Math.floor(t);
   w.targets.fill(0);w.targets[i]=1-(t-i);w.targets[(i+1)%w.targets.length]=t-i;
   w.pivot.rotation.z=w.sign*(open?-.32:.18+.09*cos(m.age*.13+w.j))
  }
  paint(b.shell,f===1?0x653b8a:f===2?0x6a2a82:0x4f287c,m.hit?0xa82307:0x1d042c);
  paint(b.core,open?0xffb073:0xba91ff,open?0x6a170a:0x31123a);
  b.core.rotation.y=clamp((X()-m.x)/170,-.29,.29);
  b.core.scale.y=(open?.45+.028*sin(m.age*.21):.081)*cache.VaatiShadow.size.x*b.shell.scale.x/cache.VaatiCore.size.y;
  for(const [i,o] of b.orbs.entries()){
   const p=f===1?m.guards[i]:f===2?V2.eyes[i]:(m.arms?V3.fold:V3.eyes)[i];
   o.visible=!!p&&!m.stun&&!m.exploding;
   if(!o.visible)continue;
   const [x,y]=f===1?[p.x-m.x,p.y-m.y]:p;
   o.position.set(x/16,f===3?1.17-V3.float[i*8+((m.age>>4)&7)]/16:f===2?1.35:.66,y/16+(f===3?.79:0));
   let color=0xffc674,tint=0x9b2e09;
   if(f===1&&p.dark){color=0x280b32;tint=0x35042d}
   if(f===1&&m.chargingLaser)tint=m.age&4?0xf34033:0xff9a22;
   if(f===2){
    const bit=1<<i;
    if(!(bit&m.revealed)){color=0x8db5cb;tint=0x052042}
    else if(!(bit&m.mask)){color=0x5d4278;tint=0x211431}
    else{color=0xff786f;tint=bit&m.touched?0xffd64d:0xc40513}
   }
   if(f===3&&m.eyes&(1<<i)){color=0x8effc1;tint=0x046338}
   const focus=f===1?m.chargingLaser:f===2?m.revealed&m.mask&(1<<i):!m.arms&&m.wait<38;
   o.scale.copy(o.userData.openScale);
   if(focus)o.scale.multiplyScalar(1.13+.068*cos(m.age*.19));
   o.rotation.z=.16*sin(.068*m.age+.74*i);
   paint(o,color,tint)
  }
  if(f===3&&m.started)for(let i=0;i<2;i++)armArt(m,i)
 }
 function projectiles(m){
  for(const [p,o] of b.shots)if(!m.shots.includes(p)&&!m.patches?.includes(p)){
   o.removeFromParent();b.shots.delete(p)
  }
  for(const p of m.patches||[])if(!b.shots.has(p)){
   const o=shrineModel('ShrinePool',active,p.x/16,p.y/16,1.02,.08,1.02,.13,0,0x542169,0x300335);
   b.shots.set(p,o)
  }
  for(const p of m.shots){
   let o=b.shots.get(p);
   if(p.type==='laser'&&p.lane){
    if(!o){
     o=group(active);b.shots.set(p,o);
     const len=(212-p.y)/16;
     shrineModel('ObjBlueQuartz',o,0,len/2,.45,.28,len,0,0,0xff4430,0xe90a15);
     shrineModel('ObjBlueQuartz',o,0,len/2,.22,.33,len,0,0,0xffefcf,0xffcf53)
    }
    o.position.set(p.x/16,.32,p.y/16);o.scale.x=.9+.26*sin(b.age*.55);continue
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
   if(!o){
    const magic=p.type==='magic',light=p.type==='tennis'||p.type==='beam';
    const color=light?0xffffa7:magic?0x5b0d98:p.type==='electric'?0x94ecff:0xff9a4f;
    const glow=light?0xce8327:magic?0x580668:p.type==='electric'?0x2479d3:0xdc2304;
    o=group(active);b.shots.set(p,o);
    shrineModel('ObjBlueQuartz',o,0,0,.44,.55,.44,0,0,color,glow);
    shrineModel('ObjBlueQuartz',o,0,0,.35,.65,.32,-.05,1,color,glow).rotation.z=1.3;
    if(magic)o.scale.setScalar(1.7)
   }
   o.position.set(p.x/16,.22,p.y/16);o.rotation.y=b.age*.23;o.rotation.x=sin(b.age*.19)*.36
   if(p.bound){
    o.position.y=.79;o.scale.setScalar(2.8+.37*sin(b.age*.46));
    o.rotation.z=cos(b.age*.31)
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

 function injured(){
  if(grounded()&&!hurt&&!sequence&&!rolling&&!busy()){
   darkCastle.hurt();if(hurt)sanctuary.dispel()
  }
 }
 function hit(m,amount){
  if(m.hit||m.dead)return;
  m.hit=12;m.damage+=amount;sound('block');effect(m.x,m.y,.42);
  if(m.form===1&&!m.vulnerable)m.vulnerable=72;
  if(m.form===3){
   if(m.damage>=8)m.dead=true;
   return
  }
  const limits=m.form===1?V1.limits:V2.limits;
  if(255-m.damage>=limits[m.phase])return;
  m.phase++;
  if(m.phase===3){m.dead=true;return}
  m.damage=0;m.shots=[];m.clock=0;m.stun=0;
  if(m.form===1){
   [m.x,m.y]=pick(V1.teleport);renewGuard(m)
  }else{
   sanctuary.dispel();renewEyes(m)
  }
  flash=.21;save()
 }
 function renewGuard(m){
  m.guards=Array.from({length:m.phase?4:2},(_,i)=>({x:m.x,y:m.y,i,dark:m.phase===2,suction:0}));
  m.angle=0;m.vulnerable=0;m.chargingLaser=false;orbit(m)
 }
 function orbit(m){
  const count=m.phase?4:2;
  for(const a of m.guards){
   const t=m.angle+2*pi*a.i/count;
   a.x=m.x+cos(t)*31;a.y=m.y+sin(t)*25
  }
 }
 function renewEyes(m){
  m.mask=m.phase?pick(V2.masks.filter(n=>n!==m.mask)):0xf0;
  m.revealed=m.touched=m.window=m.stun=m.chargeTime=0;
  m.rest=V2.wait[m.phase*2];m.destination=null;
 }
 function fire(m,x,y,type,angle=0,speed=1.65,i=0){
  const a=type==='tennis'?0:Math.atan2(X()-x,Y()-y)+angle;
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
 function struggle(k){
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
  if(b.pressed){p.effort+=1+Math.floor(Math.random()*2);b.pressed=false}
  if(++p.elapsed>=60&&p.elapsed%30===0)roadHurt(1,8/60);
  if(--p.life>0&&p.effort<49&&hp>0)return;
  p.life=0;p.bound=false;b.binding=null;
  if(hp>0){hurt=16/60;effect(p.x,p.y,.65);release(hero);sky.objective(false)}
 }
 function shots(m){
  for(const p of m.shots){
   if(p.bound){held(p);continue}
   if(p.type==='laser'&&p.lane){
    const eye=m.guards.find(e=>e.i===p.i);
    if(!eye){p.life=0;continue}
    p.x=eye.x;
    if(abs(X()-p.x)<=5&&Y()>=p.y-4&&Y()<=212)injured();
    p.life--;continue
   }
   if(p.type==='rock'){
    p.alt-=p.velocity;p.velocity+=V2.projectile.gravity;
    if(p.alt<=0){
     if(near(p.x,p.y)<13)injured();
     burst('chip',p.x/16,.27,p.y/16,.9);sound('crack');p.life=0
    }
    continue
   }
   if(p.type==='pool'){
    if(--p.life===0){
     const index=Math.floor(p.x/16)+W*Math.floor(p.y/16);
     const change=V2.projectile.tiles.find(([from])=>from===b.top[index]);
     if(change){
      const [from,to]=change;b.top[index]=to;
      m.patches.push({index,x:(index%W)*16+8,y:Math.floor(index/W)*16+8,from,to})
     }
    }else{
     p.x+=p.vx;p.y+=p.vy;
     if(p.x<0||p.y<0||p.x>=W*16||p.y>=H*16)p.life=0;
     else if(near(p.x,p.y)<8){p.life=0;injured()}
    }
    continue
   }
   if(p.type==='magic'){
    if(sucked(p)){p.life=0;effect(p.x,p.y,.37);continue}
    const a=Math.atan2(X()-p.x,Y()-p.y);
    p.vx=.955*p.vx+.045*sin(a)*.95;p.vy=.955*p.vy+.045*cos(a)*.95
   }
   p.x+=p.vx;p.y+=p.vy;
   if(p.x<0||p.y<0||p.y>240||p.x>W*16||--p.life<=0){p.life=0;continue}
   if(p.reflected){
    const target=m.y+V3.eyes[p.i][1];
    if(p.y<=target){
     if(abs(p.x-(m.x+V3.eyes[p.i][0]))<10){
      m.eyes|=1<<p.i;effect(p.x,p.y,.37);sound('block');
      if(m.eyes===15){
       m.stun=240;m.damage=0;sanctuary.dispel();flash=.31;save()
      }
     }
     p.life=0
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
  const t=(m.clock-193)%352;
  // VaatiBall action 5 halts the orbit before the eye lasers. Each
  // surviving eye projects straight south to Y=0xd4 (v1EyeLaser.c).
  m.chargingLaser=m.guards.length>0&&m.phase>0&&t>=158&&t<190;
  if(!m.guards.length){
   if(m.vulnerable&&!--m.vulnerable)renewGuard(m);
   return
  }
  if(m.clock>192){
   if(t===0){
    [m.x,m.y]=pick(V1.teleport);effect(m.x,m.y);m.seq++
   }
   if(t>0&&t<160&&t%36===1){
    const v=V1.flame[(m.seq+t)%8];
    fire(m,m.x,m.y,'fire',(v-2)*.11);
    if(m.phase>0)fire(m,m.x,m.y,'fire',(2-v)*.15+.15)
   }
   if(t===190&&m.phase>0){
    const life=64+Math.floor(Math.random()*64);
    for(const e of m.guards)m.shots.push({x:e.x,y:e.y+4,type:'laser',lane:true,life,i:e.i});
    sound('portalSpell')
   }
   if(t===265&&m.phase===2)fire(m,m.x,m.y,'magic',0,.95)
  }else m.x=168+16*sin(m.clock*pi/96);
  if(!m.chargingLaser&&!m.shots.some(a=>a.lane))m.angle+=.027+.006*m.phase;
  orbit(m);
  for(const a of m.guards){
   if(a.dark&&sucked(a)&&++a.suction>=12){a.dark=false;effect(a.x,a.y,.48);sound('block')}
   if(near(a.x,a.y)<9)injured()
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
 // VaatiTransfiguredType0Action4 and V2Projectile types 0 and 1.
 // The falling rock only emits FX_ROCK. There is no random item roll.
 function barrage(m){
  const P=V2.projectile;
  if(!m.barrage)return;
  if(!--m.barrage)return;
  if(!(m.barrage&7)){
   const roll=Math.floor(Math.random()*256);
   if(m.rocks){
    const x=8+P.offsets[(roll>>4)&1]+((roll&P.xMask)>>1),y=8+16*(roll&P.yMask);
    m.shots.push({type:'rock',x,y,life:1,velocity:P.velocity,alt:P.height})
   }else{
    const a=pi*(Math.floor(Math.random()*32))/16;
    m.shots.push({type:'pool',x:m.x,y:m.y,life:(roll&P.flight[0])+P.flight[1],
     vx:P.speed[0]*sin(a),vy:-P.speed[0]*cos(a)})
   }
  }
  if(m.rocks&&m.phase===2&&m.barrage<6){m.rocks=false;m.barrage=128}
 }
 // sub_08040934 starts with a pool attack, then rotates through five
 // attack slots. The last phase appends the pools to a rock barrage.
 function chooseAttack(m){
  if(m.attackSlot==null){m.attackSlot=0;return 1}
  if((Math.floor(Math.random()*64)&0x3e)>=0x2f)return 0;
  m.attackSlot=(m.attackSlot+1)%5;
  const variation=pick(V2.attacks);
  if(m.attackSlot===1)return variation?3:1;
  return m.attackSlot>=3&&!variation?1:variation
 }
 function secondTick(m){
  patchContact(m);
  if(sequence)return;
  barrage(m);
  if(m.stun){
   if(!--m.stun)renewEyes(m);
   return
  }
  if(m.window&&!--m.window){
   if(m.touched===m.mask){
    m.stun=192;sanctuary.dispel();flash=.31;m.shots=[];save()
   }else m.touched=0
  }
  if((m.revealed&m.mask)===m.mask){
   // Redirect away from the exposed quadrant as in vaatiTransfigured.c
   // so the orbit cannot park on top of the four required split panels.
   const [x,y]=V2.far[[0xf0,0xc3,0x0f,0x3c].indexOf(m.mask)];
   const d=hypot(x-m.x,y-m.y);
   if(d>1){m.x+=(x-m.x)/d;m.y+=(y-m.y)/d}
   else{m.x=x;m.y=y}
   if(++m.chargeTime%360===0)fire(m,m.x,m.y,'electric');
   return
  }
  if(m.rest>0){m.rest--;return}
  if(!m.destination){
   m.destination=pick((m.seq%2?V2.far:V2.near).filter(([x,y])=>x!==m.x||y!==m.y));
   const variation=chooseAttack(m);
   if(variation===1){
    m.rocks=m.phase===2||(m.attackSlot===4?Math.random()<.5:!!(m.attackSlot&1));
    m.barrage=128;sound('crack')
   }
   else if(variation===2)fire(m,m.x,m.y,'electric',0,V2.projectile.speed[2]);
   else if(variation===3)for(let i=-1;i<=1;i++)fire(m,m.x,m.y,'electric',.31*i);
   m.seq++
  }
  const [x,y]=m.destination,d=hypot(x-m.x,y-m.y),speed=.42+.11*m.phase;
  if(d<speed){
   m.x=x;m.y=y;m.destination=null;m.rest=128+V2.wait[m.phase*2+1]
  }else{m.x+=(x-m.x)*speed/d;m.y+=(y-m.y)*speed/d}
 }
 function enterArm(m,index,num){
  const id='h138_'+num,e=darkROM.entities[id].find(a=>a.kind==='enemy');
  m.inner={room:num,i:index,remaining:1800-60*Math.floor((900-(m.flipped[index]||900))/60),
   eyes:Array.from({length:8},(_,i)=>({x:e.x,y:e.y,t:0,dir:i&3}))};
  m.shots=[];m.hit=0
 }
 function* leaveArm(){
  const m=s.body,inner=m.inner,a=m.hands[inner.i];
  if(inner.won)m.arms&=~(1<<inner.i);
  m.flipped[inner.i]=0;a.mode='circle';a.time=0;
  m.inner=null;m.wait=60;
  const e=darkROM.transitions[0x13ac48];
  yield* sky.go(e.to,a.x,a.y+8,e.layer,e.direction)
 }
 function armTick(m){
  const inner=m.inner;
  inner.remaining--;
  if(inner.remaining<=0){begin(leaveArm());return}
  if(inner.remaining<=300&&inner.remaining%(inner.remaining<120?16:32)===0)sound('block');
  if(inner.won)return;
  for(const [i,p] of inner.eyes.entries()){
   if(p.t<=0){
    p.dir=Math.floor(Math.random()*4);
    p.t=(1+Math.floor(Math.random()*4))*16;
    p.speed=pick(V3.speed)/256
   }
   const speed=Math.min(p.t,p.speed),x=p.x+[0,1,0,-1][p.dir]*speed,y=p.y+[-1,0,1,0][p.dir]*speed;
   if(x<40||x>264||y<40||y>184||!darkCastle.floor(x/16,y/16)){p.t=0;continue}
   p.x=x;p.y=y;p.t-=speed;
   if(i&&near(x,y)<8)injured()
  }
 }
 const buried=a=>a.mode==='burrow';
 function handTick(m,i){
  if(!(m.arms&(1<<i)))return;
  const a=m.hands[i],sign=i?1:-1;
  if(m.flipped[i]){
   if(tiny&&abs(X()-a.x)<=3&&abs(Y()-a.y-2)<=3&&grounded()){
    const n=m.arms===3?0:1;enterArm(m,i,n);
    begin(transfer({...R.enter,to:'h138_'+n}));return
   }
   if(!--m.flipped[i]){a.mode='circle';a.time=0}
   return
  }
  a.time++;
  if(a.mode==='circle'){
   const t=a.time*.024;
   a.x=m.x+V3.arm[i]+sign*sin(t)*20;
   a.y=m.y+32+cos(t)*18;
   if(a.time===120+90*i){
    a.tx=clamp(X(),48,304);a.ty=clamp(Y(),64,166);
    a.mode=a.nextDive?'dive':'warn';a.nextDive=!a.nextDive;a.time=0
   }
  }else if(a.mode==='dive'){
   if(a.time>=30){effect(a.x,a.y,.66);a.mode='burrow';a.time=0}
   return
  }else if(buried(a)){
   // VaatiArm sub_08042C34 chooses a point one tile from Link. Keep
   // the USA south margin and the override by the shrinking portal.
   if(a.time===30){
    const [dx,dy]=pick(V3.burrow);
    a.x=clamp(X()+dx,32,W*16-32);a.y=clamp(Y()+dy,32,H*16-64);
    if(a.x>=144&&a.x<=208&&a.y>=8&&a.y<=72){a.x=176;a.y=64}
   }
   if(a.time<90)return;
   a.mode='strike';a.time=0;a.tx=X();a.ty=Y();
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
 function lastTick(m){
  if(m.stun){
   if(!--m.stun){m.eyes=m.damage=0;m.wait=60}
   return
  }
  if(!m.hinted&&m.hint>0&&!--m.hint&&grounded()){
   m.hinted=true;begin(sky.say(E,0xb70));return
  }
  for(let i=0;i<2&&!sequence;i++)handTick(m,i);
  if(sequence)return;
  if(m.arms){
   if(m.clock%180===0&&!tiny)fire(m,m.x,m.y,'electric');
   return
  }
  if(tiny)return;
  if(--m.wait<=0){
   if(m.seq++%3===2){
    for(let i=-1;i<=1;i++)fire(m,m.x,m.y,'electric',i*.36);
    m.wait=120
   }else if(abs(X()-m.x)<65){
    m.eyes=0;
    for(const [i,[x,y]] of V3.eyes.entries())fire(m,m.x+x,m.y+y,'tennis',0,1.1,i);
    m.wait=276
   }else m.wait=30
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
  if(!m.stun&&!tiny&&!m.hit&&!portal()&&near(m.x,m.y)<(m.form===1?12:19))injured()
 }
 function arrow(x,z,dx,dz){
  const m=s?.body;
  if(!m||sequence||m.form!==2||!m.started)return;
  // PlayerItemBow_Action1 tests five pixels ahead of the live arrow.
  // Charged Light Arrows use action 1 and continue through cleared tiles.
  if(m.patches.length&&windCombat.arrows.some(a=>a.light&&a.dx===dx&&a.dz===dz&&
      a.actor.position.x===x&&a.actor.position.z===z)){
   const col=Math.floor(x+dx*5/16),row=Math.floor(z+dz*5/16);
   clearPatches(m,(u,v)=>u===col*16+8&&v===row*16+8,1)
  }
  if(m.stun)return;
  const target=V2.eyes.map(([a,c],i)=>({i,d:hypot(x*16-m.x-a,z*16-m.y-c)}))
   .filter(e=>e.d<=9).sort((a,c)=>a.d-c.d)[0];
  if(!target)return false;
  const bit=1<<target.i;m.revealed|=bit;
  sound(m.mask&bit?3:'block');return true
 }
 function cane(x,z){
  if(room!==LAST||sequence||!s.body?.started)return;
  const m=s.body;
  for(const [i,a] of m.hands.entries())if(m.arms&(1<<i)&&!m.flipped[i]&&!buried(a)&&hypot(x*16-a.x,z*16-a.y)<19){
   a.x=Math.round(a.x);a.y=Math.round(a.y);
   m.flipped[i]=900;effect(a.x,a.y);sound(3);save();return true
  }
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
  if(m.form===2&&kind==='bomb')clearPatches(m,(x,y)=>hypot(x-u,y-v)<=radius*16,3);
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
   if(sources.some(([a,c])=>abs(a-p.x)<=8&&abs(c-p.y)<=22&&(spin||dy<-.7))){
    p.reflected=true;p.vy=-abs(p.vy)-1;sound('block')
   }
  }
  if(m.form===1&&m.guards.length){
   m.guards=m.guards.filter(p=>{
    if(p.dark||!within(p.x,p.y))return true;
    effect(p.x,p.y);sound('block');return false
   });
   return
  }
  if(m.form===2&&!m.stun){
   if((m.mask&m.revealed)!==m.mask||sources.length!==4)return;
   const used=new Set();
   for(const [i,[a,c]] of V2.eyes.entries())if(m.mask&(1<<i)){
    const xx=m.x+a,yy=m.y+c;
    const target=sources.map(([p,q],k)=>({k,d:hypot(xx-p,yy-q),cross:abs((xx-p)*dy-(yy-q)*dx),dot:(xx-p)*dx+(yy-q)*dy}))
     .filter(e=>!used.has(e.k)&&e.d<=radius*16&&e.cross<11&&e.dot>=-6).sort((a,c)=>a.d-c.d)[0];
    if(target){used.add(target.k);m.touched|=1<<i}
   }
   if(m.touched&&!m.window)m.window=16;
   return
  }
  if((m.form===1||m.stun)&&within(m.x,m.y,radius*16+6))hit(m,spin?16:8)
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
 function portal(){
  if(room===LAST&&b?.manager&&near(b.manager.x,b.manager.y)<32)return {...b.manager,type:1}
 }
 function layer(){return room===SECOND?2:1}
 function ground(x,z){
  if(room===PLAZA&&abs(x-7.5)<1.9&&z>=5.5&&z<8.5)return .15;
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
  if(room===LAST&&b?.manager&&nearActor(x,z,b.manager.x,b.manager.y,10))return false
 }
 function nearActor(x,z,u,v,r){return hypot(x*16-u,z*16-v)<r}
 function rollBlocked(touches){
  const m=s?.body;
  if(!m?.started||m.dead||m.exploding||b.expired||room===PLAZA||room===FIRST&&s.returned)return false;
  // Use the fight's pixel contact radii. Flipped arms are entrances and
  // the passage behind the final form must stay open at Minish size.
  const hit=(p,r)=>touches({x:p.x/16,y:0,z:p.y/16},r/16);
  if(inside(room))return !!m.inner&&!m.inner.won&&m.inner.eyes.some(p=>hit(p,8));
  if(tiny||!b.body?.visible)return false;
  if(hit(m,m.form===1?12:19))return true;
  if(m.form===1)return m.guards.some(p=>hit(p,9));
  return m.form===3&&m.hands.some((a,i)=>m.arms&(1<<i)&&!m.flipped[i]&&!buried(a)&&hit(a,12))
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
  if(inside(room))return m.inner.won?'Leave through the south passage':!light()?'Light the Flame Lantern':'Strike the moving red eye';
  if(busy())return 'Tap directions or attack repeatedly to break free';
  if(m.form===1)return m.guards.some(a=>a.dark)?'Draw off the darkness with the Gust Jar':m.guards.length?'Strike the orbiting eyes':'Strike Vaati’s exposed eye';
  if(m.stun)return 'Strike Vaati’s exposed eye';
  if(m.form===2)return (m.revealed&m.mask)===m.mask?'Match the red eyes with four Links':'Reveal the eyes with arrows';
  if(tiny)return m.flipped.some(Boolean)?'Enter the overturned arm':'Grow at the north portal';
  if(m.arms)return m.flipped.some(Boolean)?'Shrink at the north portal':'Turn over an arm with the Cane of Pacci';
  return 'Reflect all four shots together'
 }
 return {here,reset,prepare,populate,update,animate,failScene,portal,ground,layer,open,rollBlocked,contact,pass,
  splitRoom,panel,strike,cane,arrow,objective,advice,busy,struggle,tap:()=>struggle()}
})();
