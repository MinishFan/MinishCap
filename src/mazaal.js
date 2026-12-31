'use strict';
// MazaalHead, MazaalBracelet and MazaalMacro use game ticks and map
// pixels. Geometry follows their positions without moving the hitboxes.
const mazaal=(()=>{
 const R=mazaalROM,arena='fort22';
 const inside=id=>id==='mazaal0'||id==='mazaal1';
 const here=(id=room)=>id===arena||inside(id);
 const fort=()=>dungeon.fort??={};
 const status=()=>fort().mazaal??={health:90,pillar:-1};
 const phase=()=>status().health>=61?0:status().health>=31?1:2;
 const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
 const cell=(x,z)=>Math.floor(z)*W+Math.floor(x);
 const X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const far=(x,y)=>hypot(x-X(),y-Y());
 const timing=(name,op='Wait')=>ops(name,op).map(v=>v[0]);
 const setView=(o,zoom=1)=>aim={position:o.position,offsetZ:0,zoom};
 const poses={},surfaces=[];
 // Each inset is part of the existing mask or wrist mesh. Keep its
 // colour on the inlay even while the hand folds towards the camera.
 const charge={value:new V()},bracelets={value:new V()},gaze={value:new V()};
 function enamel(material){
  material.onBeforeCompile=g=>{
   g.uniforms.faceCharge=charge;g.uniforms.bracelets=bracelets;g.uniforms.eyeAim=gaze;
   g.vertexShader='attribute float panel; attribute vec3 engraving; varying vec4 inlay;\n'+g.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\ninlay=vec4(engraving*16.,panel);');
   g.fragmentShader='varying vec4 inlay; uniform vec3 faceCharge,bracelets,eyeAim;\n'+g.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 surface=inlay.xyz;
    float glint=clamp(dot(normal,normalize(vec3(-.44,.55,.72))),0.,1.);
    float edgeLight=pow(glint,9.);
    totalEmissiveRadiance+=edgeLight*vec3(.61,.43,.22)*diffuseColor.rgb;
    if(inlay.w==3.){
     totalEmissiveRadiance+=vec3(1.,.22,.012);
    }else if(abs(inlay.w)==1.){
     vec3 jewel=inlay.w<0.?vec3(1.,.26,.06):vec3(.05,.73,1.);
     float strength=inlay.w<0.?bracelets.x:bracelets.y;
     float band=length(surface.xy);
     if(surface.z>4.35 && band<6.45){
      // The bracelet blinks shut while it cannot take an arrow.
      vec2 uv=surface.xy;
      float iris=smoothstep(.04,.64,5.75-length(uv*vec2(1.,strength>.55?1.:1.12)));
      float pupil=length((uv-vec2(inlay.w<0.?eyeAim.x:eyeAim.y,0.))*vec2(1.38,.84));
      vec3 enamelColor=mix(vec3(1.,.66,.018),vec3(.74,.018,.27),smoothstep(1.75,2.36,pupil));
      enamelColor*=1.-.57*smoothstep(3.82,5.1,pupil);
      enamelColor+=vec3(1.)*(1.-smoothstep(.72,1.22,length(uv-vec2(-1.6,1.54))));
      vec3 face=mix(.07*jewel,enamelColor,iris);
      if(strength<0.)face=jewel*(.08+.42*(1.-smoothstep(.35,.8,abs(uv.y))));
      if(strength< -1.5)face=vec3(.014,.007,.018);
      float rim=smoothstep(5.5,6.25,band);
      diffuseColor.rgb=mix(face,vec3(.94,.48,.06),rim);
      totalEmissiveRadiance=face*(.44+max(0.,strength))+(rim*.57)*jewel;
     }else if(abs(surface.y)>11.5 && surface.z>2.65){
      totalEmissiveRadiance+=jewel*max(0.,strength)*.73;
     }
    }else if(inlay.w==2.){
     float side=surface.x<0.?faceCharge.x:faceCharge.y;
     float pupil=distance(vec2(abs(surface.x),surface.y),vec2(12.1,18.55));
     if(pupil<4.2 && surface.z>4.3){
      totalEmissiveRadiance+=(1.-smoothstep(1.7,4.2,pupil))*(vec3(.08,.75,1.)*side*3.1+diffuseColor.rgb*.61);
     }
     if(abs(surface.x)<3.1 && surface.y<5.6 && surface.z>5.0){
      float rim=smoothstep(.5,2.8,abs(surface.x));
      totalEmissiveRadiance+=vec3(1.,.61,.03)*faceCharge.z*(rim+.13);
     }
     if(surface.z>5.2 && abs(surface.x)>5. && surface.y>20. && surface.y<32.)
      diffuseColor.rgb=vec3(.2,.72,.095);
     if(surface.y>39. && surface.z>=-1.1){
      float d=distance(surface.xy,vec2(0.,39.));
      float angle=atan(surface.x,surface.y-39.);
      float motif=abs(fract(angle*2.55)-.5)*7.+abs(d-21.);
      if(motif<3.2)diffuseColor.rgb*=motif<1.65?vec3(1.,.85,.57):vec3(.5,.32,.13);
     }
     // Let the two temple ornaments pick up the casting eye's light.
     if(distance(vec2(abs(surface.x),surface.y),vec2(11.,35.))<4.4 && surface.z>4.3)
      totalEmissiveRadiance+=vec3(.01,.72,1.)*(.25+side+.62*faceCharge.z);
    }else{
     float groove=abs(surface.x-4.9);
     if(groove<.6 && surface.z>3.6)diffuseColor.rgb*=.39;
    }
   `)
  }
 }
 let b=null;
 function part(name,parent){
  if(!poses[name]){
   const bytes=new DataView(raw64(R.parts[name])),n=bytes.byteLength/9;
   const xyz=new Float32Array(3*n),colors=new Float32Array(3*n);
   const linear=new T.Color();
   for(let i=0;i<n;i++){
    const k=9*i;
    for(let j=0;j<3;j++)xyz[i*3+j]=bytes.getInt16(k+2*j,true)/1024;
    linear.setHex((bytes.getUint8(k+6)<<16)|(bytes.getUint8(k+7)<<8)|bytes.getUint8(k+8));
    linear.toArray(colors,3*i)
   }
   const geo=poses[name]=new T.BufferGeometry();
   // Bow the original bevelled casting around its centre. Keep the
   // unbent coordinates for the enamel and the scripted eye locations.
   geo.setAttribute('engraving',new T.BufferAttribute(xyz.slice(),3));
   for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i],y=xyz[i+1];
    if(name==='head')xyz[i+2]-=.073*x*x+.022*(y-1.42)**2;
    else if(name==='finger')xyz[i+2]-=.32*x*x;
    else xyz[i+2]-=.11*(x*x+y*y)
   }
   geo.setAttribute('position',new T.BufferAttribute(xyz,3));
   const panel=name==='head'?2:name==='left'?-1:name==='right'?1:0;
   geo.setAttribute('panel',new T.BufferAttribute(new Float32Array(n).fill(panel),1));
   geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.computeVertexNormals()
  }
  if(!surfaces.length){
   const metal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.32,metalness:.32});
   const lit=metal.clone();lit.emissive.setHex(0xf64612);
   enamel(metal);enamel(lit);surfaces.push(metal,lit)
  }
  const mesh=new T.Mesh(poses[name],surfaces[0]);
  mesh.castShadow=mesh.receiveShadow=true;mesh.name='Mazaal '+name;parent.add(mesh);
  return mesh
 }
 // The warning follows the impact centre, independently of fist height.
 function impactMark(){
  if(!poses.ring){
   const g=poses.ring=new T.RingGeometry(1.33,1.43,32);
   const n=g.attributes.position.count;
   g.setAttribute('panel',new T.BufferAttribute(new Float32Array(n).fill(3),1));
   g.setAttribute('engraving',g.attributes.position);
   g.setAttribute('color',new T.BufferAttribute(new Float32Array(3*n).fill(.17),3))
  }
  const ring=new T.Mesh(poses.ring,surfaces[0]);
  active.add(ring);ring.rotation.x=-pi/2;ring.visible=false;
  return ring
 }
 function assemble(){
  const p=b.record;
  b.head=group(active,p.x/16,0,p.y/16);b.head.userData.rom=p.addr;
  b.mask=part('head',b.head);b.mask.rotation.x=-.83;b.mask.position.z=.83;
  b.jewel=shrineModel('ObjBlueQuartz',b.mask,0,.46,.32,.4,.32,1.21,.33,0x80ffc2,0x008472);
  b.jewelHeight=b.jewel.scale.y;
  b.shade=shadow(active,p.x/16,p.y/16,2.4);
  b.ray=group(active);b.ray.visible=false;
  for(let i=0;i<10;i++){
   const shard=shrineModel('ObjBlueQuartz',b.ray,0,0,.48,.55,.72,.35,0,0xbcffff,0x3ebfff);
   shard.visible=false;
   shard.userData.baseScale=shard.scale.clone()
  }
  const old=status().hands||[];
  b.hands=[-1,1].map((dir,k)=>{
   const pivot=group(active),rig=group(pivot),fingers=[];
   const wrist=part(k?'right':'left',rig);rig.scale.x=dir;
   for(let i=0;i<4;i++){
    const joint=part('finger',rig);joint.position.set(17/16,(i-1.5)*7.8/16,0);
    joint.scale.x=[.92,1.18,1.07,.84][i];fingers.push(joint)
   }
   const shade=shadow(active,0,0,1.52),box=R.hitboxes[k?1:3];
   const restored=old[k]?.remaining>0;
   const v=restored?old[k]:{remaining:0,damage:0};
   const hand={dir,pivot,rig,wrist,fingers,shade,box,v,mark:impactMark(),
    state:restored?v.damage>=11?'broken':'stun':'guard',
    x:restored?v.x:p.x+dir*48,z:restored?v.z:p.y+16,air:6,age:0,hurt:0,fold:0};
   if(restored)hand.air=0;
   rest(hand);return hand
  });
  status().hands=b.hands.map(h=>h.v)
 }
 function rest(h){
  h.restX=b.x+h.dir*48;h.restZ=b.z+16;
  if(h.state==='guard'){h.x=h.restX;h.z=h.restZ}
 }
 function eye(h){
  const down=h.state==='stun';
  const box=down?R.hitboxes[h.dir===1?2:4]:h.box;
  return {x:h.x+box[0],z:h.z+box[1],width:box[6],depth:box[7]}
 }
 function pose(h){
  const broken=h.state==='broken',fallen=h.state==='stun'||broken,u=eye(h);
  const sweep=h.state==='sweep',impact=h.state==='land',t=h.age;
  const raised=h.state==='track'||h.state==='pause';
  const clench=raised?1:h.state==='lift'?clamp(t/24):h.state==='slam'?1:0;
  const recoil=impact?sin(pi*t/10):0;
  const guarding=h.state==='guard',tracking=guarding?clamp((X()-u.x)/64,-1,1):0;
  const turn=sweep?clamp((t-30)/40):h.state==='crush'?1:0;
  h.rig.rotation.x=fallen?-1.31:-.93+.26*clench-.19*recoil+.05*sin(.064*t);
  h.rig.rotation.y=h.dir*(-.39*turn+.31*clench)+.21*tracking;
  h.rig.rotation.z=h.dir*(turn*.98+clench*.63+(fallen?.023*sin(t*.17):0));
  const smash=h.state==='slam'||h.state==='pause'||h.state==='track'||impact;
  const contact=smash||h.state==='lift'?strikePoint(h):turn?{x:h.x-18*h.dir,z:h.z+10}:u;
  const weight=smash?clamp((80-h.air)/80):turn;
  const ease=clamp(t/10);
  const shiftX=(h.shiftX||0)*(1-ease)+ease*(contact.x-u.x)*weight;
  const shiftZ=(h.shiftZ||0)*(1-ease)+ease*(contact.z-u.z)*weight;
  h.pivot.position.set((u.x+shiftX)/16,(h.air+9-2*recoil)/16,(u.z+shiftZ)/16);
  h.mark.visible=h.pivot.visible&&smash&&!impact;
  if(h.mark.visible)h.mark.position.set(contact.x/16,.052,contact.z/16);
  h.pivot.rotation.z=h.hurt>0?.051*sin(h.hurt*2):0;
  h.shade.position.set(contact.x/16,.025,contact.z/16);
  h.shade.visible=h.pivot.visible;
  h.wrist.material=surfaces[+(h.hurt>0)];
  const light=broken?-2:fallen?.83+.21*sin((h.v.remaining<90?.48:.19)*t):guarding?.16+.12*sin(.11*t):-1;
  if(h.dir<0){bracelets.value.x=light;gaze.value.x=-tracking*1.25}
  else{bracelets.value.y=light;gaze.value.y=tracking*1.25}
  if(broken){
   // sub_0803B480 releases smoke every 32 ticks. Reuse the room's
   // dust material and cycle three puffs without allocating each tick.
   if(!h.smoke){
    const shared=impactModels??=buildImpactModels();
    h.smoke=Array.from({length:3},()=>{
     const puff=new T.Sprite(shared.puffs[2]);h.pivot.add(puff);return puff
    })
   }
   for(const [i,puff] of h.smoke.entries()){
    const f=((b.age+i*32)%96)/96;
    puff.visible=true;puff.position.set(.13*sin(8*f),.55+f*1.56,.18-.36*f);
    puff.scale.setScalar(.43*sin(pi*f)**.68)
   }
  }else if(h.smoke)for(const puff of h.smoke)puff.visible=false;
  for(let i=0;i<4;i++){
   // Close from the outer finger in. Spread the fingers when the palm
   // sweeps across the room, then close around Link during the grab.
   const knuckle=h.fingers[i],rest=h.state==='guard'?.12*sin(t*.105+i*.96):0;
   const curl=h.fold+.32*sin(h.fold*pi)*(i/3-.5);
   knuckle.material=h.wrist.material;
   knuckle.rotation.y=-curl*(1.33+.09*i)+rest+.14*recoil;
   knuckle.rotation.z=(i-1.5)*(sweep?.21*clamp(1.3-h.fold):.095*(1-clamp(h.fold)))
  }
 }
 function draw(){
  if(!b.head)return;
  b.head.position.set((b.x+(b.shake||0))/16,b.lift/16,b.z/16);
  b.shade.position.set(b.x/16,.028,b.z/16);
  b.shade.visible=b.head.visible;
  b.mask.material=surfaces[+(b.glow>0)];
  const s=status(),ray=b.mode==='ray'&&!s.down&&!s.fall;
  const focus=ray?clamp(b.elapsed/30):0;
  charge.value.set(ray&&b.chosen.dir<0?focus:0,ray&&b.chosen.dir>0?focus:0,
   s.down?.72+.22*sin((s.down<180?.38:.12)*b.age):0);
  b.mask.rotation.y=ray?focus*b.chosen.dir*.11:s.down?0:.115*clamp((X()-b.x)/100,-1,1);
  b.mask.rotation.x=s.down?-.94:-.83+.037*sin(b.age*.058);
  b.mask.rotation.z=s.fall?.046*sin(.39*b.age):s.down?0:.024*sin(.043*b.age);
  b.jewel.scale.y=b.jewelHeight*(1+.31*focus+.054*sin(.15*b.age));
  for(const h of b.hands)pose(h)
 }
 function gate(north){
  const r=fortROM.entities[room].find(e=>e.kind==='object'&&e.subtype===8&&e.type===(north?0:18));
  const door=shrineProp('door',r.x/16,r.y/16,{w:1.75,h:1.46,d:.57});
  door.userData.rom=r.addr;return door
 }
 function open(){
  const exit=fortROM.exits[arena][0];
  groundCodes[cell(exit.x/16,exit.y/16)]=39;
  b.north.visible=b.south.visible=false;
  // ARCHWAY 0x22 sits at (184, 8). Its steps reach the exit tile one row south.
  const arch=group(active,184/16,0,8/16);
  shrineModel('ObjCaveRock',arch,0,.8,1.68,1.5,.44,-.06,0,0x170e24);
  shrineModel('PanelUpstairs',arch,0,1.35,1.27,.49,1.28,-.04,0,0xffeaae,0x493814);
  for(const d of [-1,1])shrineModel('StonePillar',arch,d*.93,1.24,.47,1.82,.5,0,0,0xffdb87,0x4f2609);
  shrineModel('StoneWall',arch,0,1.14,2.36,.41,.72,1.75,0,0xffd790,0x4f2609);
  shrineModel('ObjBlueQuartz',arch,0,1.53,.4,.48,.33,1.6,0,0x95ffe3,0x086871)
 }
 function prize(){
  const props=fortROM.conditional[arena],r=props[b.record.type][0];
  if(!fort().heart){
   b.heart=asset('ItemHeartContainer',active,r.x/16,r.y/16,1.09,.45);
   b.heart.userData.rom=r.addr
  }
  if(fort().ocarina){
   const w=props[b.record.type2][0];
   b.warp=shrineProp('warp',w.x/16,w.y/16,{red:true});b.warp.record=w
  }
 }
 function reset(){
  if(!b)return;
  for(const o of b.bugs)o.actor.animation.skeleton.dispose();
  b=null
 }
 function populate(){
  if(!here())return;
  const s=status();
  b={age:0,steps:0,pulse:0,glow:0,bugs:[],seekers:[],pillars:[],hands:[],cool:0};
  if(inside(room)){
   // The view inside the head uses the full model at Minish size. The
   // soil and six pillars must already exist before checking a save.
   tiny=true;interior();roadStart=[...R.enter[room==='mazaal1'?0:1]];
   if(!valid(hero.position.x,hero.position.z))placeAt(hero,...roadStart);
   const exit=fortROM.exits[room][0];
   b.atExit=Y()>=exit.y-exit.ry;
   return
  }
  b.record=fortROM.entities[room].find(e=>e.kind==='object'&&e.subtype===137);
  b.x=b.record.x;b.z=b.record.y;b.lift=0;b.anim=0;
  b.north=gate(true);b.south=gate(false);
  if(fort().boss||fort().flags[0x31]){
   fort().boss=fort().flags[0x31]=true;open();prize();fortRoute.landSafe();
   b.atExit=at(fortROM.exits[room][0],X(),Y());
   b.atWarp=b.warp&&distance(b.warp.position)<.43;
   return
  }
  assemble();
  if(s.intro){
   roadStart=[...moves('PlayerAtMazaal')[0]];
   if(!valid(hero.position.x,hero.position.z))placeAt(hero,...roadStart)
  }
  if(!s.health){
   for(const h of b.hands)h.pivot.visible=false;
   b.death=true
  }else if(!s.intro){
   for(const h of b.hands)h.pivot.visible=false;
   b.south.visible=false;b.intro=true
  }else{
   b.x=s.x??184;b.z=72;b.lift=s.down?0:10;
   if(s.down||s.fall)for(const h of b.hands)h.pivot.visible=h.state==='broken';
   b.atMouth=s.down&&tiny&&atMouth();
   plan('ready',90)
  }
  draw()
 }
 function blocked(x,z){
  if(!b||!here())return false;
  if(inside(room))return b.pillars.some(p=>p.active&&p.i===cell(x,z));
  // Match the whole floor cell, including its westernmost pixel. A
  // strict radius check leaves x=176 usable behind the closed shutter.
  return !!(b.south?.visible&&z>=11&&Math.floor(x)===11)
 }
 function rollBlocked(touches){
  if(!b||!here()||b.intro||b.death||fort().boss)return false;
  if(inside(room))return b.seekers.some(o=>o.alive&&o.dive&&touches(o.position,.77));
  if(b.bugs.some(o=>o.hp&&o.age>=20&&touches(o.actor.position,.59)))return true;
  // The head is wide and shallow. Keep the entrance open for Minish Link
  // once the hands have fallen, and use the bracelet boxes below the fists.
  if(!tiny&&b.head?.visible){
   const [dx,dz,,,,,w,h]=R.hitboxes[0];
   for(const side of [-1,0,1]){
    if(touches({x:(b.x+dx+side*(w-h))/16,y:0,z:(b.z+dz)/16},(h+5)/16))return true
   }
  }
  for(const hand of b.hands){
   if(!hand.pivot.visible||hand.state==='broken'||hand.air>12)continue;
   const q=eye(hand);
   if(touches({x:q.x/16,y:0,z:q.z/16},(q.width+5)/16))return true
  }
  return false
 }
 function objective(mark,n){
  const s=status();
  if(fort().boss){
   if(!fort().heart)mark('Collect the Heart Container',184,72);
   else mark('Climb to the roof',184,24);
   return Math.max(n,100)
  }
  if(inside(room)){
   const [x,y]=R.pillars[s.pillar]||[136,104];
   mark(room==='mazaal0'?'Dig toward the glowing pillar':'Strike the glowing pillar',x,y)
  }else if(s.down||s.fall){
   if(tiny)mark('Enter Mazaal’s mouth',s.x??184,85);
   else mark('Shrink at a portal',X()<184?56:312,56)
  }else if(tiny)mark('Grow at a portal',X()<184?56:312,56);
  else{
   const hand=b?.hands.find(h=>h.state==='stun')||b?.hands.find(h=>h.state!=='broken');
   const p=hand?eye(hand):{x:184,z:72};
   mark(hand?.state==='stun'?'Slash the fallen bracelet':'Shoot the eyes on the hands',p.x,p.z)
  }
  return Math.max(n,99)
 }
 function* advice(){
  const e=fortROM.entities[room].find(e=>e.kind==='ezlo_hint');
  if(e&&!fort().boss)yield* textPages(E,e.msg>>8,e.msg&255);
  else note(goal.label)
 }
 function* entrance(){
  const s=status(),name='PlayerAtMazaal',path=moves(name);
  b.intro=false;
  yield wait(timing('MazaalBossObjectMazaal')[0]);hero.rotation.y=pi;
  yield* follow(hero,path,timing(name,'SetEntitySpeed')[0]/256);
  b.south.visible=true;sound(6);
  for(const delay of timing(name))yield wait(delay);
  yield wait(30);
  setView(b.head,1.06);yield wait(120);
  b.glow=1;sound(6);yield wait(30);b.glow=0;
  // Half a pixel per frame, then an eight-tick alpha step.
  yield {duration:20/60,step(t){b.lift=10*t;draw()}};
  yield wait(40);
  yield {duration:128/60,step(t){b.jewel.rotation.y=4*pi*t;b.mask.rotation.z=.017*sin(t*16*pi)}};
  yield wait(15);
  for(const h of b.hands)h.pivot.visible=true;
  yield {duration:32/60,step(t){
   for(const h of b.hands){
    h.pivot.scale.setScalar(t);
    h.x=b.x+h.dir*(16+32*t);h.z=b.z+32-16*t
   }
   draw()
  }};
  for(const h of b.hands)h.pivot.scale.setScalar(1);
  yield {duration:.44,step(t){b.z=b.record.y+(72-b.record.y)*t;for(const h of b.hands)rest(h);draw()}};
  aim=null;s.intro=true;roadStart=[...path[0]];plan('ready',90);
  fortRoute.milestone(99);journeyGoal()
 }
 function* rewarded(){
  b.heart.visible=false;b.heart=null;
  fort().heart=true;yield* reward(98);journeyGoal()
 }
 function* leave(warp){
  const w=warp.record;
  const tx=((w.pointer&63)<<4)+8,ty=((w.pointer&0xfc0)>>2)+8;
  // The target area byte is 5, exported as “Ruins” in windROM.
  const id='ruins'+(w.type2>>8);
  sound(6);
  yield {duration:96/60,step(t){
   hero.rotation.y=pi*2*Math.floor(25*t*t)/4;hero.position.y=.12+1.6*t*t;
   hero.visible=t<5/6
  }};
  yield* fortRoute.go(id,tx,ty,1,false);hero.visible=true;hero.rotation.y=0;journeyGoal()
 }
 // A bracelet first falls to an arrow. Only the exposed red/blue eye
 // can then take melee damage. The attack pattern pauses for fallen hands.
 function arrow(x,y,z,dx,dz){
  if(!b||room!==arena||b.intro||b.death||fort().boss)return false;
  for(const h of b.hands){
   if(h.state!=='guard'||!h.pivot.visible)continue;
   const box=eye(h);
   if(abs(box.x-x*16)>box.width||abs(box.z-z*16)>box.depth)continue;
   h.state='fall';h.age=0;h.hurt=12;h.fold=0;
   h.v.x=h.x;h.v.z=h.z;
   burst('chip',x,y,z,.54);sound('crack');return true
  }
  for(const bug of b.bugs)if(bug.actor.visible&&hypot(x-bug.actor.position.x,z-bug.actor.position.z)<.56){
   hitBug(bug);return true
  }
  return false
 }
 function hit(x,z,kind,radius=2.06){
  if(sequence||!b||fort().boss||!here())return;
  const swing=kind==='spin',blade=swing||kind==='sword';
  // USA gCollisionMtx rows 0x18 and 0x0f have the same sword columns.
  // The infused White Sword deals 3 per slash and 6 per spin.
  const power=(dungeon.sanctuary?.four?4:dungeon.road?.whiteSword?3:2)*(swing?2:1);
  const reach=(u,v)=>hypot(u-x,v-z)<=radius&&(kind!=='sword'||inSwordReach(u,v,radius));
  if(inside(room)){
   for(const o of b.seekers)if(o.alive&&reach(o.position.x,o.position.z)){
    o.alive=o.visible=false;burst('enemy',...o.position.toArray(),.64)
   }
   if(!blade||b.cool||b.death)return;
   for(const a of b.pillars){
    if(!a.active||!reach(a.x,a.z))continue;
    if(!a.core){sound('block');continue}
    // Check each quarter tile up to the edge of the glowing pillar. A
    // sword cannot reach through a bank the Mole Mitts have yet to clear.
    for(let i=1;i<=8;i++){
     const t=i/8,u=x+t*(a.x-x),v=z+t*(a.z-z);
     if(cell(u,v)!==a.i&&groundCodes[cell(u,v)]===15)return
    }
    damageCore(a,power);return
   }
   return
  }
  if(tiny)return;
  for(const o of b.bugs)if(o.hp&&reach(o.actor.position.x,o.actor.position.z))hitBug(o);
  if(!blade||b.intro||b.death)return;
  for(const h of b.hands){
   const q=eye(h),u=q.x/16,v=q.z/16;
   if(h.state!=='stun'||h.hurt||!reach(u,v))continue;
   h.hurt=14;h.v.damage+=power;sound('crack');
   burst('chip',u,.78,v,.59);
   // sub_0803B1B8 resets bracelet health to 0xff and breaks below 0xf5.
   if(h.v.damage<=10)continue;
   h.state='broken';h.hurt=0;
   h.v.remaining=1500;
   burst('enemy',u,.74,v,1.42);sound('bombBoom');itemDrops.spawn(94,u,v);
   if(b.hands.every(o=>o.state==='broken')){
    const s=status();s.fall=120;s.x=b.x;
    for(const hand of b.hands)hand.v.remaining=1800;
    clearRay();clearBugs()
   }
   journeyGoal()
  }
 }
 function hitBug(o){
  o.hp=0;cue(o.actor,'dead',null,.38);o.actor.animation.once=o.actor.animation.hideAtEnd=true;
  burst('enemy',...o.actor.position.toArray(),.69,o.actor);sound('roadBeetle')
 }
 function clearBugs(){
  for(const o of b.bugs){o.actor.animation.skeleton.dispose();o.actor.removeFromParent()}
  b.bugs.length=0
 }
 function beetle(h){
  if(b.bugs.filter(o=>o.hp&&o.hand===h).length>=3)return;
  // sub_0803B724 takes both coordinates from the same random word.
  if(!h.spawns)return;
  h.spawns--;
  const roll=Math.floor(gameRandom()*0x100000000);
  const x=(h.dir===1?200:56)+(roll&112),z=92+((roll>>>16)&7)*10;
  const actor=asset('ShrineBeetle',active,x/16,z/16,.53,4);
  cue(actor,'walk');b.bugs.push({actor,hp:1,hand:h,age:0})
 }
 function crawl(){
  for(const o of b.bugs){
   if(!o.hp)continue;
   const a=o.actor,p=a.position;
   o.age++;
   if(o.age<20){p.y=4-.01*o.age*o.age;continue}
   p.y=groundHeight(p.x,p.z)+.04;face(a,hero);
   const x=p.x+.03*sin(a.rotation.y),z=p.z+.03*cos(a.rotation.y);
   if(valid(x,z)){p.x=x;p.z=z}
   if(distance(p)<.59&&!rolling&&!hurt){roadHurt();hitBug(o);if(sequence)return}
  }
 }
 function motionState(h,name){
  // Start the next wrist movement from its last drawn position. The
  // offsets are visual only and never feed into combat or save data.
  const u=eye(h);
  h.shiftX=h.pivot.position.x*16-u.x;h.shiftZ=h.pivot.position.z*16-u.z;
  h.state=name;h.age=0;h.fromX=h.x;h.fromZ=h.z
 }
 function plan(mode,ticks){
  b.mode=mode;b.remaining=ticks;b.elapsed=0
 }
 function startPattern(){
  const row=R.patterns[phase()];
  const hands=b.hands.filter(h=>h.state==='guard');
  if(!hands.length)return;
  const move=row[b.anim++%8],hand=hands[Math.floor(gameRandom()*hands.length)];
  b.chosen=hand;b.pattern=move;
  if(move==='guard'){plan('ready',45);return}
  if(move==='ray'){
   plan('ray',30+80+10);sound(6);
   for(const h of hands)if(h!==hand)motionState(h,'protect');
   return
  }
  plan('attack',0);
  if(move==='beetles')for(const h of hands)motionState(h,'summon');
  else if(move==='sweep')motionState(hand,'sweep');
  else{
   hand.strikes=move==='slam'?3:1;
   motionState(hand,'lift');
   const other=hands.find(h=>h!==hand);
   hand.follow=other&&(move==='combo'||move==='double')?other:null
  }
 }
 function* shrink(){
  cancelGust();stopRoll();sound(6);
  burst('chip',...hero.position.toArray(),.8);
  yield {duration:.45,step(t){
   hero.rotation.y=4*pi*t;hero.scale.setScalar(1-.77*t)
  }};
  tiny=true;feet.scale.set(1.84*.23,1.4168*.23,1);hud();journeyGoal()
 }
 function clearRay(){
  b.ray.visible=false;
  for(const item of b.ray.children)item.visible=false
 }
 function beam(){
  const h=b.chosen,d=h.dir;
  if(h.state!=='guard'||b.remaining<=0){
   clearRay();b.glow=0;
   for(const other of b.hands)if(other.state==='protect')motionState(other,'guard');
   plan('ready',90);return
  }
  const time=b.elapsed;
  if(time<=30)return;
  // Each tick in sub_08034B38 creates a separate projectile. Track the
  // last ten emissions analytically, including the tail after firing stops.
  const u=b.x+13*d,v=b.z+19;
  b.ray.visible=true;
  for(const [age,item] of b.ray.children.entries()){
   const step=time-30-age;
   item.visible=step>0&&step<80;
   if(!item.visible)continue;
   const angle=d*(40-step)*pi/128;
   const x=u+8*age*sin(angle),z=v+8*age*cos(angle);
   const height=.33+(b.lift/16+1.31)*(1-age/9);
   item.position.set(x/16,height,z/16-(1-age/9)*.81);
   item.rotation.set(.72,b.age*.15,angle);
   item.scale.copy(item.userData.baseScale).multiplyScalar(1+.22*sin(.8*age-.38*time));
   if(far(x,z)<8&&!tiny&&!rolling&&!hurt){
    clearRay();begin(shrink());return
   }
  }
 }
 // Cartridge offsets 0xCFD19 aim the fist, not the bracelet's arrow box.
 function strikePoint(h){return {x:h.x-16*h.dir,z:h.z+12}}
 function grapple(h){
  if(hurt||rolling||sequence||tiny)return;
  h.pounds=2;h.prev=hero.position.clone();
  motionState(h,'crush');
  begin((function*(){
   const x=h.x,z=h.z;
   cue(hero,'dmg_air');sound('crack');
   // Follow the captured hand back to its attack station.
   yield {duration:68/60,step(t){
    h.x=x+(h.restX-x)*t;h.z=z+(h.restZ-z)*t;
    h.fold=.6+.7*clamp(t*4);
    carry(h,clamp(t*4))
   }};
   yield wait(30);
   yield* pound(h,33,1)
  })())
 }
 function carry(h,mix=1){
  pose(h);
  hero.position.set((h.x-17*h.dir)/16,(h.air+9)/16,(h.z+10)/16);
  if(mix<1)hero.position.lerp(h.prev,1-mix)
 }
 function* pound(h,height,speed){
  yield timed(Math.ceil((height-h.air)/speed),()=>{h.air=Math.min(height,h.air+speed);carry(h)});
  yield timed(Math.ceil(height/4),()=>{h.air=Math.max(0,h.air-4);carry(h)});
  sound('roadLand');burst('stone',hero.position.x,.16,hero.position.z,.95)
 }
 function crush(h){
  // sub_0803ACC0 applies ModHealth(-4) on each landing. Apply each
  // between cutscenes so lethal hits use the normal arena recovery.
  roadHurt(.5,.5);
  if(sequence)return;
  begin((function*(){
   if(--h.pounds){
    yield wait(12);yield* pound(h,42,2);return
   }
   yield wait(60);
   const from=hero.position.clone();
   const target=new V(from.x,.04,Math.min(10.25,from.z+2.25));
   if(!valid(target.x,target.z))target.copy(h.prev);
   yield {duration:.42,step(t){
    h.fold=1.3*(1-t);pose(h);hero.position.lerpVectors(from,target,t);
    hero.position.y+=1.34*sin(pi*t)
   }};
   release(hero);hurt=.5;motionState(h,'return')
  })())
 }
 function handTick(h,index){
  if(h.hurt>0)h.hurt--;
  const t=++h.age,home=R.hover[((b.age>>4)+3+2*(1-index))&7]-4;
  rest(h);
  switch(h.state){
   case 'broken':case 'stun':
    h.air=0;
    if(--h.v.remaining<=0){
     h.pivot.visible=true;h.v.damage=0;h.v.remaining=0;h.fold=0;
     motionState(h,'return')
    }
    break;
   case 'fall':
    h.air=Math.max(0,home-t*t/16);
    if(t>=18){
     h.v.remaining=600;h.v.damage=0;motionState(h,'stun');
     sound('roadLand');burst('chip',h.x/16,.3,h.z/16,.86);journeyGoal(false)
    }
    break;
   case 'guard':h.air=home;h.fold=.03*(1+sin(t*.19));break;
   case 'protect':h.fold=.92;break;
   case 'lift':
    h.fold=clamp(t/16);h.air=Math.min(80,home+t*2);
    if(h.air>=80)motionState(h,'track');
    break;
   case 'track':{
    const x=clamp(X()+h.dir*16,24,344),z=clamp(Y()-12,b.z+8,162);
    const dist=hypot(x-h.x,z-h.z),mix=Math.min(1,2.5/Math.max(.1,dist));
    h.x+=(x-h.x)*mix;h.z+=(z-h.z)*mix;
    if(dist<=8||t>=180)motionState(h,'pause');
    break
   }
   case 'pause':if(t>=10)motionState(h,'slam');break;
   case 'slam':
    h.air=Math.max(0,80-t*4);
    if(!h.air){
     const q=strikePoint(h);sound('roadLand');burst('stone',q.x/16,.18,q.z/16,.94);
     if(far(q.x,q.z)<23)roadHurt();
     // Signal the second hand on impact. Link can interrupt the chain
     // by stunning the unused bracelet before the first fist lands.
     if(h.follow?.state==='guard'){
      const next=h.follow;next.strikes=1;next.follow=null;
      motionState(next,b.pattern==='combo'?'sweep':'lift')
     }
     h.follow=null;
     motionState(h,'land')
    }
    break;
   case 'land':if(t>=10)motionState(h,--h.strikes?'lift':'return');break;
   case 'crush':crush(h);break;
   case 'sweep':{
    // The wrist rises north for 30 ticks, arcs towards Link in
    // 32-direction steps and commits to his column on reaching his row.
    h.air=home;
    if(t<=30){h.z-=.5;h.fold=.61*t/30;h.target=null;break}
    if(h.target===null){
     const a=Math.min(16,Math.floor((t-30)/4))*pi/16;
     h.x+=2*h.dir*cos(a);h.z+=2*sin(a);
     h.fold=.6*(1-clamp((t-30)/32));
     if(t>=62&&(h.z>=Y()||t>=94))h.target=X()
    }else{
     h.x-=h.dir*2;
     if((h.x-h.target)*h.dir<0){motionState(h,'return');break}
    }
    if(t>=62&&far(h.x-18*h.dir,h.z+10)<17)grapple(h);
    break
   }
   case 'summon':
    h.air=t<16?home+1.6*t:t<26?32:Math.max(0,32-4*(t-26));
    h.fold=clamp(t/16);
    if(t===34){
     h.spawns=3;
     const q=eye(h);sound('roadLand');
     burst('stone',q.x/16,.2,q.z/16,.84);if(far(q.x,q.z)<23)roadHurt()
    }
    if(t>34&&t<204&&(274-t)%16===0)beetle(h);
    if(t>=274)motionState(h,'return');
    break;
   case 'return':{
    const f=clamp(t/26);
    h.x=h.fromX+(h.restX-h.fromX)*f;h.z=h.fromZ+(h.restZ-h.fromZ)*f;h.air=home*f;h.fold=1-f;
    if(f===1)motionState(h,'guard');
    break
   }
  }
 }
 function bodyTick(){
  const s=status();
  if(s.fall){
   const n=--s.fall;
   b.shake=1.6*sin(n*.45);b.lift=10*clamp(n/14);
   if(!n){b.shake=0;s.down=1800;sound('roadLand');burst('stone',b.x/16,.25,b.z/16,1.67);journeyGoal()}
   return
  }
  if(s.down){
   if(!--s.down){
    for(const h of b.hands){h.v.remaining=1}
    plan('ready',90);journeyGoal(false)
   }
   return
  }
  b.lift=R.hover[(b.age>>4)&7];b.elapsed++;b.remaining--;
  if(b.mode==='ready'){
   b.x+=clamp(184-b.x,-1,1);
   if(b.remaining<=0)startPattern()
  }else if(b.mode==='ray')beam();
  else if(b.mode==='attack'){
   if(b.pattern==='slam'||b.pattern==='double'){
    b.x=clamp(b.x+clamp(X()-b.x,-1,1),144,224)
   }
   if(b.hands.every(h=>['broken','stun','guard','fall'].includes(h.state)))plan('ready',90)
  }
  if(sequence)return;
  for(const [k,h] of b.hands.entries()){
   handTick(h,k);if(sequence)return
  }
  crawl()
 }
 // Each new entry selects one of the other five pillars. Keep that
 // selection and current health across a save made inside the head.
 function choosePillar(){
  const s=status(),previous=s.pillar;
  const order=R.pillars.map((_,k)=>k).filter(i=>i!==previous);
  s.pillar=order[Math.floor(gameRandom()*order.length)];
  s.floor=phase()===0?60:phase()===1?30:0
 }
 function* enter(){
  const s=status(),first=s.health>=61,which=first?'mazaal1':'mazaal0';
  choosePillar();
  s.hands=[];s.fall=s.down=0;delete s.x;
  if(!first)fortRoute.digReset(which);
  const [x,y]=R.enter[first?0:1];
  yield* fortRoute.go(which,x,y,1,true);hero.rotation.y=pi;journeyGoal()
 }
 function interior(){
  const s=status();
  if(s.pillar<0||s.floor===undefined)choosePillar();
  const record=fortROM.entities[room].find(e=>e.kind==='enemy'&&e.subtype===55);
  b.next=1200;
  b.pillars=R.pillars.map(([X,Y],k)=>{
   const x=X/16,z=Y/16,i=cell(x,z),core=k===s.pillar;
   const obj=group(active,x,groundHeight(x,z),z);
   if(core)obj.userData.rom=record.addr;
   obj.name=core?'Mazaal core':'Mazaal pillar';
   const shade=core?0xbd6b19:0x95ffaf;
   shrineModel('ObjPedestal',obj,0,0,1.02,.16,1.02,.02,0,shade,core?0x604212:0x224c28);
   shrineModel('StonePillar',obj,0,0,.92,1.48,.94,.13,0,shade,core?0x773b0a:0x154628);
   shrineModel('ObjPedestal',obj,0,0,.99,.24,.99,1.49,0,0xffed57,0xbe8219);
   if(core){
    b.crystals=[];
    for(const dir of [-1,1]){
     b.crystals.push(shrineModel('ObjBlueQuartz',obj,dir*.54,.04,.28,.6,.35,.74,.27,0x78edff,0x0b80f0))
    }
    shrineModel('GleerokHeart',obj,0,.48,.78,.88,.38,.43,0,0xffac20,0xbd6001);
    const facet=shrineModel('GleerokHeart',obj,0,.58,.58,.67,.35,.54,0,0x68dfff,0x00a1ff);
    shrineModel('GleerokHeart',obj,-.085,.76,.19,.16,.09,.91,0,0xffffff,0xbfffff);
    b.core=group(obj,0,1.82,.12);
    shrineModel('ObjBlueQuartz',b.core,0,0,.51,.73,.51,-.22,.3,0xfeffe8,0x55beff);
    b.face=facet
   }
   landTypes[i]=0x4022;groundCodes[i]=15;
   return {x,z,i,obj,core,active:true}
  })
 }
 function removePillar(a){
  a.active=a.obj.visible=false;groundCodes[a.i]=0;landTypes[a.i]=755;
  burst('stone',a.x,1,a.z,1.28);
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
   if(dx||dz)fortRoute.clearSoil(a.x+dx,a.z+dz)
  }
 }
 function damageCore(a,power){
  const s=status();
  b.cool=15;burst('chip',a.x,1.25,a.z+.27,.83);sound('crack');
  s.health=Math.max(0,s.health-power);
  if(s.health&&s.health>=s.floor)return;
  s.health=s.floor;removePillar(a);
  if(!s.health){
   for(const p of b.pillars)if(p.active)removePillar(p);
   b.death=true;begin(defeatedInside())
  }else begin(eject(true))
 }
 function seeker(x,z,y){
  const o=group(active,x,y,z);
  shrineModel('GleerokHeart',o,0,0,.93,.93,.93,-.47,0,0x4e0935,0x410044);
  for(let i=0;i<5;i++){
   const a=i*2*pi/5;
   shrineModel('ObjBlueQuartz',o,.39*sin(a),.39*cos(a),.19,.25,.19,-.18,a,0xff55d8,0xea1281)
  }
  o.alive=true;o.life=0;b.seekers.push(o);return o
 }
 function interiorTick(){
  if(b.cool)b.cool--;
  if(!--b.next){
   if(b.seekers.filter(o=>o.alive).length<8){seeker(W/2,.5,1.5);b.next=600}
   else b.next=120
  }
  for(const o of b.seekers){
   if(!o.alive)continue;
   const p=o.position;
   o.life++;o.rotation.y+=.16;
   if(o.dive){
    p.y=Math.max(.31,p.y-.17);
    if(distance(p)<.77&&!rolling){begin(eject(false,o));return}
    if(!--o.dive)o.life=0
   }else{
    const d=distance(p),n=Math.min(d,.045)/Math.max(d,.001);
    p.x+=(hero.position.x-p.x)*n;p.z+=(hero.position.z-p.z)*n;
    p.y=Math.min(1.5,p.y+.11);
    if(d<.5)o.dive=12
   }
  }
 }
 function* eject(forced,existing=null){
  const p=hero.position,ball=existing||seeker(p.x,p.z,8);
  stopRoll();cancelGust();sound(6);
  if(forced)yield {duration:16/60,step(t){ball.position.y=8-7.5*t;ball.rotation.y=t*4*pi}};
  const a=p.clone(),target=new V(136/16,1.5,18);
  yield {duration:24/60,step(t){p.y=.04+1.5*t;ball.position.copy(p);ball.rotation.y+=.1}};
  yield wait(20);a.copy(p);
  yield {duration:a.distanceTo(target)*16/180,step(t){
   p.lerpVectors(a,target,t);ball.position.copy(p);ball.rotation.y+=.19
  }};
  yield* fortRoute.go(arena,...R.returns[0],1,true);hero.rotation.y=0;journeyGoal()
 }
 const at=(e,x,y)=>abs(x-e.x)<=e.rx&&abs(y-e.y)<=e.ry;
 const atMouth=()=>abs(X()-b.x)<=3&&abs(Y()-(b.z+13))<=3;
 function timed(frames,step){
  let done=0;
  return {duration:frames/60,step(t){while(done<Math.round(t*frames))step(++done)}}
 }
 function* defeatedInside(){
  // MazaalMacroDefeated and PlayerDefeatedMazaal run concurrently. The
  // final MoveTo starts at sync flag 2. The exit interrupts it 12 ticks in.
  const key='PlayerDefeatedMazaal';
  const [delay,exitDelay]=timing('MazaalMacroDefeated');
  yield wait(delay);
  const rotations=timing(key,'SetAnimationState');
  let ticks=0;
  const shake=()=>{
   if(++ticks%16===0){
    burst('stone',3+gameRandom()*(W-6),.61,4+gameRandom()*(H-8),1.25);
    sound('roadLand')
   }
  };
  for(const [k,n] of timing(key).entries()){
   if(k)hero.rotation.y=pi-pi*rotations[k-1]/4;
   yield timed(n,shake)
  }
  const action=motion(hero,moves(key)[0],timing(key,'SetEntitySpeed')[0]/256);
  yield timed(exitDelay,n=>{action.step(clamp(n/(60*action.duration)));shake()});
  yield* fortRoute.go(arena,...R.returns[1],1,false);hero.rotation.y=pi
 }
 function* shattered(){
  b.death=false;setView(b.head,1.11);
  yield timed(252,n=>{
   const t=252-n;
   if(t>192)b.shake=sin(t*pi/2);
   else if(!(t&31)){
    const [dx,dz]=R.impacts[t>>5];
    burst('stone',(b.x+dx)/16,1.2,(b.z+dz)/16,1.43);
    sound('bombBoom');b.glow=1
   }else b.glow=0;
   draw()
  });
  const point=b.head.position.clone();aim={position:point};
  burst('enemy',...point.toArray(),2.14);
  b.head.visible=b.shade.visible=false;
  yield wait(180);sound(3);open();yield wait(90);
  prize();yield wait(120);aim=null;
  fort().boss=fort().flags[0x31]=true;fortRoute.milestone(100);journeyGoal()
 }
 function update(dt){
  if(!b||!here()||sequence)return false;
  const s=status(),e=fortROM.exits[room][0];
  if(inside(room)){
   if(Y()<e.y-e.ry)b.atExit=false;
   if(!b.atExit&&at(e,X(),Y())){begin(fortRoute.go(e.to,e.tx,e.ty,e.layer,true));return true}
  }else if(fort().boss){
   if(!at(e,X(),Y()))b.atExit=false;
   if(b.atWarp&&distance(b.warp.position)>=.43)b.atWarp=false;
   if(b.heart&&distance(b.heart.position)<.86){begin(rewarded());return true}
   if(b.warp&&!b.atWarp&&distance(b.warp.position)<.43){begin(leave(b.warp));return true}
   if(!b.atExit&&at(e,X(),Y())){begin(fortRoute.go(e.to,e.tx,e.ty,e.layer,false));return true}
   return false
  }else{
   if(b.intro){begin(entrance());return true}
   if(b.death){begin(shattered());return true}
   // sub_08034C00 tests a 3 px region at the mouth, below the head.
   if(!atMouth())b.atMouth=false;
   if(s.down&&tiny&&!b.atMouth&&atMouth()){
    begin(enter());return true
   }
  }
  b.steps+=dt*60;
  while(b.steps>=.999999&&!sequence){
   b.steps--;b.age++;
   if(inside(room))interiorTick();else bodyTick()
  }
  return !!sequence
 }
 function animate(dt){
  if(!b||!here())return;
  if(b.heart){b.heart.rotation.set(-.86,.44*sin(3*time),0);b.heart.position.y=.53+.13*sin(time*3)}
  if(b.warp)b.warp.rotation.y+=dt*1.3;
  if(inside(room)){
   if(b.core){
    b.core.rotation.y+=dt*2;b.core.position.y=1.96+.12*sin(6*time);
    const beat=sin(.118*b.age);
    b.core.scale.setScalar(1.09+.18*beat);
    for(const [k,g] of b.crystals.entries()){
     g.rotation.z=(k?-1:1)*(.46+.22*beat);
     g.rotation.y=.27+b.age*.035
    }
   }
   if(b.face)b.face.visible=!b.cool||!!(b.cool&2)
  }else if(!sequence&&!fort().boss)draw()
 }
 return {here,reset,populate,update,animate,blocked,rollBlocked,arrow,hit,objective,advice,eye,get state(){return b}}
})();
