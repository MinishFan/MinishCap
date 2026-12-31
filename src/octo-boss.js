'use strict';
// OctorokBoss, FrozenWaterElement and FrozenOctorok. The fight advances in
// USA pixel coordinates at 60 ticks/s. Only the rendered actors use tiles.
const templeBoss=(()=>{
 const D=octoData,[spawn,element,,warp,heart]=D.extra,arena='h96_14',gallery='h96_8';
 const unit=Math.PI/128,rand=n=>Math.floor(gameRandom()*n);
 const frost=0x082852;
 const X=()=>hero.position.x*16,Z=()=>hero.position.z*16;
 const state=()=>temple.state(),chased=()=>temple.flag(0x9b)||state().boss;
 const activeRoom=()=>b?.root===active&&b.room===room;
 const gap=(x,z)=>hypot(X()-x,Z()-z);
 const clip=(n,a=0,c=1)=>Math.max(a,Math.min(c,n));
 const delta=(to,from)=>Math.atan2(sin(to-from),cos(to-from));
 const dry=(x,z)=>x>0&&z>0&&x<W*16&&z<H*16&&groundCodes[(z>>4)*W+(x>>4)]===0&&
  !(b.locked&&z<32&&x>=240&&x<288);
 const pivot=(x,z)=>groundHeight(x/16,z/16);
 const focusOn=o=>{aim={position:o.position,offsetZ:0,zoom:.88}};
 const step=(n,fn)=>({duration:n/60,step:t=>fn(n*t,t)});
 const patch=new Set();
 let b,flowerMesh;
 // FieldFlower1 is a pair of white blooms. Keep one bloom's original
 // vertices and UVs, without changing the flower clusters on the map.
 function blossom(socket){
  if(!flowerMesh){
   const mesh=asset('FieldFlower1',new T.Group()).children[0];
   const g=mesh.geometry,uv=g.attributes.uv,p=g.attributes.position,indices=[];
   for(let i=0;i<g.index.count;i+=3){
    const j=g.index.getX(i);
    if(uv.getX(j)>.5&&p.getX(j)+p.getZ(j)<0)
     indices.push(j,g.index.getX(i+1),g.index.getX(i+2))
   }
   flowerMesh=mesh.clone();
   flowerMesh.geometry=g.clone().setIndex(indices).translate(.26,0,.28)
  }
  const bloom=flowerMesh.clone();
  bloom.position.set(0,1.036,-.104);bloom.rotation.x=.21;
  bloom.scale.setScalar(.32);socket.add(bloom);return bloom
 }
 function choose(weights,values){
  let r=rand(256);
  for(let i=0;i<weights.length;i++)if((r-=weights[i])<0)return values[i];
  return values.at(-1)
 }
 function freezeSkin(material,ice,head,breath){
  // The GBA palettes change the shell separately from the warm feet
  // and ivory muzzle. Keep these masks pinned to the native bind pose.
  material.customProgramCacheKey=()=>head?'octo-shell':'octo-eyes';
  material.onBeforeCompile=shader=>{
   shader.uniforms.octoIce=ice;
   shader.uniforms.octoBreath=breath;
   shader.vertexShader='varying vec3 shellPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n shellPoint=position;');
   shader.fragmentShader='uniform float octoIce; uniform vec3 octoBreath; varying vec3 shellPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',[
    '#include <map_fragment>',
    'float shell = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));',
    'vec3 blue = sqrt(shell) * vec3(.042,.47,1.05);',
    // Keep the markings in bind space as the LA head and snout expand.
    head?`vec3 os=shellPoint;
     float row=abs(os.y-.647-.035*cos(os.x*17.));
     float spots=length(vec2(row,.67*abs(mod(os.x+.058,.116)-.058)));
     float freckles=(1.-smoothstep(.021,.029,spots))*smoothstep(.13,.25,abs(os.x));
     float shellMask=smoothstep(.18,.28,os.y);
     float crown=smoothstep(.725,.947,os.y);
     vec2 sprig=vec2(os.x,os.z+.145);
     float angle=atan(sprig.y,sprig.x);
     float leaf=length(sprig)-.243-.037*cos(7.*angle);
     float calyx=crown*(1.-smoothstep(-.008,.008,leaf));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.65,.32),freckles*.93);
     float veins=abs(sin(3.5*angle+.9*sin(length(sprig)*14.)));
     vec3 greens=mix(vec3(.015,.18,.042),vec3(.13,.54,.028),veins);
     greens=mix(vec3(.24,.115,.045),greens,smoothstep(.03,.16,veins));
     diffuseColor.rgb=mix(diffuseColor.rgb,greens,calyx);
     // Broad facets and a thin frost edge follow the head through its inhale.
     vec2 pane=mat2(.8,.6,-.6,.8)*(sprig+vec2(.24,-.31)*os.y)*6.5;
     vec2 tile=fract(pane);
     float side=step(1.,tile.x+tile.y);
     float hue=fract(dot(floor(pane),vec2(.38,.71))+side*.27);
     float edge=min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y));
     edge=min(edge,abs(tile.x+tile.y-1.));
     float sheen=1.-smoothstep(.0,.038,edge);
     blue=blue*(.69+.57*hue)+vec3(.58,.8,1.)*(.04+sheen*.18+hue*hue*.36);
     blue+=freckles*vec3(.39,.48,.42);
     vec3 rose=diffuseColor.rgb*vec3(1.,.51,.7)+vec3(.11,.005,.075);
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(rose,blue,shellMask),octoIce);`:
    `float lip=smoothstep(.384,.421,shellPoint.z);
     float opening=1.-smoothstep(.062,.092,length(vec2(shellPoint.x,shellPoint.y-.249)));
     vec3 porcelain=mix(vec3(1.,.82,.64),vec3(.024,.003,.018),opening);
     float band=smoothstep(.25,.275,shellPoint.z)*(1.-smoothstep(.36,.374,shellPoint.z));
     float paint=band*smoothstep(.03,.29,shell)*(1.-smoothstep(.35,.8,diffuseColor.g));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.9,.76),paint);
     vec3 face=mix(blue,diffuseColor.rgb+vec3(.11,.005,.075),smoothstep(.325,.375,shellPoint.z));
     diffuseColor.rgb=mix(diffuseColor.rgb,face,octoIce);
     diffuseColor.rgb=mix(diffuseColor.rgb,porcelain,lip);`
   ].join('\n'));
   if(head)shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
     totalEmissiveRadiance+=rim*(vec3(.17,.032,.006)+octoIce*shellMask*vec3(.36,.8,1.1));
     totalEmissiveRadiance+=octoBreath*(.18+rim)*smoothstep(.25,.68,shellPoint.y);`)
  }
 }
 function build(x,z,chamber){
  b.x=x;b.z=z;b.yaw=chamber?pi:0;b.clock=b.damage=b.grow=0;
  b.body=asset('EnemyOctorok',active,x/16,z/16,-6.45);
  b.body.userData.rom=chamber?b.record.addr:spawn.addr;
  // The GBA crown follows the head, independently of torso turns. Attach
  // LivelyWood's actual leaf cluster in the LA head joint's local frame.
  const head=b.body.animation.bones.find(bone=>bone.name==='head');
  b.crown=asset('BushLeaves',head,0,-.015,-.85,.38);b.crown.rotation.y=-.24;
  b.bloom=blossom(b.body.headSocket);
  b.ice={value:0};b.breath={value:new T.Color(0)};
  b.size=b.body.scale.x;
  b.shade=shadow(active,x/16,z/16,2.77);
  b.parts=[b.body];
  b.segments=[];
  if(!chamber){
   for(let i=0;i<4;i++)b.segments.push(asset('ShrineSegment',active,x/16,z/16,.86));
   b.tail=asset('ShrineTail',active,x/16,z/16,1.56);
   b.parts.push(...b.segments,b.tail);
   b.fire=shrineEmber(active,0,0,0,1.65);b.fire.visible=false;
   b.embers=Array.from({length:4},()=>{const f=b.fire.clone();active.add(f);return f});
   b.flare=new T.PointLight(0xff7c1d,0,5);b.fire.add(b.flare)
  }
  for(const o of b.parts)o.traverse(m=>{
   if(m.isMesh){
    m.material=m.material.clone();
    m.userData.octoColor=m.material.color.clone();
    if(m.parent===b.body)freezeSkin(m.material,b.ice,m.name.startsWith('head'),b.breath)
   }
  });
  palette(chamber)
 }
 function palette(frozen){
  b.frozen=frozen;b.ice.value=+frozen;
  for(const o of b.parts)o.traverse(m=>{
   if(!m.isMesh)return;
   const mat=m.material;
   mat.color.copy(m.userData.octoColor);
   if(m===b.bloom){
    mat.color.setHex(frozen?0x80eaff:0xffffff);
    mat.emissive.setHex(frozen?0x1381ad:0x402708)
   }else if(m.parent===b.crown){
    mat.color.setRGB(frozen?.16:1.04,frozen?1.18:1.45,frozen?4.8:1);
    mat.emissive.setHex(frozen?0x3886c7:0x0b3709);mat.roughness=frozen?.16:.36
   }else if(o===b.body){
    if(frozen){mat.emissive.setHex(frost);mat.roughness=.16}
    else{mat.emissive.setHex(0);mat.roughness=.36}
   }else if(o===b.tail){
    const tip=m.name.startsWith('core');
    mat.color.setHex(tip?0xff9630:0xc2f551);mat.emissive.setHex(frozen?(tip?0xe5400c:0x73600b):0)
   }else{
    mat.color.setHex(0x38dc7c);mat.emissive.setHex(frozen?0x117531:0x0b5621)
   }
  });
  if(b.tail)cue(b.tail,frozen?'open':'close',frozen?'wait':'closed')
 }
 function draw(){
  const {body:o,x,z,yaw,clock}=b,ground=pivot(x,z);
  const flash=b.damage>0&&Math.floor(b.damage/3)%2===0;
  o.rotation.y=yaw;o.position.set(x/16,ground+.036,z/16);
  b.shade.position.set(x/16,ground+.022,z/16);
  const rush=b.mode==='charge'&&b.timer>0?1-b.timer/60:0;
  const squash=b.windup||rush*.86;
  const inhaling=b.mode==='windup',release=b.body.animation.name==='attack_ed';
  const pulse=inhaling?squash*(.53+.47*cos(Math.min(1,b.timer/46)*pi)):0;
  b.breath.value.setHex(rush?0xff522d:[0xffae33,0x55ffdc,0xc673ff,0xa7fbff][b.attack]||0)
   .multiplyScalar(rush?rush*(.76+.24*cos(clock*.58)):pulse);
  const spring=release?sin(Math.min(1,b.body.animation.frame/32)*pi):0;
  b.crown.rotation.x=.06*sin(clock*.102)+squash*.22-spring*.4;
  b.crown.rotation.z=.09*cos(clock*.072)+(b.mode==='burn'?.29*sin(clock*.35):0);
  const tense=!!(b.mode==='vacuum'||b.mode==='ice'||b.mode==='smoke');
  const reach=tense?.13+.016*cos(clock*.46):.055+.06*squash;
  o.scale.set(b.size*(1+squash*.09),b.size*(.745-squash*.13),b.size*(1+reach));
  for(const m of o.children)if(m.isMesh)
   m.material.emissive.setHex(flash?0xff500b:b.frozen?frost:0);
  if(!b.tail)return;
  // The tail attachment follows the torso's 0xa0 scale. Four links
  // extend up to eight pixels each. A burned tail loses one joint.
  const count=4-Math.floor(b.phase/2);
  let u=x-51.2*sin(yaw),v=z-51.2*cos(yaw);
  for(let i=0;i<4;i++){
   const link=b.segments[i];link.visible=i<count&&(b.mode!=='burn'||b.fuse>4*i);
   if(!link.visible)continue;
   link.position.set(u/16,ground+.46+.08*sin(.13*clock-i),v/16);
   link.rotation.y=yaw;
   const a=yaw+(b.frozen?0:sin(clock*.09-.2*i)*.39)*(i+1)/count;
   u-=8*b.grow*sin(a);v-=8*b.grow*cos(a)
  }
  b.tx=u;b.tz=v;
  b.tail.rotation.y=yaw;b.tail.position.set(u/16,ground+.28+.08*sin(.12*clock),v/16);
  // The tail's own opening clip separates the petals. Pulse only its
  // central bud while the lantern can ignite it.
  if(b.frozen)for(const m of b.tail.children)if(m.isMesh&&m.name.startsWith('core'))
   m.material.emissive.setHex(0xff6214).multiplyScalar(.69+.31*cos(.145*clock));
  b.tail.visible=b.grow>.15&&b.mode!=='burn';
  b.fire.visible=b.mode==='burn';
  for(const [i,f] of b.embers.entries()){
   f.visible=b.fire.visible&&!b.fuse;
   if(!f.visible)continue;
   const a=yaw+pi/4+i*pi/2;
   f.position.set((x+34*sin(a))/16,ground+3.1+.25*sin(clock*.32+i),(z+34*cos(a))/16);
   f.rotation.set(-.37*cos(yaw),clock*.21,.37*sin(yaw));
   f.scale.set(1.92,2.69+.72*cos(i*4+clock*.44),1.92)
  }
  if(b.fire.visible){
   // Follow each segment towards the body at two pixels per tick.
   const r=(51.2+(b.fuse||0)*2)/16;
   b.fire.position.set(x/16-r*sin(yaw),ground+.48,z/16-r*cos(yaw));
   b.fire.rotation.set(-.36*cos(yaw),0,.36*sin(yaw));
   b.fire.scale.setScalar(2.64+.29*sin(clock*.63));b.flare.intensity=4+2*cos(.51*clock)
  }
 }
 function placeFrozen(){
  const e=templeROM.entities[gallery].find(o=>o.kind==='object'&&o.subtype===143);
  b.record=e;
  for(const [x,z] of D.patch)patch.add((x+(e.x>>4))+W*(z+(e.y>>4)));
  build(264,360,true);draw();
  const x=e.x/16,z=e.y/16,y=pivot(e.x,e.y);
  b.gem=asset('WaterElement',active,x,z+.25,1.44,y+.54);
  b.gem.rotation.x=-.83;
  b.block=shrineModel('ObjIceBlock',active,x,z+.5,4.72,2.47,3.54,y,0,0xa0e6ff,0x235594);
  b.block.traverse(m=>{
   if(m.isMesh){
    m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.52;
    m.material.depthWrite=false;m.castShadow=false
   }
  })
 }
 function* chase(){
  const {gem,block,body}=b;
  const scale=block.scale.clone(),y=pivot(b.record.x,b.record.y);
  focusOn(gem);sound('crack');
  yield step(320,n=>{
   const a=Math.max(0,n-200);
   block.scale.copy(scale);block.scale.x*=204/(204+16*a);
   block.scale.y*=204/(204+32*a);block.scale.z*=204/(204+16*a);
   if((n|0)>>5!==b.smoke){
    b.smoke=(n|0)>>5;
    burst('chip',gem.position.x-.94+gameRandom()*1.88,y+.66,gem.position.z,.68)
   }
  });
  block.removeFromParent();patch.clear();
  yield step(240,n=>{
   gem.position.y=y+.5+Math.min(1,n/64)+.11*sin(n*.084);
   gem.rotation.y=.35*sin(n*.05)
  });
  yield* textPages(E,11,67);yield wait(8);focusOn(body);
  for(let i=0;i<2;i++){
   sound('block');yield step(30,(n,t)=>{body.position.x=16.5+.25*sin(n*pi*.5)*(1-t)});
   yield wait(30)
  }
  yield step(120,n=>{
   if(((n|0)>>4)!==b.smoke){
    b.smoke=(n|0)>>4;
    burst('chip',16.5+gameRandom()*4-2,1.3,22.5+gameRandom()*2,1)
   }
  });
  palette(false);cue(body,'attack_st','wait');sound('spit');
  yield wait(60);
  const x=gem.position.x,v=gem.position.z,h=gem.position.y;
  yield step(180,n=>{
   gem.position.x=x+.24*sin(n*pi*.5);
   if((n|0)>>4!==b.smoke){
    b.smoke=(n|0)>>4;burst('leaf',x,h,v+.62,.46)
   }
  });
  yield step(34,(n,t)=>{
   gem.position.set(x,h+.23*sin(pi*t),v+n*2/16);gem.rotation.z=3*pi*t
  });
  gem.visible=false;cue(body,'attack_ed','walk');sound('spit');
  yield step(129,n=>{b.z=360+.75*n;draw()});
  body.visible=b.shade.visible=false;aim=null;
  yield wait(30);yield* textPages(E,11,68);
  temple.set(0x9b);journeyGoal()
 }
 function bars(){
  b.gates=templeROM.entities[arena].filter(e=>e.kind==='object'&&e.subtype===51).map(e=>{
   const o=shrineModel('StonePillar',active,e.x/16,e.y/16,1,1.37,1,pivot(e.x,e.y));
   o.userData.rom=e.addr;return o
  })
 }
 function lock(enable){
  b.locked=enable;for(const o of b.gates)o.visible=enable
 }
 function thought(){
  const {durations,atlas}=gleerokROM.bubble;
  const map=albedoMap(atlas);map.flipY=true;map.magFilter=map.minFilter=T.NearestFilter;
  map.repeat.x=1/durations.length;
  const marker=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}));
  marker.renderOrder=40;active.add(marker);
  marker.position.set(hero.position.x+.75,hero.position.y+2.35,hero.position.z-.65);
  return age=>{
   if(age>=45){marker.removeFromParent();marker.material.dispose();map.dispose();return}
   let i=0;while(i<durations.length-1&&age>=durations[i])age-=durations[i++];
   map.offset.x=i/durations.length
  }
 }
 function* intro(){
  const s=state(),o=b.body;
  focusOn(o);hero.visible=false;placeAt(hero,spawn.x,spawn.y-160);
  yield wait(60);
  yield step(128,(n,t)=>{b.yaw=pi*t;draw()});
  cue(o,'attack_st','attack_ed');sound('spit');yield wait(60);
  aim=null;hero.visible=true;hero.rotation.y=0;yield wait(60);
  cue(hero,'walk');yield step(30,(n,t)=>placeAt(hero,264,8+48*t));release(hero);
  sound('block');lock(true);
  const animate=thought();yield step(30,n=>animate(n));
  hero.rotation.y=pi;yield step(45,n=>animate(n+30));
  hero.rotation.y=0;yield wait(31);
  s.octoIntro=true;s.bossMusic='boss';temple.milestone(125);
  b.mode='wait';b.timer=choose(D.weights,D.delays);
  journeyGoal()
 }
 function* light(gift){
  yield wait(45);
  const glow=new T.PointLight(0x49cfff,0,10),ring=group(hero);
  gift.add(glow);
  const flecks=Array.from({length:12},()=>asset('WaterElement',ring,0,0,.14));
  yield step(420,(n,t)=>{
   const r=sin(pi*t);glow.intensity=9*r;gift.rotation.y=pi*6*t;
   flecks.forEach((v,i)=>{
    const a=pi*(i/6+4*t);
    v.visible=r>.04;v.position.set(r*2.7*sin(a),2.1+.65*sin(3*a),r*2.7*cos(a))
   })
  });
  ring.removeFromParent();glow.removeFromParent()
 }
 function* present(){
  const s=state();
  const gem=b.gem=asset('WaterElement',active,element.x/16,element.y/16,1.25,12);
  gem.rotation.x=-.83;
  soundtrack.cue(null);yield wait(120);s.bossMusic='element';soundtrack.cue(soundtrack.track(room));
  const start=hero.position.clone(),end=new V(element.x/16,pivot(element.x,element.y)+.04,(element.y+24)/16);
  const facing=Math.atan2(end.x-start.x,end.z-start.z);
  hero.rotation.y=facing;cue(hero,'walk');
  yield step(Math.max(1,start.distanceTo(end)*16/1.25),(n,t)=>hero.position.lerpVectors(start,end,t));
  hero.rotation.y=pi;release(hero);yield wait(8);
  yield step(184,(n,t)=>{gem.position.y=12-11.5*t;gem.rotation.y=t*4*pi});
  yield wait(60);cue(hero,'walk');
  yield step(48,(n,t)=>{hero.position.z=end.z-1.5*t});
  release(hero);gem.removeFromParent();
  yield* item(66,'WaterElement');
  s.water=true;s.bossMusic=null;temple.mark(0);temple.milestone(126);
  prizes();journeyGoal()
 }
 function prizes(){
  const s=state();
  if(!s.heart)b.heart=asset('ItemHeartContainer',active,heart.x/16,heart.y/16,1.18,pivot(heart.x,heart.y)+.27);
  const x=warp.x/16,z=warp.y/16,y=pivot(warp.x,warp.y);
  // WarpPoint type 2 uses the green exit palette, separate from the
  // two shortcuts (types 0 and 1).
  b.portal=warpPool(active,x,z,2.25,.13,2.25,y+.008,0x64e893,0x118437);
  b.glow=shrineModel('ShrinePlate',active,x,z,1.72,.092,1.72,y+.12,0,0xbaffb5,0x27ce65);
  b.portal.userData.rom=warp.addr;
  b.armed=gap(warp.x,warp.y)>8;lock(false)
 }
 function* container(){
  b.heart.removeFromParent();b.heart=null;
  state().heart=true;temple.set(0x40);yield* reward(98,0);journeyGoal()
 }
 function* leave(){
  placeAt(hero,warp.x,warp.y);hero.rotation.y=0;sound(6);
  yield step(96,(n,t)=>{
   hero.rotation.y=pi/2*(Math.floor(Math.min(32,n)/8)+Math.floor(clip(n-32,0,32)/4)+Math.floor(Math.max(0,n-64)/2));
   hero.position.y=pivot(warp.x,warp.y)+.04+1.6*t*t;hero.visible=t<.86
  });
  const x=(warp.pointer&63)*16+8,z=((warp.pointer>>6)&63)*16+8;
  hero.visible=true;hero.rotation.y=0;temple.milestone(127);
  yield* temple.go(warp.type2>>8,x,z,2);journeyGoal()
 }
 function reset(){
  for(const o of b?.parts||[])o.traverse(m=>{if(m.isMesh)m.material.dispose()});
  b?.block?.traverse(m=>{if(m.isMesh)m.material.dispose()});
  b=null;patch.clear()
 }
 function populate(){
  reset();
  if(room!==arena&&room!==gallery)return;
  b={root:active,room,phase:0,mode:'dormant',shots:[],stream:[],locked:false,clock:0,smoke:0,frac:0};
  if(room===gallery){
   if(!chased())placeFrozen();
   return
  }
  const s=state();
  bars();
  if(s.water){prizes();return}
  lock(!!s.octoIntro);roadStart=[264,56];
  if(s.boss)return;
  build(spawn.x,spawn.y,false);
  b.health=D.phases[0];b.grow=1;b.combo=-1;b.index=0;b.dark=0;
  b.mode=s.octoIntro?'wait':'intro';b.timer=30;
  if(s.octoIntro){
   b.yaw=pi;s.bossMusic='boss';
   if(!valid(hero.position.x,hero.position.z)||Z()<16)placeAt(hero,...roadStart)
  }
  draw()
 }
 function blocked(x,z){
  if(!activeRoom())return false;
  if(room===gallery)return patch.has(Math.floor(x)+W*Math.floor(z));
  if(b.locked&&z<2&&x>=15&&x<18)return true;
  return !!(b.body?.visible&&!state().boss&&hypot(x*16-b.x,z*16-b.z)<D.hitboxes[0][6])
 }
 function exitLocked(){return room===gallery?!chased():room===arena&&!state().water}
 function dark(){return activeRoom()&&room===arena&&(b.dark>0||b.fade>0)}
 // OctorokBossObject type 4 waits 0x30c ticks, then restores eight
 // light units per tick. The smoke attack subtracts one unit per tick.
 function darkness(){
  if(!dark())return 0;
  return b.mode==='smoke'?1-b.timer/255:b.dark?1:b.fade/32
 }
 function remove(q,breakUp=false){
  q.o.removeFromParent();q.shade?.removeFromParent();
  b.shots.splice(b.shots.indexOf(q),1);
  if(breakUp)burst('chip',q.x/16,q.o.position.y,q.z/16,.53)
 }
 function clearShots(){
  for(const q of [...b.shots])remove(q);
  for(const q of b.stream)q.mote.removeFromParent();
  b.stream.length=0;b.falling=0
 }
 function shoot(kind,x,z,dir=0){
  const ice=kind===2,large=kind===0,air=kind===3;
  const o=ice?shrineModel('ObjBlueQuartz',active,x/16,z/16,.49,.59,.78,0,dir,0xa6efff,0x71d9ff):
   shrineModel('ObjOctorokRock',active,x/16,z/16,large?1.23:air?.83:.44,0,0,0,0,0xffcb96,large?0x522311:0x3c200b);
  const shade=shadow(active,x/16,z/16,large?.56:air?.47:.22);
  shade.position.y=pivot(x,z)+.025;o.position.y=pivot(x,z)+(air?10:.63);
  b.shots.push({o,shade,x,z,dir,kind,speed:kind===1?2+rand(512)/256:2,
   lift:1.5+rand(8192)/65536,bounces:0,age:0})
 }
 function fall(){
  const x=X()+96-rand(192),z=Z()+64-rand(128);
  if(dry(x,z))shoot(3,x,z)
 }
 function rock(){
  const {x,z,yaw}=b;
  shoot(0,x+72*sin(yaw),z+72*cos(yaw),yaw);
  cue(b.body,'attack_ed');sound('spit')
 }
 function* freeze(){
  const p=hero.position;
  const block=shrineModel('ObjIceBlock',active,p.x,p.z,1.18,1.54,1.18,p.y,0,0x93d8ff,0x255cd0);
  block.traverse(m=>{if(m.isMesh){
   m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.52
  }});
  yield wait(42);block.removeFromParent();
  block.traverse(m=>{if(m.isMesh)m.material.dispose()});
  burst('chip',p.x,p.y+.5,p.z,.7);sound('crack')
 }
 function ricochet(q){
  let dx=q.speed*sin(q.dir),dz=q.speed*cos(q.dir);
  const wallX=!dry(q.x+dx,q.z),wallZ=!dry(q.x,q.z+dz);
  if(wallX||wallZ){
   if(wallX){q.dir=-q.dir;dx=-dx}
   if(wallZ){q.dir=pi-q.dir;dz=-dz}
   sound('block');
   if(++q.bounces>=2||q.age>=300){
    for(const a of D.pieces)shoot(1,q.x,q.z,q.dir+(a+rand(8)-4)*unit);
    remove(q,true);return false
   }
  }
  q.x+=dx;q.z+=dz;
  if(q.age>3&&hypot(q.x-b.x,q.z-b.z)<=64){
   if(q.returned){
    remove(q,true);strikeBoss(q.dir);return false
   }
   q.dir+=pi;q.speed=4
  }
  return true
 }
 function shots(){
  for(const q of [...b.shots]){
   q.age++;
   let y=.53;
   switch(q.kind){
    case 0:
     if(!ricochet(q)){if(sequence)return;continue}
     break;
    case 1:
     q.x+=sin(q.dir)*q.speed;q.z+=cos(q.dir)*q.speed;
     y=.24+q.age*(q.lift-q.age*12/256)/16;
     if(y<.24||!dry(q.x,q.z)){remove(q);continue}
     break;
    case 2:
     q.x+=sin(q.dir)*2;q.z+=cos(q.dir)*2;
     if(q.age>48||!dry(q.x,q.z)){remove(q);continue}
     break;
    case 3:
     y=10-q.age*q.age*12/4096;
     if(y<=0){remove(q,true);continue}
     break
   }
   q.o.position.set(q.x/16,pivot(q.x,q.z)+y,q.z/16);
   q.o.rotation.x+=.145;q.o.rotation.y+=.09;
   q.shade.position.set(q.x/16,pivot(q.x,q.z)+.026,q.z/16);
   if(y<1.6&&!q.returned&&gap(q.x,q.z)<(q.kind===0?13:10)){
    const frozen=q.kind===2&&!hurt;
    remove(q,true);roadHurt();
    if(sequence)return;
    if(frozen){begin(freeze());return}
   }
  }
 }
 function strike(x,z,radius=1.92,radial=false){
  if(room!==arena||!activeRoom()||sequence||state().boss)return false;
  const q=b.shots.find(q=>q.kind===0&&!q.returned&&hypot(q.x/16-x,q.z/16-z)<=radius+.37&&
   (radial||inSwordReach(q.x/16,q.z/16,radius+.37)));
  if(!q)return false;
  // The USA rock takes the blade's knockback direction in 32 steps.
  // A spin sends it out along the radius from Link to the point of contact.
  q.returned=true;q.speed=4;q.bounces=0;
  const facing=radial?Math.atan2(q.x-X(),q.z-Z()):hero.rotation.y;
  q.dir=Math.round(facing/(8*unit))*8*unit;
  q.o.traverse(m=>{if(m.isMesh)shrineTint(m,0xffecaf,0xcb7015)});
  burst('chip',q.x/16,.6,q.z/16,.34);sound('block');
  return true
 }
 function strikeBoss(direction){
  if(b.frozen||b.damage||state().boss)return;
  b.damage=30;cue(b.body,'damage','wait');sound('crack');
  if(--b.health===0){
   if(b.phase===4)begin(victory());
   else begin(changePhase())
  }else if(b.phase>0)recoil(direction,24)
 }
 function flame(x,z,radius=.83){
  if(room!==arena||!activeRoom()||sequence||!b.frozen||b.mode==='burn'||state().boss)return false;
  if(!state().lantern||!state().lit||hypot(b.tx/16-x,b.tz/16-z)>radius+D.hitboxes[4][6]/16)return false;
  b.mode='burn';b.timer=120;b.turn=0;b.windup=0;
  b.fuse=(4-Math.floor(b.phase/2))*4;b.bounce=null;
  clearShots();sound('crack');cue(b.body,'walk');return true
 }
 function* changePhase(){
  clearShots();b.mode='change';b.dark=0;b.windup=0;
  if(!b.frozen){
   const x=b.x,z=b.z;
   if(b.phase===0)focusOn(b.tail);
   yield step(Math.max(1,hypot(x-264,z-136)),(n,t)=>{
    b.x=x+(264-x)*t;b.z=z+(136-z)*t;b.grow=1-t;draw();
    // Keep Link outside the body while it walks back to the middle.
    if(gap(b.x,b.z)<44){
     const a=Math.atan2(X()-b.x,Z()-b.z);
     placeAt(hero,b.x+45*sin(a),b.z+45*cos(a))
    }
   });
   for(let i=0;i<5;i++){
    const a=pi*.4*i;
    burst('chip',b.x/16+1.86*cos(a),1.2,b.z/16+1.86*sin(a),.92);
    yield wait(12)
   }
  }else{
   b.grow=0;
   yield step(120,n=>{
    b.damage=n%7;draw();
    if((n|0)>>4!==b.smoke){
     b.smoke=(n|0)>>4;
     burst('chip',b.x/16+gameRandom()*3-1.5,1.5,b.z/16+gameRandom()*3-1.5,.9)
    }
   })
  }
  b.phase++;b.health=D.phases[b.phase];b.damage=0;
  palette(!!(b.phase&1));cue(b.body,'wait');sound('crack');
  yield step(128,(n,t)=>{b.grow=t;draw()});
  aim=null;b.mode='recover';b.timer=150;b.index=0;b.combo=-1
 }
 function* victory(){
  clearShots();b.mode='dead';b.dark=b.fade=0;b.damage=0;b.windup=0;
  const s=state(),x=b.x,z=b.z;
  focusOn(b.body);sound('crack');cue(b.body,'damage','wait');
  yield step(241,(n,t)=>{
   const swing=22*sin(t*pi);
   b.yaw-=4*unit;b.x=x+swing*cos(n*8*unit);b.z=z+swing*sin(n*8*unit);draw();
   if(n>=120&&((n|0)>>4)!==b.smoke){
    b.smoke=(n|0)>>4;
    burst('enemy',b.x/16,2,b.z/16,1.35);
    burst('enemy',b.x/16+1.8*cos(b.yaw),.66,b.z/16+1.8*sin(b.yaw),1);sound('crack')
   }
  });
  cue(b.body,'dead');yield wait(30);
  for(const o of b.parts)o.visible=false;
  b.shade.visible=false;aim=null;
  s.boss=true;s.bossMusic=null;journeyGoal();
  yield wait(60);yield* present()
 }
 function* swallowed(){
  const p=hero.position;
  clearShots();hero.visible=false;stopRoll();sound('spit');
  const a=b.yaw;
  const turn=b.frozen?0:delta(Math.atan2(264-b.x,136-b.z),a);
  yield step(45+Math.ceil(abs(turn)/unit),(n,t)=>{
   b.yaw=a+turn*t;b.windup=.78+.22*sin(n*.5);draw()
  });
  b.windup=0;cue(b.body,'attack_ed','wait');sound('spit');
  const u=sin(b.yaw),v=cos(b.yaw);
  let end=56;
  while(end<248&&dry(b.x+u*(end+4),b.z+v*(end+4))&&valid((b.x+u*(end+4))/16,(b.z+v*(end+4))/16))end+=4;
  hero.visible=true;cue(hero,'dmg_air');
  yield step(Math.max(1,(end-56)/4),(n,t)=>{
   const range=56+(end-56)*t;
   placeAt(hero,b.x+range*u,b.z+range*v);p.y+=1.24*sin(pi*t)
  });
  if(!valid(p.x,p.z))placeAt(hero,...roadStart);
  release(hero);b.expel=true;waitForTurn()
 }
 // Keep the three suction lanes visible at the edges of the pull.
 // Smoke travels outwards from the muzzle, with a much wider spread.
 function vapor(smoke){
  const sprites=(impactModels??=buildImpactModels()).puffs;
  for(let i=-1;i<=1;i++){
   const mote=new T.Sprite(sprites[smoke?1:2]);
   const a=b.yaw+unit*i*(smoke?45:16),r=smoke?72:213+25*cos(b.clock*.12+i);
   // Smoke always starts on the mouth axis before fanning outward.
   const origin=smoke?b.yaw:a,x=r*sin(origin),z=r*cos(origin);
   mote.position.set((b.x+x)/16,.7,(b.z+z)/16);
   mote.scale.setScalar(.08);active.add(mote);
   b.stream.push({mote,x,z,a,age:0,smoke})
  }
 }
 function vacuum(){
  const x=X()-b.x,z=Z()-b.z,dist=hypot(x,z);
  if(b.timer%4===0)vapor(false);
  if(dist>240||abs(delta(Math.atan2(x,z),b.yaw))>=unit*16)return;
  if(dist<=72){begin(swallowed());return}
  // The pull is parallel to the snout. Lateral input can escape the cone.
  const u=(X()-sin(b.yaw)*2.5)/16,v=(Z()-cos(b.yaw)*2.5)/16;
  if(valid(u,v))placeAt(hero,u*16,v*16)
 }
 function recoil(angle,ticks){
  b.recoil={angle:Math.round(angle/(8*unit))*8*unit,ticks}
 }
 function landBody(speed,angle=b.yaw){
  const dx=sin(angle)*speed,dz=cos(angle)*speed;
  const ice=b.frozen,box=D.hitboxes[ice?1:0];
  const minX=32+box[2],minZ=32+box[3],maxX=496-box[2],maxZ=240-box[3];
  const x=clip(b.x+dx,minX,maxX),z=clip(b.z+dz,minZ,maxZ);
  const edge=x!==b.x+dx||z!==b.z+dz;
  if(edge&&b.mode==='burn'&&!b.recoil){
   b.bounce=Math.atan2(x!==b.x+dx?-dx:dx,z!==b.z+dz?-dz:dz);
   recoil(b.yaw+pi,24);
   b.falling+=30;sound('block')
  }
  if(hypot(x-X(),z-Z())<43){
   roadHurt();
   if(!edge&&b.mode==='burn'&&!b.recoil)b.yaw+=pi;
   if(b.mode==='charge'&&!edge){waitForTurn();return false}
   return true
  }
  b.x=x;b.z=z;return edge
 }
 function waitForTurn(){
  // The final pattern chains directly into its next command. A
  // NO_ATTACK command sends it back through aim without a random wait.
  if(b.phase===4&&b.combo>=0){attack();return}
  b.mode='wait';b.timer=b.frozen?(b.phase===1?30:10):dark()?1:choose(D.weights,D.delays);
  b.windup=0;b.turn=0;
  // rock() has just queued the native recoil. Returning to the AI's
  // waiting state on that same tick must not discard the release pose.
  if(!b.frozen&&b.body.animation.name!=='attack_ed')release(b.body)
 }
 function attack(){
  let attack;
  if(!b.phase)attack=0;
  else if(b.phase===4){
   if(b.combo<0){
    if(dark()||!rand(4)){
     b.mode='charge';b.timer=60;sound('spit');cue(b.body,'attack_st','walk');return
    }
    let pattern=rand(4);
    if(pattern===b.previous)pattern=(pattern+1)&3;
    b.combo=b.previous=pattern;b.index=0
   }
   attack=D.combos[b.combo][b.index++];
   if(b.index>=D.combos[b.combo].length)b.combo=-1;
   if(attack===4){b.mode='aim';return}
  }else{
   attack=(b.frozen?D.frozen:D.attacks)[b.index++%5]
  }
  b.attack=attack;b.mode='windup';
  b.timer=b.duration=32+(b.frozen?0:22)+(attack===1?0:49);
  cue(b.body,'attack_st',null,b.duration/60)
 }
 function advance(){
  b.clock++;if(b.damage)b.damage--;
  if(b.mode!=='smoke'){
   if(b.dark){if(!--b.dark)b.fade=32}
   else if(b.fade)b.fade--
  }
  if(b.recoil){
   if(landBody(2,b.recoil.angle)||!--b.recoil.ticks)b.recoil=null;
   if(!sequence){draw();shots()}
   return
  }
  if(b.timer>0&&b.mode!=='burn')b.timer--;
  if(b.falling>0){
   b.falling--;
   if(b.clock%(b.mode==='burn'?8:4)===0)fall()
  }
  for(let i=b.stream.length-1;i>=0;i--){
   const q=b.stream[i],t=++q.age,drift=.31*sin(t*.17+q.a*5);
   const a=q.smoke?q.a:Math.atan2(q.x-45*sin(b.yaw),q.z-45*cos(b.yaw)),speed=q.smoke?.5:-2.5;
   q.x+=speed*sin(a);q.z+=speed*cos(a);
   const rise=q.smoke?t*.065:.89+.25*cos(t*.17);
   // Blend the particles into the shorter LA mouth while leaving the
   // 72-pixel capture radius and the actual pull direction untouched.
   const lip=q.smoke?clip(1-t/9):clip((114-hypot(q.x,q.z))/42);
   q.mote.position.set((b.x+q.x-26*lip*sin(b.yaw))/16+drift*cos(a),
    .52+rise+.63*lip,(b.z+q.z-26*lip*cos(b.yaw))/16-drift*sin(a));
   q.mote.scale.setScalar(q.smoke?1.26*sin(pi*t/45):.21+.12*sin(t*.15));
   if(q.smoke?t>=45:b.mode!=='vacuum'||hypot(q.x,q.z)<72){q.mote.removeFromParent();b.stream.splice(i,1)}
  }
  if(b.expel){b.expel=false;roadHurt();if(sequence)return}
  if(gap(b.x,b.z)<44&&!hurt){roadHurt();if(sequence)return}
  if(b.frozen&&state().lit)flame(hero.position.x,hero.position.z,.68);
  switch(b.mode){
   case 'recover':
   case 'wait':
    if(!b.timer){
     b.mode='aim';b.turn=0;
     b.turns=!b.phase||b.frozen||dark()||b.combo>=0?0:choose(D.turnWeights,D.turnCounts)
    }
    break;
   case 'aim':{
    const diff=delta(Math.atan2(X()-b.x,Z()-b.z),b.yaw);
    if(abs(diff)<unit*(b.frozen?32:8)){
     if(b.turns>0){
      b.turns--;b.mode='walk';b.timer=choose(D.weights,D.turns)
     }else attack()
    }else{
     b.yaw+=Math.sign(diff)*unit*(b.frozen?Math.min(2.5,1+(++b.turn)*(b.phase===1?1:2)/256):1)
    }
    break
   }
   case 'walk':
    if(!b.timer||landBody(.75))b.mode='aim';
    break;
   case 'charge':
    if(!b.timer&&landBody(2)){
     b.falling=(b.falling||0)+60;recoil(b.yaw+pi,32);sound('block');waitForTurn()
    }
    break;
   case 'windup':
    b.windup=Math.min(1,(b.duration-b.timer)/32);
    if(!b.timer){
     b.windup=0;
     if(b.attack===0){rock();waitForTurn()}
     else if(b.attack===1){b.mode='vacuum';b.timer=b.frozen?60:120}
     else if(b.attack===2){b.mode='smoke';b.timer=255;b.dark=780}
     else if(b.attack===3){b.mode='ice';b.timer=60}
    }
    break;
   case 'vacuum':
    vacuum();if(!b.timer&&!sequence)waitForTurn();
    break;
   case 'ice':
    if(!(b.clock%4)){
     const a=b.yaw+unit*(rand(2)?1:-1)*rand(8);
     shoot(2,b.x+80*sin(a),b.z+80*cos(a),a)
    }
    if(!b.timer)waitForTurn();
    break;
   case 'smoke':
    if(!b.timer){waitForTurn();b.timer=120}
    else if(!(b.timer%4))vapor(true);
    break;
   case 'burn':
    if(b.fuse){b.fuse--;break}
    // Burning_SubAction2 turns at 0x180. The 120 movement ticks
    // exclude the recoil and the turn towards the reflected heading.
    if(b.bounce!=null){
     const diff=delta(b.bounce,b.yaw);
     if(abs(diff)>7*unit){b.yaw+=Math.sign(diff)*1.5*unit;break}
     b.yaw=b.bounce;b.bounce=null
    }
    if(!b.timer)begin(changePhase());
    else{b.timer--;landBody(2)}
    break
  }
  if(sequence)return;
  draw();shots()
 }
 function update(dt){
  if(!activeRoom()||sequence)return false;
  const s=state();
  if(room===gallery){
   if(!chased()&&temple.flag(0x37)){begin(chase());return true}
   return false
  }
  if(s.water){
   if(b.heart){
    b.heart.position.y=pivot(heart.x,heart.y)+.27+.11*sin(time*4);
    b.heart.rotation.set(-.73,.32*sin(time*2),0);
    if(gap(heart.x,heart.y)<13&&!rolling){begin(container());return true}
   }
   b.glow.rotation.y+=dt*2;
   b.glow.position.y=pivot(warp.x,warp.y)+.11+.045*sin(time*4);
   if(abs(X()-warp.x)>5||abs(Z()-warp.y)>5)b.armed=true;
   else if(b.armed&&!tiny&&!rolling&&!slash&&!heldStone&&!roadItems.holding&&hp>0){
    b.armed=false;begin(leave());return true
   }
   return false
  }
  if(s.boss){begin(present());return true}
  if(!s.octoIntro){begin(intro());return true}
  b.frac+=dt*60;
  while(b.frac>=1&&!sequence){b.frac-=1;advance()}
  return !!sequence
 }
 return {reset,populate,update,strike,flame,blocked,exitLocked,light,dark,darkness,get battle(){return b}}
})();
