'use strict';
// Positions are in tiles, with 16 USA pixels per tile. The room entry
// owns the player transform. Only the six neck joints follow the head.
const gleerok=(()=>{
 const r=gleerokROM,unit=Math.PI/16,clip=t=>Math.max(0,Math.min(1,t));
 const angleDiff=(a,b)=>((b-a+48)%32)-16;
 const random=n=>Math.floor(gameRandom()*n);
 const paletteTime=r.crust.filter((_,i)=>!(i%2)).reduce((a,v)=>a+v,0);
 const sweepFrames=r.intro.reduce((n,v,i)=>n+(i%2?0:v+1),0);
 let b=null,thought;
 function noise(name){
  effects['gleerok'+name]={
   rise:'SE_ENE_DEGUFLAME/053_0009_SE_ENE_DEGUFLAME_DEMO_OUT1',
   dive:'SE_ENE_DEGUFLAME/053_0003_SE_ENE_DEGUFLAME_DIVE',
   magma:'SE_ENE_DEGUFLAME/053_0008_SE_ENE_DEGUFLAME_DEMO_MAGMA',
   shot:'SE_ENE_DEGUFLAME/053_0001_SE_ENE_DEGUFLAME_ATTACK',
   hit:'SE_ENE_DEGUFLAME/053_0000_SE_ENE_DEGUFLAME_DAMAGE',
   shatter:'SE_ENE_DEGUFLAME/053_0005_SE_ENE_DEGUFLAME_MASK_BREAK',
   death:'SE_ENE_DEGUFLAME/053_0013_SE_ENE_DEGUFLAME_DEAD_VO'
  }[name];sound('gleerok'+name)
 }
 function weighted(weights){
  let k=random(256);
  for(let i=0;i<weights.length;i++)if((k-=weights[i])<0)return i;
  return 0
 }
 function reset(){
  if(!b)return;
  for(const [i,f] of b.fires)b.floor[i]=f.userData.original;
  b.head.animation.skeleton.dispose();
  for(const mat of b.materials)mat.dispose();
  b.root.removeFromParent();b=null
 }
 function privatePaint(o,flash=false){
  // Plates, horns and cave rocks normally share finishes with other actors.
  // Clone once per finish for this encounter, including the native skin.
  const paints=new Map();
  o.traverse(m=>{
   if(!m.isMesh)return;
   const base=m.material;
   if(!paints.has(base)){
    const mat=base.clone();
    paints.set(base,mat);b.materials.push(mat);
    if(flash)b.skin.push({mat,base})
   }
   m.material=paints.get(base)
  });
  return o
 }
 const hitDuration=18,red=new T.Color(0xff300b),afterglow=new T.Color(0x940900),orange=new T.Color(0xdf5306);
 function hitFlash(){
  if(!b.inv&&!b.lit)return;
  // One hot impact followed by a red afterglow over the damage cooldown.
  const strength=clip(2*b.inv/hitDuration),heat=clip(2*b.inv/hitDuration-1);
  for(const {mat,base} of b.skin){
   mat.color.copy(base.color).lerp(red,.91*strength);
   mat.emissive.copy(base.emissive).lerp(afterglow,.9*strength).lerp(orange,heat)
  }
  b.lit=b.inv>0
 }
 function shell(){
  // The molten shell and exposed blue-and-bone torso are separate. A Cane
  // hit launches only the shell, leaving the central heart in place.
  const core=group(b.root,b.x,-.16,b.z-.5),shell=group(b.root,b.x,-.16,b.z-.5);
  shrineModel('ObjCaveRock',core,0,0,2.85,.74,2.85,0,0,0x4246c8,0x0c125c);
  b.ribs=[];
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,q=group(core,0,0,0);
   q.rotation.y=a;
   shrineModel('GleerokPlate',q,0,.92,1.07,.42,.92,.35,.32,0xfff3e8,0xb7a891);
   shrineModel('GleerokSpine',q,-.12,.73,.32,.64,.34,.64,-.32,0xff281a,0x930309).rotation.x=1.28;
   b.ribs.push(q)
  }
  shrineModel('GleerokHeart',core,0,0,1.15,.42,1.15,.51,0,0x351847,0x210b22);
  b.heart=shrineModel('GleerokHeart',core,0,0,.72,.72,.72,.61,0,0xff4940,0x821000);
  // The molten rim, dark vent and five fins turn with the carapace.
  // These are reduced copies of the supplied Degu Tail core and thorn.
  const rock=shrineModel('ObjSplitCaveRock',shell,0,0,3.03,1.39,3.02,0,.4,0xff712d,0xaa2000);
  const rim=shrineModel('GleerokHeart',shell,0,0,1.46,.53,1.46,1.05,0,0xff833d,0xc43205);
  shrineModel('GleerokHeart',shell,0,0,1.13,.37,1.13,1.26,0,0x3e110e,0x1d0712);
  b.vent=shrineModel('GleerokHeart',shell,0,0,.54,.42,.54,1.41,0,0xffca34,0xffbb17);
  const fins=group(shell);
  for(let i=-2;i<=2;i++){
   const q=group(fins);
   q.rotation.y=i*1.17;
   const fin=shrineModel('GleerokSpine',q,0,.91,.85,i?1.14:1.55,.76,.76,0,0xff712d,0xaa2000);
   fin.rotation.x=i?.87:.65
  }
  privatePaint(shell);
  b.crust=[rock,rim,fins].map(q=>q.getObjectByProperty('isMesh',true).material);
  b.shell=shell;b.core=core
 }
 function dragon(){
  shell();
  for(let i=0;i<5;i++){
   const q=group(b.root);
   shrineModel('GleerokPlate',q,0,0,1.03,.86,.89,-.41,0,0xffede0,0xb9afa1);
   shrineModel('GleerokPlate',q,0,-.23,1.03,.79,.53,-.42,0,0x5067fe,0x171b61);
   for(const sign of [-1,1]){
    const spine=shrineModel('GleerokSpine',q,.4*sign,-.04,.22,.46,.24,.08,0,0xffbe29,0xbc4d08);
    spine.rotation.z=-sign*1.04
   }
   b.segments.push(q)
  }
  const joint=b.joint=group(b.root);
  b.head=asset('GleerokHead',joint,0,-.55,-1.62,-.54);
  for(const sign of [-1,1]){
   const horn=shrineModel('GleerokSpine',b.head.headSocket,sign*.67,1.02,.52,1.39,.51,1.03,0,0xff4647,0x85070a);
   horn.rotation.set(-1.07,0,-sign*.66)
  }
  privatePaint(b.core,true);
  // The head and all five links share the parent's hit timer (sub_0802D86C).
  const neck=group(b.root);
  neck.add(...b.segments,joint);
  privatePaint(neck,true);
  const fire=b.breath={value:0};
  b.head.traverse(m=>{
   if(m.isSkinnedMesh&&m.name.endsWith('MI_head')){
    // Keep the native creases, teeth and mouth shadows in the GBA's
    // ivory bone palette. Eyes and irises use their original materials.
    m.material.onBeforeCompile=shader=>{
     shader.uniforms.breath=fire;
     shader.vertexShader='varying vec3 skull;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nskull=position;');
     shader.fragmentShader='varying vec3 skull; uniform float breath;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       float ivory=dot(diffuseColor.rgb/max(diffuse,vec3(.0001)),vec3(.3,.56,.14));
       float crown=(1.-smoothstep(.72,1.14,skull.z))*smoothstep(.84,1.26,skull.y);
       vec3 helm=mix(vec3(1.,.91,.82),vec3(.88,.034,.017),crown);
       diffuseColor.rgb=diffuse*helm*min(1.,ivory*1.89+.07);
       totalEmissiveRadiance+=vec3(.32,.012,.008)*crown;
       float snout=smoothstep(.78,2.1,skull.z);
       float jaw=1.-smoothstep(.42,.91,skull.y);
       totalEmissiveRadiance+=vec3(1.,.195,.012)*breath*snout*(.29+1.5*jaw);
     `)
    }
   }
  });
 }
 function populate(){
  reset();
  if(room!=='gleerok')return;
  const pool=land.getObjectByName('Gleerok lava');
  if(dungeon.fire||dungeon.flame.boss){if(pool)pool.visible=false;return}
  const e=flameROM.waves.gleerok.find(e=>e.subtype===36);
  b={x:e.x/16,z:e.y/16,root:group(active),pool,segments:[],hazards:[],materials:[],skin:[],
   floor:flames.layers[2].types,fires:new Map(),
   phase:0,hp:255,tick:0,carry:0,turn:16,yaw:16,pitch:9,extent:1,recline:0,arm:0,
   lock:0,shots:0,repeat:0,sweep:0,flood:0,elapsed:0,mode:'track',inv:0};
  b.root.name='Gleerok';b.root.userData.rom=e.addr;
  dragon();delay();
  if(!dungeon.flame.gleerokIntro){b.mode='intro';b.extent=0}
  draw()
 }
 function draw(){
  const {x,z,turn,extent,recline,segments,shell,heart,core,joint}=b;
  const exposed=b.mode==='open'||b.mode==='sink'||b.mode==='dying';
  const rise=clip(extent*2),px=sin(turn*unit),pz=-cos(turn*unit);
  const pitch=b.pitch*unit,base=(33-Math.min(15,Math.round(abs(angleDiff(0,turn)))))/16;
  const level=.28+.94*(1-recline);
  // The travelling bulge reaches the jaw just before the 34th tick.
  // Keep the fireball origin, all six pivots and the fallen bridge fixed.
  const charging=b.mode==='charge',sweeping=b.mode==='sweep';
  const shot=charging?b.elapsed/34:0;
  const heat=charging?clip((shot-.46)*2.1):sweeping?.82+.18*cos(b.elapsed*pi/(b.sweep?3:6)):0;
  b.breath.value=b.inv?0:heat;
  let tx=x+px*base,tz=z+pz*base-.5*(1-recline),y=level;
  core.visible=extent>0;
  core.position.y=-1.52+1.36*rise;
  hitFlash();
  const retreat=b.mode==='open'&&b.remaining<120;
  const period=retreat?26:44;
  const pulse=b.tick%period/period;
  const beat=sin(pi*clip(pulse*5))+.57*sin(pi*clip((pulse-.28)*6));
  for(const [i,rib] of b.ribs.entries()){
   rib.rotation.y=i*pi/3+.09*beat;
   rib.rotation.x=retreat?-.14-.11*sin(b.tick*.57):-.04*beat
  }
  heart.scale.setScalar((1+.23*beat+.2*sin(pi*b.inv/hitDuration))*(exposed?1:.76));
  const gem=heart.children[0].material;
  gem.emissive.setHex(b.inv?0xffdda0:0x9a0a02);
  gem.emissiveIntensity=b.inv?1:1+(retreat?2.45:.93)*beat;
  shell.visible=!exposed&&extent>.18&&(b.mode!=='flip'||b.elapsed<70);
  const t=b.mode==='flip'?clip(b.elapsed/70):0;
  // Q8.8 gravity 24, initial speed 3 px/tick. Pause the shell at the
  // apex while it turns, then break it into eight chips on landing.
  const flight=t?Math.min(b.elapsed,32)+Math.max(0,b.elapsed-38):0;
  shell.position.y=core.position.y+flight*(3-flight*12/256)/16;
  shell.rotation.x=t*2*Math.PI;shell.rotation.y=-turn*unit;
  let color=0;
  for(let n=0,i=0;i<r.crust.length&&b.arm>=n+r.crust[i];i+=2){
   n+=r.crust[i];color=r.crust[i+3]||203
  }
  const hot=b.arm<paletteTime||b.mode==='intro';
  b.vent.visible=hot;
  b.vent.scale.setScalar((.57+.07*sin(b.tick*.23))*(1-clip((b.arm-paletteTime+32)/32)));
  const heatColor=[0xb12204,0xc63505,0xe4490e,0x802801][(color-204)&3];
  for(const [i,mat] of b.crust.entries()){
   mat.emissive.setHex(hot?(i?0xff6908:heatColor):i?0x666f89:0x252842);
   mat.color.setHex(hot?0xff8440:i===1?0x101e43:0xd9d8ed);
   mat.roughness=hot?.25:.63;
   mat.emissiveIntensity=hot?1+.2*sin(.14*b.tick):.85
  }
  for(let i=0;i<=5;i++){
   const q=i===5?joint:segments[i];
   const a=(turn+angleDiff(turn,b.yaw)*(i/5))*unit;
   const s=clip(extent*6-(5-i));
   const h=pitch*(.73+.27*i/5);
   q.visible=s>0;
   q.position.set(tx,-.34+(y+.34)*rise,tz);
   q.rotation.y=Math.PI-a;
   if(retreat)q.rotation.z=.085*sin(.57*b.tick-i);
   else q.rotation.z=0;
   q.scale.setScalar(s);
   if(i===5)break;
   // The cold outer plates stay intact during the original five-cell
   // pulse. Their tips spread as heat passes, then settle back.
   const pressure=charging?clip(1-abs(shot*6.8-i-.56)):sweeping?.49+.39*sin(.36*b.tick-i):0;
   const flex=(1-recline)*(.035*sin(.125*b.tick-i*.58)+.26*pressure);
   q.scale.x=s*(1+flex);q.scale.y=s*(1+flex*.68);
   q.children[1].visible=true;
   q.children[2].rotation.z=1.04+flex;
   q.children[3].rotation.z=-1.04-flex;
   const forward=(.25+.14*sin(h))*(1-recline)+.625*recline;
   tx+=sin(a)*forward*s;tz-=cos(a)*forward*s;
   y+=(.42*cos(.62*i)+.17*cos(h))*(1-recline)*s
  }
  joint.rotation.x=(charging?-.16-.16*sin(shot*pi):.08+.048*sin(.106*b.tick))*(1-recline);
  joint.rotation.z=sweeping?-.19*b.dir:0;
  if(b.pool){
   b.pool.scale.x=b.pool.scale.z=1+b.flood/4;
  }
 }
 function change(mode){
  b.mode=mode;b.elapsed=0
 }
 function delay(){
  b.shots++;
  b.lock=r.delays[weighted(r.weights)]
 }
 function bearing(){
  const p=hero.position;
  return (32+Math.round(Math.atan2(p.x-b.x,b.z-p.z)/unit))%32
 }
 function turnToward(yaw,speed){
  const diff=angleDiff(b.yaw,yaw);
  b.yaw=(32+b.yaw+Math.sign(diff)*Math.min(abs(diff),speed))%32;
  const gap=angleDiff(b.turn,b.yaw);
  if(abs(gap)>5)b.turn=(32+b.yaw-Math.sign(gap)*5)%32;
  return abs(diff)<=speed
 }
 const shellUp=()=>!!b&&['track','charge','sweep','windup'].includes(b.mode);
 const flippable=()=>shellUp()&&b.arm>=paletteTime;
 // The Cane uses the wide carapace hitbox. The first joint intercepts a
 // frontal shot. After the flip it becomes the start of the walkable neck.
 function cane(x,z){
  if(!shellUp())return false;
  const q=b.segments[0].position;
  if(hypot(x-q.x,z-q.z)<=r.hitboxes[2][6]/16){
   burst('chip',x,.7,z,.43);sound('block');return true
  }
  const [ox,oz,,,,,w,h]=r.hitboxes[0];
  if(abs(16*(x-b.x)-ox)>w||abs(16*(z-b.z)-oz)>h)return false;
  if(!flippable()){burst('chip',x,.9,z,.36);sound('block');return true}
  b.target=Math.round(b.turn/8)*8%32;
  b.start=b.turn;
  for(const seg of b.segments)seg.children[1].visible=true;
  change('flip');noise('hit');cue(b.head,'fear_st','fear_lp');
  return true
 }
 function height(x,z){
  if(!b||!(b.mode==='open'||b.mode==='sink'))return;
  const dx=x-b.x,dz=z-b.z,a=b.turn*unit;
  const along=dx*sin(a)-dz*cos(a),side=dx*cos(a)+dz*sin(a);
  const end=hypot(b.joint.position.x-b.x,b.joint.position.z-b.z);
  const retreat=b.mode==='sink'?clip((b.elapsed-r.sink)/60):0;
  if(retreat===0&&hypot(dx,dz+.5)<1.52)return .57;
  if(abs(side)>.64||along<end*retreat||along>end+1.35)return;
  return .57*clip(end+.92-along)
 }
 function safe(x,z){return height(x,z)!==undefined}
 function valid(x,z){
  if(!b)return;
  if(b.mode==='open'&&hypot(x-b.x,z-b.z+.5)<.44)return false
  if(safe(x,z))return true
 }
 function strike(x,z,rad,ranged=false){
  if(!b)return false;
  let cut=false;
  for(const fire of b.fires.values()){
   if(!fire.visible)continue;
   const p=fire.position;
   if(hypot(p.x-x,p.z-z)<=rad&&(ranged||roadItems.spinning||inSwordReach(p.x,p.z,rad))){
    extinguish(p.x,p.z);cut=true
   }
  }
  if(b.mode!=='open'||b.inv||b.broken||ranged)return cut;
  const cx=b.x,cz=b.z-.5;
  if(!safe(hero.position.x,hero.position.z)||hypot(x-cx,z-cz)>rad+.25)return cut;
  if(!roadItems.spinning&&!inSwordReach(cx,cz,rad+.25))return cut;
  b.hp-=4;b.inv=hitDuration;hitFlash();
  noise('hit');burst('chip',cx,.94,cz,.6);
  cue(b.head,'damage','fear_lp');
  if(b.hp<=r.thresholds[b.phase]){
   if(b.phase===2){
    b.hp=0;change('dying');begin(defeat())
   }else{
    b.broken=true;b.phase++;b.hp=255;
    b.remaining=Math.min(b.remaining,120)
   }
  }
  return true
 }
 function fireball(kind){
  const p=b.joint.position;
  const yaw=b.yaw*unit,x=p.x+sin(yaw),z=p.z-cos(yaw);
  const target=hero.position;
  const distance=hypot(x-target.x,z-target.z);
  // GleerokProjectile_Init stores distance in sixteenths of a pixel.
  // The short sweep scatters impacts by up to 511 units on either side.
  const scatter=kind===1?random(512)*(b.tick&1?-1:1):0;
  const frames=kind===2?24:Math.ceil(Math.max(32,Math.min(1024,Math.round(distance*256)+scatter))/32);
  const o=shrineModel('GleerokFlame',b.root,x,z,.62,.68,.62,p.y,0,0xff8828,0xff4002);
  // Keep the donor texture, but brighten its centre to white and leave
  // a golden edge so the stream remains distinct against the lava.
  const mesh=o.getObjectByProperty('isMesh',true);
  if(!b.fireFinish){
   b.fireFinish=mesh.material.clone();
   b.materials.push(b.fireFinish);
   b.fireFinish.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     float centre=smoothstep(.35,.91,abs(normal.z));
     totalEmissiveRadiance+=vec3(.36,.79,.64)*centre;
    `)
   }
  }
  mesh.material=b.fireFinish;
  const light=shrineModel('ObjBlueQuartz',b.root,x,z,.31,.7,.31,p.y,0,0xffda7c,0xffbb2f);
  b.hazards.push({kind,o,light,dx:sin(yaw)/8,dz:-cos(yaw)/8,y:p.y,frames,age:0});
  noise('shot')
 }
 function stone(){
  const k=random(4)*2;
  const [j,i]=k&2?[16,8]:[8,16];
  const x=Math.floor(b.x+(r.drops[k]+r.drops[j+random(j)])/16)+.5;
  const z=Math.floor(b.z+(r.drops[k+1]+r.drops[i+random(i)])/16)+.5;
  if(x<=5||x>=19||z<=2||z>=16)return;
  const o=shrineModel('ObjFallingRock',b.root,x,z,.84,.83,.84,10);
  const shadow=shrineModel('ObjCaveRock',b.root,x,z,.68,.028,.68,.02,0,0x1e0f0b);
  b.hazards.push({kind:3,o,shadow,age:0})
 }
 function clearHazards(){
  for(const a of b.hazards){a.o.removeFromParent();a.shadow?.removeFromParent();a.light?.removeFromParent()}
  b.hazards.length=0
 }
 // gleerokProjectile.c, sub_080A90D8. The rolling flame paints each
 // crossed tile once. Keep the floor hazard after the shot burns out.
 function ignite(a,p){
  if(p.x<0||p.z<0||p.x>=W||p.z>=H)return;
  const i=(p.z|0)*W+(p.x|0);
  if(i===a.tile)return;
  a.tile=i;
  if(b.floor[i]!==19&&b.floor[i]!==52)return;
  let f=b.fires.get(i);
  if(!f){
   // Reuse each tile's flame and its animation callback on later volleys.
   f=flameArt.floorFire((p.x|0)+.5,.08,(p.z|0)+.5,i);
   delete f.userData.vent;
   f.userData.original=b.floor[i];
   b.root.add(f);b.fires.set(i,f)
  }
  b.floor[i]=844;f.visible=true
 }
 function extinguish(x,z){
  if(!b||x<0||x>=W||z<0||z>=H)return false;
  const i=(z|0)*W+(x|0),f=b.fires.get(i);
  if(!f?.visible)return false;
  f.visible=false;b.floor[i]=52;
  flames.extinguish(f.position.x,f.position.z);
  return true
 }
 function floorHazards(){
  if(!b.flood&&!gust.active)return;
  for(const [i,f] of b.fires){
   const {x,z}=f.position;
   // The expanding pool restores the covered tiles without a drop.
   if(b.flood&&Math.max(abs(x-b.x),abs(z-b.z+.5))<4+b.flood){
    b.floor[i]=f.userData.original;f.visible=false
   }else if(gust.active&&f.visible){
    const dx=x-hero.position.x,dz=z-hero.position.z,d=hypot(dx,dz);
    if(d<=4.5&&dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)>=.89*d)extinguish(x,z)
   }
  }
 }
 function hazards(){
  const p=hero.position;
  for(let i=b.hazards.length-1;i>=0;i--){
   const a=b.hazards[i],{o,kind,frames,light,shadow}=a,q=o.position,n=++a.age;
   let remove=false;
   if(kind===3){
    // Drop from 160 px with Q8.8 gravity 24, including the initial -1 px/f.
    q.y=10-(n+24*n*(n-1)/512)/16;
    shadow.scale.x=shadow.scale.z=(.39+.024*n)/cache.ObjCaveRock.size.x;
    o.rotation.x+=.12;o.rotation.z+=.05;
    if(q.y<=0){
     extinguish(q.x,q.z);
     if(hypot(p.x-q.x,p.z-q.z)<.78)flames.hurt(1,q);
     burst('stone',q.x,.12,q.z,.55);remove=true
    }
   }else{
    const tail=n-frames;
    if(tail<=0||(kind===2&&tail<=15)){
     q.x+=a.dx;q.z+=a.dz;
     if(kind!==2&&n%31===0){
      const direction=Math.atan2(a.dx,-a.dz);
      const delta=Math.atan2(p.x-q.x,q.z-p.z)-direction;
      const next=direction+Math.max(-unit,Math.min(unit,Math.atan2(sin(delta),cos(delta))));
      a.dx=sin(next)/8;a.dz=-cos(next)/8
     }
     q.y=.08+a.y*clip(1-n/frames)
    }
    if(tail===0||kind===2&&tail>0&&tail<=15)ignite(a,q);
    o.rotation.y+=.32;
    // Trailing light follows the projectile in flight and points upward
    // on landing. A rolling shot can still hit until its 15th ground tick.
    const moving=tail<=0||kind===2&&tail<=15;
    light.position.copy(q);
    light.position.y+=.23;
    light.rotation.set(moving?-1.31:0,Math.atan2(a.dx,a.dz),0,'YXZ');
    light.scale.y=(.68+.13*sin(n*.55))/cache.ObjBlueQuartz.size.y;
    if((kind===2?tail<=15:tail<r.flare)&&q.y<p.y+1.17&&hypot(q.x-p.x,q.z-p.z)<.53&&flames.hurt(1,q)!==false)remove=true;
    // On the rim the newly lit floor takes over contact and dousing.
    if(kind!==2&&tail===0&&b.floor[a.tile]===844)remove=true;
    const life=kind===2?31:r.flare+r.embers;
    light.visible=tail<=life-r.embers;
    if(tail>life-r.embers)o.scale.multiplyScalar(.84);
    if(tail>=life||q.x<5||q.x>=19||q.z<2||q.z>=16)remove=true
   }
   if(remove){o.removeFromParent();shadow?.removeFromParent();light?.removeFromParent();b.hazards.splice(i,1)}
  }
  floorHazards();
  if(b.flood>0&&Math.max(abs(p.x-b.x),abs(p.z-b.z+.5))<4+b.flood)flames.hurt(1,{x:b.x,z:b.z-.5})
 }
 // sub_0802DDD8 chooses the windup offset and the sweep extent on
 // separate frames. In phase three a short turn can lead to a long wave.
 function sweepArc(){
  return b.sweep?(b.phase===2&&random(2)===0?12:6):4
 }
 function attack(){
  const pattern=r.patterns[b.phase];
  if(b.shots>pattern[3+weighted(pattern)]){
   b.shots=0;
   let sweep=b.phase?random(2):0;
   if(b.phase&&b.repeat>=2&&b.sweep===sweep)sweep^=1;
   b.repeat=b.phase?(sweep===b.sweep?b.repeat+1:1):3;b.sweep=sweep;
   const offset=sweepArc();
   b.dir=random(2)?-1:1;b.target=(32+b.turn+b.dir*offset)%32;
   change('windup')
  }else{
   b.burst=2;change('charge')
  }
  cue(b.head,'rush_sign','rush_sign_lp',.49)
 }
 function resume(){
  delay();change('track');cue(b.head,'wait')
 }
 function track(){
  const d=bearing(),diff=angleDiff(b.turn,d);
  if(abs(diff)>2){
   turnToward(d,(.1875+.0625*b.phase));
   b.turn=(b.turn+32+Math.sign(diff)*(.1875+.0625*b.phase))%32
  }else{
   b.turn=(32+b.turn+Math.sign(diff)*Math.min(abs(diff),.125))%32;
   turnToward((b.turn+32+4*sin(b.tick*.0314))%32,.125)
  }
  const p=hero.position,range=hypot(p.x-b.x,p.z-b.z);
  const target=Math.max(4,Math.min(10,10-Math.floor((16*range-96)/4)));
  b.pitch+=Math.sign(target-b.pitch)*Math.min(.125,abs(target-b.pitch));
  if(--b.lock<=0)attack()
 }
 function charge(){
  // sub_0802DCE0 aligns the jaw with Link before each shot, then locks
  // that heading through the six-cell charge. A sidestep beats one aim.
  if(b.elapsed===1&&!turnToward(bearing(),.125)){b.elapsed=0;return}
  if(b.elapsed===34){
   fireball(0);
   if(--b.burst){b.elapsed=0;cue(b.head,'rush_sign','rush_sign_lp',.49)}
   else resume()
  }
 }
 function sweep(){
  const rate=b.sweep?.0625:.125;
  b.yaw=(32+b.yaw-b.dir*rate)%32;
  const gap=angleDiff(b.turn,b.yaw);
  if(abs(gap)>5)b.turn=(32+b.yaw-5*Math.sign(gap))%32;
  if(b.elapsed%(b.sweep?6:12)===0)fireball(b.sweep?2:1);
  if(b.elapsed>=b.arc*2/rate)resume()
 }
 function flip(){
  const n=b.elapsed;
  b.turn=(32+b.start+angleDiff(b.start,b.target)*clip(n/32))%32;
  turnToward(b.turn,.25);
  if(n===70){
   noise('shatter');
   for(let i=0;i<8;i++){
    const a=unit*(4*i+2);
    burst('chip',b.x+.87*sin(a),.68,b.z-.5+.87*cos(a),.65)
   }
  }
  if(n>=70){
   b.shell.visible=false;
   const fall=32+r.tilt[b.target/8]*4;
   b.recline=clip((n-70)/fall);
   if(b.recline===1){
    b.turn=b.yaw=b.target;
    b.remaining=360;change('open');noise('hit');
    const p=b.joint.position;
    burst('chip',p.x,p.y,p.z,.8)
   }
  }
 }
 function sink(){
  // Animation 0x4e opens the sink sequence after four fifteen-frame
  // cells, then the five neck links and head disappear ten ticks apart.
  const n=b.elapsed;
  if(n>=r.sink){
   b.extent=clip(1-(n-r.sink)/60);
   if(n%10===0){
    const p=b.segments[Math.min(4,Math.floor((n-r.sink)/10))].position;
    burst('chip',p.x,.14,p.z,.63)
   }
  }
  if(!b.extent){change('quake');noise('magma')}
 }
 function quake(){
  const n=b.elapsed;
  if(b.tick%16===0)stone();
  // gleerokParticle.c actions 1..4. Each quadrant waits 207 ticks,
  // grows for 601 (0x7000 down to 0x2000), holds and contracts.
  if(b.broken){
   if(n===1){b.affine=0x10000*256;b.speed=0x7000}
   if(n>207&&n<=808){
    b.affine-=b.speed;b.speed=Math.max(0x2000,b.speed-0x100)
   }else if(n>929)b.affine=Math.min(0x10000*256,b.affine+0x10000);
   b.flood=4*(256/Math.floor(b.affine/65536)-1);
   if(n<=929||b.flood>0)return;
   if(!b.cooldown)b.cooldown=16*11;
   if(--b.cooldown)return
  }else if(n<240)return;
  b.broken=false;
  b.turn=b.yaw=Math.round(bearing()/8)*8%32;
  b.recline=0;b.pitch=9;b.arm=0;change('rise');
  noise('rise');cue(b.head,'wait')
 }
 function step(){
  b.tick++;b.elapsed++;
  if(b.inv)b.inv--;
  if(!['flip','open','sink','quake'].includes(b.mode))b.arm++;
  switch(b.mode){
   case 'track':track();break;
   case 'charge':charge();break;
   case 'windup':
    if(turnToward(b.target,.25)){b.arc=sweepArc();change('sweep')}
    break;
   case 'sweep':sweep();break;
   case 'flip':flip();break;
   case 'open':
    if(b.remaining<120)b.core.position.x=b.x+((b.remaining%2)*2-1)/32;
    if(--b.remaining<0){
     b.core.position.x=b.x;noise('dive');change('sink')
    }
    break;
   case 'sink':sink();break;
   case 'quake':quake();break;
   case 'rise':
    b.extent=clip(b.elapsed/60);
    if(b.elapsed>=r.rise){
     // sub_0802E4C0 sets the attack counter to eight on resurfacing.
     // Later phases seed the repeat guard to force a rolling sweep.
     b.shots=8;
     if(b.phase){b.sweep=0;b.repeat=3}
     attack()
    }
    break
  }
  draw();hazards()
 }
 function update(dt){
  if(!b||room!=='gleerok'||b.mode==='intro'||b.mode==='dying')return;
  b.carry+=dt*60;
  while(b&&b.carry>=1){b.carry--;step()}
  if(b)advanceActor(b.head,dt,null)
 }
 function scripted(frames,render){
  let at=0;
  return {duration:frames/60,step(t,dt){
   while(at<Math.round(t*frames)){
    b.tick++;render(++at)
   }
   draw();advanceActor(b.head,dt||0,null)
  }}
 }
 function gesture(seq,n){
  for(let i=0;i<seq.length;i+=2){
   const count=seq[i]+1,dir=seq[i+1];
   if(n>count){n-=count;continue}
   if(n===1&&seq===r.intro)noise('hit');
   if(dir<2)b.yaw=(32+b.yaw+(dir?-.25:.25))%32;
   else b.pitch+=dir===2?-.25:.25;
   const diff=angleDiff(b.turn,b.yaw);
   if(abs(diff)>5)b.turn=(32+b.yaw-5*Math.sign(diff))%32;
   break
  }
 }
 function exclamation(age){
  if(age<0||age>45)return;
  if(age===45){b.bubble?.removeFromParent();return}
  const {durations,atlas}=r.bubble;
  if(!thought){
   const map=albedoMap(atlas);
   map.flipY=true;map.magFilter=map.minFilter=T.NearestFilter;
   map.repeat.x=1/durations.length;
   thought=new T.SpriteMaterial({map,depthTest:false,depthWrite:false})
  }
  if(!b.bubble){
   b.bubble=new T.Sprite(thought);b.bubble.renderOrder=40;
   b.root.add(b.bubble)
  }
  const p=hero.position;
  // (12, -24) ROM pixels along screen right and up, even as the view tilts.
  b.bubble.position.set(p.x+.75,p.y+1.5*viewAxis.z,p.z-1.5*viewAxis.y);
  let i=0;
  while(age>=durations[i])age-=durations[i++];
  thought.map.offset.x=i/durations.length
 }
 function* intro(){
  if(!b||b.mode!=='intro')return;
  // The GBA encounter is entirely visual. It pans from Link after the
  // three glances, waits for the rumble, then plays the 11 neck cues.
  noise('magma');
  yield scripted(151,n=>{
   if(n===31)hero.rotation.y=-Math.PI/2;
   if(n===61)hero.rotation.y=Math.PI/2;
   if(n===90){hero.rotation.y=Math.PI;cue(hero,'ev_kyoro');sound(7)}
   exclamation(n-90)
  });
  release(hero);noise('magma');
  const point=new V(b.x,.05,b.z);
  aim={position:point};
  yield wait(91);
  yield scripted(91,n=>{point.x=b.x+sin(2.4*n)*.064});
  point.x=b.x;noise('rise');
  yield scripted(r.rise*2,n=>{
   b.extent=clip(n/120);
   if(n%20===1)burst('chip',b.x,.08,b.z,.65)
  });
  cue(b.head,'rush_sign','rush_sign_lp');
  yield scripted(sweepFrames,n=>{
   gesture(r.intro,n);b.arm++
  });
  aim=null;cue(b.head,'wait');change('track');
  dungeon.flame.gleerokIntro=true
 }
 function* defeat(){
  clearHazards();noise('death');
  cue(b.head,'dead_st','dead');
  yield {duration:8/60,step(t){flash=.25*t;b.inv=hitDuration-Math.round(8*t);hitFlash()}};
  // sub_0802D170 relocates Link under white, before the death camera.
  placeAt(hero,0x98,0xd8);hero.rotation.y=Math.PI;
  const landing=(0xd8>>4)*W+(0x98>>4),fire=b.fires.get(landing);
  if(fire){fire.visible=false;b.floor[landing]=fire.userData.original}
  aim={position:new V(b.x,.1,b.z)};
  b.turn=b.yaw=16;b.recline=0;b.pitch=7;
  yield scripted(180,n=>{
   if(b.inv)b.inv--;
   gesture(r.dying,n);
   if(n%16===0){
    const p=b.segments[random(5)].position;
    burst('enemy',p.x,p.y,p.z,.77)
   }
   if(n%32===0)noise('death')
  });
  yield scripted(r.sink+60,n=>{
   b.extent=clip(1-(n-r.sink)/60);
   if(n%16===0)burst('enemy',b.x,.21,b.z-.5,.82)
  });
  noise('dive');
  const pool=b.pool;
  yield {duration:256/60,step(t){
   if(pool){
    pool.scale.setScalar(1-Math.floor(t*16)/16)
   }
  }};
  if(pool)pool.visible=false;
  reset();aim=null;
  yield* flames.victory()
 }
 return {populate,reset,intro,update,strike,extinguish,cane,valid,height,safe,
  get flippable(){return flippable()},get state(){return b}}
})();
